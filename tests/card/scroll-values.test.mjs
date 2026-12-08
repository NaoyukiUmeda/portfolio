import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clamp,range,sceneProgress,introProgress} from '../../src/card/client/scroll-values.js';

test('scene progression is bounded before entry and after exit',()=>{
 assert.equal(sceneProgress({top:900,height:400},800),0);
 assert.equal(sceneProgress({top:-400,height:400},800),1);
 assert.equal(sceneProgress({top:200,height:400},800),.5);
});
test('sticky copy completes at the end of its available travel',()=>{
 assert.equal(introProgress({top:76,height:1200},800,76),0);
 assert.equal(introProgress({top:-400,height:1200},800,76),1);
 assert.equal(introProgress({top:-162,height:1200},800,76),.5);
});
test('a collapsed sticky scene never yields a non-finite value',()=>{
 assert.equal(introProgress({top:0,height:100},800,76),1);
 assert.equal(sceneProgress({top:0,height:0},0),0);
});
test('staggered ink ranges preserve their order',()=>{
 assert.equal(range(.3,0,.48),.625);
 assert.equal(range(.3,.44,.92),0);
 assert.equal(range(2,.44,.92),1);
 assert.equal(clamp(-1),0);
});
