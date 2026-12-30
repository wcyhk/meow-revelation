import {huntById} from './relic-arsenal.mjs?v=weapon-audit-1';
import {battleMusicCue,PulseScore} from './score.mjs?v=adaptive-score-1';
import {playWardenVoice} from './warden-voices.mjs';
import {playRelicVoice} from './relic-voices.mjs?v=forged-arsenal-1';
import {readComfort} from './comfort-settings.mjs';

const MASTER_GAIN=.74;
const UI_THROTTLE_MS=65;
const UI_BUS_GAIN=1.15;
const sliderGain=percent=>{
  const g=Math.max(0,Math.min(1,(percent??100)/100));
  return g<=0?0:g*g;
};
const vary=(base,spread=.06)=>base*(1+(Math.random()*2-1)*spread);
const varyVol=(volume,spread=.10)=>Math.max(.0001,volume*(1+(Math.random()*2-1)*spread));
const attackVoices={
  tiger:{noise:2160,pitch:219,shape:'triangle'},
  dragon:{noise:3010,pitch:291,shape:'sawtooth'},
  phoenix:{noise:1330,pitch:430,shape:'triangle'},
  turtle:{noise:760,pitch:177,shape:'triangle'},
  qilin:{noise:2530,pitch:162,shape:'triangle'},
  flameblade:{noise:1590,pitch:198,shape:'sawtooth'},
  stormbow:{noise:3320,pitch:495,shape:'triangle'},
  windhalberd:{noise:1880,pitch:142,shape:'triangle'},
  frostlute:{noise:1070,pitch:392,shape:'sine'},
  chakra:{noise:2790,pitch:570,shape:'triangle'},
  reaper:{noise:1770,pitch:123,shape:'triangle'},bell:{noise:910,pitch:313,shape:'sine'},
  fangs:{noise:2680,pitch:240,shape:'triangle'},cannon:{noise:620,pitch:105,shape:'sawtooth'},
};
export class Audio {
  constructor() {
    this.muted = false;
    this.score = new PulseScore();
    this.score.preload();
    this.active = false;
    this.danger = false;
    this.dread = 0;
    this.lastImpact = Object.create(null);
    this.musicCue = 'cover';
    this.lastUiAt = -Infinity;
    this.mixSettings=readComfort();
  }

  get active() {return this.playing;}

  set active(value) {
    if(this.playing===value)return;
    this.playing=value;
    this.update();
  }

  ensureContextSync() {
    if(!this.context){
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return null;
      const context=this.context=new Context();
      const master=this.master=context.createGain();
      const limiter=context.createDynamicsCompressor();
      if(limiter.threshold)limiter.threshold.value=-8;
      if(limiter.knee)limiter.knee.value=10;
      if(limiter.ratio)limiter.ratio.value=4;
      if(limiter.attack)limiter.attack.value=.003;
      if(limiter.release)limiter.release.value=.12;
      master.gain.value=this.muted?0:MASTER_GAIN;
      master.connect(limiter);
      const mono=this.monoBus=context.createGain();
      mono.channelCount=1;
      mono.channelCountMode='explicit';
      this.limiter=limiter;
      const musicDuck=this.musicDuck=context.createGain();
      musicDuck.gain.value=1;
      musicDuck.connect(master);
      for(const [name,key] of [['musicBus','music'],['impactBus','impact'],['warningBus','warning']]){
        const bus=this[name]=context.createGain();
        bus.gain.value=sliderGain(this.mixSettings[key]);
        if(name==='musicBus'&&typeof context.createBiquadFilter==='function'){
          const low=context.createBiquadFilter();
          low.type='lowshelf';
          low.frequency.value=110;
          low.gain.value=3.6;
          const presence=context.createBiquadFilter();
          presence.type='peaking';
          presence.frequency.value=2800;
          presence.Q.value=.9;
          presence.gain.value=2.6;
          bus.connect(low).connect(presence).connect(musicDuck);
        }else if(name==='musicBus'){
          bus.connect(musicDuck);
        }else{
          bus.connect(master);
        }
      }
      const uiBus=this.uiBus=context.createGain();
      uiBus.gain.value=sliderGain(this.mixSettings.impact)*UI_BUS_GAIN;
      uiBus.connect(master);
      this.configureMix(this.mixSettings);
      this.noise=context.createBuffer(1,Math.ceil(context.sampleRate*.32),context.sampleRate);
      const data=this.noise.getChannelData(0);
      for(let index=0;index<data.length;index++)data[index]=Math.random()*2-1;
    }
    if(this.context.state==='suspended'){
      const resumed=this.context.resume();
      if(resumed?.catch)resumed.catch(()=>{});
    }
    return this.context;
  }

