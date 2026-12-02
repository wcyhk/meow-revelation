import {local} from './journey-copy.mjs';

export const practiceMedals=Object.freeze({counter:1,clean:2,time:4});
export const medalGold=12;

export function normalizeMedals(raw){
  return Object.fromEntries(Object.entries(raw??{}).filter(([id,bits])=>
    /^(?:floor-\d{1,3}|m\d{3}|[a-z][a-z0-9-]{1,40})$/.test(id)&&Number.isInteger(bits)&&bits>0&&bits<=7));
}

export function medalLimit(entry){
  return entry.floor===100?150:entry.floor>=75?115:entry.floor>=50?100:85;
}

export function completedMedals(run,milliseconds){
  if(!run.medals||run.phase||run.daily||milliseconds<=0)return 0;
  const {counter,hit,limit}=run.medals;
  return (counter?practiceMedals.counter:0)|(!hit?practiceMedals.clean:0)|
    (milliseconds<=limit*1000?practiceMedals.time:0);
}

export function medalCopy(limit){
  return {
    heading:local('頭目徽章','首领徽章','Boss medals','ボスメダル'),
    choose:local('專練目標','专项练习','Focus goal','練習目標'),
    free:local('自由練習','自由练习','Free practice','自由練習'),
    rule:local('由起手開始並擊敗頭目。每枚徽章首次達成獎勵 12 金幣。','从起手开始并击败首领。每枚徽章首次达成奖励 12 金币。',
      'Start from phase one and defeat the boss. Each first medal earns 12 coins.','第一形態からボスを倒すと対象になります。初獲得のメダルごとに12コイン。'),
    newMedals:local('新獲徽章','新获徽章','New medals','新獲得のメダル'),
    counter:local('成功用場地反制','成功利用场地反制','Land an arena counter','地形を利用した反撃に成功'),
    clean:local('無傷擊倒','无伤击倒','Win without taking damage','ノーダメージで撃破'),
    time:local(`${limit} 秒內擊倒`,`${limit} 秒内击倒`,`Win within ${limit}s`,`${limit}秒以内に撃破`),
  };
}

export function medalReport(bits,limit,gold){
  const copy=medalCopy(limit);
  const panel=document.createElement('p');
  panel.className='practice-medal-result floor-receipt';
  const earned=Object.keys(practiceMedals).filter(goal=>bits&practiceMedals[goal]).map(goal=>copy[goal]);
  panel.textContent=`${copy.newMedals} · ${earned.join(' · ')} · +${gold}`;
  return panel;
}
