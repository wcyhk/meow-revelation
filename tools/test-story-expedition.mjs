import assert from 'node:assert/strict';
globalThis.location=new URL('http://localhost/?lang=zh-Hant');
const {ending}=await import('../eclipse/campaign.mjs?v=story-repair-1');
const {enemySpec,stages}=await import('../eclipse/expedition.mjs?v=execution-guards-1');
const {JourneyCheckpoints}=await import('../eclipse/journey-checkpoints.mjs?v=journey-expansion-1');
const {epilogueLines,expeditionDialogue,replayChapter,rescueListeningAt,StoryLedger,storyWitness}=await import('../eclipse/story-expedition.mjs');
const {ZoneRules,zoneInlay,zoneRules}=await import('../eclipse/zone-rules.mjs');

const hero={x:0,z:0,vx:0,vz:0,ward:0,spellCool:3,rollSpeed:13.6,rollCool:1.2,rolling:0};
const effects=[],sound=[];
const game={
  hero,enemies:[],state:'play',expeditionPace:()=>true,t:5,
  view:{shock:(...args)=>effects.push(args),spark:(...args)=>effects.push(args)},
  audio:{play:name=>sound.push(name)},
};
const rules=new ZoneRules(game);
const spawn=(kind,x,z)=>({kind,x,z,hp:100,spec:{speed:2.7},chill:0,exposed:0});
const minor=spawn('knight',1,0),boss=spawn('boss',2,0),far=spawn('oracle',9,0);
game.enemies=[minor,boss,far];
assert.equal(new Set(zoneRules.map(rule=>rule[0])).size,10);

rules.enter(stages[0]);
rules.heavyStrike();
assert.equal(minor.exposed,1.1);
assert.equal(boss.exposed,0);

rules.enter(stages[17]);
rules.heavyStrike();
hero.z=-2;
assert(Math.abs(rules.lureFor(minor).dx+2.484)<1e-12);
assert.equal(rules.lureFor(minor).dz,0);
assert.equal(rules.lureFor(boss),null);
assert.equal(rules.lureFor(far),null);
assert.equal(sound.at(-1),'well-echo');
game.t+=2.66;
assert.equal(rules.lureFor(minor),null);
game.escape={x:0,z:-7.2,ready:true};
game.stage=stages[17];
game.t=11;
game.isBlocked=()=>false;
game.spawn=(kind,x,z)=>spawn(kind,x,z);
assert(rules.exitPatrol(game.escape));
rules.heavyStrike();
assert(rules.lureFor(minor));
game.escape=null;
hero.z=0;

rules.enter(stages[20]);
rules.roll();
assert(hero.rollSpeed>13.6);
rules.enter(stages[30]);
rules.heavyStrike();
assert.equal(hero.spellCool,2.32);

rules.enter(stages[40]);
rules.defeat(boss);
assert.equal(hero.ward,0);
rules.defeat(minor);
assert.equal(hero.ward,1.15);

rules.enter(stages[50]);
rules.heavyStrike();
assert.equal(minor.chill,1.3);

rules.enter(stages[60]);
rules.tick(.1);
assert(hero.zoneLightFactor>1);
hero.x=4;
rules.tick(.1);
assert.equal(hero.zoneLightFactor,1);

minor.chill=0;
rules.enter(stages[70]);
hero.x=0;
hero.rolling=.2;
rules.tick(.1);
assert.equal(minor.chill,.86);

rules.enter(stages[80]);
hero.x=zoneInlay(8).x;
rules.roll();
assert(hero.rollCool<1.2);

rules.enter(stages[90]);
hero.rolling=0;
hero.ward=0;
hero.x=zoneInlay(9).x;
rules.tick(1.9);
assert.equal(hero.ward,0);
rules.tick(.1);
assert(hero.ward>0);
rules.enter(stages[99]);
assert(!rules.active);

const persistent=new Map();
const storage={getItem:key=>persistent.get(key),setItem:(key,value)=>persistent.set(key,value)};
const history=new StoryLedger(storage);
history.rescue('rationer');
history.rescue('rationer');
history.rescue('invented');
const first=stages[0].clue;
const selected='drawing';
history.remember(first.title,selected,{[first.title]:selected});
const loaded=new StoryLedger(storage);
assert.deepEqual(loaded.data.rescued,['rationer']);
assert.equal(loaded.data.memories[first.title].choice,selected);
const replay=replayChapter({clue:first,chapter:0},loaded.data.memories[first.title]);
assert.equal(replay.options.length,0);
assert(replay.intro.some(line=>line.text.includes('你當時揀咗')));
assert(replay.intro.some(line=>line.text.includes('三劃')));
const proofScene=expeditionDialogue(stages[50].clue,{},5);
assert(proofScene.intro.some(line=>line.text.includes('共用')||line.text.includes('同一張運單')));
assert.equal(enemySpec(stages[3],'knight').merchantSeal,true);
assert.equal(enemySpec(stages[73],'knight').merchantSeal,false);
assert([4,18,58].every(floor=>!!rescueListeningAt(floor)&&!stages[floor-1].boss));

const defense=stages.find(stage=>stage.objective).floor;
const witness=storyWitness({rescued:['waterwright','waterwright','invented'],lanterns:[defense,defense,1000]});
assert.deepEqual(witness,{rescued:['waterwright'],lanterns:[defense]});
assert.equal(epilogueLines(witness).length,2);
assert.equal(epilogueLines({}).length,0);
history.recoverSave({journal:[{title:stages[10].clue.title}],flags:{[stages[10].clue.title]:'answer'},storyWitness:witness});
assert.equal(history.data.memories[stages[10].clue.title].choice,'answer');
assert.deepEqual(history.data.rescued,['rationer','waterwright']);
history.remember(ending.title,'together',{});
assert.equal(new StoryLedger(storage).data.memories[ending.title].choice,'together');

const entry={floor:10,difficulty:'vigil',weapon:'qilin',relics:[],hunted:[],skills:[],
  routeSeed:1,arenaSeed:2,hp:72,ms:200,kills:9,redraws:0,flags:{},training:{},journal:[],storyWitness:witness};
const checkpoints=new JourneyCheckpoints(storage);
assert.equal(checkpoints.save(entry),true);
assert.deepEqual(new JourneyCheckpoints(storage).data.latest.storyWitness,witness);
assert.equal(checkpoints.save({...entry,storyWitness:{rescued:['bad-id'],lanterns:[]}}),false);
assert.equal(checkpoints.save({...entry,storyWitness:undefined}),true);
delete globalThis.location;
console.log('10 zone rules, movement-only echo, optional rescues, guild continuity, read-only replay, ending variation and old/new saves passed.');