  async start() {
    const context=this.ensureContextSync();
    if(!context)return;
    this.soundtrack?.sync(true);
    if(context.state==='suspended'){
      try{await context.resume();}catch{}
    }
    await Promise.all([
      this.score.connect(context,this.musicBus??this.master),
      this.soundtrack?.connect?.(context,this.musicBus??this.master),
    ]);
    this.update();
  }

  toggle() {
    this.muted = !this.muted;
    if (this.context) this.master.gain.setTargetAtTime(this.muted ? 0 : MASTER_GAIN,this.context.currentTime,.04);
    this.update();
    return this.muted;
  }

  configureMix(settings){
    this.mixSettings=settings;
    if(!this.context||!this.limiter){
      this.update();
      return;
    }
    const {currentTime,destination}=this.context;
    for(const [bus,key] of [[this.musicBus,'music'],[this.impactBus,'impact'],[this.warningBus,'warning']])
      bus.gain.setTargetAtTime(sliderGain(settings[key]),currentTime,.04);
    if(this.uiBus)this.uiBus.gain.setTargetAtTime(sliderGain(settings.impact)*UI_BUS_GAIN,currentTime,.04);
    if(this.monoActive!==settings.mono){
      this.monoActive=settings.mono;
      this.limiter.disconnect();
      this.monoBus.disconnect();
      if(settings.mono)this.limiter.connect(this.monoBus).connect(destination);
      else this.limiter.connect(destination);
    }
    this.update();
  }

  behindStone(emit){
    this.muffled=true;
    try{emit();}finally{this.muffled=false;}
  }

  routeCue(envelope){
    const bus=this.cueBus??this.impactBus??this.master;
    if(!this.muffled){envelope.connect(bus);return;}
    const filter=this.context.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=900;
    filter.Q.value=.45;
    envelope.connect(filter).connect(bus);
  }

  note(freq, endFreq, when, duration, volume, shape = 'sine', attack = .012) {
    if (!this.context || this.muted) return;
    const osc = this.context.createOscillator();
    const envelope = this.context.createGain();
    osc.type = shape;
    osc.frequency.setValueAtTime(freq,when);
    osc.frequency.exponentialRampToValueAtTime(endFreq,when+duration);
    envelope.gain.setValueAtTime(.0001,when);
    envelope.gain.exponentialRampToValueAtTime(volume,when+attack);
    envelope.gain.exponentialRampToValueAtTime(.0001,when+duration);
    this.routeCue(osc.connect(envelope));
    osc.start(when);
    osc.stop(when+duration);
  }

  rasp(when,duration,volume,frequency) {
    if (!this.context || this.muted) return;
    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const env = this.context.createGain();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(frequency,when);
    filter.frequency.exponentialRampToValueAtTime(frequency*.32,when+duration);
    filter.Q.value = .8;
    env.gain.setValueAtTime(volume,when);
    env.gain.exponentialRampToValueAtTime(.0001,when+duration);
    source.buffer = this.noise;
    this.routeCue(source.connect(filter).connect(env));
    source.start(when);
    source.stop(when+duration);
  }

