import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {arms} from '../eclipse/armory.mjs';
import {BattleImpactFrame} from '../eclipse/combat-library-effects.mjs';
import {CombatSpellFx} from '../eclipse/combat-spell-fx.mjs';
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

console.log('Native contact effects and the priority boss finisher keep their asset, position and timing.');
