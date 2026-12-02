import {local} from './journey-copy.mjs';

const storageKey='meow-revelation.touch-controls.v1';
const defaults=Object.freeze({hand:'center',position:50,rise:0,scale:100,sensitivity:0});
const range=(value,fallback,min,max)=>Number.isFinite(value)?Math.min(max,Math.max(min,Math.round(value))):fallback;

export function touchPreferences(values){
  return {
    hand:['left','center','right'].includes(values?.hand)?values.hand:defaults.hand,
    position:range(values?.position,defaults.position,18,82),
    rise:range(values?.rise,defaults.rise,0,52),
    scale:range(values?.scale,defaults.scale,80,130),
    sensitivity:range(values?.sensitivity,defaults.sensitivity,-2,2),
  };
}

export function isTouchFlick(distance,time,sensitivity=0){
  return time<=175+14*sensitivity&&distance>=33-4*sensitivity;
}

function el(tag,kind,label){
  const node=document.createElement(tag);
  if(kind)node.className=kind;
  if(label)node.textContent=label;
  return node;
}

function applyValues(element,{position,rise,scale}){
  element.style.setProperty('--touch-preference-x',`${position}%`);
  element.style.setProperty('--touch-preference-rise',`${rise}px`);
  element.style.setProperty('--touch-preference-scale',String(scale/100));
  element.toggleAttribute('data-touch-offset-right',position>50);
}

export class TouchSettings {
  constructor(hud,storage){
    this.hud=hud;
    try{
      this.storage=storage??globalThis.localStorage;
      this.current=touchPreferences(JSON.parse(this.storage?.getItem(storageKey)??'null'));
    }catch{this.current={...defaults};}
    hud.dataset.touchPreferences='';
    applyValues(hud,this.current);
  }

  update(values){
    this.current=touchPreferences({...this.current,...values});
    applyValues(this.hud,this.current);
    try{this.storage?.setItem(storageKey,JSON.stringify(this.current));}
    catch{ /* The existing session still uses this layout if storage is unavailable. */ }
  }

  panel(){
    const view=el('details','touch-preferences');
    const summary=el('summary','',local('手機單手操作','手机单手操作','One-handed touch controls','片手タッチ操作'));
    const controls=el('div','touch-preference-controls');
    const sideLabel=el('label','',local('慣用手','惯用手','Preferred hand','利き手'));
    const hand=el('select');
    for(const [id,name] of [
      ['center',local('中央','中央','Centered','中央')],
      ['left',local('左手','左手','Left hand','左手')],
      ['right',local('右手','右手','Right hand','右手')],
    ]){
      const option=el('option','',name);
      option.value=id;
      hand.append(option);
    }
    sideLabel.append(hand);
    controls.append(sideLabel);
    const sliders=[
      ['position',18,82,1,local('技能掣左右位置','技能键左右位置','Skill button position','スキルボタンの横位置')],
      ['rise',0,52,1,local('技能掣高度','技能键高度','Skill button height','スキルボタンの高さ')],
      ['scale',80,130,5,local('技能掣大小','技能键大小','Skill button size','スキルボタンの大きさ')],
      ['sensitivity',-2,2,1,local('快撥翻滾靈敏度','快拨翻滚灵敏度','Flick dodge sensitivity','フリック回避の感度')],
    ].map(([key,min,max,step,name])=>{
      const label=el('label');
      const text=el('span','',name),value=el('output');
      const slider=el('input');
      slider.type='range';
      Object.assign(slider,{min,max,step});
      slider.dataset.touchOption=key;
      slider.addEventListener('input',()=>{
        this.update({[key]:slider.valueAsNumber});
        paint();
      });
      label.append(text,value,slider);
      controls.append(label);
      return {key,slider,value};
    });
    const board=el('div','touch-preference-board');
    const target=el('button','touch-preference-target','◎');
    const skill=el('button','touch-preference-skill','✦');
    const status=el('p','touch-preference-status',local('點練習靶試攻擊，或喺下面快撥試翻滾。','点击练习靶试攻击，或在下方快拨试翻滚。','Tap the target to strike, or flick across the pad to dodge.','的をタップして攻撃、練習欄をフリックして回避。'));
    status.setAttribute('role','status');
    target.setAttribute('aria-label',local('試攻擊練習靶','试攻击练习靶','Strike the practice target','練習用の的を攻撃'));
    skill.setAttribute('aria-label',local('試技能掣','试技能键','Try the skill button','スキルボタンを試す'));
    target.type=skill.type='button';
    let pulse=null;
    const show=(kind,copy)=>{
      board.dataset.result=kind;
      status.textContent=copy;
      pulse?.cancel();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
        const pad=kind==='dodge'?board:kind==='move'?null:target;
        pulse=pad?.animate?.([{filter:'brightness(1.8)'},{filter:'brightness(1)'}],{duration:280});
      }
    };
    target.addEventListener('click',()=>show('strike',local('普攻命中練習靶','普攻命中练习靶','Strike landed on the target','通常攻撃が的に命中')));
    skill.addEventListener('click',()=>show('skill',local('技能命中練習靶','技能命中练习靶','Skill landed on the target','スキルが的に命中')));
    let gesture=null;
    board.addEventListener('pointerdown',event=>{
      if(event.button!==0||event.target.closest('button')||gesture)return;
      gesture={id:event.pointerId,x:event.clientX,y:event.clientY,time:event.timeStamp};
      board.setPointerCapture(event.pointerId);
    });
    board.addEventListener('pointerup',event=>{
      if(gesture?.id!==event.pointerId)return;
      const distance=Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y);
      if(isTouchFlick(distance,event.timeStamp-gesture.time,this.current.sensitivity))
        show('dodge',local('翻滾成功','翻滚成功','Dodge triggered','回避成功'));
      else show('move',local('已移動。翻滾要快撥。','已移动。翻滚要快拨。','Moved. Flick quickly to dodge.','移動しました。素早くフリックすると回避できます。'));
      gesture=null;
    });
    for(const type of ['pointercancel','lostpointercapture'])board.addEventListener(type,event=>{
      if(gesture?.id===event.pointerId)gesture=null;
    });
    const reset=el('button','touch-preference-reset',local('還原預設','恢复默认','Reset controls','初期設定に戻す'));
    reset.type='button';
    reset.addEventListener('click',()=>{this.update(defaults);paint();});
    const paint=()=>{
      hand.value=this.current.hand;
      for(const {key,slider,value} of sliders){
        slider.value=this.current[key];
        value.textContent=this.current[key]+(['position','scale'].includes(key)?'%':key==='rise'?' px':'');
      }
      applyValues(board,this.current);
    };
    hand.addEventListener('change',()=>{
      this.update({hand:hand.value,position:{center:50,left:22,right:78}[hand.value]});
      paint();
    });
    board.append(target,skill);
    view.append(summary,controls,status,board,reset);
    paint();
    return view;
  }
}
