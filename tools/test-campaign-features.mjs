import assert from 'node:assert/strict';
import {restoreRouteBranches,routeForkReady,routeReward,stageForRoute} from '../eclipse/campaign-routes.mjs';
import {evidenceEntries} from '../eclipse/story-evidence.mjs';
import {JourneyCheckpoints} from '../eclipse/journey-checkpoints.mjs';
import {stages} from '../eclipse/expedition.mjs';
import {difficulties,modeStage} from '../eclipse/nightfall.mjs';

const seed=217311;
for(const mode of Object.values(difficulties)){
  for(let floor=10;floor<100;floor+=10){
    assert.ok(routeForkReady({},floor));
    assert.ok(!routeForkReady({[floor]:'lantern'},floor));
    const corridor=stages.slice(floor,floor+4).map(stage=>modeStage(stage,mode));
    const watch=corridor.map(stage=>stageForRoute(stage,{[floor]:'lantern'},seed));
    const rift=corridor.map(stage=>stageForRoute(stage,{[floor]:'rift'},seed));
    assert.equal(watch.filter(stage=>stage.routePrize==='blessing').length,1);
    assert.equal(rift.filter(stage=>stage.routePrize==='reroll').length,1);
    assert.equal(rift.filter(stage=>stage.routeVisitor).length,1);
    const defense=watch.find(stage=>stage.routePrize==='blessing');
    const original=corridor.find(stage=>stage.floor===defense.floor);
    assert.equal(defense.objective.duration,original.objective.duration+3);
    assert.ok(defense.objective.maxLight<original.objective.maxLight);
    assert.deepEqual(watch.map(stage=>stage.clue),corridor.map(stage=>stage.clue));
    assert.deepEqual(rift.map(stage=>stage.clue),corridor.map(stage=>stage.clue));
    assert.ok(watch.some((stage,index)=>stage.props.length>corridor[index].props.length));
    assert.ok(rift.some((stage,index)=>stage.props.length>corridor[index].props.length));
    assert.ok(rift.some((stage,index)=>stage.waves.flat().length>corridor[index].waves.flat().length));
    assert.ok(rift.every(stage=>stage.waves.every(wave=>wave.length<=12+(mode.reinforcements??0)*2)));
    const fixedBoss=stages[floor+4];
    assert.strictEqual(stageForRoute(fixedBoss,{[floor]:'rift'},seed),fixedBoss);
    assert.deepEqual(rift,corridor.map(stage=>stageForRoute(stage,{[floor]:'rift'},seed)));
  }
}
assert.ok(!routeForkReady({},100));
const rewardFixture={stage:{routePrize:'reroll'},redraws:0};
assert.ok(routeReward(rewardFixture));
assert.equal(rewardFixture.redraws,1);

const storage={slot:null,getItem(){return this.slot;},setItem(key,value){this.slot=value;}};
const save={floor:10,difficulty:'vigil',weapon:'western-rifle',routeSeed:seed,arenaSeed:3,relics:[],hunted:[],skills:[],
  hp:66,ms:1000,kills:1,redraws:0,flags:{},training:{},journal:[]};
const checkpoints=new JourneyCheckpoints(storage);
assert.ok(checkpoints.save(save));
assert.ok(checkpoints.save({...save,routeBranches:{10:'rift'},pursuitEchoes:['western-rifle'],
  pendingHunt:{weapon:'western-rifle',floor:11,remaining:5,pursuitOffered:true}}));
assert.equal(new JourneyCheckpoints(storage).data.latest.routeBranches[10],'rift');
assert.equal(new JourneyCheckpoints(storage).data.latest.pendingHunt.pursuitOffered,true);
assert.ok(!checkpoints.save({...save,routeBranches:{100:'lantern'}}));
assert.deepEqual(restoreRouteBranches({10:'rift',20:'invalid',100:'rift'}),{10:'rift'});

const clue=(...titles)=>titles.map(title=>({title}));
assert.equal(evidenceEntries([]).length,0);
const early=evidenceEntries(clue('缺頁的口糧簿','水底的留聲燈'));
assert.equal(early.length,2);
assert.ok(early.every(entry=>!entry.resolved&&!entry.truth));
const late=evidenceEntries(clue('缺頁的口糧簿','一袋無人領走的糧','守關人的回條','水底的留聲燈','根下的童謠','戴冠人的證詞','王座下的契約'));
assert.equal(late.length,3);
assert.ok(late.every(entry=>entry.resolved&&entry.truth&&entry.witness.length&&entry.proof.length));
console.log('All nine route forks preserve story and bosses in three difficulties, checkpoints retain choices and echoes, and evidence unlocks at actual chapters.');
