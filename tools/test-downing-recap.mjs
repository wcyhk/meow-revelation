import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const copy={
  'zh-Hant':['倒地原因','場地危險'],
  'zh-Hans':['倒地原因','场地危险'],
  en:['Downed by','an arena hazard'],
  ja:['倒された原因','フィールドの危険'],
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
  const {rehearsalEscape}=await import('../eclipse/dodge-rehearsal.mjs');
  const {withinThreat}=await import('../eclipse/threats.mjs?v=world-3d-1');
  const {spellEffectName}=await import('../eclipse/spell-library.mjs');
  const {t}=await import('../eclipse/locale.mjs');
  const [heading,hazard]=copy[locale];
  const slash=spellEffectName('thousand-slashes');
  const charge=spellEffectName('plasma-bolt');
  const cinders=spellEffectName('magma-fissure');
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
  const attacker={...boss,kind:'boss',x:-2,z:-1,bossPhase:2};
  const strike={kind:'line',x:0,z:0,radius:8,width:.73,angle:0,notice:1.18};
  const rehearse=downingBlow(attacker,'moonSlash',strike,{x:0,z:0}).rehearsal;
  assert.equal(rehearse.mark.delay,1.18);
  assert.equal(rehearse.attacker.bossPhase,2);
  strike.radius=1;
  assert.equal(rehearse.mark.radius,8);
  const route=rehearsalEscape(rehearse,point=>point.z>0);
  assert(route);
  const safe={x:route.from.x+Math.cos(route.angle)*route.length,z:route.from.z+Math.sin(route.angle)*route.length};
  assert(!withinThreat(safe,rehearse.mark)&&safe.z<=0);
  assert.equal(rehearsalEscape(rehearse,()=>true),null);
  const bolt=downingBlow(attacker,'feathers',{kind:'projectile',x:1,z:0,dx:1,dz:0,speed:6},{x:1,z:0}).rehearsal;
  assert(bolt.launch.x<bolt.origin.x&&withinThreat(bolt.origin,bolt.mark));
  console.log(`${locale} downing recap passed`);
}
