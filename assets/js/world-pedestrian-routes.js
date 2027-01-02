/* Existing OSM roads + actual world collision form a conservative pedestrian route index.
   No invented crossing over motor lanes, open bridges, water, or no-pavement roads. */
const CELL=32, TILE=180;
const key=(x,z,c)=>Math.floor(x/c)+':'+Math.floor(z/c);
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function segmentDistance(p,a,b) {
  const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1;
  const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l));
  return dist(p,lerp(a,b,t));
}
export function createPedestrianNetwork(rows,warp,blocked,ground) {
  const roads=new Map(), tiles=new Map(), routes=[], byEnd=new Map();
  const add=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v);};
  for(const row of rows) {
    const [cls,width,flags,,pts]=row;
    if(!Array.isArray(pts)||pts.length<4)continue;
    const hw=width/2;
    for(let i=2;i<pts.length;i+=2) {
      const a=warp(pts[i-2],pts[i-1]),b=warp(pts[i],pts[i+1]),L=dist(a,b);
      if(!Number.isFinite(L)||L<.1)continue;
      if(cls>=1) {
        const pad=hw+.5;
        for(let x=Math.floor((Math.min(a[0],b[0])-pad)/CELL);x<=Math.floor((Math.max(a[0],b[0])+pad)/CELL);x++)
          for(let z=Math.floor((Math.min(a[1],b[1])-pad)/CELL);z<=Math.floor((Math.max(a[1],b[1])+pad)/CELL);z++)add(roads,x+':'+z,{a,b,hw});
      }
      if((flags&1)||(cls>=1&&(flags&4))||cls===1||cls===5||L<9)continue; // class 1 has kerbs only; primary/trunk access unverified
      // Split long segments; one actor cannot claim an entire promenade.
      const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;
      for(const side of cls===0?[0]:[-1,1]) {
        const off=cls===0?0:hw+(cls>=2?1.05:.68);
        const point=s=>[a[0]+(b[0]-a[0])*s/L+nx*off*side,a[1]+(b[1]-a[1])*s/L+nz*off*side];
        const n=Math.max(1,Math.ceil((L-4)/36));
        for(let j=0;j<n;j++){
          const p=point(2+(L-4)*j/n),q=point(2+(L-4)*(j+1)/n);
          const mid=lerp(p,q,.5),r={id:routes.length,a:p,b:q,mid,tile:key(...mid,TILE),path:cls===0};
          routes.push(r);add(tiles,r.tile,r);add(byEnd,key(...p,CELL),r);add(byEnd,key(...q,CELL),r);
        }
      }
    }
  }
  function safe(p,r=.32) {
    if(!Number.isFinite(p[0]+p[1])||blocked(p[0],p[1],r))return false;
    for(const road of roads.get(key(...p,CELL))||[])if(segmentDistance(p,road.a,road.b)<road.hw+r)return false;
    return true;
  }
  function clear(a,b,r=.32) {
    const L=dist(a,b),n=Math.max(1,Math.ceil(L/.85));
    let prev=ground(...a);
    for(let i=0;i<=n;i++){const p=lerp(a,b,i/n),y=ground(...p);if(!safe(p,r)||!Number.isFinite(y)||Math.abs(y-prev)>.65)return false;prev=y;}
    return true;
  }
  function nearby(map,p,c,radius) {
    const a=[],seen=new Set(),x=Math.floor(p[0]/c),z=Math.floor(p[1]/c);
    for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++)for(const q of map.get((x+i)+':'+(z+j))||[])if(!seen.has(q.id)){seen.add(q.id);a.push(q);}
    return a;
  }
  function choose(home,seed,claims,occupied=()=>false,local=false) {
    const near=nearby(tiles,home,TILE,local?1:3);
    const choices=(near.length?near:local?[]:routes).filter(r=>!claims.has(r.id));
    // Prefer footpaths and distinct blocks, but vary candidate order deterministically per resident.
    choices.sort((a,b)=>dist(a.mid,home)-dist(b.mid,home)+(b.path-a.path)*25);
    const pool=choices.slice(0,Math.min(80,choices.length));
    const slot=((seed*17)%Math.max(1,Math.min(16,pool.length))+pool.length)%Math.max(1,pool.length);
    for(let i=0;i<pool.length;i++){
      const q=pool[(i+slot)%pool.length];
      if(local&&(dist(q.mid,home)>145||dist(q.mid,home)<55))continue;
      if(occupied(q.mid)||!clear(q.a,q.b))continue;
      return {id:q.id,a:q.a,b:q.b,points:[q.a,q.b]};
    }
    return null;
  }
  function onward(p,old,seed,claims){
    const c=nearby(byEnd,p,CELL,1).filter(r=>r.id!==old&&!claims.has(r.id));
    c.sort((a,b)=>Math.min(dist(a.a,p),dist(a.b,p))-Math.min(dist(b.a,p),dist(b.b,p)));
    for(const r of c.slice(0,14)){
      const [a,b]=dist(r.a,p)<=dist(r.b,p)?[r.a,r.b]:[r.b,r.a];
      if(dist(a,p)>7||!clear(p,a)||!clear(a,b))continue;
      return {id:r.id,a:p,b,points:dist(a,p)>.05?[p,a,b]:[p,b]};
    }
    return null;
  }
  return {safe,clear,choose,onward,routes,tiles};
}
export function routePose(points,t,dir=1) {
  const lens=points.slice(1).map((p,i)=>dist(points[i],p));
  const length=lens.reduce((a,b)=>a+b,0)||1;
  let s=Math.max(0,Math.min(1,t))*length,i=0;
  while(i<lens.length-1&&s>lens[i])s-=lens[i++];
  const a=points[i],b=points[i+1],L=lens[i]||1;
  const p=lerp(a,b,Math.min(1,s/L));
  return {x:p[0],z:p[1],length,yaw:Math.atan2((b[0]-a[0])*dir,(b[1]-a[1])*dir)};
}
