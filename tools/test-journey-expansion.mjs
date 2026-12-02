import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {enemySpec,stages} from '../eclipse/expedition.mjs';
import {difficulties,modeStage} from '../eclipse/nightfall.mjs';
import {Progression} from '../eclipse/progression.mjs';
import {canUseFeint,feintFinish} from '../eclipse/boss-feint.mjs';
import {completedMedals,medalGold} from '../eclipse/practice-medals.mjs';
import {routeForkReady,stageForRoute} from '../eclipse/campaign-routes.mjs';
import {challengeArenaSeed,challengeLink,decodeChallenge,encodeChallenge} from '../eclipse/challenge-code.mjs';
import {HighlightRecorder} from '../eclipse/highlight-replay.mjs';

const store=new Map();
globalThis.localStorage={getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value)};
const progression=new Progression();
const run={phase:0,medals:{counter:true,hit:false,limit:80}};
assert.equal(completedMedals(run,80000),7);
assert.equal(completedMedals({...run,phase:1},40000),0);
assert.equal(completedMedals({...run,daily:true},40000),0);
const medal={id:'floor-5',bits:completedMedals(run,80000)};
assert.deepEqual(progression.rewardPractice(undefined,medal),{gold:5,bonus:3*medalGold,earned:7});
const reopened=new Progression();
assert.equal(reopened.data.practiceMedals['floor-5'],7);
assert.deepEqual(reopened.rewardPractice(undefined,medal),{gold:5,bonus:0,earned:0});

const opening={seed:0xfedcba98,difficulty:'abyss',weapons:arms.filter(arm=>arm.spell).slice(0,3).map(arm=>arm.id)};
const code=encodeChallenge(opening,arms);
assert.deepEqual(decodeChallenge(code,arms),opening);
const url=challengeLink(code,'https://wcy.hk/meow-revelation/?lang=ja&test=1');
assert.deepEqual(decodeChallenge(url,arms),opening);
assert.equal(new URL(url).searchParams.get('lang'),'ja');
assert.equal(decodeChallenge(code+'.x',arms),null);
assert.equal(challengeArenaSeed(opening.seed),challengeArenaSeed(decodeChallenge(code,arms).seed));

let branches=0;
for(let floor=10;floor<100;floor+=10){
  assert.equal(routeForkReady({},floor),true);
  const lantern=[],rift=[];
  for(const stage of stages.slice(floor,floor+10)){
    const district=modeStage(stage,difficulties.abyss);
    lantern.push(stageForRoute(district,{[floor]:'lantern'},opening.seed));
    rift.push(stageForRoute(district,{[floor]:'rift'},opening.seed));
  }
  assert.equal(lantern.filter(stage=>stage.routePrize==='blessing').length,1);
  assert.equal(rift.filter(stage=>stage.routePrize==='reroll'&&stage.routeVisitor).length,1);
  assert.equal(lantern.filter(stage=>stage.routeBranch).length,4);
  assert.equal(rift.filter(stage=>stage.routeBranch).length,4);
  assert.equal(routeForkReady({[floor]:'lantern'},floor),false);
  branches++;
}

const stage=stages[64];
const boss={kind:'boss',spec:enemySpec(stage,'boss'),bossPhase:1,x:0,z:0,hp:150,face:1};
assert(canUseFeint(boss,0,'lance'));
assert(!canUseFeint({...boss,summoner:{}},0,'lance'));
assert.deepEqual(new Set([0,1,2,3].map(seed=>feintFinish(boss,{x:4,z:0},0,seed))),new Set(['lance','sweep']));
const recorder=new HighlightRecorder();
recorder.reset(stage);
for(let frame=0;frame<210;frame++){
  recorder.record(frame/14,{x:frame/100,z:0,hp:100,face:1},[boss],[]);
  if(frame%28===0)recorder.mark('counter',frame/14,boss);
}
const clip=recorder.finish();
assert(clip.frames.length>80&&clip.frames.length<=107);
assert(clip.frames.at(-1).time-clip.frames[0].time<7.1);
assert(clip.events.every(event=>event.time>=clip.frames[0].time));
console.log(`${branches} route forks, shared seed validation, one-time boss medals, feint selection and bounded replay passed.`);
