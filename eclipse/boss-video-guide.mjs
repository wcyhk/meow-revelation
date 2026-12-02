import {bossGuideLinks} from './boss-guide-links.mjs';
import {language,t} from './locale.mjs';
import {local} from './journey-copy.mjs';

const locales=['zh-Hant','zh-Hans','en','ja'];
const label=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
const youtube=(url,title)=>{
  const anchor=label('a',title);
  anchor.href=url;anchor.target='_blank';anchor.rel='noopener noreferrer';
  return anchor;
};

export function videoGuide(floor,names,now=Date.now()){
  const entry=bossGuideLinks?.[floor];
  if(!entry||!Number.isFinite(now)||now<Date.parse(entry.since))return null;
  const id=entry.videos[locales.indexOf(language)]??entry.videos[0];
  if(!/^[a-zA-Z0-9_-]{11}$/.test(id))return null;
  const chapterTitles={
    pillar:local('撞柱反制','撞柱反制','Pillar counter','柱での迎撃'),
    mirror:local('銅鏡反制','铜镜反制','Mirror counter','鏡での迎撃'),
    phase:local('頭目變身','首领变身','Phase shift','形態変化'),
    seal:local('拆除機關','拆除机关','Disable the mechanism','仕掛けを解除'),
  };
  const panel=label('details','');
  panel.className='campaign-notes boss-video-guide';
  panel.append(label('summary',local('實戰指南 · 快睇／拆招','实战指南 · 快看／拆招','Fight guide · Watch or break down moves','実戦ガイド・短編と技の解説')));
  panel.append(youtube('https://www.youtube.com/shorts/'+id,local('睇完整短片','看完整短片','Watch the full Short','ショートを通して見る')));
  const moves=label('ul','');
  for(const [pattern,time] of entry.spans){
    const title=names[pattern]??chapterTitles[pattern.replace(/\d+$/,'')];
    if(!title)continue;
    const stamp=Math.floor(time/60)+':'+String(time%60).padStart(2,'0');
    const row=label('li','');
    row.append(youtube('https://www.youtube.com/watch?v='+id+'&t='+time+'s',stamp+' · '+t(title)));
    moves.append(row);
  }
  if(moves.childElementCount)panel.append(moves);
  return panel;
}
