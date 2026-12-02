import assert from 'node:assert/strict';
import {ExpeditionKit} from '../eclipse/expedition-kit.mjs';
import {buildStats,projectBlessing,blessings} from '../eclipse/blessings.mjs';

const blade={id:'flameblade',name:'Flame',damage:27,power:42,reach:2.88,range:6.2,period:.32,cooldown:6.8};
const bow={id:'stormbow',name:'Bow'};
const spear={id:'qilin',name:'Spear'};
const weapons=new Map([blade,bow,spear].map(weapon=>[weapon.id,weapon]));
const kit=(data={})=>new ExpeditionKit(data,blade.id,id=>weapons.get(id));
const enemy=(x,z,kind='hound')=>({x,z,kind,hp:200,age:1,stun:0,guardOpen:0});

const pair=kit({backup:bow.id,mod:'mark',tool:'hook'});
assert.equal(pair.partner(blade),bow);
assert.equal(pair.exchange(blade),bow);
assert.equal(pair.partner(bow),blade);
assert.equal(pair.exchange(bow),blade);
pair.replace(blade,bow);
assert.equal(pair.partner(bow),blade);
pair.replace(bow,spear);
assert.equal(pair.partner(spear),blade);
assert.equal(pair.snapshot().backup,blade.id);
assert.equal(kit({backup:'missing'}).snapshot(),undefined);
assert.equal(kit({backup:blade.id}).snapshot(),undefined);
assert.equal(kit({oath:{first:99,cleared:0}}).snapshot(),undefined);

function fixture(arm,targets){
  arm.control={hidden:false,dataset:{}};
  arm.status={hidden:true};
  const shots=[],damage=[],marks=[],pending=[];
  const game={
    hero:{x:0,z:0,hp:104,naturalMaxHp:110,maxHp:110,dx:1,dz:0,spellDamage:40,spellCool:5,rolling:0},
    stage:{floor:1},state:'play',t:10,redraws:0,enemies:targets,
    view:{
      mobile:true,libraryCast:(asset,shape,point,radius,tint,element,options)=>shots.push({asset,shape,point,radius,options}),
      warning:(...args)=>marks.push(args),spark:()=>{},
    },
    audio:{impact:()=>{},play:()=>{}},announce:()=>{},bound:()=>{},
    moveUnit:(unit,x,z)=>{unit.x+=x;unit.z+=z;},
    hit:(unit,power,origin,knock,ink,weight,callback,source)=>{
      damage.push({unit,power,source});unit.hp-=power;return true;
    },
    schedule:(delay,fn)=>pending.push(fn),
  };
  return {game,shots,damage,marks,pending};
}

const wall=kit({mod:'wall'});
const target=enemy(2.10,1.05),far=enemy(2.1,3.4),behind=enemy(-2,0);
const room=fixture(wall,[target,far,behind]);
const aim={dx:1,dz:0,center:{x:5.50,z:0}};
assert.equal(wall.footprint(room.game.hero,blade,aim).lane.length,5.5);
wall.invoke(room.game,aim,true);
assert.equal(room.pending.length,4);
room.pending.forEach(resolve=>resolve());
assert.equal(room.shots.length,4);
assert.ok(room.shots.every(({asset,shape,point,radius,options},i)=>
  asset==='radiant-beam'&&shape==='line'&&(i===0||point.x>room.shots[i-1].point.x)&&
  radius===.79&&point.x===options.target.x&&point.z===-2.42&&options.target.z===2.42));
assert.deepEqual(room.damage.map(impact=>[impact.unit,impact.source]),[[target,'link']]);

const trap=kit({mod:'mark'});
const target2=enemy(6.12,.30);
const room2=fixture(trap,[target2]);
trap.invoke(room2.game,aim,false);
assert.equal(room2.damage.length,0);
assert.equal(trap.canDetonate(10.1),true);
assert.equal(room2.marks[0][4],4);
assert.equal(trap.detonate(room2.game),true);
assert.equal(trap.detonate(room2.game),false);
assert.deepEqual(room2.shots.map(({asset})=>asset),['fire-explosion']);
assert.equal(room2.damage.length,1);
assert.equal(room2.game.hero.spellCool,5);
trap.invoke(room2.game,aim,false);
room2.game.t=14.01;
assert.equal(trap.detonate(room2.game),false);

