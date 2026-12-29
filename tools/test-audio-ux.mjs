import assert from 'node:assert/strict';

globalThis.location ??= new URL('http://localhost/?lang=zh-Hant');

const {normalizeComfort} = await import('../eclipse/comfort-settings.mjs');
const {PulseScore} = await import('../eclipse/score.mjs');
const {Audio} = await import('../eclipse/audio.mjs');
const {Soundtrack} = await import('../eclipse/soundtrack.mjs');
const {classifyUiControl} = await import('../eclipse/ui-audio.mjs');

// 1. Comfort settings: musicStyle defaults and validation.
const baseComfort = normalizeComfort();
assert.equal(baseComfort.musicStyle, 'metal');
assert.equal(normalizeComfort({musicStyle: 'adaptive'}).musicStyle, 'adaptive');
assert.equal(normalizeComfort({musicStyle: 'metal'}).musicStyle, 'metal');
assert.equal(normalizeComfort({musicStyle: 'invalid'}).musicStyle, 'metal');

// 2. PulseScore: high-tension cover cue and energetic battle arrangements.
const mockFetch = async () => ({ok: true, arrayBuffer: async () => new ArrayBuffer(4)});
globalThis.fetch = mockFetch;

function makeMockAudioContext({withFilters = true, initialState = 'running'} = {}) {
  const nodes = {
    gains: [],
    filters: [],
    oscillators: [],
    bufferSources: [],
    compressors: [],
    mediaSources: [],
  };
  let resumeCalls = 0;
  const param = (initial = 0) => ({
    value: initial,
    targets: [],
    ramps: [],
    setTargetAtTime(v, t, tc) { this.value = v; this.targets.push([v, t, tc]); },
    setValueAtTime(v) { this.value = v; },
    exponentialRampToValueAtTime(v, t) { this.ramps.push([v, t]); },
  });
  const connectable = extra => ({
    ...extra,
    connectedTo: [],
    connect(target) { this.connectedTo.push(target); return target; },
    disconnect() { this.connectedTo.length = 0; },
  });
  const context = {
    currentTime: 5,
    sampleRate: 44100,
    state: initialState,
    destination: connectable({kind: 'destination'}),
    resume() { resumeCalls++; this.state = 'running'; return Promise.resolve(); },
    async decodeAudioData() { return {duration: 26.483}; },
    createGain() {
      const node = connectable({kind: 'gain', gain: param(1), channelCount: 2, channelCountMode: 'max'});
      nodes.gains.push(node);
      return node;
    },
    createDynamicsCompressor() {
      const node = connectable({
        kind: 'compressor',
        threshold: param(-24),
        knee: param(30),
        ratio: param(12),
        attack: param(0.003),
        release: param(0.25),
      });
      nodes.compressors.push(node);
      return node;
    },
    createBuffer(channels, length) {
      return {getChannelData: () => new Float32Array(length)};
    },
    createOscillator() {
      const node = connectable({
        kind: 'oscillator',
        type: 'sine',
        frequency: param(440),
        startedAt: null,
        stoppedAt: null,
        start(t) { this.startedAt = t; },
        stop(t) { this.stoppedAt = t; },
      });
      nodes.oscillators.push(node);
      return node;
    },
    createBufferSource() {
      const node = connectable({
        kind: 'bufferSource',
        buffer: null,
        loop: false,
        loopEnd: 0,
        startedAt: null,
        stoppedAt: null,
        start(t) { this.startedAt = t; },
        stop(t) { this.stoppedAt = t; },
      });
      nodes.bufferSources.push(node);
      return node;
    },
    createMediaElementSource(media) {
      const node = connectable({kind: 'mediaSource', media});
      nodes.mediaSources.push(node);
      return node;
    },
    ...(withFilters ? {
      createBiquadFilter() {
        const node = connectable({kind: 'filter', type: 'lowpass', frequency: param(350), Q: param(1), gain: param(0)});
        nodes.filters.push(node);
        return node;
      },
    } : {}),
  };
  return {context, nodes, getResumeCalls: () => resumeCalls};
}

