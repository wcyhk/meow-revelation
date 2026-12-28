import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {catalogue} from '../eclipse/locale-catalogue.mjs';
import {castRelic,updateRelicCompanions} from '../eclipse/relic-cast.mjs';
import {relicVfx} from '../eclipse/relic-vfx.mjs';
import {spellAsset,spellAssets,spellEffectName} from '../eclipse/spell-library.mjs';

const layout={x:3,z:0};
const unit=(x,z,kind='imp',hp=900)=>({x,z,kind,hp,age:1,spec:{hp},kx:0,kz:0});

function fixture(id){
  const hero={x:0,z:0,hp:45,maxHp:100,rolling:0,rollX:1,rollZ:0,rollCool:.87};
  const boss=unit(3,0,'boss',3200),lesser=unit(2.3,.59);
  const enemies=[lesser,boss],hits=[],visuals=[],props=[],tasks=[];
  const schedule=(delay,fire)=>tasks.push({time:game.t+delay,fire});
  const view={
    libraryCast(asset,shape,where,radius,_tint,element){
      const id=spellAsset(asset,shape,element);
      assert.ok(spellAssets.has(id));
      assert.ok([where.x,where.y??0,where.z,radius].every(Number.isFinite));
      visuals.push(id);
    },
    relicCompanion(){return {age:0,mesh:{parent:true,position:{set(){}},rotation:{}}};},
    relicLunge(summon){summon.drift={};},
    relicShot(_summon,start,_angle,target){
      const reach=Math.hypot(target.x-start.x,target.z-start.z);
      return {origin:{...start},dx:(target.x-start.x)/reach,dz:(target.z-start.z)/reach,reach,duration:.16};
    },
    wave(){},shock(){},bolt(){},elementBurst(){},
  };
  const game={hero,enemies,view,t:0,hazards:[],weapon:arms.find(arm=>arm.id===id),ranks:new Map(),
    breakables:()=>props,schedule,bound(){},isBlocked(){return false;},audio:{ghostRifle(){}},
    moveUnit(p,dx,dz){p.x+=dx;p.z+=dz;return Math.hypot(dx,dz);},
    hit(target,amount,origin,force){
      if(target.hp<=0)return false;
      target.hp-=amount;
      hits.push({target,amount,origin:{...origin},force});
      return true;
    },
  };
  function stepTo(end){
    while(game.t<end){
      game.t+=.02;
      for(let i=tasks.length-1;i>=0;i--){
        if(tasks[i].time<=game.t)tasks.splice(i,1)[0].fire();
      }
      updateRelicCompanions(game,.02);
    }
  }
  return {game,hero,boss,lesser,hits,props,visuals,stepTo,cast:()=>castRelic(game,{x:0,z:0},1,0,layout,80,6.2)};
}

const reflection=fixture('lotus-beads');
reflection.game.hazards=[.6,.8,1,1.2,4].map(z=>({x:3,z,kind:'projectile'}));
const [,,,fourth,distant]=reflection.game.hazards;
reflection.cast();reflection.stepTo(1.38);
assert.deepEqual(reflection.game.hazards,[fourth,distant],'the prism catches at most three shots within its field');
assert.ok(reflection.hits.some(({target})=>target===reflection.boss),'the prism returns damage to the boss');
const emptyPrism=fixture('lotus-beads');
emptyPrism.cast();emptyPrism.stepTo(1.38);
assert.ok(emptyPrism.hits.length>0,'prism retains a fallback when no shots can be reflected');
assert.equal(reflection.visuals[0],'prism-guard','prism refraction opens with a compatible library shield');

const terrain=fixture('earth-beads');
terrain.props.push(...[.78,-.92,1.50,1.63,3.8].map(z=>unit(3,z,'breakable')));
const originalPropHealth=terrain.props.map(prop=>prop.hp);
terrain.cast();terrain.stepTo(.34);
assert.ok(terrain.props.every((prop,i)=>prop.hp===originalPropHealth[i]),'borrowing the obstacle shadows preserves the props');
terrain.stepTo(1.24);
assert.equal(terrain.hits.filter(hit=>hit.target===terrain.boss).length,3,'at most three nearby obstacles feed the meteors');
assert.equal(terrain.visuals[0],'magma-fissure','borrowed stones use a library terrain effect');
const emptyGround=fixture('earth-beads');
emptyGround.cast();emptyGround.stepTo(1.24);
assert.equal(emptyGround.hits.filter(hit=>hit.target===emptyGround.boss).length,1);

