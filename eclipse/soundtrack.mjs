import {t as textForLocale} from './locale.mjs';
const databaseName='meow-revelation-music';
const storageKey=new URL('../',import.meta.url).pathname;
const defaultTrack=new URL('./audio/night-watch-metal.mp3',import.meta.url);

function storedTrack(mode,track) {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(databaseName,1);
    request.onupgradeneeded=()=>request.result.createObjectStore('tracks');
    request.onerror=()=>reject(request.error);
    request.onblocked=()=>reject(new Error('Music storage is busy'));
    request.onsuccess=()=>{
      const database=request.result;
      try{
        const transaction=database.transaction('tracks',mode);
        const store=transaction.objectStore('tracks');
        const operation=mode==='readwrite'?(track===null?store.delete(storageKey):store.put(track,storageKey)):store.get(storageKey);
        transaction.oncomplete=()=>{database.close();resolve(operation.result);};
        transaction.onabort=transaction.onerror=()=>{
          database.close();
          reject(transaction.error||new Error('Could not store music'));
        };
      }catch(error){database.close();reject(error);}
    };
  });
}

function makeVirtualMedia(duration=26.483) {
  return {
    paused:true,
    loop:true,
    currentTime:0,
    duration,
    play(){this.paused=false;return Promise.resolve();},
    pause(){this.paused=true;},
  };
}

function stopSource(source) {
  if(!source)return;
  try{source.stop();}catch{}
  try{source.disconnect();}catch{}
}

export class Soundtrack {
  constructor(audio) {
    this.audio=audio;
    this.input=document.getElementById('soundtrack-file');
    this.busy=true;
    this.message='正在讀取已儲存配樂⋯⋯';
    this.input.addEventListener('change',()=>{
      const file=this.input.files[0];
      this.input.value='';
      if(file)this.importTrack(file);
    });
    document.addEventListener('visibilitychange',()=>this.audio.update());
    this.ready=this.restore();
  }

  get available() {return !!(this.rawBuffer||this.buffer||this.media)&&!this.blocked;}

  get selected() {
    if(!this.available)return false;
    if(this.audio.musicCue==='cover')return false;
    if(!this.bundled||this.audio.score.failed)return true;
    return (this.audio.mixSettings?.musicStyle??'metal')==='metal';
  }

  get audible() {
    return this.selected&&!!this.media&&!this.media.paused&&(this.level??0)>0;
  }

  bind(button) {
    const status=document.createElement('small');
    status.className='soundtrack-status';
    status.setAttribute('role','status');
    button.after(status);
    button.addEventListener('click',()=>{
      if(!this.available&&!this.busy){
        this.busy=true;
        this.message='正在載入戰鬥配樂⋯⋯';
        this.paint();
        this.ready=this.restore();
      }else if(this.blocked){
        this.blocked=false;
        this.message=this.trackMessage;
        this.paint();
        this.audio.start().catch(()=>{});
        this.audio.update();
      }else this.input.click();
    });
    this.updateButton(button);
    status.textContent=textForLocale(this.message);
  }

  updateButton(button) {
    button.disabled=this.busy;
    button.textContent=textForLocale(this.busy?'正在載入配樂'
      :this.blocked||!this.available?'重試背景音樂':'更換背景音樂');
  }

  paint() {
    for(const button of document.querySelectorAll('.soundtrack-toggle'))this.updateButton(button);
    for(const status of document.querySelectorAll('.soundtrack-status'))status.textContent=textForLocale(this.message);
  }

  async restore() {
    try{
      const track=await storedTrack('readonly').catch(()=>null);
      const retired=track?.name&&/infinite[\s_-]*requiem/i.test(track.name);
      if(retired)await storedTrack('readwrite',null);
      if(track?.blob&&!retired){
        try{
          this.replace(await track.blob.arrayBuffer(),track.name);
          return;
        }catch{}
      }
      const response=await fetch(defaultTrack);
      if(!response.ok)throw new Error('Could not load the battle theme');
      const data=await response.arrayBuffer();
      if(!data.byteLength)throw new Error('Empty battle theme');
      this.replace(data,'巡夜交響 · nene',true);
    }catch{
      this.message='戰鬥配樂載入失敗，請按「重試背景音樂」。';
    }finally{
      this.busy=false;
      this.paint();
      this.audio.update();
    }
  }

  async importTrack(file) {
    if(this.busy)return;
    this.busy=true;
    this.message='正在保存背景音樂⋯⋯';
    this.paint();
    try{
      const data=await file.arrayBuffer();
      if(!data.byteLength)throw new Error('Empty audio file');
      if(this.audio.context){
        await this.audio.context.decodeAudioData(data.slice(0));
      }
      await storedTrack('readwrite',{blob:file,name:file.name});
      this.replace(data,file.name);
      if(this.audio.context)await this.connect(this.audio.context,this.audio.musicBus??this.audio.master);
    }catch{
      this.message='未能匯入，請檢查音訊格式及裝置儲存空間後重試。';
    }finally{
      this.busy=false;
      this.paint();
      this.audio.update();
    }
  }