  edgeWarning(pan){
    const ctx=this.context;
    if(!ctx||this.muted||!ctx.createStereoPanner||!Number.isFinite(pan))return;
    const now=ctx.currentTime;
    if(now-(this.edgeWarningAt??-Infinity)<.55)return;
    this.edgeWarningAt=now;
    const voice=ctx.createOscillator(),volume=ctx.createGain(),direction=ctx.createStereoPanner();
    direction.pan.value=pan;
    voice.type='triangle';
    voice.frequency.setValueAtTime(560,now);
    voice.frequency.exponentialRampToValueAtTime(365,now+.16);
    volume.gain.setValueAtTime(.0001,now);
    volume.gain.exponentialRampToValueAtTime(.105,now+.025);
    volume.gain.exponentialRampToValueAtTime(.0001,now+.16);
    voice.connect(volume).connect(direction).connect(this.warningBus??this.master);
    voice.start(now);
    voice.stop(now+.16);
  }

  play(kind) {
    if (!this.context) return;
    const now = this.context.currentTime;
    this.cueBus=['warning','thrust-tell','sweep-tell'].includes(kind)?this.warningBus:undefined;
    switch(kind) {
      case 'swing':
        this.rasp(now,.12,varyVol(.19,.08),vary(2000,.07));
        this.note(vary(145,.06),vary(66,.06),now,.1,varyVol(.068,.08),'triangle');
        break;
      case 'hit':
        this.rasp(now,.115,varyVol(.28,.09),vary(800,.07));
        this.note(vary(96,.06),vary(44,.06),now,.15,varyVol(.21,.08),'triangle');
        break;
      case 'heavy':
        this.rasp(now,.17,varyVol(.29,.08),vary(530,.06));
        this.note(vary(88,.05),vary(31,.05),now,.30,varyVol(.38,.06),'triangle');
        this.duckMusic(.62,.20,.30);
        break;
      case 'roll':
        this.rasp(now,.09,varyVol(.14,.10),vary(750,.08));
        break;
      case 'dodge-counter':
        this.note(522,712,now,.13,.083,'triangle');
        this.note(783,946,now+.075,.19,.063,'sine');
        break;
      case 'projectile-parry':
        this.rasp(now,.065,.15,2850);
        this.note(745,365,now,.19,.081,'triangle');
        break;
      case 'part-break':
        this.rasp(now,.20,.21,1540);
        this.note(395,109,now,.28,.12,'triangle');
        break;
      case 'hurt':
        this.note(vary(185,.05),vary(62,.05),now,.26,.20,'triangle');
        this.rasp(now,.14,.25,vary(650,.07));
        this.duckMusic(.68,.18,.28);
        break;
      case 'warning':
        this.note(166,115,now,.24,.05,'triangle');
        break;
      case 'well-echo':
        this.note(326,207,now,.19,.10,'sine');
        this.note(308,182,now+.12,.22,.057,'sine');
        this.note(288,158,now+.25,.25,.027,'sine');
        break;
      case 'thrust-tell':
        this.note(270,510,now,.17,.10,'triangle');
        break;
      case 'sweep-tell':
        this.note(205,115,now,.23,.10,'triangle');
        this.rasp(now+.04,.13,.09,940);
        break;
      case 'robot-rocket':
        this.rasp(now,.18,.14,980);
        this.note(212,73,now,.27,.11,'sawtooth',.006);
        break;
      case 'robot-smg':
        this.rasp(now,.035,varyVol(.060,.12),vary(2590,.08));
        break;
      case 'robot-minigun':
        this.rasp(now,.045,varyVol(.074,.12),vary(1470,.08));
        break;
      case 'robot-impact':
        this.rasp(now,.15,.13,530);
        this.note(99,42,now,.26,.16,'triangle');
        break;
      case 'maw-open':
        if(now-(this.lastImpact.maw??-1)<.11) break;
        this.lastImpact.maw=now;
        this.rasp(now,.29,.16,420);
        this.note(72,38,now,.35,.15,'sine',.021);
        this.rasp(now+.35,.22,.14,1040);
        this.note(126,49,now+.48,.23,.12,'triangle',.009);
        break;
      case 'tentacle-sweep':
        this.rasp(now,.17,.15,780);
        this.note(116,51,now,.18,.095,'triangle');
        break;
      case 'tentacle-pierce':
        this.rasp(now,.067,.16,1930);
        this.note(274,83,now,.13,.11,'triangle',.004);
        break;
      case 'tentacle-erupt':
        this.rasp(now,.22,.16,465);
        this.note(132,38,now,.36,.16,'sine');
        this.note(481,154,now+.037,.28,.075,'triangle');
        break;
      case 'branch-revive':
        [294,392,494,659].forEach((f,i)=>this.note(f,f,now+.10*i,.40,.12,'triangle'));
        break;
      case 'snuff':
        this.rasp(now,.22,.11,1180);
        this.note(145,57,now,.27,.077,'triangle');
        break;
      case 'fracture':
        this.rasp(now,.32,.32,3150);
        this.note(740,117,now,.55,.16,'triangle',.009);
        this.note(112,39,now+.13,.69,.22,'sine',.032);
        break;
      case 'blessing':
        [392,493.9,587.3,784].forEach((f,index) => this.note(f,f,now+.09*index,.66,.07,'triangle',.018));
        break;
    }
    this.cueBus=undefined;
  }

