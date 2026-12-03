import assert from 'node:assert/strict';
import {CombatAssist} from '../eclipse/combat-assist.mjs';

const storage=new Map();
const persistence={getItem:key=>storage.get(key),setItem:(key,value)=>storage.set(key,value)};
const idle=Object.freeze({x:0,z:0,attackPresses:0});
const foe=(x,z=0,extra={})=>({x,z,kind:'hound',hp:20,age:1,...extra});

function fixture() {
  const hero={x:0,z:0,hp:100,reach:1.6,combo:0,comboLeft:0,rolling:0,atk:0,spellCool:0,spellRadius:5.5};
  const game={
    state:'play',hero,weapon:{id:'flameblade'},stage:{dread:.1},t:5,buffered:{},input:{touch:{}},
    enemies:[],ranks:new Map(),bound:()=>{},readyLink:()=>game.link,
    view:{project:(x,y,z)=>({x:100+x*17,y:200+z*18})},
    skillAim:()=>({dx:1,dz:0,center:{x:4,z:0}}),
    isBlocked:()=>false,
  };
  return {game,hero,helper:new CombatAssist(game,persistence)};
}

const {game,hero,helper}=fixture();
assert.equal(helper.enabled,true,'Starts enabled with empty storage');
assert.equal(helper.apply(idle),idle,'Quiet empty rooms receive no synthetic input');
const close=foe(.95);
game.enemies=[close];
assert.deepEqual(helper.apply(idle),{...idle,strike:true,aim:{x:116.15,y:200}},'Basic attack uses an actual nearby foe');
for(const manual of [{x:.4},{z:-.4},{dodge:true},{interact:true},{strike:true},{strikeHeld:true},{strikeCancelled:true},
  {attackPresses:1},{aim:{x:8,y:9}},{spell:true},{spellAim:{drag:{x:15,y:6,strength:.65}}}]){
  const input={...idle,...manual};
  assert.equal(helper.apply(input),input,'Physical controls have priority');
}
for(const buffer of ['dodge','strike','spell']){
  game.buffered={[buffer]:.18};
  assert.equal(helper.apply(idle),idle,'Wait for buffered manual action');
}
game.buffered={};
game.input.spellGesture={id:9};
assert.equal(helper.apply(idle),idle,'Do not act while the player drags a skill');
delete game.input.spellGesture;
game.input.touch.gesture={mode:'press'};
assert.equal(helper.apply(idle),idle,'Wait until a pending touch resolves');
delete game.input.touch.gesture;
assert.equal(helper.apply(idle,{form:{figure:{}}}),idle,'Wait for player-directed form control');
hero.atk=.20;
assert.equal(helper.apply(idle),idle,'Wait for recovery when basics are in range');
hero.atk=0;
hero.link={pending:true,contacts:[]};
assert.equal(helper.apply(idle),idle,'Wait for ranged third hit to arrive');
delete hero.link;
game.link={contacts:[{unit:close}]};
assert.deepEqual(helper.apply(idle),{...idle,spell:true},'Confirmed third-hit follow-up outranks a fourth strike');
game.expeditionKit={partner:()=>({id:'tiger'})};
assert.equal(helper.apply(idle),idle,'Leave linked promises that swap weapon to the player');
game.expeditionKit={canDetonate:()=>true};
assert.equal(helper.apply(idle),idle,'Avoid triggering a manual planted mark');
delete game.expeditionKit;
game.pursuitLamp={echoes:new Set(['flameblade'])};
assert.equal(helper.apply(idle),idle,'Avoid spending a guaranteed pursuit reward');
delete game.pursuitLamp;
delete game.link;

const afar=foe(4);
game.enemies=[afar];
assert.deepEqual(helper.apply(idle),{...idle,spell:true,spellAim:{drag:null,resolved:{dx:1,dz:0,center:{x:4,z:0}}}},
  'An enemy outside basic reach and inside the resolved radial skill receives a standalone cast');
