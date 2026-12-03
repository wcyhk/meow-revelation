import * as T from '../three.min.mjs';

const marksPerBoss=3;
const verticesPerMark=216;
const triangleFloats=9;
const blockFloats=32*triangleFloats;
const up=new T.Vector3(0,1,0);
const forward=new T.Vector3(0,0,1);
const cuts={
  light:[.092,.29,.62],
  heavy:[.17,.47,1],
  break:[.22,.52,1.2],
  fall:[.15,.44,.92],
};

function materialForMarks(matrices,colors,states){
  return new T.ShaderMaterial({
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
    uniforms:{joints:{value:matrices},paint:{value:colors},state:{value:states}},
    vertexShader:`
      attribute float mark;
      uniform mat4 joints[3];
      uniform vec4 state[3];
      uniform vec3 paint[3];
      varying vec2 stamp;
      varying vec4 mode;
      varying vec3 accent;
      varying vec3 surfaceNormal;
      void main(){
        int slot=int(mark);
        stamp=uv;
        mode=state[slot];
        accent=paint[slot];
        surfaceNormal=normalize(normalMatrix*mat3(joints[slot])*normal);
        gl_Position=projectionMatrix*modelViewMatrix*joints[slot]*vec4(position,1.0);
      }`,
    fragmentShader:`
      varying vec2 stamp;
      varying vec4 mode;
      varying vec3 accent;
      varying vec3 surfaceNormal;
      void main(){
        if(mode.w<.5)discard;
        vec2 p=stamp;
        float tip=max(0.0,1.0-abs(p.y));
        float bend=sin(p.y*9.6+mode.z)*.14+sin(p.y*27.0)*.037;
        float x=p.x-bend-p.y*.16;
        float chip=sin(p.y*41.0+mode.z)*.045;
        float cut=abs(x+chip)/(tip*.46+.076);
        float crack=abs(p.x+.54-p.y*.66+sin(p.y*19.0)*.09);
        float branch=(1.0-smoothstep(.048,.19,crack))*smoothstep(-.63,-.23,p.y)*(1.0-smoothstep(.28,.58,p.y));
        branch*=step(.91,mode.y);
        float lip=(1.0-smoothstep(.92,1.75,cut))*smoothstep(.27,.87,cut);
        float cavity=1.0-smoothstep(.56,.96,cut);
        float lengthMask=smoothstep(.0,.27,tip)*(1.0-smoothstep(.64,1.0,abs(p.x)));
        float rimLight=.42+.45*max(0.0,dot(normalize(surfaceNormal),normalize(vec3(-.4,.76,.58))));
        vec3 rim=mix(vec3(.40,.27,.19),accent,.48)*rimLight;
        vec3 color=mix(vec3(.036,.020,.034),rim,lip);
        float heat=exp(-mode.x*3.65)*(cavity*.84+lip*.22+branch*.23);
        color=mix(color,accent*(.88+mode.y*.47)+vec3(.19,.105,.045),heat);
        float alpha=max(max(cavity*.80,lip*.88),branch*.61)*lengthMask;
        if(alpha<.012)discard;
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function initLayer(root){
  const matrices=Array.from({length:marksPerBoss},()=>new T.Matrix4());
  const colors=Array.from({length:marksPerBoss},()=>new T.Color());
  const states=Array.from({length:marksPerBoss},()=>new T.Vector4());
  const geometry=new T.BufferGeometry();
  const vertexCount=verticesPerMark*marksPerBoss;
  const slots=new Float32Array(vertexCount);
  slots.forEach((_,index)=>{slots[index]=Math.floor(index/verticesPerMark);});
  const position=new T.BufferAttribute(new Float32Array(vertexCount*3),3).setUsage(T.DynamicDrawUsage);
  const normal=new T.BufferAttribute(new Float32Array(vertexCount*3),3).setUsage(T.DynamicDrawUsage);
  const uv=new T.BufferAttribute(new Float32Array(vertexCount*2),2).setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',position);
  geometry.setAttribute('normal',normal);
  geometry.setAttribute('uv',uv);
  geometry.setAttribute('mark',new T.BufferAttribute(slots,1));
  geometry.setDrawRange(0,0);
  const layer=new T.Mesh(geometry,materialForMarks(matrices,colors,states));
  layer.name='armor-impact-marks';
  layer.frustumCulled=false;
  layer.renderOrder=5;
  layer.visible=false;
  const inverse=new T.Matrix4();
  const marks=Array(marksPerBoss).fill(null);
  const drawing={layer,marks,position,normal,uv,clock:0,colors};
  layer.onBeforeRender=()=>{
    inverse.copy(root.matrixWorld).invert();
    for(const [index,stamp] of marks.entries()){
      if(!stamp||!visibleAt(stamp.joint,root)){
        states[index].w=0;
        continue;
      }
      matrices[index].multiplyMatrices(inverse,stamp.joint.matrixWorld);
      states[index].set(Math.max(0,drawing.clock-stamp.time),stamp.power,stamp.seed,1);
    }
  };
  root.add(layer);
  return drawing;
}

function visibleAt(node,root){
  for(let part=node;part&&part!==root;part=part.parent)if(!part.visible)return false;
  return true;
}

function classify(material){
  if(!material.isMeshStandardMaterial||material.transparent)return '';
  const finish=material.userData.impactFinish;
  if(material.metalness>=.27&&finish!=='cloth')return 'metal';
  if(finish==='bone'||finish==='stone')return 'mineral';
  if(finish==='cloth'||material.roughness>.88)return '';
  return 'hide';
}

function buildContactBounds(positions){
  const blocks=new Float64Array(Math.ceil(positions.length/blockFloats)*6);
  for(let offset=0,block=0;offset<positions.length;offset+=blockFloats,block+=6){
    let minX=Infinity,minY=Infinity,minZ=Infinity;
    let maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
    const end=Math.min(offset+blockFloats,positions.length);
    for(let index=offset;index+2<end;index+=3){
      const x=positions[index],y=positions[index+1],z=positions[index+2];
      minX=Math.min(minX,x);minY=Math.min(minY,y);minZ=Math.min(minZ,z);
      maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);maxZ=Math.max(maxZ,z);
    }
    blocks[block]=minX;blocks[block+1]=minY;blocks[block+2]=minZ;
    blocks[block+3]=maxX;blocks[block+4]=maxY;blocks[block+5]=maxZ;
  }
  return blocks;
}

function missesContactBounds(blocks,index,min,max){
  return blocks[index]>max.x||blocks[index+3]<min.x||
    blocks[index+1]>max.y||blocks[index+4]<min.y||
    blocks[index+2]>max.z||blocks[index+5]<min.z;
}

function missesTriangle(positions,index,min,max){
  const ax=positions[index],bx=positions[index+3],cx=positions[index+6];
  if(Math.min(ax,bx,cx)>max.x||Math.max(ax,bx,cx)<min.x)return true;
  const ay=positions[index+1],by=positions[index+4],cy=positions[index+7];
  if(Math.min(ay,by,cy)>max.y||Math.max(ay,by,cy)<min.y)return true;
  const az=positions[index+2],bz=positions[index+5],cz=positions[index+8];
  return Math.min(az,bz,cz)>max.z||Math.max(az,bz,cz)<min.z;
}

export function armorImpact(root,meshes,box,mobile){
  const packing=new Map(),surfaces=[];
  for(const mesh of meshes){
    const surface=classify(mesh.material);
    if(!surface)continue;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    const bounds=mesh.geometry.boundingBox;
    if(bounds.isEmpty()||bounds.getSize(new T.Vector3()).lengthSq()<.024)continue;
    const candidate={joint:mesh.parent,bounds,surface,positions:mesh.geometry.attributes.position.array,
      color:mesh.material.color};
    surfaces.push(candidate);
    packing.set(mesh,candidate);
  }
  const extent=box.getSize(new T.Vector3());
  let drawing,contactBytes=0;
  let clock=0,last=-Infinity,sequence=0;
  return {
    get bytes(){return marksPerBoss*verticesPerMark*9*Float32Array.BYTES_PER_ELEMENT+surfaces.length*192+contactBytes;},
    packed(source,geometry,start,count){
      const surface=packing.get(source);
      if(!surface)return;
      surface.positions=geometry.attributes.position.array.subarray(start*3,(start+count)*3);
    },
    seal(){
      packing.clear();
      contactBytes=0;
      for(const surface of surfaces){
        surface.blocks=buildContactBounds(surface.positions);
        contactBytes+=surface.blocks.byteLength;
      }
    },
    warmLayer(){
      if(!surfaces.length)return;
      drawing??=initLayer(root);
      const {layer,marks}=drawing;
      if(layer.visible)return;
      // Submit one degenerate triangle so the real shader and vertex buffers are ready before combat.
      layer.geometry.setDrawRange(0,3);
      layer.visible=true;
      return ()=>{
        if(marks.some(Boolean))return;
        layer.visible=false;
        layer.geometry.setDrawRange(0,0);
      };
    },
    pose(time){
      clock=time;
      if(drawing)drawing.clock=time;
    },
    stamp(origin,kind,tint,unit){
      const setting=cuts[kind];
      if(!setting||!root.visible||!Number.isFinite(origin?.x)||!Number.isFinite(origin?.z)||
        clock-last<(kind==='light'?.27:.11))return false;
      last=clock;
      root.updateWorldMatrix(true,true);
      const horizontal=new T.Vector3(unit.x-origin.x,0,unit.z-origin.z);
      if(horizontal.lengthSq()<.0025)horizontal.set(0,0,-1).transformDirection(root.matrixWorld);
      horizontal.normalize();
      const modelScale=Math.max(.01,root.scale.y);
      const distance=Math.max(extent.x,extent.z,extent.y)*modelScale+1;
      const aim=new T.Vector3(unit.x,0,unit.z);
      const ray=new T.Ray(new T.Vector3(),horizontal);
      const heights=[[.57,.37,.74],[.47,.64,.28],[.64,.43,.80],[.52,.34,.68]][sequence%4];
      const budget={remaining:mobile?30000:60000};
      let contact;
      for(const height of heights){
        aim.y=root.position.y+(box.min.y+extent.y*height)*modelScale;
        ray.origin.copy(aim).addScaledVector(horizontal,-distance);
        contact=findSurface(root,surfaces,ray,distance,budget);
        if(contact||budget.remaining<=0)break;
      }
      if(!contact)return false;
      const size=Math.min(1.37,Math.max(.65,extent.y*.25));
      const patch=projectSurface(contact,setting[0]*size,setting[1]*size,sequence);
      if(!patch.length)return false;
      const slot=sequence%marksPerBoss;
      if(!drawing)drawing=initLayer(root);
      drawing.layer.visible=true;
      drawing.clock=clock;
      writePatch(drawing,slot,patch);
      const color=drawing.colors[slot];
      color.set(kind==='break'?0xafedff:tint??0xffce8c);
      color.lerp(contact.color,contact.surface==='metal'?.12:.28);
      drawing.marks[slot]={joint:contact.joint,time:clock,power:setting[2],seed:sequence*1.71};
      sequence++;
      return true;
    },
    reset(){
      last=-Infinity;
      sequence=0;
      if(!drawing)return;
      drawing.marks.fill(null);
      drawing.layer.visible=false;
      drawing.layer.geometry.setDrawRange(0,0);
    },
    dispose(){
      if(!drawing)return;
      drawing.layer.removeFromParent();
      drawing.layer.geometry.dispose();
      drawing.layer.material.dispose();
    },
  };
}

function findSurface(root,surfaces,ray,distance,budget){
  const ranked=[];
  const inverse=new T.Matrix4(),boxHit=new T.Vector3(),localRay=new T.Ray();
  let joint;
  for(const surface of surfaces){
    if(!visibleAt(surface.joint,root))continue;
    if(joint!==surface.joint){
      joint=surface.joint;
      inverse.copy(joint.matrixWorld).invert();
      localRay.copy(ray).applyMatrix4(inverse);
    }
    if(!localRay.intersectBox(surface.bounds,boxHit))continue;
    const near=boxHit.applyMatrix4(joint.matrixWorld).distanceTo(ray.origin);
    if(near>distance*1.53)continue;
    ranked.push({surface,near,ray:localRay.clone()});
  }
  ranked.sort((a,b)=>a.near-b.near);
  const cursor=new T.Vector3(),world=new T.Vector3();
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const minimum=new T.Vector3(),maximum=new T.Vector3();
  let contact;
  for(const candidate of ranked){
    const {surface,near,ray:probe}=candidate;
    if(budget.remaining<=0||near>(contact?.depth??Infinity)+.26)break;
    const {positions,joint,blocks}=surface;
    const end=probe.at(Math.max(1,surface.bounds.getSize(world).length()*3+probe.origin.distanceTo(surface.bounds.getCenter(boxHit))),cursor);
    minimum.copy(probe.origin).min(end);
    maximum.copy(probe.origin).max(end);
    for(let start=0,block=0;start+triangleFloats<=positions.length&&budget.remaining>0;start+=blockFloats,block+=6){
      const end=Math.min(start+blockFloats,positions.length,start+budget.remaining*triangleFloats);
      // Culled blocks count toward the same cap as individual triangle checks.
      budget.remaining-=Math.floor((end-start)/triangleFloats);
      if(blocks&&missesContactBounds(blocks,block,minimum,maximum))continue;
      for(let index=start;index+triangleFloats<=end;index+=triangleFloats){
        if(missesTriangle(positions,index,minimum,maximum))continue;
        a.fromArray(positions,index);b.fromArray(positions,index+3);c.fromArray(positions,index+6);
        if(!probe.intersectTriangle(a,b,c,true,cursor))continue;
        const depth=world.copy(cursor).applyMatrix4(joint.matrixWorld).distanceTo(ray.origin);
        const score=depth+(surface.surface==='hide'?.24:surface.surface==='mineral'?.065:0);
        if(depth>distance*1.53||score>=(contact?.score??Infinity))continue;
        contact={...surface,point:cursor.clone(),normal:T.Triangle.getNormal(a,b,c,new T.Vector3()),depth,score};
      }
    }
  }
  return contact;
}

function projectSurface(contact,width,height,sequence){
  const {point,normal,positions,blocks}=contact;
  const rotation=.28+(sequence%3-1)*.36;
  const axis=up.clone().addScaledVector(normal,-up.dot(normal));
  if(axis.lengthSq()<.12)axis.copy(forward).addScaledVector(normal,-forward.dot(normal));
  axis.normalize().applyAxisAngle(normal,rotation);
  const lateral=new T.Vector3().crossVectors(axis,normal).normalize();
  const project=(v,offset)=>{
    offset.copy(v).sub(point);
    return [offset.dot(lateral)/width,offset.dot(axis)/height,offset.dot(normal)/(.18+width*.28)];
  };
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),offset=new T.Vector3(),face=new T.Vector3();
  const size=Math.hypot(width,height,.21),min=point.clone().addScalar(-size),max=point.clone().addScalar(size);
  const patch=[];
  for(let start=0,block=0;start+triangleFloats<=positions.length;start+=blockFloats,block+=6){
    if(blocks&&missesContactBounds(blocks,block,min,max))continue;
    const end=Math.min(start+blockFloats,positions.length);
    for(let index=start;index+triangleFloats<=end;index+=triangleFloats){
      if(missesTriangle(positions,index,min,max))continue;
      a.fromArray(positions,index);b.fromArray(positions,index+3);c.fromArray(positions,index+6);
      if(T.Triangle.getNormal(a,b,c,face).dot(normal)<.45)continue;
      let polygon=[a,b,c].map(v=>({p:v.clone(),uv:project(v,offset)}));
      for(let axis=0;axis<3&&polygon.length;axis++){
        polygon=clip(polygon,axis,1);
        if(polygon.length)polygon=clip(polygon,axis,-1);
      }
      for(let index=1;index<polygon.length-1;index++){
        if(patch.length+3>verticesPerMark)return patch;
        for(const vertex of [polygon[0],polygon[index],polygon[index+1]]){
          patch.push({p:vertex.p.clone().addScaledVector(face,.0008),uv:vertex.uv,face:face.clone()});
        }
      }
    }
  }
  return patch;
}

function clip(polygon,axis,side){
  const result=[];
  let a=polygon[polygon.length-1];
  for(const b of polygon){
    const first=a.uv[axis]*side;
    const next=b.uv[axis]*side;
    if((first<=1)!==(next<=1)){
      const t=(1-first)/(next-first);
      result.push({p:a.p.clone().lerp(b.p,t),uv:a.uv.map((value,index)=>T.MathUtils.lerp(value,b.uv[index],t))});
    }
    if(next<=1)result.push(b);
    a=b;
  }
  return result;
}

function writePatch(drawing,slot,patch){
  const {position,normal,uv}=drawing;
  const start=slot*verticesPerMark;
  for(let index=0;index<verticesPerMark;index++){
    const vertex=patch[index];
    const dst=start+index;
    position.setXYZ(dst,vertex?.p.x??0,vertex?.p.y??0,vertex?.p.z??0);
    normal.setXYZ(dst,vertex?.face.x??0,vertex?.face.y??1,vertex?.face.z??0);
    uv.setXY(dst,vertex?.uv[0]??0,vertex?.uv[1]??0);
  }
  for(const attribute of [position,normal,uv]){
    attribute.addUpdateRange(start*attribute.itemSize,verticesPerMark*attribute.itemSize);
    attribute.needsUpdate=true;
  }
  drawing.layer.geometry.setDrawRange(0,Math.max(drawing.layer.geometry.drawRange.count===Infinity?0:drawing.layer.geometry.drawRange.count,
    start+verticesPerMark));
}
