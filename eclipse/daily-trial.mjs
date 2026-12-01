import {language,t as textForLocale} from './locale.mjs';

const dayMs=86400000;
const storageKey='meow.daily-boss.v1';
const floors=[5,10,15,20,25,30,35,40];
const copy={
  'zh-Hant':['每日頭目試煉','開始試煉','最佳','刷新紀錄','本日未通關','再試今日配搭'],
  'zh-Hans':['每日首领试炼','开始试炼','最佳','刷新纪录','今日尚未通关','再试今日搭配'],
  en:['Daily Boss Trial','Start trial','Best','New best','No clear today','Retry today’s build'],
  ja:['日替わりボス試練','試練を始める','ベスト','新記録','本日未クリア','同じ構成で再挑戦'],
};

export const dailyLabels=copy[language];

const shareCopy={
  'zh-Hant':{button:'複製試煉成績',copied:'已複製成績',manual:'請手動複製已選取嘅成績文字',boss:'頭目',relic:'神器',time:'通關時間'},
  'zh-Hans':{button:'复制试炼成绩',copied:'已复制成绩',manual:'请手动复制已选取的成绩文字',boss:'首领',relic:'神器',time:'通关时间'},
  en:{button:'Copy trial result',copied:'Result copied',manual:'Copy the selected result text',boss:'Boss',relic:'Relic',time:'Clear time'},
  ja:{button:'試練の結果をコピー',copied:'結果をコピーしました',manual:'選択された結果を手動でコピーしてください',boss:'ボス',relic:'神器',time:'クリアタイム'},
};

export function dailyTrial(heads,weapons,now=Date.now()){
  const day=Math.floor((now+8*3600000)/dayMs);
  const date=new Date(day*dayMs).toISOString().slice(0,10);
  const seed=Math.imul(day,0x9e3779b9)>>>0;
  const floor=floors[day%floors.length];
  const boss=heads.find(item=>item.floor===floor);
  const weapon=weapons[(day*29)%weapons.length];
  return {date,boss,weapon,seed};
}

function records(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)??'{}');
    return saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
  }catch{return {};}
}

export function dailyBest(date){
  const value=records()[date];
  return Number.isInteger(value)&&value>0?value:null;
}

export function recordDailyBest(date,ms){
  const scores=records();
  const best=dailyBest(date);
  if(!Number.isInteger(ms)||ms<=0||best!==null&&best<=ms)return {best,improved:false};
  scores[date]=ms;
  const latest=Object.fromEntries(Object.entries(scores).sort(([a],[b])=>b.localeCompare(a)).slice(0,30));
  try{localStorage.setItem(storageKey,JSON.stringify(latest));}catch{return {best:ms,improved:false};}
  return {best:ms,improved:true};
}

export function dailyTime(ms){
  const deciseconds=Math.floor(ms/100);
  return `${Math.floor(deciseconds/600)}:${String(Math.floor(deciseconds/10)%60).padStart(2,'0')}.${deciseconds%10}`;
}

export function dailyShareText({date,boss,weapon},milliseconds){
  const labels=shareCopy[language];
  const url=new URL('https://wcy.hk/meow-revelation/');
  url.searchParams.set('lang',language);
  url.searchParams.set('daily','1');
  return [
    `${textForLocale('貓貓啟示錄')} · ${dailyLabels[0]} · ${date}`,
    `${labels.boss} · ${textForLocale(boss.name)}`,
    `${labels.relic} · ${textForLocale(weapon.name)}`,
    `${labels.time} · ${dailyTime(milliseconds)}`,
    url.href,
  ].join('\n');
}

export function makeDailyShare(trial,milliseconds,report){
  const labels=shareCopy[language];
  const message=dailyShareText(trial,milliseconds);
  const button=document.createElement('button');
  button.type='button';
  button.className='secondary';
  button.textContent=labels.button;
  button.setAttribute('aria-live','polite');
  let fallback;
  button.addEventListener('click',async()=>{
    button.disabled=true;
    try{
      await navigator.clipboard.writeText(message);
      if(button.isConnected){
        button.textContent=labels.copied;
        fallback?.remove();
        fallback=null;
      }
    }catch{
      if(!button.isConnected)return;
      button.textContent=labels.manual;
      if(!fallback){
        fallback=document.createElement('textarea');
        fallback.readOnly=true;
        fallback.rows=5;
        fallback.value=message;
        fallback.style.width='100%';
        fallback.setAttribute('aria-label',labels.manual);
        report.append(fallback);
      }
      fallback.focus();
      fallback.select();
    }finally{button.disabled=false;}
  });
  return button;
}
