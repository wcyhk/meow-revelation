import {language,matchesSearch,searchTerms,t as textForLocale} from './locale.mjs';
import {skillSigilMarkup} from './skill-sigils.mjs?v=weapon-audit-1';
import {schools,buildStats} from './blessings.mjs?v=heirlooms-1';
import {relicPower} from './relic-arsenal.mjs?v=weapon-audit-1';
import {blessingSummary,colorExplanation,local,weaponSummary,weaponTheme,weaponThemeInk} from './journey-copy.mjs';

const motifs={
  thorn:'M20 75 L72 22 M32 61 L18 49 L28 42 L45 48 M52 46 L44 27 L54 22 L62 33 M42 54 L56 69 L66 61 L56 49',
  moon:'M67 20 Q37 24 34 49 Q31 76 67 78 Q22 84 19 50 Q23 22 67 20 Z M72 34 V53 M63 43 H81',
  flower:'M50 50 C24 39 30 22 43 25 Q52 26 50 50 C52 25 72 27 73 40 Q73 50 50 50 C72 47 83 64 69 74 Q58 80 50 50 C41 78 21 69 25 57 Q30 48 50 50 Z',
  step:'M16 57 H42 L54 43 L43 22 M42 60 L56 68 H81 M44 39 L55 23 L65 37 L76 35 M22 75 H38',
  star:'M50 17 L58 40 L82 42 L64 57 L71 80 L50 66 L29 80 L36 57 L18 42 L42 40 Z',
  reach:'M23 72 L72 23 M48 25 L72 23 L70 47 M27 45 L23 72 L50 69 M48 48 L53 53',
  shell:'M50 20 L78 30 L75 58 Q69 73 50 81 Q31 73 25 58 L22 30 Z M50 36 L62 49 L50 65 L38 49 Z',
  wind:'M17 40 H65 Q84 40 76 25 Q70 16 61 23 M20 51 H76 Q84 51 84 57 M22 65 H53 Q69 66 64 78',
  spring:'M50 17 Q38 41 38 51 Q38 63 50 63 Q62 63 62 51 Q62 41 50 17 Z M20 62 Q50 86 80 62 M28 72 Q50 92 72 72',
  lantern:'M37 29 L50 19 L63 29 M32 32 H68 L62 72 H38 Z M32 74 H68 M49 65 Q38 60 49 43 Q47 54 55 51 Q61 60 49 65',
  kindling:'M38 75 Q20 62 37 46 Q45 38 46 22 Q53 36 49 49 Q62 43 64 34 Q82 57 67 72 M27 79 H73',
  conductor:'M54 19 L29 55 H48 L43 82 L72 45 H51 Z M25 30 H35 M69 66 H79',
  farpoint:'M22 74 C44 64 57 51 69 31 M57 28 L78 21 L72 42 M22 74 L32 78 M22 74 L20 63 M39 75 H54 M37 39 L42 35 M31 46 L36 42',
  ashbrand:'M47 75 L27 59 L29 33 L51 21 L72 34 L73 59 L56 74 M39 43 H44 M56 43 H61 M42 59 L50 53 L58 59',
  gravefire:'M23 73 L51 22 Q69 28 74 48 L28 77 M43 59 Q52 37 64 38 Q63 52 43 59 M24 55 L32 44',
  bloodoil:'M50 19 Q28 45 28 60 Q28 79 50 81 Q72 79 72 60 Q72 45 50 19 Z M38 60 Q42 69 49 70',
  static:'M15 63 L36 40 L41 58 L58 33 L63 48 L83 28 M70 28 H83 V42',
  sunder:'M27 23 L73 23 L70 66 L50 80 L30 66 Z M59 24 L44 44 L55 49 L43 70',
  aftertone:'M24 42 Q50 20 76 42 M19 55 Q50 34 81 55 M31 70 Q50 58 69 70 M48 78 H52',
  afterstep:'M19 66 L50 30 L77 27 L51 62 L81 59 M28 74 L46 54',
  reflex:'M50 20 L70 42 L50 37 L30 42 Z M50 42 L70 64 L50 59 L30 64 Z M50 61 L70 83 L50 78 L30 83 Z',
  swiftcut:'M28 74 L65 25 L77 20 L71 35 L38 80 M23 54 L47 77 M20 44 L43 22',
  suture:'M21 51 Q35 24 50 41 Q65 24 79 51 Q76 66 50 80 Q24 66 21 51 Z M34 55 L42 55 L46 47 L52 62 L57 52 L66 52',
  iceheart:'M50 20 V80 M23 35 L77 65 M77 35 L23 65 M42 24 L50 32 L58 24 M42 76 L50 68 L58 76',
  votive:'M25 70 H75 M32 69 V40 L50 24 L68 40 V69 M42 58 H58 M50 49 V65 M44 18 L50 13 L56 18',
};
const cachedIcons=new Map();
const boonMotifs={
  echo:'M24 51 Q50 29 76 51 M30 68 Q50 50 70 68',
  stun:'M49 21 V61 M49 75 V79 M27 32 L34 40 M73 32 L66 40',
  chain:'M27 65 L44 48 L38 38 L64 24 M44 48 L60 52 L78 39',
  chill:'M50 22 V79 M27 36 L73 65 M73 36 L27 65',
  pull:'M23 33 L43 48 L24 61 M77 33 L57 48 L76 61 M48 49 H52',
  wide:'M42 33 L24 50 L42 67 M58 33 L76 50 L58 67',
  haste:'M27 69 L48 44 H31 L51 25 M51 69 L72 44 H55 L75 25',
  burn:'M37 72 Q23 60 39 44 Q48 35 47 20 Q65 42 56 52 Q71 43 70 57 Q75 69 62 76',
  riposte:'M25 58 Q50 84 75 58 M51 69 V22 M39 34 L51 22 L63 34',
  guard:'M50 23 L74 32 L70 62 L50 77 L30 62 L26 32 Z',
  expose:'M22 51 Q50 23 78 51 Q50 79 22 51 Z M50 42 V60',
  drain:'M50 23 Q28 45 30 59 Q34 75 50 75 Q66 75 70 59 Q72 45 50 23 Z',
};
const el=(tag,text,kind)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=textForLocale(text);
  if(kind)node.className=kind;
  return node;
};

