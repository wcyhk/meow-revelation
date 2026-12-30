import assert from 'node:assert/strict';

globalThis.location ??= new URL('http://localhost/?lang=zh-Hant');
globalThis.matchMedia ??= () => ({matches: false, addEventListener() {}, removeEventListener() {}});
globalThis.document ??= {hidden: false, visibilityState: 'visible'};

const {normalizeComfort} = await import('../eclipse/comfort-settings.mjs');
const {CombatFeedback} = await import('../eclipse/combat-feedback.mjs');
const {FieldFormation} = await import('../eclipse/field-formation.mjs');
const {Audio} = await import('../eclipse/audio.mjs');

// 1. Comfort settings: shake slider default & clamp.
assert.equal(normalizeComfort().shake, 100, 'default shake should be 100');
assert.equal(normalizeComfort({shake: 40}).shake, 40);
assert.equal(normalizeComfort({shake: 180}).shake, 100);
assert.equal(normalizeComfort({shake: -20}).shake, 0);

// 2. CombatFeedback: real-time Trauma^2 decay independent of scaled dt, kick stacks trauma, shake=0 zeroes offset.
{
  const styleProps = new Map();
  const overlay = {dataset: {}, style: {opacity: '0', setProperty(k, v) { styleProps.set(k, v); }}};
  const view = {mobile: false, comfort: {shake: 100}, project: () => ({x: 100, y: 100}), width: 800, surgeParticles() {}};
  const fb = new CombatFeedback(view, overlay);
  fb.override = false;

  // Overlapping kicks accumulate trauma instead of discarding the second hit.
  fb.kick(0.18, 0.2, 0);
  const firstTrauma = fb.trauma;
  assert.ok(firstTrauma > 0.2, 'first kick should add trauma');
  fb.kick(0.08, 0.16, 0);
  assert.ok(fb.trauma > firstTrauma, 'overlapping kick should still accumulate trauma');

  // Even when scaled dt is tiny (slow motion / hitstop), realDt decays trauma to 0 cleanly.
  for (let i = 0; i < 15; i++) fb.update(0.0, 0.08);
  assert.equal(fb.trauma, 0, 'trauma must reach 0 using real time even at dt=0');
  assert.equal(fb.offset.x, 0, 'offset.x must return to rest');
  assert.equal(fb.offset.y, 0, 'offset.y must return to rest');

  // shake=0 disables screen offset completely.
  view.comfort.shake = 0;
  fb.kick(0.25, 0.24, 0.5);
  fb.update(0.016, 0.016);
  assert.equal(fb.trauma, 0, 'shake=0 must suppress trauma');
  assert.equal(fb.offset.x, 0);
  assert.equal(fb.offset.y, 0);

  // subdued mode suppresses trauma and clears residual offset.
  view.comfort.shake = 100;
  fb.kick(0.25, 0.24, 0.5);
  fb.setSubdued(true);
  assert.equal(fb.trauma, 0);
  assert.equal(fb.offset.x, 0);
}

// 3. FieldFormation: difficulty-scaled attack slots, stagger window, boss/elite bypass, flank assignment.
{
  const makeEnemy = (id, x, z, extra = {}) => ({
    id, kind: 'hound', hp: 50, age: 1, x, z, phase: id % 2 === 0 ? 0.5 : 4.2,
    spec: {reach: 2.0, speed: 3.0, guard: false, ranged: 0},
    noticedUntil: 100, attack: null,
    ...extra,
  });
  const hero = {x: 0, z: 0, vx: 0, vz: 0};
  const game = {t: 1, stage: {floor: 1}, difficulty: {id: 'vigil'}, discovery: false, hero, enemies: []};
  const form = new FieldFormation(game);

  const e1 = makeEnemy(1, 3, 0);
  const e2 = makeEnemy(2, 3.2, 0.5);
  const e3 = makeEnemy(3, 3.4, -0.5);
  const e4 = makeEnemy(4, 3.6, 0.8);
  const e5 = makeEnemy(5, 3.8, -0.8);
  const e6 = makeEnemy(6, 4.0, 1.0);
  const elite = makeEnemy(7, 4.0, 0, {omen: {id: 'hunt'}});
  const boss = makeEnemy(8, 5.0, 0, {kind: 'boss'});
  game.enemies = [e1, e2, e3, e4, e5, e6, elite, boss];

  form.prepare();
  // Staggered claims under vigil (limit 3)
  assert.equal(form.claimAttackSlot(e1, 1.00), true);
  e1.attack = {pattern: 'cleave'};
  assert.equal(form.claimAttackSlot(e2, 1.05), false, 'must stagger attacks < 0.18s apart');
  assert.equal(form.claimAttackSlot(e2, 1.25), true);
  e2.attack = {pattern: 'cleave'};
  assert.equal(form.claimAttackSlot(e3, 1.50), true);
  e3.attack = {pattern: 'cleave'};
  assert.equal(form.claimAttackSlot(e4, 1.80), false, 'vigil caps concurrent regular attackers at 3');
  assert.equal(form.claimAttackSlot(elite, 1.80), true, 'elites bypass regular slot cap');
  assert.equal(form.claimAttackSlot(boss, 1.80), true, 'bosses bypass regular slot cap');

  // Blood allows 4, Abyss allows 5.
  game.difficulty.id = 'blood';
  assert.equal(form.claimAttackSlot(e4, 2.10), true, 'blood allows 4th attacker');
  e4.attack = {pattern: 'cleave'};
  assert.equal(form.claimAttackSlot(e5, 2.40), false, 'blood caps at 4');
  game.difficulty.id = 'abyss';
  assert.equal(form.claimAttackSlot(e5, 2.70), true, 'abyss allows 5th attacker');
  e5.attack = {pattern: 'cleave'};
  assert.equal(form.claimAttackSlot(e6, 3.00), false, 'abyss caps at 5');

  // Excess melee enemies receive flank angles when active >= 4.
  e1.attack = e2.attack = e3.attack = e4.attack = e5.attack = null;
  form.prepare();
  assert.ok(form.flankAngles.size >= 1, 'excess melee enemies should get flank angles');
  const flanked = [...form.flankAngles.keys()][0];
  const move = form.movement(flanked, hero, -1, 0, 1);
  assert.ok(move && Math.abs(move.heading[1]) > 0.1, 'flanked unit should steer laterally around target');

  // Clearing dead/finished attackers frees slots.
  e1.attack = {pattern: 'cleave'};
  form.slots.add(e1);
  e1.attack = null;
  form.prepare();
  assert.equal(form.slots.has(e1), false, 'finished attacker must release its slot');
}

