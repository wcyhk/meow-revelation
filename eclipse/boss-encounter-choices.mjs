import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const copyPattern={
  rain:'icicles',spikes:'roots',morph:'burst',buff:'rally',return:'coins',guard:'ring',ring:'ring',
  storm:'gravity',minion:'prison',beam:'lance',volley:'barrage',drain:'jaws',
  wall:'prison',blink:'pounce',wave:'sweep',chain:'cross',
};
const encounter=(game,unit)=>game.bossArena?.boss===unit&&!game.practiceRun&&!game.duelMonster;
const distance=(unit,point)=>Math.hypot(unit.x-point.x,unit.z-point.z);
const inks={ember:0xff875b,frost:0x86d5ee};

export function chooseEncounterPattern(game,unit,pattern,index,forced){
  if(!encounter(game,unit))return pattern;
  if(game.stage.floor===80&&unit.bossPhase>0&&unit.ritualElement){
    const ember=unit.ritualElement==='ember';
    if(forced&&['cinders','icicles','roots','lance','sweep','gravefan'].includes(pattern))return ember?'cinders':'icicles';
    if(!forced&&index%2===1)return ember?'gravefan':'roots';
  }
  if(forced)return pattern;
  if(unit.weaponAwayUntil>game.t)return index%2?'jaws':'pounce';
  if((game.stage.floor!==45&&game.stage.floor!==65)||index%4!==2||
    !(game.hero.spellCool>0)||game.hero.spellCool>game.hero.spellTime)return pattern;
  const copied=copyPattern[game.weapon.spell?.action];
  if(!copied)return pattern;
  game.announce(t(unit.spec.name),local('臨摹神器','临摹神器','Relic mirrored','神器の模倣'),
    t(game.weapon.skill),1.3);
  return copied;
}

export function separateFlame(game,unit){
  if(!encounter(game,unit)||game.stage.floor!==55||!unit.bossPhase||unit.flameBearing)return;
  const kind=game.stage.zone.foes.find(variant=>variant!=='boss');
  if(!kind)return;
  unit.flameBearing=game.spawn(kind,unit.x+2.7,unit.z+.55);
  unit.flameBearing.morale=Math.max(unit.flameBearing.morale,4);
  return unit.flameBearing;
}

export function disarmEncounter(game,unit){
  if(!encounter(game,unit)||game.stage.floor!==20||unit.weaponDislodge)return false;
  unit.weaponDislodge=true;
  unit.weaponAwayUntil=game.t+6.8;
  game.announce(t(unit.spec.name),local('兵器甩手','兵器脱手','Weapon dropped','武器を落とした'),
    local('提防徒手擒抱','提防徒手擒抱','Watch for grabs','つかみ攻撃に注意'),1.55);
  return true;
}

export function mirrorEncounter(game,unit,pattern,index,point){
  if(!encounter(game,unit)||game.stage.floor!==40||index%3!==1||!['lance','cross','barrage'].includes(pattern))return null;
  const mirror=game.roomReversal?.sites.find(site=>site.kind==='mirror');
  if(!mirror||distance(mirror,unit)<1.85||distance(mirror,point)<.75)return null;
  return {origin:{x:mirror.x,z:mirror.z},target:{x:point.x,z:point.z}};
}

const actions={
  climb:()=>local('攀上肩甲','攀上肩甲','Climb onto the shoulder','肩の装甲に上る'),
  lamp:()=>local('拆走供能燈 · 翻滾落地','拆走供能灯 · 翻滚落地','Remove the lantern · Dodge off','動力灯を外す・回避で降りる'),
  heal:()=>local('打斷回生祭器','打断回生祭器','Disable the healing vessel','回復の祭器を止める'),
  rage:()=>local('打斷狂怒祭器','打断狂怒祭器','Disable the rage vessel','狂気の祭器を止める'),
  ember:()=>local('熄滅火印 · 保留冰印','熄灭火印 · 保留冰印','Extinguish flame · Keep frost','火の印を消す・氷を残す'),
  frost:()=>local('打碎冰印 · 保留火印','打碎冰印 · 保留火印','Break frost · Keep flame','氷の印を砕く・火を残す'),
};

export function prepareEncounterSeals(game,unit){
  if(!encounter(game,unit)||game.stage.floor!==80)return;
  const sites=[];
  for(const id of ['ember','frost']){
    const side=id==='ember'?-1:1;
    const candidates=[{x:side*3.8,z:.55},{x:side*5.15,z:2.3},{x:side*2.8,z:3.8}];
    const point=candidates.find(candidate=>!game.isBlocked(candidate,.57));
    if(point)sites.push({...point,id});
  }
  if(sites.length!==2)return;
  unit.ritualSeals=sites;
  for(const site of sites)game.view.warning('aura',site.x,site.z,.95,90,0,0,inks[site.id],
    ()=>unit.hp>0&&!unit.ritualElement&&!unit.phaseChange&&unit.bossPhase===0);
}

export function resolveEncounterElement(game,unit){
  if(!encounter(game,unit)||game.stage.floor!==80||!unit.bossPhase||!unit.ritualSeals)return;
  unit.ritualElement??=game.routeBranches?.[70]==='rift'?'ember':'frost';
  unit.spec={...unit.spec,tint:inks[unit.ritualElement],effect:unit.ritualElement==='ember'?'fire':'ice'};
}

