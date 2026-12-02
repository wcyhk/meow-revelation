import assert from 'node:assert/strict';
import {BattleTechniques,bodyPart,canCrossfire,canDeflect,damagedBossPattern,deflectionVector,segmentTouches}
  from '../eclipse/battle-techniques.mjs';
import {advanceThreats,telegraph} from '../eclipse/threats.mjs';
import {strikeWith} from '../eclipse/combat.mjs';

const techniques=Object.create(BattleTechniques.prototype);
const marks=[],sounds=[],damage=[],casts=[];
const actor=(kind,x,z)=>({kind,x,z,hp:100,age:1,phaseGuard:0,stun:0,spec:{effect:'light',tint:0xffbc7c}});
const projectile=(option={})=>({
  kind:'projectile',pattern:'feathers',x:0,z:-2,dx:0,dz:1,delay:2.1,damage:10,speed:8,deflectable:true,visual:{},...option,
});
const game={
  t:4.2,state:'play',hitstop:0,weapon:{form:'spear',tone:0xffffff},hazards:[],enemies:[],
  battleTechniques:techniques,isBlocked:()=>false,lanternTarget:()=>null,breakables:()=>[],hurt:()=>false,
  stage:{bearing:0,room:0,zone:{color:0xffffff,effect:'light'}},
  hero:{x:0,z:0,invulnerable:0,rolling:0,combo:1,reach:3,damage:20},
  view:{mobile:true,warning(){},spark(){},shock(){},comboTrail(){},threatImpact(){},moveProjectile(){},
    libraryCast:(id,shape,point,radius,tint,element,options)=>casts.push({id,shape,point,radius,tint,element,options}),
    makeProjectile:()=>({}),markTechniqueProjectile:(visual,mark)=>marks.push(mark),removeProjectile:()=>marks.push('removed')},
  audio:{play:event=>sounds.push(event)},
  hit(unit,amount,origin,force,tint,weight,report,source){
    if(unit.kind==='bossPart')return techniques.hitPart(this,unit,amount);
    damage.push([unit.kind,amount,source]);
    unit.hp-=amount;
    return true;
  },
};

assert.ok(canCrossfire({kind:'hound'},'pounce'));
assert.ok(canCrossfire({kind:'cultist'},'barrage'));
assert.equal(canCrossfire({kind:'boss'},'pounce'),false);
assert.equal(canDeflect({kind:'boss',summoner:{}},'feathers'),false);
assert.equal(canDeflect({kind:'crane'},'feathers'),true);

const hound=actor('hound',0,4);
const knight=actor('knight',0,1.9);
const ally=Object.assign(actor('cultist',0,2.41),{turnedUntil:10});
const boss=actor('boss',0,1.5);
knight.attack={time:1};
const interrupted=knight.attack;
game.enemies=[hound,knight,ally,boss];
telegraph(game,'pounce',hound,game.hero,{owner:hound,radius:2,damage:15,delay:.03});
advanceThreats(game,.04);
assert.deepEqual(damage,[['knight',12.6,'crossfire']]);
assert.equal(interrupted.interrupted,true);
assert.equal(knight.attack,null);
assert.ok(knight.stun>=.48);
assert.equal(ally.hp,100);
assert.equal(boss.hp,100);
assert.equal(hound.hp,100);
damage.length=0;

const caster=actor('cultist',0,-4);
const guard=actor('knight',0,-2.5);
game.enemies=[caster,guard];
telegraph(game,'barrage',caster,game.hero,{owner:caster,radius:1.4,damage:10,delay:.03});
advanceThreats(game,.04);
assert.equal(game.hazards.filter(item=>item.deflectable).length,3);
assert.deepEqual(marks,['deflectable','deflectable','deflectable']);
for(let frame=0;frame<8;frame++)advanceThreats(game,.024);
assert.equal(damage[0][2],'crossfire');
assert.ok(guard.hp<100);
assert.equal(caster.hp,100);

const close={shape:'line',reach:1,width:.57,force:.81};
const swipe={shape:'arc',reach:1,width:1.21,force:.81};
assert.deepEqual(deflectionVector(game.weapon,close,1,0,-1),{type:'thrust',dx:0,dz:-1});
assert.ok(deflectionVector({form:'sword'},swipe,1,0,-1).dx>.4);
assert.ok(deflectionVector({form:'sword'},swipe,2,0,-1).dx<-.4);
assert.equal(deflectionVector({form:'bow'},{shape:'arrow'},1,0,-1),null);
assert.ok(segmentTouches({x:.33,z:0},0,-2,0,2,.4));
assert.equal(segmentTouches({x:.43,z:0},0,-2,0,2,.4),false);

