import {local} from './journey-copy.mjs';
import {validJourney} from './journey-checkpoints.mjs';

const routeKey='meow.best-routes.v1';
const relayPrefix='MEOWR1-';
const relayFloors=[25,50,75];
const trackLimit=160;
const measurable=value=>Number.isFinite(value)&&Math.abs(value)<=200;

function el(tag,text,kind){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(kind)node.className=kind;
  if(tag==='button')node.type='button';
  return node;
}

export function encodeRelay(save){
  if(!relayFloors.includes(save?.floor)||!validJourney(save,true)||save.weeklyRule)throw Error('Invalid relay checkpoint');
  const {diagnostic,weeklyRule,...snapshot}=save;
  const bytes=new TextEncoder().encode(JSON.stringify(snapshot));
  if(bytes.length>28000)throw Error('Relay checkpoint too large');
  return relayPrefix+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}

export function decodeRelay(code){
  const raw=typeof code==='string'?code.trim():'';
  if(raw.length>38000||!raw.startsWith(relayPrefix))return null;
  const token=raw.slice(relayPrefix.length);
  if(!/^[\w-]+$/.test(token))return null;
  try{
    const bytes=Uint8Array.from(atob(token.replaceAll('-','+').replaceAll('_','/')),letter=>letter.charCodeAt(0));
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
    return relayFloors.includes(data.floor)&&validJourney(data,true)&&!data.weeklyRule?data:null;
  }catch{return null;}
}

export function relayPicker(join,select){
  const box=el('details',null,'expedition-feature-panel relay-entry');
  box.append(el('summary',local('百層好友接力','百层好友接力','100-floor friend relay','百階フレンドリレー')));
  const option=el('label',local('開一局接力','开启接力挑战','Start a relay','リレーを開始'));
  const check=el('input');
  check.type='checkbox';
  check.addEventListener('change',()=>select(check.checked));
  option.prepend(check);
  const input=el('textarea');
  input.rows=2;
  input.spellcheck=false;
  input.maxLength=38000;
  input.setAttribute('aria-label',local('接力碼','接力代码','Relay code','リレーコード'));
  const button=el('button',local('貼碼接棒','粘贴代码接棒','Use relay code','コードで引き継ぐ'),'secondary');
  const status=el('small');
  status.setAttribute('role','status');
  button.addEventListener('click',()=>{
    const data=decodeRelay(input.value);
    if(!data||!join(data))status.textContent=local('接力碼無效。','接力代码无效。','The relay code is invalid.','リレーコードが無効です。');
  });
  box.append(el('p',local(
    '每 25 層可以交棒，下一位會帶住同一局嘅神器同祝福繼續。接力獨立計算。',
    '每 25 层可以交棒，下一位会继承同一局的神器和祝福。接力独立计算。',
    'Hand off at floors 25, 50 and 75. The next player inherits the run’s relics and blessings. Relay runs are scored separately.',
    '25・50・75階で次のプレイヤーへ。神器と祝福を引き継ぎ、リレーの成績は別枠です。',
  )),option,input,button,status);
  return box;
}

export function relayHandOff(save){
  const box=el('div',null,'expedition-feature-panel relay-entry');
  const field=el('textarea');
  field.readOnly=true;
  field.rows=3;
  field.value=encodeRelay(save);
  field.setAttribute('aria-label',local('接力碼','接力代码','Relay code','リレーコード'));
  const copy=el('button',local('複製接力碼','复制接力代码','Copy relay code','コードをコピー'),'secondary');
  copy.addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(field.value);copy.textContent=local('已複製','已复制','Copied','コピー済み');}
    catch{field.focus();field.select();}
  });
  box.append(field,copy);
  return box;
}

export function isRelayBreak(floor){return relayFloors.includes(floor);}

function load(storage){
  try{
    const data=JSON.parse(storage.getItem(routeKey));
    return Array.isArray(data)?data.filter(row=>typeof row?.key==='string'&&row.tracks&&typeof row.tracks==='object').slice(0,3):[];
  }catch{return [];}
}

export function sampleGhost(track,time){
  if(!Array.isArray(track?.points)||track.points.length<2||time>track.time)return null;
  const points=track.points;
  const b=points.findIndex(point=>point?.[0]>=time);
  if(b<0)return null;
  const [t1,x1,z1]=points[Math.max(0,b-1)], [t2,x2,z2]=points[b];
  if(![x1,x2,z1,z2].every(measurable))return null;
  const amount=t2===t1?1:Math.max(0,Math.min(1,(time-t1)/(t2-t1)));
  return {x:(x1+(x2-x1)*amount)/10,z:(z1+(z2-z1)*amount)/10};
}

export class BestRoute {
  constructor(game,storage){
    this.game=game;
    this.storage=storage;
    this.options='off';
    try{this.options=storage.getItem(routeKey+'.mode')??'off';}catch{}
    this.root=el('div',null,'best-route-hud');
    this.label=el('span',null,'best-route-split');
    this.ghost=el('span','✦','best-route-ghost');
    this.root.setAttribute('aria-hidden','true');
    this.root.hidden=this.ghost.hidden=true;
    this.root.append(this.label,this.ghost);
    game.ui.hud.append(this.root);
  }

