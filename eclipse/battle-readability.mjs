import {local} from './journey-copy.mjs';
import {withinThreat} from './threats.mjs?v=journey-handoff-1';

const shapes=new Set(['circle','line','cone','ring']);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

export function urgentThreat(hazards,hero){
  let selected=null,score=Infinity;
  for(const hazard of hazards){
    if(!shapes.has(hazard.kind)||hazard.friendly||hazard.windup?.interrupted||hazard.owner?.hp<=0
      ||!(hazard.delay>0&&hazard.delay<=.80)||!Number.isFinite(hazard.damage)||hazard.damage<=0)continue;
    const near=withinThreat(hero,hazard);
    const gap=Math.max(0,distance(hero,hazard)-hazard.radius*(hazard.kind==='line'?.5:1));
    if(!near&&gap>1.8)continue;
    const priority=hazard.delay+gap*.16-(near?1:0);
    if(priority<score){score=priority;selected=hazard;}
  }
  return selected;
}

function paintShape(ctx,view,hazard){
  const {x,z,kind,radius,width,angle}=hazard;
  const path=(px,pz,first=false)=>{
    const screen=view.project(px,.09,pz);
    if(first)ctx.moveTo(screen.x,screen.y);
    else ctx.lineTo(screen.x,screen.y);
  };
  const arc=(size,from,to,first)=>{
    for(let i=0;i<=18;i++){
      const yaw=from+i/18*(to-from);
      path(x+Math.cos(yaw)*size,z+Math.sin(yaw)*size,first&&i===0);
    }
  };
  ctx.beginPath();
  if(kind==='line'){
    const dx=Math.cos(angle),dz=Math.sin(angle),length=radius*.5;
    const corner=(a,b,first)=>path(x+dx*a-dz*b,z+dz*a+dx*b,first);
    corner(-length,-width,true);corner(length,-width);corner(length,width);corner(-length,width);
  }else if(kind==='cone'){
    path(x,z,true);arc(radius,angle-width,angle+width,false);
  }else{
    arc(radius,0,Math.PI*2,true);
    if(kind==='ring'&&radius>width)arc(radius-width,0,Math.PI*2,true);
  }
  ctx.closePath();
}

export class BattleReadability {
  constructor(game){
    this.game=game;
    this.canvas=document.createElement('canvas');
    this.canvas.className='battle-warning-overlay';
    this.canvas.hidden=true;
    this.canvas.setAttribute('aria-hidden','true');
    this.ctx=this.canvas.getContext('2d');
    game.ui.hud.append(this.canvas);
    this.next=0;
    this.pinged=new WeakSet();
  }

  hide(){this.canvas.hidden=true;}

