import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {invokeArm,invokeLinkedArm,skillFootprint} from '../eclipse/combat.mjs';
import {RelicSkillDraw,alternateRelic,relicVariantAssets,relicVariantCopy,relicVariants,variantHit} from '../eclipse/relic-variants.mjs';
import {spellAsset} from '../eclipse/spell-library.mjs';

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
assert.equal(alternateRelic(game,draw.take(first.id)),relicVariants.get(first.id));
assert.equal(rolls,3);
console.log(`73 alternate casts and linked casts, ${textures.size} distinct primary library assets, and matching aim / hit areas`);
