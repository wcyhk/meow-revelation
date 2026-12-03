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
const finishWarmup=armorMarks.warmLayer();
const layer=root.getObjectByName('armor-impact-marks');
assert.equal(layer.visible,true,'the exact armor shader is visible to the offscreen warmup pass');
assert.equal(layer.geometry.drawRange.count,3,'the renderer initializes the real buffer and program');
layer.onBeforeRender();
assert(layer.material.uniforms.state.value.every(state=>state.w===0),'warmup has no live impact marks');
finishWarmup();
assert.equal(layer.visible,false);
assert.equal(layer.geometry.drawRange.count,0);
armorMarks.pose(1);
assert.equal(armorMarks.stamp(origin,'block',0xff9d38,unit),false);
assert.equal(armorMarks.stamp(origin,'break',0xff9d38,unit),true);
assert.equal(armorMarks.stamp(origin,'heavy',0xff9d38,unit),false,'one contact per impact window');
assert.equal(root.getObjectByName('armor-impact-marks'),layer,'the first live impact reuses the warmed layer');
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

const contactBox=new T.Box3(new T.Vector3(-.65,0,-.275),new T.Vector3(.65,1.8,.275));
function contactFixture(skipped,seal){
  const root=new T.Group();
  const visible=new T.BoxGeometry(1.3,1.8,.55,5,5,2).translate(0,.9,0)
    .toNonIndexed().getAttribute('position').array;
  const positions=new Float32Array(skipped*9+visible.length);
  const away=[1.8,.5,-.7,1.9,.6,-.6,2,.8,-.8];
  for(let index=0;index<skipped*9;index+=9)positions.set(away,index);
  positions.set(visible,skipped*9);
  const geometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(positions,3));
  const material=new T.MeshStandardMaterial({metalness:.7});
  const plate=new T.Mesh(geometry,material);
  root.add(plate);
  const armor=armorImpact(root,[plate],contactBox,true);
  if(seal)armor.seal();
  return {root,geometry,material,armor};
}
const grouped=contactFixture(64,true),linear=contactFixture(64,false);
assert(grouped.armor.bytes>linear.armor.bytes,'Reserve accounting includes the stored triangle bounds');
for(const [index,at] of [{x:0,z:4},{x:4,z:1},{x:-2,z:-4}].entries()){
  for(const {armor} of [grouped,linear]){
    armor.pose(index+1);
    assert.equal(armor.stamp(at,'heavy',0xffa764,unit),true);
  }
  const markGeometry=({root})=>root.getObjectByName('armor-impact-marks').geometry;
  for(const attribute of ['position','normal','uv'])assert.deepEqual(
    markGeometry(grouped).getAttribute(attribute).array,markGeometry(linear).getAttribute(attribute).array,
    'Skipping disjoint triangle blocks preserves the full decal patch');
}
const exhausted=contactFixture(30000,true);
assert.equal(exhausted.armor.stamp(origin,'heavy',0xffa764,unit),false,
  'Skipped blocks consume the same mobile scan allowance as individual triangles');
for(const {armor,geometry,material} of [grouped,linear,exhausted]){
  armor.dispose();
  geometry.dispose();
  material.dispose();
}
console.log('Surface projection, rigid-joint adhesion, cooldown, hidden phases and reserve reset passed.');
