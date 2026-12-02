import * as T from '../three.min.mjs';

const toe=new T.Vector3();
const point=new T.Vector3();
const up=new T.Vector3();
const bounds=new T.Box3();
const clamp=T.MathUtils.clamp;
const old=new WeakMap();
const airborneAttackLift=new WeakMap();
const steps={
  heavy:{stride:.27,lift:.10,flex:.46,twist:.09},
  biped:{stride:.38,lift:.19,flex:.67,twist:.21},
  quadruped:{stride:.34,lift:.17,flex:.71,twist:.11},
  multilegged:{stride:.21,lift:.12,flex:.47,twist:.075},
};

export function easeAirborneAttackLift(model,wind,strike,dt){
  const target=wind*.13-strike*.19;
  const lift=T.MathUtils.damp(airborneAttackLift.get(model)??target,target,15,Math.max(.001,dt??1/60));
  airborneAttackLift.set(model,lift);
  return lift;
}

// Locate each sole in the sculpt's own space before a rigid draw batch moves its meshes.
export function captureBossFooting(root,legs){
  const soles=[];
  root.updateMatrixWorld(true);
  for(const hip of legs??[]){
    bounds.setFromObject(hip);
    if(bounds.isEmpty())continue;
    const ankle=hip.children.filter(child=>child.isGroup&&child.position.y<-.1)
      .sort((a,b)=>a.position.y-b.position.y)[0]??hip;
    ankle.worldToLocal(toe.set((bounds.min.x+bounds.max.x)*.5,bounds.min.y,(bounds.min.z+bounds.max.z)*.5));
    const bindHeight=heightFromRoot(point.copy(toe),ankle,root,true);
    soles.push({hip,ankle,anchor:toe.clone(),side:Math.sign(hip.position.x)||1,height:hip.position.y,bindHeight,
      depth:hip.position.z,hipRest:hip.rotation.clone(),ankleRest:ankle.rotation.clone()});
  }
  return soles;
}

export function bossStep(phase){
  const step=((phase%(Math.PI*2))+Math.PI*2)%(Math.PI*2)/(Math.PI*2);
  if(step<.59)return {plant:true,pass:1-2*step/.59,raise:0};
  const carry=(step-.59)/.41;
  return {plant:false,pass:-Math.cos(Math.PI*carry),raise:Math.sin(Math.PI*carry)};
}

function heightFromRoot(vector,joint,root,translation){
  for(let bone=joint;bone&&bone!==root;bone=bone.parent){
    vector.multiply(bone.scale).applyQuaternion(bone.quaternion);
    if(translation)vector.add(bone.position);
  }
  return vector.multiply(root.scale).applyQuaternion(root.quaternion).y;
}

export function poseBossGround(model,{travel,step,wind,strike,turn,thrust,sweep,crush,stagger,fall,dt}){
  const {footing,root,body,head,arms=[]}=model;
  if(!footing?.length||!body||fall>.40)return;
  const family=model.entry?.family;
  const quadruped=footing.length===4;
  const multilegged=footing.length>4;
  const heavy=model.pattern==='slam'||model.pattern==='bulwark'||family==='turtle'||family==='ogre';
  const style=multilegged?steps.multilegged:quadruped&&!heavy?steps.quadruped:heavy?steps.heavy:steps.biped;
  const effort=clamp(travel,0,1)*(1-Math.max(wind,strike)*.78)*(1-stagger*.46);
  const bracing=clamp(wind*.63+strike*.8+stagger*.45,0,1);
  const assault=thrust?1:sweep?.62:crush?.32:0;
  const pivot=clamp(turn,-.8,.8);
  const lunge=strike*assault;
  const transfer=Math.sin(step)*effort;
  body.rotation.x+=wind*(crush?-.18:.07)+lunge*.25-stagger*.17+transfer*(quadruped?.055:.03);
  body.rotation.y+=pivot*.29+(sweep?strike*.48-wind*.30:thrust?strike*.19:wind*.07)+transfer*style.twist*.37;
  body.rotation.z+=transfer*style.twist*.66+lunge*.13-bracing*.05;
  let bottom=Infinity,bindDepth=0;
  for(let index=0;index<footing.length;index++){
    const sole=footing[index], {hip,ankle,anchor,side,height,depth,hipRest,ankleRest}=sole;
    const reach=quadruped?Math.sign(depth)||1:side;
    const swing=quadruped?(reach===side?0:Math.PI):
      multilegged?(index%2)*Math.PI+Math.floor(index/2)*.44:index*Math.PI;
    const gait=bossStep(step+swing);
    const carry=gait.raise*effort;
    const shift=lunge*.27-wind*.12;
    const lower=bracing*(crush?.12:heavy?.082:.057);
    hip.position.y=height+carry*style.lift-lower;
    hip.rotation.x=hipRest.x+gait.pass*effort*style.stride+reach*shift-bracing*.08;
    hip.rotation.z=hipRest.z-side*(bracing*.13+carry*.034)+pivot*.09;
    hip.rotation.y=hipRest.y+side*(.026+lunge*.10)+pivot*.14;
    if(ankle!==hip){
      ankle.rotation.x=ankleRest.x-gait.pass*effort*.16-carry*style.flex+bracing*.26+reach*lunge*.14;
      ankle.rotation.y=ankleRest.y+side*carry*.043;
      ankle.rotation.z=ankleRest.z+side*(bracing*.055-carry*.06);
    }
    sole.contact=heightFromRoot(point.copy(anchor),ankle,root,true);
    bindDepth=Math.min(bindDepth,sole.bindHeight);
    if(gait.plant||effort<.22)bottom=Math.min(bottom,sole.contact);
  }
  // Plant oversized sculpts from their actual bind soles before correcting the animated weight shift.
  const settle=1-T.MathUtils.smoothstep(fall,.10,.40);
  root.position.y-=bindDepth*root.scale.y*settle;
  const groundScale=Math.max(1,root.scale.y);
  const target=Number.isFinite(bottom)?clamp(-bottom-root.position.y+.023,-.16*groundScale,.27*groundScale):0;
  const correction=T.MathUtils.damp(old.get(model)??target,target,25,Math.max(.001,dt??1/60));
  old.set(model,correction);
  root.position.y+=correction*settle;
  // Long chassis keep their damped weight shift; the individual hips absorb the remaining ground contact.
  const softFloor=-.026;
  for(const {hip,contact} of footing){
    const penetration=softFloor-contact-root.position.y;
    if(penetration<=0)continue;
    const vertical=heightFromRoot(up.set(0,1,0),hip.parent,root,false);
    if(vertical>.1)hip.position.y+=Math.min(.46,penetration/vertical)*settle;
  }
  if(head){
    head.rotation.x+=bracing*.13-lunge*.21;
    head.rotation.y=-pivot*.34-(sweep?strike*.22:0);
  }
  if(arms.length===2){
    const first=arms[0],second=arms[1];
    first.rotation.y=-pivot*.19+wind*.22-lunge*.39;
    second.rotation.y=pivot*.22-wind*.28+lunge*.24;
    const counter=Math.cos(step)*effort*(heavy?.078:.16);
    first.rotation.x-=counter;
    second.rotation.x+=counter;
  }
}