const reel=fixture('vritra-spear');
reel.boss.x=4;
Object.assign(reel.hero,{x:1.5,rolling:.25});
reel.cast();reel.stepTo(.14);
assert.equal(reel.hero.rollCool,0,'a roll inside the reel refreshes dodge');
assert.equal(reel.visuals[0],'arcane-matrix','the placed reel uses a fixed library glyph');
assert.ok(reel.hits.some(({target})=>target===reel.boss),'roll direction reaches the boss');
const firstPower=reel.hits.reduce((total,hit)=>total+hit.amount,0);
reel.stepTo(1.9);
assert.equal(reel.hits.reduce((total,hit)=>total+hit.amount,0),firstPower,'a spent reel never fires a second time');
const passiveReel=fixture('vritra-spear');
passiveReel.cast();passiveReel.stepTo(1.9);
assert.ok(passiveReel.hits.length>0&&passiveReel.hero.rollCool>.8,'untriggered reel has a weaker attack and no dodge refund');

const gateStaff=fixture('emperor-rod'),returned=[];
gateStaff.game.view.relicLine=(weapon,from,to,radius,options)=>returned.push({shape:'line',from,to,options});
gateStaff.game.view.relicArea=(weapon,point,radius,options)=>returned.push({shape:'area',point,radius,options});
const gateTarget=unit(.28,.57);
gateStaff.game.enemies.push(gateTarget);
gateStaff.cast();gateStaff.stepTo(.50);
assert.ok(gateStaff.hero.x>4,'the first stage still teleports the caster');
assert.equal(gateStaff.visuals.filter(id=>id==='astral-gate').length,2,'both entrances are cued before the follow-up');
assert.equal(returned.length,0,'the returning strike waits for the second stage');
gateStaff.stepTo(.60);
assert.deepEqual(returned.map(cue=>cue.shape),['line','area']);
const eruption=returned[1];
assert.equal(eruption.options.asset,'dark-pillar-burst','the second stage explicitly selects the authored pillar');
assert.equal(eruption.options.primary,true,'the pillar can displace a gate even when both mobile slots are full');
assert.equal(eruption.options.seek,1.15,'the authored column ignites on the gameplay impact');
assert.deepEqual(eruption.point,{x:0,z:0});
assert.equal(eruption.radius,1.53);
assert.ok(gateStaff.hits.some(({target,origin})=>target===gateTarget&&origin.x===0),'pillar still damages at the first gate');

