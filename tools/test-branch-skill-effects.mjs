import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {BranchCombat} from '../eclipse/branch-combat.mjs';
import {spellAsset} from '../eclipse/spell-library.mjs';

const overlays=new Map();
globalThis.document={
  getElementById(id){
    const element={hidden:true,children:[],append(marker){this.children.push(marker);}};
    overlays.set(id,element);
    return element;
  },
  createElement(){return {style:{},classList:{toggle(){}}};},
};
const casts=[],hits=[],loads=[];
const view={scene:new T.Scene(),shadow:null,width:100,height:100,mobile:true,
  project(){return {x:50,y:50};},warning(){},
  combatSpellFx:{load(id){loads.push(id);}},
  libraryCast(id,shape,point,radius,tint,element,options={}){
    assert.equal(spellAsset(id,shape,element),id,'Support cast uses the requested 00GameDevs asset');
    casts.push({id,shape,point:{x:point.x,y:point.y,z:point.z},radius,options});
    return true;
  },
};
const foe=(x,z)=>({x,z,age:1,hp:500,kind:'foe',spec:{height:2.5,radius:.4}});
const hero={x:0,y:.055,z:0,dx:1,dz:0,hp:12,maxHp:100,damage:100};
const near=foe(0,2),withinRadar=foe(12,0),beyond=foe(14,0);
const game={hero,t:1,state:'play',enemies:[near,withinRadar,beyond],view,
  isBlocked:()=>false,bound(){},audio:{play(){}},announce(){},interruptLink(){},
  hit(unit,damage,source,knock,tint,weight,report,kind){hits.push({unit,damage,kind});return true;},
};
const combat=new BranchCombat(view);
combat.start({branch:'tech'},true);
combat.enter(game);
combat.render(game);
assert.deepEqual(casts.map(cast=>[cast.id,cast.radius]),[['energy-burst',6],['shockwave',13]]);
assert.equal(view.scene.children.filter(node=>node.isMesh).length,0,'No separate procedural scanner rings');
assert.equal(overlays.get('enemy-radar').children.filter(marker=>!marker.hidden).length,2);
assert.equal(overlays.get('eye-marks').children.filter(marker=>!marker.hidden).length,1);
assert.equal(combat.eye.contains(hero,withinRadar),false);
combat.render(game);
assert.equal(casts.length,2,'Detection waves are rate-limited');
game.state='pause';
combat.render(game);
assert.equal(overlays.get('enemy-radar').hidden,true);
assert.equal(overlays.get('eye-marks').hidden,true);
game.state='play';

assert.equal(combat.revive(game),true);
assert.equal(hero.hp,hero.maxHp);
assert.equal(combat.revive(game),false);
assert.equal(casts.at(-1).id,'revival-bloom');

const target=foe(4,3);
target.spec.hp=700;
game.enemies=[target];
for(const bot of combat.squad.bots.slice(1)){
  bot.target=target;
  bot.shots=1;
  bot.wait=0;
  combat.squad.attack(game,bot,.01);
  assert.notEqual(casts.at(-1).point.x,target.x);
  assert.deepEqual([casts.at(-1).options.target.x,casts.at(-1).options.target.z],[target.x,target.z]);
}
assert.deepEqual(casts.slice(-2).map(cast=>cast.id),['pulse-beam','continuous-beam']);
assert.deepEqual(hits.map(hit=>hit.kind),['support','support']);

combat.squad.launchRocket(new T.Vector3(0,1,0),new T.Vector3(4,1,3));
const trail=casts.at(-1);
assert.equal(trail.id,'fireball');
combat.squad.flyRocket(game,2);
assert.equal(trail.options.track.ended,true);
assert.notEqual(trail.options.track.impact,true,'Only the dedicated explosion owns rocket impact visuals');
assert.equal(casts.at(-1).id,'fire-explosion');
assert.deepEqual([casts.at(-1).point.x,casts.at(-1).point.z],[4,3]);

combat.activeMaw.defeat(game,target);
const maw=casts.at(-1);
assert.equal(maw.id,'black-hole');
assert.equal(maw.options.active(),true);
assert.equal(combat.activeMaw.stacks,1);
assert.ok((combat.activeMaw.damage-1)>.05);
assert.ok((combat.activeMaw.speed-1)>.04);
assert.equal(maw.point.z,target.z+target.maw.z,'The licensed rift matches the defeated unit’s pull destination');
combat.activeMaw.clearVisuals();
assert.equal(maw.options.active(),false);

for(const part of combat.tendrils.tendrils){
  const origin=foe(0,1);
  game.enemies=[origin];
  combat.tendrils.windup(game,part);
  combat.tendrils.strike(game,part);
}
assert.deepEqual(casts.slice(-3).map(cast=>cast.id),['azure-sweep','soul-siphon','dark-pillar-burst']);
assert.deepEqual(casts.at(-1).point,{x:0,y:undefined,z:1});
assert.deepEqual([...new Set(casts.map(cast=>cast.id))].sort(),loads.sort(),
  'Every equipped support cue is preloaded once per expedition');
loads.length=0;
combat.start({branch:'tech',branchSkills:['radar'],disabledBranchSkills:[]});
assert.deepEqual(loads,['shockwave']);
console.log('Branch skills use the catalogue, preserve scanner markers and hit locations, and keep revival/devour gameplay.');
