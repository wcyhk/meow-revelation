const loopSeconds=64*60/135;
const stems=['requiem-grove','requiem-pressure','requiem-warden','requiem-crown']
  .map(name=>new URL('./audio/'+name+'.mp3',import.meta.url));

// Grove pulse, syncopated percussion, low brass and high choir share one clock.
const arrangements={
  cover:   [.76,.28,.22,.34],
  explore: [.92,.44,.22,.08],
  elite:   [.94,.70,.46,.16],
  boss:    [.95,.86,.78,.30],
  duel:    [.96,.94,.88,.44],
  silver:  [.78,.58,.54,.66],
  crimson: [.94,.88,.86,.40],
  eclipse: [.86,.96,.88,.98],
  reward:  [.68,.18,.12,.22],
};
const wardenForms=['silver','crimson','eclipse'];

export function battleMusicCue(enemies,time=0) {
  let elite=false,bosses=0,transformed=false;
  for(const enemy of enemies){
    if(enemy.hp<=0||enemy.possessed||enemy.turnedUntil>time)continue;
    if(enemy.kind==='boss'){
      if(enemy.spec.finalWarden)return wardenForms[enemy.bossPhase]??'silver';
      bosses++;
      transformed||=enemy.bossPhase>0;
    }
    elite||=!!enemy.omen;
  }
  if(bosses>1||transformed)return 'duel';
  if(bosses===1)return 'boss';
  return elite?'elite':'explore';
}

export class PulseScore {
  preload() {
    this.loading??=Promise.all(stems.map(async (url,index)=>{
      try{
        const response=await fetch(url,{priority:index<2?'auto':'low'});
        return response.ok?await response.arrayBuffer():null;
      }catch{return null;}
    }));
    return this.loading;
  }

  async connect(context,destination) {
    if(this.context)return;
    this.connecting??=this.begin(context,destination).catch(()=>{
      this.failed=true;
    }).finally(()=>{
      this.loading=null;
      this.connecting=null;
    });
    return this.connecting;
  }

  async begin(context,destination) {
    const files=await this.preload();
    const buffers=await Promise.all(files.map(async file=>{
      if(!file)return null;
      try{return await context.decodeAudioData(file);}
      catch{return null;}
    }));
    if(!buffers[0]){this.failed=true;return;}
    const bus=context.createGain();
    const tracks=buffers.map(buffer=>{
      if(!buffer)return null;
      const source=context.createBufferSource();
      const gain=context.createGain();
      gain.gain.value=0;
      source.buffer=buffer;
      source.loop=true;
      source.loopEnd=Math.min(buffer.duration,loopSeconds);
      source.connect(gain).connect(bus);
      return {source,gain};
    });
    const startTime=context.currentTime+.07;
    for(const track of tracks)track?.source.start(startTime);
    bus.gain.value=0;
    bus.connect(destination);
    this.bus=bus;
    this.tracks=tracks;
    this.context=context;
    this.failed=false;
  }

  mix(active,cue,counterDuck=false) {
    if(!this.context)return;
    const now=this.context.currentTime;
    const level=active?(counterDuck?.38:1.0):0;
    if(level!==this.level){
      this.level=level;
      this.bus.gain.setTargetAtTime(level,now,counterDuck?.02:.07);
    }
    if(cue===this.cue)return;
    this.cue=cue;
    const volumes=arrangements[cue]??arrangements.explore;
    const fade=cue==='reward'||cue==='cover'?.24:.12;
    for(let index=0;index<this.tracks.length;index++){
      this.tracks[index]?.gain.gain.setTargetAtTime(volumes[index],now,fade);
    }
  }
}