const oath=kit({oath:{first:1,cleared:0}});
const room3=fixture(oath,[]);
oath.enter(room3.game,1);
assert.equal(room3.game.hero.maxHp,88);
const boon=blessings.find(item=>item.id==='flower');
buildStats(room3.game.hero,blade,1,[boon],{});
assert.equal(room3.game.hero.maxHp,84);
assert.equal(projectBlessing(room3.game.hero,blade,1,[],{},boon).after.maxHp,84);
oath.clearFloor(room3.game,1,null);
oath.clearFloor(room3.game,1,null);
assert.equal(oath.snapshot().oath.cleared,1);
oath.clearFloor(room3.game,2,null);
const resumed=kit(JSON.parse(JSON.stringify(oath.snapshot())));
assert.deepEqual(resumed.snapshot().oath,{first:1,cleared:2});
oath.clearFloor(room3.game,3,{plan:{type:'defend',maxLight:80},light:40});
assert.equal(oath.snapshot().oath,null);
assert.equal(room3.game.redraws,1);
assert.equal(room3.game.hero.maxHp,106);
oath.clearFloor(room3.game,3,null);
assert.equal(room3.game.redraws,1);
const failed=kit({oath:{first:1,cleared:0}});
const room4=fixture(failed,[]);
failed.enter(room4.game,1);
failed.clearFloor(room4.game,1,{plan:{type:'defend',maxLight:80},light:39});
assert.equal(room4.game.redraws,0);
assert.equal(room4.game.hero.maxHp,110);
assert.equal(failed.snapshot().oath,null);
const skipped=kit({oath:{first:3,cleared:0}});
const room5=fixture(skipped,[]);
skipped.enter(room5.game,4);
assert.equal(skipped.snapshot().oath,null);
const chooseHeal=kit({oath:{first:1,cleared:0}});
const room6=fixture(chooseHeal,[]);
chooseHeal.enter(room6.game,1);
chooseHeal.sip(room6.game);
assert.equal(chooseHeal.snapshot().oath,null);
assert.equal(room6.game.redraws,0);

const shield=kit({tool:'shield'});
const shieldRoom=fixture(shield,[]);
assert.ok(shield.useTool(shieldRoom.game));
assert.equal(shieldRoom.shots[0].asset,'prism-guard');
assert.equal(shield.tool,null);
assert.equal(shield.useTool(shieldRoom.game),false);
assert.ok(shield.blocksShot(shieldRoom.game,1,0,{kind:'projectile',dx:-1,dz:0}));
assert.equal(shield.blocksShot(shieldRoom.game,-1,0,{kind:'projectile',dx:1,dz:0}),false);
assert.equal(shield.blocksShot(shieldRoom.game,1,0,{kind:'circle'}),false);
shieldRoom.game.t+=2;
assert.equal(shield.blocksShot(shieldRoom.game,1,0,{kind:'projectile',dx:-1,dz:0}),false);

const hook=kit({tool:'hook'});
const guard=enemy(5.1,0,'guard');
const boss=enemy(2.0,0,'boss');
const hookRoom=fixture(hook,[boss]);
assert.equal(hook.useTool(hookRoom.game),false);
assert.equal(hook.tool,'hook');
hookRoom.game.enemies.push(guard);
assert.equal(hook.useTool(hookRoom.game),true);
assert.equal(hookRoom.shots[0].asset,'soul-siphon');
assert.ok(guard.x<2.0&&guard.guardOpen>0);
assert.equal(boss.x,2.0);
assert.equal(hook.tool,null);

console.log('Paired relic selection, both flame modifications, three-floor oath and one-use tools passed.');
