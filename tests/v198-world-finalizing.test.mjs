import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const roads=read('assets/js/world-v121.js'),brick=read('assets/js/world-v127.js'),susp=read('assets/js/world-v196-suspension.js');
const mockRoad = async(s,D,slopes=false)=>{
 class Group{constructor(){this.children=[];this.name=""}add(m){this.children.push(m);m.parent=this}}
 class BufferGeometry{constructor(){this.attributes={}}setAttribute(n,a){this.attributes[n]=a;return this}setIndex(I){this.index=I;return this}computeVertexNormals(){}computeBoundingSphere(){}dispose(){}}
 class Attr{constructor(a,n){this.array=a;this.count=a.length/n}getX(i){return this.array[3*i]}getY(i){return this.array[3*i+1]}getZ(i){return this.array[3*i+2]}}
 class Mesh{constructor(g,m){this.geometry=g;this.material=m;this.name=""}}
 class Vector3{set(){}}
 class Raycaster{set(){}intersectObjects(){return []}}
 const T={Group,BufferGeometry,Float32BufferAttribute:Attr,Mesh,MeshStandardMaterial:class{},MeshBasicMaterial:class{},Vector3,Raycaster};
 const S=new Group();const g=new BufferGeometry;g.setAttribute("position",new Attr([-20,0,-20,20,0,-20,20,0,20,-20,0,-20,20,0,20,-20,0,20],3));const gm=new Mesh(g,{});gm.name="fx-osm-grass";S.add(gm);for(const n of ['v69-roads','v116','v63','newtown-streets']){const x=new Group();x.name=n;x.traverse=()=>{};S.add(x)}S.remove=m=>S.children.splice(S.children.indexOf(m),1);S.getObjectByName=n=>S.children.find(c=>c.name===n);
 const H=slopes?(x,z)=>Math.sin(x*.012)*.12+Math.sin(z*.01)*.15:-.08;
 const fx={earth:{heightAt:typeof H==="function"?H:()=>H,info:{ready:true,terrain:true}}};
 const timers=[];const W={__groundParts:[]},perf={now:Date.now},f=()=>Promise.resolve({json:()=>Promise.resolve(D)});
 const build=new Function("window","performance","fetch","console","setTimeout",s.replace("export function initV121","function initV121")+"; return initV121")(W,perf,f,{info(){},warn(...x){throw new Error(x.join(" "))}},fn=>timers.push(fn));
 const t=Date.now();build({T,S,warp:(e,n)=>({x:e,z:-n}),fx});
 await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();
 while(timers.length)timers.shift()();
 const grp=S.getObjectByName("v121-roads");return {ms:Date.now()-t,info:fx.v121Info,stats:grp?.children.map(m=>({name:m.name,tri:m.geometry.index.length/3,v:m.geometry.attributes.position.count})),grass:gm.geometry.index?.length/3};
};
test('v198 no-pavement flags preserve the carriageway and suppress fabricated side strips',async()=>{
 const D={junctions:[],roads:[[2,6,4,0,[0,0,100,0]]]};
 const r=await mockRoad(roads,D); assert.equal(r.info.noPaveRows,1);assert.ok(r.stats.some(m=>m.name==='v121-carriageway'));assert.ok(!r.stats.some(m=>m.name==='v121-kerbs'||m.name==='v121-pavement'));
});
test('v198 footprint cuts remove side strips only at same-level other-owner roads',()=>{
 const helper=roads.slice(roads.indexOf('function surfaceCuts'),roads.indexOf('export function initV121'));
 const api=new Function(helper+';return {surfaceCuts,clipSurface}')();
 const C=api.surfaceCuts([{owner:2,p:[[-2,0,-2],[2,0,-2],[2,0,2],[-2,0,2]]}]);
 const trial=(y,owner)=>{let V=[-4,y,-.5,4,y,-.5,4,y,.5,-4,y,.5],I=[0,1,2,0,2,3];api.clipSurface(V,I,[owner,owner],C,.65);let area=0;for(let i=0;i<I.length;i+=3){let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;area+=Math.abs((V[b]-V[a])*(V[c+2]-V[a+2])-(V[b+2]-V[a+2])*(V[c]-V[a]))/2;}return area;};
 assert.ok(Math.abs(trial(.12,1)-4)<.02);assert.equal(trial(5,1),8);assert.equal(trial(.12,2),8);
});
test('v198 full road input runs through source fixture without dropping roads or entrances',async()=>{
 const D=JSON.parse(read('assets/data/gy-roads-v121.json')),r=await mockRoad(roads,D);
 const flagged=D.roads.filter(a=>a[0]>=1&&(a[2]&4)).length;
 assert.equal(r.info.noPaveRows,flagged);assert.equal(r.info.roads,2391);assert.equal(r.info.segs,8491);
 assert.ok(r.info.joinedKerbs>0&&r.info.junctionTrimmed>0);assert.ok(r.stats.every(m=>m.tri>0));
});
test('v198 brick UV is mesh-local and translation invariant',()=>{
 let i=brick.indexOf('    const ensureBrickCoords ='),j=brick.indexOf('    const mats',i);
 const ensure=new Function('T',brick.slice(i,j)+';return ensureBrickCoords')({BufferAttribute:class{constructor(a,n){this.array=a;this.itemSize=n}}});
 function geo(x,z){let p=[[x,0,z],[x+4,0,z],[x+4,3,z],[x,3,z]];const attr={count:4,getX:i=>p[i][0],getY:i=>p[i][1],getZ:i=>p[i][2]},normal={count:4,getX:()=>0,getY:()=>0,getZ:()=>1};return {attributes:{position:attr,normal},computeBoundingBox(){this.boundingBox={min:{x,y:0,z},max:{x:x+4,y:3,z}}},setAttribute(n,a){this.attributes[n]=a}};}
 const a=geo(0,0),b=geo(4000,-2777);assert.ok(ensure(a)&&ensure(b));assert.deepEqual(a.attributes.aBrick127.array,b.attributes.aBrick127.array);
 assert.ok(!brick.includes('dFdx(vW127)'));
});
test('v198 history panel reserves actual visible HUD bounds and falls back when there is no usable space',()=>{
 const i=susp.indexOf('  function findPanelSlot('),j=susp.indexOf("  window.addEventListener('resize'",i);
 const slot=new Function(susp.slice(i,j)+';return findPanelSlot')();
 for(const [w,h,blocks] of [[360,800,[{l:0,r:360,t:0,b:240},{l:0,r:360,t:590,b:800},{l:290,r:360,t:240,b:400}]],[390,844,[{l:0,r:390,t:0,b:190},{l:0,r:390,t:610,b:844},{l:275,r:390,t:200,b:350}]],[1366,768,[{l:0,r:350,t:0,b:75},{l:1180,r:1366,t:0,b:270},{l:0,r:1366,t:680,b:768}]]]){
   const r=slot(12,12,w-12,h-12,blocks);assert.ok(r&&r.h>=160);assert.ok(!blocks.some(q=>q.l<r.x+r.w&&q.r>r.x&&q.t<r.y+r.h&&q.b>r.y));
 }
 assert.equal(slot(12,12,788,348,[{l:0,r:800,t:0,b:130},{l:0,r:800,t:225,b:360}]),null);
});
test('v198 shifted clown illustration envelope remains inside full and lite OSM water polygons',()=>{
 function inside(e,n,p){let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){let x=p[i],y=p[i+1],bx=p[j],by=p[j+1];if((y>n)!==(by>n)&&e<(bx-x)*(n-y)/(by-y)+x)c=!c}return c}
 for(const p of ['assets/data/yarmouth-geo.json','assets/data/yarmouth-geo-lite.json']){const D=JSON.parse(read(p));for(let e=-896;e<=-880;e+=2)for(let n=1042;n<=1058;n+=2)assert.ok(D.water.some(q=>inside(e,n,q)));}
 assert.match(susp,/warp\(-888, 1050\)/);
});
