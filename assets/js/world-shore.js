/* v198e: one sampled OSM coastline for terrain and wave geometry. Raw east/north metres. */
export function makeShoreProfile(lines, fallback=[], minN=-5200,maxN=5600,count=2048){
  const vals=new Float64Array(count).fill(-Infinity),step=(maxN-minN)/(count-1);
  for(const line of lines||[]) for(let i=0;i+3<line.length;i+=2){
    const a=line[i],na=line[i+1],b=line[i+2],nb=line[i+3];
    if(![a,na,b,nb].every(Number.isFinite)||Math.max(a,b)<-1500)continue;
    if(na===nb){const k=Math.round((na-minN)/step);if(k>=0&&k<count)vals[k]=Math.max(vals[k],a,b);continue;}
    const lo=Math.max(0,Math.ceil((Math.min(na,nb)-minN)/step)),hi=Math.min(count-1,Math.floor((Math.max(na,nb)-minN)/step));
    for(let k=lo;k<=hi;k++){const e=a+(b-a)*(minN+k*step-na)/(nb-na);vals[k]=Math.max(vals[k],e);}
  }
  let prev=-1;
  for(let k=0;k<count;k++)if(Number.isFinite(vals[k])){
    if(prev<0)vals.fill(vals[k],0,k);
    else for(let j=prev+1;j<k;j++)vals[j]=vals[prev]+(vals[k]-vals[prev])*(j-prev)/(k-prev);
    prev=k;
  }
  if(prev<0){
    const f=[...fallback].sort((a,b)=>a.n-b.n);
    let j=0;
    for(let k=0;k<count;k++){const n=minN+k*step;while(j+1<f.length&&f[j+1].n<n)j++;
      const a=f[j],b=f[j+1];vals[k]=a?(!b||n<=a.n?a.e:a.e+(b.e-a.e)*(n-a.n)/(b.n-a.n)):120;}
  }else vals.fill(vals[prev],prev+1);
  let minE=Infinity,maxE=-Infinity;
  for(const e of vals){minE=Math.min(minE,e);maxE=Math.max(maxE,e);}
  minE=Math.floor(minE)-1;maxE=Math.ceil(maxE)+1;
  const range=maxE-minE,bytes=new Uint8Array(count*4);
  for(let k=0;k<count;k++){const v=Math.max(0,Math.min(65535,Math.round((vals[k]-minE)/range*65535)));
    bytes[k*4]=v>>>8;bytes[k*4+1]=v&255;bytes[k*4+3]=255;vals[k]=minE+v/65535*range;}
  function at(n){const t=Math.min(count-1,Math.max(0,(n-minN)/step)),i=Math.min(count-2,Math.floor(t));return vals[i]+(vals[i+1]-vals[i])*(t-i);}
  return {minN,maxN,count,step,minE,range,bytes,vals,at};
}
export function makeShoreGrid(profile,warp,low){
  const offsets=low?[0,3,7,13,22,35,55,85,135,250,500,1000,2200,4400,9000]:[0,2,4,8,12,18,26,40,64,96,160,260,420,700,1100,1800,3000,5200,9000];
  const cols=offsets.length,rows=profile.count,positions=new Float32Array(rows*cols*3),distance=new Float32Array(rows*cols),north=new Float32Array(rows*cols),base=new Float32Array(rows*cols),indices=new Uint16Array((rows-1)*(cols-1)*6);
  let z=0;
  for(let r=0;r<rows;r++){const n=profile.minN+r*profile.step,e=profile.vals[r];for(let c=0;c<cols;c++){
    const i=r*cols+c,w=warp(e+offsets[c],n);positions[i*3]=w.x;positions[i*3+1]=0;positions[i*3+2]=w.z;distance[i]=offsets[c];north[i]=n;
    if(r+1<rows&&c+1<cols){indices[z++]=i;indices[z++]=i+1;indices[z++]=i+cols;indices[z++]=i+1;indices[z++]=i+cols+1;indices[z++]=i+cols;}
  }}
  const updateBase=heightAt=>{for(let r=0;r<rows;r++){const n=profile.minN+r*profile.step,w=warp(profile.vals[r]-.06,n);
    const y=typeof heightAt==='function'?heightAt(w.x,w.z):null,h=Number.isFinite(y)?Math.max(0,y+.04-.13):0;
    for(let c=0;c<cols;c++)base[r*cols+c]=h;}};
  return {positions,distance,north,base,indices,updateBase,cols,rows};
}
export function shoreTexture(T,p){
  const tex=new T.DataTexture(p.bytes,p.count,1,T.RGBAFormat,T.UnsignedByteType);
  tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;return tex;
}
export function clipTerrainAtShore(material,profile,T){
  const tex=shoreTexture(T,profile),prior=material.onBeforeCompile,key=material.customProgramCacheKey?.bind(material);
  material.onBeforeCompile=function(shader,renderer){prior?.call(this,shader,renderer);
    shader.uniforms.uShoreTex={value:tex};
    shader.uniforms.uShoreData={value:new T.Vector4(profile.minN,profile.step,profile.count,profile.minE)};
    shader.uniforms.uShoreRange={value:profile.range};
    shader.vertexShader='varying vec2 vShoreXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvShoreXZ=position.xz;');
    shader.fragmentShader=`varying vec2 vShoreXZ;
uniform sampler2D uShoreTex; uniform vec4 uShoreData; uniform float uShoreRange;
float sRead(float i){vec2 c=texture2D(uShoreTex,vec2((i+0.5)/uShoreData.z,0.5)).rg;return uShoreData.w+(c.r*65280.0+c.g*255.0)/65535.0*uShoreRange;}
float sEdge(float n){float t=clamp((n-uShoreData.x)/uShoreData.y,0.0,uShoreData.z-1.0),i=min(uShoreData.z-2.0,floor(t));return mix(sRead(i),sRead(i+1.0),t-i);}
`+shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vShoreXZ.x>sEdge(-vShoreXZ.y)) discard;');
  };
  material.customProgramCacheKey=()=>String(key?.()||'')+'|v198e-shore';
  material.needsUpdate=true;return tex;
}
