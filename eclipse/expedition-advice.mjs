import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {schools} from './blessings.mjs?v=forest-foundry-1';
import {relicTechnique} from './relic-tactics.mjs';

export const skipSchool=(source)=>new Set(Array.isArray(source)?source.filter(school=>Object.hasOwn(schools,school)):[]);

export function expeditionAdvice(game){
  const section=document.createElement('section');
  section.className='expedition-combat-advice';
  const heading=document.createElement('h3');
  heading.textContent=local('本局打法','本局打法','Your current build','今回の立ち回り');
  const advice=document.createElement('p');
  const active=game.fusion;
  advice.textContent=active?local(
    '用「'+t(game.weapon.name)+'」第三擊命中後，按技能接「'+t(active.name)+'」。',
    '用「'+t(game.weapon.name)+'」第三击命中后，按技能接「'+t(active.name)+'」。',
    'Land the third hit with '+t(game.weapon.name)+' and cast to follow with '+t(active.name)+'.',
    t(game.weapon.name)+'の通常攻撃3撃目を当ててから、'+t(active.name)+'につなげよう。',
  ):relicTechnique(game.weapon);
  section.append(heading,advice);
  return section;
}

export function passiveControls(game){
  const wrapper=document.createElement('fieldset');
  wrapper.className='expedition-passive-controls';
  const title=document.createElement('legend');
  title.textContent=local('本局自動技能','本局自动技能','Automatic skills this run','今回の自動スキル');
  wrapper.append(title);
  for(const [id,school] of Object.entries(schools)){
    const row=document.createElement('label');
    const toggle=document.createElement('input');
    toggle.type='checkbox';toggle.checked=game.learned.has(id)&&!game.disabledSchools.has(id);toggle.disabled=!game.learned.has(id);
    toggle.addEventListener('change',()=>{
      if(toggle.checked)game.disabledSchools.delete(id);
      else game.disabledSchools.add(id);
    });
    row.append(toggle,t(school.skill));wrapper.append(row);
  }
  return wrapper;
}