function blessingImage(relic){
  if(cachedIcons.has(relic.id))return cachedIcons.get(relic.id);
  const ink=schools[relic.school].ink;
  const glyph=relic.weaponId?boonMotifs[relic.augment]:motifs[relic.id];
  const sigil=relic.weaponId?`<svg x="9" y="9" width="82" height="82" viewBox="0 0 256 256" opacity=".52">${skillSigilMarkup(relic.weaponId)}</svg>`:'';
  const art=`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 100 100"
    fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M50 4L91 25V75L50 96L9 75V25Z" fill="#191721" stroke="${ink}" stroke-width="2.3"/>
    ${sigil}<path d="${glyph}" stroke="${ink}" stroke-width="4"/>
  </svg>`;
  const url='data:image/svg+xml,'+encodeURIComponent(art);
  cachedIcons.set(relic.id,url);
  return url;
}

export function blessingIcon(relic){
  const icon=el('img','','blessing-emblem');
  icon.alt='';
  icon.src=blessingImage(relic);
  return icon;
}

function tally(relics){
  const inventory=new Map();
  for(const relic of relics){
    const entry=inventory.get(relic.id)??{relic,rank:0};
    entry.rank++;
    inventory.set(relic.id,entry);
  }
  return inventory;
}

export function bonusPercent(value){
  const rounded=Math.round(value*1000)/10;
  return (rounded>0?'+':'')+rounded+'%';
}

const statNumber=new Intl.NumberFormat(language,{maximumFractionDigits:1});
const statPercent=new Intl.NumberFormat(language,{maximumFractionDigits:1,style:'percent'});
const statSeconds=new Intl.NumberFormat(language,{maximumFractionDigits:2,style:'unit',unit:'second'});

