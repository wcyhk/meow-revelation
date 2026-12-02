import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {arms} from '../eclipse/armory.mjs';
import {buildWeapon,disposeWeapon} from '../eclipse/weapon-forge.mjs';
import {relicGrip} from '../eclipse/relic-models.mjs';
import {nativeRelicEffects,nativeWeaponLoader,playRelicBladeTrail} from '../eclipse/native-weapon-effects.mjs';
import {castMiracle} from '../eclipse/relic-miracles.mjs';
import createWeaponSmear from '../eclipse/vendor/00gamedevs/weapon-smear.mjs';

const position=new T.Vector3();
const near=(actual,expected,message,tolerance=1e-6)=>assert(actual.distanceTo(expected)<tolerance,message);
const weapons=new Map(arms.map(weapon=>[weapon.id,weapon]));
assert.deepEqual(nativeRelicEffects('sky-halberd'),['flame-magic-bolt']);
assert.deepEqual(nativeRelicEffects('glacier-sword'),['ice-lance-study']);
assert.deepEqual(nativeRelicEffects('seven-blade'),['weapon-smear']);
assert.deepEqual(nativeRelicEffects('han-spear'),['spatial-smear']);
assert.deepEqual(nativeRelicEffects('cannon'),[]);

const duration=.22, from=new T.Vector3(-3,4.1,2), land=new T.Vector3(-3,.50,2);
const {default:createFlame}=await nativeWeaponLoader('flame-magic-bolt');
const flame=createFlame({size:.32,detail:.45});
const flameTip=flame.group.getObjectByName('L01_IncandescentCore').parent;
flame.setFlight(from,land,duration);
near(flameTip.getWorldPosition(position),from,'the fire nail starts vertically over its mark');
flame.update(duration/2);
near(flameTip.getWorldPosition(position),from.clone().lerp(land,.5),'the flame nail follows the authored vertical flight');
flame.update(duration/2);
near(flameTip.getWorldPosition(position),land,'the visual reaches the collision point on the game impact frame');
flame.update(.61);
assert(flame.finished);
flame.reset();
assert(!flame.finished,'the same native flame can prewarm and replay');
flame.dispose();

const iceFlight=.31, iceFrom=new T.Vector3(-3,.82,2), iceTo=new T.Vector3(-7,.82,-2);
const {default:createIce}=await nativeWeaponLoader('ice-lance-study');
const ice=createIce({size:.5,detail:.45});
const iceTip=ice.group.getObjectByName('矛尖亮芒').children.find(mesh=>mesh.geometry.type==='OctahedronGeometry');
ice.setFlight(iceFrom,iceTo,iceFlight);
near(iceTip.getWorldPosition(position),iceFrom,'ice lance starts at the hero even on a diagonal',.08);
ice.update(iceFlight/2);
near(iceTip.getWorldPosition(position),iceFrom.clone().lerp(iceTo,.5),'ice lance runs along the true stair axis',.08);
ice.update(iceFlight/2);
near(iceTip.getWorldPosition(position),iceTo,'ice lance reaches the far step on its shatter frame',.08);
ice.update(.64);
assert(ice.finished);
ice.dispose();

const {default:createSpatialSmear}=await nativeWeaponLoader('spatial-smear');
for(const [id,asset,create] of [
  ['seven-blade','weapon-smear',createWeaponSmear],
  ['han-spear','spatial-smear',createSpatialSmear],
]){
  const weapon=weapons.get(id);
  const palette=Object.fromEntries(['trim','body','core','edge','dark'].map(name=>[name,new T.MeshStandardMaterial()]));
  const model=buildWeapon(weapon,palette);
  new T.Group().add(model);
  model.position.set(3,.9,-2);
  model.scale.setScalar(.82);
  const equipped={id,model,anchor:new T.Vector3(...relicGrip(weapon).anchor)};
  const game={weapon,hero:{x:3,z:-2},heroVisual:{weapon:equipped},view:{
    libraryCast(effect,shape,point,radius,tint,element,options){
      assert.equal(effect,asset);
      assert.equal(shape,'attached');
      assert.equal(options.socket,model);
      assert.equal(options.bladeBase,equipped.anchor,'the actual equipped hilt is used');
      assert(new T.Box3().setFromObject(model).containsPoint(model.localToWorld(new T.Vector3(...options.bladeTip))),
        'the trail ends within the real weapon mesh bounds');
      const trail=create();
      trail.attachWeapon(model,{base:options.bladeBase,tip:options.bladeTip});
      trail.update(.016);
      model.rotation.set(.12,.38,-.57);
      trail.update(.016);
      const printed=trail.group.children.find(mesh=>mesh.material.visible);
      assert(printed.geometry.drawRange.count>0,'the authored ribbon samples the animated weapon');
      if(effect==='spatial-smear')
        assert(trail.group.children.some(mesh=>mesh.material.transmission>0&&!mesh.material.visible),'the full frame pass is disabled');
      model.removeFromParent();
      assert(!options.active(),'the binding expires when the model is unequipped');
      trail.dispose();
      return true;
    },
  }};
  assert(playRelicBladeTrail(game,.5));
  assert(!playRelicBladeTrail(game,.5));
  disposeWeapon(model);
}

function traceMiracle(id){
  const cues=[], damage=[], tasks=[];
  let time=0;
  const game={
    hero:{x:0,z:0},weapon:weapons.get(id),enemies:[],relicWalls:[],bound(){},breakables:()=>[],
    view:{libraryCast(id,shape,from,radius,tint,element,options){cues.push({id,shape,from,t:time,options});}},
  };
  castMiracle(game,{
    origin:game.hero,center:{x:3,z:4},bearing:Math.PI/2,range:6,strike(){},
    burst(point){damage.push({point,t:time});},
    schedule(delay,fire){tasks.push({time:time+delay,fire});},
  });
  while(tasks.length){
    tasks.sort((a,b)=>a.time-b.time);
    const task=tasks.shift();
    time=task.time;
    task.fire();
  }
  return {cues:cues.filter(cue=>cue.shape==='authored-flight'),damage};
}
const fireNails=traceMiracle('sky-halberd');
assert.equal(fireNails.cues.length,4);
for(const cue of fireNails.cues){
  assert.equal(cue.id,'flame-magic-bolt');
  const {target,travelSeconds}=cue.options;
  assert.equal(target.x,cue.from.x);
  assert.equal(target.z,cue.from.z);
  assert(fireNails.damage.some(hit=>Math.abs(hit.t-cue.t-travelSeconds)<1e-6&&hit.point.x===target.x&&hit.point.z===target.z),
    'every fire nail impacts its own gameplay position and time');
}
const iceStair=traceMiracle('glacier-sword');
assert.deepEqual(iceStair.cues.map(cue=>cue.id),['ice-lance-study']);
const tip=iceStair.cues[0], firstHit=iceStair.damage[0];
assert(Math.abs(firstHit.t-tip.t-tip.options.travelSeconds)<1e-6);
assert.equal(tip.options.target.x,firstHit.point.x);
assert.equal(tip.options.target.z,firstHit.point.z);
console.log('00GameDevs native fire and ice align with the real endpoints and damage times. Both blade trails bind to their actual weapon and expire on unequip.');
