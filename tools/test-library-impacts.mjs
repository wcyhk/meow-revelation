import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {arms} from '../eclipse/armory.mjs';
import {BattleImpactFrame} from '../eclipse/combat-library-effects.mjs';
import {CombatSpellFx,bossSpellTint} from '../eclipse/combat-spell-fx.mjs';
import {spellAsset,spellLoaders} from '../eclipse/spell-library.mjs';

globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const {Scenery}=await import('../eclipse/scenery.mjs');
const expected=[
  ['cannon','impact-frame'],
  ['hundun','interactive-ground-fog'],
  ['nether-sword','anime-flame-shield'],
  ['blood-axe','smoke-column'],
];

for(const [weaponId,id] of expected){
  const weapon=arms.find(arm=>arm.id===weaponId);
  assert.ok(weapon,weaponId);
  assert.equal(typeof spellLoaders[id],'function',id+' has a library loader');
  const drawn=[];
  const view=Object.create(Scenery.prototype);
  view.feedback={subdued:false};
  view.combatSpellFx={cue(...args){drawn.push(args);return true;}};
  const point={x:-2.35,y:.61,z:1.17};
  const aim={dx:-.8,dz:.6};
  const cue={weapon,aim};
  view.relicImpactVfx(cue,point);
  view.relicImpactVfx(cue,{x:4,z:-3});
  assert.equal(drawn.length,1,id+' plays once per skill on confirmed contact');
  assert.deepEqual(drawn[0].slice(0,2),[id,point],id+' keeps its original asset and confirmed position');
  assert.equal(drawn[0][7].angle,Math.atan2(aim.dz,aim.dx),id+' uses real aim');
  if(id!=='impact-frame')assert.equal(drawn[0][7].primary,true,id+' is visible in the mobile draw budget');
}

assert.equal(spellAsset('soul-siphon','line','blood'),'soul-siphon','The blood axe keeps its directional claw visual');
const view=Object.create(Scenery.prototype);
view.feedback={subdued:false};
const drawn=[];
view.combatSpellFx={cue(...args){drawn.push(args);return true;}};
const boss={x:4,z:-2,spec:{height:5,tint:0xace7ff,effect:'frost'}};
view.bossFinishImpact(boss,{x:1,z:2});
assert.deepEqual(drawn[0].slice(0,2),['impact-frame',{x:4,y:2.2,z:-2}]);
assert.equal(drawn[0][7].angle,Math.atan2(-4,3));
assert.equal(drawn[0][7].bossFinish,true);

const impact=new BattleImpactFrame();
const effect={active:false,reset(){this.active=false;}};
impact.prepare(()=>effect);
const cannonPoint={x:0,y:.7,z:0},bossPoint={x:2,y:2,z:-3};
assert.equal(impact.cue(cannonPoint,0,false),true);
assert.equal(impact.cue(bossPoint,0,false,true),true,'A lethal boss hit replaces a pending cannon frame');
assert.equal(impact.cue(cannonPoint,0,false,true),false,'Simultaneous boss kills use one frame');
assert.deepEqual(impact.contact.toArray(),[2,2,-3]);
impact.reset();
effect.active=true;
assert.equal(impact.cue(bossPoint,0,false,true),true,'A lethal boss hit replaces an active cannon frame');
assert.equal(effect.active,false);

const spellFx=new CombatSpellFx(null,false,null,null);
const clock=[];
spellFx.impact.update=dt=>clock.push(dt);
spellFx.update(0,.04);
spellFx.impact.bossFinish=true;
spellFx.update(0,.04);
assert.deepEqual(clock,[.04],'The lethal frame runs in real time while combat is held');
assert.equal(spellFx.elapsed,0,'Other weapon effects still use the combat clock');

function recycleFixture(id){
  const fx=new CombatSpellFx(new T.Scene(),true,{},{});
  fx.loadWithFallback=()=>{};
  fx.prime=()=>{};
  const instances=[];
  fx.modules.set(id,({size})=>{
    const effect={size,group:new T.Group(),reset(){},update(){},dispose(){}};
    instances.push(effect);
    return effect;
  });
  const cast=(radius,options)=>{
    assert.ok(fx.play(id,{x:1,z:3},radius,.25,0xffa76f,null,false,options));
    assert.deepEqual(fx.active[0].effect.group.position.toArray(),[1,.055,3]);
    fx.update(5);
  };
  return {fx,cast,instances};
}

const fireball=recycleFixture('fireball');
fireball.fx.prepare('flameblade',{element:'fire'});
const projectile={target:{x:3,z:3},travelSeconds:.4};
fireball.cast(2.1,projectile);
fireball.cast(2.1,projectile);
assert.equal(fireball.instances.length,1,'The primed projectile variant is reused on its next cast');
fireball.fx.dispose();

