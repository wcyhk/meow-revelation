import assert from 'node:assert/strict';
import {arms} from '../eclipse/armory.mjs';
import {gestures,heroAction,heroPose} from '../eclipse/combat-motion.mjs';
import {awakeningShapes} from '../eclipse/relic-awakening-fx.mjs';
import {relicPerformances} from '../eclipse/relic-performances.mjs';
import {relicGestureFx,trajectories} from '../eclipse/relic-performance-fx.mjs';
import {playRelicVoice} from '../eclipse/relic-voices.mjs';
import {relicSkillSculpt} from '../eclipse/relic-skill-sculpts.mjs';

assert.equal(arms.length,73);
assert.deepEqual(Object.keys(relicPerformances).sort(),arms.map(arm=>arm.id).sort());
const fingerprints={sculpt:new Set(),pose:new Set(),opening:new Set(),contact:new Set(),castSound:new Set(),hitSound:new Set()};
function distinct(key,value,id){
  const mark=JSON.stringify(value);
  assert(!fingerprints[key].has(mark),id+' shares '+key);
  fingerprints[key].add(mark);
}

for(const {id,tone} of arms){
  const sculpt=relicSkillSculpt(id);
  assert.equal(sculpt?.name,'relic-skill:'+id,id+' has its own battle geometry');
  assert.equal(relicSkillSculpt(id),sculpt,id+' reuses the same GPU geometry');
  assert.ok(sculpt.attributes.position.count<=2200,id+' stays within one low-poly silhouette');
  const vertices=sculpt.attributes.position.array;
  distinct('sculpt',Array.from(vertices),id);
  const profile=relicPerformances[id];
  assert(gestures[profile.prepare]&&gestures[profile.release],id);
  const hero={face:1,dx:0,dz:1,attackAge:0};
  heroAction(hero,'cast',null,null,profile);
  const release=hero.motion.timing.hits[0].at;
  const poses=[release*.63,release,profile.recovery*.72].map(age=>{
    hero.attackAge=age;
    const {grip}=heroPose(hero);
    assert.equal(grip.dz,1,id);
    return [grip.reach,grip.raise,grip.sweep,grip.pitch,grip.roll];
  });
  distinct('pose',poses,id);
  hero.attackAge=profile.recovery;
  assert.equal(heroPose(hero),null);

  for(const phase of ['opening','contact']){
    const [style,...shapes]=profile[phase];
    assert(trajectories[style]&&shapes.length===2&&shapes.every(shape=>awakeningShapes.has(shape)),id+' '+phase);
    let available=2;
    const effects=[];
    const view={
      motion:{accent:()=>available-->0},
      effectMaterial:()=>undefined,
      addEffect(geometry,position,tint,life,look){
        assert(geometry&&Number.isFinite(position.x+position.y+position.z+life));
        const effect={geometry,position,look};
        effects.push(effect);
        return effect;
      },
    };
    relicGestureFx(view,profile[phase],{x:0,z:0,y:.5},tone,Math.PI/2,phase==='contact');
    assert.equal(effects.length,2,id+' '+phase);
    relicGestureFx(view,profile[phase],{x:0,z:0,y:.5},tone,0,phase==='contact');
    assert.equal(effects.length,2,'no additional meshes once accent budget is exhausted');
    distinct(phase,profile[phase],id);
  }

  for(const [key,phase] of [['castSound','open'],['hitSound','hit']]){
    const notes=[];
    const audio={context:{currentTime:2},note:(...args)=>notes.push(args),rasp:(...args)=>notes.push(args)};
    playRelicVoice(audio,id,phase);
    assert(notes.length>=2&&notes.length<=4,id+' '+phase);
    distinct(key,notes,id);
    audio.muted=true;
    const count=notes.length;
    playRelicVoice(audio,id,phase);
    assert.equal(notes.length,count,'respects mute');
  }
}
console.log('73 distinct weapon poses, opening and impact silhouettes, cast and hit voices, and per-frame VFX budget verified.');
