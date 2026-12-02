import {chiroForRelic} from './spell-library.mjs';

// Each primary effect belongs to one relic. Lane effects use the cast direction;
// land effects start at the first real impact, or at the aimed spot on a miss.
export const relicVfx = {
  tiger: ['spiral-gale','lane'], dragon: ['thunder-strike','land'],
  phoenix: ['flame-surge','aim'], turtle: ['ice-shield-study','self'],
  qilin: ['black-hole','aim'], flameblade: ['hellfire-pillar','aim'],
  stormbow: ['electric-magic-arrow-strike','lane'], windhalberd: ['wind-vortex','aim'],
  frostlute: ['frost-lance-rain','aim'], chakra: ['energy-vortex','aim'],
  reaper: ['shadow-glaive','lane'], bell: ['shockwave','land'],
  fangs: ['comic-ink-arcs','land'], cannon: ['billowing-airburst','land','impact-frame'],
  'sam-in': ['spatial-sweep','self'], 'true-seven': ['thousand-slashes','aim'],
  'fox-doll': ['arc-ray','lane'], 'thunder-pearl': ['energy-burst','land'],
  'snow-doll': ['ground-fog','aim'], 'han-spear': ['spatial-smear','self'],
  'kunoichi-claw': ['binding-curse','land'], 'sky-halberd': ['flame-magic-bolt','lane'],
  'glacier-sword': ['ice-lance-study','lane'], 'snow-axe': ['frost-wheel','lane'],
  'sky-dragon-staff': ['prism-guard','self','prism-parry'],
  'treasure-staff': ['arcane-matrix','aim'], 'red-corporal': ['ice-pillar-skill','aim'],
  'blue-corporal': ['frost-field','aim','ground-freeze-study'], 'blood-axe': ['soul-siphon','lane','smoke-column'],
  'wave-wheel': ['pulse-beam','lane'], 'thunder-sword': ['continuous-beam','lane'],
  'oni-bow': ['arcane-arrow-rain','aim'], 'moon-kukri': ['azure-sweep','self'],
  'dragon-kukri': ['burning-ground','aim','fire-vortex'], 'kali-wheel': ['plasma-bolt','lane'],
  'turtle-bow': ['dust-devil','lane'], 'venom-cane': ['venom-pool','land'],
  'yama-cane': ['astral-gate','aim'], 'bat-cane': ['dark-lightning','aim'],
  'skanda-kukri': ['venom-stream','lane'], 'ice-orb': ['ice-shatter','land'],
  'fire-orb': ['fireball','lane'], 'spark-orb': ['sustained-arc','lane'],
  'earth-beads': ['meteor-strike','aim','doomsday-meteor'], 'lotus-beads': ['healing-field','self'],
  'shiva-trident': ['charged-beam','lane'], 'dragon-fish': ['tidal-surge','lane'],
  'lotus-fish': ['verdant-restoration','self'], goumang: ['thorn-crown','aim','painterly-grass'],
  xuanming: ['ice-shard','lane'], 'red-bow': ['fire-explosion','land','burning-ground'],
  'blood-sword': ['soul-siphon','lane'], 'cursed-cane': ['dimensional-rend','aim'],
  'golden-orb': ['radiant-beam','lane'], 'ice-talisman': ['magic-barrier','aim'],
  'rushou-cane': ['smoke-puff','land'], 'zhurong-axe': ['magma-fissure','aim'],
  'vritra-spear': ['golden-chain-rain','aim'], snake: ['quicksand-seal','aim'],
  'emperor-rod': ['dark-pillar-burst','aim'], 'western-rifle': ['arcane-missile','lane'],
  'seven-blade': ['weapon-smear','self','energy-blade-flying-slash'], 'sniper-crossbow': ['starblade-cataclysm','lane'],
  'lion-crossbow': ['celestial-arrow-rain','aim'], airavata: ['sacred-relic-descent','aim','revival-bloom'],
  hundun: ['darkchain-detonation','aim','interactive-ground-fog'], qiongqi: ['energy-sword-wave','lane'],
  taotie: ['starblade-explosion','aim'], taowu: ['astral-convergence','aim'],
  'nether-box': ['aegis-weave','aim'], 'nether-bow': ['hyperdimensional-meteor-arrow','aim'],
  'nether-sword': ['rolling-fireburst','aim','anime-flame-shield'],
  'nether-halberd': ['steam-jet','aim'],
};

export const sharedVfx = {
  'spell-indicator-circle':'頭目圓圈或環形預警',
  'spell-indicator-sector':'頭目扇形預警',
  'spell-indicator-rectangle':'頭目直線預警',
  'lightning-fire-tornado':'薪火裁決終極合招「雷火逐魂」',
};

export const practiceHighlights=['nether-bow','seven-blade','earth-beads'];

export function practiceRelicForEffect(effect){
  const entries=Object.entries(relicVfx);
  return Object.entries(chiroForRelic).find(([,asset])=>asset===effect)?.[0]
    ??entries.find(([,config])=>config[0]===effect)?.[0]
    ??entries.find(([,config])=>config[2]===effect)?.[0];
}

export function relicVfxRadius(weapon){
  return weapon.spell?.radius??Math.min(4,weapon.range??3);
}
