import assert from 'node:assert/strict';
import {BossReversal} from '../eclipse/boss-reversal.mjs';
import {drawBossEncounter} from '../eclipse/arena-draw.mjs';
import {bossArenas} from '../eclipse/arena-layouts.mjs';
import {FieldFormation,screenCovers} from '../eclipse/field-formation.mjs';
import {FieldLantern,lampRadius,noticeFoe} from '../eclipse/field-lantern.mjs';
import {cancelRecovery,readyRecovery} from '../eclipse/recovery-dodge.mjs';
import {stages} from '../eclipse/expedition.mjs';
import {advanceThreats} from '../eclipse/threats.mjs';

const stage=stages[34];
const noop=()=>{};
const hero={...stage.spawn,lanternOut:0};
const casts=[];
const game={hero,t:2,state:'play',routeSeed:17,stage,hazards:[],isBlocked:()=>false,bound:noop,lanternTarget:()=>null,
  view:{warning:noop,
    libraryCast(asset,shape,from,radius){casts.push({asset,shape,from,radius});},
    moveProjectile:noop,removeProjectile:noop,feedback:{kick:noop}},
  audio:{play:noop},
  warnEnemyAttack:noop,hurt(){throw Error('Dodge should avoid the charge and falling bell');},
  hit(unit,amount,origin,knock,tint,weight,report,source){
    assert.equal(source,'counter');
    unit.hp-=amount;
  },
};

Object.assign(hero,{x:0,z:0,vx:4,vz:0,combo:3,atk:.30,rolling:0});
const guard={kind:'knight',x:2,z:0,hp:100,age:1,noticedUntil:9,spec:{guard:true,hp:100,reach:3}};
const caster={kind:'cultist',x:3,z:0,hp:100,age:1,noticedUntil:9,spec:{ranged:4,hp:100,reach:6}};
const hound={kind:'hound',x:5,z:0,hp:100,age:1,noticedUntil:9,phase:0,spec:{hp:100,reach:4.65}};
game.enemies=[guard,caster,hound];
const formation=new FieldFormation(game);
formation.prepare();
assert.equal(formation.coveringUnit(caster,hero),guard);
assert.equal(screenCovers(guard,caster,{x:3,z:1.7},game.t),false);
guard.guardOpen=.9;
assert.equal(formation.coveringUnit(caster,hero),null);
assert.ok(formation.movement(hound,hero,-1,0,1).heading[1]<-.2,'hound seeks a flank while allies attack');
assert.ok(formation.spellTarget(caster,hero,'marked').x>hero.x+.8,'caster targets the player’s route');
assert.equal(formation.spellTarget(caster,hero,'barrage'),hero);

const distant={kind:'imp',x:10,z:0,hp:5,spec:{hp:5}};
hero.lanternMode='dim';
const dim=lampRadius(stage,hero);
assert.equal(noticeFoe(hero,distant,4),false);
hero.lanternMode='flare';
assert.ok(lampRadius(stage,hero)>dim*1.35);
assert.equal(noticeFoe(hero,distant,4),true);
hero.lanternMode='dim';
assert.equal(noticeFoe(hero,distant,9),false);
hero.zoneLightFactor=.83;
assert.ok(Math.abs(lampRadius(stage,hero)-dim*.83)<1e-9);
const lanternGame={state:'play',hero:{lanternOut:0}};
const lamp=new FieldLantern(lanternGame);
const cadence=(dt,presses=0,moving=false)=>lamp.tick(dt,{presses,moving});
const flame=()=>lanternGame.hero.lanternMode;
cadence(3.6,0,true);
assert.equal(flame(),'dim','A new lantern stays dim through movement alone');
cadence(.01,1);
cadence(.34,1);
cadence(.40,1);
assert.equal(flame(),'dim','Three slow physical presses do not kindle the lantern');
cadence(.11,1);
assert.equal(flame(),'flare','Three fresh physical presses kindle the lantern');
cadence(6,0,true);
assert.equal(flame(),'flare','Walking keeps the bright lantern active');
cadence(1.80);
assert.equal(flame(),'flare');
lanternGame.state='pause';
cadence(8,0,false);
assert.equal(flame(),'flare','A modal pause does not cool a lantern');
lanternGame.state='play';
cadence(.61);
assert.equal(flame(),'dim','Inactivity returns the bright lantern to dim');
cadence(.11,3);
assert.equal(flame(),'flare','A burst of physical presses collected in one frame remains distinct');
const extinguished={kind:'imp',x:12,z:0,hp:5,spec:{hp:5}};
Object.assign(lanternGame.hero,{x:0,z:0,lanternOut:1});
assert.equal(noticeFoe(lanternGame.hero,extinguished,16),false,'Extinguished lantern keeps the dark notice range even while hot');
lanternGame.hero={lanternOut:0};
cadence(.01);
assert.equal(flame(),'dim','A fresh run starts from dim even if the previous player was bright');
lanternGame.practiceRun={rehearsal:true};
cadence(.15,3);
assert.equal(flame(),'dim','Restricted rehearsal ignores combat cadence');

