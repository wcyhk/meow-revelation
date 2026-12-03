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
  '擊敗':['击败','Defeat','撃破'],
};

const bossNames={
  '白鱗渡守':['白鳞渡守','White-Scale Crossing Warden','白鱗の渡し守'],
  '沉蓮王妃':['沉莲王妃','Drowned Lotus Consort','沈蓮の王妃'],
  '鳴霜角將':['鸣霜角将','Frosthorn General','霜鳴りの角将軍'],
  '霜鐘狐僧':['霜钟狐僧','Frostbell Fox Monk','霜鐘の狐僧'],
  '鑄火螈將':['铸火螈将','Forgefire Salamander General','鋳炎のサラマンダー将軍'],
  '獄爐豬王':['狱炉猪王','Hellforge Boar King','獄炉の猪王'],
  '紙墓送靈者':['纸墓送灵者','Paper-Grave Soul Guide','紙墓の魂送り'],
  '織碑夫人':['织碑夫人','Lady of the Woven Epitaphs','碑を織る夫人'],
  '庫門重鎧':['库门重铠','Armored Vault Gatekeeper','宝庫門の重装衛兵'],
  '鎖庫金黿':['锁库金鼋','Gilded Vault Turtle','宝庫の金大亀'],
  '銅晷刃衛':['铜晷刃卫','Bronze Sundial Bladeguard','銅の日時計を守る剣衛'],
  '銅砂蝕日者':['铜砂蚀日者','Copperdune Sun Eater','銅砂の日呑み'],
  '森眼菌鹿':['森眼菌鹿','Forest-Eye Spore Stag','森眼の胞子鹿'],
  '碎彩窗守門者':['碎彩窗守门者','Shattered Stained-Glass Warden','砕けたステンドグラスの門番'],
  '黑月蛾冠':['黑月蛾冠','Blackmoon Moth Crown','黒月の蛾冠'],
  '緋刃行刑官':['绯刃行刑官','Scarlet Blade Executioner','緋刃の処刑人'],
  '斷燈孿王':['断灯孪王','Twin Kings of the Broken Lamp','灯断ちの双王'],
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
  for(const [source,translations] of Object.entries(bossNames)){
    const name=translations[translationIndex]??source;
    const action=uiLabels['擊敗'][translationIndex]??'擊敗';
    const objective=language==='ja'?`${name}を撃破`:`${action} ${name}`;
    assert.equal(t(source),name,`${language} boss name for ${source}`);
    assert.equal(t('擊敗 '+source),objective,`${language} objective for ${source}`);
  }
}
delete globalThis.location;
console.log('Floor names, skill cooldowns, lamp timers, best clears, menu labels, and boss objectives verified across all four languages.');
