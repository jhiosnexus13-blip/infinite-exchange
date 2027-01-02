import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const earth=read('assets/js/world-v114-earth.js'),flight=read('assets/js/world-v157.js');
const a=earth.indexOf('export function sampleTerrainGrid'),b=earth.indexOf('const AIRFIELD_INFIELD',a);
const sampleTerrainGrid=new Function(earth.slice(a,b).replace('export function','function')+'return sampleTerrainGrid')();
const grid={x0:0,z0:0,dx:10,dz:10,nx:1,nz:1,y:new Float32Array([0,2,4,12])};
test('actual rendered terrain diagonal controls height and collision',()=>{
 assert.ok(Math.abs(sampleTerrainGrid(grid,2,2)-1.2)<1e-9);assert.ok(Math.abs(sampleTerrainGrid(grid,8,8)-8.4)<1e-9);assert.equal(sampleTerrainGrid(grid,5,5),3);
 assert.equal(sampleTerrainGrid(grid,-1,2),null);assert.ok(earth.includes('return heightAt(x,z);'));assert.ok(earth.includes('yy[i]=pos.getY(i)'));
});
test('surface projection preserves area, terrain diagonal and exact lift on a rolling cell',()=>{
 class A{constructor(array,size){this.array=array;this.count=array.length/size;this.size=size}getX(i){return this.array[i*this.size]}getY(i){return this.array[i*this.size+1]}getZ(i){return this.array[i*this.size+2]}}
 class G{attributes={};setAttribute(k,a){this.attributes[k]=a}computeVertexNormals(){}computeBoundingSphere(){}}
 const c=earth.indexOf('  function conformSurface('),d=earth.indexOf('  /* ---- terrain mesh',c);
 const f=new Function('terrainGrid','heightAt','T',earth.slice(c,d)+'return conformSurface;')(grid,(x,z)=>sampleTerrainGrid(grid,x,z),{BufferGeometry:G,Float32BufferAttribute:A});
 const geo={attributes:{position:new A([0,0,0,10,0,0,10,0,10,0,0,10],3),uv:new A([0,0,1,0,1,1,0,1],2)},index:{array:[0,1,2,0,2,3]}};
 const out=f(geo,.09).attributes.position.array;let err=0,cross=0,area=0;
 for(let i=0;i<out.length;i+=9){const diag=[];for(let j=0;j<9;j+=3){const x=out[i+j],y=out[i+j+1],z=out[i+j+2];err=Math.max(err,Math.abs(y-sampleTerrainGrid(grid,x,z)-.09));diag.push(x+z-10)}if(Math.min(...diag)<-1e-7&&Math.max(...diag)>1e-7)cross++;area+=Math.abs((out[i+3]-out[i])*(out[i+8]-out[i+2])-(out[i+6]-out[i+2])*(out[i+5]-out[i]))*.5}
 // Use standard cross product for area (both projected triangles remain inside their terrain halves).
 area=0;for(let i=0;i<out.length;i+=9)area+=Math.abs((out[i+3]-out[i])*(out[i+8]-out[i+2])-(out[i+6]-out[i])*(out[i+5]-out[i+2]))*.5;
 assert.equal(out.length/9,4);assert.equal(cross,0);assert.ok(Math.abs(area-100)<1e-9);assert.ok(err<1e-9);
});
function sample(curve){const out=[];const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,k)=>a.map(x=>x*k),norm=a=>Math.hypot(...a);for(let i=0;i<curve.length-1;i++){const p1=curve[i],p2=curve[i+1],p0=curve[i-1]??sub(mul(p1,2),p2),p3=curve[i+2]??sub(mul(p2,2),p1);let d0=Math.sqrt(norm(sub(p0,p1))),d1=Math.sqrt(norm(sub(p1,p2))),d2=Math.sqrt(norm(sub(p2,p3)));if(d1<1e-4)d1=1;if(d0<1e-4)d0=d1;if(d2<1e-4)d2=d1;const t1=mul(add(sub(mul(sub(p1,p0),1/d0),mul(sub(p2,p0),1/(d0+d1))),mul(sub(p2,p1),1/d1)),d1),t2=mul(add(sub(mul(sub(p2,p1),1/d1),mul(sub(p3,p1),1/(d1+d2))),mul(sub(p3,p2),1/d2)),d1);for(let j=0;j<100;j++){const t=j/100,tt=t*t,ttt=tt*t;out.push(p1.map((x,k)=>(2*ttt-3*tt+1)*x+(ttt-2*tt+t)*t1[k]+(-2*ttt+3*tt)*p2[k]+(ttt-tt)*t2[k]));}}out.push(curve.at(-1));return out;}
test('simulated western departure avoids parked heli and reaches continuous free-flight altitude',()=>{
 const taxi=JSON.parse(flight.match(/const TAXI_WEST=(\[\[.*?\]\]);/)[1]),roll=JSON.parse(flight.match(/const RUN_CLIMB=(\[\[.*?\]\]);/)[1]);
 const baseline=[[-955,3632,0],[-930,3628,0],[-899,3623,0],[-888.2,3599.7,0],[-840,3505,0],[-806,3440,0],[-812,3434,0]];
 const min=p=>Math.min(...sample(p).map(q=>Math.hypot(q[0]+904.75,q[1]-3626.95)));
 assert.ok(min(baseline)<2);assert.ok(min(taxi)>50&&min(roll)>50);
 assert.deepEqual(taxi.at(-1),roll[0]);assert.ok(roll.at(-1)[2]>=50);
 assert.ok(flight.includes('Math.max(0,tmp.y)'));assert.ok(flight.includes("pts:near?TOUR:[['@'],...TOUR]"));
 const length=pts=>sample(pts).reduce((s,p,i,a)=>i?s+Math.hypot(...p.map((v,j)=>v-a[i-1][j])):0,0);
 assert.ok(length(taxi)/22+length(roll)/42<18);
});
