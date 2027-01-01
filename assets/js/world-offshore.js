/* Scroby Sands: OSM contributors, way 1487795282 v2 (2026-03-11), ODbL.
   Shoal/tidalflat outline is mapped, elevation is an illustrative cross-section NOT marine survey or current tide.
   RWE operator confirms dynamic sandbank and partial emergence; Cefas 2006 report confirms exposure at low tide.
   Render purely scenic offshore objects with angle-preserving distance proxy; no collision/navigation data. */
export const SHOAL=[[52.6444631, 1.7838673], [52.6386993, 1.7831719], [52.6315079, 1.7852116], [52.6276749, 1.7825336], [52.625956, 1.7808424], [52.6237607, 1.7804873], [52.6195214, 1.7827558], [52.6237152, 1.7828856], [52.6246826, 1.7842451], [52.6251642, 1.7857358], [52.6266634, 1.7860235], [52.6281507, 1.7865842], [52.6278425, 1.7879086], [52.63011, 1.7889678], [52.6339528, 1.7896356], [52.643176, 1.7887197], [52.6497774, 1.7905456], [52.6551211, 1.7931256], [52.6562441, 1.79185], [52.658748, 1.7914522], [52.6584101, 1.7904585], [52.655396, 1.7895943], [52.6541306, 1.7874846], [52.6505406, 1.7891781], [52.6470498, 1.7868256]];
export function horizonScale(far,maxDist){return Math.min(1,Math.max(.001,far*.88/(maxDist+150)));}
const sd=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);};
export function initScroby({T,S,CAM,warp,fx,LITE,turbines}){
  const root=new T.Group();root.name='scroby-offshore';root.userData.scenicOnly=true;S.add(root);
  const points=turbines.map(([e,n])=>warp(e,n));
  const HUB=60,BL=40,white=new T.MeshBasicMaterial({color:0xe9ecef,fog:false,toneMapped:false}),yellow=new T.MeshBasicMaterial({color:0xf0c419,fog:false,toneMapped:false});
  const mk=(g,m)=>{const im=new T.InstancedMesh(g,m,points.length);im.frustumCulled=false;root.add(im);return im;};
  const tower=mk(new T.CylinderGeometry(1.6,2.4,HUB,8),white),nacelle=mk(new T.BoxGeometry(8,3,3),white),base=mk(new T.BoxGeometry(5,.3,5),yellow);
  const blade=new T.BoxGeometry(3.4,BL,.8).translate(0,BL/2,0),arr=[];
  for(let k=0;k<3;k++){const g=blade.clone().rotateZ(k*2*Math.PI/3).toNonIndexed();arr.push(...g.attributes.position.array);g.dispose();}
  blade.dispose();const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(arr,3));rg.computeBoundingSphere();
  const rotor=mk(rg,white),d=new T.Object3D();
  function matrix(im,i,x,y,z,ry=0,rz=0){d.position.set(x,y,z);d.rotation.set(0,ry,rz);d.updateMatrix();im.setMatrixAt(i,d.matrix);}
  points.forEach((p,i)=>{matrix(tower,i,p.x,HUB/2,p.z);matrix(nacelle,i,p.x,HUB,p.z);matrix(base,i,p.x,.5,p.z);matrix(rotor,i,p.x-4.4,HUB,p.z,Math.PI/2,i*1.618);});
  for(const im of [tower,nacelle,base,rotor])im.instanceMatrix.needsUpdate=true;
  const outline=SHOAL.map(([lat,lon])=>{const q=fx.local(lat,lon),w=warp(q.e,q.n);return [w.x,w.z];});
  const ring=outline.map(p=>new T.Vector2(...p)),tris=T.ShapeUtils.triangulateShape(ring,[]),raw=[];
  const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function divide(a,b,c,k=0){
    const ab=len(a,b),bc=len(b,c),ca=len(c,a),max=Math.max(ab,bc,ca);
    if(k<18&&max>(LITE?115:75)){
      if(max===ab){const m=mid(a,b);divide(a,m,c,k+1);divide(m,b,c,k+1);}
      else if(max===bc){const m=mid(b,c);divide(a,b,m,k+1);divide(a,m,c,k+1);}
      else{const m=mid(c,a);divide(a,b,m,k+1);divide(m,b,c,k+1);}
    }else raw.push(a,b,c);
  }
  for(const t of tris)divide(...t.map(i=>outline[i]));
  const distances=raw.map(p=>Math.min(...outline.map((a,i)=>sd(p,a,outline[(i+1)%outline.length])))),peak=distances.reduce((m,d)=>Math.max(m,d),1);
  const pos=[],cols=[],wet=new T.Color(0x927d5c),dry=new T.Color(0xd6c09b),col=new T.Color();
  raw.forEach((p,i)=>{const f=distances[i]/peak,q=Math.max(0,Math.min(1,(f-.58)/.42)),r=q*q*(3-2*q),y=-1.5+2.35*r;pos.push(p[0],y,p[1]);col.copy(wet).lerp(dry,r);cols.push(col.r,col.g,col.b);});
  const bankGeo=new T.BufferGeometry();bankGeo.setAttribute('position',new T.Float32BufferAttribute(pos,3));bankGeo.setAttribute('color',new T.Float32BufferAttribute(cols,3));bankGeo.computeBoundingSphere();
  const bm=new T.MeshBasicMaterial({vertexColors:true,fog:false,toneMapped:false,side:T.DoubleSide});
  const bank=new T.Mesh(bankGeo,bm);bank.name='scroby-osm-tidal-shoal';root.add(bank);
  const all=points.map(p=>[p.x,p.z]).concat(outline);
  const bounds={minX:Math.min(...all.map(p=>p[0])),maxX:Math.max(...all.map(p=>p[0])),minZ:Math.min(...all.map(p=>p[1])),maxZ:Math.max(...all.map(p=>p[1]))};
  let last=0,angle=0;
  function update(t,dt){
    if(!CAM)return;
    const far=CAM.far||6000;root.visible=far>400; // no offshore scenery in short-far enclosed rooms
    if(!root.visible)return;
    const p=CAM.position,maxDist=Math.hypot(Math.max(Math.abs(bounds.minX-p.x),Math.abs(bounds.maxX-p.x)),Math.max(Math.abs(bounds.minZ-p.z),Math.abs(bounds.maxZ-p.z)),Math.abs(p.y)+HUB+BL);
    const k=horizonScale(far,maxDist);root.scale.setScalar(k);root.position.copy(p).multiplyScalar(1-k);
    // Angular size, bearing and relative depth are preserved. No global far-plane increase or town draws.
    angle+=Math.min(dt,.05)*.9;
    if(t-last>(LITE?.18:.07)){last=t;points.forEach((p,i)=>matrix(rotor,i,p.x-4.4,HUB,p.z,Math.PI/2,i*1.618+angle));rotor.instanceMatrix.needsUpdate=true;
      const day=fx.env?.state?.day??1;white.color.setHex(0xe9ecef).multiplyScalar(.26+.74*day);bm.color.setScalar(.20+.80*day);yellow.color.setHex(0xf0c419).multiplyScalar(.22+.78*day);}
  }
  return {update,info:{turbines:points.length,bankTriangles:raw.length/3,shoalSource:'OSM way 1487795282; illustrative elevation, not tide or bathymetry',drawCalls:5}};
}