  impact(kind,material='hide') {
    if (!this.context||this.muted) return;
    const now=this.context.currentTime;
    const quiet=kind==='light'?.059:kind==='fall'?.076:.11;
    if (now-(this.lastImpact[kind]??-1)<quiet) return;
    this.lastImpact[kind]=now;
    const plated=material==='armor';
    const stone=material==='stone';
    if (kind==='light') {
      this.rasp(now,.062,varyVol(.19,.10),vary(plated?1890:stone?1090:750,.07));
      this.note(vary(plated?302:118,.06),vary(plated?139:64,.06),now,.095,varyVol(.15,.08),'triangle',.004);
    } else if (kind==='heavy') {
      this.note(vary(76,.05),vary(25,.05),now,.29,.19,'sine',.008);
      this.note(vary(105,.05),vary(31,.05),now,.255,.31,'triangle',.007);
      this.rasp(now,.122,varyVol(.25,.08),vary(plated?1430:565,.06));
      this.rasp(now+.031,.158,.13,vary(410,.06));
      this.duckMusic(.66,.18,.28);
    } else if (kind==='block') {
      this.note(vary(622,.05),vary(257,.05),now,.145,varyVol(.15,.08),'triangle',.004);
      this.note(vary(1105,.05),vary(516,.05),now+.014,.107,.083,'sine',.004);
      this.rasp(now,.043,.15,vary(2530,.07));
    } else if (kind==='break') {
      this.rasp(now,.13,.26,vary(2870,.05));
      for (const [offset,high,low] of [[0,1190,492],[.036,1905,652],[.073,765,223]]) {
        this.note(vary(high,.04),vary(low,.04),now+offset,.24,.124,'triangle',.005);
      }
      this.note(vary(94,.04),vary(33,.04),now+.045,.24,.24,'sine',.008);
      this.duckMusic(.58,.22,.32);
    } else if (kind==='fall') {
      this.note(vary(91,.05),vary(35,.05),now,.16,.18,'triangle',.007);
      this.rasp(now+.19,.20,.17,vary(stone||plated?720:400,.06));
      this.note(vary(stone||plated?93:72,.05),vary(24,.05),now+.30,.28,.30,'triangle',.008);
    }
  }

  wardenStrike(phase,cue){
    if(this.context?.state!=='running'||this.muted)return;
    const now=this.context.currentTime;
    if(cue==='impact'){
      if(now-(this.lastImpact.warden??-1)<.065)return;
      this.lastImpact.warden=now;
    }
    playWardenVoice(this,phase,cue,now);
  }