  render(frame){
    const {game,canvas,ctx}=this;
    const {view,hero,hazards}=game;
    if(!ctx||game.state!=='play'||game.discovery||game.combatCloseup||!view.width||!view.height){
      this.hide();return;
    }
    if(frame<this.next)return;
    this.next=frame+34;
    const danger=urgentThreat(hazards,hero);
    let border,alarmTime=Infinity;
    for(const hazard of hazards){
      const owner=hazard.owner;
      if(!owner||owner.hp<=0||hazard.friendly||hazard.kind==='projectile'||hazard.windup?.interrupted
        ||!Number.isFinite(hazard.damage)||hazard.damage<=0||!(hazard.delay>0&&hazard.delay<alarmTime&&hazard.delay<.95)
        ||!(distance(owner,hero)<=28))continue;
      const screen=view.project(owner.x,owner.spec?.height*.45||1,owner.z);
      if(!Number.isFinite(screen.x)||!Number.isFinite(screen.y))continue;
      if(screen.x>=-10&&screen.x<=view.width+10&&screen.y>=-10&&screen.y<=view.height+10)continue;
      alarmTime=hazard.delay;
      border={screen,owner,key:hazard.windup??hazard};
    }
    if(!danger&&!border){this.hide();return;}
    if(canvas.width!==view.width||canvas.height!==view.height){
      canvas.width=view.width;
      canvas.height=view.height;
    }
    canvas.hidden=false;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    const stripes=game.hudAccessibility?.current.patterns;
    if(danger){
      paintShape(ctx,view,danger);
      ctx.setLineDash([]);
      ctx.lineJoin='round';
      ctx.strokeStyle='#1c1318';
      ctx.lineWidth=5;
      ctx.stroke();
      ctx.strokeStyle=stripes?'#fff3ae':'#ffab80';
      ctx.lineWidth=2;
      if(stripes)ctx.setLineDash([6,4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if(border){
      const dx=border.screen.x-view.width*.5,dz=border.screen.y-view.height*.5;
      const inset=view.height<500?35:42;
      const fromCenter=Math.max(Math.abs(dx)/(view.width*.5-inset),Math.abs(dz)/(view.height*.5-inset),1);
      const x=clamp(view.width*.5+dx/fromCenter,inset,view.width-inset);
      const z=clamp(view.height*.5+dz/fromCenter,inset,view.height-inset);
      ctx.save();ctx.translate(x,z);ctx.rotate(Math.atan2(dz,dx));
      ctx.beginPath();ctx.moveTo(-12,-11);ctx.lineTo(11,0);ctx.lineTo(-12,11);ctx.lineTo(-6,0);ctx.closePath();
      ctx.strokeStyle='#28141e';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle=stripes?'#fff3ae':'#ff976d';ctx.fill();ctx.restore();
      if(!this.pinged.has(border.key)){
        this.pinged.add(border.key);
        game.audio.edgeWarning?.(clamp(dx/(view.width*.5),-.86,.86));
      }
    }
  }
}

export class FrameNotebook {
  constructor(){this.frames=[];this.tags=[];this.last=-Infinity;}

  note(time,delta,game){
    if(game.state!=='play'||!Number.isFinite(delta)||delta<0)return;
    this.frames.push([Math.round(time),Math.round(delta*10)/10]);
    if(this.frames.length>600)this.frames.shift();
    if(time-this.last<350||!game.stage)return;
    this.last=time;
    this.tags.push({
      at:Math.round(time),floor:game.stage.floor,relic:game.weapon?.id,foes:game.enemies.length,
      bossMoves:game.enemies.filter(foe=>foe.kind==='boss'&&foe.attack).map(foe=>foe.attack.pattern).slice(0,5),
      hazards:game.hazards.length,skill:game.hero.skillContact?.weapon?.id??null,
    });
    if(this.tags.length>25)this.tags.shift();
  }

  snapshot(){
    const end=this.frames.at(-1)?.[0]??0;
    const frames=this.frames.filter(([at])=>end-at<=8000);
    const base=frames[0]?.[0]??end;
    return {format:1,windowMs:8000,viewport:[innerWidth,innerHeight],pixelRatio:devicePixelRatio,
      frameMs:frames.map(([at,ms])=>[at-base,ms]),
      combat:this.tags.filter(tag=>tag.at>=base).map(tag=>({...tag,at:tag.at-base}))};
  }

  button(){
    const button=document.createElement('button');
    button.type='button';
    button.className='secondary battle-diagnostic';
    button.textContent=local('記低啱啱卡頓','记录刚才的卡顿','Save recent stall report','直前のカクつきを記録');
    button.addEventListener('click',()=>{
      const report=this.snapshot();
      const blob=new Blob([JSON.stringify(report,null,2)],{type:'application/json'});
      const url=URL.createObjectURL(blob);
      const download=document.createElement('a');
      download.href=url;download.download='meow-stall-report.json';download.click();
      setTimeout(()=>URL.revokeObjectURL(url),10000);
      button.textContent=local('已儲存卡頓紀錄','已保存卡顿记录','Stall report saved','記録を保存しました');
    });
    return button;
  }
}
