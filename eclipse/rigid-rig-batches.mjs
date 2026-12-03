import * as T from '../three.min.mjs';

const rowSize=28;
const matrixPixels=rowSize/4;
const inverse=new T.Matrix4(),local=new T.Matrix4(),normal=new T.Matrix3(),bounds=new T.Box3();

function batchMaterial(source,poses){
  const material=source.clone();
  material.color=source.color;
  if(source.emissive)material.emissive=source.emissive;
  const compile=source.onBeforeCompile,key=source.customProgramCacheKey();
  material.customProgramCacheKey=()=>key+'|rigid-rig';
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    shader.uniforms.rigidPoses={value:poses};
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>',`#include <common>
        attribute float rigidPart;
        uniform highp sampler2D rigidPoses;
        vec4 rigidColumn(int column){
          return texelFetch(rigidPoses,ivec2(column,int(rigidPart)),0);
        }`)
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        objectNormal=mat3(rigidColumn(4).xyz,rigidColumn(5).xyz,rigidColumn(6).xyz)*objectNormal;`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        mat4 rigidTransform=mat4(rigidColumn(0),rigidColumn(1),rigidColumn(2),rigidColumn(3));
        transformed=(rigidTransform*vec4(transformed,1.)).xyz;`)
      .replace('#include <project_vertex>',`#include <project_vertex>
        if(rigidColumn(6).w<.5)gl_Position=vec4(2.,2.,2.,1.);`);
  };
  return material;
}

function visibleIn(joint,anchor){
  for(let parent=joint;parent!==anchor;parent=parent.parent)if(!parent.visible)return false;
  return true;
}

function packGeometry(entries,indices,anchorInverse){
  const geometry=new T.BufferGeometry();
  const attributes=entries[0].geometry.attributes;
  const total=entries.reduce((sum,mesh)=>sum+mesh.geometry.attributes.position.count,0);
  const indexCount=entries.some(mesh=>mesh.geometry.index)?entries.reduce((sum,mesh)=>
    sum+(mesh.geometry.index?.count??mesh.geometry.attributes.position.count),0):0;
  const packedIndex=indexCount?new (total<=65536?Uint16Array:Uint32Array)(indexCount):null;
  const pieces=indices.size<=256?new Uint8Array(total):new Uint16Array(total);
  geometry.setAttribute('rigidPart',new T.BufferAttribute(pieces,1));
  for(const [name,{itemSize,array,normalized}] of Object.entries(attributes)){
    geometry.setAttribute(name,new T.BufferAttribute(new array.constructor(total*itemSize),itemSize,normalized));
  }
  geometry.boundingBox=new T.Box3();
  let offset=0,indexOffset=0;
  for(const mesh of entries){
    const {geometry:source,parent}=mesh,count=source.attributes.position.count;
    pieces.fill(indices.get(parent),offset,offset+count);
    for(const [name,attribute] of Object.entries(geometry.attributes)){
      if(name!=='rigidPart')attribute.array.set(source.attributes[name].array,offset*attribute.itemSize);
    }
    if(packedIndex){
      if(source.index){
        const values=source.index.array;
        for(let i=0;i<values.length;i++)packedIndex[indexOffset++]=offset+values[i];
      }else{
        for(let i=0;i<count;i++)packedIndex[indexOffset++]=offset+i;
      }
    }
    if(!source.boundingBox)source.computeBoundingBox();
    local.multiplyMatrices(anchorInverse,mesh.matrixWorld);
    geometry.boundingBox.union(bounds.copy(source.boundingBox).applyMatrix4(local));
    offset+=count;
  }
  if(packedIndex)geometry.setIndex(new T.BufferAttribute(packedIndex,1));
  return geometry;
}

function eligible(mesh,allowIndices){
  return (!mesh.geometry.index||allowIndices)&&mesh.children.length===0&&mesh.visible&&!mesh.material.transparent&&
    (mesh.material.isMeshStandardMaterial||mesh.material.isMeshBasicMaterial)&&!mesh.material.displacementMap&&
    !mesh.castShadow&&!mesh.receiveShadow&&!mesh.renderOrder&&mesh.layers.mask===1&&mesh.position.lengthSq()===0&&
    mesh.quaternion.w===1&&mesh.scale.x===1&&mesh.scale.y===1&&mesh.scale.z===1;
}

// The rig still controls every joint independently. Only opaque rigid pieces
// share a draw. Cloth, particles and translucent geometry keep their own passes.
export function packRigidRig(root,meshes,materials,branches,onPack){
  const partitions=new Map();
  for(const mesh of meshes){
    if(!eligible(mesh,!onPack))continue;
    let anchor=mesh.parent;
    while(anchor!==root&&!branches.includes(anchor))anchor=anchor.parent;
    const groups=partitions.get(anchor)??new Map();
    partitions.set(anchor,groups);
    const source=mesh.material;
    const signature=source.id+':'+Object.keys(mesh.geometry.attributes).sort().join(',');
    const group=groups.get(signature)??[];
    group.push(mesh);
    groups.set(signature,group);
  }
  root.updateWorldMatrix(true,true);
  const textures=[];
  for(const [anchor,groups] of partitions){
    const drawable=[...groups.values()].filter(entries=>entries.length>1);
    if(!drawable.length)continue;
    const joints=[...new Set(drawable.flatMap(entries=>entries.map(mesh=>mesh.parent)))];
    const indices=new Map(joints.map((joint,index)=>[joint,index]));
    const values=new Float32Array(joints.length*rowSize);
    const poses=new T.DataTexture(values,matrixPixels,joints.length,T.RGBAFormat,T.FloatType);
    textures.push(poses);
    let frame=-1;
    const update=renderer=>{
      if(frame===renderer.info.render.frame)return;
      frame=renderer.info.render.frame;
      inverse.copy(anchor.matrixWorld).invert();
      for(let index=0;index<joints.length;index++){
        const joint=joints[index],offset=index*rowSize;
        local.multiplyMatrices(inverse,joint.matrixWorld).toArray(values,offset);
        const basis=normal.getNormalMatrix(local).elements;
        for(let column=0;column<3;column++){
          const slot=offset+16+column*4;
          values[slot]=basis[column*3];
          values[slot+1]=basis[column*3+1];
          values[slot+2]=basis[column*3+2];
        }
        values[offset+27]=Number(visibleIn(joint,anchor));
      }
      poses.needsUpdate=true;
    };
    const restInverse=anchor.matrixWorld.clone().invert();
    for(const entries of drawable){
      const source=entries[0].material;
      const material=batchMaterial(source,poses);
      materials['rigidBatch'+material.id]=material;
      const batch=new T.Mesh(packGeometry(entries,indices,restInverse),material);
      batch.name='rigid-rig-batch';
      batch.frustumCulled=false;
      batch.onBeforeRender=renderer=>{
        update(renderer);
        if(source.emissive)material.emissiveIntensity=source.emissiveIntensity;
      };
      anchor.add(batch);
      let offset=0;
      for(const mesh of entries){
        const count=mesh.geometry.attributes.position.count;
        onPack?.(mesh,batch.geometry,offset,count);
        offset+=count;
        mesh.removeFromParent();
        mesh.geometry.dispose();
      }
    }
  }
  return {
    bytes:textures.reduce((sum,texture)=>sum+texture.image.data.byteLength,0),
    dispose(){for(const texture of textures)texture.dispose();},
  };
}
