import {local} from './journey-copy.mjs';
import {designHash,originalRelics} from './lantern-designs.mjs';
import {relicVfx} from './relic-vfx.mjs';
import {spellAsset,spellAssets,spellEffectName} from './spell-library.mjs';

// [relic, pattern, catalogue effect, reach, size, tempo, weight, secondary]
const profiles=[
  ['tiger','shears','spatial-sweep',.82,.97,.09,.94,'haste'],
  ['dragon','trail','thunder-strike',1.02,.74,.19,.98,'expose'],
  ['phoenix','fan','fire-explosion',1.08,.91,.095,1.03,'push'],
  ['turtle','shell','ice-shield-study',.50,1.07,.21,1.10,'ward'],
  ['qilin','converge','quicksand-seal',.90,.97,.12,1.02,'pull'],
  ['flameblade','triangle','hellfire-pillar',.89,1.09,.18,1.17,'push'],
  ['stormbow','fork','arc-ray',1.13,.73,.105,.94,'expose'],
  ['windhalberd','return','wind-vortex',.82,1.11,.15,1.03,'pull'],
  ['frostlute','ripple','frost-lance-rain',.93,1.01,.18,1.04,'chill'],
  ['chakra','inward','arcane-matrix',.59,1.02,.15,1.05,'ward'],
  ['reaper','crescent','dimensional-rend',.76,1.13,.15,1.13,'drain'],
  ['bell','echo','tidal-surge',.82,1.05,.23,1.11,'stun'],
  ['fangs','wings','energy-burst',.75,.74,.085,1.05,'drain'],
  ['cannon','mortars','meteor-strike',.99,1.21,.20,1.08,'push'],
  ['sam-in','cross','thousand-slashes',1.11,.82,.10,1.00,'expose'],
  ['true-seven','triad','pulse-beam',1.03,.88,.115,1.09,'push'],
  ['fox-doll','stitch','binding-curse',.86,.92,.15,1.04,'chill'],
  ['thunder-pearl','shell','electric-magic-arrow-strike',.55,.83,.17,.98,'expose'],
  ['snow-doll','orbit','dark-lightning',.71,.96,.19,1.01,'pull'],
  ['han-spear','gate','soul-siphon',1.05,.92,.22,1.07,'stun'],
  ['kunoichi-claw','crescent','darkchain-detonation',.63,.84,.10,1.06,'drain'],
  ['sky-halberd','triad','fire-vortex',.99,1.05,.16,1.12,'push'],
  ['glacier-sword','trail','ice-pillar-skill',.88,1.06,.14,1.01,'chill'],
  ['snow-axe','stitch','ice-shatter',.90,1.20,.20,1.17,'chill'],
  ['sky-dragon-staff','cross','sacred-relic-descent',1.07,1.01,.13,1.08,'ward'],
  ['treasure-staff','inward','astral-gate',.52,.98,.23,1.02,'pull'],
  ['red-corporal','mortars','precision-sword-rain',1.06,.98,.13,1.03,'chill'],
  ['blue-corporal','gate','ground-freeze-study',.93,1.08,.24,1.11,'chill'],
  ['blood-axe','return','shadow-glaive',.89,1.20,.19,1.17,'drain'],
  ['wave-wheel','orbit','energy-vortex',.65,.81,.11,.99,'expose'],
  ['thunder-sword','shears','starblade-cataclysm',1.02,.75,.098,1.13,'expose'],
  ['oni-bow','fan','celestial-arrow-rain',1.12,.80,.14,1.08,'pull'],
  ['moon-kukri','crescent','azure-sweep',.83,1.01,.12,1.18,'push'],
  ['dragon-kukri','cross','rolling-fireburst',.90,1.06,.13,1.06,'push'],
  ['kali-wheel','orbit','arcane-missile',.58,.93,.09,1.04,'stun'],
  ['turtle-bow','gate','thorn-crown',.98,1.11,.16,1.00,'stun'],
  ['venom-cane','triangle','venom-pool',.91,1.13,.21,.97,'expose'],
  ['yama-cane','converge','black-hole',1.04,1.05,.18,1.07,'pull'],
  ['bat-cane','wings','ground-fog',.96,1.03,.11,.98,'drain'],
  ['skanda-kukri','orbit-rays','venom-stream',.60,1.10,.16,1.03,'expose'],
  ['ice-orb','echo','steam-jet',1.01,.98,.17,1.12,'chill'],
  ['fire-orb','triad','radiant-beam',1.17,.80,.10,1.11,'push'],
  ['spark-orb','stitch','plasma-bolt',1.04,.91,.10,1.00,'expose'],
  ['earth-beads','trail','dust-devil',.89,1.14,.24,1.16,'stun'],
  ['lotus-beads','gate','prism-guard',.98,1.02,.18,1.00,'ward'],
  ['shiva-trident','fork','golden-chain-rain',.95,.99,.18,1.12,'expose'],
  ['dragon-fish','shell','magma-fissure',.43,1.33,.22,1.17,'push'],
  ['lotus-fish','cross','aegis-weave',.89,1.16,.17,1.03,'ward'],
  ['goumang','wings','verdant-restoration',.96,1.20,.19,1.13,'drain'],
  ['xuanming','gate','magic-barrier',.85,1.12,.25,1.10,'chill'],
  ['red-bow','mortars','fireball',1.19,1.06,.16,1.11,'expose'],
  ['blood-sword','return','comic-ink-arcs',.87,1.04,.13,1.13,'drain'],
  ['cursed-cane','converge','dark-pillar-burst',.99,.96,.24,1.17,'pull'],
  ['golden-orb','inward','revival-bloom',.58,1.22,.19,1.01,'ward'],
  ['ice-talisman','shears','frost-wheel',.97,1.12,.13,1.07,'chill'],
  ['rushou-cane','trail','spiral-gale',.99,.89,.12,1.02,'haste'],
  ['zhurong-axe','crescent','flame-surge',.74,1.29,.18,1.18,'push'],
  ['vritra-spear','gate','starblade-explosion',1.14,.77,.17,1.06,'expose'],
  ['snake','inward','smoke-puff',.65,.91,.16,1.04,'expose'],
  ['emperor-rod','wings','hyperdimensional-meteor-arrow',1.18,1.05,.18,1.16,'pull'],
  ['western-rifle','fork','charged-beam',1.08,.96,.10,1.08,'push'],
  ['seven-blade','shears','energy-blade-flying-slash',.91,.90,.095,1.17,'stun'],
  ['sniper-crossbow','stitch','arcane-arrow-rain',1.11,.72,.14,1.15,'expose'],
  ['lion-crossbow','fork','continuous-beam',1.15,.78,.135,1.05,'expose'],
  ['airavata','echo','billowing-airburst',.78,1.25,.23,1.16,'stun'],
  ['hundun','inward','astral-convergence',.56,1.10,.20,1.12,'pull'],
  ['qiongqi','fan','energy-sword-wave',.93,1.11,.16,1.07,'haste'],
  ['taotie','shell','shockwave',.47,1.27,.22,1.18,'drain'],
  ['taowu','reverse','frost-field',.88,1.17,.21,1.04,'chill'],
  ['nether-box','shell','prism-parry',.52,.93,.28,1.03,'ward'],
  ['nether-bow','triad','sustained-arc',1.18,.76,.13,1.14,'expose'],
  ['nether-sword','reverse','burning-ground',.96,1.20,.115,1.10,'push'],
  ['nether-halberd','ripple','lightning-fire-tornado',.83,1.25,.14,1.13,'pull'],
];

