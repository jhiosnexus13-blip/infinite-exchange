/* v186: REAL graphics only. The Derby way of modelling, on the town that is already here.
   Buildings keep their mapped footprints and measured heights. Nothing new is built and
   no dotted stand-in walls are added. On REAL the existing facade skins take light
   (they were flat unlit paint) and their windows catch the sky. Streets and pavements
   get a thin moving wet film so the reflections shift. Other graphics levels are unchanged.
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
  function litVersion(src) {
    if (litOf.has(src)) return litOf.get(src);
    const m = new T.MeshStandardMaterial({
      color: src.color ? src.color.clone() : new T.Color(0xffffff),
      vertexColors: !!src.vertexColors,
      side: src.side != null ? src.side : T.DoubleSide,
      roughness: 0.78,
      metalness: 0.02,
      envMapIntensity: 1,
    });
    const prev = src.onBeforeCompile ? src.onBeforeCompile.bind(src) : null;
    m.onBeforeCompile = (shader, renderer) => {
      if (prev) prev(shader, renderer);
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
    m.userData.v186src = src;
    litOf.set(src, m);
    return m;
  }

  function wetVersion(src) {
    const m = new T.MeshPhysicalMaterial({
      map: src.map || null,
      normalMap: src.normalMap || null,
      roughnessMap: src.roughnessMap || null,
      color: src.color ? src.color.clone() : new T.Color(0xffffff),
      roughness: 0.2,
      metalness: 0.05,
      clearcoat: 0.7,
      clearcoatRoughness: 0.15,
      clearcoatNormalMap: ripple,
      clearcoatNormalScale: new T.Vector2(0.32, 0.32),
      envMapIntensity: 1.45,
      side: src.side != null ? src.side : T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: src.polygonOffsetFactor || -2,
      polygonOffsetUnits: src.polygonOffsetUnits || -2,
    });
    m.userData.v186src = src;
    m.userData.v186wet = 1;
    return m;
  }

  const ROAD = ['v121-carriageway', 'v121-pavement', 'v69-roads', 'v69-pave'];

  function apply(real) {
    let lit = 0, wet = 0;
    S.traverse(o => {
      if (!o.isMesh || !o.material || Array.isArray(o.material)) return;
      const mat = o.material;
      if (real && isFacade(mat) && !mat.isMeshStandardMaterial) {
        if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals();
        o.material = litVersion(mat);
        lit++;
      } else if (!real && mat.userData && mat.userData.v186src && !mat.userData.v186wet) {
        o.material = mat.userData.v186src;
      }
    });
    for (const name of ROAD) {
      const mesh = S.getObjectByName(name);
      if (!mesh || !mesh.material || Array.isArray(mesh.material) || mesh.visible === false) continue;
      const mat = mesh.material;
      if (real) {
        if (mat.userData && mat.userData.v186wet) { wet++; continue; }
        if (mesh.userData.v186wetMat) { mesh.userData.v186wetMat.dispose(); mesh.userData.v186wetMat = null; }
        mesh.userData.v186wetMat = wetVersion(mat);
        mesh.material = mesh.userData.v186wetMat;
        wet++;
      } else if (mat.userData && mat.userData.v186wet && mat.userData.v186src) {
        mesh.material = mat.userData.v186src;
        if (mesh.userData.v186wetMat) { mesh.userData.v186wetMat.dispose(); mesh.userData.v186wetMat = null; }
      }
    }
    info.on = real; info.lit = lit; info.wet = wet;
  }

  let acc = 1;
  return {
    info,
    update(t, dt) {
      const real = window.__gfx === 'real';
      acc += dt || 0;
      if (acc > 0.5 || info.on !== real) { acc = 0; apply(real); }
      if (real) { ripple.offset.y = (t * 0.035) % 1; ripple.offset.x = (t * 0.012) % 1; }
    },
  };
}
