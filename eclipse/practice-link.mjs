import {language} from './locale.mjs';
import {local} from './journey-copy.mjs';

export function practiceLink(draft){
  const url=new URL('../',import.meta.url);
  url.searchParams.set('lang',language);
  url.searchParams.set('practice',draft.boss.id);
  url.searchParams.set('relic',draft.weapon.id);
  if(draft.phase)url.searchParams.set('phase',String(draft.phase));
  return url.href;
}

export function practiceEntry(params,heads,weapons){
  const id=params.get('practice');
  const boss=id&&heads.find(item=>item.id===id);
  if(!boss)return null;
  const weapon=weapons.find(item=>item.id===params.get('relic'));
  const phase=Number(params.get('phase'));
  return {boss,weapon,phase:Number.isInteger(phase)?Math.max(0,Math.min(2,phase)):0};
}

export function practiceLinkPanel(draft){
  const block=document.createElement('div');
  block.className='practice-guide-share';
  const button=document.createElement('button');
  button.type='button';
  button.className='secondary';
  button.textContent=local('分享呢場練習','分享这场练习','Share this practice','この練習を共有');
  const copy=document.createElement('input');
  copy.type='url';
  copy.readOnly=true;
  copy.hidden=true;
  copy.setAttribute('aria-label',local('練習連結','练习链接','Practice link','練習リンク'));
  button.addEventListener('click',async()=>{
    copy.value=practiceLink(draft);
    copy.hidden=false;
    copy.select();
    try{await navigator.clipboard.writeText(copy.value);}catch{
      // Keep a selectable link available when clipboard access is restricted.
    }
  });
  block.append(button,copy);
  return block;
}
