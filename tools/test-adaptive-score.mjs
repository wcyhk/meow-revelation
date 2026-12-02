import assert from 'node:assert/strict';
import {battleMusicCue,PulseScore} from '../eclipse/score.mjs';

const boss=(bossPhase=0,finalWarden=false)=>({kind:'boss',hp:40,bossPhase,spec:{finalWarden}});
const elite={kind:'wraith',hp:5,omen:{id:'hunt'}};
assert.equal(battleMusicCue([]),'explore');
assert.equal(battleMusicCue([{...elite,hp:0}]),'explore');
assert.equal(battleMusicCue([{...elite,turnedUntil:9}],8),'explore');
assert.equal(battleMusicCue([{...elite,turnedUntil:9}],10),'elite');
assert.equal(battleMusicCue([elite,boss()]),'boss');
assert.equal(battleMusicCue([boss(1)]),'duel');
assert.equal(battleMusicCue([boss(),boss()]),'duel');
for(const [phase,name] of ['silver','crimson','eclipse'].entries()){
  assert.equal(battleMusicCue([boss(0),boss(phase,true),elite]),name);
}

const fetched=[],started=[];
let failGroove=false,omitCrown=false;
globalThis.fetch=async url=>{
  const name=url.pathname.split('/').pop();
  fetched.push(name);
  const ok=!(failGroove&&name==='requiem-grove.mp3'||omitCrown&&name==='requiem-crown.mp3');
  return {ok,arrayBuffer:async()=>new ArrayBuffer(4)};
};
const context={
  currentTime:12,
  async decodeAudioData(){return {duration:64*60/135};},
  createGain(){
    return {gain:{targets:[],setTargetAtTime(...args){this.targets.push(args);}},connect(node){return node;}};
  },
  createBufferSource(){
    return {connect(node){return node;},start(time){started.push([time,this.loopEnd,this.loop]);}};
  },
};
const score=new PulseScore();
await score.preload();
await Promise.all([score.connect(context,{}),score.connect(context,{})]);
assert.equal(fetched.length,4);
assert.equal(score.tracks.length,4);
assert.deepEqual(started,Array(4).fill([12.07,64*60/135,true]));

const levels=()=>score.tracks.map(({gain})=>gain.gain.targets.at(-1)[0]);
score.mix(true,'explore');
const explore=levels();
score.mix(true,'elite');
const eliteMix=levels();
assert.ok(eliteMix[1]>explore[1]);
score.mix(true,'boss');
assert.ok(levels()[2]>eliteMix[2]);
score.mix(true,'silver');
const silver=levels();
score.mix(true,'crimson');
assert.ok(levels()[2]>silver[2]&&levels()[3]<silver[3]);
score.mix(true,'eclipse');
assert.ok(levels()[3]>silver[3]);
const beforeReward=levels();
score.mix(true,'reward');
assert.ok(levels()[1]<beforeReward[1]&&levels()[0]>0);
assert.equal(score.bus.gain.targets.length,1);
assert.equal(started.length,4,'The reward fades the mix without restarting the loop.');
const automationCount=score.tracks[0].gain.gain.targets.length;
score.mix(true,'reward');
assert.equal(score.tracks[0].gain.gain.targets.length,automationCount);
score.mix(true,'reward',true);
assert.ok(score.bus.gain.targets.at(-1)[0]<score.bus.gain.targets[0][0]);
score.mix(false,'reward');
assert.equal(score.bus.gain.targets.at(-1)[0],0);

failGroove=true;
const fallback=new PulseScore();
await fallback.connect(context,{});
assert.equal(fallback.failed,true);
assert.equal(fallback.context,undefined);
failGroove=false;
omitCrown=true;
await fallback.connect(context,{});
assert.equal(fallback.failed,false);
assert.equal(fallback.tracks[3],null);
assert.doesNotThrow(()=>fallback.mix(true,'eclipse'));
console.log('Adaptive score cue selection, phase alignment, reward crossfades, and missing-asset recovery passed.');
