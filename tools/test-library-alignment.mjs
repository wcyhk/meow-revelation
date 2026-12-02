import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {arms} from '../eclipse/armory.mjs';
import {invokeArm} from '../eclipse/combat.mjs';
import {CombatSpellFx} from '../eclipse/combat-spell-fx.mjs';
import {auroraLeviathan,chiroForRelic,cryoDendriteNova,solarLotus,spellAsset,spellAssets,spellLoaders,threatSpellGeometry} from '../eclipse/spell-library.mjs';
import {relicVfx} from '../eclipse/relic-vfx.mjs';
import {updateRelicCompanions} from '../eclipse/relic-cast.mjs';

const real=(object)=>[object.x,object.y??.055,object.z].every(Number.isFinite);
const hit=[];
const turns=[];
const scene=new T.Scene();
const engine=new CombatSpellFx(scene,true);
engine.modules.set('fireball',()=>({
  group:new T.Group(),update(){},dispose(){},
  setDirection(direction){turns.push(direction.clone());},
  hit(at){hit.push(at.clone());},
}));
const track={x:-4,y:.57,z:3,dx:1,dz:0,remaining:3};
assert.equal(engine.play('fireball',track,1,1.2,undefined,null,false,{track}),true);
track.x=-.8;
engine.update(.25);
assert.deepEqual(hit,[],'passing the old .24-second timer must not create a phantom hit');
assert.equal(engine.active[0].effect.group.position.x,-.8,'moving projectile follows the simulation itself');
track.dx=-1;track.x=-2.3;
engine.update(.07);
assert.ok(turns.at(-1).x<-.99,'returning projectile reverses its visual orientation');
Object.assign(track,{ended:true,impact:true});
engine.update(.03);
assert.deepEqual(hit.map(p=>[p.x,p.y,p.z]),[[-2.3,.57,3]],'end position is the exact collision point');
engine.clear();
assert.equal(track.shown,false);
const scheduled={x:4.6,y:.33,z:-2.4};
assert.equal(engine.play('fireball',{x:3.7,y:.61,z:3.2},1,1,undefined,null,false,{target:scheduled,travelSeconds:.47}),true);
engine.update(.31);
assert.equal(hit.length,1);
engine.update(.17);
assert.deepEqual(hit.at(-1).toArray(),[scheduled.x,scheduled.y,scheduled.z],'a ballistic burst lands at its exact scheduled time and spot');
engine.clear();

const showFallback=new CombatSpellFx(new T.Scene(),true);
const attempted=[];
showFallback.load=id=>{attempted.push(id);return Promise.resolve(null);};
showFallback.modules.set('tidal-surge',()=>({group:new T.Group(),update(){},dispose(){}}));
assert.ok(showFallback.cue(auroraLeviathan,{x:1,z:-2},2,.84,undefined,null,false));
assert.deepEqual(attempted,[auroraLeviathan]);
assert.equal(showFallback.active[0].id,'tidal-surge','A missing Chiro texture uses the 00 water effect');
showFallback.dispose();

const arc=new T.Vector3(-3.25,.54,1.74),end=new T.Vector3(2.4,.54,-4.23);
await engine.load('starblade-cataclysm');
assert.equal(engine.play('starblade-cataclysm',arc,4.1,1.2,undefined,null,false,{target:end}),true);
let native=engine.active[0].effect;
assert.ok(native.group.localToWorld(native.sweepPath.end).distanceTo(end)<1e-5,'scaled library sweep still ends at the actual target');
engine.clear();
engine.modules.delete('fireball');
await engine.load('fireball');
const nativePath={x:2.4,y:.75,z:1.2,dx:0,dz:-1,remaining:3};
assert.equal(engine.play('fireball',nativePath,2.5,1,undefined,null,false,{track:nativePath}),true);
nativePath.z=-.75;
engine.update(.35);
native=engine.active[0].effect;
const actualTip=native.group.localToWorld(native.projectileTip(new T.Vector3()));
assert.ok(actualTip.distanceTo(new T.Vector3(nativePath.x,nativePath.y,nativePath.z))<1e-5,
  'the visible leading tip coincides with the tracked collision position');
engine.dispose();

