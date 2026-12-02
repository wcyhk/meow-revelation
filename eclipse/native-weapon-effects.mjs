import * as T from '../three.min.mjs';

const weaponEffects={
  'sky-halberd':['flame-magic-bolt'],
  'glacier-sword':['ice-lance-study'],
  'seven-blade':['weapon-smear'],
  'han-spear':['spatial-smear'],
};
const bladeTips={
  // Measured from the centre blade and the upper needle in the forge.
  'seven-blade':[-.086,1.126,0],
  'han-spear':[-.012,.606,0],
};
export const nativeRelicEffects=weaponId=>weaponEffects[weaponId]??[];

export function playNativeShot(view,id,from,to,radius,tint,seconds,primary=true){
  return view.libraryCast?.(id,'authored-flight',from,radius,tint,undefined,
    {target:to,travelSeconds:seconds,duration:seconds+.66,primary});
}

export function playRelicBladeTrail(game,duration){
  const weaponId=game.weapon.id, tip=bladeTips[weaponId];
  const equipped=game.heroVisual?.weapon;
  if(!tip||equipped?.id!==weaponId||!equipped.model.parent)return false;
  return game.view.libraryCast(weaponEffects[weaponId][0],'attached',game.hero,2.60,game.weapon.tone,game.weapon.element,
    {duration,socket:equipped.model,bladeBase:equipped.anchor,bladeTip:tip,
      active:()=>game.heroVisual?.weapon===equipped&&!!equipped.model.parent});
}

const defaultStart=new T.Vector3(0,.8,0);
const defaultEnd=new T.Vector3(2.8,.8,0);
const horizontal=new T.Vector3(1,0,0);

function createFlameShot(Fireball,options={}){
  const group=new T.Group();
  group.name='flame-magic-bolt';
  const scale=T.MathUtils.clamp((options.size??1)*1.75,.50,1.12);
  const cast=new Fireball({quality:(options.detail??.75)<.6?'low':'medium'});
  group.add(cast.group);
  group.scale.setScalar(scale);
  const camera=new T.Vector3(0,3,9.6), start=new T.Vector3(), direction=new T.Vector3();
  function setFlight(from,to,seconds=.24){
    group.position.set(0,0,0);
    group.quaternion.identity();
    start.copy(from).divideScalar(scale);
    direction.subVectors(to,from);
    const length=direction.length();
    if(length<.0001){cast.cancel();return;}
    const maxRange=length/scale;
    cast.launch(start,direction.divideScalar(length),{
      maxRange,speed:maxRange/Math.max(.12,seconds),castDuration:0,impactDuration:.60,
      groundY:(Math.min(from.y,to.y)-.12)/scale,arcHeight:0,
    });
  }
  setFlight(defaultStart,defaultEnd);
  return {
    group,setFlight,
    update(dt){cast.step(dt,camera);},
    setCameraPosition(point){group.worldToLocal(camera.copy(point));},
    reset(){setFlight(defaultStart,defaultEnd);},
    dispose(){cast.dispose();group.removeFromParent();},
    get finished(){return cast.state==='done';},
  };
}

// The licensed lance starts at x=-1.8, y=1.5 at .8 s and reaches
// x=2.6 at 1.5 s. Warp its placement and cue times, keeping the source animation.
const iceStart=-1.8, iceLength=4.4, iceHeight=1.5;
const iceLaunch=.8, iceImpact=1.5;
function createIceShot(create,options={}){
  const group=new T.Group();
  group.name='ice-lance-study';
  const effect=create({...options,size:T.MathUtils.clamp((options.size??1)*1.25,.46,.88)});
  group.add(effect.group);
  const axis=new T.Vector3(), anchor=new T.Vector3();
  let elapsed=0, flight=.30;
  function setFlight(from,to,seconds=.30){
    axis.subVectors(to,from);
    const length=axis.length();
    if(length<.0001){effect.seek(effect.duration);return;}
    elapsed=0;
    flight=Math.max(.016,seconds);
    effect.seek(iceLaunch);
    const size=effect.group.scale.x;
    group.scale.set(length/(iceLength*size),1,1);
    group.quaternion.setFromUnitVectors(horizontal,axis.divideScalar(length));
    anchor.set(iceStart*size,iceHeight*size,0).multiply(group.scale).applyQuaternion(group.quaternion);
    group.position.copy(from).sub(anchor);
  }
  setFlight(defaultStart,defaultEnd);
  return {
    group,setFlight,
    update(dt){
      elapsed+=dt;
      const seek=elapsed<flight
        ?T.MathUtils.lerp(iceLaunch,iceImpact,elapsed/flight):iceImpact+(elapsed-flight)*4.7;
      effect.seek(seek);
    },
    reset(){setFlight(defaultStart,defaultEnd);},
    dispose(){effect.dispose();group.removeFromParent();},
    get finished(){return effect.finished;},
  };
}

export async function nativeWeaponLoader(id){
  switch(id){
    case 'flame-magic-bolt': {
      const {HyperdimensionalSoulFireballVFX}=await import('./vendor/00gamedevs/flame-magic-bolt.mjs');
      return {default:options=>createFlameShot(HyperdimensionalSoulFireballVFX,options)};
    }
    case 'ice-lance-study': {
      const {default:create}=await import('./vendor/00gamedevs/ice-lance-study.mjs');
      return {default:options=>createIceShot(create,options)};
    }
    case 'spatial-smear': {
      const {default:create}=await import('./vendor/00gamedevs/spatial-smear.mjs');
      return {default:options=>{
        const effect=create(options);
        // Retain the authored moving ribbons without a second full-screen capture.
        effect.group.traverse(part=>{if(part.material?.transmission>0)part.material.visible=false;});
        return effect;
      }};
    }
  }
}
