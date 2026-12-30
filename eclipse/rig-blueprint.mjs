import * as T from '../three.min.mjs';
import {cloneBossSkin} from './boss-skin.mjs';
import {cloneRigidBatches} from './rigid-rig-batches.mjs';

const MAX_BLUEPRINTS=32;
const cache=new Map();
let hits=0,misses=0;

export function blueprintKey(entry,mobile,spec){
  return JSON.stringify([
    entry.id,entry.family,entry.finish,entry.crest,
    entry.palette,entry.tone,entry.proportions,mobile,spec.effect??null,
  ]);
}

export function getBlueprint(key){
  const bp=cache.get(key);
  if(!bp){misses++;return null;}
  cache.delete(key);
  cache.set(key,bp);
  hits++;
  return bp;
}

export function setBlueprint(key,bp){
  if(cache.has(key))cache.delete(key);
  cache.set(key,bp);
  while(cache.size>MAX_BLUEPRINTS){
    const oldest=cache.keys().next().value;
    cache.delete(oldest);
  }
}

export function clearBlueprints(){
  cache.clear();
  hits=0;
  misses=0;
}

export function blueprintStats(){
  return {size:cache.size,max:MAX_BLUEPRINTS,hits,misses};
}

function cloneStaticNode(src,nodeMap,materialKeys,newMaterials,markShared){
  let dst;
  if(src.name==='rigid-rig-batch'||src.name==='敵人 · 能量纏繞及殘跡'||src.isSkinnedMesh||src.userData?.enemyAura){
    return null;
  }else if(src.isBone){
    dst=new T.Bone();
  }else if(src.isMesh){
    if(markShared)src.geometry.userData.sharedBlueprint=true;
    const matKey=materialKeys?.get(src.material);
    const mat=newMaterials&&matKey?newMaterials[matKey]:src.material;
    dst=new T.Mesh(src.geometry,mat);
    dst.castShadow=src.castShadow;
    dst.receiveShadow=src.receiveShadow;
    dst.frustumCulled=src.frustumCulled;
    dst.renderOrder=src.renderOrder;
  }else if(src.isGroup){
    dst=new T.Group();
  }else{
    return null;
  }
  dst.name=src.name;
  dst.position.copy(src.position);
  dst.quaternion.copy(src.quaternion);
  dst.scale.copy(src.scale);
  dst.visible=src.visible;
  if(src.userData?.enemyWeapon)dst.userData.enemyWeapon=src.userData.enemyWeapon;
  if(src.userData?.weaponClearanceParts){
    dst.userData.weaponClearanceParts=src.userData.weaponClearanceParts;
  }
  nodeMap.set(src,dst);
  for(const child of src.children){
    const clonedChild=cloneStaticNode(child,nodeMap,materialKeys,newMaterials,markShared);
    if(clonedChild)dst.add(clonedChild);
  }
  return dst;
}

function remapValue(value,nodeMap,seen=new WeakMap()){
  if(value===null||typeof value!=='object')return value;
  if(value.isObject3D)return nodeMap.get(value)??value;
  if(value.isVector3||value.isQuaternion||value.isBox3||value.isColor)return value.clone();
  if(seen.has(value))return seen.get(value);
  if(Array.isArray(value)){
    const out=[];
    seen.set(value,out);
    for(const item of value)out.push(remapValue(item,nodeMap,seen));
    return out;
  }
  const out={};
  seen.set(value,out);
  for(const [k,v] of Object.entries(value)){
    out[k]=remapValue(v,nodeMap,seen);
  }
  return out;
}

// Capture a rest-pose snapshot before the first active rig starts animating or enters the scene.
export function captureFieldBlueprint(root,materials,batches,skin,parts,meta){
  root.traverse(node=>{
    if(node.isMesh&&node.geometry)node.geometry.userData.sharedBlueprint=true;
  });
  const materialKeys=new Map();
  for(const [key,mat] of Object.entries(materials))materialKeys.set(mat,key);
  const nodeMap=new Map();
  const snapshotRoot=cloneStaticNode(root,nodeMap,materialKeys,null,true);
  const remappedBatches=batches?._partitions?.map(p=>({
    anchor:nodeMap.get(p.anchor),
    joints:p.joints.map(j=>nodeMap.get(j)),
    batches:p.batches,
  })).filter(p=>p.anchor&&p.joints.every(Boolean))??[];
  const remappedSkin=skin?._meta?{
    _meta:{
      skinned:skin._meta.skinned.map(s=>({
        parent:nodeMap.get(s.parent),
        mesh:s.mesh,
        bones:s.bones.map(b=>nodeMap.get(b)),
        materialKey:s.materialKey,
        motion:s.motion.map(m=>({
          chain:m.chain.map(b=>nodeMap.get(b)),
          phase:m.phase,
          flex:m.flex,
          woven:m.woven,
        })),
      })).filter(s=>s.parent&&s.bones.every(Boolean)),
      hinges:skin._meta.hinges.map(h=>({
        ...h,
        group:nodeMap.get(h.group),
        follow:h.follow?nodeMap.get(h.follow):undefined,
      })).filter(h=>h.group),
    },
  }:null;
  const remappedParts=remapValue(parts,nodeMap);
  const remappedDetail=meta.detail?remapValue(meta.detail,nodeMap):null;
  const remappedWeapons=meta.weapons?remapValue(meta.weapons,nodeMap):[];
  const remappedCrest=meta.crest?(nodeMap.get(meta.crest)??meta.crest):null;
  return {
    snapshotRoot,
    materialKeys,
    batches:{_partitions:remappedBatches},
    skin:remappedSkin,
    parts:remappedParts,
    detail:remappedDetail,
    weapons:remappedWeapons,
    crest:remappedCrest,
    box:meta.box.clone(),
    scalePerHeight:meta.scalePerHeight,
    pattern:meta.pattern,
    footed:meta.footed,
    floor:meta.floor,
    palette:meta.palette,
    tint:meta.tint,
    dimensions:meta.dimensions,
  };
}

export function instantiateFieldBlueprint(bp,scene,entry,height,mobile,spec,buildMaterials,enemyCurrent){
  const newMaterials=buildMaterials(entry);
  const nodeMap=new Map();
  const root=cloneStaticNode(bp.snapshotRoot,nodeMap,bp.materialKeys,newMaterials,false);
  const batches=cloneRigidBatches(bp.batches,nodeMap,newMaterials);
  const skin=cloneBossSkin(bp.skin,nodeMap,newMaterials);
  const parts=remapValue(bp.parts,nodeMap);
  const detail=bp.detail?remapValue(bp.detail,nodeMap):null;
  const weapons=bp.weapons?remapValue(bp.weapons,nodeMap):[];
  const crest=bp.crest?(nodeMap.get(bp.crest)??bp.crest):null;
  const aura=enemyCurrent(root,bp.box,{
    tint:bp.tint,
    shape:parts.polishEnergy?.shape,
    profile:parts.polishEnergy,
    body:parts.body,
    effect:spec.effect??entry.tone,
    field:true,
    pao:!!parts.pao,
    mobile,
    weapons,
  });
  scene.add(root);
  return {
    root,
    materials:newMaterials,
    entry,
    crest,
    dimensions:bp.dimensions,
    palette:bp.palette,
    bounce:0,
    batches,
    footing:null,
    plateDrive:undefined,
    armorMarks:null,
    scale:height*bp.scalePerHeight,
    pattern:bp.pattern,
    detail,
    aura,
    skin,
    weapons,
    weaponEmission:null,
    footed:bp.footed,
    floor:bp.floor,
    ...parts,
  };
}