  release(pattern,boss,identity) {
    if (!this.context||this.muted) return;
    const now=this.context.currentTime;
    if(identity==='m025'||identity==='m026'){
      const voice={
        lance:[440,92,2650],marked:[920,221,1830],prison:[392,199,1490],
        ring:[525,370,1280],gravity:[217,54,980],cinders:[149,49,1540],
      }[pattern];
      if(voice){
        const [start,end,filter]=voice;
        this.note(start,end,now,.32,.16,'triangle',.011);
        this.note(start*1.51,end*1.22,now+.035,.20,.064,'sine',.012);
        this.rasp(now+.024,.16,pattern==='lance'?.24:.13,filter);
        if(pattern==='gravity'||pattern==='lance')this.note(84,34,now+.054,.31,.13,'sine',.009);
        return;
      }
    }
    const level=boss?1:.58;
    if (['cleave','sweep','lance','pounce','counterCharge'].includes(pattern)) {
      this.rasp(now,.11,varyVol(.18*level,.08),vary(pattern==='pounce'?950:1750,.06));
      if (boss) this.note(vary(153,.05),vary(60,.05),now,.115,.14,'triangle',.008);
    } else if (['burst','roots','cinders','seal','arenaBait'].includes(pattern)) {
      this.note(vary(106,.05),vary(37,.05),now,.20,.20*level,'triangle',.007);
      this.rasp(now,.14,.14*level,vary(660,.06));
    } else if (boss) this.note(vary(233,.05),vary(97,.05),now,.16,.092,'triangle',.012);
  }

  weaponContact(kind){
    if(!this.context||this.muted)return;
    const now=this.context.currentTime;
    if(now-(this.lastWeaponContact??-Infinity)<.11)return;
    this.lastWeaponContact=now;
    if(kind==='glance'){
      this.rasp(now,.072,.086,3650);
      this.note(842,492,now,.08,.045,'triangle',.009);
    }else this.rasp(now,.035,.048,2180);
  }

  attack(weapon,step,phase,pulse=0) {
    if (!this.context||this.muted) return;
    const {noise,pitch,shape}=attackVoices[weapon]??attackVoices[huntById.get(weapon)?.combo]??attackVoices.tiger;
    const now=this.context.currentTime;
    if (phase==='wind') {
      if (weapon==='stormbow') {
        this.note(step===3?181:271,step===3?590:371,now,step===3?.27:.10,.067,'triangle',.021);
        this.rasp(now,.074,.062,1120+step*95);
      } else if (step===3) {
        this.note(pitch*.58,pitch*.92,now,weapon==='flameblade'?.22:.14,.083,shape,.037);
      }
      return;
    }
    const heavy=step===3;
    const pitchShift=step===2?1.13:heavy?.91:1;
    if (weapon==='frostlute') {
      this.note(pitch*pitchShift*(pulse?1.25:1),pitch*pitchShift*.985,now,heavy?.34:.19,.145,'sine',.005);
      this.note(pitch*pitchShift*(heavy?1.5:2),pitch*pitchShift,now+.015,.16,.073,'triangle',.007);
    } else {
      this.rasp(now,heavy?.17:.080,varyVol(pulse?.14:heavy?.24:.16,.08),vary(noise*pitchShift,.06));
      this.note(vary(pitch*pitchShift,.05),vary(pitch*(heavy?.32:.53),.05),now,heavy?.22:.115,varyVol(.12,.08),shape,.006);
    }
    if (heavy&&weapon!=='frostlute') this.note(98,34,now+.020,.23,.18,'triangle',.009);
  }

  link(id,cast) {
    if(cast){playRelicVoice(this,id,'open',true);return;}
    if(!this.context||this.muted)return;
    const {pitch}=attackVoices[id]??attackVoices[huntById.get(id)?.combo]??attackVoices.tiger;
    this.note(pitch*1.8,pitch*2.32,this.context.currentTime,.095,.075,'sine',.008);
  }

