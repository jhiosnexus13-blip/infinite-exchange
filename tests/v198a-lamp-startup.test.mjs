import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read = p => fs.readFileSync(new URL('../assets/js/'+p,import.meta.url),'utf8');
const env=read('world-env.js'), road=read('world-v121.js'), props=read('world-v187.js');
test('existing lamp system starts in wall time even at two frames per second; late props force a rebuild',()=>{
 const start=env.indexOf('function buildNightLights()'),end=env.indexOf('  NL.rebuilding = true;',start);
 const code=env.slice(start,end)+'return true;}';
 let now=0, head=null, watches=0;const NL={built:false,waitSince:null,checkAt:0};
 const W={__gfx:'real',__fx187:{propStage:'waiting for roads'}};
 const build=new Function('NL','window','performance','S','nlWatchScene',code+';return buildNightLights')(NL,W,{now:()=>now},{getObjectByName:()=>head},()=>watches++);
 for(now=0;now<2000;now+=500)assert.equal(build(),undefined);
 assert.equal(build(),true);assert.ok(NL.built);
 now=15000;head={};assert.equal(build(),undefined);NL.force=true;assert.equal(build(),true);
 assert.equal(NL.force,false);
});
test('lamp rebuild notification works before initial collection and coalesces duplicates',()=>{
 const start=env.indexOf('function nlQueueRebuild()'),end=env.indexOf('const nlRoots',start);
 const NL={built:false,rebuilding:false,timer:null},timers=[];let builds=0;
 const notify=new Function('NL','setTimeout','safe','buildNightLights',env.slice(start,end)+';return nlQueueRebuild')(NL,f=>{timers.push(f);return timers.length},(_,f)=>f(),()=>{assert.ok(NL.force);builds++});
 notify();notify();assert.equal(timers.length,1);timers.shift()();assert.equal(builds,1);assert.equal(NL.timer,null);
});
test('road props readiness callback queues immediately once, with no duplicate build',()=>{
 const start=props.indexOf('  let propsQueued = false;'),end=props.indexOf('  let t0 =',start);
 const fx={},info={},timers=[];let calls=0;
 const ready=new Function('fx','info','roadData','setTimeout','safe','props', 'let propsDone=false;'+props.slice(start,end)+';return fx.v187RoadReady')(fx,info,()=>null,f=>timers.push(f),(_,f)=>f(),()=>calls++);
 assert.equal(info.propStage,'waiting for roads');ready();ready();assert.equal(timers.length,1);timers.shift()();assert.equal(calls,1);
});
test('incremental clipping produces exactly the synchronous geometry, including ground-level cuts',()=>{
 const start=road.indexOf('function surfaceCuts'),end=road.indexOf('export function initV121');
 const api=new Function(road.slice(start,end)+';return {surfaceCuts,clipSurface,clipSurfaceWork}')();
 const box={owner:2,p:[[-2,0,-2],[2,0,-2],[2,0,2],[-2,0,2]]};
 function fixture(){let v=[],i=[],o=[];for(let k=0;k<400;k++){let n=v.length/3;v.push(-4,0,-.5,4,0,-.5,4,0,.5,-4,0,.5);i.push(n,n+1,n+2,n,n+2,n+3);o.push(1,1)}return [v,i,o]}
 const a=fixture(),b=fixture(),c=api.surfaceCuts([box]),d=api.surfaceCuts([box]);
 api.clipSurface(...a,c,.65);let checkpoints=0;for(const _ of api.clipSurfaceWork(...b,d,.65))checkpoints++;
 assert.ok(checkpoints>5);assert.deepEqual(b,a);assert.equal(d.trimmed,c.trimmed);
});
test('full OSM data produces a nonzero same-density REAL phone lamp layer before the mesh finishes',()=>{
 const D=JSON.parse(fs.readFileSync(new URL('../assets/data/gy-roads-v121.json',import.meta.url),'utf8'));
 const start=props.indexOf('  function roadData()'),end=props.indexOf('  /* ---------------- 7. water',start);
 class Geo{translate(){}}
 class InstancedMesh{constructor(g,m,count){this.count=count;this.points=[]}setMatrixAt(i,m){this.points[i]=m.slice()}}
 class Object3D{constructor(){this.position={set:(...a)=>this.xyz=a};this.rotation={set(){}};this.scale={set(){}}}updateMatrix(){this.matrix=this.xyz}}
 const T={CylinderGeometry:Geo,BoxGeometry:Geo,IcosahedronGeometry:Geo,MeshStandardMaterial:Geo,InstancedMesh,Object3D};
 const run=(phone)=>{
   const fx={v121PropData:D,geo:{done:false}},info={},layers=[];let notifications=0;
   const W={__collide:()=>false,__ieLampChanged:()=>notifications++};
   const build=new Function('T','fx','info','window','root','W','M','gAt','gfx','phone',props.slice(start,end)+';return props')(T,fx,info,W,{add:m=>layers.push(m)},(e,n)=>[e,-n],()=>({}),()=>0,()=> 'real',phone);
   build();assert.equal(info.propStage,'waiting for building collision');assert.equal(layers.length,0);
   fx.geo.done=true;build();build();assert.equal(info.propStage,'ready');assert.ok(info.props.lamps>0);assert.equal(notifications,1);
   assert.equal(layers.filter(m=>m.name==='v187-lampheads').length,1);
   assert.equal(layers.find(m=>m.name==='v187-lampheads').count,info.props.lamps);
   return info.props.lamps;
 };
 assert.equal(run(true),run(false));
});