const melee={step:3,move:{shape:'arc'}};
assert.equal(readyRecovery(game,{step:3,move:{shape:'arrow'}},caster),false);
assert.equal(readyRecovery(game,melee,{kind:'breakable'}),false);
assert.equal(readyRecovery(game,melee,caster),true);
assert.equal(readyRecovery(game,melee,caster),false);
assert.equal(cancelRecovery(hero,game.t+.14),true);
assert.equal(hero.atk,0);
assert.equal(cancelRecovery(hero,game.t+.14),false);

for(const floor of [35,45,55,65,85,95]){
  for(const seed of [0,1,3,77,353,17844,0x51a3f2a4]){
    const stage=stages[floor-1];
    const bossArena={encounter:drawBossEncounter(stage,bossArenas.get(floor),seed)};
    const setup={...game,routeSeed:seed,stage,hero:stage.spawn,bossArena};
    const reversal=new BossReversal(setup);
    assert.ok(reversal.rope?.hp>0,'a reachable rope is placed on '+floor+' with seed '+seed);
    assert.ok(reversal.sites.every(site=>Math.hypot(reversal.bell.x-site.x,reversal.bell.z-site.z)>3));
  }
}
const reversal=game.roomReversal=new BossReversal(game);
const {bell,rope}=reversal;
const boss=(x,z)=>({kind:'boss',x,z,hp:100,bossPhase:0,phaseGuard:0,recover:0,exposed:0,spec:{hp:100,hurt:20,height:4}});
const unit=boss(bell.x+5,bell.z);
Object.assign(hero,{x:bell.x-.95,z:bell.z});
assert.equal(reversal.tryLure(unit),false);
assert.equal(reversal.cutNearby(),true);
assert.equal(rope.hp,0);
assert.equal(reversal.cutRope(rope),false);
assert.equal(reversal.tryLure(unit),true);
assert.equal(unit.attack.site,bell);
hero.z+=3;
reversal.release(unit,unit.attack);
for(let i=0;i<15&&reversal.dash;i++)reversal.tick(.04);
assert.equal(unit.hp,52);
assert.ok(bell.fallen);
assert.ok(unit.stun>1.5);
assert.equal(reversal.cutRope(rope),false);
assert.deepEqual(casts.map(cue=>cue.asset),['prism-parry','shockwave'],'cutting and dropping the bell use one cue each');
assert.equal(casts[0].from.y,2.13);
assert.deepEqual(casts[1],{asset:'shockwave',shape:'area',from:bell,radius:1.75});

const pillar=reversal.sites.find(site=>site.kind==='pillar');
game.t+=4;
reversal.impact(boss(pillar.x+.75,pillar.z),pillar);
assert.ok(pillar.cracked);
game.hazards.push({kind:'projectile',x:pillar.x-3,z:pillar.z,delay:1,
  dx:1,dz:0,speed:24,visual:{}});
advanceThreats(game,.25);
assert.equal(game.hazards.length,0,'the debris intercepts a fast projectile across one physics step');
assert.equal(casts.at(-1).asset,'prism-parry');
game.t+=7;
assert.equal(reversal.projectileCover({x:pillar.x+3,z:pillar.z},pillar.x-3,pillar.z),false);
console.log('Melee recovery, guard coverage, hound flank, spells, both lantern intensities, 42 bell placements, rope/charge and projectile debris passed.');
