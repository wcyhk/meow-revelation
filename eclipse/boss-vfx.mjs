import {relicVfx} from './relic-vfx.mjs';
import {feintAttacks} from './boss-feint.mjs';
import {spellAsset,spellEffectName} from './spell-library.mjs';

const aim=(id,duration=1.15)=>({id,placement:'aim',duration});
const line=(id,duration=1.05)=>({id,placement:'line',duration});
const self=(id,duration=1.05)=>({id,placement:'self',duration});
const projectile=id=>({id,placement:'projectile',duration:.82});

// Match the authored visuals to the existing danger shapes. These profiles
// decorate attacks without changing their collision, warning or counter windows.
const moves={
  burst:aim('shockwave'),
  pounce:line('spiral-gale',.83),
  marked:aim('thunder-strike'),
  cross:line('arc-ray',.86),
  ring:aim('astral-convergence'),
  barrage:projectile('arcane-missile'),
  sweep:line('energy-blade-flying-slash',1.14),
  prison:aim('arcane-matrix',1.38),
  spiral:self('energy-vortex',1.32),
  eclipse:{...aim('dark-pillar-burst',1.45),seek:.78},
  summon:aim('magic-barrier',1.35),
  cleave:line('energy-sword-wave'),
  icicles:aim('frost-lance-rain',1.34),
  cinders:line('magma-fissure',1.34),
  web:aim('binding-curse',1.32),
  rally:self('prism-guard',1.35),
  feathers:projectile('electric-magic-arrow-strike'),
  roots:aim('thorn-crown',1.21),
  coins:projectile('shadow-glaive'),
  blink:aim('smoke-puff',.85),
  gravity:aim('darkchain-detonation',1.43),
  lance:line('pulse-beam',.85),
  jaws:line('dark-lightning',1.38),
  toll:aim('energy-burst'),
  gravefan:line('flame-surge'),
  arenaBait:aim('golden-chain-rain',1.30),
  counterCharge:line('plasma-bolt',.82),
  flush:aim('fire-explosion',1.1),
  seal:line('burning-ground',1.32),
  moonSlash:line('thousand-slashes',1.20),
  moonPincer:line('comic-ink-arcs',1.05),
  wardenSummon:aim('astral-gate',1.45),
};

const elements={
  ice:{cross:line('ice-pillar-skill')},
  water:{ring:aim('tidal-surge',1.45)},
  gold:{lance:line('charged-beam')},
};

const warden=[
  {cleave:line('azure-sweep'),eclipse:aim('celestial-arrow-rain',1.45),lance:line('radiant-beam')},
  {cleave:line('comic-ink-arcs'),eclipse:aim('starblade-explosion',1.45),sweep:line('flame-surge')},
  {cleave:line('energy-blade-flying-slash'),eclipse:aim('binding-curse',1.45)},
];

// Relic hunters keep the signature of the corresponding weapon. Restrict the
// enemy variants to effects that do not need a scene pass or a long cinematic.
const hunterSubstitutes={
  'black-hole':'energy-vortex',
  'dimensional-rend':'shadow-glaive',
  'spatial-sweep':'azure-sweep',
  'spatial-smear':'azure-sweep',
  'weapon-smear':'azure-sweep',
  'starblade-cataclysm':'radiant-beam',
  'interactive-ground-fog':'ground-fog',
  'ice-shield-study':'prism-guard',
  'ice-lance-study':'frost-wheel',
  'hellfire-pillar':'magma-fissure',
  'sacred-relic-descent':'golden-chain-rain',
  'hyperdimensional-meteor-arrow':'arcane-arrow-rain',
};
const signatureLanes=new Set(['return','beam','wave','volley']);

const impactAssets={
  pounce:{line:'pulse-beam',area:'wind-vortex'},
  barrage:{area:'arcane-matrix',line:'pulse-beam'},
  sweep:{line:'starblade-cataclysm'},
  spiral:{projectile:'spiral-gale'},
  eclipse:{line:'sustained-arc'},
  cleave:{line:'starblade-cataclysm'},
  cinders:{line:'charged-beam'},
  feathers:{line:'charged-beam'},
  coins:{area:'golden-chain-rain'},
  jaws:{line:'soul-siphon'},
  gravefan:{line:'radiant-beam',projectile:'fireball'},
  summon:{area:'astral-gate'},
  counterCharge:{line:'charged-beam'},
  seal:{line:'sustained-arc'},
  moonSlash:{line:'starblade-cataclysm'},
  moonPincer:{line:'charged-beam'},
};
const mixedShapes={
  pounce:['line','area'],barrage:['projectile','area','line'],spiral:['area','projectile'],eclipse:['area','line'],
  feathers:['projectile','line'],coins:['projectile','area'],gravefan:['line','projectile','area'],moonPincer:['line','area'],
};
const wardenLanes=[
  {cleave:'radiant-beam',eclipse:'radiant-beam'},
  {cleave:'charged-beam',eclipse:'charged-beam',sweep:'starblade-cataclysm'},
  {cleave:'starblade-cataclysm',eclipse:'sustained-arc'},
];

