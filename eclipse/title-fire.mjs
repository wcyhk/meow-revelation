const canvas=document.getElementById('poster-fire');
const cover=document.getElementById('cover');
const modal=document.getElementById('modal');
const game=document.getElementById('game');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const firePlate=new URL('./art/title-fire.mp4',import.meta.url);
const [poster,ascendant]=cover.querySelectorAll('.title-posters img');

const width=1536,height=1024;
const ctx=canvas.getContext('2d');
const video=document.createElement('video');
video.muted=true;
video.playsInline=true;
video.loop=true;
const lanterns=[
  {poster,lamp:{x:1148,y:748,w:67,h:72},lights:[
    [1146,728,118,105,0,.9],
    [1064,604,84,124,-.13,.42],
    [1145,854,146,55,-.09,.68],
    [1139,920,90,84,-.12,.53],
    [1221,712,89,160,.13,.27],
  ]},
  {poster:ascendant,lamp:{x:787,y:592,w:119,h:112},lights:[
    [795,550,199,161,.25,.86],
    [946,862,213,77,-.21,.56],
    [1035,246,88,78,-.47,.24],
  ]},
];

// The light plates contain the poster's own lit details. They keep the shape
// of ironwork and puddles as the flame brightens, without flattening shadows.
function lightPlate(scene){
  if(scene.plate||!scene.poster.complete||!scene.poster.naturalWidth)return;
  const plate=document.createElement('canvas');
  const mask=document.createElement('canvas');
  plate.width=mask.width=576;
  plate.height=mask.height=384;
  const source=plate.getContext('2d');
  const shade=mask.getContext('2d');
  shade.scale(mask.width/width,mask.height/height);
  for(const [x,y,rx,ry,rotation,amount] of scene.lights){
    shade.save();
    shade.translate(x,y);
    shade.rotate(rotation);
    shade.scale(rx,ry);
    const range=shade.createRadialGradient(0,0,0,0,0,1);
    range.addColorStop(0,`rgba(255,255,255,${amount})`);
    range.addColorStop(.45,`rgba(255,255,255,${amount*.64})`);
    range.addColorStop(1,'rgba(255,255,255,0)');
    shade.fillStyle=range;
    shade.fillRect(-1,-1,2,2);
    shade.restore();
  }
  source.filter='brightness(1.2) contrast(1.31) sepia(.36) saturate(1.33)';
  source.drawImage(scene.poster,0,0,plate.width,plate.height);
  source.filter='none';
  source.globalCompositeOperation='destination-in';
  source.drawImage(mask,0,0);
  scene.plate=plate;
}

const flame=document.createElement('canvas');
flame.width=96;
flame.height=120;
const sample=flame.getContext('2d');
const matte=document.createElement('canvas');
matte.width=96;
matte.height=120;
const cut=matte.getContext('2d');
cut.scale(45,58);
const edge=cut.createRadialGradient(1.09,1.08,.37,1.09,1.08,1);
edge.addColorStop(0,'#fff');
edge.addColorStop(.61,'#ffffffbd');
edge.addColorStop(1,'#fff0');
cut.fillStyle=edge;
cut.fillRect(0,0,2.2,2.1);

function flameSample(){
  if(video.readyState<2)return false;
  sample.globalCompositeOperation='source-over';
  sample.clearRect(0,0,96,120);
  sample.filter='contrast(1.25) saturate(.66)';
  sample.drawImage(video,302,483,130,248,0,0,96,120);
  sample.filter='none';
  sample.globalCompositeOperation='destination-in';
  sample.drawImage(matte,0,0);
  return true;
}

let frame=0,last=0,suspended=false,attempted=false,dirty=true;
function visible(){
  return !!ctx&&!suspended&&!document.hidden&&!cover.hidden&&modal.hidden
    &&!reduceMotion.matches&&!game.classList.contains('subdued-effects');
}