const origin={x:3.1,z:-2.7};
const bearings=[[1,0],[-1,0],[0,1],[0,-1]];
for(const [dx,dz] of bearings){
  const angle=Math.atan2(dz,dx),radius=7.2;
  const middle={x:origin.x+dx*radius*.5,z:origin.z+dz*radius*.5};
  const ray=threatSpellGeometry({...middle,kind:'line',radius,width:.85,angle});
  assert.equal(ray.radius,.85);
  assert.ok(Math.hypot(ray.from.x-origin.x,ray.from.z-origin.z)<.0001);
  assert.ok(Math.hypot(ray.to.x-origin.x-dx*radius,ray.to.z-origin.z-dz*radius)<.0001);
}

function run(weapon,dx,dz){
  const hero={...origin,dx,dz,face:1,hp:85,maxHp:100,spellRadius:8.2,spellDamage:40,reach:3,rolling:0,ward:0,
    rollCool:1,relicAugments:{},vX:0,vZ:0};
  const center={x:hero.x+dx*4.2,z:hero.z+dz*4.2};
  const baseSpec={name:'Test field boss',frame:4,height:2.7,attacks:['burst'],phases:[.54],radius:2,reach:6,
    tint:0x828fc5,effect:'void',damage:10,hp:4e4};
  const target={...center,hp:4e4,age:4,kind:'boss',spec:baseSpec};
  const lesser={x:hero.x+dx*3.8-dz*.47,z:hero.z+dz*3.8+dx*.47,hp:4e4,age:4,kind:'imp',spec:{...baseSpec,hp:4e4}};
  if(weapon.id==='treasure-staff'||weapon.id==='dragon-fish'){
    lesser.x=hero.x+dx*1.5;
    lesser.z=hero.z+dz*1.5;
  }
  const runtime=[];
  const emit=(id,shape,where,radius,tint,element,options={})=>{
    const asset=spellAsset(id,shape,element??weapon.element??weapon.effect);
    assert.ok(real(where)&&Number.isFinite(radius)&&radius>0,weapon.id+' finite source and geometry');
    if(options.target)assert.ok(real(options.target),weapon.id+' finite target');
    const metadata=spellAssets.get(asset);
    assert.equal(metadata?.type,'scene-object',weapon.id+' uses an exported library effect');
    assert.ok(['00gamedevs','chiro-vfx'].includes(metadata.source)&&spellLoaders[asset],weapon.id+' has an approved source');
    if(shape==='line')assert.ok(metadata.methods.includes('setEndpoints')||metadata.methods.includes('setSweepPath'));
    if(shape==='projectile')assert.ok(metadata.methods.includes('setDirection'));
    runtime.push({asset,shape,where,radius,options,time:game.t});
  };
  const crate=()=>({visible:true,parent:{},position:{set(){}},rotation:{}});
  const visuals={
    libraryCast:emit,
    relicArea(arm,p,r,opt){emit(opt?.asset??relicVfx[arm.id]?.[0],'area',p,r,arm.tone,arm.element,opt);},
    relicLine(arm,p,end,r,opt){emit(opt?.asset??relicVfx[arm.id]?.[0],'line',p,r,arm.tone,arm.element,{...opt,target:end});},
    relicProjectile(arm,p,end,travelSeconds,r,opt){emit(opt?.asset??relicVfx[arm.id]?.[0],'projectile',p,r,arm.tone,arm.element,
      {...opt,target:end,travelSeconds});},
    relicPulse(arm,p,r){this.relicArea(arm,p,r);},
    relicRush(arm,h){this.relicProjectile(arm,h,center,h.rollDuration,1);},
    relicFall(arm,p,r){this.relicProjectile(arm,{...p,y:4},{...p,y:.2},.18,r);},
    relicRise(arm,p,_a,r){this.relicArea(arm,p,r);},
    relicColumn(arm,p,r){this.relicLine(arm,{...p,y:3.2},{...p,y:.2},r);},
    relicStorm(arm,p,r){this.relicArea(arm,p,r);},
    relicAura(arm,p){this.relicArea(arm,p,2);},
    relicWall(arm,p){this.relicArea(arm,p,.63,{asset:'magic-barrier'});},
    relicCompanion(arm,p){this.relicArea(arm,p,1.78,{asset:'astral-gate'});return {mesh:crate(),age:0};},
    relicShot(_summon,p,_a,to){return game.aimedWeaponShot(to,p);},
    createActor(){return {mesh:crate()};},
    motion:new Proxy({}, {get:()=>()=>{}}),
  };
  const view=new Proxy(visuals,{get:(_object,key)=>visuals[key]??(()=>{})});
  const jobs=[],damage=[];
  const game={hero,enemies:[lesser,target],view,t:0,weapon,learned:new Set(),hazards:[],relicWalls:[],state:'play',
    difficulty:{id:'vigil'},stage:{floor:1,room:1,bearing:0,zone:{color:baseSpec.tint,effect:baseSpec.effect}},
    audio:new Proxy({},{get:()=>()=>{}}),breakables:()=>[],aim:()=>[dx,dz],bound(){},isBlocked(){return false;},
    aimedWeaponShot(to,start=hero){
      const reach=Math.hypot(to.x-start.x,to.z-start.z)||.01;
      return {origin:{x:start.x,y:.75,z:start.z},dx:(to.x-start.x)/reach,dz:(to.z-start.z)/reach,reach,duration:reach/26};
    },
    moveUnit(p,x,z){p.x+=x;p.z+=z;return Math.hypot(x,z);},
    releaseEnemyForAwakening(){},
    awakeningBossSpec(){return baseSpec;},awakeningMinionSpec(){return baseSpec;},queueRelicDetour(){return false;},
    hit(foe,power,at){damage.push({foe,power,at});return true;},
    schedule(delay,callback){jobs.push({at:this.t+delay,callback});},
  };
  invokeArm(game,{}, {dx,dz,center});
  for(let i=0;i<180;i++){
    game.t=i*.033;
    const sorted=jobs.sort((a,b)=>a.at-b.at);
    while(sorted[0]?.at<=game.t)sorted.shift().callback();
    updateRelicCompanions(game,.033);
  }
  assert.ok(runtime.length,weapon.id+' must produce its library-based visual through a real cast');
  if(chiroForRelic[weapon.id]){
    const native=runtime.filter(cue=>cue.asset===chiroForRelic[weapon.id]);
    assert.equal(native.length,1,weapon.id+' casts its own Chiro effect');
    assert.ok(damage.some(hit=>Math.hypot(hit.at.x-native[0].where.x,hit.at.z-native[0].where.z)<1e-5),
      weapon.id+' renders its Chiro effect at the actual strike');
  }
  const signature={qilin:auroraLeviathan,flameblade:solarLotus,frostlute:cryoDendriteNova}[weapon.id];
  if(signature){
    assert.equal(runtime.filter(cue=>cue.asset===signature).length,1);
    assert.equal(runtime.at(-1).asset,signature);
    if(weapon.id!=='flameblade')assert.deepEqual(runtime.at(-1).where,center);
    else assert.ok(Math.abs(Math.hypot(runtime.at(-1).where.x-center.x,runtime.at(-1).where.z-center.z)-.8)<1e-5);
    assert.ok(damage.some(hit=>hit.at===runtime.at(-1).where));
  }
  if(weapon.id==='cannon'){
    const projectile=runtime.find(v=>v.shape==='projectile');
    const impact=runtime.find(v=>v.shape==='area');
    assert.equal(projectile.options.target.x,impact.where.x);
    assert.equal(projectile.options.target.z,impact.where.z);
    assert.ok(impact.time>=projectile.time+projectile.options.travelSeconds-.0001);
    assert.ok(damage.some(d=>d.at===impact.where||Math.hypot(d.at.x-impact.where.x,d.at.z-impact.where.z)<.001));
  }
}

for(const weapon of arms)for(const [dx,dz] of bearings)run(weapon,dx,dz);
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const {Scenery}=await import('../eclipse/scenery.mjs');
const cues=[],warnings=[];
const zoneView={libraryCast(...args){cues.push(args);},warning(...args){warnings.push(args);}};
const residue={x:2,z:3,shape:'line',radius:8,width:.76,angle:.5,delay:2.1,tint:0xff843c,effect:'fire',
  residue:'embers',owner:{kind:'boss'},arenaPhase:1,encounter:{phase:1}};
Scenery.prototype.lingeringThreat.call(zoneView,residue);
assert.equal(cues[0][0],'burning-ground');
assert.deepEqual(warnings[0].slice(0,7),['line',2,3,8,2.1,-.5,.76],'Residual danger keeps the true footprint');
assert.equal(warnings[0][8](),true);
residue.delay=.75;
assert.ok(Math.abs(warnings[0][9]()-1.35)<1e-9);
residue.encounter.phase=2;
assert.equal(warnings[0][8](),false,'Outdated ground effects end with the phase');
console.log(`${arms.length*bearings.length} real skill casts across four headings, plus exact tracked contact and lane endpoints, passed.`);
