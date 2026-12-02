import * as Three from '../three.min.mjs';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {formatTime} from './progression.mjs?v=story-repair-1';
import {blessingRankCap,blessings} from './blessings.mjs?v=ascendant-1';
import {roomBounds} from './lantern-route.mjs?v=twin-rig-2';

const scoreKey='meow.condition-records.v1';
const conditions={
  noDown:()=>local('零倒地','零倒地','No downs','ダウンなし'),
  counter:()=>local('只用場地傷害擊敗頭目','只用场地伤害击败首领','Arena damage only against bosses','ボスへのダメージは仕掛けのみ'),
  oneRelic:()=>local('單一神器','单一神器','One relic','神器1つのみ'),
};
const headings={
  route:()=>local('好友走位淡影','好友走位淡影','Friend’s route ghost','友達の移動ゴースト'),
  trial:()=>local('自訂頭目挑戰','自定义首领挑战','Custom boss rules','ボス戦のカスタムルール'),
  results:()=>local('製作遠征戰報','制作远征战报','Make expedition report','遠征レポートを保存'),
  board:()=>local('本機條件通關榜','本机条件通关榜','Local challenge records','端末内の条件別記録'),
};
const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
const finite=Number.isFinite;
const box=point=>finite(point?.[0])&&finite(point[1])&&point[0]>=roomBounds.minX-.1&&point[0]<=roomBounds.maxX+.1&&
  point[1]>=roomBounds.minZ-.1&&point[1]<=roomBounds.maxZ+.1;
const ids=/^[a-z0-9-]{1,39}$/;
const safeSeed=value=>Number.isInteger(value)&&value>=0&&value<=0xffffffff;
const modes=['vigil','blood','abyss'];

const node=(tag,content='')=>{const element=document.createElement(tag);if(content)element.textContent=content;return element;};
const button=(copy,onClick)=>{
  const element=node('button',copy);element.type='button';element.className='secondary';element.addEventListener('click',onClick);
  return element;
};
const details=(label,style)=>{
  const content=node('details');content.className=style;content.append(node('summary',label));return content;
};
const inputText=()=>{const input=node('textarea');input.rows=2;input.maxLength=18000;input.autocomplete='off';input.spellcheck=false;return input;};
const encode=(type,value)=>{
  const payload=new TextEncoder().encode(JSON.stringify(value));
  let text='';
  for(const byte of payload)text+=String.fromCharCode(byte);
  return type+'-'+btoa(text).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
};
const decode=(type,raw)=>{
  const input=String(raw??'').trim();
  if(input.length>18000||!input.startsWith(type+'-')||!/^[a-z0-9_-]+$/i.test(input))return null;
  try{
    const text=atob(input.slice(type.length+1).replaceAll('-','+').replaceAll('_','/'));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(text,char=>char.charCodeAt(0))));
  }catch{return null;}
};
const copyValue=async(input,value)=>{
  input.value=value;input.focus();input.select();
  try{await navigator.clipboard.writeText(value);}catch{}
};
const load=()=>{try{return JSON.parse(localStorage.getItem(scoreKey)??'{}')??{};}catch{return {};}};
const store=scores=>{try{localStorage.setItem(scoreKey,JSON.stringify(scores));}catch{}};
const labelFloor=floor=>local('第 '+floor+' 層','第 '+floor+' 层','Floor '+floor,floor+'階');
const codeLabel=()=>local('分享碼','分享码','Share code','共有コード');
const invalid=()=>local('分享碼無效。','分享码无效。','Invalid share code.','共有コードが無効です。');

export function encodeBossTrail(route){
  return route&&route.points.length>=3?encode('MRT1',{id:route.id,points:route.points,seed:route.seed,difficulty:route.difficulty}):null;
}

export function readBossTrail(code,bosses){
  const route=decode('MRT1',code);
  if(!route||!ids.test(route.id)||!bosses.some(boss=>boss.id===route.id)||!Array.isArray(route.points)
    ||route.points.length<3||route.points.length>540||!route.points.every(box)
    ||route.seed!==undefined&&!safeSeed(route.seed)||route.difficulty!==undefined&&!modes.includes(route.difficulty))return null;
  return {id:route.id,points:route.points.map(([x,z])=>[x,z]),...(route.seed!==undefined?{seed:route.seed}:{}),
    ...(route.difficulty!==undefined?{difficulty:route.difficulty}:{})};
}

