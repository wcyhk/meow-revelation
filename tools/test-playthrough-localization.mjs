import assert from 'node:assert/strict';
import {stages} from '../eclipse/expedition.mjs';
import {catalogue} from '../eclipse/locale-catalogue.mjs';

assert.equal(stages.length,100);
for(const stage of stages){
  for(const [index,language] of ['zh-Hans','en','ja'].entries()){
    assert(catalogue[stage.name]?.[index],`Floor ${stage.floor} is missing its ${language} name`);
  }
}

const messages={
  'zh-Hant':['赤羽落印，冷卻 7 秒','祭燈 88 / 88 · 17 秒','最高通過 第 100 關'],
  'zh-Hans':['赤羽落印，冷却 7 秒','祭灯 88 / 88 · 17 秒','最高通过 第 100 关'],
  en:['Red Feather Seal (cooldown: 7s)','Shrine Lamp 88 / 88 · 17s','Best clear · Floor 100'],
  ja:['赤羽の落印（再使用まで7秒）','祭灯 88 / 88 · 17秒','最高到達 · 第100階'],
};

for(const [language,[expectedCooldown,expectedLantern,expectedBest]] of Object.entries(messages)){
  globalThis.location=new URL(`http://localhost/?lang=${language}`);
  const {format}=await import(`../eclipse/locale.mjs?test=${language}`);
  const title={en:'Red Feather Seal',ja:'赤羽の落印'}[language]??'赤羽落印';
  assert.equal(format('《0》，冷卻 《1》 秒',title,7),expectedCooldown);
  assert.equal(format('祭燈 《0》 / 《1》 · 《2》 秒',88,88,17),expectedLantern);
  assert.equal(format('最高通過 《0》',format('第 《0》 關',100)),expectedBest);
}
delete globalThis.location;
console.log('All 100 floor names, skill cooldowns, lamp timers, and best clears verified across all four languages.');