game.skillAim=()=>({dx:0,dz:-1,center:{x:0,z:-6}});
assert.equal(helper.apply(idle),idle,'A visible but off-footprint enemy does not trigger a skill');
const untouchable=foe(-2,0,{kind:'boss',phaseChange:{}});
const outsideTheLamp=foe(0,20);
game.enemies=[untouchable,afar,outsideTheLamp];
const planned={dx:1,dz:0,center:{x:afar.x,z:afar.z}};
game.skillAim=(drag,eligible)=>{
  assert.equal(drag,null);
  assert.equal(eligible(untouchable),false);
  assert.equal(eligible(outsideTheLamp),false);
  assert.equal(eligible(afar),true);
  return planned;
};
assert.equal(helper.apply(idle).spellAim.resolved,planned,'The buffered cast uses the same aim as the damage footprint');
game.enemies=[afar];
game.link={contacts:[{unit:foe(1,0,{hp:0})}]};
game.skillAim=()=>({dx:1,dz:0,center:{x:4,z:0}});
assert.equal(helper.apply(idle),idle,'Standalone skill cannot accidentally consume a stale link');
delete game.link;
hero.spellCool=2;
assert.equal(helper.apply(idle),idle,'Wait for the skill cooldown at range');
hero.spellCool=0;
game.weapon.awakening={kind:'rift'};
assert.equal(helper.apply(idle),idle,'Automatic casts cannot detour a floor');
game.weapon.awakening={kind:'possession'};
assert.equal(helper.apply(idle),idle,'Automatic casts cannot take possession');
delete game.weapon.awakening;

game.weapon={id:'qilin'};
game.spellTuning='variant';
game.enemies=[foe(4.2)];
assert.deepEqual(helper.apply(idle),{...idle,spell:true,spellAim:{drag:null,resolved:{dx:1,dz:0,center:{x:4,z:0}}}},
  'A picked alternate skill uses its actual set of hit marks');
game.spellTuning='original';

const echo=foe(1.2,0,{kind:'boss',summoner:{},hp:50});
game.enemies=[foe(.6,0,{possessed:true}),foe(.8,0,{turnedUntil:10}),echo];
assert.equal(helper.apply(idle).strike,true,'Hostile Warden remnants are valid targets');
game.bossTargeting={unit:()=>echo};
assert.deepEqual(helper.apply(idle).aim,game.view.project(echo.x,.8,echo.z),'Selected boss receives the hit');
game.bossArena={boss:echo,locked:true};
assert.equal(helper.apply(idle),idle,'An invulnerable arena boss does not trigger wasted attacks');
delete game.bossArena;
delete game.bossTargeting;
hero.lanternOut=1;
assert.equal(helper.apply(idle),idle,'Extinguished light cannot auto-track unseen creatures');
hero.lanternOut=0;

for(const flags of [{manualCombat:true},{testRun:true},{practiceRun:{coach:{}}},{practiceRun:{rehearsal:{}}},
  {state:'pause'},{combatCloseup:{}},{hitstop:.4},{mission:{carrying:true}}]){
  const fixtureGame={...game,...flags};
  assert.equal(new CombatAssist(fixtureGame,persistence).apply(idle),idle,'Explicit manual and inactive states do not assist');
}
for(const flags of [{weeklyRules:{rule:'example'}},{practiceRun:{daily:{}}},{sharedChallenge:true},{relayMode:true}]){
  assert.equal(new CombatAssist({...game,...flags},persistence).apply(idle).strike,true,'Ordinary challenge combat can still assist');
}
helper.setEnabled(false);
assert.equal(helper.apply(idle),idle);
assert.equal(new CombatAssist(game,persistence).enabled,false,'Changing settings is persistent across instances');
helper.setEnabled(true);
assert.equal(new CombatAssist(game,persistence).enabled,true);
console.log('Assist prioritizes manual input, preserves cooldown and finite rewards, and uses live basic, linked and alternate footprints.');
