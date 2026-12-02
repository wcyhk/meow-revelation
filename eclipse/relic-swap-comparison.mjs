import {buildStats} from './blessings.mjs?v=boss-borrow-1';
import {local} from './journey-copy.mjs';
import {language,t} from './locale.mjs';
import {fusionChoices,pickFusion} from './link-fusions.mjs?v=nightfall-1';
import {comboMove,comboTiming} from './weapon-combos.mjs?v=weapon-audit-1';

export function compareRelics(equipped,candidate,{floor,relics,training,fusionPin}){
  return [equipped,candidate].map(weapon=>{
    const stats={};
    buildStats(stats,weapon,floor,relics,training);
    const moves=[1,2,3].map(step=>comboMove(weapon,step));
    const timings=moves.map(move=>comboTiming(weapon,move,stats.attackPeriod));
    const fusions=fusionChoices(weapon,stats.resonance);
    return {
      weapon,
      reach:stats.reach*moves[0].reach,
      windup:timings[0].hits[0].at,
      cycle:timings.reduce((duration,timing)=>duration+timing.cycle,0),
      cooldown:stats.spellTime,
      active:pickFusion(fusions,fusionPin),
      fusions,
    };
  });
}

const number=new Intl.NumberFormat(language,{maximumFractionDigits:2});
const distance=value=>number.format(value)+local(' 格',' 格',' units','マス');
const seconds=value=>number.format(value)+local(' 秒',' 秒',' s','秒');

function element(tag,text=''){
  const node=document.createElement(tag);
  node.textContent=text;
  return node;
}

export function relicSwapComparison(equipped,candidate,context,icons){
  const profiles=compareRelics(equipped,candidate,context);
  const panel=element('section');
  panel.className='relic-swap-comparison';
  const table=element('table');
  table.append(element('caption',local('神器比較','神器比较','Relic comparison','神器の比較')));
  const header=element('tr');
  const metric=element('th',local('本局數值','本局数值','Run stats','今回の性能'));
  metric.scope='col';
  header.append(metric);
  const roles=[local('目前裝備','当前装备','Equipped','装備中'),local('候選神器','候选神器','Candidate','候補')];
  for(const [index,{weapon}] of profiles.entries()){
    const cell=element('th');
    cell.scope='col';
    cell.dataset.relic=weapon.id;
    const name=element('span',t(weapon.name));
    const art=icons.get(weapon.id);
    cell.append(element('small',roles[index]));
    if(art){
      const icon=element('img');
      icon.alt='';
      icon.src=art;
      icon.width=30;
      icon.height=30;
      cell.append(icon);
    }
    cell.append(name);
    header.append(cell);
  }
  table.createTHead().append(header);
  const rows=[
    ['reach',local('普攻首擊距離','普攻首击距离','First attack reach','初撃の射程'),distance],
    ['windup',local('首擊起手','首击起手','First attack windup','初撃の発生'),seconds],
    ['cycle',local('三段普攻總時','三段普攻总时','Three-stage combo','3連撃の所要時間'),seconds],
    ['cooldown',local('技能冷卻','技能冷却','Skill cooldown','スキル再使用'),seconds],
  ];
  const body=table.createTBody();
  for(const [key,label,print] of rows){
    const row=body.insertRow();
    row.dataset.comparisonStat=key;
    const cell=element('th',label);
    cell.scope='row';
    row.append(cell,...profiles.map(profile=>element('td',print(profile[key]))));
  }
  const fusionRow=body.insertRow();
  fusionRow.dataset.comparisonStat='fusion';
  const fusionLabel=element('th',local('祝福合招','祝福连招','Blessing fusion','祝福の連携技'));
  fusionLabel.scope='row';
  fusionRow.append(fusionLabel);
  for(const {active,fusions,weapon} of profiles){
    const cell=element('td');
    cell.append(active?element('strong',t(active.name)):element('span',local('未解鎖','未解锁','None unlocked','未解放')));
    if(active?.id==='frostlance'&&weapon.id==='qilin'){
      cell.append(element('small',local('破盾時觸發','破盾时触发','On shield break','盾を破壊すると発動')));
    }
    const other=fusions.filter(fusion=>fusion.id!==active?.id);
    if(other.length){
      const details=element('details');
      const list=element('ul');
      list.append(...other.map(fusion=>element('li',t(fusion.name))));
      details.append(element('summary',local(`其他 ${other.length} 招`,`其他 ${other.length} 招`,`${other.length} more`,`ほか${other.length}種`)),list);
      cell.append(details);
    }
    fusionRow.append(cell);
  }
  const note=element('p',local('已計入現有祝福同訓練。起手時間計到出招。','已计入现有祝福和训练。起手时间计到出招。',
    'Includes your blessings and training. Windup measures time to release.','現在の祝福と訓練を反映。発生は攻撃を放つまでの時間です。'));
  panel.append(table,note);
  return panel;
}