export function trialRanks(raw,weapon,limit){
  const pool=weapon.blessing?[...blessings,weapon.blessing]:blessings;
  const roster=new Map(pool.map(item=>[item.id,item]));
  const ranks=new Map();
  let left=limit;
  for(const [id,amount] of raw){
    const item=roster.get(id);
    if(!item||!Number.isInteger(amount)||amount<1||ranks.has(id))continue;
    const rank=Math.min(amount,blessingRankCap(item),left);
    if(rank>0)ranks.set(id,rank);
    left-=rank;
  }
  return ranks;
}

export function makeBossTrial({boss,weapon,ranks,phase=0,limit,nearOnly,seed},weapons){
  if(!boss||!weapon||!safeSeed(seed)||![0,3,6].includes(limit))return null;
  const near=weapons.filter(arm=>arm.reach<=3.4&&arm.spell);
  if(nearOnly&&!near.length)return null;
  const relic=nearOnly?near[seed%near.length]:weapon;
  return {id:boss.id,weapon:relic.id,limit,seed,phase,nearOnly:!!nearOnly,
    ranks:[...trialRanks(ranks,relic,limit)]};
}

export const encodeBossTrial=trial=>trial?encode('MCT1',trial):null;

export function readBossTrial(code,bosses,weapons,onPhase){
  const item=decode('MCT1',code);
  if(!item||!ids.test(item.id)||!ids.test(item.weapon)||![0,3,6].includes(item.limit)
    ||!safeSeed(item.seed)||!Number.isInteger(item.phase)||item.phase<0||item.phase>2||
    !Array.isArray(item.ranks)||item.ranks.length>6||!item.ranks.every(pair=>Array.isArray(pair)&&pair.length===2))return null;
  const boss=bosses.find(entry=>entry.id===item.id);
  const weapon=weapons.find(entry=>entry.id===item.weapon);
  if(!boss||!weapon||item.phase>onPhase(boss))return null;
  const trial=makeBossTrial({boss,weapon,ranks:item.ranks,phase:item.phase,limit:item.limit,nearOnly:item.nearOnly===true,seed:item.seed},weapons);
  return trial&&encodeBossTrial(trial)===code.trim()?trial:null;
}

export function completedConditions({downs,weapons,invalidBossDamage,bossWins}){
  return [!downs&&'noDown',!invalidBossDamage&&bossWins>=20&&'counter',weapons.size===1&&'oneRelic'].filter(Boolean);
}

export class ExpeditionSharing {
  constructor(game,weapons,bosses){
    this.game=game;this.weapons=weapons;this.bosses=bosses;
    this.reset();
  }

  reset(){
    this.clearGhost();this.tracing=null;this.route=null;this.weaponsUsed=new Set();
    this.downs=0;this.invalidBossDamage=false;this.bossWins=0;this.counted=new Set();this.visited=new Set();this.saved=false;
  }

  active(){
    const g=this.game;
    return !!g.hero&&!g.testRun&&!g.practiceRun&&!g.duelMonster&&!g.sharedChallenge&&!g.relayMode
      &&!g.storyRun&&!g.weeklyRules?.rule;
  }

  tick(dt){
    this.playGhost(dt);
    if(!this.active())return;
    const g=this.game,{hero,weapon,stage,bossArena}=g;
    if(weapon)this.weaponsUsed.add(weapon.id);
    const unit=bossArena?.boss;
    if(!stage?.boss||!unit||unit.hp<=0)return;
    if(this.tracing?.floor!==stage.floor)
      this.tracing={floor:stage.floor,id:'floor-'+stage.floor,seed:g.arenaSeed>>>0,difficulty:g.difficulty?.id,points:[],next:-Infinity};
    const route=this.tracing;
    if(g.t<route.next||route.points.length>=540)return;
    route.next=g.t+.24;
    const point=[Math.round(hero.x*10)/10,Math.round(hero.z*10)/10];
    if(box(point))route.points.push(point);
  }