  replace(rawBuffer,name,bundled=false) {
    stopSource(this.source);
    try{this.gain?.disconnect();}catch{}
    this.source=this.gain=null;
    this.buffer=null;
    this.connecting=null;
    this.startedAt=0;
    this.rawBuffer=rawBuffer;
    this.media=makeVirtualMedia(26.483);
    this.name=name;
    this.bundled=bundled;
    this.blocked=false;
    this.pending=null;
    this.level=0;
    this.trackMessage=bundled?'巡夜交響 · 戰鬥時自動循環':'已儲存離線配樂 · '+name;
    this.message=this.trackMessage;
  }

  async connect(context,destination) {
    if(!context||!destination||!this.rawBuffer)return;
    if(this.source&&this.context===context)return;
    if(this.connecting)return this.connecting;
    const raw=this.rawBuffer;
    this.connecting=(async()=>{
      const decoded=await context.decodeAudioData(raw.slice(0));
      // Track may have been replaced while decoding.
      if(this.rawBuffer!==raw)return;
      stopSource(this.source);
      try{this.gain?.disconnect();}catch{}
      const source=context.createBufferSource();
      const gain=context.createGain();
      source.buffer=decoded;
      source.loop=true;
      gain.gain.value=0;
      source.connect(gain).connect(destination);
      const startAt=context.currentTime+.02;
      source.start(startAt);
      this.context=context;
      this.buffer=decoded;
      this.source=source;
      this.gain=gain;
      this.level=0;
      this.startedAt=startAt;
      if(this.media)this.media.duration=decoded.duration||26.483;
    })().catch(()=>{
      this.failed();
    }).finally(()=>{
      this.connecting=null;
    });
    return this.connecting;
  }

  failed() {
    this.blocked=true;
    stopSource(this.source);
    this.source=null;
    if(this.media)this.media.paused=true;
    this.message='配樂播放中斷，請按「重試背景音樂」。';
    this.paint();
    this.audio.update();
  }

  sync(unlock=false) {
    const context=this.audio.context;
    // Pure Web Audio path: immune to iOS Safari HTMLAudioElement.play() lockouts.
    if(this.rawBuffer){
      if(!this.media)this.media=makeVirtualMedia(this.buffer?.duration||26.483);
      if(!this.selected||!context){
        if(this.gain&&context){
          this.gain.gain.setTargetAtTime(0,context.currentTime,.04);
        }
        this.level=0;
        this.media.paused=true;
        return;
      }
      if(!this.source&&!this.connecting){
        this.connect(context,this.audio.musicBus??this.audio.master).then(()=>this.audio.update()).catch(()=>{});
      }
      const active=this.audio.active&&!this.audio.muted&&!globalThis.document?.hidden&&context.state==='running';
      const base=this.audio.musicCue==='reward'?.76:1.0;
      const level=active?(this.audio.counterDuck?.40:base):0;
      if(this.gain&&this.level!==level){
        const falling=level<(this.level??0);
        this.level=level;
        this.gain.gain.setTargetAtTime(level,context.currentTime,falling?.02:.06);
      }else if(!this.gain){
        this.level=0;
      }
      const playing=active&&!!this.source;
      this.media.paused=!playing;
      if(playing&&this.buffer?.duration){
        this.media.currentTime=Math.max(0,(context.currentTime-this.startedAt)%this.buffer.duration);
      }
      return;
    }
    // Compatibility fallback for injected HTMLAudioElement/mock media without rawBuffer.
    const media=this.media;
    if(!media)return;
    if(!this.selected||!context){
      if(!media.paused)media.pause();
      return;
    }
    const active=this.audio.active&&!this.audio.muted&&!globalThis.document?.hidden&&context.state==='running';
    if(!active&&!unlock&&!this.source){media.pause();return;}
    if(!this.source){
      this.source=context.createMediaElementSource(media);
      this.gain=context.createGain();
      this.gain.gain.value=0;
      this.level=0;
      this.source.connect(this.gain).connect(this.audio.musicBus??this.audio.master);
    }
    const base=this.audio.musicCue==='reward'?.76:1.0;
    const level=active?(this.audio.counterDuck?.40:base):0;
    if(this.level!==level){
      const falling=level<this.level;
      this.level=level;
      this.gain.gain.setTargetAtTime(level,context.currentTime,falling?.02:.06);
    }
    if(!active&&(!unlock||globalThis.document?.hidden)){
      if(!this.pending)media.pause();
      return;
    }
    if(!media.paused||this.pending)return;
    const playing=media.play().catch(error=>{
      if(this.media===media&&error.name!=='AbortError')this.failed();
    }).finally(()=>{
      if(this.pending===playing){
        this.pending=null;
        this.sync();
      }
    });
    this.pending=playing;
  }
}
