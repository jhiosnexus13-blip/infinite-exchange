/* v198c focused source fixtures — run node tests/arcade-v198c-mechanics.cjs
   with exact v198c bundle. Existing v198 smoke fixture terminal count becomes 20.
   No real WebGL/mobile/browser hardware asserted. */
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('arcade/arcade.js','utf8');
function callback(name,end){
 const i=src.indexOf('function '+name+'('),j=src.indexOf('function '+end+'(',i+1);
 assert(i>=0&&j>i);let code=src.slice(i,j);
 return new Function('or',code+'\nreturn '+name)((s,id,title,hint,step)=>step)({onClock(){},onStatus(){}});
}
function stage(){
 let balls=[],all=[];
 return{clear(){balls=[];all=[]},get balls(){return balls},get all(){return all},view:new Proxy({ball(...x){balls.push(x);all.push(x)},coin(...x){all.push(x)}},{get:(o,k)=>o[k]??(()=>{})})};
}
const dt=1/120;
for(const [name,end,tapAt] of [['$f','Jf',0],['Jf','jf',75],['Ty','wy',90]]){
 let fn=callback(name,end),s=stage(),previous=[],change=null;
 for(let i=0;i<2400;i++){s.clear();let r=fn(dt,i===tapAt?{x:name==='$f'?.22:.5,y:.5}:null,390,600,s.view);
  if(r.score>0){change={r,balls:s.balls.slice(),previous,i};break}previous=s.balls.slice()}
 assert(change,name+' recorded no success');
 if(name==='$f'){
  assert(change.i>120*2,'Claw awarded before carry/release');
  assert(change.previous.some(b=>Math.abs(b[0]-.84)<1e-6&&b[1]>.76),'No prize at actual chute before collection');
  assert.equal(change.previous.length-change.balls.length,1,'Exactly one prize removed');
  assert.equal(change.r.score,1);
 }else if(name==='Jf'){
  let ball=change.balls.at(-1);assert(Math.abs(ball[0]-.50)<.045&&Math.abs(ball[1]-.22)<1e-6);
  assert.equal(change.r.score,50);
 }else{
  let ball=change.balls.at(-1);assert(Math.abs(ball[0]-.50)<.07&&Math.abs(ball[1]-.24)<1e-6);assert.equal(change.r.score,1);
 }
 console.log(name,'visual event matched score at simulation frame',change.i,change.r.score);
}
let scores=[];
for(let seed=0;seed<40;seed++){
 let rng=seed+1,fn=callback('ep','Sa'),v=new Proxy({lose(){}},{get:(o,k)=>o[k]??(()=>{})}),result;
 for(let i=0;i<12000;i++){let tap=null;if(i%30===0){rng=(Math.imul(1664525,rng)+1013904223)>>>0;tap={x:.14+rng/4294967296*.72,y:.2}}
  result=fn(dt,tap,390,600,v);if(result.over)break;
 }
 assert(result.over,'Stalled Plinko drop seed '+seed);scores.push(result.score);
}
console.log('Plinko 40/40 complete, test only',Math.min(...scores),Math.max(...scores));