function authoredMove(pattern,phase,spec){
  if(pattern==='relic-signature'){
    const weapon=spec?.relicWeapon;
    const profile=relicVfx[weapon?.id];
    if(!profile)return null;
    const [id,placement]=profile;
    const visual=hunterSubstitutes[id]??id;
    if(placement==='self')return self(visual);
    return signatureLanes.has(weapon.spell.action)?line(visual):aim(visual);
  }
  return (spec?.finalWarden?warden[phase]?.[pattern]:null)
    ??elements[spec?.effect]?.[pattern]??moves[pattern]??null;
}

export function bossEffect(pattern,phase=0,spec=null,shape){
  const profile=authoredMove(pattern,phase,spec);
  if(!profile||!shape)return profile;
  const wardenLane=shape==='line'&&spec?.finalWarden?wardenLanes[phase]?.[pattern]:null;
  const iceCross=shape==='line'&&pattern==='cross'&&spec?.effect==='ice'?'continuous-beam':null;
  const asset=wardenLane??iceCross??impactAssets[pattern]?.[shape]??profile.id;
  return {...profile,id:spellAsset(asset,shape,spec?.effect)};
}

export function bossMoveName(pattern,spec=null,phase=0){
  if(!pattern)return '';
  if(pattern==='relic-signature')return spec?.relicWeapon?.skill??spellEffectName('astral-gate');
  const profile=bossEffect(pattern,phase,spec);
  return profile?spellEffectName(profile.id):'';
}

export function bossMoveNameMap(spec=null,phase=0){
  const allPatterns=[...Object.keys(moves),'relic-signature'];
  return Object.fromEntries(
    allPatterns.map(pattern=>[pattern,bossMoveName(pattern,spec,phase)]).filter(([,name])=>Boolean(name)),
  );
}

const entranceAssets={
  fire:'hellfire-pillar',lightning:'thunder-strike',ice:'ice-pillar-skill',water:'tidal-surge',
  wind:'wind-vortex',poison:'venom-pool',blood:'binding-curse',stone:'dust-devil',gold:'golden-chain-rain',
  light:'prism-parry',root:'thorn-crown',feather:'billowing-airburst',void:'astral-gate',
};
const transformationAssets={
  fire:'magma-fissure',lightning:'energy-burst',ice:'ice-shatter',water:'astral-convergence',
  wind:'billowing-airburst',poison:'darkchain-detonation',blood:'darkchain-detonation',
  stone:'shockwave',gold:'energy-burst',light:'revival-bloom',root:'thorn-crown',
};
const wardenTransformations=['prism-parry','starblade-explosion','darkchain-detonation'];

export function bossCueProfile(spec,event,phase=0){
  const {effect,tint}=event==='entrance'?(spec.entrance??spec):spec;
  const id=event==='defeat'?'smoke-puff':event==='phase'
    ?(spec.finalWarden?wardenTransformations[phase]:transformationAssets[effect])??'astral-convergence'
    :entranceAssets[effect]??'astral-gate';
  return {id,effect,tint,duration:event==='entrance'?1.22:event==='phase'?1.08:.78};
}

export function bossEffectShapes(pattern,profile){
  return mixedShapes[pattern]??[profile.placement==='aim'||profile.placement==='self'?'area':profile.placement];
}

export function bossWarmEffects(specs,floor){
  const effects=new Set();
  const tribunal=floor===95;
  for(const spec of specs){
    const phase=spec.phases?.length?1:0;
    const openings=spec.attacks?.slice(0,tribunal?3:2)??[];
    for(const pattern of [...openings,spec.finishing]){
      const profile=bossEffect(pattern,phase,spec);
      if(profile)for(const shape of bossEffectShapes(pattern,profile))effects.add(bossEffect(pattern,phase,spec,shape).id);
    }
    if(tribunal&&phase){
      const cue=bossCueProfile(spec,'phase',phase);
      effects.add(spellAsset(cue.id,'area',cue.effect));
    }
  }
  if(tribunal){
    // Warm the bait strike, tablet reactions and overlapping room hazards.
    effects.add(bossEffect('arenaBait',1,specs[0],'area').id);
    for(const id of ['prism-parry','arc-ray','ice-shatter','shockwave','thunder-strike',
      'wind-vortex','magma-fissure','sustained-arc'])effects.add(id);
  }
  return effects;
}

export function bossEffectsFor(spec){
  const patterns=new Set([...(spec.attacks??[]),...feintAttacks(spec),spec.finishing,spec.lastFinishing,spec.reinforcementMove,
    'arenaBait','counterCharge','flush','seal']);
  if(spec.relicWeapon)patterns.add('relic-signature');
  if(spec.finalWarden){
    patterns.add('moonSlash');
    patterns.add('moonPincer');
    patterns.add('wardenSummon');
  }
  const effects=new Set();
  const phases=spec.finalWarden?[0,1,2]:[0];
  for(const pattern of patterns){
    for(const phase of phases){
      const effect=bossEffect(pattern,phase,spec);
      if(effect)for(const shape of bossEffectShapes(pattern,effect))effects.add(bossEffect(pattern,phase,spec,shape).id);
    }
  }
  effects.add(bossCueProfile(spec,'entrance').id);
  effects.add(bossCueProfile(spec,'defeat').id);
  if(spec.phases?.length)for(const phase of phases)effects.add(bossCueProfile(spec,'phase',phase).id);
  return [...effects];
}
