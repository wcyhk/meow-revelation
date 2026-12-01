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

console.log('Practice rewards persist and are spendable. The daily first-clear bonus rolls over at midnight in Hong Kong and cannot be claimed twice.');