const scoreTest = makeMockAudioContext();
const score = new PulseScore();
await score.connect(scoreTest.context, scoreTest.context.destination);
const trackLevels = () => score.tracks.map(t => t.gain.gain.targets.at(-1)[0]);
score.mix(true, 'cover');
const cover = trackLevels();
assert.ok(cover.every(v => v >= 0.45), 'cover cue must be energetic across all 4 stems');
assert.equal(score.bus.gain.targets.at(-1)[0], 1.0, 'PulseScore full active level should be 1.0');
score.mix(true, 'explore');
const explore = trackLevels();
assert.ok(explore[1] >= 0.55, 'explore cue must have punchy percussion');
score.mix(true, 'boss');
const boss = trackLevels();
assert.ok(boss[1] >= 0.85 && boss[2] >= 0.8, 'boss cue must have strong percussion and brass');
score.mix(true, 'reward');
assert.equal(score.bus.gain.targets.length, 1, 'cue transitions must not reschedule bus gain');

// 3. Pure Web Audio Soundtrack + Audio integration (iOS-safe AudioBufferSourceNode).
const {context, nodes, getResumeCalls} = makeMockAudioContext({withFilters: true, initialState: 'suspended'});
const audio = new Audio();
const origWindow = globalThis.window;
const origDocument = globalThis.document;
globalThis.window = {AudioContext: function MockAudioContext() { return context; }};
globalThis.document = {hidden: false};

try {
  const soundtrack = Object.create(Soundtrack.prototype);
  soundtrack.audio = audio;
  soundtrack.rawBuffer = new ArrayBuffer(16);
  soundtrack.bundled = true;
  soundtrack.blocked = false;
  soundtrack.pending = null;
  soundtrack.media = {paused: true, loop: true, currentTime: 0, duration: 26.483};
  audio.soundtrack = soundtrack;

  // Synchronous unlock creates context and resumes immediately in the same gesture turn.
  const syncCtx = audio.ensureContextSync();
  assert.equal(syncCtx, context);
  assert.equal(getResumeCalls(), 1);
  assert.equal(context.state, 'running');
  assert.equal(audio.master.gain.value, 0.74, 'master gain should be boosted to 0.74');
  assert.ok(audio.uiBus && audio.uiBus.gain.value > 1.0, 'dedicated uiBus should boost button feedback');
  assert.ok(nodes.compressors.length === 1 && nodes.compressors[0].threshold.value === -8);
  assert.ok(nodes.filters.some(f => f.type === 'lowshelf') && nodes.filters.some(f => f.type === 'peaking'));

  await audio.start();
  assert.ok(soundtrack.source, 'pure Web Audio soundtrack must connect AudioBufferSourceNode');
  assert.equal(soundtrack.source.loop, true);
  assert.equal(nodes.mediaSources.length, 0, 'pure Web Audio path must not use createMediaElementSource');

  // Cover screen: PulseScore plays energetic 'cover', bundled metal soundtrack stays muted/paused.
  audio.active = true;
  audio.setMusicScene('cover', [], 0, {inRun: false});
  assert.equal(audio.musicCue, 'cover');
  assert.equal(soundtrack.selected, false);
  assert.equal(soundtrack.media.paused, true);
  assert.equal(soundtrack.level, 0);
  assert.equal(audio.score.cue, 'cover');
  assert.equal(audio.score.level, 1.0);

  // Battle (default musicStyle === 'metal'): Web Audio soundtrack plays at full 1.0, PulseScore ducks to 0.
  audio.setMusicScene('play', [], 0, {inRun: true});
  assert.equal(soundtrack.selected, true);
  assert.equal(soundtrack.media.paused, false);
  assert.equal(soundtrack.audible, true);
  assert.equal(soundtrack.level, 1.0);
  assert.equal(audio.score.level, 0);

  // Reward state in run: soundtrack continues at 0.76 without pausing.
  audio.setMusicScene('blessing', [], 0, {inRun: true});
  assert.equal(audio.musicCue, 'reward');
  assert.equal(soundtrack.selected, true);
  assert.equal(soundtrack.media.paused, false);
  assert.equal(soundtrack.level, 0.76);

  // Switch to adaptive style: soundtrack ducks/pauses and PulseScore plays.
  audio.configureMix({...audio.mixSettings, musicStyle: 'adaptive'});
  audio.setMusicScene('play', [{kind: 'boss', hp: 100, bossPhase: 0, spec: {}}], 1, {inRun: true});
  assert.equal(soundtrack.selected, false);
  assert.equal(soundtrack.media.paused, true);
  assert.equal(audio.score.cue, 'boss');
  assert.equal(audio.score.level, 1.0);

  // UI audio: synchronous scheduling on uiBus, louder amplitudes, 65ms throttle, mute/impact=0 silence.
  const oscBefore = nodes.oscillators.length;
  audio.lastUiAt = -Infinity;
  audio.playUi('primary');
  assert.equal(nodes.oscillators.length - oscBefore, 2, 'primary UI sound plays dual-tone synchronously');
  const firstGain = nodes.gains.find(g => g.connectedTo.includes(audio.uiBus));
  assert.ok(firstGain, 'UI voices route through dedicated uiBus');
  audio.playUi('click');
  assert.equal(nodes.oscillators.length - oscBefore, 2, 'UI sound throttled within 65ms');

  for (const [variant, expectedOsc] of [['click', 2], ['back', 2], ['toggle', 1]]) {
    const startCount = nodes.oscillators.length;
    audio.lastUiAt = -Infinity;
    audio.playUi(variant);
    assert.equal(nodes.oscillators.length - startCount, expectedOsc, `${variant} UI sound oscillator count`);
  }

  // Impact volume 0 silences UI clicks and zeroes uiBus.
  audio.configureMix({...audio.mixSettings, impact: 0});
  assert.equal(audio.uiBus.gain.value, 0);
  const countZero = nodes.oscillators.length;
  audio.lastUiAt = -Infinity;
  audio.playUi('primary');
  assert.equal(nodes.oscillators.length, countZero, 'impact=0 mutes UI sounds');

  // Restore impact and verify global mute silences both PulseScore and UI audio.
  audio.configureMix({...audio.mixSettings, impact: 100});
  audio.toggle();
  assert.equal(audio.muted, true);
  assert.equal(audio.score.level, 0, 'mute must silence PulseScore bus');
  const countMuted = nodes.oscillators.length;
  audio.lastUiAt = -Infinity;
  audio.playUi('primary');
  assert.equal(nodes.oscillators.length, countMuted, 'muted state silences UI sounds');

  // Fallback mock context without createBiquadFilter still works.
  const noFilter = makeMockAudioContext({withFilters: false});
  globalThis.window = {AudioContext: function NoFilterCtx() { return noFilter.context; }};
  const fallbackAudio = new Audio();
  await fallbackAudio.start();
  assert.equal(fallbackAudio.master.gain.value, 0.74);
} finally {
  globalThis.window = origWindow;
  globalThis.document = origDocument;
}