const patterns={
  shears:['交鋒雙切','交锋双切','Scissor cuts','交差斬り'],
  trail:['逐步追擊','逐步追击','Marching strikes','連進撃'],
  fan:['扇面橫掃','扇面横扫','Fan sweep','扇払い'],
  shell:['外環反震','外环反震','Outer-ring recoil','外環反撃'],
  converge:['向內夾擊','向内夹击','Closing pincer','挟み込み'],
  triangle:['三角包圍','三角包围','Triangular barrage','三角包囲'],
  fork:['末段分岔','末段分岔','Forked finish','分岐撃'],
  return:['折返掃擊','折返扫击','Returning sweep','折り返し薙ぎ'],
  ripple:['波紋擴散','波纹扩散','Outward ripple','外向きの波紋'],
  inward:['漣漪內縮','涟漪内缩','Inward ripple','内向きの波紋'],
  crescent:['半月連斬','半月连斩','Crescent cuts','三日月連斬'],
  echo:['原地三震','原地三震','Triple echo','三重共鳴'],
  wings:['左右翼掠','左右翼掠','Wing strikes','双翼撃'],
  mortars:['雙側落擊','双侧落击','Flanking volley','側面砲撃'],
  cross:['十字落印','十字落印','Crossed seal','十字刻印'],
  triad:['三路並擊','三路并击','Parallel lanes','三連並走撃'],
  stitch:['左右交錯','左右交错','Zigzag strikes','縫い合わせ撃'],
  orbit:['環繞四擊','环绕四击','Orbiting strikes','四方巡撃'],
  'orbit-rays':['旋繞毒線','旋绕毒线','Circling venom beams','旋回毒光線'],
  gate:['橫門截擊','横门截击','Gate interception','横門封じ'],
  reverse:['逆向追擊','逆向追击','Reverse pursuit','逆走連撃'],
};

