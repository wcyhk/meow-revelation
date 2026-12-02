import {local} from './journey-copy.mjs';
import {t as textForLocale} from './locale.mjs';
import {photoControls} from './replay-photo.mjs';

const seconds=7;
const sampleInterval=1/15;
const actorCap=14;
const hazardCap=14;
const eventCap=32;
const kinds=new Set(['circle','cone','ring','line','projectile','residue']);
const ink=(tint,fallback)=>Number.isInteger(tint)?'#'+tint.toString(16).padStart(6,'0'):fallback;
const place=({x,z,radius,style})=>({x,z,radius,style});
const location=({x,z})=>({x,z});
const lerp=(a,b,t)=>a+(b-a)*t;
const finitePoint=point=>Number.isFinite(point?.x)&&Number.isFinite(point?.z);

export class HighlightRecorder {
  constructor(){
    this.reset(null);
  }

  reset(stage){
    this.stage=stage;
    this.frames=[];
    this.events=[];
    this.last=-Infinity;
    this.actors=new WeakMap();
    this.actorId=0;
    this.arena=null;
    this.bossName=null;
    this.witnessedCombat=false;
  }

  record(time,hero,enemies,hazards,arena,force=false){
    if(!this.stage||!finitePoint(hero)||!Number.isFinite(time)||!force&&time-this.last<sampleInterval)return;
    const units=[];
    const capture=enemy=>{
      if(units.length>=actorCap||!finitePoint(enemy))return;
      if(enemy.kind==='boss'&&enemy.spec?.name)this.bossName=enemy.spec.name;
      if(!this.actors.has(enemy))this.actors.set(enemy,++this.actorId);
      units.push({id:this.actors.get(enemy),x:enemy.x,z:enemy.z,face:enemy.face,frame:enemy.spec?.frame,
        height:enemy.spec?.height??2,tint:enemy.spec?.tint,boss:enemy.kind==='boss',down:enemy.hp<=0,
        charging:!!enemy.attack});
    };
    for(const enemy of enemies)if(enemy.kind==='boss')capture(enemy);
    for(const enemy of enemies)if(enemy.kind!=='boss'&&enemy.hp>0)capture(enemy);
    if(units.some(unit=>!unit.down))this.witnessedCombat=true;
    const effects=[];
    for(const hazard of hazards){
      if(effects.length>=hazardCap)break;
      if(!kinds.has(hazard.kind)||hazard.windup?.interrupted||!finitePoint(hazard))continue;
      effects.push({kind:hazard.kind==='residue'?hazard.shape:hazard.kind,x:hazard.x,z:hazard.z,
        radius:hazard.radius,width:hazard.width,angle:hazard.angle,friendly:!!hazard.friendly,
        lasting:hazard.kind==='residue'});
    }
    if(arena){
      const props=arena.pillars?.map(place)??[];
      const sigils=arena.points?.filter(site=>!site.done).map(place)??[];
      this.arena={props,sigils};
    }
    const frame=hero.hp<=0?40:hero.rolling>0||hero.move>.32?1:hero.motion||hero.slash?2:0;
    const player={...location(hero),face:hero.face,frame,roll:hero.rolling>0,down:hero.hp<=0};
    const sample={time,player,units,effects};
    if(time===this.last)this.frames[this.frames.length-1]=sample;
    else this.frames.push(sample);
    this.last=time;
    const cutoff=time-seconds;
    while(this.frames.length>2&&this.frames[1].time<cutoff)this.frames.shift();
    while(this.events[0]?.time<cutoff)this.events.shift();
  }

  mark(kind,time,point,label){
    if(!this.stage||!finitePoint(point)||!Number.isFinite(time))return;
    this.events.push({kind,time,...location(point),label:typeof label==='string'?label:undefined});
    if(this.events.length>eventCap)this.events.shift();
  }

  finish(){
    if(!this.witnessedCombat||this.frames.length<2||this.last-this.frames[0].time<.25)return null;
    const frames=[...this.frames];
    const props=(this.stage.props??[]).map(place);
    const pillars=this.arena?.props??[];
    const sigils=this.arena?.sigils??[];
    return {stage:this.stage,frames,props,pillars,sigils,bossName:this.bossName,
      events:this.events.filter(event=>event.time>=frames[0].time&&event.time<=this.last+.10)};
  }
}

