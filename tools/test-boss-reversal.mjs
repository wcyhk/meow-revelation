import assert from 'node:assert/strict';
import {BossReversal,bossDamageScale} from '../eclipse/boss-reversal.mjs';
import {BossArena} from '../eclipse/boss-arena.mjs';
import {drawBossEncounter} from '../eclipse/arena-draw.mjs';
import {bossArenas} from '../eclipse/arena-layouts.mjs';
import {stages} from '../eclipse/expedition.mjs';
import {AttackWarnings} from '../eclipse/attack-warnings.mjs';
import {Scene} from '../three.min.mjs';

const warnings=new AttackWarnings(new Scene());
assert.equal(warnings.show('ring',2,-3,5,1,0,1.25,0xff303e),true);
const ring=warnings.active[0].indicator;
assert.equal(ring.settings.innerRadius,.75);
assert.equal(ring.group.children.length,1);
warnings.update(.25,false,true);
assert.equal(ring.progress,0,'impact freeze preserves the dodge window');
warnings.update(.50,false,false);
assert.equal(ring.progress,.5);
warnings.clear();
assert.equal(warnings.show('circle',0,0,3,1,0,0,0xff303e),true);
assert.equal(warnings.active[0].indicator,ring,'ring and circle reuse a single pooled surface');
assert.equal(ring.settings.innerRadius,0,'reusing a ring as a circle restores the center');
warnings.clear();

const noop=()=>{};
const makeGame=(stage,routeSeed)=>({
  t:0,state:'play',routeSeed,stage,hero:{...stage.spawn},
  view:{warning:noop,casts:[],
    libraryCast(asset,shape,from,radius,tint,element,options){this.casts.push({asset,shape,from,radius,options});},
    feedback:{kick:noop}},
  audio:{play:noop},warnEnemyAttack:noop,impact:noop,
  hurt(){throw Error('The player should have moved away from the telegraph');},
  hit(unit,amount,origin,knock,tint,weight,report,source){
    assert.equal(source,'counter');unit.hp-=amount;
  },
  isBlocked(point,margin){
    return stage.props.some(prop=>Math.hypot(point.x-prop.x,point.z-prop.z)<prop.radius+margin)
      ||this.roomReversal?.blocks(point,margin);
  },
});
const boss=(x,z)=>({kind:'boss',hp:100,bossPhase:0,phaseGuard:0,x,z,recover:0,exposed:0,cool:0,
  spec:{hp:100,hurt:21,height:2}});

for(const stage of stages){
  for(const seed of [19,238,11729]){
    const game=makeGame(stage,seed);
    if(stage.boss)game.bossArena={encounter:drawBossEncounter(stage,bossArenas.get(stage.floor),seed)};
    const reversal=game.roomReversal=new BossReversal(game);
    assert.deepEqual(reversal.sites.map(site=>site.kind),['mirror','pillar'],
      'floor '+stage.floor+' seed '+seed+' should have both reusable devices');
  }
}

const executionStage=stages[94];
const executionGame=makeGame(executionStage,238);
Object.assign(executionGame,{hazards:[],objective:noop,announce:noop,setupMissionPins:noop});
executionGame.view.transformBossArena=noop;
const executionBoss=boss(0,-3.2);
const executionArena=new BossArena(executionGame,bossArenas.get(95),executionBoss,238);
executionGame.bossArena=executionArena;
executionArena.transform(1);
const tablet=executionArena.points[0];
Object.assign(executionGame.hero,{x:tablet.x,z:tablet.z,rolling:0});
executionArena.grace=0;
executionArena.tick(.2);
executionArena.tick(.2);
const {attack}=executionBoss;
assert.equal(attack.pattern,'arenaBait');
const reach=Math.hypot(tablet.x-executionBoss.x,tablet.z-executionBoss.z);
assert.ok(Math.abs(attack.dx-(tablet.x-executionBoss.x)/reach)<1e-9&&
  Math.abs(attack.dz-(tablet.z-executionBoss.z)/reach)<1e-9,'tablet attack supplies the actual bearing for release particles and camera shake');
