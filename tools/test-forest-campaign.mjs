import test from 'node:test';
import assert from 'node:assert/strict';
import * as Three from '../three.min.mjs';
import {CampaignField,bridgeBlocks,campaignRoom,nextFieldLabel} from '../eclipse/campaign-field.mjs';
import {campaignMemory,recordedStoryOrder} from '../eclipse/forest-campaign.mjs';
import {campaignCopy} from '../eclipse/forest-campaign-copy.mjs';
import {stages} from '../eclipse/expedition.mjs';
import {difficulties,modeStage} from '../eclipse/nightfall.mjs';
import {stageForRoute} from '../eclipse/campaign-routes.mjs';
import {RoomObjective} from '../eclipse/objectives.mjs';
import {validJourney} from '../eclipse/journey-checkpoints.mjs';

const fixture=(floor=4)=>({
  stage:campaignRoom(modeStage(stages[floor-1],difficulties.vigil),true),
  t:0,hero:{x:0,z:4},state:'play',enemies:[],escape:{ready:false},
  view:{scene:new Three.Scene()},audio:{play(){}},objective(){},announce(){},
  isBlocked(){return false;},
  spawn(kind,x,z){const unit={kind,x,z,hp:10};this.enemies.push(unit);return unit;},
  completeRoom(message,retreat){this.completion={message,retreat};this.mission.finished=true;},
  finish(){this.failed=true;},
  moveUnit(unit,dx,dz){unit.x+=dx;unit.z+=dz;return Math.hypot(dx,dz);},
  hit(unit){unit.hp=0;return true;},
});

test('expanded route preserves all chapter bosses and makes the supply road longer',()=>{
  const included=new Set();
  for(const mode of Object.values(difficulties))for(const stage of stages){
    const branchAt=stage.chapter*10;
    const canonical=modeStage(stage,mode);
    const supply=stageForRoute(canonical,{[branchAt]:'lantern'},7,true);
    const shortcut=stageForRoute(canonical,{[branchAt]:'rift'},7,true);
    const routed=campaignRoom(shortcut,true);
    included.add(routed.floor);
    if(stage.boss){assert.strictEqual(routed,canonical);continue;}
    if(stage.chapter>0&&stage.room===1){
      assert.equal(supply.chapterTravel,'supply');
      assert.equal(shortcut.chapterTravel,'expedient');
      assert.ok(supply.waves.flat().length>shortcut.waves.flat().length);
    }
    if(routed.objective?.type==='escort')assert.equal(nextFieldLabel(routed),campaignCopy.escort);
    else assert.ok(nextFieldLabel(routed).length);
  }
  assert.equal(included.size,100);
});

test('raid footprints and spawns use the same entrance counts',()=>{
  const game=fixture(3);
  const objective=new RoomObjective(game,game.stage.objective);
  const expected=objective.raidPositions();
  assert.equal(objective.raidPreview().reduce((sum,entry)=>sum+entry.count,0),expected.length);
  objective.spawnRaid();
  assert.deepEqual(game.enemies.map(({x,z})=>[x,z]),expected.map(({x,z})=>[x,z]));
});

test('escort waits for the keeper, stops at an optional rest and ends on physical arrival',()=>{
  const stage=stages.map(original=>campaignRoom(modeStage(original,difficulties.vigil),true)).find(item=>item.objective?.type==='escort');
  assert.ok(stage);
  const game=fixture(stage.floor);
  const objective=game.mission=new RoomObjective(game,stage.objective);
  objective.start();
  const initial={...objective.plan.altar};
  game.hero={x:0,z:12.9};
  objective.tick(.35);
  assert.deepEqual(objective.plan.altar,initial);
  const follow=()=>{
    game.hero={...objective.plan.altar};
    objective.tick(.1);
  };
  for(let i=0;!objective.restLeft&&i<140;i++)follow();
  assert.ok(objective.escortCanRest());
  objective.toggleEscortRest();
  const atRest={...objective.plan.altar};
  for(let i=0;i<30;i++)follow();
  assert.deepEqual(objective.plan.altar,atRest);
  objective.toggleEscortRest();
  for(let i=0;i<270&&!objective.finished;i++)follow();
  assert.deepEqual(game.completion,{message:campaignCopy.escortVictory,retreat:true});
  assert.equal(objective.restIndex,objective.rest.length);
});