const dart=projectile({owner:caster});
const ambient=projectile({owner:null,deflectable:false});
const behind=projectile({owner:caster,x:0,z:2});
game.hazards=[dart,ambient,behind];
game.enemies=[];
strikeWith(game,0,-1,close);
assert.equal(dart.friendly.credit,'deflect');
assert.equal(dart.dz,-1);
assert.ok(dart.damage>10);
assert.equal(dart.returning,false);
assert.equal(ambient.friendly,undefined);
assert.equal(behind.friendly,undefined);
assert.ok(marks.includes('returned'));
assert.ok(sounds.includes('projectile-parry'));
assert.deepEqual(casts.find(cast=>cast.id==='prism-parry'),{
  id:'prism-parry',shape:'area',point:{x:0,y:.57,z:-2},radius:.84,tint:0xaceaff,element:'light',
  options:{angle:-Math.PI/2,duration:.32,primary:false},
});
{
  game.weapon={form:'sword',tone:0xffffff};
  const first=projectile({owner:caster,x:.28,z:-1.4});
  const second=projectile({owner:caster,x:-.42,z:-1.45});
  const protectedDart=projectile({owner:caster,x:.42,z:-1.45});
  game.hazards=[first,second,protectedDart];
  const before=casts.length;
  strikeWith(game,0,-1,swipe);
  assert.ok(first.dx>.4&&second.dx>.4);
  const parries=casts.slice(before).filter(cast=>cast.id==='prism-parry');
  assert.equal(parries.length,2);
  assert.deepEqual(parries.map(({point,options})=>[point.x,point.z,options.angle]),[
    [first.x,first.z,Math.atan2(first.dz,first.dx)],
    [second.x,second.z,Math.atan2(second.dz,second.dx)],
  ]);
  assert.equal(protectedDart.deflected,undefined);
}

game.hazards=[];
const {hero}=game;
hero.invulnerable=0;
techniques.armedRoll(hero,game.t);
hero.rolling=.26;
hero.rollOrigin={x:0,z:0};
hero.x=2.4;
game.t+=.08;
telegraph(game,'marked',actor('oracle',0,-3),hero.rollOrigin,{damage:20,delay:.02,radius:1.2});
const beforeDodge=casts.length;
advanceThreats(game,.03);
assert.equal(hero.dodgeRewarded,true);
const charge=casts.slice(beforeDodge).find(cast=>cast.id==='prism-parry');
assert.deepEqual(charge.point,{x:2.4,y:.86,z:0});
assert.equal(charge.options.follow,hero);
const expiry=hero.counterUntil;
assert.ok(expiry>game.t);
assert.equal(techniques.chargeCounter(game,20,{}),false);
hero.x=0;
hero.rolling=0;
damage.length=0;
game.enemies=[actor('knight',0,-1)];
strikeWith(game,0,-1,swipe);
strikeWith(game,0,-1,swipe);
assert.deepEqual(damage.map(entry=>entry[1]),[20*1.63,20]);
assert.equal(hero.counterUntil,0);
const counters=casts.slice(beforeDodge).filter(cast=>cast.id==='energy-burst'&&cast.tint===0xaceaff);
assert.equal(counters.length,1);
assert.deepEqual(counters[0].point,{x:0,y:.89,z:0});
techniques.armedRoll(hero,game.t);
hero.rolling=.06;
game.t+=.24;
assert.equal(techniques.chargeCounter(game,20,{}),false);

const joint={position:{clone:()=>({})},getWorldPosition:point=>Object.assign(point,{x:1.5,y:1.7,z:-1.35})};
for(const [floor,pattern,replacement] of [[10,'feathers','cleave'],[60,'coins','lance'],[90,'blink','gravefan']]){
  const guardian=actor('boss',0,-2);
  Object.assign(guardian.spec,{sourceFloor:floor,hp:640,height:4});
  guardian.visual={bestiary:{breakableLock:joint,
    flight:[{side:1,hand:joint},{side:-1,hand:joint}]}};
  guardian.combatPart=bodyPart(guardian);
  assert.equal(guardian.combatPart.joint,joint);
  techniques.updatePart(guardian.combatPart);
  assert.equal(guardian.combatPart.x,1.5);
  assert.equal(damagedBossPattern(guardian,pattern),pattern);
  game.bossArena={boss:guardian,locked:true};
  assert.equal(techniques.hitPart(game,guardian.combatPart,1000),false);
  game.bossArena.locked=false;
  const before=casts.length;
  assert.equal(techniques.hitPart(game,guardian.combatPart,1),true);
  assert.equal(techniques.hitPart(game,guardian.combatPart,1000),true);
  assert.deepEqual(casts.slice(before).map(({id,point,options})=>[id,point,options.primary]),[
    ['energy-burst',{x:1.5,y:1.7,z:-1.35},false],
    ['ice-shatter',{x:1.5,y:1.7,z:-1.35},true],
  ]);
  assert.equal(guardian.combatPart.hp,0);
  assert.equal(guardian.hp,100);
  assert.equal(damagedBossPattern(guardian,pattern),replacement);
}
console.log('Crossfire lanes, marked volley interceptions, thrust and blade deflection, one-use narrow dodge counter, and three guarded breakable parts passed.');
