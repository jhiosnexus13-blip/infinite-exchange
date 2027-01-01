/* Time-sliced scene discovery. No monkey-patched Object3D methods and no full recursive scene snapshot.
   Child mutations can move an item past the current cursor; the next bounded scan finds it.
   Each tick caps both node work and measured elapsed time (one visit itself may take longer).
*/
export function createSceneSweep(root,{visit,complete=()=>{},interval=1.2,maxNodes=240,budgetMs=2,now=()=>performance.now()}={}){
  let stack=[],next=-Infinity,active=false;
  const stats={active:false,scans:0,nodes:0,lastTick:0,maxTick:0};
  function start(){
    stack=[{node:root,index:-1}];active=true;stats.active=true;
  }
  function cancel(){stack=[];active=false;stats.active=false;next=Infinity;}
  function restart(){cancel();next=-Infinity;}
  function tick(t){
    if(!active){if(t<next){stats.lastTick=0;return 0;}start();}
    const begin=now();let n=0,ops=0;
    // Iterative DFS visits only one child at a time. Bound even unwinding an unusually deep tree.
    while(stack.length&&n<maxNodes&&ops<maxNodes*4){
      if((ops&15)===0&&ops>0&&now()-begin>=budgetMs)break;
      ops++;
      const f=stack[stack.length-1];
      if(f.index<0){f.index=0;visit(f.node);n++;continue;}
      const children=f.node.children||[];
      if(f.index<children.length){const child=children[f.index++];if(child)stack.push({node:child,index:-1});}
      else stack.pop();
    }
    stats.nodes+=n;stats.lastTick=n;stats.maxTick=Math.max(stats.maxTick,n);
    if(!stack.length){active=false;stats.active=false;stats.scans++;next=t+interval;complete();}
    return n;
  }
  return {tick,restart,cancel,stats};
}