const bonuses={
  haste:['短暫加速','短暂加速','brief movement boost','移動速度が一時上昇'],
  expose:['命中後易傷','命中后易伤','makes foes take extra damage','命中すると被ダメージ増加'],
  push:['擊退敵人','击退敌人','pushes foes away','敵を押し返す'],
  ward:['短暫無敵','短暂无敌','brief invulnerability','短時間無敵'],
  pull:['拉近敵人','拉近敌人','pulls foes inward','敵を引き寄せる'],
  chill:['命中減速','命中减速','slows foes on hit','命中すると減速'],
  drain:['命中回血','命中回血','heals on hit','命中すると回復'],
  stun:['暈眩小怪','眩晕小怪','stuns lesser foes','雑魚を気絶させる'],
};

export const relicVariants=new Map(profiles.map(([id,pattern,asset,reach,size,tempo,weight,bonus])=>[
  id,{pattern,asset,reach,size,tempo,weight,bonus},
]));

const schoolThemes={
  fire:['fire','blood'],ice:['ice'],storm:['lightning','wind'],wind:['wind'],
  water:['water','ice'],sand:['earth'],nature:['poison','earth'],poison:['poison','earth'],
  light:['light'],dark:['void','blood'],shadow:['void','blood'],arcane:['void','light','lightning'],
  astral:['void','light','lightning'],
};
const beamPatterns=['triad','fork','gate','cross'];
const projectilePatterns=['trail','stitch','mortars'];
const areaPatterns=['triangle','converge','echo','ripple','orbit','mortars'];
const bonusChoices=['expose','push','pull','chill','drain','stun','haste'];

function autoVariantEligible(effect,baseAssets){
  if(baseAssets.has(effect.id)||effect.type!=='scene-object'||effect.category==='screen')return false;
  if(effect.id.startsWith('spell-indicator-')||effect.methods.includes('attachWeapon'))return false;
  if(effect.category==='beam')return effect.methods.includes('setEndpoints')||effect.methods.includes('setSweepPath');
  if(effect.category==='projectile')return effect.playback==='continuous'&&effect.methods.includes('setDirection');
  return true;
}

function autoVariantProfile(effect){
  const hash=designHash(effect.id);
  const id=effect.id;
  let pattern,bonus;
  if(effect.category==='beam'){
    pattern=beamPatterns[hash%beamPatterns.length];
    bonus=hash%2?'expose':'push';
  }else if(effect.category==='projectile'){
    pattern=projectilePatterns[hash%projectilePatterns.length];
    bonus=effect.schools?.includes('ice')?'chill':bonusChoices[hash%bonusChoices.length];
  }else if(effect.category==='shield'){
    pattern='shell';
    bonus='ward';
  }else if(effect.category==='vortex'){
    pattern=hash%2?'inward':'converge';
    bonus='pull';
  }else if(effect.category==='burst'){
    pattern=['echo','triangle','converge'][hash%3];
    bonus=bonusChoices[hash%bonusChoices.length];
  }else if(/rose|heal|reviv/.test(id)){
    pattern='echo';
    bonus='drain';
  }else if(/slash|sword/.test(id)&&!/rain/.test(id)){
    pattern=['crescent','mortars','triangle'][hash%3];
    bonus=hash%2?'push':'expose';
  }else if(/rain|lances|meteor/.test(id)){
    pattern=hash%2?'mortars':'triangle';
    bonus='stun';
  }else{
    pattern=areaPatterns[hash%areaPatterns.length];
    bonus=effect.schools?.includes('ice')?'chill':bonusChoices[hash%bonusChoices.length];
  }
  const reach=.88+(hash%19)*.01;
  const size=.96+(hash%17)*.01;
  const tempo=.14+(hash%7)*.012;
  const weight=1.02+(hash%13)*.01;
  return {pattern,asset:id,reach,size,tempo,weight,bonus,auto:true};
}

