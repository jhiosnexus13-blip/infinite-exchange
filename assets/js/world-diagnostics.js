/* Debug-only, local diagnostics. No extra RAF, intervals, network requests or user coordinates. */
const quantile=(xs,q)=>{if(!xs.length)return null;const a=xs.slice().sort((x,y)=>x-y);return +a[Math.min(a.length-1,Math.ceil(q*a.length)-1)].toFixed(2);};
function sceneCounts(scene){
  const rows=[],geos=new Set(),mats=new Set(),textures=new Set();
  for(const root of scene.children||[]){
    const r={name:root.name||root.type||'unnamed',objects:0,meshes:0,visibleMeshes:0,hiddenMeshes:0,instances:0,visibleInstances:0};
    function visit(o,parentVisible){
      const visible=parentVisible&&o.visible!==false;
      r.objects++;
      if(o.isMesh||o.isLine||o.isPoints||o.isSprite){
        r.meshes++;if(visible)r.visibleMeshes++;else r.hiddenMeshes++;
        if(o.isInstancedMesh){r.instances+=o.count||0;if(visible)r.visibleInstances+=o.count||0;}
        if(o.geometry)geos.add(o.geometry);
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          if(!m)continue;mats.add(m);
          for(const v of Object.values(m))if(v?.isTexture)textures.add(v);
        }
      }
      for(const c of o.children||[])visit(c,visible);
    }
    visit(root,scene.visible!==false);rows.push(r);
  }
  return {roots:rows.sort((a,b)=>b.objects-a.objects),uniqueGeometries:geos.size,uniqueMaterials:mats.size,uniqueMaterialTextures:textures.size};
}
export function createWorldDiagnostics(scene,renderer,state,now=()=>performance.now()){
  let run=null,last=null;
  const snapshot=()=>({scene:sceneCounts(scene),render:{...renderer.info.render},gpuResources:{...renderer.info.memory},programs:renderer.info.programs?.length??null,device:state()});
  const finish=()=>{
    if(!run)return last;
    const r=run;run=null;
    const span=r.dt.reduce((a,b)=>a+b,0);
    last={seconds:Math.round((now()-r.start)/100)/10,frames:r.dt.length,averageFps:span?+(1000*r.dt.length/span).toFixed(2):null,p50Ms:quantile(r.dt,.5),p95Ms:quantile(r.dt,.95),maxMs:r.dt.length?Math.max(...r.dt):null,over50Ms:r.dt.filter(v=>v>50).length,gapsOver1s:r.gaps,p95Calls:quantile(r.calls,.95),p95Triangles:quantile(r.tris,.95),startResources:r.resources,finish:snapshot()};
    return last;
  };
  return {
    start(seconds=60){if(run)finish();run={start:now(),prev:null,seconds:Math.max(5,Math.min(120,Number(seconds)||60)),dt:[],calls:[],tris:[],gaps:0,resources:{...renderer.info.memory}};return {measuring:true,seconds:run.seconds};},
    frame(){if(!run)return;const t=now();if(run.prev!=null){const dt=t-run.prev;if(dt>1000)run.gaps++;else if(dt>0){run.dt.push(dt);run.calls.push(renderer.info.render.calls||0);run.tris.push(renderer.info.render.triangles||0);}}run.prev=t;if(t-run.start>=run.seconds*1000||run.dt.length>=20000)finish();},
    finish, snapshot, report:()=>last, status:()=>run?{measuring:true,secondsElapsed:(now()-run.start)/1000}: {measuring:false}
  };
}
