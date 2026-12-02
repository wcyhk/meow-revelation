import {blessingRankCap,blessings} from './blessings.mjs?v=boss-borrow-1';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const storageKey='meow.practice-loadouts.v1';
export const loadoutLimit=8;
const cleanName=value=>typeof value==='string'
  ?[...value.replace(/[\u0000-\u001f\u007f-\u009f]/g,'').trim()].slice(0,32).join('')
  :'';

function allowedBlessings(weapon){
  return new Map((weapon.blessing?[...blessings,weapon.blessing]:blessings).map(boon=>[boon.id,boon]));
}

export function sharePractice(draft){
  const data={weapon:draft.weapon.id,boss:draft.boss.id,phase:draft.phase,ranks:[...draft.ranks]};
  const bytes=new TextEncoder().encode(JSON.stringify(data));
  return 'MEOWP1-'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/u,'');
}

export function readSharedPractice(input,weapons,bosses,describe){
  const code=String(input??'').trim();
  if(code.length>12000||!/^MEOWP1-[\w-]+$/u.test(code))return null;
  try{
    const raw=atob(code.slice(7).replaceAll('-','+').replaceAll('_','/'));
    const data=JSON.parse(new TextDecoder().decode(Uint8Array.from(raw,char=>char.charCodeAt(0))));
    return resolvePracticeLoadout({...data,name:'MEOWP1'},weapons,bosses,describe);
  }catch{return null;}
}

export function resolvePracticeLoadout(saved,weapons,bosses,describe){
  if(!saved||!cleanName(saved.name))return null;
  const name=cleanName(saved.name);
  const weapon=weapons.find(item=>item.id===saved.weapon);
  const boss=bosses.find(item=>item.id===saved.boss);
  if(!weapon||!boss)return null;
  const allowed=allowedBlessings(weapon);
  const ranks=new Map();
  for(const pair of Array.isArray(saved.ranks)?saved.ranks:[]){
    if(!Array.isArray(pair)||pair.length!==2)continue;
    const [id,rank]=pair;
    if(!allowed.has(id)||!Number.isInteger(rank)||rank<=0)continue;
    ranks.set(id,Math.min(rank,blessingRankCap(allowed.get(id))));
  }
  const phase=Number.isInteger(saved.phase)?Math.max(0,Math.min(saved.phase,describe(boss).spec.phases.length)):0;
  return {name,weapon,boss,ranks,phase,seed:null,medalGoal:''};
}

export class PracticeLoadouts {
  constructor(storage){
    this.storage=storage;
    this.saved=[];
    this.refresh();
  }

  refresh(){
    if(this.sessionOnly)return;
    try{
      const raw=JSON.parse(this.storage.getItem(storageKey)??'null');
      if(Array.isArray(raw))this.saved=raw.filter(entry=>entry&&cleanName(entry.name))
        .slice(0,loadoutLimit).map(entry=>({...entry,name:cleanName(entry.name)}));
    }catch { /* Retain in-memory presets when storage is unavailable. */ }
  }

  write(list){
    this.saved=list;
    try{this.storage.setItem(storageKey,JSON.stringify(this.saved));}
    catch {this.sessionOnly=true;}
  }

  save(name,draft){
    this.refresh();
    const safe=cleanName(name);
    if(!safe||this.saved.length>=loadoutLimit||this.saved.some(entry=>entry.name.toLowerCase()===safe.toLowerCase()))return false;
    const allowed=allowedBlessings(draft.weapon);
    const item={name:safe,weapon:draft.weapon.id,boss:draft.boss.id,phase:draft.phase,
      ranks:[...draft.ranks].filter(([id])=>allowed.has(id))};
    this.write([...this.saved,item]);
    return true;
  }

  remove(name){
    this.refresh();
    this.write(this.saved.filter(entry=>entry.name!==name));
  }