const familiars=new Set();
for(const id of ['oni-bow','turtle-bow','zhurong-axe','snake','western-rifle']){
  const {game,hero,boss,lesser,hits,props,visuals,stepTo,cast}=fixture(id);
  const barricade=unit(3.31,.1,'breakable');
  if(id==='turtle-bow')props.push(barricade);
  cast();stepTo(1.55);
  assert.ok(hits.filter(hit=>hit.target===boss).length>=2,id+' attacks the highest threat repeatedly');
  const signature=visuals[0];
  assert.ok(spellAssets.has(signature),id+' uses a library summon effect');
  familiars.add(signature);
  if(id==='oni-bow')assert.ok(hero.hp>45,'crossing shots heal');
  if(id==='turtle-bow')assert.ok(lesser.stun>.4&&barricade.hp<900,'the charge hits obstacles and stuns lesser foes');
  if(id==='zhurong-axe')assert.ok(hits.some(hit=>hit.target===lesser&&hit.force===1.18),'fire marks detonate around their target');
  if(id==='snake')assert.ok(lesser.chill>1.5,'three bites spread blight and slowing');
  if(id==='western-rifle')assert.ok(hits.some(hit=>hit.target===boss&&hit.force>1.3),'the follow-up round delivers a heavy hit');
  boss.hp=0;
  const prior=hits.length;
  stepTo(2.45);
  assert.ok(hits.slice(prior).some(hit=>hit.target===lesser),id+' retargets when the boss is gone');
  stepTo(4.20);
  assert.equal(game.relicCompanions.length,0,id+' expires');
}
assert.equal(familiars.size,5,'each familiar retains a distinct first cue');
const tether=fixture('nether-bow'),links=[];
tether.game.view.relicLine=(_weapon,from,to,width)=>links.push({from,to,width});
tether.cast();tether.stepTo(.10);
assert.equal(links.length,1,'the first lightning-tether pulse draws one wire');
assert.deepEqual(links[0],{from:{x:0,y:.94,z:0},to:{x:3,y:.92,z:0},width:.54});
Object.assign(tether.boss,{x:3.1,z:.51});
tether.stepTo(.95);
assert.equal(links.length,5,'five live contact pulses draw five wires');
assert.deepEqual(links.at(-1).to,{x:3.1,y:.92,z:.51});
assert.equal(tether.hits.filter(hit=>hit.target===tether.boss).length,5);
const bats=fixture('bat-cane');
bats.game.view.relicArea=(weapon,where,radius,{asset})=>bats.game.view.libraryCast(asset,'area',where,radius,weapon.tone,weapon.element);
bats.cast();bats.stepTo(.85);
assert.equal(bats.visuals.filter(id=>id==='shadow-glaive').length,3,'each flock has a catalogue projectile');
assert.equal(bats.visuals.filter(id=>id==='energy-vortex').length,1,'the 00GameDevs vortex impact finishes the flock');
assert.ok(bats.hits.some(({target})=>target===bats.boss),'the flock keeps dealing damage');

const tripwire=fixture('han-spear'),liveWires=[];
tripwire.game.view.warning=(shape,_x,_z,_length,duration,_bearing,_width,_ink,active)=>liveWires.push({shape,duration,active});
tripwire.game.view.relicArea=(weapon,where,radius,{asset})=>tripwire.game.view.libraryCast(asset,'area',where,radius,weapon.tone,weapon.element);
tripwire.cast();
assert.equal(liveWires.length,3,'all tripwires are visible independently of the mobile spell-effect cap');
assert.ok(liveWires.every(wire=>wire.shape==='line'&&wire.duration===4&&wire.active()));
tripwire.stepTo(.42);
assert.equal(liveWires.filter(wire=>!wire.active()).length,1,'triggered wire deactivates after making contact');
assert.equal(tripwire.visuals.filter(id=>id==='thorn-crown').length,1,'tripped wire draws one library impact');

for(const wall of [{weapon:'xuanming',markers:1,parts:5,asset:'ice-shield-study'},
  {weapon:'ice-talisman',markers:2,parts:8,asset:'magic-barrier'}]){
  const run=fixture(wall.weapon),markers=[];
  run.game.relicWalls=[];
  run.game.view.warning=(shape,x,z,length,duration,bearing,width)=>markers.push({shape,x,z,length,duration,bearing,width});
  run.game.view.relicArea=(weapon,where,radius,{asset})=>run.game.view.libraryCast(asset,'area',where,radius,weapon.tone,weapon.element);
  run.cast();
  assert.equal(run.game.relicWalls.length,wall.parts);
  assert.equal(run.visuals.filter(id=>id===wall.asset).length,1,'one shield render no matter how many collision segments');
  assert.equal(markers.length,wall.markers,'all shield lanes retain independent friendly outlines');
  for(const m of markers)assert.ok(m.shape==='line'&&m.length>2*m.width&&m.duration>0);
}

for(const arm of arms){
  const assetId=relicVfx[arm.id]?.[0];
  assert.equal(arm.skill,spellEffectName(assetId),arm.id+' skill name matches 00GameDevs library');
  const meta=spellAssets.get(assetId);
  assert.ok(meta?.name?.zh&&meta?.name?.en,arm.id+' library effect has zh and en names');
}
for(const {game} of [reflection,terrain,reel,...['oni-bow','turtle-bow','zhurong-axe','snake','western-rifle'].map(fixture)]){
  assert.equal(catalogue[game.weapon.detail].filter(Boolean).length,3,game.weapon.id+' translated detail');
}
console.log('Relic phantasms: reflect and fallback, terrain scaling, roll trigger, five familiars, distinct library cues and unified library names passed.');