// 4. Audio: squared perceptual slider curve, independent musicDuck bus, and SFX pitch randomization.
{
  const oscFreqs = [];
  const param = (initial = 0) => ({
    value: initial,
    targets: [],
    setTargetAtTime(v, t, tc) { this.value = v; this.targets.push([v, t, tc]); },
    setValueAtTime(v) { this.value = v; },
    exponentialRampToValueAtTime() {},
  });
  const nodeBase = kind => ({
    kind,
    connectedTo: [],
    connect(target) { this.connectedTo.push(target); return target; },
    disconnect() { this.connectedTo.length = 0; },
  });
  const mockCtx = {
    currentTime: 10,
    sampleRate: 44100,
    state: 'running',
    destination: nodeBase('destination'),
    resume() { return Promise.resolve(); },
    createGain() { return {...nodeBase('gain'), gain: param(1), channelCount: 2, channelCountMode: 'max'}; },
    createDynamicsCompressor() {
      return {...nodeBase('comp'), threshold: param(-24), knee: param(30), ratio: param(12), attack: param(0.003), release: param(0.25)};
    },
    createBiquadFilter() { return {...nodeBase('filter'), type: 'lowpass', frequency: param(350), Q: param(1), gain: param(0)}; },
    createBuffer(_, len) { return {getChannelData: () => new Float32Array(len)}; },
    createBufferSource() { return {...nodeBase('buf'), buffer: null, start() {}, stop() {}}; },
    createOscillator() {
      const freq = param(440);
      oscFreqs.push(freq);
      const origSet = freq.setValueAtTime.bind(freq);
      freq.setValueAtTime = v => { freq.initial = v; origSet(v); };
      return {...nodeBase('osc'), type: 'sine', frequency: freq, start() {}, stop() {}};
    },
  };
  const origWindow = globalThis.window;
  globalThis.window = {AudioContext: function MockCtx() { return mockCtx; }};
  try {
    const audio = new Audio();
    audio.ensureContextSync();

    // Perceptual squared curve: 50% -> 0.25, 0% -> 0, 100% -> 1.
    audio.configureMix({...audio.mixSettings, music: 50, impact: 50, warning: 0});
    assert.equal(audio.musicBus.gain.targets.at(-1)[0], 0.25, '50% music slider should map to 0.25 gain (-12dB)');
    assert.equal(audio.impactBus.gain.targets.at(-1)[0], 0.25, '50% impact slider should map to 0.25 gain');
    assert.equal(audio.warningBus.gain.targets.at(-1)[0], 0, '0% warning slider should mute');
    assert.ok(audio.musicDuck, 'independent musicDuck bus must exist');

    // musicDuck dips without altering musicBus target.
    const musicBusTargetsBefore = audio.musicBus.gain.targets.length;
    audio.duckMusic(0.5, 0.25, 0.3);
    assert.equal(audio.musicDuck.gain.targets.at(-1)[0], 0.5, 'musicDuck should dip to 0.5');
    assert.equal(audio.musicBus.gain.targets.length, musicBusTargetsBefore, 'ducking must not overwrite user musicBus gain');

    // After holdSec passes, update() restores musicDuck to 1.
    mockCtx.currentTime = 11.0;
    audio.update();
    assert.equal(audio.musicDuck.gain.targets.at(-1)[0], 1, 'musicDuck must restore to 1 after hold window');

    // Repeated hit SFX vary pitch to avoid machine-gun repetition.
    oscFreqs.length = 0;
    for (let i = 0; i < 12; i++) audio.play('hit');
    const uniqueFreqs = new Set(oscFreqs.map(f => Math.round(f.initial * 100)));
    assert.ok(uniqueFreqs.size >= 4, 'repeated hit SFX should randomize pitch');
  } finally {
    globalThis.window = origWindow;
  }
}

console.log('Tuning upgrades (trauma shake, attack slots, flanking, perceptual audio curve, musicDuck, SFX variation) passed.');
