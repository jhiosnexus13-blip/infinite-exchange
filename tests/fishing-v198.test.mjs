import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('bottle fishing requires fresh strike, pauses collection and stores catch once',()=>{
 class Vec {constructor(x=0,y=0,z=0){this.set(x,y,z)}set(x,y,z){Object.assign(this,{x,y,z});return this}copy(p){return this.set(p.x,p.y,p.z)}}
 const el=()=>({hidden:true,style:{},dataset:{},appendChild(){},querySelector(){return el()}});
 let saved=[],writes=0;const localStorage={getItem:k=>k==='jx_mute'?'1':null,setItem:(k,v)=>{saved=JSON.parse(v);writes++}};
 const P={pos:new Vec(-784,1.7,-2854.6)},window={__groundParts:[()=>0]},document={hidden:false,createElement:el,addEventListener(){},body:{classList:{contains:()=>false}}};
 const context={window,document,location:{search:''},localStorage,navigator:{getGamepads:()=>[]},addEventListener(){},Math,console};
 let code=fs.readFileSync(new URL('../assets/js/world-v195-fishing.js',import.meta.url),'utf8').replace('export function','function');
 // Inject fixture state only at the module boundary; all game transition code is unchanged.
 code=code.replace('  return { info, update };',`
 const stub=()=>({visible:true,position:new T.Vector3(),rotation:{x:0,y:0},geometry:{attributes:{position:{setXYZ(){}}}}});
 grp=stub();line=stub();floatB=stub();heldBottle=stub();heldBottle.visible=false;rodTip={getWorldPosition(v){v.set(0,1,0)}};
 card=COLL_ELEMENT();coll=COLL_ELEMENT();hud=COLL_ELEMENT();meter=COLL_ELEMENT();meterFill=COLL_ELEMENT();meterZone=COLL_ELEMENT();statusEl=COLL_ELEMENT();
 built=true;info.active=true;state='waiting';info.state=state;stT=0;biteAt=.01;holding=true;
 const bottle=stub();bottle.userData={gone:0,x0:-784,z0:-2860,ph:0};bottles.push(bottle);target={x:-784,z:-2860,b:bottle};
 return {info,update,test:{holdOn,holdOff,openCollection,closeCollection,closeCard,state:()=>state,progress:()=>progress,holding:()=>holding,bottle,card,coll}};
 `);
 context.COLL_ELEMENT=el;vm.runInNewContext(code+';globalThis.init=initV195Fishing;',context);
 const r=context.init({T:{Vector3:Vec},P,S:{},CAM:{},warp:(e,n)=>({x:e,z:-n}),fx:{}}),t=r.test;
 r.update(0,.1);assert.equal(t.state(),'bite');r.update(.1,.1);assert.equal(t.state(),'bite','held Cast must not auto-strike');
 t.holdOff();t.holdOn();assert.equal(t.state(),'reeling');assert.equal(t.progress(),.25);
 t.openCollection();assert.equal(t.holding(),false);for(let i=0;i<30;i++)r.update(i,.1);
 assert.equal(t.progress(),.25);assert.equal(r.info.caught,0);assert.equal(t.coll.hidden,false);assert.equal(t.card.hidden,true);
 t.closeCollection();t.holdOn();for(let i=0;i<25;i++)r.update(i,.1);
 assert.equal(t.state(),'caught');assert.equal(r.info.caught,1);assert.equal(writes,1);assert.equal(saved.length,1);
 r.update(0,.1);assert.equal(t.bottle.visible,false,'caught bottle stays hidden during note display');
 t.closeCard();r.update(0,.1);assert.equal(t.bottle.visible,false);assert.equal(writes,1);
});