  hit(unit,source,before,after){
    if(!this.active()||before<=after||unit.kind!=='boss')return;
    if(!['counter','crossfire'].includes(source))this.invalidBossDamage=true;
    if(this.game.bossArena?.boss!==unit||!this.game.stage.boss)return;
    if(after<=0&&!this.counted.has(this.game.stage.floor)){
      this.bossWins++;this.counted.add(this.game.stage.floor);
      const route=this.tracing;
      if(route?.floor===this.game.stage.floor&&route.points.length>=3)this.route=route;
    }
  }

  down(){if(this.active())this.downs++;}

  notice(unit){
    if(unit.kind==='boss'&&unit.spec?.bestiary?.id)this.visited.add(unit.spec.bestiary.id);
  }

  saveWin(){
    if(!this.active()||this.saved||this.game.stage?.floor!==100)return;
    this.saved=true;
    const available=completedConditions({downs:this.downs,weapons:this.weaponsUsed,
      invalidBossDamage:this.invalidBossDamage,bossWins:this.bossWins});
    if(!available.length)return;
    const {difficulty,elapsed,kills}=this.game;
    const score={difficulty:difficulty.id,ms:Math.max(0,Math.round(elapsed*1000)),kills,downs:this.downs,bossWins:this.bossWins,
      weapons:[...this.weaponsUsed],counters:this.game.expeditionSummary?.counters??0};
    if(!modes.includes(score.difficulty)||!finite(score.ms)||score.ms<100)return;
    const stored=load();
    for(const key of available){
      const old=Array.isArray(stored[key])?stored[key].filter(entry=>finite(entry.ms)&&typeof entry.difficulty==='string'):[];
      stored[key]=[...old,score].sort((a,b)=>a.ms-b.ms).slice(0,12);
    }
    store(stored);
  }

  conditionPanel(){
    const panel=details(headings.board(),'campaign-notes');
    const saved=load();
    for(const [key,label] of Object.entries(conditions)){
      panel.append(node('h4',label()));
      const list=node('ol');
      const entries=Array.isArray(saved[key])?saved[key]:[];
      for(const row of entries.filter(item=>finite(item?.ms)&&typeof item?.difficulty==='string')){
        const names={vigil:t('巡燈'),blood:t('血月'),abyss:t('無月')};
        if(!names[row.difficulty])continue;
        const item=node('li',names[row.difficulty]+' · '+formatTime(row.ms/1000));
        const counters=Number.isInteger(row.counters)?row.counters:0,downs=Number.isInteger(row.downs)?row.downs:0;
        const weapons=Array.isArray(row.weapons)?row.weapons.length:0;
        item.append(node('small',local(
          `反制 ${counters} · 倒地 ${downs} · 神器 ${weapons}`,`反制 ${counters} · 倒地 ${downs} · 神器 ${weapons}`,
          `Counters ${counters} · Downs ${downs} · Relics ${weapons}`,`仕掛け反撃 ${counters} · ダウン ${downs} · 神器 ${weapons}`)));
        list.append(item);
      }
      if(!list.childElementCount)list.append(node('li',local('未有通關紀錄','暂无通关记录','No qualifying clears','条件を満たすクリア記録はありません')));
      panel.append(list);
    }
    return panel;
  }

