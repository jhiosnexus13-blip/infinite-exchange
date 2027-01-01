/* Reproducible v198 arcade source fixtures. Run from repo root:
   node tests/arcade-v198-fixtures.cjs
   These use exact bundled app/input/game functions with DOM, stage, clock and
   input stand-ins; NOT WebGL rendering, physical Android or real UI activation.
*/
const assert = require('node:assert/strict');
const fs = require('node:fs');
const b = fs.readFileSync('arcade/arcade.js', 'utf8');
const section = (start,end) => {
  const i=b.indexOf(start), j=b.indexOf(end,i+1);
  assert(i>=0 && j>i, 'Expected bundle sections: '+start+' -> '+end);
  return b.slice(i,j);
};
const src=section('function or(', 'var at=');
const make=new Function('requestAnimationFrame','cancelAnimationFrame','performance','Zn','_i','yt','Yn','bn','ki','localStorage','Math',src+'\nreturn {ap,Zf,ip,Ry,tp};');
function simulate(id,hz=60,seed=11,acts){
  let now=0,cb=new Map(),seq=0,score=0,status='',disposed=0,stopped=false;
  let rng=seed,math=Object.create(Math);
  math.random=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296);
  const v=new Proxy({prop:()=>null,dispose:()=>disposed++},{get:(o,k)=>o[k]??(()=>{})});
  let sample={x:.5,y:.5,act:false,held:false};
  const g=make(f=>{cb.set(++seq,f);return seq},n=>cb.delete(n),
    {now:()=>now},()=>({poll:()=>sample,dispose:()=>{}}),()=>v,
    new Proxy({},{get:()=>()=>{}}),()=>0,()=>0,[{id,title:id}],{getItem:()=>0},math);
  const stop=g.ap(id,{canvas:{getBoundingClientRect:()=>({width:390,height:600})},
    alive:()=>!stopped,paused:()=>false,onScore:n=>score=n,onStatus:n=>status=n,
    onClock:()=>{},onReplay:()=>{}});
  for(let i=0;i<100*hz;i++){
    now=(i+1)*1000/hz;
    sample=acts?acts(i,hz):{x:math.random(),y:math.random(),act:i%(Math.max(1,Math.floor(hz/4)))===0,held:true};
    const pending=[...cb.values()];cb.clear();for(const f of pending)f(now);
    if(status.startsWith('Done')||status.startsWith('Shift over'))break;
  }
  stopped=true;stop();
  return {id,score,status,disposed,pending:cb.size};
}
const ids=['derby','air','punch','drive','step','pusher','claw','skee','gallery','wheel','plinko','squeegee','hoops','signal','runner','pulse','memory','orbit','stack','bass'];
const games=ids.map(id=>simulate(id));
for(const r of games){assert.equal(r.disposed,1,r.id);assert.equal(r.pending,0,r.id)}
assert.equal(games.filter(r=>/^(Done|Shift over)/.test(r.status)).length,19);
console.log('20 game loops smoke/cleanup; 19 seeded terminal, Orbit active at 100s',games);
const pusher=[30,60,120].map(hz=>({hz,...simulate('pusher',hz,1,(i,h)=>({x:.5,y:.4,act:i%(3*h)===0,held:false}))}));
assert.deepEqual(pusher.map(x=>x.score),[9,9,9]);console.log('Pusher fixed-cadence score',pusher);

// Exact bundle modal transaction / stale-session guard with renderer stand-in.
{
  let credits=24,fail=true,stage,stopCount=0;
  const nodes=new Map();
  class N{
    constructor(id){this.id=id;this.children=[];this.textContent='';this.style={};this.classList={toggle(){}};this.hidden=false}
    set innerHTML(s){this.children=s?[{}]:[];for(const m of s.matchAll(/id="([^"]+)"/g))nodes.set('#'+m[1],new N(m[1]))}
    querySelector(s){return this.sub??(this.sub=new N(s))}
    setAttribute(){} focus(){} click(){this.onclick?.()}
  }
  nodes.set('#phoneHost',new N('host'));nodes.set('#back',new N('back'));
  const seg=section('var ds=null,','var nu=new URLSearchParams');
  const api=new Function('at','Ta','ur','Kn','Aa','ki','un','ql','hr','Ma','tu','eu','performance','yt','yu','ap','bn','addEventListener','zl','console',seg+'\nreturn {su,Ui,alive:()=>arcadeSession};')(
    s=>nodes.get(s),()=>{},()=>credits,()=>2,n=>credits+=n,
    [{id:'pusher',title:'Penny',tag:'P',accent:'#fff',ink:'#000',how:'Tap'}],
    s=>s,()=>'',()=>0,()=>false,()=>()=>{},()=>{},
    {now:()=>2000},{start(){}},()=>{},
    (id,s)=>{if(fail)throw new Error('WebGL2 denied');stage=s;return()=>stopCount++},
    ()=>0,()=>{},()=>{},{warn(){}});
  api.su('pusher');assert.equal(credits,24);assert(nodes.get('#failedClose')?.onclick);assert(nodes.get('#failedRetry')?.onclick);
  fail=false;nodes.get('#failedRetry').click();assert.equal(credits,22);assert(stage.alive());
  const prior=stage;api.Ui();assert.equal(credits,22);assert.equal(prior.alive(),false);assert.equal(stopCount,1);
  api.su('pusher');assert.equal(credits,20);assert(stage.alive());assert.equal(prior.alive(),false);
  prior.onScore(999);assert.equal(nodes.get('#score').textContent,'0');
  console.log('Launch denied/valid retry/close/new round/stale callback PASS');
}

// Exact keyboard handler: inputs targeted to native controls must not be cancelled
// or become gameplay actions. Canvas focus still routes actions to gameplay.
{
  const seg=section('function Zn(','var ld='),handlers={};
  const canvas={addEventListener(){},removeEventListener(){},getBoundingClientRect:()=>({left:0,top:0,width:390,height:600}),focus(){}};
  const doc={activeElement:null};
  const factory=new Function('Mt','dr','_u','document','addEventListener','removeEventListener','navigator',seg+'\nreturn Zn')(
    n=>Math.min(.96,Math.max(.04,n)),()=>false,new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS']),doc,(k,v)=>handlers[k]=v,()=>{},{});
  const pad=factory(canvas);
  for(const name of ['Close','Pause','Sound','Play again','canvas'])for(const key of ['Enter','Space']){
    const target=name==='canvas'?canvas:{name};doc.activeElement=target;let prevented=false;
    handlers.keydown({target,code:key,type:'keydown',preventDefault(){prevented=true}});
    const action=pad.poll(.016).act;
    handlers.keyup({target,code:key,type:'keyup',preventDefault(){}});
    assert.equal(prevented,target===canvas,name+' '+key);assert.equal(action,target===canvas,name+' '+key);
  }
  pad.dispose();console.log('Keyboard 8 native focus + 2 canvas actions PASS');
}