const makeButton=(label,style='secondary')=>{
  const button=document.createElement('button');
  button.type='button';
  button.className=style;
  button.textContent=label;
  return button;
};

function eventCopy(kind){
  switch(kind){
    case 'counter':return local('場地反制','场地反制','Arena counter','地形カウンター');
    case 'roll':return local('翻滾','翻滚','Dodge roll','回避ロール');
    case 'skill':return local('神器技能','神器技能','Relic skill','神器スキル');
    case 'finish':return local('擊倒頭目','击倒首领','Boss defeated','ボス撃破');
    default:return local('受擊','受击','Hit taken','被弾');
  }
}

const eventColors={counter:'#80ecdf',roll:'#f3ccc0',skill:'#ffdb77',finish:'#fff1c2',hurt:'#ff856f'};

function bounds(frames){
  let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity;
  for(const {player,units} of frames)for(const point of [player,...units]){
    left=Math.min(left,point.x);right=Math.max(right,point.x);
    near=Math.min(near,point.z);far=Math.max(far,point.z);
  }
  return {x:(left+right)/2,z:(near+far)/2,width:right-left,height:far-near};
}

function staticScenery(replay,view,visuals,canvas,area){
  if(view?.stage!==replay.stage||!view.renderer||!view.camera?.isOrthographicCamera)return null;
  const camera=view.camera.clone();
  const vector=camera.position.clone();
  const forward=camera.getWorldDirection(vector.clone());
  camera.position.set(area.x,.75,area.z).addScaledVector(forward,-30);
  const span=Math.max(9,area.width+6,(area.height*.72+6)*canvas.width/canvas.height);
  camera.zoom=1;
  camera.left=-span/2;
  camera.right=span/2;
  camera.top=span/2*canvas.height/canvas.width;
  camera.bottom=-camera.top;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const actors=visuals.flatMap(visual=>visual?[visual.art,visual.shade,visual.rim,visual.weapon?.model,
    visual.weapon?.glow,visual.effigy,visual.bestiary?.root,visual.ascendantAura?.root]:[]);
  const masks=[...actors,...view.effects.map(effect=>effect.mesh),...view.attackWarnings.active.map(warning=>warning.indicator.group),
    ...view.combatSpellFx.active.map(effect=>effect.effect.group),view.glyphBatch?.mesh,view.sigilPreview,view.motes.mesh]
    .filter(node=>node?.visible);
  const restore=[...new Set(masks)];
  const image=document.createElement('canvas');
  image.width=canvas.width;
  image.height=canvas.height;
  try{
    for(const node of restore)node.visible=false;
    view.renderer.render(view.scene,camera);
    image.getContext('2d').drawImage(view.canvas,0,0,image.width,image.height);
  }catch{return null;}
  finally{
    for(const node of restore)node.visible=true;
    view.backdropDirty=true;
  }
  const backdrop={image,scale:canvas.width/span,project(x,z,y=0){
    vector.set(x,y,z).project(camera);
    return [(vector.x+1)*canvas.width/2,(1-vector.y)*canvas.height/2];
  }};
  paintPillars(image.getContext('2d'),backdrop,replay.pillars);
  return backdrop;
}

