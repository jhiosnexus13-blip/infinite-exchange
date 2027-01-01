import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPedestrianNetwork,routePose} from '../assets/js/world-pedestrian-routes.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const rows=JSON.parse(read('assets/data/gy-roads-v121.json')).roads;
const warp=(e,n)=>[e,-n], flat=()=>0;
test('no default-origin route, no motorway/bridge/no-pavement/service route; footpaths and real side strips only',()=>{
 const r=[[0,2,0,0,[100,100,140,100]],[2,6,0,0,[100,150,140,150]],[2,6,4,0,[100,200,140,200]],[2,6,1,0,[100,250,140,250]],[1,4,0,0,[100,300,140,300]],[5,10,0,0,[100,350,140,350]]];
 const n=createPedestrianNetwork(r,warp,()=>false,flat);
 assert.ok(n.routes.every(q=>q.mid[0]>=100 && q.mid[1]>-180));
 assert.ok(n.routes.some(q=>q.path));assert.ok(n.routes.some(q=>!q.path));
 assert.equal(n.safe([120,-150]),false);
 assert.equal(n.safe([120,-154.05]),true);
});
test('every planned segment checks obstacles, road clearance and slopes; extensions connect exactly',()=>{
 const r=[[0,2,0,0,[0,0,80,0]],[2,6,0,0,[40,-20,40,20]]];
 const n=createPedestrianNetwork(r,warp,(x,z)=>x>12&&x<20,flat);
 const c=new Set(),q=n.choose([0,0],2,c);
 assert.ok(q);assert.ok(n.clear(q.a,q.b));assert.equal(n.clear([0,0],[30,0]),false);assert.equal(n.clear([35,0],[45,0]),false);
 const a=createPedestrianNetwork([[0,2,0,0,[0,0,100,0]]],warp,()=>false,flat);
 const first=a.routes[0];const next=a.onward(first.b,first.id,0,new Set([first.id]));
 assert.ok(next);assert.deepEqual(next.points[0],first.b);
 assert.deepEqual([routePose(next.points,0).x,routePose(next.points,0).z],first.b);
 const slope=createPedestrianNetwork([[0,2,0,0,[0,0,20,0]]],warp,()=>false,x=>x>10?4:0);
 assert.equal(slope.clear([1,0],[19,0]),false);
});
function blocker(G){
 const grid=new Map(),C=32;
 const add=p=>{let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);z0=Math.min(z0,p[i+1]);z1=Math.max(z1,p[i+1]);}
  for(let x=Math.floor(x0/C);x<=Math.floor(x1/C);x++)for(let z=Math.floor(z0/C);z<=Math.floor(z1/C);z++){const k=x+':'+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(p);}};
 for(const b of G.buildings)add(b[1]);for(const p of G.water)add(p);
 const inside=(p,x,z)=>{let c=false;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){const a=p[i],b=p[i+1],d=p[j],e=p[j+1];if((b>z)!==(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c;}return c};
 return (x,z,r)=>{const n=-z;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of grid.get((Math.floor(x/C)+i)+':'+(Math.floor(n/C)+j))||[])if(inside(p,x,n)||Array.from({length:8},(_,k)=>k*Math.PI/4).some(a=>inside(p,x+r*Math.cos(a),n+r*Math.sin(a))))return true;return false};
}
test('real map input assigns separate safe routes to geographically distributed district seeds in full and lite source fixtures',()=>{
 const s=read('assets/js/world-v188.js'),start=s.indexOf('const DISTRICT_SEEDS ='),end=s.indexOf(';',start);
 const seeds=new Function(s.slice(start,end)+';return DISTRICT_SEEDS')();
 for(const path of ['assets/data/yarmouth-geo.json','assets/data/yarmouth-geo-lite.json']){
   const G=JSON.parse(read(path)),net=createPedestrianNetwork(rows,warp,blocker(G),flat),claimed=new Set(),poses=[];
   for(let i=0;i<seeds.length;i++){const q=net.choose(warp(...seeds[i]),i,claimed,p=>poses.some(v=>Math.hypot(p[0]-v.x,p[1]-v.z)<5));if(!q)continue;claimed.add(q.id);assert.ok(net.clear(q.a,q.b));poses.push(routePose(q.points,.5));}
   const north=poses.filter(p=>p.z<-1000).length,south=poses.filter(p=>p.z>1000).length;
   assert.ok(poses.length>=20,`${path}: ${poses.length}`);assert.ok(north>=4&&south>=4,`${north}/${south}`);assert.equal(claimed.size,poses.length);
   console.log(path, 'routes',net.routes.length,'assigned',poses.length,'north',north,'south',south);
 }
});
test('speculative façade window layer removed at builder; tower clear single glazing, existing exterior and safety remain',()=>{
 const f=read('assets/js/world-v187.js'),s=read('assets/js/world-v152.js'),outer=read('assets/js/world-v146.js'),v=read('assets/js/world-v188.js');
 assert.ok(!f.includes("fg.name = 'v187-frames'"));
 assert.ok(!s.includes('white inner linings'));assert.ok(!s.includes('horizontal transom'));assert.ok(s.includes('opacity: 0.045'));assert.ok(s.includes('depthWrite: false'));
 assert.ok(s.includes('window band collision'));assert.ok(outer.includes('corner mullions'));assert.ok(s.includes('return pads'));assert.ok(s.includes("kind !== 'ret'")&&s.includes('sg.rotation.set(-Math.PI/2,0,0)'));
 assert.ok(!v.includes('const roads = fx.roads || []'));assert.ok(!v.includes('window.__ieFx && window.__ieFx.v121Data'));assert.match(v,/clone.visible = false/);
});
