// Shared movement compensation and boss transformation lock constants.
export const verticalMoveScale = 1.38;
export const defaultBossTransformDuration = 1.15;

export const idleInput = Object.freeze({
  x: 0, z: 0, dodge: false, dodgeDirection: null, spell: false, interact: false,
  strike: false, attackPresses: 0, strikeHeld: false, strikeCancelled: true,
  aim: null, spellAim: null,
});

export function isBossTransforming(enemies) {
  return Array.isArray(enemies) && enemies.some(unit => unit.hp > 0 && Boolean(unit.phaseChange));
}

export function lockHeroDuringTransform(hero, buffered, minInvulnerable = .25) {
  if (buffered) {
    buffered.dodge = buffered.spell = buffered.strike = 0;
    buffered.dodgeDirection = buffered.spellAim = null;
  }
  if (hero) {
    hero.invulnerable = Math.max(hero.invulnerable ?? 0, minInvulnerable);
  }
}

export function beginBossTransform(unit, primary, hero, buffered) {
  const cinematicDuration = primary ? (unit.spec?.phaseTransition?.[unit.bossPhase - 1] ?? 0) : 0;
  const duration = cinematicDuration || defaultBossTransformDuration;
  const cinematic = cinematicDuration > 0;
  const change = {phase: unit.bossPhase, duration, elapsed: 0, progress: 0, cinematic};
  unit.phaseChange = change;
  unit.phaseGuard = duration + .91;
  if (unit.attack) unit.attack.interrupted = true;
  unit.attack = unit.motion = unit.reaction = null;
  unit.kx = unit.kz = unit.move = 0;
  lockHeroDuringTransform(hero, buffered, duration + .25);
  if (hero) {
    hero.slash = null;
    hero.rolling = 0;
    hero.link = null;
  }
  return change;
}
