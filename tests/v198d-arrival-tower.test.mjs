import fs from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {coreWorldProgress} from '../assets/js/world-loading.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
function full(){return {landmarks:{},G:{},geo:{done:true},COL:new Map(),earth:{info:{ready:true,terrain:true}},v121Info:{ready:true},v69:{info:{skinsDone:true}},v115s:{info:{done:true}},streets:{},v63:{},v196b:{info:{ready:true}},v146:{},v152:{},seaMesh:{}};}
test('loader waits for real critical stage completion; first render and roads missing do not unlock',()=>{
 assert.deepEqual(coreWorldProgress({},false).percent,0);
 assert.equal(coreWorldProgress({},true).percent,10);
 const fx=full();fx.v121Info={stage:'clipping sides'};
 assert.equal(coreWorldProgress(fx,true).percent,80);assert.equal(coreWorldProgress(fx,true).ready,false);
 fx.v121Info.ready=true;assert.equal(coreWorldProgress(fx,true).percent,100);assert.equal(coreWorldProgress(fx,true).ready,true);
});
test('terrain errors and incomplete collision do not silently present 100%; explicit disabled mode may omit stage',()=>{
 const fx=full();fx.earth.info.err='offline';fx.earth.info.terrain=false;
 assert.equal(coreWorldProgress(fx,true).ready,false);assert.equal(coreWorldProgress(fx,true).failure,'Terrain could not load');
 assert.equal(coreWorldProgress(fx,true,{IE_V114_EARTH:false}).ready,true);
 fx.geo.done=false;assert.equal(coreWorldProgress(fx,true,{IE_V114_EARTH:false}).ready,false);
});
test('one themed loader embeds original guide; no incomplete timeout or early navigation',()=>{
 const w=read('assets/js/world-welcome.js'),main=read('assets/js/world.js'),ui=read('assets/js/world-ui.js'),gp=read('assets/js/world-gamepad.js'),html=read('world.html'),gate=read('assets/js/world-load-gate.js');
 assert.equal((html.match(/world-load-gate\.js/g)||[]).length,1);assert.match(html,/world-load-gate\.js\?v=198f/);assert.match(html,/world\.js\?v=198f/);
 assert.match(w,/window\.__ieGate\.attachGuide/);assert.doesNotMatch(w,/<progress/);assert.match(w,/if\(!window\.__ieLoadState\?\.ready\)return/);
 assert.match(w,/skipB.disabled=!window\.__ieLoadState\?\.ready/);assert.match(main,/const locked=!!\(window.__worldLoading\|\|window.__welcomeOpen\|\|window.__ieNavLock\)/);
 assert.match(ui,/if\(!window.__ieLoadState\?\.ready\)return/);assert.match(gp,/window.__worldLoading&&/);
 assert.match(gate,/window.__worldLoading=true/);assert.doesNotMatch(gate,/ENTER ANYWAY|finish\(true\)/);assert.match(gate,/if \(ready\) finish\(\)/);assert.match(gate,/RETRY \/ TRY LITE MODE/);
 const pos=gate.indexOf('const realPct ='),end=gate.indexOf('const paint =',pos);
 const win={__ieCoreState:{percent:100,ready:false,stage:'sea'},__ieFrames:100};
 const measure=new Function('window',`let settleAt=null,prewarmed=false;${gate.slice(pos,end)};return realPct;`)(win);
 assert.equal(measure().ready,false);assert.equal(measure().p,88);
 win.__ieCoreState.ready=true;assert.equal(measure().ready,false);win.__ieFrames=123;assert.equal(measure().ready,false);win.__ieFrames=124;assert.equal(measure().ready,true);
 win.__ieCoreState={percent:100,ready:false,failure:'terrain'};assert.equal(measure().ready,false);assert.equal(measure().failure,'terrain');
});
test('tower exterior decorative frame is opaque outside; narrow trim and clear glass inside; collision owner remains',()=>{
 const outer=read('assets/js/world-v146.js'),room=read('assets/js/world-v152.js');
 assert.match(outer,/drumFrameMat=new T.MeshBasicMaterial\(\{vertexColors:true,side:T.DoubleSide,transparent:false,opacity:1,depthWrite:true/);
 assert.match(outer,/drumFrameMesh.visible=!inView/);assert.match(room,/opacity: 0.045/);assert.match(room,/u-.025,u\+.025/);assert.match(room,/window band collision/);
 const a=outer.indexOf('const inView='),b=outer.indexOf(';drumFrameMesh.visible',a);
 const isInside=new Function('pos','window','fx','D0','D1','root',outer.slice(a,b)+';return inView');
 const root={position:{x:0,z:0}},W={},fx={v152:{}};
 assert.equal(isInside({x:0,y:38,z:0},W,fx,36.2,41,root),true);
 assert.equal(isInside({x:12,y:38,z:0},W,fx,36.2,41,root),false);
 assert.equal(isInside({x:0,y:3,z:0},W,fx,36.2,41,root),false);
});
