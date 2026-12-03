import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {mountBestiary,removeBestiary} from '../eclipse/bestiary-models.mjs';
import {enemySpec,stages} from '../eclipse/expedition.mjs';
import {forestModel} from '../eclipse/forest-models.mjs';
import {ModelReserve} from '../eclipse/model-reserve.mjs';
import {packRigidRig} from '../eclipse/rigid-rig-batches.mjs';

const scene=new T.Scene(),destroyed=[];
let builds=0;
const build=(world,entry,height)=>{
  builds++;
  const root=new T.Group(),bone=new T.Bone();
  bone.position.set(1,2,3);root.add(bone);world.add(root);
  root.add(new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial()));
  return {root,entry,scale:height/2,hitFlash:{value:0},bone,
    skin:{reset(){bone.userData.reset=true;}},aura:{reset(){root.userData.reset=true;}}};
};
const destroy=(world,rig)=>{world.remove(rig.root);destroyed.push(rig);};
const pool=new ModelReserve(scene,build,destroy,true);
const entry={id:'guardian',palette:[1,2,3,4]},spec={effect:'fire'};
const first=pool.take(entry,4,true,spec);
first.bone.rotation.x=2;first.bone.position.x=70;first.root.visible=false;
first.hitFlash.value=1;first.heading=3;
pool.release(first);
assert.equal(first.root.parent,null);
const second=pool.take(entry,8,true,spec);
assert.equal(second,first);
assert.equal(second.scale,4,'world height can change without rebuilding the rig');
assert.equal(second.hitFlash.value,0);
assert.equal(second.heading,undefined);
assert.equal(second.root.visible,true);
assert.ok(Math.abs(second.bone.rotation.x)<1e-12);
assert.equal(second.bone.position.x,1);
assert.equal(second.bone.userData.reset,true);
const twin=pool.take(entry,8,true,spec);
assert.notEqual(twin,second,'simultaneous bosses must own independent rigs');
assert.notEqual(twin.hitFlash,second.hitFlash);
assert.equal(builds,2);
pool.release(second);pool.release(twin);
assert.equal(pool.stats.count,2);
assert.notEqual(pool.key(entry,spec),pool.key(entry,{...spec,rigBatches:true}),'packed and unpacked rig geometry must have different reserve entries');
const different=pool.take({...entry,palette:[4,3,2,1]},4,true,spec);
assert.notEqual(different,first,'palette variants must not inherit a cached appearance');
pool.release(different);
pool.maxCount=1;
const trigger=pool.take({id:'trigger'},4,true,spec);
pool.release(trigger);
assert.equal(pool.stats.count,1);
assert.equal(pool.stats.evictions,3,'oldest detached rigs are released');
pool.limit=1;
const oversized=pool.take({id:'oversized'},4,true,spec);
pool.release(oversized);
assert.ok(destroyed.includes(oversized));
pool.clear();
assert.equal(pool.stats.bytes,0);assert.equal(pool.stats.count,0);
assert.equal(scene.children.length,0);

const rigRoot=new T.Group(),left=new T.Group(),right=new T.Group();
rigRoot.add(left,right);
rigRoot.scale.set(2,3,4);
left.position.x=3;left.scale.set(2,5,4);
right.position.z=2;right.visible=false;
const bronze=new T.MeshStandardMaterial({color:0x817183});
const silk=new T.MeshStandardMaterial({transparent:true});
const parts=[bronze,bronze,silk].map(material=>new T.Mesh(new T.BoxGeometry().toNonIndexed(),material));
left.add(parts[0],parts[2]);right.add(parts[1]);
const finish={bronze,silk};
const batches=packRigidRig(rigRoot,parts,finish,[]);
assert.equal(left.children[0],parts[2],'translucent rig pieces keep their own draw order');
assert.equal(right.children.length,0,'only the merged opaque draw reaches the renderer');
const draw=rigRoot.children.find(part=>part.isMesh);
assert.equal(draw.geometry.attributes.position.count,72,'all original triangles are retained');
const program={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader};
draw.material.onBeforeCompile(program);
const {image:{data}}=program.uniforms.rigidPoses.value;
const fakeRenderer={info:{render:{frame:1}}};
rigRoot.updateMatrixWorld(true);
draw.onBeforeRender(fakeRenderer);
assert.equal(data[12],3,'joint transforms are measured relative to the rig');
assert.ok(Math.abs(data[21]-.2)<1e-6,'normal transforms preserve non-uniform joint scale');
assert.equal(data[27],1);
assert.equal(data[55],0,'hidden phase joints stay hidden inside a merged draw');
right.visible=true;
fakeRenderer.info.render.frame++;
draw.onBeforeRender(fakeRenderer);
assert.equal(data[55],1);
assert.equal(batches.bytes,data.byteLength);
let disposed=false;
program.uniforms.rigidPoses.value.addEventListener('dispose',()=>{disposed=true;});
batches.dispose();
assert.equal(disposed,true,'evicting the rig releases its joint texture');

