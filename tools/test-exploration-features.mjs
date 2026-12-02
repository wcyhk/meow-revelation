import assert from 'node:assert/strict';
import {test} from 'node:test';
import {districtComplete,ExplorationFeatures,glassAnswer,normalizeExploration,traceWalk}
  from '../eclipse/exploration-features.mjs';

test('the map stores only tiles the player has reached',()=>{
  const walked=new Set();
  let last=traceWalk(walked,{x:1.4,z:-.3},null);
  last=traceWalk(walked,{x:1.6,z:-.5},last);
  traceWalk(walked,{x:2.1,z:1.7},last);
  assert.deepEqual([...walked],['1,-1','2,1']);
});

test('window order is stable, varies between rooms, and uses each symbol once',()=>{
  assert.deepEqual(glassAnswer(17),glassAnswer(17));
  assert.notDeepEqual(glassAnswer(17),glassAnswer(27));
  for(const floor of [7,17,27,37,47,67,87])assert.deepEqual(glassAnswer(floor).sort(),[0,1,2]);
});

test('sound collections, salvage and chapter assignments are normalized',()=>{
  const data=normalizeExploration({
    soundbook:[0,0,1,2,4,20,'0'],earned:[0,5,5,6,10,100,110],
    rebuilt:['mural','tower','tower','roof'],
    dispatch:{0:'smith',9:'rationer',10:'waterwright',8:'stranger'},
    ambience:1,
  });
  assert.deepEqual(data,{
    soundbook:[0,1,2,4],earned:[5,10,100],rebuilt:['mural','tower'],
    dispatch:{0:'smith',9:'rationer'},ambience:null,
  });
  assert.equal(districtComplete(data.soundbook,0),true);
  assert.equal(districtComplete(data.soundbook,1),false);
  assert.equal(normalizeExploration({...data,ambience:0}).ambience,0);
});

test('ice opens water temporarily; the second wave drains it and flanks through it',()=>{
  const world=Object.create(ExplorationFeatures.prototype);
  world.canal={x:3,z:4,charge:0,frozen:0,drained:false};
  world.vine={x:5,z:-10,burned:false};
  world.game={t:4,wave:1,view:{shock(){},spark(){}},announce(){}};
  const from={x:3,z:8}, to={x:3,z:5.35};
  assert.equal(world.blocked(to,.1,from),true);
  world.react(to,'ice',0);
  assert.equal(world.blocked(to,.1,from),false);
  world.game.t=11.1;
  assert.equal(world.blocked(to,.1,from),true);
  assert.equal(world.blocked(to,.1,{x:3,z:4}),false,'a player on the ice can walk back out after thaw');
  world.react(world.vine,'fire',0);
  assert.equal(world.blocked(world.vine,.1),false);
  world.wave(0);
  assert.equal(world.canal.drained,false);
  world.wave(1);
  assert.equal(world.blocked(to,.1,from),false);
  assert.deepEqual(world.wavePosition(0),{x:1.85,z:3.66});
  assert.equal(world.wavePosition(3),null);
});

test('lightning spreads only to targets in the connected water and applies once per pulse',()=>{
  const world=Object.create(ExplorationFeatures.prototype), hits=[];
  const target={x:0,z:0,hp:5,stun:0}, outside={x:5,z:2,hp:5,stun:0};
  world.canal={x:0,z:0,frozen:0,drained:false,charge:0};
  world.game={t:2,hero:{spellDamage:10},enemies:[target,outside],view:{shock(){},spark(){}},
    hit(...args){hits.push(args);}};
  world.react(target,'lightning',0);
  world.react(target,'lightning',0);
  assert.equal(hits.length,1);
  assert.equal(hits[0][0],target);
  assert.equal(hits[0][7],'support');
  assert(target.stun>0);
  assert.equal(outside.stun,0);
});
