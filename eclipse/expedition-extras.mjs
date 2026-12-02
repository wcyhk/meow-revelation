import {language,t} from './locale.mjs';
import {local} from './journey-copy.mjs';

const day=86400000;
const week=7*day;
const schoolNames={
  wind:()=>local('疾風','疾风','Gale','疾風'),
  thunder:()=>local('奔雷','奔雷','Thunder','奔雷'),
  fire:()=>local('燼火','烬火','Ember','燼火'),
  ward:()=>local('霜守','霜守','Frostward','霜守'),
};
const ruleIds=['double-charge','counter-recharge'];
const integer=(value,max)=>Number.isSafeInteger(value)&&value>=0?Math.min(max,value):0;
const positive=(value,max)=>Number.isFinite(value)&&value>0?Math.min(max,value):0;
const aidNames={flower:'白花',spring:'引泉',star:'流星露',shell:'琥珀甲'};

export function weeklyRuleAt(time=Date.now()){
  const hongKongDate=new Date(time+8*60*60*1000);
  const monday=Date.UTC(hongKongDate.getUTCFullYear(),hongKongDate.getUTCMonth(),
    hongKongDate.getUTCDate()-(hongKongDate.getUTCDay()+6)%7);
  const weeks=Math.round((monday-Date.UTC(2026,10,30))/week);
  return {id:ruleIds[(weeks%ruleIds.length+ruleIds.length)%ruleIds.length],monday};
}

export function restoreWeeklyRule(rule){
  if(!ruleIds.includes(rule?.id)||!Number.isFinite(rule.monday))return null;
  const correct=weeklyRuleAt(rule.monday);
  return correct.id===rule.id&&correct.monday===rule.monday?correct:null;
}

function ruleCopy(rule){
  return rule.id==='double-charge' ? {
    name:local('雙重充能','双重充能','Double charge','二重チャージ'),
    detail:local(
      '神器技能可短時間內連用兩次。第二次施放後進入正常冷卻。',
      '神器技能可在短时间内连用两次。第二次施放后进入正常冷却。',
      'Cast your relic skill twice in quick succession. The second cast starts its full cooldown.',
      '神器スキルを短時間に2回使えます。2回目の発動後は通常のクールダウンに入ります。',
    ),
  } : {
    name:local('反制回充','反制回充','Counter recharge','反撃チャージ'),
    detail:local(
      '用場地成功反制頭目，即時回復部分神器技能冷卻。',
      '用场地成功反制首领，立即缩短神器技能的冷却时间。',
      'Land an arena counter against a boss to recover part of the relic skill cooldown.',
      'ステージの仕掛けでボスへの反撃に成功すると、神器スキルの待ち時間が短縮されます。',
    ),
  };
}

function node(tag,text=''){
  const element=document.createElement(tag);
  element.textContent=text;
  return element;
}

export function weeklyPicker(onChange){
  const rule=weeklyRuleAt();
  const copy=ruleCopy(rule);
  const block=node('section');
  block.className='weekly-relic-picker';
  const check=document.createElement('input');
  check.type='checkbox';
  check.id='weekly-relic-toggle';
  check.addEventListener('change',()=>onChange(check.checked?rule:null));
  const label=node('label',local('每週神器規則','每周神器规则','Weekly relic rule','今週の神器ルール'));
  label.prepend(check);
  check.setAttribute('aria-describedby','weekly-relic-detail');
  const detail=node('p',copy.detail);
  detail.id='weekly-relic-detail';
  const note=node('small',local(
    '每逢香港時間星期一換規則。本模式另有存檔，成績獨立於正式排行榜同通關獎勵。',
    '每逢香港时间星期一更换规则。本模式独立存档，成绩不计入正式排行榜和通关奖励。',
    'Rules rotate on Mondays in Hong Kong. Weekly runs have separate checkpoints and sit outside ranked results and clear rewards.',
    '香港時間の月曜日に更新。セーブ枠は別で、ランキングと通常のクリア報酬の対象外です。',
  ));
  block.append(label,node('strong',copy.name),detail,note);
  return block;
}

export class WeeklyRelicRules {
  constructor(rule){
    this.rule=restoreWeeklyRule(rule);
    this.resetCharge();
  }

  resetCharge(){this.readyAt=-Infinity;this.pendingSecond=false;}

  charges(time){return time>=this.readyAt?2:Number(this.pendingSecond);}

  cooldown(seconds,time){
    if(this.rule?.id!=='double-charge')return seconds;
    const secondReady=this.charges(time)===2;
    this.pendingSecond=secondReady;
    this.readyAt=time+seconds;
    return secondReady?Math.min(.33,seconds):seconds;
  }

  counter(hero){
    if(this.rule?.id==='counter-recharge'&&hero.spellCool>0){
      hero.spellCool=Math.max(0,hero.spellCool-hero.spellTime*.45);
    }
  }
}