function fit(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  const resolution=Math.min(1,1024/w,720/h);
  canvas.width=Math.max(1,Math.round(w*resolution));
  canvas.height=Math.max(1,Math.round(h*resolution));
  const scale=Math.max(canvas.width/width,canvas.height/height);
  for(const scene of lanterns){
    const [x,y]=getComputedStyle(scene.poster).objectPosition.split(' ').map(value=>parseFloat(value)/100);
    scene.transform=[scale,0,0,scale,(canvas.width-width*scale)*x,(canvas.height-height*scale)*y];
  }
  dirty=false;
}

function paintScene(scene,time,blend,realFlame){
  if(blend<.015)return;
  const {lamp,plate,transform}=scene;
  const flicker=.52+.2*Math.sin(time*10.4)+.13*Math.sin(time*17.9+.67)+.11*Math.sin(time*6.7+.85);
  ctx.setTransform(...transform);
  if(plate){
    ctx.globalAlpha=(.09+flicker*.27)*blend;
    ctx.drawImage(plate,0,0,width,height);
  }
  if(realFlame){
    ctx.globalAlpha=(.27+flicker*.22)*blend;
    const bend=Math.sin(time*3.8)*lamp.w*.05;
    ctx.drawImage(flame,lamp.x-lamp.w*.5+bend,lamp.y-lamp.h,lamp.w,lamp.h);
  }
  for(let n=0;n<8;n++){
    const speed=1.4+(n%5)*.18;
    const life=(time/speed+n*.618)%1;
    const x=lamp.x+Math.sin(n*3.87+life*3)*(6+life*17)+(n%3-1)*9;
    const y=lamp.y-14-life*70;
    ctx.globalAlpha=(1-life)*Math.min(1,life*7)*blend*(n%3===0?.5:.26);
    ctx.fillStyle=n%3===0?'#ffd582':'#de9b4b';
    ctx.fillRect(x,y,n%3===0?1.9:1.2,n%3===0?2.1:1.2);
  }
}

function draw(now){
  frame=0;
  if(!visible())return;
  frame=requestAnimationFrame(draw);
  if(now-last<38&&!dirty)return;
  const time=now*.001;
  last=now;
  if(dirty)fit();
  ctx.resetTransform();
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const blend=Number(getComputedStyle(ascendant).opacity);
  const realFlame=flameSample();
  for(const scene of lanterns)lightPlate(scene);
  paintScene(lanterns[0],time,1-blend,realFlame);
  paintScene(lanterns[1],time,blend,realFlame);
  if(!canvas.hasAttribute('data-playing'))canvas.dataset.playing='';
  if(realFlame&&!canvas.hasAttribute('data-wick'))canvas.dataset.wick='';
}

async function loadFlame(){
  attempted=true;
  try{
    // Blob playback works with the offline cache on browsers that request
    // byte ranges for a normal video response.
    const response=await fetch(firePlate,{priority:'low'});
    if(!response.ok)return;
    video.src=URL.createObjectURL(await response.blob());
    if(visible())await video.play();
  }catch{
    // The poster's painted highlights still provide the light movement.
  }
}

function sync(){
  if(!visible()){
    if(frame)cancelAnimationFrame(frame);
    frame=0;
    video.pause();
    delete canvas.dataset.playing;
    return;
  }
  if(!frame)frame=requestAnimationFrame(draw);
  if(!attempted)loadFlame();
  else if(video.src&&video.paused)video.play().catch(()=>{});
}

const state=new MutationObserver(sync);
for(const panel of [cover,modal])state.observe(panel,{attributes:true,attributeFilter:['hidden']});
state.observe(game,{attributes:true,attributeFilter:['class']});
new ResizeObserver(()=>{dirty=true;}).observe(canvas);
reduceMotion.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
window.addEventListener('pagehide',event=>{
  suspended=true;
  sync();
  if(!event.persisted&&video.src)URL.revokeObjectURL(video.src);
});
window.addEventListener('pageshow',()=>{suspended=false;sync();});
sync();