export function movingPlate(game,unit){
  if(!unit?.spec||unit.spec.sourceFloor!==60)return null;
  return (game.t+unit.phase)*1.34;
}

export function plateDamage(unit,origin,source){
  if(!Number.isFinite(unit.plateBearing)||!['basic','skill','link'].includes(source))return 1;
  const dx=origin.x-unit.x,dz=origin.z-unit.z;
  if(Math.hypot(dx,dz)<.10)return 1;
  const change=Math.atan2(dz,dx)-unit.plateBearing;
  return Math.cos(change)>.80?1.19:.81;
}

export function encounterPrompt(game){
  const unit=game.bossArena?.boss,h=game.hero;
  if(!unit||!encounter(game,unit))return null;
  if(h.perched?.unit===unit&&!unit.shoulderLampTaken)return ['lamp',actions.lamp()];
  if(game.stage.floor===35&&!unit.shoulderLampTaken&&!unit.phaseChange&&!game.bossArena.locked&&unit.exposed>.70&&distance(h,unit)<1.9)
    return ['climb',actions.climb()];
  const rite=unit.deathRite;
  if(rite&&!rite.choice){
    const near=rite.sites.find(point=>distance(h,point)<1.42);
    if(near)return [near.id,actions[near.id]()];
  }
  if(unit.ritualSeals&&!unit.ritualElement&&!unit.phaseChange&&unit.bossPhase===0){
    const near=unit.ritualSeals.find(point=>distance(h,point)<1.34);
    if(near)return [near.id,actions[near.id]()];
  }
  return null;
}

export function useEncounterPrompt(game){
  const action=encounterPrompt(game)?.[0],h=game.hero,unit=game.bossArena?.boss;
  if(!action)return false;
  if(action==='climb'){
    h.perched={unit,expires:game.t+1.50};
    game.interruptLink();
    h.slash=null;h.rolling=0;h.vx=h.vz=0;
  }else if(action==='lamp'){
    unit.shoulderLampTaken=true;
    unit.exposed=Math.max(unit.exposed,4.25);
    unit.powerDrainedUntil=game.t+5.5;
    game.audio.play('blessing');
  }else if(action==='ember'||action==='frost'){
    unit.ritualElement=action==='ember'?'frost':'ember';
    game.audio.impact('break','stone');
  }else{
    unit.deathRite.choice=action;
    game.audio.impact('break','stone');
  }
  return true;
}

export function stepEncounterClimb(game,input){
  const h=game.hero,perch=h.perched;
  if(!perch)return false;
  const {unit,expires}=perch;
  if(unit.hp<=0||game.t>=expires||game.buffered.dodge>0||unit.phaseChange){
    h.perched=null;h.terrainLift=0;
    return false;
  }
  const side=Math.sign(h.x-unit.x)||1;
  h.x=unit.x+side*.66;h.z=unit.z+.30;
  h.terrainLift=unit.spec.height*.57;
  if(input.interact)useEncounterPrompt(game);
  const action=encounterPrompt(game);
  game.ui.inspect.hidden=!action;
  if(action)game.ui.inspect.querySelector('span').textContent=action[1];
  return true;
}

export function interceptBossFall(game,unit){
  if(!encounter(game,unit)||game.stage.floor!==65||unit.usedDeathRite||unit.hunt||unit.summoner)return false;
  unit.usedDeathRite=true;
  const sites=[];
  for(const [index,id] of ['heal','rage'].entries()){
    const side=index===0?-1:1;
    const options=[{x:unit.x+side*2.2,z:unit.z+.8},{x:unit.x+side*1.1,z:unit.z+1.55}];
    const point=options.find(candidate=>!game.isBlocked(candidate,.44));
    if(point)sites.push({...point,id});
  }
  if(sites.length!==2)return false;
  const time=3.85,rite=unit.deathRite={until:game.t+time,sites,choice:null};
  if(unit.attack)unit.attack.interrupted=true;
  unit.attack=null;
  unit.hp=1;unit.phaseGuard=time+.10;unit.kx=unit.kz=0;
  for(const point of sites)game.view.warning('aura',point.x,point.z,1.1,time,0,0,
    point.id==='heal'?0x87dbc9:0xff9c64,()=>unit.deathRite===rite&&rite.choice!==point.id);
  game.announce(t(unit.spec.name),local('正在聚魂','正在聚魂','Binding the soul','魂を結び直している'),
    local('走近其中一件祭器，揀要打斷嗰件。','走近其中一件祭器，选要打断的那件。',
      'Approach one of the two vessels and disable it.','二つの祭器のうち一つに近づいて止めよう。'),time);
  return true;
}

export function stepDeathRite(game,unit){
  const rite=unit.deathRite;
  if(!rite)return false;
  if(game.t<rite.until)return true;
  const wound=rite.choice==='heal'?.13:.26;
  unit.hp=Math.max(1,unit.spec.hp*wound);
  unit.deathRite=null;unit.phaseGuard=0;
  unit.recover=.65;
  if(rite.choice!=='rage')unit.rageRestored=true;
  return false;
}
