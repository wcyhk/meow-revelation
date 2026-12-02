import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const storageKey='meow.relic-reservation.v1';
export function relicDistance(weapon){
  return weapon.reach<3.15?'close':weapon.reach<4.9?'mid':'far';
}

export function openingRelics(randomized,reserved=null){
  if(randomized.length<3)return [...randomized];
  const first=randomized.find(arm=>arm.id===reserved)??randomized[0];
  const second=randomized.find(arm=>arm!==first&&relicDistance(arm)!==relicDistance(first))
    ??randomized.find(arm=>arm!==first);
  return [first,second,randomized.find(arm=>arm!==first&&arm!==second)];
}

export function readRelicReservation(){
  try{return localStorage.getItem(storageKey)||null;}catch{return null;}
}

export function clearRelicReservation(id){
  if(readRelicReservation()!==id)return;
  try{localStorage.removeItem(storageKey);}catch{}
}

export function reservationButton(weapon){
  const control=document.createElement('button');
  control.type='button';control.className='secondary reserve-relic';
  control.textContent=local('留畀下次開局','留给下次开局','Reserve for the next run','次回の冒険に予約');
  control.addEventListener('click',()=>{
    try{localStorage.setItem(storageKey,weapon.id);}catch{return;}
    const section=control.closest('.armory-grid');
    for(const button of section?.querySelectorAll('.reserve-relic')??[])
      button.setAttribute('aria-pressed',String(button===control));
    control.setAttribute('aria-label',local('下次會抽到 ','下次会抽到 ','Reserved for the next run: ','次回の予約：')+t(weapon.name));
  });
  return control;
}

const dashForms=new Set(['sword','claw','dagger','curve','fang']);
const heavyForms=new Set(['axe','hammer','halberd','mace','scythe','shield']);
const penetrating=new Set(['dagger','claw','fang']);
export const shoulderedForm=weapon=>['spear','halberd','trident','scythe','axe','rifle','gun'].includes(weapon?.form);
export function armorSeam(weapon,unit,origin,source){
  if(source!=='basic'||!unit.spec.guard||!penetrating.has(weapon.form))return false;
  const {dx,dz}=unit.attack??{};
  if(!Number.isFinite(dx+dz))return false;
  const x=origin.x-unit.x,z=origin.z-unit.z,range=Math.hypot(x,z);
  return range>.08&&range<=3.1&&(x*dx+z*dz)/range<.32;
}
export function relicTip(weapon){
  if(heavyForms.has(weapon.form))return local('適合識睇開口、想一擊打重嘅玩家','适合擅长找破绽、重视单次命中的玩家',
    'For players who wait for an opening and want each blow to count.','隙を見極めて重い一撃を狙う人に');
  if(dashForms.has(weapon.form))return local('適合貼身走位、快速轉攻擊方向','适合喜欢贴身走位、快速转向的玩家',
    'For players who weave at close range and change direction quickly.','近距離で位置や向きを素早く変える人に');
  if(relicDistance(weapon)==='far')return local('適合拉開距離、控制追擊路線','适合喜欢拉开距离、控制追击线路的玩家',
    'For players who keep their distance and control pursuit lanes.','距離を保って追撃の進路を制御したい人に');
  return local('適合保持中距離、先搵準位置再出技','适合保持中距离、找准站位再施放技能',
    'For players who line up a skill while keeping enemies at mid-range.','中距離を保ち、位置を整えて技を放つ人に');
}

export function relicTechnique(weapon){
  if(['spear','halberd','trident'].includes(weapon.form))return local('用槍尖命中，貼牆時試短刺。','用枪尖命中，贴墙时试短刺。',
    'Land the tip of the weapon. Near a wall, try the short thrust.','切っ先を当て、壁際では短い突きを試そう。');
  if(weapon.form==='bow')return local('橫移蓄力，滿弦後先鬆手。','横移蓄力，满弦后再松手。',
    'Strafe while drawing, then release after the bow is fully drawn.','横移動しながら弓を引き、引き切ってから放そう。');
  if(['wheel','ring','chakra'].includes(weapon.form))return local('橫移接回旋武器，令折返經過第二個目標。','横移接回旋武器，让折返经过第二个目标。',
    'Step sideways to aim the returning weapon through a second target.','横へ動き、戻る武器を二体目にも通そう。');
  return local('第三擊命中之後接技能，喺練習場試準出手時間。','第三击命中后接技能，在练习场试准出手时间。',
    'Use the relic skill after the third hit. Practise the timing in the arena.','通常攻撃の3撃目からスキルへつなぎ、練習場でタイミングを確かめよう。');
}

export function skinTechnique(hero,mode){
  if(mode!=='focused')return;
  hero.spellDamage*=1.14;
  hero.spellRadius*=.86;
}

export function bookingTechnique(draft,onChange){
  const node=document.createElement('label');node.className='relic-technique-entry';
  node.append(local('神器施放方式','神器施放方式','Relic casting style','神器の発動方式'));
  const selection=document.createElement('select');
  selection.dataset.castingStyle='';
  const modes=[
    ['original',local('原式','原式','Standard','標準')],
    ['focused',local('集中式 · 威力 +14% ／ 距離 −14%','集中式 · 威力 +14% ／ 距离 −14%',
      'Focused · Power +14% / range −14%','集中・威力 +14%／射程 −14%')],
    ['variant',local('神器變式','神器变式','Relic alternate','神器の変式')],
  ];
  for(const [value,text] of modes){const option=document.createElement('option');option.value=value;option.textContent=text;selection.append(option);}
  selection.value=draft.spellTuning??'original';
  selection.addEventListener('change',()=>{draft.spellTuning=selection.value;onChange?.();});
  node.append(selection);return node;
}