test('the winch swaps the real blocked lane and releases 3D resources at room exit',()=>{
  const game=fixture(24),field=new CampaignField(game);
  field.enter();
  const bridge=field.bridge;
  assert.ok(bridge);
  const left={x:bridge.x-1.48,z:bridge.z},right={x:bridge.x+1.48,z:bridge.z};
  assert.equal(bridgeBlocks(bridge,left,.38),false);
  assert.equal(bridgeBlocks(bridge,right,.38),true);
  game.hero=bridge.lever;
  field.interaction()[1]();
  field.step(.4);
  assert.equal(bridgeBlocks(bridge,left,.38),true);
  assert.equal(bridgeBlocks(bridge,right,.38),false);
  field.clear();
  assert.equal(game.view.scene.children.length,0);
});

test('alarm produces one reinforcement and guardian swap opens both defenses',()=>{
  const game=fixture(6),field=new CampaignField(game);
  field.enter();
  const unit={kind:'imp',hp:20,age:1,x:field.bell.x,z:field.bell.z,spec:{hp:100,speed:4}};
  assert.equal(field.divert(unit,.1,.35),true);
  assert.equal(field.divert(unit,.1,.35),false);
  assert.equal(game.enemies.length,1);
  field.clear();
  game.stage=fixture(19).stage;
  game.enemies=[{kind:'sentinel',hp:10,x:0,z:0,guardOpen:0,spec:{guard:true}}, {kind:'sentinel',hp:10,x:1,z:0,guardOpen:0,spec:{guard:true}}];
  field.enter();field.step(.1);
  assert.equal(game.enemies[1].spec.guard,false);
  game.t=4.2;field.step(.1);
  assert.equal(game.enemies[1].spec.guard,true);
  assert.ok(game.enemies.every(entry=>entry.guardOpen>0));
  field.clear();
});

test('predation strengthens one real actor and stops after the first consumption',()=>{
  const game=fixture(7),field=new CampaignField(game);
  const hunter={kind:'hound',hp:35,x:0,z:0,spec:{hp:55,speed:3,hurt:12}};
  const prey={kind:'imp',hp:15,x:.5,z:0,age:2,spec:{hp:20}};
  game.enemies=[hunter,prey];
  field.enter();field.step(.03);
  assert.equal(prey.hp,0);
  assert.ok(hunter.spec.hurt>12&&hunter.campaignFed);
  const other={...prey,hp:5};game.enemies.push(other);
  field.step(.03);assert.equal(other.hp,5);
  field.clear();
});

test('closing the optional gate prevents the side reinforcement and records the world choice',()=>{
  const game=fixture(28),field=new CampaignField(game);
  let recorded=null;game.campaign={recordPriority:id=>{recorded=id;}};
  field.enter();field.wave();
  const {gate,ends}=field.priorities;
  game.hero=gate;field.interaction()[1]();
  game.t=ends+1;game.enemies=[{hp:1}];field.step(.02);
  assert.equal(game.enemies.length,1);
  assert.equal(recorded,'gate');
  field.clear();
});

test('unseen traces remain locked and only valid new journal data survives saves',()=>{
  const history=campaignMemory({witnessed:[42,26,100],traces:[0,10,20,1001],priorities:{68:'rescue',99:'rescue'},letter:'share',ended:false});
  assert.deepEqual(recordedStoryOrder(history).map(({floor})=>floor),[10,20,26,42]);
  const ending=recordedStoryOrder({...history,witnessed:[26,42,76],ended:true});
  assert.equal(ending.at(-1).kind,'ending');
  const save={floor:10,difficulty:'vigil',weapon:'tiger',hp:100,kills:4,redraws:0,ms:30000,
    routeSeed:0,arenaSeed:0,relics:[],hunted:[],skills:[],flags:{},training:{},journal:[]};
  assert.ok(validJourney(save));
  assert.ok(validJourney({...save,forestCampaign:history}));
  assert.equal(validJourney({...save,forestCampaign:{...history,traces:[12]}}),false);
});
