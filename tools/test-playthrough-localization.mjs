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

const uiLabels={
  '預覽神器':['预览神器','Preview Relic','神器をプレビュー'],
  '預覽頭目':['预览头目','Preview Boss','ボスをプレビュー'],
  '頭目攻擊預覽':['头目攻击预览','Boss attack preview','ボスの攻撃プレビュー'],
  '頭目動作預覽':['头目动作预览','Boss movement preview','ボスの動作プレビュー'],
  '頭目動畫預覽':['头目动画预览','Boss animation preview','ボスのアニメーションプレビュー'],
  '保留目前神器':['保留当前神器','Keep current relic','現在の神器を使い続ける'],
  '青喪骨皇':['青丧骨皇','Verdant Bone Sovereign','蒼葬の骨皇'],
};

for(const [language,[expectedCooldown,expectedLantern,expectedBest]] of Object.entries(messages)){
  globalThis.location=new URL(`http://localhost/?lang=${language}`);
  const {format,t}=await import(`../eclipse/locale.mjs?test=${language}`);
  const title={en:'Red Feather Seal',ja:'赤羽の落印'}[language]??'赤羽落印';
  assert.equal(format('《0》，冷卻 《1》 秒',title,7),expectedCooldown);
  assert.equal(format('祭燈 《0》 / 《1》 · 《2》 秒',88,88,17),expectedLantern);
  assert.equal(format('最高通過 《0》',format('第 《0》 關',100)),expectedBest);
  const translationIndex=['zh-Hans','en','ja'].indexOf(language);
  for(const [source,translations] of Object.entries(uiLabels)){
    assert.equal(t(source),translations[translationIndex]??source,`${language} label for ${source}`);
  }
}
delete globalThis.location;
console.log('All 100 floor names, skill cooldowns, lamp timers, best clears, and menu labels verified across all four languages.');