function buildDynamicVariantPools(){
  const pools=new Map([...relicVariants.entries()].map(([id,profile])=>[id,[profile]]));
  const baseAssets=new Set([...relicVariants.values()].map(profile=>profile.asset));
  const relics=[...originalRelics.values()];
  const assigned=new Set();
  for(const effect of spellAssets.values()){
    if(!autoVariantEligible(effect,baseAssets))continue;
    const profile=autoVariantProfile(effect);
    const themes=new Set((effect.schools??[]).flatMap(school=>schoolThemes[school]??[]));
    const matching=relics.filter(relic=>themes.has(relic.theme)&&relicVfx[relic.id]?.[0]!==effect.id);
    const candidates=matching.length>=2?matching:relics.filter(relic=>relicVfx[relic.id]?.[0]!==effect.id);
    const start=designHash(effect.id)%candidates.length;
    const picked=[];
    for(let offset=0;offset<candidates.length&&picked.length<2;offset++){
      const candidate=candidates[(start+offset*7)%candidates.length];
      if(!picked.includes(candidate))picked.push(candidate);
    }
    for(const relic of picked)pools.get(relic.id).push(profile);
    if(picked.length)assigned.add(effect.id);
  }
  return {pools,assigned};
}

const {pools:variantPools,assigned:autoAssignedAssets}=buildDynamicVariantPools();

export function relicVariantPool(weaponId){
  return variantPools.get(weaponId)??[];
}

export function autoVariantAssets(){
  return new Set(autoAssignedAssets);
}

export function relicVariantName(weapon,profile=relicVariants.get(weapon.id)){
  return spellEffectName(profile.asset);
}

export function relicVariantCopy(weapon,profile=relicVariants.get(weapon.id)){
  return local('變式','变式','Alternate','変式')+' · '+relicVariantName(weapon,profile)+
    ' · '+local(...bonuses[profile.bonus]);
}

export const MAX_RUN_AUTO_VARIANTS=2;

