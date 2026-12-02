import {linkLoadout} from './link-blessings.mjs?v=resonance-1';
import {nightBlessings,seals} from './relic-gifts.mjs?v=ledger-1';
import {local} from './journey-copy.mjs';

const curve = (count,limit) => limit*count/(count+5);

export const blessings = [
  {id:'thorn',school:'fire',mark:'✦',name:'荊棘之力',detail:'提高普通攻擊傷害。'},
  {id:'moon',school:'thunder',mark:'☽',name:'銀月印',detail:'縮短神器技能冷卻，增加射程或範圍。'},
  {id:'flower',school:'ward',mark:'❋',name:'白花',detail:'提高最大生命，並立即回復生命。'},
  {id:'step',school:'wind',mark:'»',name:'疾風步',detail:'縮短翻滾冷卻，落地擊傷附近敵人。'},
  {id:'star',school:'thunder',mark:'✷',name:'流星露',detail:'提高神器傷害，擊倒敵人時回復生命。'},
  {id:'reach',school:'wind',mark:'◈',name:'長夜',detail:'增加普通攻擊距離與第三擊傷害。'},
  {id:'shell',school:'ward',mark:'◇',name:'琥珀甲',detail:'減少承受的傷害。'},
  {id:'wind',school:'wind',mark:'≋',name:'踏風',detail:'提高移動速度與普通攻擊速度。'},
  {id:'spring',school:'ward',mark:'✧',name:'引泉',detail:'即時回復額外生命，並增加之後的通關回復。'},
  {id:'lantern',school:'fire',mark:'☼',name:'續燈',detail:'提高最大生命與神器傷害。'},
  {id:'kindling',school:'fire',mark:'♨',name:'添薪',detail:'提高神器傷害，強化焰印追擊。'},
  {id:'conductor',school:'thunder',mark:'ϟ',name:'引雷紋',detail:'減少神器冷卻，強化自動雷擊。'},
  {id:'farpoint',school:'wind',mark:'➶',cap:1,name:local('遠牙印','远牙印','Far Fang Sigil','遠牙の印'),
    detail:local('普攻距離 +0.85，1.8 步內嘅普攻傷害 −24%。','普攻距离 +0.85，1.8 步内的普攻伤害 −24%。',
      'Basic attacks gain 0.85 reach but deal 24% less damage within 1.8 steps.','通常攻撃の射程 +0.85。1.8歩以内の通常攻撃ダメージ −24%。')},
  {id:'steadied-edge',school:'wind',mark:'◇',cap:2,name:local('收鋒','收锋','Steadied Edge','刃研ぎ'),
    detail:local('在敵人附近揮空可儲兩次收鋒，下次命中消耗，每次增加 7% 傷害。','在敌人附近挥空可积累两次收锋，下次命中消耗，每次增加 7% 伤害。',
      'Missing near a foe banks up to two charges. Spend them on a hit for 7% damage each.','敵の近くで空振りすると最大2回蓄積。次の命中ダメージが1回につき7%増える。')},
  {id:'iron-oath',school:'fire',mark:'♢',cap:2,name:local('沉鐵誓','沉铁誓','Iron Oath','重鉄の誓い'),
    detail:local('耗時較長嘅重擊每階增加 10% 傷害，普通輕擊保持原有威力。','出手较慢的重击每阶增加 10% 伤害，普通轻击保持原有威力。',
      'Slow heavy strikes gain 10% damage per rank.','出が遅い強攻撃のダメージが段階ごとに10%増える。')},
  {id:'echo-shield',school:'ward',mark:'✧',cap:1,name:local('空影護身','空影护身','Hollow Guard','空影の守り'),
    detail:local('破防後短時間內翻滾，會留下一個空影引開近衛。第一個碰到空影嘅敵人會失衡。',
      '破防后短时间内翻滚，会留下一个空影引开近卫。第一个碰到空影的敌人会失衡。',
      'Dodge soon after a guard break to leave a decoy. It staggers the first nearby enemy it catches.',
      'ガードを崩した直後に回避すると囮を残す。最初に触れた近くの敵が体勢を崩す。')},
  {id:'combat-memory',school:'ward',mark:'◆',cap:1,name:local('戰痕留名','战痕留名','Battle Memory','戦痕の記憶'),
    detail:local('達成三次頭目反制，反制後傷害增加。完成三次守燈，每層入場短暫獲得護盾。',
      '达成三次首领反制，反制后伤害增加。完成三次守灯，每层入场短暂获得护盾。',
      'After three arena counters, strike harder during a boss stagger. After three lantern defenses, start each floor briefly shielded.',
      'ボスへの反撃3回で、怯み中への攻撃力が上がる。灯籠の防衛3回で、各階開始直後に短い守りを得る。')},
  ...nightBlessings,
];

export const blessingRankCap=blessing=>blessing.cap??(blessing.weaponId?3:6);

export const schools={
  wind:{name:'疾風',mark:'≋',ink:'#dcf1d4',skill:'雙刃追風',detail:'第三次普通攻擊命中時，自動追加兩道貫穿風刃。',cooldown:2.8},
  thunder:{name:'奔雷',mark:'ϟ',ink:'#abdfff',skill:'巡雷',detail:'附近有敵人時，定時自動落雷，跳擊另一個目標。',cooldown:5.2},
  fire:{name:'燼火',mark:'♨',ink:'#ffb288',skill:'焰印',detail:'施放神器技能後，自動在敵人腳下引爆火陣。',cooldown:4.6},
  ward:{name:'霜守',mark:'❋',ink:'#aef1db',skill:'霜衣反震',detail:'受傷時自動披上短暫冰甲，震退並減速附近敵人。',cooldown:7.0},
};

