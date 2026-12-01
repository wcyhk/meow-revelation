import {language} from './locale.mjs';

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
