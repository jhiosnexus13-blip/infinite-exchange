/* v186: full lighting on the town that is already built. Not a new map.
   LITE, SOLID and REAL: every solid unlit surface takes the sun and the sky,
   the way the Derby street is modelled. Window panes catch the sky. Mapped
   streets and pavements get a thin moving wet film. Footprints and heights
   stay. No dotted stand-in walls. NEON stays the holographic look.
   Kill switch: window.IE_V186=false. Do not merge until Joseph says "live". */
import { createSceneSweep } from './world-scene-budget.js?v=198f';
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

  // One material variant per original source and role; retain variants across mode switches.
  const variants=new Map(); const tracked=new Set(); let seenVariants=new Set(),cleanup=null;
  const shaderKey=mat=>{try{return String(mat?.customProgramCacheKey?.()||'');}catch(_){return '';}};
  const isFacade=mat=>shaderKey(mat).includes('facade69');
  const isBrick=mat=>shaderKey(mat).includes('v127brick-local');
  const isFlip=mat=>shaderKey(mat).includes('|v116flip');
  const knownHook=mat=>isFacade(mat)||isBrick(mat)||isFlip(mat);
  function variant(src,kind,make){let row=variants.get(src);if(!row)variants.set(src,row=new Map());let r=row.get(kind);if(!r){r={mat:make(),unused:0};row.set(kind,r);}r.unused=0;return r.mat;}
  function shouldLight(mat) {
    if (!mat || mat.isShaderMaterial || mat.visible === false) return false;
    if (!(mat.isMeshBasicMaterial || mat.isMeshLambertMaterial)) return false;
    if (mat.userData && mat.userData.v186src) return false;
    // Do not silently replace an unrelated custom shader with a plain Standard material.
    if(T.Material?.prototype?.onBeforeCompile&&mat.onBeforeCompile!==T.Material.prototype.onBeforeCompile&&!knownHook(mat))return false;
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
    return variant(src,grass?'grass':'lit',()=>{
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
      alphaMap:src.alphaMap||null,alphaTest:src.alphaTest||0,depthWrite:src.depthWrite,depthTest:src.depthTest,
      polygonOffset:!!src.polygonOffset,polygonOffsetFactor:src.polygonOffsetFactor||0,polygonOffsetUnits:src.polygonOffsetUnits||0,
      fog:src.fog!==false,toneMapped:src.toneMapped!==false,
    });
    if (knownHook(src) && src.onBeforeCompile) {
      const prev = src.onBeforeCompile.bind(src);
      m.onBeforeCompile = (shader, renderer) => {
        prev(shader, renderer);
        // v127 already owns stable local brick UVs. Do not inject vW69 derivatives into that shader.
        if(isFacade(src)) shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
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
    return m;
    });
  }
  function wetVersion(src) {
    return variant(src,'wet',()=>{
    const m = new T.MeshPhysicalMaterial({
      map: src.map || null,
      normalMap: src.normalMap || null,
      roughnessMap: src.roughnessMap || null,
      normalScale:src.normalScale||new T.Vector2(1,1),vertexColors:!!src.vertexColors,alphaMap:src.alphaMap||null,alphaTest:src.alphaTest||0,
      transparent:!!src.transparent,opacity:src.opacity??1,depthWrite:src.depthWrite,depthTest:src.depthTest,
      fog:src.fog!==false,toneMapped:src.toneMapped!==false,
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
    if(isFlip(src)&&src.onBeforeCompile){m.onBeforeCompile=src.onBeforeCompile.bind(src);m.customProgramCacheKey=()=>shaderKey(src)+'-v186-wet';}
    m.userData.v186src = src;
    m.userData.v186wet = 1;
    return m;
    });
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

  let litCount=0,wetCount=0;
  function scanMesh(o) {
    if(!o.isMesh||!o.material)return;
    const cur=slots(o);
    // Invisible meshes keep any variant referenced by them alive, but new hidden volumes are not converted.
    if(o.visible===false){for(const mat of cur)if(mat?.userData?.v186src){seenVariants.add(mat);tracked.add(o);}return;}
    if(isRoad(o)&&cur.length===1&&cur[0]){
      const mat=cur[0],src=mat.userData?.v186src||mat;
      // Keep road shaders owned by other modules (and non-solid hit volumes) intact.
      const supported=src.isMeshBasicMaterial||src.isMeshLambertMaterial||src.isMeshStandardMaterial||src.isMeshPhysicalMaterial;
      const custom=T.Material?.prototype?.onBeforeCompile&&src.onBeforeCompile!==T.Material.prototype.onBeforeCompile;
      if(supported&&(!custom||isFlip(src))&&src.visible!==false&&src.depthWrite!==false){
        const m=mat.userData?.v186wet?mat:wetVersion(src);
        if(o.material!==m)o.material=m;
        tracked.add(o);seenVariants.add(m);wetCount++;return;
      }
    }
    let changed=false;
    const next=cur.map(mat=>{
      if(!shouldLight(mat))return mat;
      if(!o.geometry?.getAttribute('normal'))o.geometry?.computeVertexNormals();
      changed=true;return litVersion(mat,isGrassMesh(o,mat));
    });
    if(changed)put(o,next);
    let wrapped=false;
    for(const mat of next)if(mat?.userData?.v186src){seenVariants.add(mat);wrapped=true;}
    if(wrapped){tracked.add(o);litCount++;}
    else tracked.delete(o);
  }
  function completeScan(){
    info.lit=litCount;info.wet=wetCount;litCount=0;wetCount=0;
    // Even retirement/pruning is staged. Don't replace a whole-tree traversal with a large end-of-scan loop.
    cleanup={live:seenVariants,track:tracked.values(),remaining:tracked.size,variant:variants.entries(),phase:'tracked',count:0};
    seenVariants=new Set();
  }
  function cleanupTick(){
    if(!cleanup)return;
    const c=cleanup,start=performance.now();let n=0;
    while(cleanup&&n<220&&(n<1||performance.now()-start<2)){
      n++;
      if(c.phase==='tracked'){
        if(c.remaining--<=0){c.phase='variants';continue;}
        const item=c.track.next();if(item.done){c.phase='variants';continue;}
        const o=item.value;let p=o;while(p&&p!==S)p=p.parent;
        if(p!==S){tracked.delete(o);continue;}
        let active=false;for(const mat of slots(o))if(mat?.userData?.v186src){c.live.add(mat);active=true;}
        if(!active)tracked.delete(o);
      }else{
        const item=c.variant.next();if(item.done){info.variants=c.count;cleanup=null;break;}
        const [src,row]=item.value;for(const [kind,r] of row){
          if(c.live.has(r.mat))r.unused=0;else if(++r.unused>=2){r.mat.dispose();row.delete(kind);}
        }
        if(!row.size)variants.delete(src);else c.count+=row.size;
      }
    }
    info.cleanupActive=!!cleanup;
  }
  const sweep=createSceneSweep(S,{visit:scanMesh,complete:completeScan,interval:1.2,maxNodes:220,budgetMs:2});
  info.sweep=sweep.stats;
  function restoreTracked(){
    // Only on a mode transition; restore each currently-owned wrapper, never overwrite a newer owner's material.
    for(const o of tracked){if(!o.material)continue;const cur=slots(o);let changed=false;const back=cur.map(mat=>{
      if(mat?.userData?.v186src){changed=true;return mat.userData.v186src;}return mat;
    });if(changed)put(o,back);}
    cleanup=null;info.cleanupActive=false;tracked.clear();seenVariants.clear();litCount=wetCount=0;info.lit=info.wet=0;
  }
  return {
    info,
    update(t) {
      const built=window.IE_V186!==false&&window.__gfx!=='neon'&&window.IE_GFX!=='neon';
      if(info.on!==built){if(built)sweep.restart();else{sweep.cancel();restoreTracked();}info.on=built;}
      if(built){if(cleanup)cleanupTick();else sweep.tick(t);ripple.offset.y=(t*.035)%1;ripple.offset.x=(t*.012)%1;}
    },
  };
}