for(const point of executionArena.points.slice(1))executionArena.activate(point);
executionArena.activate(tablet);
assert.deepEqual(executionGame.view.casts.at(-2),{
  asset:'arc-ray',shape:'line',from:{x:tablet.x,y:.62,z:tablet.z},radius:.44,
  options:{boss:true,target:{x:executionBoss.x,y:1.68,z:executionBoss.z},duration:.45,primary:false},
});
assert.equal(executionGame.view.casts.at(-1).from,executionBoss,'the shield release originates at the exposed boss');
assert.equal(executionGame.view.casts.at(-1).asset,'ice-shatter');
executionArena.counters.trigger(tablet);
assert.equal(executionGame.view.casts.at(-1).asset,'shockwave','weak point activation uses the library');
assert.equal(executionGame.view.casts.at(-1).from,tablet);

const game=makeGame({floor:5,props:[],spawn:{x:0,z:7}},8);
const encounter=game.roomReversal=new BossReversal(game);
const [mirror,pillar]=encounter.sites;
const primary=boss(pillar.x+5,pillar.z);
game.hero={x:pillar.x-1.28,z:pillar.z};
assert.equal(encounter.tryLure(primary),true);
assert.equal(primary.attack.pattern,'counterCharge');
assert.equal(encounter.cue,'石柱已鎖定 · 向紅線兩側翻滾');
game.hero.z+=2.7;
const collision=primary.attack;
primary.attack=null;
encounter.release(primary,collision);
for(let i=0;i<90&&encounter.dash;i++)encounter.tick(.04);
assert.equal(primary.hp,65);
assert.equal(encounter.pillarLesson,false);
assert.ok(primary.recover>0);
assert.ok(primary.stun>1.5);
assert.equal(encounter.tryLure(primary),false,'the next attack waits for the device to recharge');
assert.equal(game.view.casts.at(-1).asset,'ice-shatter','struck stone uses the library impact');
assert.equal(game.view.casts.at(-1).from,pillar);

const shadow=boss(mirror.x+5,mirror.z);
game.t=5;
game.hero={x:mirror.x,z:mirror.z};
assert.equal(encounter.tryLure(shadow),true);
const reflection=shadow.attack;
game.hero.z+=2.6;
shadow.attack=null;
encounter.release(shadow,reflection);
assert.equal(shadow.hp,65);
assert.equal(primary.hp,65,'an echo can be countered directly without damaging the main boss');
assert.equal(game.view.casts.at(-1).asset,'prism-parry','the mirror uses the library reflection');
assert.equal(game.view.casts.at(-1).from,mirror);

const seals=[{x:0,z:0,hp:5},{x:1,z:5,hp:5},{x:-2,z:3,hp:5}];
game.bossArena={boss:primary,plan:{mode:'break'},locked:true,points:seals,
  hit(seal,amount){seal.hp-=amount;if(!seal.hp)seal.done=true;this.locked=seals.some(point=>!point.done);}};
encounter.impact(primary,mirror);
assert.equal(primary.hp,65);
assert.equal(seals.filter(seal=>seal.done).length,1);
const reflectedPath=game.view.casts.find(cue=>cue.shape==='line');
const brokenSeal=seals.find(seal=>seal.done);
assert.equal(reflectedPath.asset,'arc-ray');
assert.deepEqual(reflectedPath.from,{x:mirror.x,y:.95,z:mirror.z});
assert.deepEqual(reflectedPath.options.target,{x:brokenSeal.x,y:.75,z:brokenSeal.z});
encounter.impact(primary,mirror);
encounter.impact(primary,mirror);
assert.equal(game.bossArena.locked,false);
assert.equal(primary.hp,30);
encounter.impact(primary,mirror);
assert.ok(primary.hp<=0,'repeatable counter damage can deal the finishing blow');

assert.equal(bossDamageScale(boss(0,0),'basic'),.48);
assert.equal(bossDamageScale({...boss(0,0),exposed:2},'skill'),.92);
assert.equal(bossDamageScale(boss(0,0),'counter'),1);
assert.equal(bossDamageScale(boss(0,0),'skill',true),1);
assert.equal(bossDamageScale({kind:'imp'},'basic'),1);
console.log('Both devices on 300 layouts, pillar charge, mirror reflection, echo targeting, shields, finishing blows and damage scaling passed.');
