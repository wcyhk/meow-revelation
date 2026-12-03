import assert from 'node:assert/strict';
import {Input} from '../eclipse/input.mjs';
import {TouchCombat} from '../eclipse/touch-combat.mjs';

const style={setProperty(){},removeProperty(){}};
const stick={style:{...style},dataset:{}};
const prompt={style:{...style},dataset:{},querySelector:()=>({})};
const nodes={stick,'touch-cast':prompt};
const captured=new Set();
const listeners={};
const world={
  addEventListener(type,listener){listeners[type]=listener;},
  getBoundingClientRect:()=>({left:0,right:390,top:0}),
  setPointerCapture:id=>captured.add(id),
  hasPointerCapture:id=>captured.has(id),
  releasePointerCapture:id=>captured.delete(id),
};
globalThis.document={getElementById:id=>nodes[id],documentElement:{lang:'zh-Hant'}};
const input=Object.create(Input.prototype);
Object.assign(input,{
  actions:new Set(),keys:new Set(),attackPresses:0,
  controller:{x:0,z:0,strike:false},
  bindings:{current:{keys:{strike:'KeyJ'}}},
});
input.touch=new TouchCombat(world,()=>true,action=>{
  if(action==='strike')input.queueAttack();
  else if(action==='cancel-strike')input.strikeCancelled=true;
  else input.actions.add(action);
});
const pointer=(type,pointerId,clientX,clientY,timeStamp)=>
  listeners[type]({pointerType:'touch',pointerId,clientX,clientY,timeStamp,preventDefault(){}});
const field=(type,id,x,y,t)=>pointer('pointer'+type,id,x,y,t);

field('down',1,90,460,0);
field('up',1,91,460,60);
const tap=input.read();
assert.equal(tap.strike,true);
assert.equal(tap.attackPresses,1);
assert.equal(input.read().attackPresses,0);

field('down',1,90,460,100);
field('move',1,130,460,159);
field('down',2,219,391,234);
field('up',2,218,391,289);
const simultaneous=input.read();
assert.equal(simultaneous.x,1);
assert.equal(simultaneous.strike,true);
assert.equal(simultaneous.attackPresses,1);
field('down',2,219,391,310);
field('move',2,230,410,319);
field('up',2,219,391,350);
assert.equal(input.read().attackPresses,0);
field('up',1,130,460,370);
const movementRelease=input.read();
assert.equal(movementRelease.x,0);
assert.equal(movementRelease.strike,false);

field('down',1,90,460,410);
input.touch.arm();
const hold=input.read();
assert.equal(hold.strikeHeld,true);
assert.equal(hold.strike,false);
assert.equal(hold.attackPresses,0);
field('move',1,90,392,810);
const aim=input.read();
assert.equal(aim.strikeHeld,false);
assert.equal(aim.strikeCancelled,true);
field('up',1,90,392,850);
const spell=input.read();
assert.equal(spell.spell,true);
assert.equal(spell.attackPresses,0);

field('down',1,90,460,900);
input.touch.arm();
field('cancel',1,90,460,1330);
const cancel=input.read();
assert.equal(cancel.strikeCancelled,true);
assert.equal(cancel.strikeHeld,false);
assert.equal(cancel.attackPresses,0);

field('down',1,90,460,1400);
field('down',2,220,390,1440);
field('move',1,133,460,1450);
field('up',2,220,390,1500);
assert.equal(input.read().attackPresses,1,'An early second tap attacks as soon as the first finger moves');
field('up',1,133,460,1690);
input.read();

field('down',1,90,460,1700);
field('down',2,220,390,1740);
field('up',2,220,390,1770);
assert.equal(input.read().attackPresses,0,'A second tap during an idle press does not become a separate attack');
field('cancel',1,90,460,1780);

input.keys.add('KeyJ');
input.queueAttack();
assert.equal(input.read().attackPresses,1);
const heldKey=input.read();
assert.equal(heldKey.strike,true);
assert.equal(heldKey.strikeHeld,true);
assert.equal(heldKey.attackPresses,0);
console.log('Battlefield tap, drag, concurrent attack, hold-to-cast, cancellation, and physical attack-edge consumption passed.');
