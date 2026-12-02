import {effects,loaders} from './vendor/00gamedevs/catalogue.mjs';

export const auroraLeviathan='chiro-aurora-leviathan';
export const solarLotus='chiro-solar-lotus';
export const cryoDendriteNova='chiro-cryo-dendrite-nova';
const chiroEffects=[
  [auroraLeviathan,'Aurora Leviathan','tidal-surge'],
  [solarLotus,'Solar Lotus','hellfire-pillar'],
  [cryoDendriteNova,'Cryo Dendrite Nova','ice-shatter'],
].map(([id,title,fallback])=>({id,title,type:'scene-object',category:'area',playback:'one-shot',
  methods:[],source:'chiro-vfx',fallback}));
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
export const spellLoaders={
  ...loaders,
  [auroraLeviathan]:loadAtlasEffect(()=>import('./vendor/chiro-vfx/aurora-leviathan.mjs')),
  [solarLotus]:loadAtlasEffect(()=>import('./vendor/chiro-vfx/solar-lotus.mjs')),
  [cryoDendriteNova]:loadAtlasEffect(()=>import('./vendor/chiro-vfx/cryo-dendrite-nova.mjs')),
};

const remapped={
  'impact-frame':'energy-burst',
  'interactive-ground-fog':'ground-fog',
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
  const chosen=remapped[id]??id;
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