  panel(draft,{weapons,bosses,describe,load}){
    this.refresh();
    const node=(tag,copy)=>{
      const item=document.createElement(tag);if(copy)item.textContent=copy;return item;
    };
    const panel=node('details');panel.className='practice-loadout-saves';
    const summary=node('summary',local('自訂練習配搭','自定义练习搭配','Saved practice loadouts','保存した練習セット'));
    const form=node('form');form.className='loadout-save-form';
    const label=node('label',local('配搭名稱','搭配名称','Loadout name','セット名'));
    const name=node('input');name.type='text';name.maxLength=32;name.required=true;name.autocomplete='off';
    label.append(name);
    const save=node('button',local('儲存目前配搭','保存当前搭配','Save current loadout','現在のセットを保存'));
    save.type='submit';save.className='secondary';
    const feedback=node('p');feedback.className='loadout-save-feedback';feedback.setAttribute('role','status');
    const list=node('ul');list.className='loadout-save-list';
    const paint=()=>{
      list.replaceChildren();
      const presets=this.saved.map(item=>resolvePracticeLoadout(item,weapons,bosses,describe)).filter(Boolean);
      if(!presets.length)list.append(node('li',local('未有已存配搭。','暂无已保存的搭配。','No saved loadouts yet.','保存したセットはありません。')));
      for(const preset of presets){
        const card=node('li');
        const text=node('div');
        const phase=local('階段','阶段','Phase','形態');
        text.append(node('strong',preset.name),node('small',`${t(preset.weapon.name)} · ${t(preset.boss.name)} · ${phase} ${preset.phase+1}`));
        const open=node('button',local('套用','载入','Load','読み込む'));
        open.type='button';open.className='secondary';open.dataset.loadPractice=preset.name;
        open.addEventListener('click',()=>{
          load(preset);
          feedback.textContent=local('已套用配搭。','已载入搭配。','Loadout applied.','セットを読み込みました。');
        });
        const remove=node('button',local('移除','移除','Remove','削除'));
        remove.type='button';remove.className='secondary';remove.setAttribute('aria-label',`${remove.textContent} ${preset.name}`);
        remove.addEventListener('click',()=>{
          this.remove(preset.name);paint();name.focus({preventScroll:true});
          feedback.textContent=local('已移除配搭。','已移除搭配。','Loadout removed.','セットを削除しました。');
        });
        card.append(text,open,remove);list.append(card);
      }
    };
    form.addEventListener('submit',event=>{
      event.preventDefault();
      const ok=this.save(name.value,draft);
      feedback.textContent=ok?local('已儲存配搭。','已保存搭配。','Loadout saved.','セットを保存しました。'):
        local('名稱須獨一無二，最多可儲存 8 個配搭。','名称必须不同，最多可保存 8 个搭配。',
          'Give each loadout a unique name. You can save up to 8.','セット名は重複できません。最大8件まで保存できます。');
      if(ok){name.value='';paint();}
    });
    form.append(label,save);
    const shares=node('section');shares.className='loadout-share';
    const shareLabel=node('label',local('練習配搭分享碼','练习搭配分享码','Practice loadout code','練習セットコード'));
    const code=node('input');code.maxLength=12000;code.autocomplete='off';code.spellcheck=false;
    shareLabel.append(code);
    const make=node('button',local('產生同複製','生成并复制','Create and copy','発行してコピー'));
    make.className='secondary';
    make.addEventListener('click',async()=>{
      code.value=sharePractice(draft);code.select();
      try{await navigator.clipboard.writeText(code.value);}
      catch{/* The visible field can still be copied. */}
    });
    const apply=node('button',local('套用分享碼','应用分享码','Use share code','コードを適用'));
    apply.className='secondary';
    apply.addEventListener('click',()=>{
      const preset=readSharedPractice(code.value,weapons,bosses,describe);
      if(preset)load(preset);
      feedback.textContent=preset?local('已套用分享配搭。','已应用分享搭配。','Shared loadout applied.','共有セットを適用しました。'):
        local('分享碼無效。','分享码无效。','Invalid share code.','無効なコードです。');
    });
    shares.append(shareLabel,make,apply);
    panel.append(summary,form,shares,feedback,list);
    paint();
    return panel;
  }
}
