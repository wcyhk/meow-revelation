import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {beginBossTransform,defaultBossTransformDuration,idleInput,isBossTransforming,lockHeroDuringTransform,verticalMoveScale} from '../eclipse/boss-transform.mjs';
import {wardenShotMix} from '../eclipse/warden-transformation.mjs';

assert.equal(verticalMoveScale,1.38,'vertical speed compensates for the 2.5D orthographic camera pitch');
assert.ok(verticalMoveScale>1.25,'vertical movement feels noticeably faster than uncompensated Z motion');
assert.equal(Object.isFrozen(idleInput),true);
assert.deepEqual(
  {x:idleInput.x,z:idleInput.z,dodge:idleInput.dodge,spell:idleInput.spell,strike:idleInput.strike,interact:idleInput.interact,attackPresses:idleInput.attackPresses},
  {x:0,z:0,dodge:false,spell:false,strike:false,interact:false,attackPresses:0},
);

// General boss transformation: invulnerable, no cinematic camera close-up, player locked & invulnerable.
const regularBoss={hp:500,bossPhase:1,phaseGuard:0,attack:{interrupted:false},motion:{},reaction:{},kx:3,kz:-2,move:1,spec:{name:'Regular Boss'}};
const hero={invulnerable:0,slash:{active:true},rolling:.22,link:{pending:true}};
const buffered={dodge:.3,spell:.4,strike:.2,dodgeDirection:[1,0],spellAim:{drag:{x:1,y:0}}};

assert.equal(isBossTransforming([regularBoss]),false);
const regChange=beginBossTransform(regularBoss,true,hero,buffered);
assert.equal(regChange.duration,defaultBossTransformDuration);
assert.equal(regChange.cinematic,false);
assert.equal(isBossTransforming([regularBoss]),true);
assert.ok(regularBoss.phaseGuard>regChange.duration);
assert.equal(regularBoss.attack,null);
assert.equal(regularBoss.motion,null);
assert.equal(regularBoss.reaction,null);
assert.equal(regularBoss.kx,0);
assert.equal(regularBoss.kz,0);
assert.equal(regularBoss.move,0);
assert.equal(hero.slash,null);
assert.equal(hero.rolling,0);
assert.equal(hero.link,null);
assert.ok(hero.invulnerable>regChange.duration);
assert.deepEqual(buffered,{dodge:0,spell:0,strike:0,dodgeDirection:null,spellAim:null});
assert.equal(wardenShotMix({...regularBoss,phaseChange:{...regChange,progress:.5}},false),0,'regular bosses do not hijack the Warden close-up camera');

// Re-locking during active transform clears new buffered actions and refreshes hero invulnerability.
buffered.dodge=.35;
buffered.spell=.28;
buffered.strike=.19;
buffered.dodgeDirection=[0,1];
buffered.spellAim={drag:{x:0,y:1}};
hero.invulnerable=.05;
lockHeroDuringTransform(hero,buffered,.25);
assert.deepEqual(buffered,{dodge:0,spell:0,strike:0,dodgeDirection:null,spellAim:null});
assert.equal(hero.invulnerable,.25);

// Dead transforming unit should not lock the fight.
regularBoss.hp=0;
assert.equal(isBossTransforming([regularBoss]),false);

// Final Warden transformation uses authored cinematic durations and enables close-up camera.
const warden={hp:900,bossPhase:1,phaseGuard:0,spec:{name:'Final Warden',phaseTransition:[2.1,2.65]}};
const wardenHero={invulnerable:0,slash:null,rolling:0,link:null};
const wardenChange=beginBossTransform(warden,true,wardenHero,buffered);
assert.equal(wardenChange.duration,2.1);
assert.equal(wardenChange.cinematic,true);
assert.ok(warden.phaseGuard>2.1);
assert.ok(wardenHero.invulnerable>2.1);
assert.ok(wardenShotMix({...warden,phaseChange:{...wardenChange,progress:.5}},false)>0,'final Warden retains its cinematic close-up camera');

// Verify game.mjs wires both movement compensation and transformation lock into live loops.
const gameSource=readFileSync(new URL('../eclipse/game.mjs',import.meta.url),'utf8');
assert.match(gameSource,/if\(this\.practiceRun\?\.rehearsal\|\|this\.isBossTransforming\(\)\)return false;/,'hit() blocks all damage while a boss transforms');
assert.match(gameSource,/const coach=this\.practiceRun\?\.coach;\s*if\(this\.isBossTransforming\(\)\)\{\s*input=idleInput;\s*lockHeroDuringTransform\(h,this\.buffered,\.25\);/,'step() binds coach before the transform branch and freezes player input while a boss transforms');
assert.match(gameSource,/h\.vz \+= \(input\.z\*speed\*verticalMoveScale-h\.vz\)\*drag;/,'walking applies verticalMoveScale to Z axis');
assert.match(gameSource,/this\.moveUnit\(h,h\.rollX\*h\.rollSpeed\*dt,h\.rollZ\*h\.rollSpeed\*verticalMoveScale\*dt,\.38\);/,'dodge roll applies verticalMoveScale to Z axis');
assert.match(gameSource,/this\.enemies\.find\(unit=>unit\.phaseChange\?\.cinematic\)/,'steady-mode corner shot only activates for cinematic transitions');

console.log('Vertical movement compensation and full boss transformation invulnerability/input-lock checks passed.');
