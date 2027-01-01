import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('Manhunt decline, suffixed presence tag, and replay visibility lifecycle', () => {
  class Vec {set(x,y,z){Object.assign(this,{x,y,z});return this;}}
  class Obj {constructor(){this.children=[];this.userData={};this.position=new Vec();this.rotation=new Vec();this.visible=true;} add(o){this.children.push(o);o.parent=this;}removeFromParent(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);this.parent=null;}}
  class Mesh extends Obj {constructor(geometry,material){super();Object.assign(this,{geometry,material});}}
  class Resource {dispose(){this.disposed=true;}}
  class Element {constructor(){this.children=[];this.style={};this.hidden=false;} appendChild(e){this.children.push(e);}append(...e){this.children.push(...e);}set innerHTML(s){this.html=s;this.children=[];}get innerHTML(){return this.html;}getContext(){return {fillRect(){},strokeRect(){},fillText(){}};}click(){this.onclick?.();}}
  const body=new Element(),head=new Element(),document={body,head,createElement:()=>new Element()};
  const T={Group:Obj,Mesh,MeshStandardMaterial:Resource,MeshBasicMaterial:Resource,CanvasTexture:Resource,CylinderGeometry:Resource,SphereGeometry:Resource,PlaneGeometry:Resource,RingGeometry:Resource,DoubleSide:2,SRGBColorSpace:'srgb'};
  const P={pos:new Vec().set(-640,1.7,-610)},S=new Obj(),others=new Map(),fx={presence:{others}};
  let now=100000;
  const window={__groundParts:[()=>0],__rideStops:[]},ctx={window,document,performance:{now:()=>now,timeOrigin:1000000},Date,Math,addEventListener(){}};
  const code=fs.readFileSync(new URL('../assets/js/world-v168.js',import.meta.url),'utf8').replace('export function','function');
  vm.runInNewContext(code+';globalThis.init=initV168;',ctx);
  const r=ctx.init({T,S,warp:(e,n)=>({x:e,z:-n}),fx,P});
  const card=body.children.find(x=>x.className==='mh-card'),open=body.children.find(x=>x.className==='mh-btn');
  const button=text=>card.children.find(x=>x.textContent===text);
  const remote=(id)=>({g:'M'+id+'HC13',x:P.pos.x,z:P.pos.z});
  others.set(1,remote('ab'));r.update(0,.016);assert.equal(card.hidden,false);button('Not this time').click();assert.equal(card.hidden,true);
  r.update(1,.016);assert.equal(card.hidden,true,'declining same invite must not reopen every frame');
  others.set(1,remote('cd'));r.update(2,.016);button('Join as runner').click();r.update(3,.016);assert.equal(r.info.state,'over','full mode/clock-suffixed nearby hunter tag must be recognised after head start');
  button('Done').click();assert.equal(r.info.state,'off');assert.equal(window.__mhBlind,null);
  others.clear();open.click();button('Host · Classic').click();button('Hunter').click();assert.equal(typeof window.__mhBlind,'function');
  const id=window.__mhG.slice(0,3);assert.equal(window.__mhBlind({g:id+'RC13'}),true,'replay restores opposing-role visibility filter');
});
