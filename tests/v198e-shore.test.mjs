import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const src=read('assets/js/world-shore.js');
const {makeShoreProfile,makeShoreGrid,clipTerrainAtShore}=new Function(src.replace(/export function/g,'function')+'\nreturn {makeShoreProfile,makeShoreGrid,clipTerrainAtShore};')();
const warp=(e,n)=>({x:e,z:-n});
test('shared quantized profile picks outer OSM crossing and preserves shoreline shape',()=>{
 const p=makeShoreProfile([[100,-100,120,0,90,100],[20,-100,30,100]],[],-100,100,101);
 assert.ok(Math.abs(p.at(0)-120)<.002);assert.ok(Math.abs(p.at(50)-105)<.002);
 for(let k=0;k<p.count;k++){const d=(p.bytes[k*4]*256+p.bytes[k*4+1])/65535*p.range+p.minE;assert.equal(d,p.vals[k]);}
 for(let k=0;k<p.count-1;k++)assert.ok(Math.abs(p.at(p.minN+(k+.5)*p.step)-(p.vals[k]+p.vals[k+1])*.5)<1e-8);
});
test('all wave rows start exactly on shared terrain clip; near edge has anchor and dense geometry both tiers',()=>{
 const p=makeShoreProfile([[100,-5200,250,-10,110,5600]]);
 for(const low of [true,false]){
   const g=makeShoreGrid(p,warp,low);g.updateBase(()=>1.3);
   assert.equal(g.rows,p.count);assert.ok(g.indices instanceof Uint16Array);
   assert.ok(g.base.length<65536);assert.ok(g.indices.every(i=>i<g.base.length));
   for(let r=0;r<g.rows;r++){const k=r*g.cols; assert.ok(Math.abs(g.positions[k*3]-p.at(p.minN+r*p.step))<.0001);
     assert.equal(g.distance[k],0);assert.ok(g.distance[k+1]<=3);assert.ok(Math.abs(g.base[k]-1.21)<1e-5);
     for(let c=1;c<g.cols;c++)assert.ok(g.distance[k+c]>g.distance[k+c-1]);}
   g.updateBase(null);assert.ok(g.base.every(x=>x===0));
 }
});
test('terrain clips only via shared world-coordinate profile and sea uses one opaque depth-writing surface',()=>{
 class Texture{constructor(bytes,w,h){Object.assign(this,{bytes,w,h})}}
 class V4{constructor(...v){this.v=v}}
 const p=makeShoreProfile([[100,-100,120,100]],[],-100,100,101);
 const mat={onBeforeCompile(){},customProgramCacheKey(){return 'base'}};
 const tex=clipTerrainAtShore(mat,p,{DataTexture:Texture,Vector4:V4});
 const sh={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <clipping_planes_fragment>'};mat.onBeforeCompile(sh);
 assert.equal(tex.w,p.count);assert.ok(sh.vertexShader.includes('vShoreXZ=position.xz'));
 assert.ok(sh.fragmentShader.includes('if(vShoreXZ.x>sEdge(-vShoreXZ.y)) discard;'));assert.ok(mat.needsUpdate);
 const fx=read('assets/js/world-fx.js'),s=fx.slice(fx.indexOf('function sea(coast)'),fx.indexOf('/* ---------- glowing walkways'));
 assert.ok(s.includes('transparent: false, depthWrite: true'));assert.ok(s.includes('smoothstep(0.0, 24.0, aShore)'));
 assert.ok(s.includes('aBase*(1.0-smoothstep(0.0,24.0,aShore))'));
 const e=read('assets/js/world-v114-earth.js');assert.ok(e.includes('clipTerrainAtShore(mat,fx.shoreProfile,T)'));assert.ok(e.includes('fx.beachMesh.visible=false'));
});
