import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {invokeArm,invokeLinkedArm,skillFootprint} from '../eclipse/combat.mjs';
import {MAX_RUN_AUTO_VARIANTS,RelicSkillDraw,alternateRelic,autoVariantAssets,relicVariantAssets,relicVariantCopy,relicVariantName,relicVariantPool,relicVariants,runRelicVariantPool,selectRunVariantPool,variantHit} from '../eclipse/relic-variants.mjs';
import {spellAsset,spellAssets,spellEffectName} from '../eclipse/spell-library.mjs';
import {ultimateRites} from '../eclipse/ultimate-recipes.mjs';

assert.deepEqual([...relicVariants.keys()].sort(),arms.map(weapon=>weapon.id).sort());
const geometrySignatures=new Set();
const textures=new Set();
function fixture(weapon){
  const hero={x:.31,z:-.45,spellDamage:35,spellRadius:weapon.range,hp:60,maxHp:100,
    reach:weapon.reach,resonance:{}};
  const callbacks=[],contacts=[],visuals=[];
  const enemies=[];
  for(let x=-8;x<=8;x+=.5)for(let z=-8;z<=8;z+=.5)
    enemies.push({x,z,age:1,hp:1e5,spec:{},kind:'foe'});
  const game={hero,weapon,enemies,ranks:new Map(),spellTuning:'variant',time:0,t:0,breakables:()=>[],isBlocked:()=>false,
    bound(point){point.x=Math.max(-8,Math.min(8,point.x));point.z=Math.max(-8,Math.min(8,point.z));},
    aim:()=>[1,0],schedule(delay,fire){callbacks.push({at:this.time+delay,fire});},
    hit(unit,damage,origin,knock,tint,weight,report,source){
      assert.ok(Number.isFinite(damage)&&damage>0);
      contacts.push({unit,source,time:this.time,damage});
      return true;
    },
    view:{
      relicArea(arm,point,radius,{asset}){visuals.push({id:spellAsset(asset,'area',arm.element),point,radius});},
      relicLine(arm,start,end,radius,{asset}){visuals.push({id:spellAsset(asset,'line',arm.element),start,end,radius});},
      relicProjectile(arm,start,end,flight,radius,{asset}){
        assert.ok(flight>0);
        visuals.push({id:spellAsset(asset,'projectile',arm.element),start,end,radius});
      },
    },
  };
  function play(){
    while(callbacks.length){
      callbacks.sort((a,b)=>a.at-b.at);
      const {at,fire}=callbacks.shift();
      game.time=at;
      fire();
    }
  }
  return {game,contacts,visuals,play};
}

for(const weapon of arms){
  const {game,contacts,visuals,play}=fixture(weapon);
  const heading={dx:.6,dz:-.8,center:{x:game.hero.x+2.4,z:game.hero.z-3.2}};
  const {areas}=skillFootprint(game,heading);
  const copy=relicVariantCopy(weapon);
  assert.equal(relicVariantName(weapon),spellEffectName(relicVariants.get(weapon.id).asset),weapon.id);
  assert.match(copy,/ · .* · /u,weapon.id);
  assert.ok(areas.length>=2&&areas.length<=4,weapon.id);
  geometrySignatures.add(JSON.stringify(areas.map(({scale,...geometry})=>geometry)));
  const expected=areas.flatMap(mark=>game.enemies.filter(unit=>variantHit(mark,unit)).map(unit=>[unit,mark.delay]));
  invokeArm(game,{},heading);
  play();
  assert.equal(expected.length,contacts.length,weapon.id);
  for(const [unit,time] of expected)assert.ok(contacts.some(record=>record.unit===unit&&record.time===time),weapon.id);
  assert.ok(contacts.length>0&&contacts.every(({source})=>source==='skill'),weapon.id);
  const loaded=relicVariantAssets(weapon),primary=relicVariants.get(weapon.id).asset;
  assert.ok(visuals.some(({id})=>id===primary),`${weapon.id}: never casts ${primary}`);
  assert.ok(visuals.every(({id})=>loaded.includes(id)),weapon.id);
  textures.add(primary);
  switch(relicVariants.get(weapon.id).bonus){
    case 'chill': assert.ok(contacts.some(({unit})=>unit.chill>0),weapon.id);break;
    case 'expose': assert.ok(contacts.some(({unit})=>unit.exposed>0),weapon.id);break;
    case 'stun': assert.ok(contacts.some(({unit})=>unit.stun>0),weapon.id);break;
    case 'drain': assert.ok(game.hero.hp>60&&game.hero.hp<=72+1e-7,weapon.id);break;
    case 'haste': assert.ok(game.hero.relicHaste.speed>1,weapon.id);break;
    case 'ward': assert.ok(game.hero.invulnerable>0,weapon.id);break;
  }
  game.time=0;contacts.length=0;
  const unit=game.enemies.find(unit=>unit.x===3&&unit.z===-4);
  let prepared=0;
  invokeLinkedArm(game,{dx:.6,dz:-.8,contacts:[{...unit,unit}]},.12,null,()=>prepared++);
  assert.equal(prepared,0,weapon.id);
  play();
  assert.equal(prepared,1,weapon.id);
  assert.ok(contacts.length>0&&contacts.every(({source,time})=>source==='link'&&time>=.12),weapon.id);
  game.spellTuning='original';
  assert.notDeepEqual(skillFootprint(game,heading),{areas},weapon.id);
}
assert.equal(geometrySignatures.size,73);
assert.equal(textures.size,73);

