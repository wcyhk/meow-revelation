import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {AttackWarnings} from '../eclipse/attack-warnings.mjs';
import {friendlyWarningInk,telegraph} from '../eclipse/threats.mjs';

const footprints=[['circle',0],['line',.6],['cone',.7],['ring',.65]];
const uniforms=indicator=>indicator.group.children[0].material.uniforms;
for(const mobile of [true,false]){
  const warnings=new AttackWarnings(new T.Scene(),mobile);
  for(const [kind,width] of footprints){
    assert.ok(warnings.show(kind,1,2,3,1,0,width));
    assert.ok(warnings.show(kind,1,2,3,1,0,width,friendlyWarningInk));
  }
  const first=warnings.active[0].indicator.group.children[0];
  assert.equal(first.renderOrder,mobile?104:37);
  warnings.update(.4,false,false);
  warnings.update(.25,true,false);
  warnings.setAppearance({scale:1.75,patterns:true});
  for(const [index,{indicator}] of warnings.active.entries()){
    const allied=index%2===1;
    const shader=uniforms(indicator);
    assert.equal(shader.uOutline.value,Number(allied));
    assert.equal(shader.uProgress.value,.4);
    assert.equal(shader.uPattern.value,allied?2:1);
    assert.equal(shader.uEdgeScale.value,1.75);
  }
  warnings.update(.61,false,false);
  assert.equal(warnings.active.length,0);
  warnings.show('circle',1,2,3,1,0,0);
  assert.equal(uniforms(warnings.active[0].indicator).uOutline.value,0,'a reused allied ring must lose its outline');
  warnings.show('circle',1,2,3,1,0,0,undefined,undefined,undefined,false,true);
  assert.equal(uniforms(warnings.active[1].indicator).uOutline.value,1,'a neutral counter cue retains its outline');
  warnings.show('line',1,2,3,1,0,.6,0xaee5ff);
  const echo=uniforms(warnings.active[2].indicator);
  assert.equal(echo.uColor.value.getHex(),0xaee5ff,'color-vision mode retains the Warden echo color');
  assert.equal(echo.uPattern.value,1,'the Warden echo remains patterned as a threat');
  warnings.setAppearance({scale:1,patterns:false});
  assert.equal(echo.uColor.value.getHex(),0xaee5ff);
  assert.equal(echo.uPattern.value,0);
  warnings.clear();
}

globalThis.matchMedia=()=>({matches:false,addEventListener(){}});
const {Scenery}=await import('../eclipse/scenery.mjs');
const view=Object.create(Scenery.prototype);
Object.assign(view,{scene:new T.Scene(),effects:[],mobile:true,feedback:{subdued:false},
  ring:new T.RingGeometry(.95,1,24),disc:new T.CircleGeometry(1,24),hudWarningAppearance:{scale:1.75,patterns:true}});
view.warning('ring',0,0,22,1,0,3);
assert.equal(view.effects.length,1,'an oversized enemy ring uses the fill without separate edge geometry');
assert.equal(view.effects[0].mesh.renderOrder,104);
assert.equal(view.effects[0].mesh.material.uniforms.pattern.value,1);
assert.ok(view.effects[0].mesh.material.uniforms.fillVisibility.value>1);
view.warning('ring',0,0,22,1,0,3,undefined,undefined,undefined,friendlyWarningInk);
assert.equal(view.effects.length,4,'an oversized ally ring retains both edges');
assert.equal(view.effects[1].mesh.material.uniforms.pattern.value,2);
view.warning('aura',0,0,1,1);
assert.equal(view.effects.length,5,'aura markers retain their shape and outline');
view.warning('ring',0,0,22,1,0,3,undefined,undefined,undefined,0xaee5ff);
assert.equal(view.effects[5].mesh.material.uniforms.ink.value.getHex(),0xaee5ff,'oversized Warden cues retain their ice-blue fill');
assert.equal(view.effects[5].mesh.material.uniforms.pattern.value,1);

const boss={kind:'boss',hp:10,x:1,z:-3,spec:{tint:0xff715c,effect:'fire'}};
const victim={x:2,z:0};
const caught=[];
const game={stage:{bearing:0,room:6,zone:{color:0xff715c,effect:'fire'}},hazards:[],view:{warning(...args){caught.push(args);}}};
telegraph(game,'sweep',boss,victim,{delay:.6,damage:10,radius:2,owner:boss});
assert.equal(game.hazards.length,3,'Boss sweeps retain all three damaging lanes');
assert.equal(caught.length,0,'Boss windups create no orange floor warnings');
telegraph(game,'burst',boss,victim,{delay:.6,damage:10,radius:2,owner:boss,friendly:{}});
assert.equal(caught.length,1,'Friendly cues still show');
assert.equal(caught[0][10],friendlyWarningInk);
telegraph(game,'burst',boss,victim,{delay:.6,damage:10,radius:2,owner:{...boss,kind:'hound'}});
assert.equal(caught.length,2,'Regular enemies still use subdued floor fills');

console.log('Boss damage lanes are preserved without orange warnings. Regular and friendly ground cues passed.');
