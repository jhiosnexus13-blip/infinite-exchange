import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {horizonScale,SHOAL} from '../assets/js/world-offshore.js';
import {getSurfaceTexture,metricSurfaceUV} from '../assets/js/world-surface-palette.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('offshore objects retain bearing/angular size under short camera far, without increasing town draw range',()=>{
 const far=1600,p=[130,38,-2690],q=[3100,60,-3400],v=q.map((x,i)=>x-p[i]),d=Math.hypot(...v),k=horizonScale(far,d+140);
 const projected=v.map((x,i)=>p[i]+k*x),delta=projected.map((x,i)=>x-p[i]);
 assert.ok(Math.hypot(...delta)<far);
 for(let i=0;i<3;i++)assert.ok(Math.abs(v[i]/d-delta[i]/Math.hypot(...delta))<1e-12);
 assert.ok(k>0&&k<1);assert.equal(horizonScale(10000,4000),1);
 const src=read('assets/js/world-v63.js');assert.ok(src.includes('initScroby'));assert.ok(!src.includes('rotors.push'));
});
test('mapped Scroby shoal outline and source ownership, not permanent invented land; opaque sea horizon depth stays behind scene',()=>{
 assert.equal(SHOAL.length,25);assert.ok(SHOAL.every(([la,lo])=>la>=52.619&&la<=52.659&&lo>=1.780&&lo<=1.794));
 assert.match(read('assets/js/world-offshore.js'),/1487795282/);assert.match(read('assets/js/world-offshore.js'),/not tide or bathymetry/);
 const fx=read('assets/js/world-fx.js');assert.match(fx,/aShore>420\.0 && gl_Position\.w>0\.0/);assert.match(fx,/gl_Position\.z=min/);
});
test('surface texture cache shares actual map objects but preserves distinct colour-space; UVs in metres',()=>{
 let loads=0;class Loader{load(){loads++;return {};}}class A{constructor(a,n){this.array=a;this.itemSize=n;}}
 const T={TextureLoader:Loader,RepeatWrapping:1,SRGBColorSpace:'s',LinearSRGBColorSpace:'l',BufferAttribute:A},fx={};
 assert.equal(getSurfaceTexture(T,fx,'grass',true),getSurfaceTexture(T,fx,'grass',true));assert.notEqual(getSurfaceTexture(T,fx,'grass',false),getSurfaceTexture(T,fx,'grass',true));assert.equal(loads,2);
 const g={attributes:{position:{count:2,getX:i=>i*10,getZ:i=>i*5}},setAttribute(n,a){this.attributes[n]=a}};
 metricSurfaceUV(T,g,5);assert.deepEqual([...g.attributes.uv.array],[0,0,2,1]);
 for(const p of ['world-v159.js','world-v160.js']){const s=read('assets/js/'+p);assert.match(s,/grassSurface/);assert.match(s,/conformSurface/);assert.match(s,/terrainConformed/);}
});
