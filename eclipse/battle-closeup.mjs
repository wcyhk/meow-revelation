import * as T from '../three.min.mjs';

const offset=new T.Vector3();
const forward=new T.Vector3();
export const slowMotionRate=.42;

export function battleCloseupMix(shot){
  if(!shot)return 0;
  const progress=shot.age/shot.duration;
  return T.MathUtils.smoothstep(progress,0,.25)*(1-T.MathUtils.smoothstep(progress,.62,1));
}

export function frameBattleCloseup(camera,shot,wideZoom,mix){
  const {subject,height,downed}=shot;
  const pose=T.MathUtils.smoothstep(subject.reaction?.age??0,.05,.40);
  offset.set(subject.x,height*T.MathUtils.lerp(downed?.44:.56,.26,pose),subject.z);
  offset.sub(camera.position);
  forward.set(0,0,-1).applyQuaternion(camera.quaternion);
  camera.position.addScaledVector(offset,mix).addScaledVector(forward,-offset.dot(forward)*mix);
  const zoom=Math.min(
    (camera.right-camera.left)/Math.max(2.9,height*.73),
    (camera.top-camera.bottom)/Math.max(3.5,height*.88),
    downed?2.8:2.3,
  );
  return T.MathUtils.lerp(wideZoom,Math.max(wideZoom,zoom),mix);
}
