import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {captureBossFooting,bossStep,poseBossGround} from '../eclipse/boss-ground-motion.mjs';
import {blendPose,enemyPose} from '../eclipse/combat-motion.mjs';
const foot=new T.BoxGeometry(.33,.29,.65),material=new T.MeshBasicMaterial();
const root=new T.Group(),body=new T.Group(),head=new T.Group();
root.add(body,head);
const legs=[-1,1].map(side=>{
  const hip=new T.Group(),knee=new T.Group(),boot=new T.Mesh(foot,material);
  hip.position.set(side*.35,.89,0);
  knee.position.y=-.42;
  boot.position.set(0,-.31,.12);
  root.add(hip);hip.add(knee);knee.add(boot);
  return hip;
});
const footing=captureBossFooting(root,legs);
assert.equal(footing.length,2);
assert.equal(bossStep(.3).plant,true);
assert.equal(bossStep(4.4).plant,false);
const model={root,body,head,footing}; // Some beasts have no arms.
const parameters={travel:.95,step:.7,wind:0,strike:0,turn:.42,thrust:false,sweep:false,crush:false,stagger:0,fall:0,dt:1/60};
poseBossGround(model,parameters);
root.updateMatrixWorld(true);
const planted=footing[0].ankle.localToWorld(footing[0].anchor.clone());
assert.ok(Math.abs(planted.y-.023)<.05,'planted sole remains near the ground');
assert.notEqual(footing[0].hip.rotation.x,footing[1].hip.rotation.x,'opposing leg cycle');
const rest=body.rotation.x;
poseBossGround(model,{...parameters,travel:0,wind:.8,crush:true});
assert.ok(body.rotation.x<rest,'crush preparation bends the torso');
poseBossGround(model,{...parameters,travel:0,strike:1,thrust:true});
assert.ok(body.rotation.x>rest,'thrust carries weight forward');
for(const joint of [root,body,head,...legs,...footing.map(f=>f.ankle)]){
  assert.ok(joint.position.toArray().every(Number.isFinite));
  assert.ok(joint.quaternion.toArray().every(Number.isFinite));
}
assert.doesNotThrow(()=>poseBossGround({root,footing:[]},parameters));
const largeRoot=new T.Group(),largeBody=new T.Group();
const largeLegs=[-1,1].map(side=>{
  const hip=new T.Group(),ankle=new T.Group(),boot=new T.Mesh(foot,material);
  hip.position.set(side*.38,.67,0);
  ankle.position.y=-.49;
  boot.position.y=-.31;
  ankle.add(boot);hip.add(ankle);largeRoot.add(hip);
  return hip;
});
largeRoot.add(largeBody);
const largeFooting=captureBossFooting(largeRoot,largeLegs);
assert.ok(largeFooting.every(sole=>sole.bindHeight<0));
largeRoot.scale.setScalar(2.3);
largeRoot.position.y=.022;
poseBossGround({root:largeRoot,body:largeBody,footing:largeFooting},{...parameters,travel:0,wind:.9,crush:true});
largeRoot.updateMatrixWorld(true);
assert.ok(largeFooting.every(({ankle,anchor})=>ankle.localToWorld(anchor.clone()).y>=-.035),
  'oversized bosses keep low bind-pose soles above the ground while loading a heavy strike');
const feint={face:1,spec:{time:1},bossPhase:0,attack:{pattern:'lance',feint:true,windup:1,time:.5,dx:1,dz:0}};
const pose=blendPose({tilt:0,squash:1,bob:0},enemyPose(feint));
assert.ok(Object.values(pose).every(Number.isFinite),'unused feint channels must keep the model transform finite');
assert.equal(pose.squash,1);
assert.equal(pose.offsetX,0);
assert.ok(pose.bob>.14);

const beastRoot=new T.Group(),beastBody=new T.Group();
beastRoot.add(beastBody);
const beastLegs=[[-1,1],[1,-1],[-1,-1],[1,1]].map(([side,depth])=>{
  const shoulder=new T.Group(),hock=new T.Group();
  shoulder.position.set(side*.47,.71,depth*.82);
  shoulder.rotation.z=side*.17;
  hock.position.y=-.34;
  hock.add(new T.Mesh(foot,material));
  shoulder.add(hock);beastRoot.add(shoulder);
  return shoulder;
});
const beast={root:beastRoot,body:beastBody,footing:captureBossFooting(beastRoot,beastLegs),
  entry:{family:'beast'},pattern:'gallop'};
poseBossGround(beast,{...parameters,step:4.4});
assert.equal(beastLegs[0].rotation.x,beastLegs[1].rotation.x,'one diagonal pair steps together');
assert.equal(beastLegs[2].rotation.x,beastLegs[3].rotation.x,'the other diagonal pair steps together');
assert.notEqual(beastLegs[1].rotation.x,beastLegs[2].rotation.x,'diagonal pairs carry weight in turn');
assert.ok(beastLegs[0].rotation.z<-.10,'the sculpted leg angle survives the gait');
console.log('Grounded stance, alternate and diagonal footfalls, crouch, thrust, armless rigs and finite feint motion passed.');
