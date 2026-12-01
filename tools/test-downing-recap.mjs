import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const copy={
  'zh-Hant':['倒地原因','月蝕連斬','場地危險','頭目直衝','流火裂痕'],
  'zh-Hans':['倒地原因','月蚀连斩','场地危险','首领直冲','流火裂痕'],
  en:['Downed by','Eclipse Slash Chain','an arena hazard','Pillar Charge','Burning Fissure'],
  ja:['倒された原因','月蝕連斬','フィールドの危険','柱への突進','炎の裂け目'],
};

const locale=process.argv[2];
if(!locale){
  for(const lang of Object.keys(copy)){
    const test=spawnSync(process.execPath,[fileURLToPath(import.meta.url),lang],{stdio:'inherit'});
    assert.equal(test.status,0,`Downing recap in ${lang}`);
  }
}else{
  globalThis.location={href:`https://example.test/?lang=${locale}`};
  const {downingBlow,downingBlowText}=await import('../eclipse/downing-recap.mjs');
  const {t}=await import('../eclipse/locale.mjs');
  const [heading,slash,hazard,charge,cinders]=copy[locale];
  const boss={spec:{name:'王冠守夜者',moveLabels:{moonSlash:'月蝕連斬'}}};
  const describe=(attacker,move)=>downingBlowText(downingBlow(attacker,move));
  const result=describe(boss,'moonSlash');
  assert(result.startsWith(heading));
  assert(result.includes(t(boss.spec.name)));
  assert(result.endsWith(slash));
  assert(describe(boss,'counterCharge').endsWith(charge));
  assert(describe(undefined,'cinders').includes(cinders));
  assert(describe(undefined,undefined).endsWith(hazard));
  assert(!describe(boss,'unknown').includes('unknown'));
  assert.equal(downingBlowText(null),'');
  console.log(`${locale} downing recap passed`);
}