function mulberry32(seed){
  let a=seed>>>0;
  return ()=>{
    a=(a+0x6d2b79f5)>>>0;
    let t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}

export function selectRunVariantPool(fullPool,weaponId,seed,maxAuto=MAX_RUN_AUTO_VARIANTS){
  if(!fullPool?.length)return [];
  const primary=fullPool[0];
  if(maxAuto<=0)return [primary];
  const extras=fullPool.slice(1);
  if(seed===null||seed===undefined||extras.length<=maxAuto)return [primary,...extras];
  const rng=mulberry32(((seed>>>0)^designHash(String(weaponId??'')))>>>0);
  const picked=extras.slice();
  for(let i=0;i<maxAuto;i++){
    const j=i+Math.floor(rng()*(picked.length-i));
    const tmp=picked[i];picked[i]=picked[j];picked[j]=tmp;
  }
  return [primary,...picked.slice(0,maxAuto)];
}

export function runRelicVariantPool(weaponId,seed,maxAuto=MAX_RUN_AUTO_VARIANTS){
  return selectRunVariantPool(relicVariantPool(weaponId),weaponId,seed,maxAuto);
}

export class RelicSkillDraw {
  constructor(random=Math.random,{seed=null,maxAuto=MAX_RUN_AUTO_VARIANTS}={}) {
    this.random=random;
    this.seed=seed;
    this.maxAuto=maxAuto;
    this.decks=new Map();
    this.variantIndex=new Map();
    this.runPools=new Map();
  }

  poolFor(id){
    if(this.seed===null||this.seed===undefined)return relicVariantPool(id);
    let pool=this.runPools.get(id);
    if(!pool){
      pool=runRelicVariantPool(id,this.seed,this.maxAuto);
      this.runPools.set(id,pool);
    }
    return pool;
  }

  deck(id) {
    let deck=this.decks.get(id);
    if(!deck?.length){
      const alternateFirst=this.random()<.5;
      deck=[alternateFirst,!alternateFirst];
      this.decks.set(id,deck);
    }
    return deck;
  }

  variantFor(id){
    const pool=this.poolFor(id);
    const index=this.variantIndex.get(id)??0;
    return pool[index%pool.length]??relicVariants.get(id);
  }

  peek(id){
    return this.deck(id)[0]?this.variantFor(id):null;
  }

  take(id){
    const useAlternate=this.deck(id).shift();
    if(!useAlternate)return null;
    const pool=this.poolFor(id);
    const index=this.variantIndex.get(id)??0;
    this.variantIndex.set(id,index+1);
    return pool[index%pool.length]??relicVariants.get(id);
  }
}

export function alternateRelic(game,useAlternate=game.relicSkillDraw?.peek(game.weapon.id)??(game.spellTuning==='variant')){
  if(!useAlternate)return null;
  if(typeof useAlternate==='object')return useAlternate;
  return relicVariants.get(game.weapon.id);
}

function castMarks(game,origin,aim,profile){
  const {dx,dz}=aim;
  const {tempo,reach,weight}=profile;
  const rank=game.hero.relicAugments?.[game.weapon.blessing?.augment]??0;
  const size=profile.size*(1+Math.min(rank,3)*.045);
  const length=Math.max(2,game.hero.spellRadius*reach);
  const bearing=Math.atan2(dz,dx);
  const delta=Math.min(length,Math.hypot(aim.center.x-origin.x,aim.center.z-origin.z));
  const impact={x:origin.x+dx*delta,z:origin.z+dz*delta};
  game.bound(impact);
  function at(u,v,base=origin){
    const point={x:base.x+dx*u-dz*v,z:base.z+dz*u+dx*v};
    game.bound(point);
    return point;
  }
  const marks=[];
  function circle(point,radius,beat,scale=1){
    marks.push({kind:'circle',...point,radius:radius*size,angle:bearing,delay:beat*tempo,scale:scale*weight});
  }
  function ring(point,radius,width,beat,scale=1){
    marks.push({kind:'ring',...point,radius:radius*size,width:width*size,angle:bearing,delay:beat*tempo,scale:scale*weight});
  }
  function sweep(point,radius,width,angle,beat,scale=1){
    marks.push({kind:'cone',...point,radius:radius*size,width,angle,delay:beat*tempo,scale:scale*weight});
  }
  function line(start,end,width,beat,scale=.76){
    const radius=Math.hypot(end.x-start.x,end.z-start.z);
    if(radius<.05){circle(start,width,beat,scale);return;}
    marks.push({kind:'line',x:(start.x+end.x)/2,z:(start.z+end.z)/2,radius,width:width*size,
      angle:Math.atan2(end.z-start.z,end.x-start.x),delay:beat*tempo,scale:scale*weight});
  }
  switch(profile.pattern){
    case 'shears':
      line(at(.2,-1.15),at(length,1.15),.61,0);
      line(at(.2,1.15),at(length,-1.15),.61,1,.91);
      break;
    case 'trail':
    case 'reverse':
      for(let i=0;i<4;i++){
        const step=profile.pattern==='trail'?i:3-i;
        circle(at(length*(step+1)/4,0),.89+step*.24,i,.42+i*.065);
      }
      break;
    case 'fan':
      for(const [i,angle] of [-.51,.51,0].entries())sweep(origin,length,.36,bearing+angle,i,.56+i*.13);
      break;
    case 'shell':
      circle(origin,1.14,0,.33);
      ring(origin,2.7+length*.17,1.15,1,1.24);
      break;
    case 'converge':
      circle(at(0,-1.82,impact),1.06,0,.53);
      circle(at(0,1.82,impact),1.06,0,.53);
      circle(impact,1.69,2,1.03);
      break;
    case 'triangle':
      circle(at(-1.13,-1.26,impact),1.37,0,.61);
      circle(at(-1.13,1.26,impact),1.37,1,.61);
      circle(at(1.27,0,impact),1.54,2,.96);
      break;
    case 'fork': {
      const split=at(length*.49,0);
      line(origin,split,.65,0,.93);
      line(split,at(length,-1.92),.58,1,.68);
      line(split,at(length,1.92),.58,1,.68);
      break;
    }
    case 'return': {
      const end=at(length,0);
      line(origin,end,.66,0,.67);
      circle(end,1.34,1,.65);
      line(end,origin,1.08,3,.84);
      break;
    }
    case 'ripple':
    case 'inward':
      for(let i=0;i<3;i++){
        const band=profile.pattern==='ripple'?i:2-i;
        ring(impact,1.21+band*1.06,1.18,i,.68+i*.10);
      }
      break;
    case 'crescent':
      sweep(origin,length*.86,.37,bearing-.46,0,.56);
      sweep(origin,length*.93,.36,bearing+.42,1,.63);
      sweep(origin,length,1.04,bearing,2,.96);
      break;
    case 'echo':
      for(let i=0;i<3;i++)circle(impact,1.22+i*.45,i,.55+i*.22);
      break;
    case 'wings':
      sweep(at(length*.27,-.65),length*.79,.48,bearing-.51,0,.90);
      sweep(at(length*.27,.65),length*.79,.48,bearing+.51,1,.90);
      break;
    case 'mortars':
      circle(at(.29,-1.38,impact),1.10,0,.58);
      circle(at(.29,1.38,impact),1.10,1,.58);
      circle(at(-.25,0,impact),1.68,3,1.05);
      break;
    case 'cross':
      line(at(-1.96,0,impact),at(1.96,0,impact),.74,0,.68);
      line(at(0,-2.20,impact),at(0,2.20,impact),.82,1,.95);
      break;
    case 'triad':
      for(const [i,side] of [0,-1.51,1.51].entries())line(at(0,side),at(length,side),i===0?.76:.61,i,i===0?1:.56);
      break;
    case 'stitch':
      for(let i=0;i<4;i++)circle(at(length*(i+1)/4,i%2?.91:-.91),1.04,i,.56+i*.09);
      break;
    case 'orbit':
      for(const [i,[u,v]] of [[1.48,0],[0,1.48],[-1.48,0],[0,-1.48]].entries())
        circle(at(u,v,impact),1.14,i,.59+i*.11);
      break;
    case 'orbit-rays': {
      const corners=[[1.43,-1.43],[1.43,1.43],[-1.43,1.43],[-1.43,-1.43]];
      for(const [i,corner] of corners.entries()){
        const next=corners[(i+1)%corners.length];
        line(at(...corner,impact),at(...next,impact),.64,i,.57+i*.11);
      }
      break;
    }
    case 'gate':
      line(at(0,-2.31,impact),at(0,2.31,impact),.62,0,.71);
      line(at(-1.46,-1.82,impact),at(-1.46,1.82,impact),.89,2,1.11);
      break;
  }
  return marks;
}

export function relicVariantFootprint(game,aim,profile){
  return {areas:castMarks(game,game.hero,aim,profile).map(mark=>({...mark,delay:mark.delay+flightTime(profile)}))};
}


const linePatterns=new Set(['shears','fork','return','cross','triad','gate','orbit-rays']);
const flightTime=profile=>spellAssets.get(profile.asset).category==='projectile'?.13:0;

export function relicVariantAssets(weapon,poolOrSeed=null){
  const pool=Array.isArray(poolOrSeed)?poolOrSeed
    :Number.isFinite(poolOrSeed)?runRelicVariantPool(weapon.id,poolOrSeed)
    :relicVariantPool(weapon.id);
  const ids=new Set();
  for(const profile of pool){
    const original=spellAssets.get(profile.asset);
    ids.add(spellAsset(profile.asset,'area',weapon.element));
    if(linePatterns.has(profile.pattern))ids.add(spellAsset(profile.asset,'line',weapon.element));
    if(original.category==='projectile')ids.add(spellAsset(profile.asset,'projectile',weapon.element));
  }
  return [...ids];
}

export function variantHit(mark,unit){
  const x=unit.x-mark.x,z=unit.z-mark.z;
  const margin=unit.kind==='boss'?.28*(unit.bodyScale??1):.12;
  if(mark.kind==='line'){
    const dx=Math.cos(mark.angle),dz=Math.sin(mark.angle);
    return Math.abs(x*dx+z*dz)<=mark.radius/2+margin&&Math.abs(x*dz-z*dx)<=mark.width+margin;
  }
  const distance=Math.hypot(x,z);
  if(distance>mark.radius+margin)return false;
  if(mark.kind==='ring')return distance>=Math.max(0,mark.radius-mark.width-margin);
  if(mark.kind==='cone'&&distance>margin){
    return (x*Math.cos(mark.angle)+z*Math.sin(mark.angle))/distance>=Math.cos(mark.width)-margin/distance;
  }
  return true;
}

function paintMark(game,weapon,profile,mark,index){
  // Each timed hit can replace an older effect when the mobile budget is full.
  const options={asset:profile.asset,duration:.76,angle:mark.angle};
  const dx=Math.cos(mark.angle),dz=Math.sin(mark.angle);
  if(mark.kind==='line'){
    const x=dx*mark.radius/2,z=dz*mark.radius/2;
    game.view.relicLine(weapon,{x:mark.x-x,z:mark.z-z},{x:mark.x+x,z:mark.z+z},mark.width,options);
    const actual=spellAsset(profile.asset,'line',weapon.element);
    if(index===0&&actual!==profile.asset&&!flightTime(profile)){
      game.view.relicArea(weapon,mark,mark.width,options);
    }
    return;
  }
  if(mark.kind==='cone'){
    const x=mark.x+dx*mark.radius*.61,z=mark.z+dz*mark.radius*.61;
    const impact={x,z};
    game.bound(impact);
    game.view.relicArea(weapon,impact,mark.radius*Math.sin(mark.width),{
      ...options,target:{x:mark.x+dx*mark.radius,z:mark.z+dz*mark.radius},
    });
    return;
  }
  game.view.relicArea(weapon,mark,mark.radius,options);
}

export function castRelicVariant(game,aim,profile,targets,linked=false,onHit){
  const {hero,weapon}=game;
  const origin={x:hero.x,z:hero.z,y:.71};
  const marks=castMarks(game,origin,aim,profile);
  const flight=flightTime(profile);
  const power=hero.spellDamage*(linked?1.23:1);
  const source=linked?'link':'skill';
  const valid=()=>game.hero===hero&&game.weapon===weapon;
  const protective=profile.bonus==='ward';
  if(protective)hero.invulnerable=Math.max(hero.invulnerable??0,.55);
  if(profile.bonus==='haste'){
    const previous=hero.relicHaste;
    hero.relicHaste={until:Math.max(previous?.until??0,game.t+2.15),speed:Math.max(previous?.speed??0,1.30)};
  }
  let healed=0;
  for(const [index,mark] of marks.entries()){
    if(flight)game.schedule(mark.delay,()=>{
      if(!valid())return;
      const impact={x:mark.x,z:mark.z,y:.26};
      if(mark.kind==='line'||mark.kind==='cone'){
        const offset=mark.kind==='line'?mark.radius/2:mark.radius;
        impact.x+=Math.cos(mark.angle)*offset;
        impact.z+=Math.sin(mark.angle)*offset;
      }
      game.bound(impact);
      game.view.relicProjectile(weapon,origin,impact,flight,.52,{asset:profile.asset});
    });
    game.schedule(mark.delay+flight,()=>{
      if(!valid())return;
      paintMark(game,weapon,profile,mark,index);
      const final=index===marks.length-1;
      const knock=profile.bonus==='pull'?-.86:profile.bonus==='push'?1.28:.40;
      for(const unit of targets()){
        if(unit.hp<=0||!variantHit(mark,unit))continue;
        const landed=game.hit(unit,power*mark.scale,mark,knock,weapon.tone,final?'heavy':'light',undefined,source);
        if(!landed||!unit.spec)continue;
        onHit?.(unit,mark);
        if(profile.bonus==='chill')unit.chill=Math.max(unit.chill??0,1.40);
        if(profile.bonus==='expose')unit.exposed=Math.max(unit.exposed??0,1.55);
        if(profile.bonus==='stun'&&unit.kind!=='boss')unit.stun=Math.max(unit.stun??0,.45);
        if(profile.bonus==='drain'){
          const gain=Math.min(Math.max(0,hero.maxHp*.12-healed),power*mark.scale*.095,hero.maxHp-hero.hp);
          hero.hp+=gain;
          healed+=gain;
        }
      }
    });
  }
}