function mapScenery(replay,canvas,area){
  const scale=Math.min(canvas.width/Math.max(12,area.width+6),canvas.height/Math.max(6,area.height*.62+6));
  const project=(x,z,y=0)=>[canvas.width/2+(x-area.x)*scale,canvas.height*.56+((z-area.z)*.62-y*.78)*scale];
  const image=document.createElement('canvas');
  image.width=canvas.width;
  image.height=canvas.height;
  const ctx=image.getContext('2d');
  const light=ctx.createRadialGradient(canvas.width/2,canvas.height*.43,25,canvas.width/2,canvas.height*.54,canvas.width*.60);
  light.addColorStop(0,'#302a32');light.addColorStop(1,'#11121b');
  ctx.fillStyle=light;ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.lineWidth=.8;
  ctx.strokeStyle='#9e829432';
  ctx.beginPath();
  for(let index=-14;index<=14;index+=1.5){
    ctx.moveTo(...project(index,-14));ctx.lineTo(...project(index,13));
    ctx.moveTo(...project(-14,index));ctx.lineTo(...project(14,index));
  }
  ctx.stroke();
  for(const point of replay.props){
    const [x,y]=project(point.x,point.z);
    const r=(point.radius??.7)*scale;
    ctx.fillStyle='#281f2b';ctx.strokeStyle='#756274';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(x,y,r,r*.57,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#7f6b79';
    ctx.beginPath();ctx.ellipse(x,y-r*.3,r*.76,r*.26,0,0,Math.PI*2);ctx.fill();
  }
  const backdrop={image,project,scale};
  paintPillars(ctx,backdrop,replay.pillars);
  return backdrop;
}

function paintPillars(ctx,{project},pillars){
  for(const {x,z,radius=.72} of pillars){
    const left=project(x-radius,z),right=project(x+radius,z);
    const lip=project(x,z+radius*.65),top=1.7;
    const topLeft=project(x-radius*.80,z,top),topRight=project(x+radius*.80,z,top);
    const topLip=project(x,z+radius*.52,top);
    ctx.save();
    ctx.lineWidth=1.3;ctx.strokeStyle='#a88c89';ctx.fillStyle='#29212d';
    ctx.beginPath();ctx.moveTo(...left);ctx.lineTo(...topLeft);ctx.lineTo(...topRight);
    ctx.lineTo(...right);ctx.lineTo(...lip);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle='#664e62';
    ctx.beginPath();ctx.moveTo(...topLeft);ctx.lineTo(...project(x,z-radius*.52,top));
    ctx.lineTo(...topRight);ctx.lineTo(...topLip);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(...topLip);ctx.lineTo(...lip);ctx.stroke();
    ctx.restore();
  }
}

function groundPath(ctx,project,x,z,radius,start=0,end=Math.PI*2){
  const path=(angle)=>project(x+Math.cos(angle)*radius,z+Math.sin(angle)*radius);
  ctx.moveTo(...path(start));
  for(let i=1;i<=24;i++)ctx.lineTo(...path(lerp(start,end,i/24)));
}

function telegraph(ctx,{project,scale},hazard){
  const {x,z,kind,radius=1,width=.6,angle=0,friendly,lasting}=hazard;
  ctx.strokeStyle=friendly?'#aaf2d3c0':lasting?'#ff836c75':'#ff987fdf';
  ctx.fillStyle=friendly?'#62d9a339':lasting?'#ff7b5730':'#e94b4f34';
  ctx.lineWidth=kind==='projectile'?3:1.7;
  ctx.beginPath();
  if(kind==='line'){
    const dx=Math.cos(angle),dz=Math.sin(angle);
    const corner=(u,v)=>project(x+dx*u-dz*v,z+dz*u+dx*v);
    ctx.moveTo(...corner(-radius/2,-width));ctx.lineTo(...corner(radius/2,-width));
    ctx.lineTo(...corner(radius/2,width));ctx.lineTo(...corner(-radius/2,width));
  }else if(kind==='cone'){
    groundPath(ctx,project,x,z,radius,angle-width,angle+width);
    ctx.lineTo(...project(x,z));
  }else if(kind==='projectile'){
    ctx.arc(...project(x,z,.51),Math.max(3,scale*.15),0,Math.PI*2);
  }else{
    groundPath(ctx,project,x,z,radius);
    if(kind==='ring')groundPath(ctx,project,x,z,Math.max(radius-width,.08),Math.PI*2,0);
  }
  ctx.closePath();ctx.fill('evenodd');ctx.stroke();
}

function actor(ctx,{project,scale},atlas,frame,next,mix,hero=false){
  const x=lerp(frame.x,next?.x??frame.x,mix),z=lerp(frame.z,next?.z??frame.z,mix);
  const [px,py]=project(x,z);
  const tint=hero?'#fff1c9':ink(frame.tint,frame.boss?'#ff946f':'#d08d7d');
  const width=scale*(hero?.38:frame.boss?.58:.32);
  ctx.save();
  ctx.globalAlpha=frame.down?.43:1;
  ctx.strokeStyle=tint;ctx.fillStyle=tint;
  ctx.lineWidth=hero?2.7:1.4;
  ctx.beginPath();
  ctx.ellipse(px,py,width,width*.48,0,0,Math.PI*2);
  ctx.stroke();
  if(frame.charging){
    ctx.beginPath();ctx.ellipse(px,py,width*1.3,width*.65,0,0,Math.PI*2);ctx.stroke();
  }
  const sprite=atlas?.[frame.frame]?.image;
  const height=Math.max(22,Math.min(scale*3.2,scale*(hero?1.57:frame.height*.46)));
  if(sprite){
    const aspect=sprite.width/sprite.height;
    ctx.translate(px,py+2);
    ctx.scale(frame.face<0?-1:1,1);
    if(frame.roll)ctx.rotate(lerp(-.28,.38,mix));
    ctx.drawImage(sprite,-height*aspect/2,-height,height*aspect,height);
  }else{
    ctx.globalAlpha*=.8;
    ctx.beginPath();ctx.moveTo(px,py-width*1.68);ctx.lineTo(px+width*.59,py-width*.85);
    ctx.lineTo(px,py-width*.36);ctx.lineTo(px-width*.59,py-width*.85);ctx.fill();
  }
  ctx.restore();
}

export function highlightButton(replay,view,visuals=[]){
  if(!replay)return null;
  const label=local('重播最後幾秒','重播最后几秒','Replay the finish','最後の数秒を再生');
  const button=makeButton(label);
  button.classList.add('highlight-entry');
  button.addEventListener('click',()=>openReplay(replay,view,visuals));
  return button;
}

function paintFrame(ctx,backdrop,replay,atlas,index,absolute,labels=true){
  const current=replay.frames[index],next=replay.frames[index+1];
  const mix=next?(absolute-current.time)/(next.time-current.time):0;
  ctx.drawImage(backdrop.image,0,0);
  for(const sigil of replay.sigils)telegraph(ctx,backdrop,{...sigil,kind:'ring',width:.08,radius:sigil.radius??.55,friendly:true});
  for(const hazard of current.effects)telegraph(ctx,backdrop,hazard);
  for(const enemy of current.units)actor(ctx,backdrop,atlas,enemy,next?.units.find(unit=>unit.id===enemy.id),mix);
  actor(ctx,backdrop,atlas,current.player,next?.player,mix,true);
  for(const event of replay.events){
    const age=absolute-event.time;
    if(age<0||age>.85)continue;
    const [x,y]=backdrop.project(event.x,event.z);
    ctx.save();
    ctx.strokeStyle=ctx.fillStyle=eventColors[event.kind]??'#ffdb94';
    ctx.globalAlpha=1-age/.85;
    ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(x,y,16+age*47,8+age*24,0,0,Math.PI*2);ctx.stroke();
    ctx.font='bold 17px sans-serif';ctx.textAlign='center';
    if(labels)ctx.fillText(event.label?textForLocale(event.label):eventCopy(event.kind),x,y-48-age*18);
    ctx.restore();
  }
}

function clipFormat(){
  if(!globalThis.MediaRecorder||!HTMLCanvasElement.prototype.captureStream)return null;
  return ['video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']
    .find(type=>MediaRecorder.isTypeSupported(type))??null;
}

async function portraitClip(replay,view,visuals,onProgress,signal,mimeType){
  const scene=document.createElement('canvas');
  scene.width=840;scene.height=494;
  const raw=scene.getContext('2d');
  const area=bounds(replay.frames);
  const backdrop=staticScenery(replay,view,visuals,scene,area)??mapScenery(replay,scene,area);
  const result=document.createElement('canvas');
  result.width=540;result.height=960;
  const ctx=result.getContext('2d');
  const stream=result.captureStream(30);
  const mime=mimeType.split(';')[0];
  const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:2200000});
  const chunks=[];
  const stopped=new Promise((resolve,reject)=>{
    recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
    recorder.onstop=()=>resolve(new Blob(chunks,{type:mime}));
    recorder.onerror=event=>reject(event.error);
  });
  let tick=0,first,index=0;
  const frames=replay.frames,begin=frames[0].time,duration=frames.at(-1).time-begin;
  const floor=local(`第 ${replay.stage.floor} 層`,`第 ${replay.stage.floor} 层`,`Floor ${replay.stage.floor}`,`${replay.stage.floor}階`);
  const boss=replay.bossName??replay.stage.guardian?.name;
  const title=local('貓貓啟示錄','猫猫启示录','Meow Revelation','猫猫黙示録');
  const caption=(text,y,size,color)=>{
    ctx.font=`bold ${size}px sans-serif`;ctx.fillStyle=color;ctx.textAlign='center';ctx.fillText(text,270,y,480);
  };
  function draw(now){
    first??=now;
    const elapsed=Math.min(duration,(now-first)/1000),absolute=begin+elapsed;
    while(index<frames.length-1&&frames[index+1].time<=absolute)index++;
    paintFrame(raw,backdrop,replay,view?.atlas,index,absolute);
    ctx.fillStyle='#13141c';ctx.fillRect(0,0,540,960);
    const [x]=backdrop.project(frames[index].player.x,frames[index].player.z);
    const crop=Math.max(0,Math.min(scene.width-510,x-255));
    ctx.drawImage(scene,crop,0,510,scene.height,0,215,540,523);
    caption(title,105,38,'#f4d8ad');
    caption(floor+' · '+textForLocale(replay.stage.name),155,23,'#dfb890');
    if(boss)caption(textForLocale(boss),194,21,'#ebd4c2');
    const counter=[...replay.events].reverse().find(event=>event.kind==='counter'&&absolute>=event.time);
    if(counter)caption(eventCopy(counter.kind),808,32,'#83efdb');
    caption(elapsed.toFixed(1)+'s',876,21,'#dfb890');
    ctx.fillStyle='#ffcb89';ctx.fillRect(45,906,450*(elapsed/duration),5);
    onProgress(Math.round(elapsed/duration*100));
    if(elapsed<duration&&!signal.aborted)tick=requestAnimationFrame(draw);
    else if(recorder.state!=='inactive')recorder.stop();
  }
  const abort=()=>{cancelAnimationFrame(tick);if(recorder.state!=='inactive')recorder.stop();};
  signal.addEventListener('abort',abort,{once:true});
  try{
    recorder.start();
    tick=requestAnimationFrame(draw);
    const blob=await stopped;
    if(signal.aborted||!blob.size)return;
    const address=URL.createObjectURL(blob);
    const href=document.createElement('a');
    href.href=address;
    href.download='meow-revelation-floor-'+replay.stage.floor+(mime==='video/mp4'?'.mp4':'.webm');
    href.click();
    setTimeout(()=>URL.revokeObjectURL(address),15000);
  }finally{
    signal.removeEventListener('abort',abort);
    cancelAnimationFrame(tick);
    for(const track of stream.getTracks())track.stop();
  }
}