// 4. UI control classification rules.
function mockEl({id = '', classes = [], attrs = {}, dataset = {}, text = '', disabled = false, inert = false, matched = []} = {}) {
  const el = {
    id,
    disabled,
    dataset,
    textContent: text,
    classList: {contains: c => classes.includes(c)},
    getAttribute: name => attrs[name] ?? null,
    matches: sel => matched.some(m => sel.includes(m)),
    closest(sel) {
      if (sel === '[inert]') return inert ? el : null;
      return el;
    },
  };
  return el;
}

assert.equal(classifyUiControl(mockEl({id: 'begin', classes: ['primary']})), 'primary');
assert.equal(classifyUiControl(mockEl({classes: ['arm-card'], matched: ['.arm-card']})), 'primary');
assert.equal(classifyUiControl(mockEl({text: '返回入口'})), 'back');
assert.equal(classifyUiControl(mockEl({classes: ['close'], matched: ['.close']})), 'back');
assert.equal(classifyUiControl(mockEl({attrs: {'role': 'tab'}, matched: ['[role="tab"]']})), 'toggle');
assert.equal(classifyUiControl(mockEl({id: 'mute'})), 'mute');
assert.equal(classifyUiControl(mockEl({id: 'cover-mute'})), 'mute');
assert.equal(classifyUiControl(mockEl({id: 'bestiary', text: '練習場'})), 'click');
assert.equal(classifyUiControl(mockEl({id: 'begin', dataset: {uiSound: 'back'}})), 'back');
assert.equal(classifyUiControl(mockEl({id: 'spell'})), null);
assert.equal(classifyUiControl(mockEl({id: 'dodge'})), null);
assert.equal(classifyUiControl(mockEl({id: 'begin', disabled: true})), null);
assert.equal(classifyUiControl(mockEl({id: 'begin', attrs: {'aria-disabled': 'true'}})), null);
assert.equal(classifyUiControl(mockEl({id: 'begin', inert: true})), null);

console.log('Audio UX integration (pure Web Audio soundtrack, sync unlock, boosted uiBus, cover music, classification) passed.');