const mixedRoot=new T.Group(),indexedJoint=new T.Group(),flatJoint=new T.Group();
mixedRoot.add(indexedJoint,flatJoint);
const stone=new T.MeshStandardMaterial();
const indexed=new T.Mesh(new T.BoxGeometry(),stone);
const flat=new T.Mesh(new T.BoxGeometry().toNonIndexed(),stone);
indexedJoint.add(indexed);
flatJoint.add(flat);
function triangleVertices(geometry,attributeName){
  const attribute=geometry.getAttribute(attributeName),index=geometry.index;
  const values=[];
  for(let i=0;i<(index?.count??attribute.count);i++){
    const vertex=index?index.getX(i):i;
    for(let j=0;j<attribute.itemSize;j++)values.push(attribute.array[vertex*attribute.itemSize+j]);
  }
  return values;
}
const attributes=['position','normal','uv'];
const exact=attributes.map(attribute=>[...triangleVertices(indexed.geometry,attribute),...triangleVertices(flat.geometry,attribute)]);
const indexedCount=indexed.geometry.getAttribute('position').count;
const mixedMaterials={stone};
const mixedBatch=packRigidRig(mixedRoot,[indexed,flat],mixedMaterials,[]);
const merged=mixedRoot.children.filter(node=>node.isMesh);
assert.equal(merged.length,1,'opaque indexed and non-indexed parts share one draw');
const geometry=merged[0].geometry;
assert.equal(geometry.getAttribute('rigidPart').getX(indexedCount-1),0);
assert.equal(geometry.getAttribute('rigidPart').getX(indexedCount),1);
for(let i=0;i<attributes.length;i++)assert.deepEqual(triangleVertices(geometry,attributes[i]),exact[i],
  'batching preserves the original triangle stream, attribute values and winding');
mixedBatch.dispose();
geometry.dispose();
for(const material of Object.values(mixedMaterials))material.dispose();

const field=mountBestiary(scene,forestModel('coffin'),1.4,true,{effect:'void'});
const fieldBatches=[];
field.root.traverse(node=>{if(node.name==='rigid-rig-batch')fieldBatches.push(node.geometry);});
assert(fieldBatches.length>0,'ordinary encounters batch field actors without a boss-specific flag');
assert(fieldBatches.some(item=>item.index&&item.index.count>item.getAttribute('position').count),
  'field actors reuse vertex data without reducing their submitted triangle topology');
removeBestiary(scene,field);

const campaignGuardian=enemySpec(stages[34],'boss');
assert.equal(campaignGuardian.rigBatches,false,'this encounter uses the ordinary campaign reserve');
const guardian=mountBestiary(scene,campaignGuardian.model,campaignGuardian.height,true,campaignGuardian);
assert.ok(guardian.batches?.bytes>0,'ordinary campaign guardians share rigid draws while retaining the original reserve');
assert.ok(guardian.armorMarks,'the guardian keeps its articulated armor impact marks');
removeBestiary(scene,guardian);

console.log('Rig reuse, reset, twin isolation, variant identity, height, eviction, disposal and field/campaign batching passed.');
