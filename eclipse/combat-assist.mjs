import {basicReach,skillFootprint} from './combat.mjs?v=journey-handoff-1';
import {lampRadius} from './field-lantern.mjs';
import {local} from './journey-copy.mjs';
import {variantHit} from './relic-variants.mjs';
import {clearSummonShot,summonEnemy} from './summon-combat.mjs';
import {comboMove} from './weapon-combos.mjs?v=weapon-audit-1';

const storageKey='meow.combat-assist.v1';
const manuallyAimedSkills=new Set(['rift','possession']);

function manualInput(input,controls) {
  return !!(input.strike||input.strikeHeld||input.strikeCancelled||input.attackPresses||input.aim||
    input.spell||input.spellAim||input.dodge||input.interact||controls?.spellGesture||
    controls?.touch?.gesture||Math.hypot(input.x??0,input.z??0)>.065);
}

function inFootprint(footprint,unit) {
  const {area,areas,lane}=footprint??{};
  const margin=unit.kind==='boss'?.32*(unit.bodyScale??1):.12;
  if(area&&Math.hypot(unit.x-area.x,unit.z-area.z)<=area.radius+margin)return true;
  if(areas?.some(mark=>variantHit(mark,unit)))return true;
  if(!lane)return false;
  const x=unit.x-lane.x,z=unit.z-lane.z;
  return Math.abs(x*lane.dx+z*lane.dz)<=lane.length/2+margin&&
    Math.abs(-x*lane.dz+z*lane.dx)<=lane.width+margin;
}

function skillAllowed(game,linked) {
  const {weapon,expeditionKit,pursuitLamp,t}=game;
  return !manuallyAimedSkills.has(weapon.awakening?.kind)&&!pursuitLamp?.echoes?.has(weapon.id)&&
    expeditionKit?.modified?.(weapon)!=='mark'&&!expeditionKit?.canDetonate?.(t)&&
    (!linked||!expeditionKit?.partner?.(weapon));
}

export class CombatAssist {
  constructor(game,storage) {
    this.game=game;
    this.enabled=true;
    try{
      this.storage=storage??globalThis.localStorage;
      this.enabled=this.storage?.getItem(storageKey)!=='off';
    }catch{}
    const params=new URLSearchParams(globalThis.location?.search??'');
    this.capture=params.get('manual')==='1'||params.get('capture')==='1';
  }

  setEnabled(enabled) {
    this.enabled=enabled;
    try{this.storage?.setItem(storageKey,enabled?'on':'off');}catch{}
  }

  panel() {
    const row=document.createElement('label');
    row.className='reduced-effects';
    const box=document.createElement('input');
    box.type='checkbox';
    box.dataset.combatAssist='';
    box.checked=this.enabled;
    box.addEventListener('change',()=>this.setEnabled(box.checked));
    row.append(box,local('自動攻擊及施技','自动攻击和施放技能','Auto attack and cast','自動攻撃・スキル発動'));
    return row;
  }

  apply(input,{form}={}) {
    const {game}=this;
    const {hero,weapon,practiceRun,buffered}=game;
    if(!this.enabled||this.capture||game.manualCombat||game.testRun||game.state!=='play'||!hero||!weapon||
      practiceRun?.coach||practiceRun?.rehearsal||game.discovery||game.combatCloseup||game.mission?.carrying||
      form||hero.hp<=0||hero.rolling>0||hero.slash||hero.braceDown?.time>0||game.hitstop>0||
      manualInput(input,game.input)||buffered?.strike>0||buffered?.spell>0||buffered?.dodge>0)return input;

    const sight=hero.lanternOut>0?0:lampRadius(game.stage,hero);
    if(sight<=0)return input;
    const locked=game.bossTargeting?.unit();
    const targets=locked?[locked]:game.enemies;
    const visible=unit=>summonEnemy(game,unit)&&!unit.dismissed&&(!locked||unit===locked)&&
      Math.hypot(unit.x-hero.x,unit.z-hero.z)<=sight;
    const link=game.readyLink();
    if(link?.contacts?.some(({unit})=>visible(unit))){
      return skillAllowed(game,true)?{...input,spell:true}:input;
    }
    // Projectile finishers may land after their attack animation stops. Leave their
    // hit window open so a standalone cast cannot consume the follow-up early.
    if(hero.link?.pending&&!hero.link.contacts.length)return input;

    const step=hero.comboLeft>0?hero.combo%3+1:1;
    const move=comboMove(weapon,step);
    const reach=basicReach(game)*move.reach;
    let target=null;
    let nearest=Infinity,hasVisibleTarget=false;
    for(const unit of targets){
      if(!visible(unit))continue;
      hasVisibleTarget=true;
      const distance=Math.hypot(unit.x-hero.x,unit.z-hero.z);
      if(distance>=nearest||distance>reach+(unit.kind==='boss'?.60*(unit.bodyScale??1):.15))continue;
      if(game.isBlocked&&!clearSummonShot(game,hero,unit))continue;
      target=unit;
      nearest=distance;
    }
    if(target){
      if(hero.atk>0)return input;
      return {...input,strike:true,aim:game.view.project(target.x,.8,target.z)};
    }
    if(!hasVisibleTarget||link||hero.spellCool>0||!skillAllowed(game,false))return input;

    const aim=game.skillAim(null,visible);
    const footprint=game.expeditionKit?.footprint?.(hero,weapon,aim)??skillFootprint(game,aim);
    return targets.some(unit=>visible(unit)&&inFootprint(footprint,unit))
      ?{...input,spell:true,spellAim:{drag:null,resolved:aim}}:input;
  }
}
