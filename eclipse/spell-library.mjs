import {effects,loaders} from './vendor/00gamedevs/catalogue.mjs';
import {nativeWeaponLoader} from './native-weapon-effects.mjs';
import {createBattleFlameFlow,createBattleFog} from './combat-library-effects.mjs';
import {language,t} from './locale.mjs';

export const spellAssets=new Map(effects.map(effect=>[effect.id,{...effect,source:'00gamedevs'}]));

export function spellEffectName(id,fallback=''){
  const entry=spellAssets.get(id);
  if(!entry?.name)return fallback;
  if(language==='en')return entry.name.en??entry.name.zh??fallback;
  if(language==='ja')return entry.name.ja??entry.name.en??entry.name.zh??fallback;
  return t(entry.name.zh??entry.name.en??fallback);
}

const loadBattleEffect=(id,adapt)=>async()=>{
  const {default:create}=await loaders[id]();
  return {default:options=>adapt(create,options)};
};
const authoredFlights=new Set(['ice-lance-study','flame-magic-bolt']);
const attachedTrails=new Set(['weapon-smear','spatial-smear']);
export const spellLoaders={
  ...loaders,
  ...Object.fromEntries([...authoredFlights,'spatial-smear'].map(id=>[id,()=>nativeWeaponLoader(id)])),
  'anime-flame-shield':loadBattleEffect('anime-flame-shield',createBattleFlameFlow),
  'interactive-ground-fog':loadBattleEffect('interactive-ground-fog',createBattleFog),
};

const materials={
  fire:     ['fire-explosion','radiant-beam','fireball'],
  lightning:['thunder-strike','arc-ray','electric-magic-arrow-strike'],
  ice:      ['ice-shatter','pulse-beam','frost-wheel'],
  water:    ['tidal-surge','continuous-beam','plasma-bolt'],
  wind:     ['wind-vortex','charged-beam','spiral-gale'],
  poison:   ['venom-pool','venom-stream','plasma-bolt'],
  blood:    ['binding-curse','soul-siphon','shadow-glaive'],
  stone:    ['magma-fissure','pulse-beam','frost-wheel'],
  gold:     ['golden-chain-rain','radiant-beam','arcane-missile'],
  light:    ['energy-burst','radiant-beam','arcane-missile'],
  frost:    ['ice-shatter','pulse-beam','frost-wheel'],
  root:     ['thorn-crown','soul-siphon','arcane-missile'],
  feather:  ['billowing-airburst','charged-beam','electric-magic-arrow-strike'],
  void:     ['astral-convergence','sustained-arc','shadow-glaive'],
};

export function spellAsset(id,shape,element){
  if(shape==='authored-flight'&&authoredFlights.has(id)||shape==='attached'&&attachedTrails.has(id))return id;
  if(shape==='area'&&(id==='impact-frame'||id==='anime-flame-shield'))return id;
  const chosen=id;
  const asset=spellAssets.get(chosen);
  const [area,line,projectile]=materials[element]??materials.void;
  if(!asset||!spellLoaders[chosen]||asset.type!=='scene-object')return shape==='line'?line:shape==='projectile'?projectile:area;
  if(shape==='line'){
    return asset.methods.includes('setEndpoints')&&asset.category==='beam'||asset.methods.includes('setSweepPath')?chosen:line;
  }
  if(shape==='projectile'){
    return asset.category==='projectile'&&asset.playback==='continuous'&&asset.methods.includes('setDirection')?chosen:projectile;
  }
  if(shape==='area'&&(asset.category==='projectile'||asset.category==='beam'||asset.methods.includes('attachWeapon')))return area;
  return chosen;
}

export function threatSpellGeometry({kind,x,z,radius,width,angle=0}){
  const height=.42;
  if(kind==='line'){
    const dx=Math.cos(angle)*radius/2,dz=Math.sin(angle)*radius/2;
    return {shape:'line',from:{x:x-dx,y:height,z:z-dz},to:{x:x+dx,y:height,z:z+dz},radius:width,angle};
  }
  if(kind==='cone'){
    return {shape:'line',from:{x,y:height,z},to:{x:x+Math.cos(angle)*radius,y:height,z:z+Math.sin(angle)*radius},
      radius:Math.max(.55,radius*Math.sin(width)),angle};
  }
  return {shape:'area',from:{x,y:.055,z},radius,angle};
}