export function blessingComparison({before,after},weapon){
  const container=el('span','','blessing-comparison');
  const n=statNumber.format;
  const p=statPercent.format;
  const s=statSeconds.format;
  const plain=key=>({from:before[key],to:after[key]});
  const rows=[
    [local('最大生命','最大生命','Max HP','最大HP'),plain('maxHp'),n],
    [local('目前生命','当前生命','Current HP','現在HP'),plain('hp'),n],
    [local('普攻傷害','普攻伤害','Base attack damage','通常攻撃力'),plain('damage'),n],
    [local('普攻速度加成','普攻速度加成','Attack speed bonus','攻撃速度ボーナス'),
      {from:weapon.period/before.attackPeriod-1,to:weapon.period/after.attackPeriod-1},p],
    [local('技能基礎傷害','技能基础伤害','Base skill damage','スキル攻撃力'),plain('spellDamage'),n],
    [local('技能冷卻','技能冷却','Skill cooldown','スキルクールダウン'),plain('spellTime'),s],
    [local('普攻距離','普攻距离','Attack reach','通常攻撃の間合い'),plain('reach'),n],
    [local('技能範圍','技能范围','Skill range','スキル範囲'),plain('spellRadius'),n],
    [local('翻滾冷卻','翻滚冷却','Dodge cooldown','回避クールダウン'),plain('rollTime'),s],
    [local('承傷減免','承伤减免','Damage reduction','被ダメージ軽減'),plain('armor'),p],
    [local('移速','移速','Move speed','移動速度'),plain('moveSpeed'),n],
    [local('翻滾傷害','翻滚伤害','Dodge damage','回避ダメージ'),plain('ember'),n],
    [local('擊倒回血','击倒回血','HP per defeat','撃破時のHP回復'),plain('leech'),n],
    [local('過關額外回復','过关额外回复','Bonus clear heal','クリア時の追加回復'),plain('recovery'),p],
    [local('第三擊倍率','第三击倍率','Third-hit multiplier','3段目の倍率'),plain('finisher'),value=>n(value)+'×'],
  ];
  for(const [label,{from,to},format] of rows){
    const left=format(from),right=format(to);
    if(left===right)continue;
    const item=el('span','','blessing-stat');
    item.append(el('span',label),el('strong',left+' → '+right));
    container.append(item);
  }
  return container.childElementCount?container:null;
}

export function paintBlessingHud(control,relics){
  const unique=[...tally([...relics].reverse()).values()].slice(0,3);
  control.setAttribute('aria-label',textForLocale('已獲祝福 '+relics.length+' 份。打開查看加成'));
  control.title=textForLocale('查看祝福同加成');
  control.replaceChildren(...unique.map(({relic,rank})=>{
    const item=el('span','','blessing-mini');
    item.append(blessingIcon(relic));
    if(rank>1)item.append(el('small',String(rank)));
    return item;
  }),el('span','✦ '+relics.length));
  control.hidden=!relics.length;
}

export function blessingLedger(relics,weapon,hero,training,floor){
  const body=el('div','','blessing-ledger');
  const base={technique:hero.technique};
  buildStats(base,weapon,floor,[],training);
  const percent=bonusPercent;
  const format=(now,before,digits=0)=>{
    const value=Number((now-before).toFixed(digits));
    return (value>=0?'+':'')+value;
  };
  const totals=el('div','','blessing-totals');
  const metrics=[
    ['最大生命',format(hero.maxHp,base.maxHp)],['普攻傷害',percent(hero.damage/base.damage-1)],
    ['技能傷害',percent(hero.spellDamage/base.spellDamage-1)],
    ['技能冷卻',format(hero.spellTime,base.spellTime,2)+' 秒'],['承傷減免',percent(hero.armor)],
    ['移速',percent(hero.moveSpeed/base.moveSpeed-1)],['普攻速度',percent(base.attackPeriod/hero.attackPeriod-1)],
    ['普攻距離',format(hero.reach,base.reach,2)+' 格'],['技能距離',format(hero.spellRadius,base.spellRadius,2)+' 格'],
    ['第三擊倍率',format(hero.finisher,base.finisher,2)+' 倍'],['翻滾冷卻',format(hero.rollTime,base.rollTime,2)+' 秒'],
    ['擊倒回血',format(hero.leech,base.leech,1)],['過關回復',percent(hero.recovery)],
  ];
  for(const [label,value] of metrics.filter(([,value])=>parseFloat(value)!==0)){
    const item=el('div');
    item.append(el('span',label),el('strong',value));
    totals.append(item);
  }
  body.append(totals);
  const inventory=tally(relics);
  const list=el('div','','blessing-items');
  for(const {relic,rank} of [...inventory.values()].reverse()){
    const item=el('article');
    const text=el('div');
    const weaponStatus=relic.weaponId?' · 已生效':'';
    const buff=relic.weaponId?textForLocale('技能傷害')+' '+bonusPercent(relicPower(rank)-1)+' · ':'';
    const effect=el('p');
    effect.textContent=buff+blessingSummary(relic);
    text.append(el('strong',relic.name+' ×'+rank+weaponStatus),effect);
    item.append(blessingIcon(relic),text);
    list.append(item);
  }
  body.append(list);
  return body;
}

