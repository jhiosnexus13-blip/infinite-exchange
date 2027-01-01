/* Shared, metric surface texture cache. Only explicit terrain owners may request these maps. */
export function getSurfaceTexture(T,fx,url,srgb=true){
  const cache=fx.surfaceTextures||(fx.surfaceTextures=new Map()),key=url+'|'+srgb;
  if(cache.has(key))return cache.get(key);
  const t=new T.TextureLoader().load(url);t.wrapS=t.wrapT=T.RepeatWrapping;
  t.colorSpace=srgb?T.SRGBColorSpace:T.LinearSRGBColorSpace;t.anisotropy=4;
  cache.set(key,t);return t;
}
export function metricSurfaceUV(T,geo,scale=5){
  const p=geo.attributes.position,uv=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/scale;uv[2*i+1]=p.getZ(i)/scale;}
  geo.setAttribute('uv',new T.BufferAttribute(uv,2));
}
export function grassSurface(T,fx,mat,color,lite){
  mat.color.setHex(color);mat.map=getSurfaceTexture(T,fx,'/assets/textures/cc0/grass-color.jpg');
  if(!lite){mat.normalMap=getSurfaceTexture(T,fx,'/assets/textures/cc0/grass-normal.jpg',false);mat.roughnessMap=getSurfaceTexture(T,fx,'/assets/textures/cc0/grass-rough.jpg',false);}
  mat.roughness=.97;mat.metalness=0;mat.envMapIntensity=.03;mat.needsUpdate=true;
}
