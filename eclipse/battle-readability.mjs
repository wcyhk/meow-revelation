import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {withinThreat} from './threats.mjs?v=journey-handoff-1';

const shapes=new Set(['circle','line','cone','ring']);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

export function captionDirection(x,y){
  const names=[
    ['右方','右方','Right','右'],['右下方','右下方','Lower right','右下'],
    ['下方','下方','Below','下'],['左下方','左下方','Lower left','左下'],
    ['左方','左方','Left','左'],['左上方','左上方','Upper left','左上'],
    ['上方','上方','Above','上'],['右上方','右上方','Upper right','右上'],
  ];
  const segment=(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8;
  return local(...names[segment]);
}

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
    this.caption=document.createElement('output');
    this.caption.className='battle-danger-caption';
    this.caption.hidden=true;
    this.caption.setAttribute('aria-live','polite');
    game.ui.hud.append(this.caption);
    this.next=0;
    this.pinged=new WeakSet();
  }

  hide(){
    this.canvas.hidden=true;
    if(this.game.view)this.game.view.warningFocus=false;
    if(this.caption)this.caption.hidden=true;
  }

  render(frame){
    const {game,canvas,ctx}=this;
    const {view,hero,hazards}=game;
    if(!ctx||game.state!=='play'||game.discovery||game.combatCloseup||!view.width||!view.height){
      this.hide();return;
    }
    if(frame<this.next)return;
    this.next=frame+34;
    const danger=urgentThreat(hazards,hero);
    view.warningFocus=!!danger;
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
    if(this.caption)this.caption.hidden=true;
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
      if(this.caption&&(game.comfort?.current.captions||game.audio.muted)){
        const text=captionDirection(dx,dz)+' · '+t(border.owner.spec?.name??'')+' '+local('準備出招','准备出招','preparing an attack','の攻撃予告');
        if(this.caption.textContent!==text)this.caption.textContent=text;
        this.caption.hidden=false;
      }
      if(!this.pinged.has(border.key)){
        this.pinged.add(border.key);
        game.audio.edgeWarning?.(clamp(dx/(view.width*.5),-.86,.86));
        if(game.comfort?.current.hapticWarning)game.view.feedback?.haptic(.3,'danger');
      }
    }
  }
}

export class FrameNotebook {
  constructor(){this.frames=[];this.tags=[];this.spans=[];this.long=[];this.last=-Infinity;}

  begin(category,game,label){
    const start=performance.now(),floor=game.stage?.floor??null;
    return ()=>{
      const length=performance.now()-start;
      if(length<4)return;
      this.spans.push({category,floor,label,start:Math.round(start),ms:Math.round(length*10)/10});
      if(this.spans.length>96)this.spans.shift();
    };
  }

  note(time,delta,game){
    if(game.state!=='play'||!Number.isFinite(delta)||delta<0)return;
    const benchmark=this.benchmark;
    if(benchmark?.active){
      const elapsed=Math.min(180,delta);
      benchmark.elapsed+=elapsed;
      if(delta<=1500)benchmark.samples.push(delta);
      if(benchmark.elapsed>=15000){
        benchmark.active=false;
        benchmark.samples.sort((a,b)=>a-b);
        benchmark.p90=benchmark.samples[Math.floor((benchmark.samples.length-1)*.90)]??0;
      }
    }
    this.frames.push([Math.round(time),Math.round(delta*10)/10]);
    if(this.frames.length>600)this.frames.shift();
    if(delta>=32){
      this.long.push({at:Math.round(time),ms:Math.round(delta*10)/10,floor:game.stage?.floor??null});
      if(this.long.length>60)this.long.shift();
    }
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
    return {format:2,windowMs:8000,viewport:[innerWidth,innerHeight],pixelRatio:devicePixelRatio,
      frameMs:frames.map(([at,ms])=>[at-base,ms]),
      combat:this.tags.filter(tag=>tag.at>=base).map(tag=>({...tag,at:tag.at-base})),
      slowFrames:this.long.filter(sample=>sample.at>=base).map(sample=>({...sample,at:sample.at-base})),
      spans:this.spans.filter(span=>span.start+span.ms>=base).map(span=>({...span,start:span.start-base}))};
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

  copyButton(){
    const button=document.createElement('button');
    button.type='button';button.className='secondary battle-diagnostic';
    button.textContent=local('複製匿名卡頓紀錄','复制匿名卡顿记录','Copy anonymous stall report','匿名のカクつき情報をコピー');
    button.addEventListener('click',async()=>{
      try{
        await navigator.clipboard.writeText(JSON.stringify(this.snapshot()));
        button.textContent=local('已複製','已复制','Copied','コピー済み');
      }catch{
        const field=document.createElement('textarea');
        field.readOnly=true;field.rows=4;field.value=JSON.stringify(this.snapshot());
        button.replaceWith(field);field.focus();field.select();
      }
    });
    return button;
  }

  benchmarkPanel(resume){
    const root=document.createElement('section');
    root.className='expedition-feature-panel';
    const summary=document.createElement('p');
    const current=this.benchmark;
    if(current?.p90){
      const duration=Math.round(current.p90*10)/10;
      summary.textContent=local('90% 畫格喺 '+duration+' ms 內完成。','90% 的画面在 '+duration+' ms 内完成。',
        '90% of frames completed within '+duration+' ms.','90%のフレームが '+duration+' ms 以内でした。');
      if(duration>31)summary.textContent+=' '+local('想減少跳幀，可以試用省電模式。','想减少跳帧，可以试用省电模式。',
        'Try battery saver for steadier frame pacing.','フレームを安定させたい場合は省電力をお試しください。');
    }else{
      summary.textContent=local('將會量度接住嚟 15 秒實際戰鬥。再暫停就可以睇結果。','将测量接下来 15 秒的实际战斗。再次暂停可看结果。',
        'Measure 15 seconds of live play, then pause again to read the result.','実際の戦闘を15秒計測し、再度一時停止すると結果が見られます。');
    }
    const button=document.createElement('button');button.type='button';button.className='secondary';
    button.textContent=local('繼續戰鬥並開始量度','继续战斗并开始测量','Resume and start benchmark','再開して計測');
    button.addEventListener('click',()=>{this.benchmark={active:true,elapsed:0,samples:[]};resume();});
    root.append(summary,button);
    return root;
  }
}
