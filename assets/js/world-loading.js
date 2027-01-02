/* Core-world readiness, independent of lazy media, remote presence and distant detail.
   Percentages represent completed weighted milestones, never a clock-based estimate. */
export function coreWorldProgress(fx,frameReady,flags={}){
  const geo=flags.nogeo!==true;
  const disabled=k=>flags[k]===false;
  const stages=[
    ['graphics','Starting 3D graphics',10,frameReady],
    ['map','Reading map and landmarks',10,!!fx.landmarks&&(!geo||!!fx.G)],
    ['collision','Preparing buildings and collision',15,!geo||!!(fx.geo?.done&&fx.COL)],
    ['terrain','Loading terrain and ground',20,disabled('IE_V114_EARTH')||disabled('IE_V114_TERRAIN')||!!(fx.earth?.info?.ready&&fx.earth?.info?.terrain&&!fx.earth?.info?.err)],
    ['roads','Building roads, kerbs and paths',20,disabled('IE_V121_ROADS')||!!(fx.v121Info?.ready||fx.v121Info?.off)],
    ['buildings','Completing building surfaces',10,!geo||(!!fx.v69?.info?.skinsDone&&(disabled('IE_V115_SOLID')||!!fx.v115s?.info?.done))],
    ['places','Preparing paths, bridges and key places',5,!geo||!!(fx.streets&&fx.v63&&(disabled('IE_V196_BRIDGES')||fx.v196b?.info?.ready)&&(disabled('IE_V146')||fx.v146)&&(disabled('IE_V152')||fx.v152))],
    ['sea','Preparing coastline and sea',10,!!fx.seaMesh]
  ];
  const percent=stages.reduce((n,s)=>n+(s[3]?s[2]:0),0);
  const missing=stages.filter(s=>!s[3]);
  const failure=fx.earth?.info?.err&&!disabled('IE_V114_EARTH')&&!disabled('IE_V114_TERRAIN')?'Terrain could not load':fx.v121Info?.stage==='failed'&&!disabled('IE_V121_ROADS')?'Road data could not load':null;
  return {percent,ready:missing.length===0&&!failure,stage:failure||missing[0]?.[1]||'Core world ready',failure,remaining:missing.map(s=>s[0])};
}