export function weaponPicker(weapons,icons,select){
  const root=el('details','','heirloom-picker');
  root.append(el('summary',local(`自選神器 · ${weapons.length} 件`,`自选神器 · ${weapons.length} 件`,
    `Relic catalogue · ${weapons.length}`,`神器を一覧から選ぶ · 全${weapons.length}件`)));
  root.addEventListener('toggle',()=>{
    if(!root.open||root.dataset.ready)return;
    root.dataset.ready='true';
    root.append(weaponCatalogue(weapons,icons,select));
  });
  return root;
}

export function relicAbilities(weapon){
  const source=[weapon.skill,weapon.detail,weapon.role].join(' ');
  const result=[];
  if(/召喚|分身|召來|操控|喚醒|憑依|援兵/u.test(source))result.push('summon');
  if(/突襲|移動|速度|翻滾|後退|跳過|跳關|突進/u.test(source))result.push('move');
  if(/護|治療|恢復|回血|無敵|免疫/u.test(source))result.push('support');
  if(/範圍|附近|四周|連鎖|群敵|環形|圓形|漩渦/u.test(source))result.push('area');
  return result.length?result:['direct'];
}

export function abilityFilter(){
  const label=local('技能類型','技能类型','Ability type','スキル分類');
  const filter=el('select');
  filter.dataset.abilityFilter='';
  filter.setAttribute('aria-label',label);
  const groups=[
    ['',label],['summon',local('召喚與控敵','召唤与控敌','Summon and control','召喚・支配')],
    ['move',local('位移與提速','位移与提速','Movement and speed','移動・加速')],
    ['support',local('防禦與支援','防御与支援','Defense and support','防御・支援')],
    ['area',local('範圍與連鎖','范围与连锁','Area and chain','範囲・連鎖')],
    ['direct',local('直接攻擊','直接攻击','Direct attack','直接攻撃')],
  ];
  for(const [key,copy] of groups){const option=el('option',copy);option.value=key;filter.append(option);}
  return filter;
}

export function weaponCatalogue(weapons,icons,select){
  const root=el('div','','weapon-catalogue');
  const input=el('input');
  input.type='search';input.placeholder=textForLocale('搜尋武器、技能或頭目');
  input.setAttribute('aria-label',textForLocale(input.placeholder));
  const filter=abilityFilter();
  const list=el('div','','heirloom-list');
  for(const weapon of weapons){
    const item=el('button','','heirloom-choice');
    item.type='button';
    item.dataset.armChoice=weapon.id;
    const labels=[weapon.name,weapon.skill,weapon.guardian?.name,weapon.blessing?.name,weaponTheme(weapon)];
    item.dataset.search=searchTerms([...labels,weapon.id]);
    item.dataset.abilities=relicAbilities(weapon).join(' ');
    item.style.setProperty('--weapon-tone',weaponThemeInk(weapon));
    const icon=el('img');
    icon.alt='';icon.loading='lazy';icon.decoding='async';
    icon.src=icons.get(weapon.id);
    const portrait=el('div','','heirloom-portrait');
    portrait.append(icon);
    const text=el('div');
    const brief=weaponSummary(weapon);
    text.append(el('b',weapon.name),el('span',brief.attack),el('small',weaponTheme(weapon)+' · '+brief.effect,'weapon-theme-label'));
    if(weapon.guardian)text.append(el('small','守護頭目 · '+weapon.guardian.name));
    item.append(portrait,text);
    item.addEventListener('click',()=>select(weapon));
    list.append(item);
  }
  const update=()=>{
    for(const item of list.children)item.hidden=!matchesSearch(item.dataset.search,input.value)||
      (!!filter.value&&!item.dataset.abilities.split(' ').includes(filter.value));
  };
  input.addEventListener('input',update);
  filter.addEventListener('change',update);
  root.append(el('p',colorExplanation(),'weapon-theme-legend'),input,filter,list);
  return root;
}