  practicePanel(draft,onTrial,onPhase){
    const ghosts=details(headings.route(),'campaign-notes campaign-ghosts');
    const routeInput=inputText(),routeStatus=node('output');
    routeInput.setAttribute('aria-label',codeLabel());
    const activate=local('載入淡影','载入淡影','Load ghost','ゴーストを読み込む');
    ghosts.append(routeInput,button(activate,()=>{
      const route=readBossTrail(routeInput.value,this.bosses);
      routeStatus.textContent=invalid();
      if(!route)return;
      const boss=this.bosses.find(entry=>entry.id===route.id);
      this.imported=route;draft.boss=boss;onTrial(null);
    }),routeStatus);
    if(this.imported?.id===draft.boss.id)ghosts.append(node('p',local('淡影會喺入場後沿路移動。','淡影会在入场后沿路线移动。','The ghost will retrace this route once you enter the fight.','戦闘開始後にゴーストがこの道筋をたどります。')));
    const challenges=details(headings.trial(),'campaign-notes campaign-custom-rules');
    const cap=node('select'),near=node('input'),trialInput=inputText(),trialStatus=node('output');
    cap.setAttribute('aria-label',local('祝福總級數上限','祝福总等级上限','Maximum total blessing ranks','祝福ランクの合計上限'));
    for(const amount of [0,3,6]){
      const choice=node('option',String(amount));choice.value=String(amount);cap.append(choice);
    }
    const caption=node('label',local('隨機近戰神器','随机近战神器','Random melee relic','近接神器をランダム選択'));
    near.type='checkbox';caption.prepend(near);
    trialInput.setAttribute('aria-label',codeLabel());
    challenges.append(node('p',local('固定頭目同入場階段，可限制祝福總級數，或者隨機發一件近戰神器。','固定首领与入场阶段，可限制祝福总等级，或随机发一件近战神器。','Fix the boss and starting phase, cap total blessing ranks, or draw a random melee relic.','ボスと開始形態を固定し、祝福の合計ランクや近接神器の抽選を設定できます。')),
      cap,caption,trialInput,
      button(local('產生規則碼','生成规则码','Make rules code','ルールコードを作る'),()=>{
        const trial=makeBossTrial({...draft,limit:Number(cap.value),nearOnly:near.checked,
          seed:crypto.getRandomValues(new Uint32Array(1))[0]},this.weapons);
        const code=encodeBossTrial(trial);
        if(code)void copyValue(trialInput,code);
      }),
      button(local('用分享碼開打','用分享码开打','Play shared rules','共有ルールで戦う'),()=>{
        const trial=readBossTrial(trialInput.value,this.bosses,this.weapons,onPhase);
        if(trial)onTrial(trial);
        else trialStatus.textContent=invalid();
      }),trialStatus);
    return {ghosts,challenges};
  }

  mountGhost(entry){
    this.clearGhost();
    const route=this.imported;
    const scene=this.game.view.scene;
    if(!route||route.id!==entry?.id||!scene||this.game.practiceRun?.phase>0||
      route.seed!==undefined&&route.seed!==this.game.practiceRun?.seed)return;
    const path=new Three.BufferGeometry().setFromPoints(route.points.map(([x,z])=>new Three.Vector3(x,.09,z)));
    const line=new Three.Line(path,new Three.LineBasicMaterial({color:0x96ebe3,transparent:true,opacity:.42,depthWrite:false}));
    const decal=new Three.RingGeometry(.21,.35,18);
    const foot=new Three.Mesh(decal,new Three.MeshBasicMaterial({color:0xa3f9dc,transparent:true,opacity:.78,
      depthWrite:false,side:Three.DoubleSide}));
    foot.rotation.x=-Math.PI/2;
    scene.add(line,foot);
    this.ghost={route,line,foot,age:0};
    this.playGhost(0);
  }

  playGhost(dt){
    const {ghost}=this;
    if(!ghost)return;
    ghost.age+=dt;
    const {points}=ghost.route;
    const frames=ghost.age/.24;
    const frame=Math.min(points.length-1,Math.floor(frames));
    const next=points[Math.min(frame+1,points.length-1)],current=points[frame];
    const blend=clamp(frames-frame,0,1);
    ghost.foot.position.set(Three.MathUtils.lerp(current[0],next[0],blend),.10,Three.MathUtils.lerp(current[1],next[1],blend));
    if(frames>points.length+6)ghost.age=0;
  }

  clearGhost(){
    if(!this.ghost)return;
    for(const item of [this.ghost.line,this.ghost.foot]){
      item.removeFromParent();item.geometry.dispose();item.material.dispose();
    }
    this.ghost=null;
  }