let rolls=0;
const draw=new RelicSkillDraw(()=>[.16,.76,.83][rolls++]);
const first=arms[0], second=arms[1];
const game={weapon:first,relicSkillDraw:draw,bound(){}};
const aim={dx:1,dz:0,center:{x:2,z:0}};
game.hero={x:0,z:0,reach:first.reach,spellRadius:first.range};
const preview=skillFootprint(game,aim);
assert.deepEqual(skillFootprint(game,aim),preview);
assert.equal(rolls,1,'reopening the aim preview never consumes or rerolls the upcoming skill');
assert.equal(alternateRelic(game,draw.take(first.id)),relicVariants.get(first.id));
game.weapon=second;
assert.equal(alternateRelic(game,draw.take(second.id)),null);
game.weapon=first;
assert.equal(alternateRelic(game,draw.take(first.id)),null,'both skills appear within each pair, even across weapon swaps');
assert.equal(alternateRelic(game,draw.take(first.id)),null,'the order of the next pair is randomly chosen again');
const firstPool=relicVariantPool(first.id);
const expectedNext=firstPool[1%firstPool.length];
assert.equal(alternateRelic(game,draw.take(first.id)),expectedNext,'subsequent pairs rotate through auto-added variants');
assert.equal(rolls,3);

const baseAssets=new Set([...relicVariants.values()].map(profile=>profile.asset));
const expectedAuto=[...spellAssets.values()].filter(effect=>{
  if(baseAssets.has(effect.id)||effect.type!=='scene-object'||effect.category==='screen')return false;
  if(effect.id.startsWith('spell-indicator-')||effect.methods.includes('attachWeapon'))return false;
  if(effect.category==='beam')return effect.methods.includes('setEndpoints')||effect.methods.includes('setSweepPath');
  if(effect.category==='projectile')return effect.playback==='continuous'&&effect.methods.includes('setDirection');
  return true;
}).map(effect=>effect.id).sort();
const assignedAuto=[...autoVariantAssets()].sort();
assert.deepEqual(assignedAuto,expectedAuto,'every eligible new 00GameDevs effect enters the variant rotation pool');
assert.ok(!assignedAuto.includes('impact-frame-2'),'screen effects stay out of terrain variant pools');

const testedAuto=new Set();
for(const weapon of arms){
  const loaded=relicVariantAssets(weapon);
  for(const profile of relicVariantPool(weapon.id)){
    if(!profile.auto||testedAuto.has(profile.asset))continue;
    testedAuto.add(profile.asset);
    const {game:autoGame,contacts,visuals,play}=fixture(weapon);
    const heading={dx:.6,dz:-.8,center:{x:autoGame.hero.x+2.4,z:autoGame.hero.z-3.2}};
    invokeArm(autoGame,{},heading,profile);
    play();
    assert.ok(contacts.length>0,`auto variant ${profile.asset} on ${weapon.id} deals hits`);
    assert.ok(visuals.some(({id})=>id===profile.asset),`auto variant ${profile.asset} casts itself on ${weapon.id}`);
    assert.ok(loaded.includes(profile.asset),`${weapon.id} preloads auto variant ${profile.asset}`);
    assert.equal(relicVariantName(weapon,profile),spellEffectName(profile.asset));
  }
}
assert.deepEqual([...testedAuto].sort(),expectedAuto);

for(const [id,rite] of Object.entries(ultimateRites)){
  assert.equal(rite.name,spellEffectName(rite.asset),`ultimate ${id} matches 00GameDevs name`);
}

// Per-run variant cap: keep 1 signature + up to 2 deterministic auto-added variants per run seed.
{
  const primary=relicVariants.get('reaper');
  const fakeExtras=Array.from({length:10},(_,i)=>({...primary,asset:`fake-extra-${i}`,auto:true}));
  const bigPool=[primary,...fakeExtras];
  const runA=selectRunVariantPool(bigPool,'reaper',0xdeadbeef,MAX_RUN_AUTO_VARIANTS);
  const runARepeat=selectRunVariantPool(bigPool,'reaper',0xdeadbeef,MAX_RUN_AUTO_VARIANTS);
  assert.equal(runA.length,1+MAX_RUN_AUTO_VARIANTS,'per-run variant pool must cap at 1 signature + 2 auto');
  assert.equal(runA[0],primary,'signature variant is always pinned at index 0');
  assert.notEqual(runA[1].asset,runA[2].asset,'picked auto variants must be distinct');
  assert.deepEqual(runA.map(v=>v.asset),runARepeat.map(v=>v.asset),'same seed produces identical pool');

  const seenAssets=new Set();
  for(let seed=1;seed<=40;seed++){
    const sample=selectRunVariantPool(bigPool,'reaper',seed*7919,MAX_RUN_AUTO_VARIANTS);
    assert.equal(sample.length,3);
    assert.equal(sample[0],primary);
    seenAssets.add(sample[1].asset);
    seenAssets.add(sample[2].asset);
  }
  assert.ok(seenAssets.size>=6,`different run seeds rotate across auto variants (saw ${seenAssets.size})`);

  const seededDraw=new RelicSkillDraw(()=>0.1,{seed:0x12345678});
  for(const weapon of arms){
    const pool=seededDraw.poolFor(weapon.id);
    assert.ok(pool.length>=1&&pool.length<=1+MAX_RUN_AUTO_VARIANTS,`${weapon.id} seeded pool respects cap`);
    assert.equal(pool[0],relicVariants.get(weapon.id),`${weapon.id} keeps signature variant`);
    assert.deepEqual(pool,runRelicVariantPool(weapon.id,0x12345678));
    const loaded=relicVariantAssets(weapon,pool);
    const fullLoaded=relicVariantAssets(weapon);
    assert.ok(loaded.every(id=>fullLoaded.includes(id)));
  }
}

console.log(`73 alternate casts and linked casts, ${textures.size} distinct primary assets, ${testedAuto.size} auto-integrated new effects, ${Object.keys(ultimateRites).length} unified ultimates, and per-run variant cap passed.`);
