import {test} from 'node:test';
import fs from 'node:fs';
import assert from 'node:assert/strict';
test('lifting bridge safety does not snap an avatar below the deck',()=>{
 const src=fs.readFileSync(new URL('../assets/js/world-v196-bridges.js',import.meta.url),'utf8');
 const body=src.slice(src.indexOf('    function protectPlayer() {'),src.indexOf('    function step(t, dt) {'));
 const make=new Function('P','a','ux','uz','HW','hp','barW','barE','mid','st',body+';return protectPlayer;');
 const P={pos:{x:50,y:-.5,z:0}},protect=make(P,{x:0,z:0},1,0,8,()=>4,25,75,50,{phase:'closing'});
 protect();assert.deepEqual(P.pos,{x:50,y:-.5,z:0});
 P.pos.y=5.7;protect();assert.ok(P.pos.x>75);assert.equal(P.pos.y,5.7);
});
