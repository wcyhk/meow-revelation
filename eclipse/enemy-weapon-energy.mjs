import * as T from '../three.min.mjs';

const point=new T.Vector3(),relative=new T.Vector3();
const transform=new T.Matrix4(),inverse=new T.Matrix4();

function energyCoordinates(mesh,weapon){
  const {node,base,end,axis,kind,width}=weapon;
  mesh.updateWorldMatrix(true,false);
  transform.multiplyMatrices(inverse.copy(node.matrixWorld).invert(),mesh.matrixWorld);
  const {position}=mesh.geometry.attributes;
  const values=new Float32Array(position.count);
  const length=base.distanceTo(end);
  const radial=kind==='bow'||kind==='ring';
  const anchor=radial?base.clone().lerp(end,kind==='ring'?.5:.15):base;
  for(let i=0;i<position.count;i++){
    relative.copy(point.fromBufferAttribute(position,i).applyMatrix4(transform)).sub(anchor);
    values[i]=radial?relative.length()/Math.max(.15,kind==='bow'?width*2.6:length*.50):relative.dot(axis)/length;
  }
  mesh.geometry.setAttribute('weaponDistance',new T.BufferAttribute(values,1));
}

function glowingFinish(original,uniforms){
  const material=original.clone();
  const compile=original.onBeforeCompile;
  const shaderKey=original.customProgramCacheKey();
  material.customProgramCacheKey=()=>shaderKey+'|weapon-forged-current';
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
      attribute float weaponDistance;
      varying float vWeaponDistance;
      varying vec2 vWeaponGrain;`).replace('#include <begin_vertex>',`#include <begin_vertex>
      vWeaponDistance=weaponDistance;
      vWeaponGrain=vec2(dot(position,vec3(.71,.21,.61)),dot(position,vec3(-.58,.73,.35)));`);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
      varying float vWeaponDistance;
      varying vec2 vWeaponGrain;
      uniform vec3 weaponTint,weaponHeart;
      uniform float weaponClock,weaponCharge,weaponRelease,weaponStage,weaponIdlePulse,weaponLive;`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        float turned = vWeaponGrain.x*39.+vWeaponGrain.y*11.;
        float brush=(.5+.5*sin(turned))*(1.-smoothstep(.55,2.5,fwidth(turned)));
        float polished=smoothstep(.18,.92,vWeaponDistance);
        float steel=smoothstep(.19,.48,metalness);
        roughnessFactor=clamp(roughnessFactor+steel*(.098*brush-.135*polished),.14,1.);`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        float energized=smoothstep(.22,.69,vWeaponDistance);
        float edge=clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.);
        float rimGlow=edge*edge;
        float seam=pow(edge,5.);
        float tipHeat=smoothstep(.59,.96,vWeaponDistance);
        float surge=vWeaponDistance*18.-weaponClock*(2.1+2.6*weaponCharge);
        float flow=pow(.5+.5*cos(surge),4.);
        float etch=vWeaponDistance*46.+abs(fract(vWeaponGrain.y*4.8)*2.-1.)*6.2;
        float incised=(1.-smoothstep(.055,.20,abs(fract(etch*.15915)-.5)))
          *(1.-smoothstep(.7,3.,fwidth(etch)));
        float shard=pow(.5+.5*cos(surge*2.2+vWeaponGrain.x*9.),8.);
        float mantle=(.053+.18*weaponCharge+rimGlow*(.26+.37*weaponCharge)+tipHeat*.072)*energized;
        float vein=energized*flow*(.084+.26*weaponCharge+incised*(.17+.32*weaponCharge));
        totalEmissiveRadiance+=weaponTint*(mantle+vein*.73+energized*seam*.36)*(1.+weaponStage*.19)*weaponLive;
        float hotEdge=energized*(tipHeat*.045+seam*(.21+shard*.28)+weaponIdlePulse*(.062+tipHeat*.10));
        float discharge=weaponRelease*energized*(.20+.50*rimGlow+.28*tipHeat*shard);
        totalEmissiveRadiance+=weaponHeart*(hotEdge+vein*.32+discharge)*weaponLive;`);
  };
  return material;
}

export function armWeaponEmission(weapons,materials,tint){
  if(!weapons.length)return null;
  const dye=new T.Color(tint);
  const uniforms={
    weaponClock:{value:0},weaponCharge:{value:0},weaponRelease:{value:0},weaponStage:{value:0},
    weaponIdlePulse:{value:0},weaponLive:{value:1},
    weaponTint:{value:dye},weaponHeart:{value:dye.clone().lerp(new T.Color(0xfff6e5),.43)},
  };
  const finishes=new Map();
  const processed=new Set();
  for(const weapon of weapons)weapon.node.traverse(mesh=>{
    const source=mesh.material;
    if(!mesh.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||!source?.isMeshStandardMaterial||source.transparent||processed.has(mesh))return;
    processed.add(mesh);
    energyCoordinates(mesh,weapon);
    if(!finishes.has(source)){
      const finish=glowingFinish(source,uniforms);
      finishes.set(source,finish);
      materials['weaponEmission'+finishes.size]=finish;
    }
    mesh.material=finishes.get(source);
  });
  return processed.size?uniforms:null;
}
