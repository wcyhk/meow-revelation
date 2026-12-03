import assert from 'node:assert/strict';
import {Progression,dailyTrialGold,practiceGold,practiceReward} from '../eclipse/progression.mjs';
import {dailyTrial} from '../eclipse/daily-trial.mjs';

const profileKey='meow-revelation.eclipse.profile.v1';
const saved=new Map([[profileKey,JSON.stringify({
  gold:32,training:{vitality:1},records:{vigil:{reached:11,cleared:10}},
})]]);
Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem(key){return saved.get(key)??null;},
  setItem(key,value){saved.set(key,value);},
}});

const heads=[5,10,15,20,25,30,35,40].map(floor=>({floor}));
const dateAt=instant=>dailyTrial(heads,[{id:'practice'}],Date.parse(instant)).date;
const firstDate=dateAt('2026-12-01T15:59:59Z');
const nextDate=dateAt('2026-12-01T16:00:00Z');
assert.equal(firstDate,'2026-12-01');
assert.equal(nextDate,'2026-12-02');

const progress=new Progression();
assert.equal(progress.rewardPractice(),practiceGold);
assert.equal(progress.rewardPractice(firstDate),dailyTrialGold);
assert.equal(progress.rewardPractice(firstDate),practiceGold);

const reloaded=new Progression();
assert.equal(practiceReward(reloaded.data,firstDate),practiceGold);
assert.equal(practiceReward(reloaded.data,nextDate),dailyTrialGold);
assert.equal(reloaded.rewardPractice(nextDate),dailyTrialGold);
assert.equal(progress.rewardPractice(nextDate),practiceGold);
assert.equal(progress.rewardPractice(firstDate),practiceGold);
assert.equal(progress.data.gold,32+practiceGold*4+dailyTrialGold*2);
assert.deepEqual(progress.data.records.vigil,{reached:11,cleared:10,fastest:null});
assert.equal(progress.data.training.vitality,1);
assert.equal(progress.train('edge'),true);
assert.equal(new Progression().data.training.edge,1);

const interruptedKey='write-interrupted';
saved.set(interruptedKey,JSON.stringify({gold:100}));
let blocked=true;
const limited={
  getItem:key=>saved.get(key)??null,
  setItem(key,value){if(blocked)throw new Error('Storage quota exceeded');saved.set(key,value);},
};
const interrupted=new Progression(limited,interruptedKey);
interrupted.rewardPractice();
interrupted.rewardPractice();
interrupted.refresh();
assert.equal(interrupted.data.gold,110,'Rewards accumulate throughout a storage interruption');
assert.equal(interrupted.storagePending,true);
blocked=false;
interrupted.refresh();
assert.equal(interrupted.storagePending,false);
assert.equal(new Progression(limited,interruptedKey).data.gold,110,'Refreshing retries the accumulated save');

blocked=true;
interrupted.rewardPractice();
saved.set(interruptedKey,JSON.stringify({gold:200}));
blocked=false;
interrupted.refresh();
assert.equal(interrupted.storagePending,true);
assert.equal(interrupted.data.gold,115);
assert.equal(new Progression(limited,interruptedKey).data.gold,200,'A pending save must not erase another tab’s progress');

console.log('Practice rewards persist and are spendable. The daily first-clear bonus rolls over at midnight in Hong Kong and cannot be claimed twice.');