  begin(seed,difficulty,eligible){
    this.key=eligible?String(seed)+':'+difficulty:null;
    this.rows=load(this.storage);
    this.record=this.rows.find(row=>row.key===this.key)??{key:this.key,tracks:{}};
    this.root.hidden=true;
  }

  enter(stage,time){
    this.floorKey=stage.floor+':'+(stage.routeBranch??'main');
    this.old=this.key?this.record?.tracks[this.floorKey]:null;
    this.points=[];
    this.interval=.28;
    this.next=0;
    this.started=time;
    this.drawAt=0;
    this.finished=false;
    this.label.textContent='';
    this.ghost.hidden=true;
    this.root.hidden=!this.old||this.options==='off';
  }

  tick(time,hero,view){
    if(!this.key||this.finished||!this.points)return;
    const elapsed=Math.max(0,time-this.started);
    if(elapsed>=this.next){
      if(this.points.length>=trackLimit){
        this.points=this.points.filter((_,index)=>index%2===0);
        this.interval*=2;
      }
      this.points.push([Math.round(elapsed*100)/100,Math.round(hero.x*10),Math.round(hero.z*10)]);
      this.next=elapsed+this.interval;
    }
    if(!this.old||this.options==='off'||elapsed<this.drawAt)return;
    this.drawAt=elapsed+.07;
    if(this.options==='ghost'){
      const point=sampleGhost(this.old,elapsed);
      const screen=point&&view.project(point.x,.08,point.z);
      this.ghost.hidden=!screen||screen.x<0||screen.x>view.width||screen.y<0||screen.y>view.height;
      if(!this.ghost.hidden)this.ghost.style.translate=screen.x+'px '+screen.y+'px';
    }
    const digits=Math.max(0,this.old.time-elapsed).toFixed(1);
    this.label.textContent=elapsed<this.old.time
      ?local(`最佳分段餘 ${digits}s`,`最佳分段余 ${digits}s`,`${digits}s to best split`,`ベストまで ${digits}秒`)
      :local('已過最佳分段','已超过最佳分段','Past best split','ベスト区間を超過');
  }

  finish(time){
    if(!this.key||this.finished||this.points?.length<2)return;
    this.finished=true;
    const spent=Math.round((time-this.started)*100)/100;
    if(this.old&&this.options!=='off'){
      const delta=spent-this.old.time;
      this.label.textContent=(delta>0?'+':'−')+Math.abs(delta).toFixed(2)+'s';
      this.ghost.hidden=true;
    }
    if(!this.old||spent<this.old.time){
      this.record.tracks[this.floorKey]={time:spent,points:this.points};
      this.rows=[this.record,...this.rows.filter(row=>row.key!==this.key)].slice(0,3);
      try{this.storage.setItem(routeKey,JSON.stringify(this.rows));}catch{}
    }
  }

  panel(){
    const label=el('label',local('個人最佳走線','个人最佳路线','Personal-best route','自己ベストの走行'),'expedition-feature-panel route-display');
    const select=el('select');
    for(const [value,name] of [['off',local('關閉','关闭','Off','オフ')],['split',local('只顯示分段','仅显示分段','Splits only','区間タイムのみ')],
      ['ghost',local('顯示走線淡影','显示路线残影','Show route ghost','走行ゴーストを表示')]]){
      const option=el('option',name);
      option.value=value;select.append(option);
    }
    select.value=this.options;
    select.addEventListener('change',()=>{
      this.options=select.value;
      this.root.hidden=!this.old||this.options==='off';
      this.ghost.hidden=true;
      try{this.storage.setItem(routeKey+'.mode',this.options);}catch{}
    });
    label.append(select);
    return label;
  }
}

const comboPatterns={arc:'sweep',line:'lance',cleave:'cleave',arrow:'barrage',wave:'cross',disk:'gravefan',circle:'ring'};
const skillPatterns={wall:'prison',volley:'barrage',chain:'marked',rain:'icicles',storm:'sweep',beam:'cross',
  wave:'lance',ring:'eclipse',return:'coins',buff:'pounce',blink:'blink',drain:'jaws',spikes:'roots'};

export class MirrorMemory {
  constructor(snapshot){
    const patterns=new Set([...Object.values(comboPatterns),...Object.values(skillPatterns),'marked']);
    this.actions=Array.isArray(snapshot)?snapshot.filter(action=>typeof action?.weapon==='string'
      &&patterns.has(action.pattern)).slice(-54):[];
  }

  remember(weapon,kind,shape){
    this.actions.push({weapon:weapon.id,pattern:kind==='skill'?skillPatterns[shape]??'marked':comboPatterns[shape]??'lance'});
    if(this.actions.length>54)this.actions.shift();
  }

  moves(weapon){
    const picks=this.actions.filter(action=>action.weapon===weapon.id).slice(-12).map(action=>action.pattern);
    if(picks.length>=3)return picks.slice(-6);
    return ['lance','sweep',skillPatterns[weapon.spell?.action]??'marked'];
  }
}

export const mirrorName=()=>local('守燈貓殘影','守灯猫残影','Lantern Cat Echo','灯守の残影');
export const relayTitle=()=>local('交棒畀下一位','交棒给下一位','Hand off to the next player','次のプレイヤーへ');