export function schoolProgress(ranks,school) {
  const branch=blessings.filter(boon=>boon.school===school);
  return {
    distinct:branch.filter(boon=>ranks.has(boon.id)).length,
    total:branch.reduce((sum,boon)=>sum+(ranks.get(boon.id)??0),0),
  };
}

export function buildStats(hero,weapon,floor,relics,training={}) {
  const ranks=new Map();
  for (const relic of relics) ranks.set(relic.id,(ranks.get(relic.id)||0)+1);
  const relicRanks=new Map(relics.filter(relic=>relic.weaponId).map(relic=>[relic.id,relic]));
  const augments={};
  let skillBonus=0;
  for(const relic of relicRanks.values()){
    const level=Math.min(3,ranks.get(relic.id));
    skillBonus+=level*.095;
    if(!relic.awakened&&relic.augment)augments[relic.augment]=(augments[relic.augment]??0)+level;
  }
  hero.relicAugments=augments;
  const rank=id=>ranks.get(id)||0;
  hero.ironOath=rank('iron-oath');
  hero.steadiedEdge=rank('steadied-edge');
  hero.decoyBlessing=rank('echo-shield')>0;
  hero.combatMemory=rank('combat-memory')>0;
  if(!hero.steadiedEdge)hero.emptyStep=0;
  const depth=floor-1;
  hero.naturalMaxHp=100+Math.floor(depth*.96)+rank('flower')*6+rank('lantern')*3+(training.vitality??0)*10;
  hero.maxHp=Math.floor(hero.naturalMaxHp*(hero.oathCap??1));
  hero.damage=weapon.damage*(1+depth*.018+curve(rank('thorn'),1.33))*(1+(training.edge??0)*.05);
  hero.farpoint=rank('farpoint')>0;
  hero.reach=weapon.reach+curve(rank('reach'),1.55)+(hero.farpoint?.85:0);
  hero.finisher=1.46+curve(rank('reach')+rank('swiftcut')*.75,.76);
  hero.spellTime=weapon.cooldown*(1-curve(rank('moon')+rank('conductor')*.52,.44))*(1-(training.focus??0)*.05);
  hero.spellRadius=weapon.range+curve(rank('moon'),1.84);
  hero.spellDamage=weapon.power*(1+depth*.022+curve(rank('star')+rank('lantern')*.4+rank('kindling')*.58,1.55)+curve(rank('bloodoil'),.83))*(1+skillBonus);
  hero.ember=rank('step') ? 16+depth*.21+curve(rank('step'),19) : 0;
  hero.rollTime=.96*(1-curve(rank('step'),.35))*(hero.technique==='stride'?.90:1);
  hero.leech=curve(rank('star'),8.4);
  hero.armor=curve(rank('shell'),.44);
  hero.moveSpeed=5.7*(1+curve(rank('wind'),.28));
  hero.attackPeriod=weapon.period*(1-curve(rank('wind')+rank('swiftcut')*.82,.27));
  hero.recovery=curve(rank('spring'),.18);
  hero.resonance=linkLoadout(relics.filter(relic=>!relic.weaponId));
  hero.seals=new Set(seals.filter(seal=>seal.needs.every(id=>rank(id))).map(seal=>seal.id));
  return ranks;
}

export function blessingHealing(relic,hero,oldMax){
  const extra=relic.id==='spring'?hero.maxHp*.31:relic.id==='flower'?hero.maxHp*.19:0;
  return Math.max(hero.hp>0?Math.min(1,hero.hp):0,Math.min(hero.maxHp,hero.hp+(hero.maxHp-oldMax)+extra));
}

export function projectBlessing(hero,weapon,floor,relics,training,relic,slot=null){
  const before={technique:hero.technique,oathCap:hero.oathCap},after={...before,hp:hero.hp};
  const next=[...relics];
  if(slot===null)next.push(relic);
  else next[slot]=relic;
  buildStats(before,weapon,floor,relics,training);
  const ranks=buildStats(after,weapon,floor,next,training);
  after.hp=blessingHealing(relic,after,before.maxHp);
  before.hp=hero.hp;
  return {before,after,ranks};
}

export function relicBlessingHit(hero,unit,amount){
  const {drain,expose,stun}=hero.relicAugments??{};
  if(stun&&unit.kind!=='boss')unit.stun=Math.max(unit.stun,.44+.20*stun);
  if(expose&&unit.hp>0)unit.exposed=Math.max(unit.exposed,1.75+.67*expose);
  if(drain){
    const spent=hero.relicDrained??0;
    const gain=Math.min(Math.max(0,hero.maxHp*(.15+.028*drain)-spent),amount*(.12+.045*drain));
    hero.relicDrained=spent+gain;
    hero.hp=Math.min(hero.maxHp,hero.hp+gain);
  }
}

export function relicBlessingCast(game,center,weapon){
  const {hero,view}=game,rank=hero.relicAugments?.burn??0;
  hero.relicDrained=0;
  if(!rank)return;
  const radius=(weapon.spell?.radius??2.3)*.84;
  const damage=hero.spellDamage*(.48+rank*.075),tint=0xff8d56;
  for(let i=0;i<2;i++)game.schedule(.76+i*.34,()=>{
    view.threatImpact({...center,kind:'circle',radius,tint,effect:'fire'});
    for(const unit of game.enemies)if(Math.hypot(unit.x-center.x,unit.z-center.z)<radius)
      game.hit(unit,damage,center,.4,tint,undefined,undefined,'blessing');
  });
}
