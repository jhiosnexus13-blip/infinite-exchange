import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createWorldDiagnostics} from '../assets/js/world-diagnostics.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('opaque tower override removed from source and imports; clear exterior still retained',()=>{
  const fx=read('assets/js/world-fx.js'),room=read('assets/js/world-v152.js');
  assert.ok(!fs.existsSync(new URL('../assets/js/world-v158.js',import.meta.url)));
  assert.ok(!fx.includes("world-v158.js")&&!fx.includes("fx.v158"));
  assert.match(room,/opacity: 0.045/);assert.match(room,/depthWrite: false/);assert.match(read('assets/js/world-v146.js'),/corner mullions/);
});
test('generic addresses and unsupported coloured parade lights are not instantiated/downloaded',()=>{
  const rooms=read('assets/js/world-v128.js'),env=read('assets/js/world-env.js');
  assert.ok(!rooms.includes('gy-housenumbers-v134.json')&&!rooms.includes('putPlate(')&&!rooms.includes('numFor('));
  assert.ok(rooms.includes('st.doors.push')&&rooms.includes('side: \'back\''));
  assert.ok(!env.includes('E.strMat')&&!env.includes('strUpdate('));assert.match(env,/parade_bulbs: 0/);
  assert.match(env,/v195h-lamp-glow/);
});
test('keyboard/mouse selects key mode immediately; only true coarse touch starts sticks; narrow audio retained in controls menu',()=>{
 const w=read('assets/js/world.js'),v=read('assets/js/world-v188.js'),ui=read('assets/js/world-v115-ui.js');
 assert.match(w,/matchMedia\('\(hover:none\)'\)/);
 assert.match(w,/e\.pointerType === 'touch'/);
 assert.ok(!v.includes("now - this._lastTouch) < 2500"));
 assert.ok(!v.includes("addEventListener('pointerdown', e => ieInput.setInput"));
 assert.match(ui,/#v188-amb-hud\{display:none!important\}/);
 assert.match(ui,/#v115panel #v188-amb-menu/);assert.match(ui,/content:"← JHIOS"/);
});
test('world stays stopped if tab visibility returns while arcade owns the pause',()=>{
 const s=read('assets/js/world.js'),a=s.indexOf('let worldLoopWanted=true'),b=s.indexOf('/* test/debug hook',a);
 let t=[],started=0,stopped=0;const document={hidden:false,addEventListener(k,f){this.change=f}},window={};
 const clock={elapsedTime:12,start(){started++;this.elapsedTime=0},stop(){stopped++}};
 const renderer={setAnimationLoop(f){t.push(!!f)}},tick=()=>{};
 const keys=new Set(['f']),sm={mv:1,st:1,turn:1},stickL={x:1,y:1},stickR={x:1,y:1};
 new Function('document','window','renderer','clock','tick','keys','sm','stickL','stickR',s.slice(a,b))(document,window,renderer,clock,tick,keys,sm,stickL,stickR);
 window.__ieWorldLoop(false);document.hidden=true;document.change();document.hidden=false;document.change();
 assert.deepEqual(t,[true,false]);window.__ieWorldLoop(true);assert.deepEqual(t,[true,false,true]);
 assert.equal(keys.size,0);assert.deepEqual(sm,{mv:0,st:0,turn:0});assert.match(read('assets/js/world-v114-arcade.js'),/e.source === activeFrame.contentWindow/);
 assert.equal(clock.elapsedTime,12);assert.equal(started,2);assert.equal(stopped,1);
});
test('debug sampler dedupes resources, distinguishes inherited-hidden geometry and measures unclamped frame times',()=>{
 const g={},m={map:{isTexture:true}},scene={visible:true,children:[{name:'old',visible:false,children:[{isMesh:true,geometry:g,material:m}]},{name:'current',children:[{isMesh:true,geometry:g,material:m}]}]};
 let now=0;const renderer={info:{render:{calls:6,triangles:100},memory:{geometries:1,textures:1},programs:[{}]}};
 const d=createWorldDiagnostics(scene,renderer,()=>({gfx:'real'}),()=>now);
 assert.equal(d.snapshot().scene.uniqueGeometries,1);assert.equal(d.snapshot().scene.roots.find(x=>x.name==='old').hiddenMeshes,1);
 d.start(60);d.frame();now=100;d.frame();now=200;d.frame();now=1700;d.frame();
 const r=d.finish();assert.equal(r.p95Ms,100);assert.equal(r.averageFps,10);assert.equal(r.gapsOver1s,1);assert.equal(r.p95Calls,6);
});