export class ExpeditionSummary {
  constructor(snapshot){
    this.counters=integer(snapshot?.counters,99999);
    this.blessingDamage=positive(snapshot?.blessingDamage,1e9);
    this.reclaimed=positive(snapshot?.reclaimed,1e8);
    this.schools=Object.fromEntries(Object.keys(schoolNames).map(key=>[key,{
      damage:positive(snapshot?.schools?.[key]?.damage,1e9),
      procs:integer(snapshot?.schools?.[key]?.procs,99999),
    }]));
    this.danger=Array.from({length:101},(_,floor)=>positive(snapshot?.danger?.[floor],1e6));
    this.aid=Object.fromEntries(Object.keys(aidNames).map(id=>[id,{
      heal:positive(snapshot?.aid?.[id]?.heal,1e8),shield:positive(snapshot?.aid?.[id]?.shield,1e8),
      saves:integer(snapshot?.aid?.[id]?.saves,99999),
    }]));
    this.lastCounter=-Infinity;
  }

  counter(time){
    if(time-this.lastCounter<.22)return false;
    this.counters++;
    this.lastCounter=time;
    return true;
  }

  school(key){if(Object.hasOwn(this.schools,key)) this.schools[key].procs++;}

  blessingAid(id,{heal=0,shield=0,save=false}){
    if(!Object.hasOwn(this.aid,id))return;
    const item=this.aid[id];
    item.heal+=positive(heal,1e8);
    item.shield+=positive(shield,1e8);
    if(save)item.saves++;
  }

  damageBlessing(before,after,key){
    const dealt=Math.max(0,before-Math.max(0,after));
    this.blessingDamage+=dealt;
    if(Object.hasOwn(this.schools,key))this.schools[key].damage+=dealt;
  }

  hurt(floor,amount,maxHp,down){
    if(Number.isInteger(floor)&&floor>0&&floor<=100&&amount>0&&maxHp>0){
      this.danger[floor]+=amount/maxHp+(down?1:0);
    }
  }

  snapshot(){
    return {counters:this.counters,blessingDamage:this.blessingDamage,schools:this.schools,danger:this.danger,aid:this.aid,
      reclaimed:this.reclaimed};
  }

  result(){
    const [school,stats]=Object.entries(this.schools).sort(([,a],[,b])=>b.damage-a.damage||b.procs-a.procs)[0];
    const floor=this.danger.reduce((worst,value,index)=>value>this.danger[worst]?index:worst,0);
    return {school:stats.damage||stats.procs?school:null,stats,floor,counters:this.counters,damage:this.blessingDamage};
  }
}

export function expeditionScoreCard(summary,weekly){
  const score=summary.result();
  const card=node('section');
  card.className='expedition-score-card';
  card.append(node('h3',local('遠征成績卡','远征成绩卡','Expedition scorecard','遠征リザルト')));
  const rows=node('dl');
  const digits=new Intl.NumberFormat(language,{maximumFractionDigits:0});
  const none=local('未觸發','未触发','None triggered','発動なし');
  const school=score.school?schoolNames[score.school]():none;
  const floor=score.floor?local(
    `第 ${score.floor} 層`,`第 ${score.floor} 层`,`Floor ${score.floor}`,`${score.floor}階`,
  ):local('全程無受傷','全程未受伤','No damage taken','ノーダメージ');
  const labels=[
    [local('最有效祝福流派','最有效祝福流派','Most effective blessing school','最も活躍した祝福系統'),school],
    [local('祝福造成傷害','祝福造成的伤害','Blessing damage','祝福ダメージ'),digits.format(score.damage)],
    [local('場地反制','场地反制','Arena counters','仕掛けでの反撃'),digits.format(score.counters)],
    [local('最危險一層','最危险的一层','Toughest floor','最も苦戦した階'),floor],
  ];
  if(weekly?.rule)labels.unshift([local('每週規則','每周规则','Weekly rule','今週のルール'),ruleCopy(weekly.rule).name]);
  for(const [label,value] of labels){
    const row=node('div');
    row.append(node('dt',label),node('dd',value));
    rows.append(row);
  }
  card.append(rows);
  const contributions=Object.entries(summary.aid).filter(([,item])=>item.heal>=.5||item.shield>=.5||item.saves);
  if(contributions.length){
    const section=node('section');
    section.className='run-blessing-contributions';
    section.append(node('h4',local('祝福實戰支援','祝福实战支援','Blessing support','祝福の戦闘支援')));
    const list=node('dl');
    for(const [id,item] of contributions){
      const {heal,shield,saves}=item;
      const measures=[];
      if(heal>=.5)measures.push(local('回復 '+digits.format(heal),'回复 '+digits.format(heal),
        'Healed '+digits.format(heal),'回復 '+digits.format(heal)));
      if(shield>=.5)measures.push(local('擋傷 '+digits.format(shield),'减伤 '+digits.format(shield),
        'Damage prevented '+digits.format(shield),'軽減 '+digits.format(shield)));
      if(saves)measures.push(local('救命 '+digits.format(saves)+' 次','救命 '+digits.format(saves)+' 次',
        'Lethal hits survived '+digits.format(saves),'致命打を耐えた回数 '+digits.format(saves)));
      const row=node('div');
      row.append(node('dt',t(aidNames[id])),node('dd',measures.join(' · ')));
      list.append(row);
    }
    section.append(list);
    card.append(section);
  }
  return card;
}
