import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createSceneSweep} from '../assets/js/world-scene-budget.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('v198c scene discovery is bounded, discovers late children and suspends cleanly',()=>{
 let seen=[],done=0,now=0;const root={children:Array.from({length:1800},(_,id)=>({id,children:[]}))};
 const sweep=createSceneSweep(root,{visit(o){seen.push(o);now+=.2;},complete(){done++;},maxNodes:160,budgetMs:2,now:()=>now,interval:0});
 for(let i=0;done<1&&i<1000;i++)sweep.tick(i/60);
 assert.equal(seen.length,1801);assert.equal(done,1);assert.ok(sweep.stats.maxTick<=160);
 const late={id:'late',children:[]};root.children.push(late);seen=[];
 for(let i=1000;done<2&&i<2000;i++)sweep.tick(i/60);
 assert.ok(seen.includes(late));sweep.cancel();assert.equal(sweep.tick(5000),0);sweep.restart();assert.ok(sweep.tick(5001)>0);
});
const testLighting=(source,create)=>{const s=source.replace(/^import .*$/m,"").replace("export function initV186","function initV186");const createMat=()=>{
class Mat{constructor(opts={}){this.userData={};this.visible=true;this.depthWrite=true;this.depthTest=true;this.opacity=1;this.color={r:.5,g:.5,b:.5,clone(){return this}};Object.assign(this,opts)}onBeforeCompile(){}customProgramCacheKey(){return 'base'}dispose(){this.disposed=true}}
class Basic extends Mat{constructor(opts){super(opts);this.isMeshBasicMaterial=true}}
class Std extends Mat{constructor(opts){super(opts);this.isMeshStandardMaterial=true}}
class Phy extends Std{constructor(opts){super(opts);this.isMeshPhysicalMaterial=true}}
class Vec2{constructor(x,y){this.x=x;this.y=y}}
class Tex{constructor(){this.repeat={set(){}};this.offset={x:0,y:0}}}
return {Material:Mat,MeshBasicMaterial:Basic,MeshStandardMaterial:Std,MeshPhysicalMaterial:Phy,Vector2:Vec2,CanvasTexture:Tex,Color:class{},RepeatWrapping:1,FrontSide:0,DoubleSide:2,NormalBlending:1};
};
const T=createMat(),W={__gfx:"solid"},doc={createElement(){return {getContext(){return {createImageData(){return {data:new Uint8Array(128*128*4)}},putImageData(){}}}}}},root2={children:[],traverse(){throw Error("full traverse must not run")}},src=new T.MeshBasicMaterial(),road=new T.MeshStandardMaterial(),brick=new T.MeshBasicMaterial();brick.customProgramCacheKey=()=>'v127brick-localv';brick.onBeforeCompile=sh=>{sh.vertexShader+=' brick';sh.fragmentShader+=' brick'};
const geom={getAttribute(){return true}},mesh=(material,name)=>({isMesh:true,visible:true,material,name,geometry:geom,userData:{},children:[],parent:root2});
const m0=mesh(src,"wall"),m1=mesh(src,"wall"),g=mesh(src,"grass"),r=mesh(road,"v121-carriageway"),b=mesh(brick,"wall");root2.children=[m0,m1,g,r,b,...Array.from({length:1800},()=>mesh(src,"wall"))];
const init=new Function("window","document","createSceneSweep",s+"return initV186;")(W,doc,create);const api=init({T,S:root2});for(let i=0;i<100;i++)api.update(i/60);const sh={vertexShader:'',fragmentShader:''};b.material.onBeforeCompile(sh);const real={lit:api.info.lit,wet:api.info.wet,variants:api.info.variants,maxTick:api.info.sweep.maxTick,shared:m0.material===m1.material,grassDistinct:g.material!==m0.material,brickPreserved:sh.vertexShader.includes(' brick'),noWorldDerivative:!sh.fragmentShader.includes('vW69')};const newer=new T.MeshStandardMaterial();m0.material=newer;W.__gfx="neon";api.update(2);const neon={restored:m1.material===src,road:r.material===road,brick:b.material===brick,keepsNewer:m0.material===newer,lit:api.info.lit,maxTick:api.info.sweep.maxTick};W.__gfx="solid";for(let i=0;i<100;i++)api.update(2+i/60);return {real,neon,switchBack:{shared:m1.material===root2.children[5].material,keepsNewer:m0.material===newer,variants:api.info.variants}}};
test('v198c staged lighting shares variants and preserves brick hooks and newer material ownership on NEON',()=>{
 const create=(root,opts)=>createSceneSweep(root,{...opts,now:()=>0});
 const r=testLighting(read('assets/js/world-v186.js'),create);
 assert.equal(r.real.lit,1804);assert.equal(r.real.wet,1);assert.equal(r.real.variants,4);assert.ok(r.real.maxTick<=220);
 for(const k of ['shared','grassDistinct','brickPreserved','noWorldDerivative'])assert.equal(r.real[k],true);
 for(const k of ['restored','road','brick','keepsNewer'])assert.equal(r.neon[k],true);
 assert.equal(r.neon.lit,0);assert.equal(r.switchBack.variants,4);assert.ok(r.switchBack.shared&&r.switchBack.keepsNewer);
});
test('v198c facade visibility restores only original owner state; mode catalogue labels are not second-owned',()=>{
 const s=read('assets/js/world-v116.js');const a=s.indexOf('  const largeSprites='),b=s.indexOf('  window.__gfx = gfx;',a);
 const c=s.indexOf('  function spriteMode('),d=s.indexOf('  function discoverLegacy(',c);
 const api=new Function('S','neonObjs','keepPlayers','inPlayer',s.slice(a,b)+s.slice(c,d)+';return {facadeMode,spriteMode}')({},[],()=>false,()=>false);
 const m=(visible,key)=>({isMesh:true,material:{customProgramCacheKey:()=>key},visible});
 const hidden=m(false,'facade69'),shown=m(true,'v127brick-localv');
 api.facadeMode(hidden,true);api.facadeMode(shown,true);assert.equal(shown.visible,false);api.facadeMode(hidden,false);api.facadeMode(shown,false);
 assert.equal(hidden.visible,false);assert.equal(shown.visible,true);
 const label={visible:true,position:{y:25},scale:{x:12,y:12}};api.spriteMode(label,true);assert.equal(label.visible,false);api.spriteMode(label,false);assert.equal(label.visible,true);
 const update=s.slice(s.indexOf('  function update(t) {',s.indexOf('  function hideRealisticFloaters()')));
 assert.ok(update.includes('sceneSweep.tick'));assert.ok(!update.includes('S.traverse'));assert.ok(!update.includes('reducePopin'));
});
test('v198c FPS diagnostic observes real 10fps and resets across pause',()=>{
 const s=read('assets/js/world-v187.js'),i=s.indexOf('  let fpsAcc=0'),j=s.indexOf('\n  }',s.indexOf('function autoQuality',i))+4;
 let tick=0;const info={},R={shadowMap:{enabled:true}},CAM={far:4000,updateProjectionMatrix(){}},win={},doc={hidden:false,addEventListener(){}};
 const api=new Function('performance','document','window','info','fx','CAM',s.slice(i,j)+'return {autoQuality,resetFPS};')({now:()=>tick},doc,win,info,{renderer:R},CAM);
 api.autoQuality();for(let n=0;n<100;n++){tick+=100;api.autoQuality();}
 assert.equal(info.fps,10);assert.equal(R.shadowMap.enabled,false);assert.equal(typeof win.__resetWorldFPS,'function');
 api.resetFPS();tick+=100000;api.autoQuality();for(let n=0;n<200;n++){tick+=1000/60;api.autoQuality();}
 assert.equal(info.fps,60);
});
