import {effects,loaders} from './vendor/00gamedevs/catalogue.mjs';
import {nativeWeaponLoader} from './native-weapon-effects.mjs';
import {createBattleFlameFlow,createBattleFog} from './combat-library-effects.mjs';

export const auroraLeviathan='chiro-aurora-leviathan';
export const solarLotus='chiro-solar-lotus';
export const cryoDendriteNova='chiro-cryo-dendrite-nova';
export const prismCathedral='chiro-prism-cathedral';
export const mercuryHydra='chiro-mercury-hydra';
export const chronoFracture='chiro-chrono-fracture';
export const sandDjinn='chiro-sand-djinn';
export const abyssalSporeBloom='chiro-abyssal-spore-bloom';
export const orbitalLance='chiro-orbital-lance';
export const bansheeRequiem='chiro-banshee-requiem';
export const chiroForRelic={
  qilin:auroraLeviathan,flameblade:solarLotus,frostlute:cryoDendriteNova,
  'lotus-fish':prismCathedral,snake:mercuryHydra,'treasure-staff':chronoFracture,
  'dragon-fish':sandDjinn,'venom-cane':abyssalSporeBloom,'bat-cane':bansheeRequiem,
};
const chiroEffects=[
  [auroraLeviathan,'Aurora Leviathan','極光巨鯨','極光の巨鯨','tidal-surge',.34,1.94,()=>import('./vendor/chiro-vfx/aurora-leviathan.mjs')],
  [solarLotus,'Solar Lotus','日珥火蓮','紅炎の蓮','hellfire-pillar',.45,1.94,()=>import('./vendor/chiro-vfx/solar-lotus.mjs')],
  [cryoDendriteNova,'Cryo Dendrite Nova','晶枝霜爆','氷晶の炸裂','ice-shatter',.45,1.94,()=>import('./vendor/chiro-vfx/cryo-dendrite-nova.mjs')],
  [prismCathedral,'Prism Cathedral','稜鏡聖堂','プリズムの聖堂','sacred-relic-descent',3.22,1.14,()=>import('./vendor/chiro-vfx/prism-cathedral.mjs')],
  [mercuryHydra,'Mercury Hydra','水銀三頭蛇','水銀のヒュドラ','venom-pool',2.52,1.18,()=>import('./vendor/chiro-vfx/mercury-hydra.mjs')],
  [chronoFracture,'Chrono Fracture','時序裂變','時の亀裂','arcane-matrix',3.27,1.13,()=>import('./vendor/chiro-vfx/chrono-fracture.mjs')],
  [sandDjinn,'Sand Djinn','沙暴巨靈','砂嵐の巨霊','shockwave',2.28,1.23,()=>import('./vendor/chiro-vfx/sand-djinn.mjs')],
  [abyssalSporeBloom,'Abyssal Spore Bloom','深淵孢華','深淵の胞子','venom-pool',2.02,1.28,()=>import('./vendor/chiro-vfx/abyssal-spore-bloom.mjs')],
  [orbitalLance,'Orbital Lance','天軌光槍','軌道光槍','starblade-explosion',1.56,1.45,()=>import('./vendor/chiro-vfx/orbital-lance.mjs')],
  [bansheeRequiem,'Banshee Requiem','幽魂安魂曲','亡霊の鎮魂歌','energy-vortex',1.94,1.36,()=>import('./vendor/chiro-vfx/banshee-requiem.mjs')],
].map(([id,title,zh,ja,fallback,seek,duration,load])=>({
  id,title,name:{en:title,zh,ja},type:'scene-object',category:'area',playback:'one-shot',
  methods:[],source:'chiro-vfx',fallback,animation:{seek,duration,speed:3.15},load,
}));
export const spellAssets=new Map([
  ...effects.map(effect=>[effect.id,{...effect,source:'00gamedevs'}]),
  ...chiroEffects.map(effect=>[effect.id,effect]),
]);
function loadAtlasEffect(load){
  return async()=>{
    const effect=await load();
    await effect.ready;
    return effect;
  };
}
const loadBattleEffect=(id,adapt)=>async()=>{
  const {default:create}=await loaders[id]();
  return {default:options=>adapt(create,options)};
};
const authoredFlights=new Set(['ice-lance-study','flame-magic-bolt']);
const attachedTrails=new Set(['weapon-smear','spatial-smear']);
export const spellLoaders={
  ...loaders,
  ...Object.fromEntries(chiroEffects.map(({id,load})=>[id,loadAtlasEffect(load)])),
  ...Object.fromEntries([...authoredFlights,'spatial-smear'].map(id=>[id,()=>nativeWeaponLoader(id)])),
  'anime-flame-shield':loadBattleEffect('anime-flame-shield',createBattleFlameFlow),
  'interactive-ground-fog':loadBattleEffect('interactive-ground-fog',createBattleFog),
};

const materials={
  fire:     ['fire-explosion','radiant-beam','fireball'],
  lightning:['thunder-strike','arc-ray','electric-magic-arrow-strike'],
  ice:      ['ice-shatter','pulse-beam','ice-shard'],
  water:    ['tidal-surge','continuous-beam','plasma-bolt'],
  wind:     ['wind-vortex','charged-beam','spiral-gale'],
  poison:   ['venom-pool','venom-stream','plasma-bolt'],
  blood:    ['binding-curse','soul-siphon','shadow-glaive'],
  stone:    ['magma-fissure','pulse-beam','frost-wheel'],
  gold:     ['golden-chain-rain','radiant-beam','arcane-missile'],
  light:    ['energy-burst','radiant-beam','arcane-missile'],
  frost:    ['ice-shatter','pulse-beam','ice-shard'],
  root:     ['thorn-crown','soul-siphon','ice-shard'],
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