  weave(id,pulse=0) {
    if (!this.context||this.muted) return;
    const now=this.context.currentTime;
    if (id==='emberbolt'||id==='counter'||id==='rail') {
      const pitch= id==='emberbolt'?375+pulse*85: id==='counter'?448:590;
      this.note(pitch,pitch*.32,now,.16,.10,'triangle',.004);
      this.rasp(now,.085,.12,id==='emberbolt'?1550:2300);
    } else if (id==='frostlance') {
      [587,783,1175].forEach((pitch,index)=>this.note(pitch,pitch*.98,now+index*.025,.29,.087,'sine',.007));
      this.rasp(now,.12,.07,1650);
    } else {
      this.note(id==='firewhirl'?220:328,72,now,.21,.11,'triangle',.009);
      this.rasp(now,.17,.12,1060);
    }
  }

  ultimate(skin,pulse=0) {
    if (!this.context||this.muted) return;
    const now=this.context.currentTime;
    const root=[128,168,221,196,260,112,281,151,392,175,104,277,233,91][skin];
    const noise=[1310,2170,2740,1560,960,1490,3150,1040,2080,1740,1330,1070,2650,660][skin];
    const ice=skin===4||skin===8||skin===11;
    this.rasp(now,.16,pulse===0?.19:.13,noise);
    this.note(root*(1+pulse*.27),root*(ice?.98:.36),now,ice?.38:.26,.155,ice?'sine':'triangle',.007);
    this.note(root*(ice?2.39:1.51),root*(ice?1.96:.87),now+.047,.24,.09,'triangle',.012);
    if (pulse===0) this.note(88,34,now+.027,.33,.136,'sine',.015);
  }

  ghostRifle() {
    if(!this.context||this.muted)return;
    const now=this.context.currentTime;
    this.rasp(now,.069,.21,2360);
    this.note(154,59,now,.14,.075,'triangle',.003);
    this.note(541,277,now+.023,.16,.046,'sine',.005);
  }

  arm(id) {
    playRelicVoice(this,id,'open');
  }

  skillAnticipation(id,duration) {
    if(!this.context||this.context.state!=='running'||this.muted)return;
    const root=130+(id.codePointAt(0)%9)*20;
    this.note(root*.68,root*1.38,this.context.currentTime,duration,.043,'sine',.012);
  }

  relicRoar(weapon){
    if(!this.context||this.muted)return;
    const now=this.context.currentTime;
    const pitch=64+(weapon.sigil%17)*3;
    this.rasp(now,.54,.31,185+weapon.sigil*8);
    this.note(pitch*.72,pitch*1.47,now,.43,.21,'sawtooth',.05);
    this.note(pitch*2.11,pitch*.66,now+.24,.51,.17,'triangle',.06);
  }

  boss(effect,phase=false) {
    if (!this.context) return;
    const now=this.context.currentTime;
    const pitch={water:53,ice:64,fire:44,root:46,feather:69,web:51,gold:55,void:41,blood:37}[effect]??48;
    this.note(pitch*1.49,pitch,now,phase?.73:1.29,.28,'triangle',.06);
    this.note(pitch*1.61,pitch*1.05,now+.10,phase?.64:1.07,.11,'sawtooth',.11);
    this.rasp(now+.11,.17,.26,phase?430:290);
    if (phase) this.note(pitch*4.4,pitch*1.8,now+.27,.52,.073,'sine',.038);
    this.duckMusic(.48,.36,.40);
  }

  duckMusic(depth=.52,holdSec=.24,releaseSec=.32) {
    const ctx=this.context;
    if(!ctx||!this.musicDuck||this.muted)return;
    const now=ctx.currentTime;
    const target=Math.max(.15,Math.min(1,depth));
    this.musicDuck.gain.setTargetAtTime(target,now,.025);
    this.duckUntil=Math.max(this.duckUntil??0,now+holdSec);
    this.duckRelease=Math.max(.08,releaseSec/3);
    this.ducking=true;
  }

  get counterDuck(){
    return !!this.context&&this.context.currentTime<(this.counterUntil??0);
  }

