import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {armorImpact} from '../eclipse/boss-armor-impact.mjs';
import {ModelReserve} from '../eclipse/model-reserve.mjs';
import {packRigidRig} from '../eclipse/rigid-rig-batches.mjs';

const scene=new T.Scene();
const spec={rigBatches:true};
const entry={id:'test-armor'};
const origin={x:0,z:4};
const unit={x:0,z:0};
function build(parent){
  const root=new T.Group(),arm=new T.Group(),metal=new T.MeshStandardMaterial({metalness:.7});
  const armor=new T.Mesh(new T.BoxGeometry(1.3,1.8,.55).toNonIndexed(),metal);
  const brace=new T.Mesh(new T.BoxGeometry(.31,.3,.3).translate(-.85,0,0).toNonIndexed(),metal);
  arm.position.y=1;
  root.add(arm);arm.add(armor,brace);parent.add(root);
  const materials={metal};
  const armorMarks=armorImpact(root,[armor,brace],new T.Box3().setFromObject(root),true);
  const batches=packRigidRig(root,[armor,brace],materials,[],armorMarks.packed);
  armorMarks.seal();
  return {root,arm,armorMarks,batches,materials,scale:1,armor};
}

const reserve=new ModelReserve(scene,build,(_,rig)=>rig.armorMarks.dispose(),true);
const rig=reserve.take(entry,1,true,spec);
const {armorMarks,root,arm}=rig;
assert.equal(rig.armor.parent,null,'armor was actually moved to the batch');
armorMarks.pose(1);
assert.equal(armorMarks.stamp(origin,'block',0xff9d38,unit),false);
assert.equal(armorMarks.stamp(origin,'break',0xff9d38,unit),true);
assert.equal(armorMarks.stamp(origin,'heavy',0xff9d38,unit),false,'one contact per impact window');
const layer=root.getObjectByName('armor-impact-marks');
const marker=layer.geometry.getAttribute('position');
const active=Array.from({length:layer.geometry.drawRange.count},(_,index)=>marker.getZ(index)).filter(Boolean);
assert(active.length>=3&&active.every(z=>Math.abs(z-.2758)<.001),'patch vertices sit on the visible face');
layer.onBeforeRender();
const start=layer.material.uniforms.joints.value[0].clone();
arm.rotation.y=.58;
root.updateMatrixWorld(true);
armorMarks.pose(3);
layer.onBeforeRender();
assert(!start.equals(layer.material.uniforms.joints.value[0]),'patch follows the arm without rewriting its vertices');
assert.equal(layer.material.uniforms.state.value[0].x,2,'cooled scarring persists');
arm.visible=false;
layer.onBeforeRender();
assert.equal(layer.material.uniforms.state.value[0].w,0,'hidden phase plates leave no floating scarring');

let disposed=false;
layer.geometry.addEventListener('dispose',()=>{disposed=true;});
reserve.release(rig);
assert.equal(reserve.take(entry,1,true,spec),rig);
assert.equal(layer.visible,false,'the next encounter starts unmarked even on a cached rig');
assert.equal(layer.geometry.drawRange.count,0);
reserve.release(rig);
reserve.clear();
assert(disposed,'eviction releases the decal geometry');
console.log('Surface projection, rigid-joint adhesion, cooldown, hidden phases and reserve reset passed.');