const bossFx=recycleFixture('dark-pillar-burst');
bossFx.cast(7,{boss:true});
bossFx.cast(8,{boss:true});
bossFx.cast(2.6,{boss:true});
assert.deepEqual(bossFx.instances.map(effect=>effect.size),[2.1,1],
  'Boss casts reuse the same render size while a different size keeps its own effect');
bossFx.fx.dispose();

const starblade='starblade-cataclysm';
const burst=new CombatSpellFx(new T.Scene(),true,null,null);
let creations=0,warmedGroup;
burst.modules.set(starblade,()=>({
  group:new T.Group(),
  setOptions(options){this.options=options;},
  setSweepPath(start,end){this.path=[start.toArray(),end.toArray()];},
  update(){},
  reset(){},
  dispose(){},
  instance:++creations,
}));
await burst.warmBossEffects([starblade],false,root=>{warmedGroup=root;return true;},()=>true);
assert.ok(burst.play(starblade,{x:1,y:.42,z:2},4.55,1.05,0xff7959,null,true,
  {boss:true,target:{x:4,y:.42,z:6}}));
const slash=burst.active[0].effect;
assert.equal(slash.group,warmedGroup,'The incoming cleave draws its preloaded meshes');
assert.equal(creations,1);
assert.equal(slash.options.density,.16);
assert.equal(slash.options.size,burst.effectSize(4.55));
assert.equal(slash.options.color,`#${bossSpellTint(0xff7959).toString(16).padStart(6,'0')}`);
assert.deepEqual(slash.path,[[0,0,0],[3,0,4]]);
burst.dispose();

const crowded=new CombatSpellFx(new T.Scene(),true,null,null);
const crowdedIds=['darkchain-detonation','pulse-beam','prism-parry','arc-ray','ice-shatter','shockwave',
  'soul-siphon','golden-chain-rain','energy-burst','smoke-puff','starblade-cataclysm'];
let disposedUnrelated=0;
crowded.warmedBossEffects.set('unrelated',{dispose(){disposedUnrelated++;}});
for(const id of crowdedIds)crowded.modules.set(id,()=>({
  group:new T.Group(),update(){},dispose(){},
}));
const rehearsalLayers={
  'darkchain-detonation':['darkchain-black-aura','darkchain-field-lightning','darkchain-orb-body'],
  'golden-chain-rain':['golden-chain-halo','golden-chain-ground-cracks','golden-chain-dissolve-motes'],
  'prism-parry':['utility-body','utility-detail-particles'],
};
for(const id of Object.keys(rehearsalLayers))crowded.modules.set(id,(await spellLoaders[id]()).default);
const rehearsed=new Set();
await crowded.warmBossEffects(crowdedIds,false,group=>{
  if(!rehearsalLayers[group.name])return true;
  const shown=new Set();
  group.traverseVisible(node=>shown.add(node.name));
  for(const layer of rehearsalLayers[group.name])assert.ok(shown.has(layer),layer+' is warmed before play');
  rehearsed.add(group.name);
  return true;
},()=>true);
assert.deepEqual(rehearsed,new Set(Object.keys(rehearsalLayers)));
assert.deepEqual([...crowded.warmedBossEffects.keys()],crowdedIds);
assert.equal(disposedUnrelated,1);
await crowded.warmBossEffects(['darkchain-detonation'],false,()=>true,()=>true);
assert.equal(crowded.warmedBossEffects.size,8);
assert.ok(crowded.warmedBossEffects.has('darkchain-detonation'));
crowded.dispose();

const whirlwind='lightning-fire-tornado';
const halberd=arms.find(arm=>arm.id==='nether-halberd');
const ripple=new CombatSpellFx(new T.Scene(),true,{},{});
ripple.loadWithFallback=()=>{};
ripple.prime=()=>{};
let tornadoes=0,disposals=0;
ripple.modules.set(whirlwind,()=>({
  group:new T.Group(),lifecycle:{start:.9},instance:++tornadoes,
  seek(elapsed){this.elapsed=elapsed;},
  reset(){this.elapsed=0;},
  setOptions(options){this.options=options;},
  update(){},
  dispose(){disposals++;},
}));
ripple.prepare(halberd.id,halberd);
await ripple.warmRelicAlternates(halberd,false,group=>{
  assert.equal(group.children.length,3,'All ripple beats are warmed in one drawing pass');
  return true;
},()=>true);
for(const radius of [1.5125,2.8375,4.1625]){
  assert.ok(ripple.play(whirlwind,{x:3,z:2},radius,.76,halberd.tone,null,false,{primary:true}));
  assert.equal(ripple.active.at(-1).effect.options.size,ripple.effectSize(radius));
  assert.equal(ripple.active.at(-1).remaining,.76);
}
assert.equal(ripple.active.length,2,'Keep the existing mobile combat budget');
assert.equal(tornadoes,3,'No live construction during the overlapping ripple');
ripple.update(1);
ripple.prepare('flameblade',arms.find(arm=>arm.id==='flameblade'));
assert.equal(disposals,3,'Switching relics releases the alternate effect pool');
ripple.dispose();

