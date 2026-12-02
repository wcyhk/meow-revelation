import {relicVfx} from './relic-vfx.mjs';
import {feintAttacks} from './boss-feint.mjs';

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
  water:{ring:aim('tidal-surge')},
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

export function bossEffect(pattern,phase=0,spec=null){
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
      if(effect)effects.add(effect.id);
    }
  }
  return [...effects];
}
