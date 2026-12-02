import {fusionChoices} from './link-fusions.mjs?v=nightfall-1';
import {fusionBlessingMinimum,linkLoadout,linkResonances} from './link-blessings.mjs?v=journey-expansion-1';
import {ultimateProgress,ultimateRank} from './ultimate-recipes.mjs?v=nightfall-1';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const keyPrefix='meow-revelation.fusion-tracker.v1.';
const full=Object.freeze(Object.fromEntries(Object.keys(linkResonances).map(school=>[school,ultimateRank])));

export function trackedGoals(weapon,relics,remembered){
  const known=ultimateProgress(weapon,linkLoadout(relics.filter(relic=>!relic.weaponId)))?.known;
  return fusionChoices(weapon,full).filter(goal=>!goal.ultimate||known||goal.id===remembered);
}

export function trackedProgress(goal,relics){
  const needed=fusionBlessingMinimum(goal.ultimate?ultimateRank:1);
  const lanes=goal.schools.map(school=>({school,needed,have:Math.min(needed,
    relics.filter(relic=>!relic.weaponId&&relic.school===school).length)}));
  return {lanes,finished:lanes.filter(lane=>lane.have===lane.needed).length,
    missing:lanes.reduce((total,lane)=>total+lane.needed-lane.have,0)};
}

export function trackedBlessingResult(goal,relics,relic,slot=null){
  const before=trackedProgress(goal,relics);
  if(!before.missing)return null;
  const next=[...relics];
  if(slot===null)next.push(relic);
  else next[slot]=relic;
  const after=trackedProgress(goal,next);
  if(after.missing>=before.missing)return null;
  return {unlock:after.missing===0,lane:after.lanes.find((lane,index)=>lane.have>before.lanes[index].have),
    finished:after.finished,required:after.lanes.length};
}

function elm(tag,kind,copy){
  const node=document.createElement(tag);
  if(kind)node.className=kind;
  if(copy)node.textContent=copy;
  return node;
}

export class FusionTracker {
  constructor(storage){
    this.memory=new Map();
    try{this.storage=storage??globalThis.localStorage;}
    catch{this.storage=null;}
  }

  get(weapon){
    if(this.memory.has(weapon.id))return this.memory.get(weapon.id);
    let stored=null;
    try{stored=this.storage?.getItem(keyPrefix+weapon.id)??null;}
    catch{ /* Tracking is still available for this session. */ }
    this.memory.set(weapon.id,stored);
    return stored;
  }

  set(weapon,id){
    this.memory.set(weapon.id,id);
    try{
      if(id)this.storage?.setItem(keyPrefix+weapon.id,id);
      else this.storage?.removeItem(keyPrefix+weapon.id);
    }catch{ /* Resume with the selected goal for this session. */ }
  }

  panel(weapon,relics,cards=[]){
    const panel=elm('section','fusion-tracker');
    const label=elm('label','','');
    const title=elm('span','',local('追蹤合招','跟踪合招','Track a combo','連携技を追跡'));
    const picker=elm('select','fusion-tracker-picker');
    const off=elm('option','',local('暫停追蹤','暂停跟踪','Tracking off','追跡しない'));
    off.value='';
    picker.append(off);
    const remembered=this.get(weapon);
    const goals=trackedGoals(weapon,relics,remembered);
    for(const goal of goals){
      const option=elm('option','',goal.mark+' '+t(goal.name));
      option.value=goal.id;
      picker.append(option);
    }
    picker.value=goals.some(goal=>goal.id===remembered)?remembered:'';
    label.append(title,picker);
    const progress=elm('div','fusion-tracker-progress');
    progress.setAttribute('aria-live','polite');
    for(const card of cards){
      card.tag=elm('small','fusion-tracker-card-note');
      card.tag.hidden=true;
      card.button.append(card.tag);
    }
    const draw=()=>{
      const goal=goals.find(item=>item.id===picker.value);
      progress.hidden=!goal;
      progress.replaceChildren();
      if(goal){
        const current=trackedProgress(goal,relics);
        const requirements=current.lanes.map(({school,have,needed})=>
          elm('span','fusion-tracker-school',`${t(linkResonances[school].name)} ${have}/${needed}`));
        const completion=!current.missing?local('已解鎖','已解锁','Unlocked','解放済み'):
          `${current.finished}/${current.lanes.length} ${local('個流派就緒','个流派就绪','schools ready','系統が準備完了')}`;
        const heading=elm('b','',completion);
        const line=elm('div','fusion-tracker-requirements');
        line.append(...requirements);
        progress.append(heading,line);
      }
      for(const {button,relic,slot,tag} of cards){
        const outcome=goal&&trackedBlessingResult(goal,relics,relic,slot);
        tag.hidden=!outcome;
        if(!outcome){delete button.dataset.fusionTrack;continue;}
        button.dataset.fusionTrack=outcome.unlock?'unlock':'progress';
        let delta=local('即時解鎖','立即解锁','Unlocks now','すぐに解放');
        if(!outcome.unlock){
          const {lane,finished,required}=outcome;
          delta=`${t(linkResonances[lane.school].name)} ${lane.have}/${lane.needed} · ${finished}/${required} ${local('個流派就緒','个流派就绪','schools ready','系統が準備完了')}`;
        }
        tag.textContent=t(goal.name)+' · '+delta;
      }
    };
    picker.addEventListener('change',()=>{this.set(weapon,picker.value||null);draw();});
    panel.append(label,progress);
    draw();
    return panel;
  }
}