const tribunal=new CombatSpellFx(new T.Scene(),true,null,null);
const tribunalIds=[starblade,'soul-siphon','magma-fissure','wind-vortex'];
let tribunalCreates=0,tribunalDisposes=0;
for(const id of tribunalIds)tribunal.modules.set(id,()=>({
  group:new T.Group(),settings:{color:'#d55a42'},
  instance:++tribunalCreates,
  setOptions(options){this.settings=options;},
  update(){},
  reset(){},
  dispose(){tribunalDisposes++;},
}));
await tribunal.warmBossEffects(tribunalIds,false,()=>true,()=>true);
await tribunal.warmBossOverlaps(false,()=>true,()=>true);
assert.equal(tribunalCreates,13);
tribunal.clear(95);
for(const id of [starblade,'soul-siphon']){
  for(const [index,radius] of [4.01,4.71,3.85,4.50,4.31,4.12].entries()){
    assert.ok(tribunal.play(id,{x:1,z:2},radius,1.15,0xff7959,null,false,{boss:index%2===0,primary:true}));
    assert.equal(tribunal.active.at(-1).effect.settings.size,tribunal.effectSize(radius));
  }
}
assert.equal(tribunalCreates,13,'Both sides can use the same visuals at once without creating live copies');
for(const radius of [.7896,1.02,1.333]){
  assert.ok(tribunal.play('magma-fissure',{x:1,z:2},radius,.7,0xaf5a49,null,false,{primary:true}));
  tribunal.update(.25);
}
assert.equal(tribunalCreates,14,'Only a third overlapping fissure exceeds its bounded two-slot pool');
assert.equal(tribunal.active.filter(entry=>entry.boss).length,2,'The mobile boss effects keep their original display budget');
tribunal.clear(96);
assert.equal(tribunal.bossOverlaps.size,0);
assert.equal(tribunalDisposes,14,'Leaving the tribunal disposes all its prepared instances');
tribunal.dispose();

const tribunalHits=new CombatSpellFx(new T.Scene(),true,null,null);
const hitCases=[
  ['sustained-arc',.56,0xff8fb4,{boss:true,target:{x:4,y:.63,z:-3}}],
  ['darkchain-detonation',2.5,0xd76862,{boss:true}],
  ['energy-burst',1.18,0xffe5ad,{}],
  ['thunder-strike',1.25,0xffc3e0,{}],
  ['ice-shatter',2.15,0xffa3a5,{boss:true}],
  ['astral-convergence',1.5,0x9f92d6,{}],
];
let preparedHits=0,disposedHits=0;
for(const [id] of hitCases)tribunalHits.modules.set(id,settings => ({
  group:new T.Group(),settings:{color:'#ffffff',...settings},
  setOptions(settings){this.settings=settings;},
  setEndpoints(start,end){this.endpoints=[start.toArray(),end.toArray()];},
  update(){},
  reset(){},
  dispose(){disposedHits++;},
  instance:++preparedHits,
}));
tribunalHits.modules.set('astral-convergence',(await spellLoaders['astral-convergence']()).default);
await tribunalHits.warmBossEffects(hitCases.map(([id])=>id),false,()=>true,()=>true);
const astralLayers=new Set();
await tribunalHits.warmBossOverlaps(false,root=>{
  root.traverseVisible(node=>{
    if(node.parent?.name==='astral-convergence'&&node.material)astralLayers.add(node.name);
  });
  return true;
},()=>true);
for(const layer of ['school-body','school-particles']){
  assert.ok(astralLayers.has(layer),'The witch blink warms the '+layer+' draw');
}
const warmCount=preparedHits;
for(let replay=0;replay<3;replay++){
  for(const [id,radius,tint,options] of hitCases){
    const x=2+replay;
    assert.ok(tribunalHits.play(id,{x,y:.25,z:1},radius,.9,tint,null,false,{...options,primary:true}));
    const {effect}=tribunalHits.active.at(-1);
    assert.equal(effect.settings.size,tribunalHits.effectSize(radius));
    const expectedTint=options.boss?bossSpellTint(tint):tint;
    assert.equal(effect.settings.color,'#'+expectedTint.toString(16).padStart(6,'0'));
    if(options.target)assert.deepEqual(effect.endpoints,[[x,.25,1],[4,.63,-3]]);
  }
  tribunalHits.update(4);
}
assert.equal(preparedHits,warmCount,'The beam and overlapping shield-break effects reuse prepared meshes');
tribunalHits.clear(96);
assert.equal(disposedHits,warmCount,'Leaving the floor releases the prepared burst and beam buffers');
tribunalHits.dispose();

console.log('Native contact effects and the priority boss finisher keep their asset, position and timing.');