  report(tryNext,won){
    const g=this.game;
    const routeCode=encodeBossTrail(this.route);
    const card=details(headings.results(),'campaign-notes');
    const nickname=node('input');nickname.type='checkbox';nickname.disabled=!g.players?.name;
    const caption=node('label',local('顯示玩家暱稱','显示玩家昵称','Include my nickname','プレイヤー名を載せる'));
    caption.prepend(nickname);
    const share=button(local('儲存戰報圖片','保存战报图片','Save report image','戦果画像を保存'),()=>this.download(nickname.checked));
    card.append(caption,share);
    if(routeCode){
      const field=inputText();field.setAttribute('aria-label',headings.route());
      field.readOnly=true;field.value=routeCode;
      card.append(field,button(local('複製最後頭目走位','复制最后首领走位','Copy last boss movement','最後のボス戦の軌跡をコピー'),()=>copyValue(field,routeCode)));
    }
    if(won){
      const suggestion=this.weapons.find(item=>!this.weaponsUsed.has(item.id)&&item.spell);
      const unknown=this.bosses.find(item=>!item.floor&&!this.visited.has(item.id))||this.bosses.at(-1);
      if(suggestion&&unknown)card.append(button(local('下一場可以試 '+t(suggestion.name),'下一场可以试 '+t(suggestion.name),
        'Try '+t(suggestion.name)+' next','次は'+t(suggestion.name)+'を試す'),()=>tryNext(unknown,suggestion)));
    }
    return card;
  }

  download(nick){
    const g=this.game,canvas=node('canvas');
    canvas.width=860;canvas.height=920;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const gradient=ctx.createLinearGradient(0,0,860,920);
    gradient.addColorStop(0,'#282038');gradient.addColorStop(.5,'#10212c');gradient.addColorStop(1,'#0b0c17');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,860,920);
    ctx.strokeStyle='#c7a574';ctx.lineWidth=3;ctx.strokeRect(32,32,796,856);
    ctx.fillStyle='#f2d7aa';ctx.textBaseline='top';ctx.font='bold 52px system-ui';
    ctx.fillText(t('貓貓啟示錄'),60,62,740);
    ctx.fillStyle='#cfeae1';ctx.font='28px system-ui';
    ctx.fillText(labelFloor(g.stage.floor)+' · '+t(g.difficulty.name)+' · '+formatTime(g.elapsed),60,143,740);
    if(nick&&g.players?.name)ctx.fillText(g.players.name,60,192,740);
    const counters=g.expeditionSummary?.counters??0;
    ctx.fillText(local('場地反制 '+counters+' 次','场地反制 '+counters+' 次','Arena counters '+counters,'仕掛けでの反撃 '+counters+'回'),60,246,740);
    const relics=[...this.weaponsUsed].map(id=>this.weapons.find(weapon=>weapon.id===id)).filter(Boolean);
    if(!relics.length&&g.weapon)relics.push(g.weapon);
    ctx.fillStyle='#e6bc88';ctx.font='bold 29px system-ui';
    ctx.fillText(local('用過嘅神器','用过的神器','Relics used','使用した神器'),60,330,740);
    ctx.font='27px system-ui';ctx.fillStyle='#eedcd3';
    for(const [index,weapon] of relics.slice(0,8).entries())
      ctx.fillText(t(weapon.name),60+(index%2)*390,385+Math.floor(index/2)*47,353);
    if(relics.length>8)ctx.fillText('+ '+(relics.length-8),60,586,740);
    const events=g.floorHighlight?.events??[];
    const moment=events.findLast(event=>event.kind==='counter'||event.kind==='finish')??events.at(-1);
    ctx.font='bold 28px system-ui';ctx.fillStyle='#e6bc88';
    ctx.fillText(local('最後一場','最后一场','Last fight','最後の戦い'),60,670,740);
    ctx.font='26px system-ui';ctx.fillStyle='#e4e8ef';
    ctx.fillText(t(moment?.label??g.floorHighlight?.bossName??g.stage.name),60,721,740);
    ctx.fillStyle='#9edbd6';ctx.fillText('wcy.hk/meow-revelation/',60,805,740);
    canvas.toBlob(blob=>{
      if(!blob)return;
      const url=URL.createObjectURL(blob),download=node('a');
      download.download='meow-expedition.png';download.href=url;download.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
    },'image/png');
  }
}