function openReplay(replay,view,visuals){
  const dialog=document.createElement('dialog');
  dialog.className='highlight-replay';
  const heading=document.createElement('h2');
  heading.id='highlight-name';
  heading.textContent=local('戰鬥重播','战斗重播','Combat replay','戦闘リプレイ');
  dialog.setAttribute('aria-labelledby',heading.id);
  const header=document.createElement('header');
  const close=makeButton(local('關閉','关闭','Close','閉じる'));
  close.addEventListener('click',()=>dialog.close());
  header.append(heading,close);
  const canvas=document.createElement('canvas');
  canvas.width=840;canvas.height=492;
  canvas.setAttribute('aria-label',textForLocale(replay.stage.name));
  const controls=document.createElement('div');
  controls.className='highlight-controls';
  const toggle=makeButton('');
  const timeline=document.createElement('input');
  timeline.type='range';timeline.min='0';timeline.step='.02';
  timeline.setAttribute('aria-label',local('重播時間','重播时间','Playback position','再生位置'));
  const elapsed=document.createElement('output');
  controls.append(toggle,timeline,elapsed);
  const markers=document.createElement('div');
  markers.className='highlight-markers';
  const output=document.createElement('div');
  output.className='highlight-export';
  const format=clipFormat();
  const exportLabel=local('下載直式短片','下载竖版短片','Download portrait clip','縦型クリップを保存');
  const exportButton=makeButton(exportLabel);
  const exporter=new AbortController();
  const status=document.createElement('output');
  status.setAttribute('role','status');
  if(format)output.append(exportButton,status);
  dialog.append(header,canvas,controls,markers,output);
  document.body.append(dialog);
  const ctx=canvas.getContext('2d');
  const frames=replay.frames,begin=frames[0].time;
  const duration=frames.at(-1).time-begin;
  timeline.max=String(duration);
  const playLabel=local('播放','播放','Play','再生'),pauseLabel=local('暫停','暂停','Pause','一時停止');
  let stamp,animation=0,elapsedTime=0,index=0,backdrop;
  let playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setPlaying=next=>{playing=next;toggle.textContent=playing?pauseLabel:playLabel;};
  const seek=next=>{elapsedTime=Math.max(0,Math.min(next,duration));index=0;};
  const refresh=()=>{if(!animation)animation=requestAnimationFrame(draw);};
  setPlaying(playing);
  output.append(photoControls(canvas,()=>{
    setPlaying(false);
    const frame=index,time=begin+elapsedTime;
    return (context,labels)=>{if(backdrop)paintFrame(context,backdrop,replay,view?.atlas,frame,time,labels);};
  },textForLocale(replay.stage.name)));
  timeline.addEventListener('input',()=>{seek(Number(timeline.value));setPlaying(false);refresh();});
  toggle.addEventListener('click',()=>{if(elapsedTime>=duration)seek(0);stamp=undefined;setPlaying(!playing);refresh();});
  exportButton.addEventListener('click',async()=>{
    setPlaying(false);
    exportButton.disabled=true;
    status.textContent='0%';
    try{
      await portraitClip(replay,view,visuals,value=>{status.textContent=value+'%';},exporter.signal,format);
      status.textContent=local('已輸出','已导出','Exported','書き出し完了');
    }catch{status.textContent=local('暫時未能輸出','暂时无法导出','Export unavailable','書き出しできません');}
    finally{exportButton.disabled=false;}
  });
  for(const event of replay.events.filter(item=>item.kind==='counter'||item.kind==='finish'||item.kind==='roll').slice(-5)){
    const marker=makeButton(eventCopy(event.kind));
    const position=(event.time-begin).toFixed(1);
    marker.textContent+=` · ${position}s`;
    marker.addEventListener('click',()=>{seek(Math.max(0,event.time-begin-.48));stamp=undefined;setPlaying(true);refresh();});
    markers.append(marker);
  }
  dialog.addEventListener('close',()=>{exporter.abort();cancelAnimationFrame(animation);dialog.remove();},{once:true});
  dialog.showModal();
  const area=bounds(frames);
  const draw=now=>{
    animation=0;
    if(!dialog.open)return;
    backdrop??=staticScenery(replay,view,visuals,canvas,area)??mapScenery(replay,canvas,area);
    if(playing&&stamp!==undefined)elapsedTime=Math.min(duration,elapsedTime+Math.min(.10,(now-stamp)/1000));
    if(elapsedTime===duration)setPlaying(false);
    stamp=now;
    const absolute=begin+elapsedTime;
    while(index<frames.length-1&&frames[index+1].time<=absolute)index++;
    paintFrame(ctx,backdrop,replay,view?.atlas,index,absolute);
    timeline.value=String(elapsedTime);
    elapsed.textContent=elapsedTime.toFixed(1)+' / '+duration.toFixed(1)+'s';
    if(playing)refresh();
  };
  refresh();
}