  counterBeat(mirror){
    if(!this.context||this.muted)return;
    const now=this.context.currentTime;
    this.counterUntil=now+.28;
    this.rasp(now,.18,mirror?.23:.38,mirror?3100:1420);
    this.note(mirror?350:135,mirror?98:40,now,.25,.25,'triangle',.006);
    this.note(82,35,now+.025,.29,.28,'sine',.007);
    this.duckMusic(.48,.36,.38);
    this.update();
  }

  skillContact(id,linked){
    playRelicVoice(this,id,'hit',linked);
  }

  tryAutoStart() {
    this.start().catch(()=>{});
  }

  installUnlock(target=globalThis) {
    if(!target?.addEventListener||this.unlockAbort)return;
    const events=['touchstart','pointerdown','keydown','click'];
    const controller=this.unlockAbort=new AbortController();
    const unlock=()=>{
      this.ensureContextSync();
      this.start().then(()=>{
        const scoreReady=!this.score.connecting&&(this.score.context||this.score.failed);
        const stReady=!this.soundtrack?.rawBuffer||(!this.soundtrack.connecting&&(this.soundtrack.source||this.soundtrack.blocked));
        if(this.context?.state==='running'&&scoreReady&&stReady){
          controller.abort();
          this.unlockAbort=null;
        }
      }).catch(()=>{});
    };
    for(const type of events)target.addEventListener(type,unlock,{capture:true,passive:true,signal:controller.signal});
  }

  emitUi(variant='click') {
    if(!this.context||this.muted||(this.mixSettings?.impact??100)<=0)return;
    const nowMs=globalThis.performance?.now?.()??Date.now();
    if(nowMs-this.lastUiAt<UI_THROTTLE_MS)return;
    this.lastUiAt=nowMs;
    const now=this.context.currentTime;
    const wasMuffled=this.muffled;
    const prevBus=this.cueBus;
    this.muffled=false;
    this.cueBus=this.uiBus??this.impactBus??this.master;
    try{
      if(variant==='primary'){
        this.note(560,780,now,.11,.36,'triangle',.006);
        this.note(1120,1320,now+.028,.10,.24,'sine',.005);
        this.rasp(now,.030,.16,3600);
      }else if(variant==='back'){
        this.note(480,280,now,.095,.30,'triangle',.006);
        this.note(320,190,now+.016,.080,.18,'sine',.005);
      }else if(variant==='toggle'){
        this.note(720,940,now,.065,.30,'sine',.005);
        this.rasp(now,.022,.12,4400);
      }else{
        this.note(480,640,now,.070,.32,'triangle',.005);
        this.note(960,720,now+.012,.048,.16,'sine',.005);
        this.rasp(now,.025,.15,3000);
      }
    }finally{
      this.muffled=wasMuffled;
      this.cueBus=prevBus;
    }
  }

  playUi(variant='click') {
    if(this.muted||(this.mixSettings?.impact??100)<=0)return;
    const context=this.ensureContextSync();
    if(!context)return;
    this.emitUi(variant);
    if(!this.score.context&&!this.score.connecting)this.start().catch(()=>{});
  }

  setMusicScene(state,enemies,time,{inRun=false}={}) {
    const cue=state==='play'?battleMusicCue(enemies,time):inRun?'reward':'cover';
    if(cue===this.musicCue)return;
    this.musicCue=cue;
    this.update();
  }

  update() {
    if(this.ducking&&this.context&&this.musicDuck&&this.context.currentTime>=(this.duckUntil??0)){
      this.musicDuck.gain.setTargetAtTime(1,this.context.currentTime,this.duckRelease??.11);
      this.ducking=false;
    }
    this.soundtrack?.sync();
    const active=this.active&&!this.muted&&!globalThis.document?.hidden&&!this.soundtrack?.selected;
    this.score.mix(active,this.musicCue??(this.danger?'boss':'explore'),this.counterDuck);
  }
}
