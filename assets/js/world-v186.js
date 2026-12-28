/* v186: full lighting on the town that is already built. Not a new map.
   LITE, SOLID and REAL: every solid unlit surface takes the sun and the sky,
   the way the Derby street is modelled. Window panes catch the sky. Mapped
   streets and pavements get a thin moving wet film. Footprints and heights
   stay. No dotted stand-in walls. NEON stays the holographic look.
   Kill switch: window.IE_V186=false. Do not merge until Joseph says "live". */
export function initV186({ T, S }) {
  const info = { on: false, lit: 0, wet: 0 };
  window.__fx186 = info;
  if (window.IE_V186 === false || !T || !S) { info.off = true; return { info, update() {} }; }

  const ripple = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const img = g.createImageData(128, 128);
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const i = (y * 128 + x) * 4;
      img.data[i] = 128 + Math.sin(x * 0.45 + y * 0.15) * 26;
      img.data[i + 1] = 128 + Math.cos(y * 0.38 + x * 0.08) * 20;
      img.data[i + 2] = 255;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const tx = new T.CanvasTexture(c);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(24, 24);
    return tx;
  })();

  const litOf = new Map();
  const isFacade = mat => {
    if (!mat || !mat.customProgramCacheKey) return false;
    try { return String(mat.customProgramCacheKey()).indexOf('facade69') >= 0; } catch (e) { return false; }
  };
  function shouldLight(mat) {
    if (!mat || mat.isShaderMaterial) return false;
    if (!(mat.isMeshBasicMaterial || mat.isMeshLambertMaterial)) return false;
    if (mat.userData && mat.userData.v186src) return false;
    if (mat.toneMapped === false || mat.fog === false || mat.wireframe) return false;
    if (mat.depthWrite === false) return false;
    if (mat.blending && mat.blending !== T.NormalBlending) return false;
    if (mat.transparent && mat.opacity < 0.9) return false;
    return true;
  }
  function isGrassMesh(o, src) {
    const nm = ((o && o.name) || '') + ' ' + ((o && o.parent && o.parent.name) || '') + ' ' + ((src && src.name) || '');
    if (/grass|field|park|green|lawn|pitch|turf|earth|terrain|meadow|verge|bank|v159|v160|v114|sand|beach/i.test(nm)) return true;
    if (src && src.color && !src.map) { const c = src.color; if (c.g > c.r * 1.12 && c.g > c.b * 1.12 && c.g > 0.18) return true; }
    return false;
  }
  function litVersion(src, grass) {
    const key = grass ? src : src;
    if (!grass && litOf.has(src)) return litOf.get(src);
    const m = new T.MeshStandardMaterial({
      color: src.color ? src.color.clone() : new T.Color(0xffffff),
      map: src.map || null,
      vertexColors: !!src.vertexColors,
      side: src.side != null ? src.side : T.FrontSide,
      roughness: grass ? 0.97 : 0.88,
      metalness: 0,
      envMapIntensity: grass ? 0.03 : 0.25,
      transparent: !!src.transparent,
      opacity: src.opacity != null ? src.opacity : 1,
      visible: src.visible !== false, /* v187b: keep invisible hit volumes (train boarding box, cabinet triggers) invisible */
    });
    if (isFacade(src) && src.onBeforeCompile) {
      const prev = src.onBeforeCompile.bind(src);
      m.onBeforeCompile = (shader, renderer) => {
        prev(shader, renderer);
        shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          { vec3 nn = normalize(cross(dFdx(vW69), dFdy(vW69)));
            if (abs(nn.y) < 0.55) {
              vec2 t = normalize(vec2(-nn.z, nn.x));
              float s = dot(vW69.xz, t);
              float fy = fract(vW69.y / 3.0);
              float fs = fract(s / 3.4);
              if (fy > 0.36 && fy < 0.82 && fs > 0.22 && fs < 0.72 && vW69.y > 0.4) roughnessFactor = min(roughnessFactor, 0.16);
            } }`);
      };
      m.customProgramCacheKey = () => (src.customProgramCacheKey ? src.customProgramCacheKey() : 'facade') + '-v186';
    }
    m.userData.v186src = src;
    if (grass) m.userData.v186grass = 1;
    else litOf.set(src, m);
    return m;
  }
  function wetVersion(src) {
    const m = new T.MeshPhysicalMaterial({
      map: src.map || null,
      normalMap: src.normalMap || null,
      roughnessMap: src.roughnessMap || null,
      color: src.color ? src.color.clone() : new T.Color(0xffffff),
      roughness: 0.86,
      metalness: 0,
      clearcoat: 0.04,
      clearcoatRoughness: 0.35,
      clearcoatNormalMap: ripple,
      clearcoatNormalScale: new T.Vector2(0.18, 0.18),
      envMapIntensity: 0.22,
      side: src.side != null ? src.side : T.DoubleSide,
      visible: src.visible !== false, /* v187b */
      polygonOffset: true,
      polygonOffsetFactor: src.polygonOffsetFactor || -2,
      polygonOffsetUnits: src.polygonOffsetUnits || -2,
    });
    m.userData.v186src = src;
    m.userData.v186wet = 1;
    return m;
  }
  function isRoad(mesh) {
    const n = mesh.name || '';
    if (n === 'v121-dashes' || n === 'v69-marks') return false;
    if (/v121-carriageway|v121-pavement|v69-roads|v69-pave|v116-road/.test(n)) return true;
    return !!(mesh.parent && mesh.parent.name === 'v121-roads' && n !== 'v121-dashes');
  }
  function slots(mesh) {
    return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  }
  function put(mesh, next) {
    mesh.material = Array.isArray(mesh.material) ? next : next[0];
  }

  function apply(built) {
    let lit = 0, wet = 0;
    S.traverse(o => {
      if (!o.isMesh || !o.material) return;
      const cur = slots(o);
      if (!built) {
        let changed = false;
        const back = cur.map(mat => {
          if (mat && mat.userData && mat.userData.v186src) { changed = true; return mat.userData.v186src; }
          return mat;
        });
        if (changed) put(o, back);
        return;
      }
      if (o.visible === false) return;
      if (isRoad(o)) {
        const mat = cur[0];
        if (!mat || cur.length !== 1) return;
        if (mat.userData && mat.userData.v186wet) { wet++; return; }
        const src = (mat.userData && mat.userData.v186src) || mat;
        if (!(o.userData.v186wetMat && o.userData.v186wetMat.userData.v186src === src)) {
          if (o.userData.v186wetMat) o.userData.v186wetMat.dispose();
          o.userData.v186wetMat = wetVersion(src);
        }
        o.material = o.userData.v186wetMat;
        wet++;
        return;
      }
      let changed = false;
      const next = cur.map(mat => {
        if (!shouldLight(mat)) return mat;
        if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
        changed = true;
        return litVersion(mat, isGrassMesh(o, mat));
      });
      if (changed) { put(o, next); lit++; }
    });
    info.on = built; info.lit = lit; info.wet = wet;
  }

  let acc = 1;
  return {
    info,
    update(t, dt) {
      const neon = window.__gfx === 'neon' || window.IE_GFX === 'neon';
      const built = !neon;
      acc += dt || 0;
      if (acc > 0.5 || info.on !== built) { acc = 0; apply(built); }
      if (built) { ripple.offset.y = (t * 0.035) % 1; ripple.offset.x = (t * 0.012) % 1; }
    },
  };
}
