import {patterns} from './expedition.mjs?v=execution-guards-1';
import {bossMoveNames} from './monster-bestiary.mjs?v=boss-foundry-1';
import {local} from './journey-copy.mjs';
import {language,t} from './locale.mjs';
import {rehearsalHazard} from './dodge-rehearsal.mjs';

const labels={
  burst:['Ground Slam','地響き'],
  pounce:['Charging Lunge','突進'],
  marked:['Tracking Curse','追尾の呪印'],
  cross:['Cross Strike','十字斬り'],
  ring:['Double Ring','二重の波紋'],
  barrage:['Arrow Fan','扇状の矢'],
  sweep:['Triple Sweep','三連の薙ぎ払い'],
  prison:['Four-Corner Seal','四隅の封印'],
  spiral:['Spiral Barrage','螺旋弾幕'],
  eclipse:['Eclipse Burst','月蝕の爆発'],
  summon:['Guard Summon','衛兵召喚'],
  cleave:['Arc Slash','弧を描く斬撃'],
  icicles:['Falling Icicles','落氷陣'],
  cinders:['Burning Fissure','炎の裂け目'],
  web:['Binding Web','捕縛の蜘蛛の巣'],
  rally:['War Drum','戦太鼓'],
  feathers:['Feather Volley','羽根の連射'],
  roots:['Root Spikes','根の突き上げ'],
  coins:['Spinning Coins','回転する銭刃'],
  blink:['Blink Ambush','瞬間移動の奇襲'],
  gravity:['Gravity Pull','重力の引き寄せ'],
  lance:['Piercing Thrust','貫通突き'],
  jaws:['Twin Jaws','双顎の挟撃'],
  toll:['Inward Chimes','内側に迫る鐘の波'],
  gravefan:['Grave Fan','墓扇の斬撃'],
};

const special={
  moonSlash:['月蝕連斬','月蚀连斩','Eclipse Slash Chain','月蝕連斬'],
  moonPincer:['月蝕合圍','月蚀合围','Eclipse Encirclement','月蝕包囲'],
  wardenSummon:['斷冠召影','断冠召影','Broken Crown Summon','断冠・残影召喚'],
  arenaBait:['斷首落碑','断首落碑','Falling Execution Stele','断首の落碑'],
  counterCharge:['頭目直衝','首领直冲','Pillar Charge','柱への突進'],
  flush:['掩體受襲','掩体受袭','Cover Breaker','遮蔽物への一撃'],
  seal:['裂地封路','裂地封路','Path-Sealing Fissure','道をふさぐ地裂'],
};

export function downingBlow(attacker,pattern,hazard,position){
  const {spec}=attacker??{};
  const move=spec?.moveLabels?.[pattern]??(pattern==='relic-signature'?spec?.relicWeapon?.skill:null);
  return {attacker:spec?.name??null,enemy:!!attacker,pattern,move,
    bestiary:!!spec?.bestiary,rehearsal:rehearsalHazard(hazard,attacker,pattern,position)};
}

export function downingBlowText(blow){
  if(!blow)return '';
  const {attacker,enemy,pattern,move,bestiary}=blow;
  const source=attacker?t(attacker):enemy?local('敵人','敌人','an enemy','敵')
    :local('場地危險','场地危险','an arena hazard','フィールドの危険');
  const translated=move&&t(move);
  const fallback=(special[pattern]&&local(...special[pattern]))
    ??labels[pattern]?.[language==='en'?0:language==='ja'?1:-1]
    ??t((bestiary?bossMoveNames[pattern]:null)??patterns[pattern]??'');
  const skill=translated&&(language!=='en'||!/\p{Script=Han}/u.test(translated))?translated:fallback;
  return local('倒地原因 · ','倒地原因 · ','Downed by ','倒された原因 · ')+[source,skill].filter(Boolean).join(' · ');
}
