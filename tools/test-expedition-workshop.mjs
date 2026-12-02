import assert from 'node:assert/strict';
import {blessingRankCap,blessings,buildStats} from '../eclipse/blessings.mjs';
import {ExpeditionWorkshop,nearAttackScale,SchoolOrder} from '../eclipse/expedition-workshop.mjs';
import {Progression} from '../eclipse/progression.mjs';
import {focusSummon,strongestSummonTarget} from '../eclipse/summon-combat.mjs';

const farpoint=blessings.find(relic=>relic.id==='farpoint');
const thorn=blessings.find(relic=>relic.id==='thorn');
const weapon={damage:18,reach:2.5,period:.3,cooldown:6,range:5,power:35};
const hero={x:0,z:0};
buildStats(hero,weapon,1,[]);
assert.equal(hero.reach,weapon.reach);
buildStats(hero,weapon,1,[farpoint]);
assert.equal(hero.reach,3.35);
assert.equal(blessingRankCap(farpoint),1);
assert.equal(nearAttackScale(hero,{x:1.6,z:0},hero,'basic'),.76);
assert.equal(nearAttackScale(hero,{x:2.2,z:0},hero,'basic'),1);
assert.equal(nearAttackScale(hero,{x:1.6,z:0},hero,'skill'),1);

const saved=new Map([['meow-revelation.eclipse.profile.v1',JSON.stringify({gold:300,training:{vitality:2,edge:1}})]]);
globalThis.localStorage={getItem:key=>saved.get(key)??null,setItem:(key,value)=>saved.set(key,value)};
const profile=new Progression();
assert.deepEqual(profile.data.trainingUnlocks,{vitality:2,edge:1,focus:0});
assert.equal(profile.respecTraining({vitality:0,edge:1,focus:2}),true);
assert.equal(profile.respecTraining({vitality:0,edge:1,focus:3}),false);
const loaded=new Progression();
assert.deepEqual(loaded.data.training,{vitality:0,edge:1,focus:2});
assert.equal(loaded.train('vitality'),true);
assert.equal(loaded.data.gold,195,'reallocation must not reset purchased upgrade pricing');

const [a,b,c,d]=blessings;
const altar={bonus:false,options:[a,b,c]};
const target={x:1,z:0,hp:10,age:1};
const stronger={x:2,z:0,hp:500,age:1,kind:'boss'};
const game={stage:{floor:2},altar,t:5,state:'play',ranks:new Map([[thorn.id,6]]),runGold:0,hero,
  view:{shock(){},spark(){}},audio:{play(){}},enemies:[target,stronger],progress:loaded,updateEntryBalance(){},
  blessingPool:()=>[a,b,c,d],drawBlessings:options=>options};
const workshop=game.workshop=new ExpeditionWorkshop(game);
assert.equal(workshop.canDefer(),true);
workshop.deferred=2;
game.stage.floor=3;
workshop.prepareAltar(altar);
assert.equal(workshop.canDefer(),false);
assert.equal(altar.options.length,4);
assert.equal(new Set(altar.options).size,4);
assert.equal(workshop.deferred,0);
assert.equal(workshop.isOverflow(thorn),true);

workshop.earn(21);
workshop.deposit={from:2,due:4,value:15};
game.stage.floor=4;
game.altar={bonus:false,options:[b,c,d]};
const restored=game.workshop=new ExpeditionWorkshop(game,workshop.snapshot());
restored.prepareAltar(game.altar);
assert.equal(restored.wallet,36);
assert.equal(restored.deposit,null);
assert.equal(loaded.data.gold,210);
assert.equal(restored.spend(9),true);
assert.equal(restored.wallet,27);
assert.equal(loaded.data.gold,201);
assert.equal(restored.spend(28),false);

assert.equal(strongestSummonTarget(game,hero,6),stronger);
assert.equal(restored.command(target),true);
assert.equal(strongestSummonTarget(game,hero,6),target);
assert.equal(focusSummon(game,{},hero,6),target);
assert.equal(restored.command(stronger),false);
game.t+=6.1;
assert.equal(strongestSummonTarget(game,hero,6),stronger);
restored.lanternPatch=true;
assert.ok(Math.abs(restored.repairLantern(100)-28)<1e-6);
assert.equal(restored.repairLantern(100),100);

const order=new SchoolOrder(),scheduled=[],cast=[];
order.order=['ward','wind','fire','thunder'];
Object.assign(game,{learned:new Set(order.order),autoReady:new Map(),schedule:(delay,fire)=>scheduled.push({delay,fire})});
order.queue(game,'thunder');
order.queue(game,'ward',target);
order.queue(game,'fire');
order.queue(game,'fire');
const perform=(game,school,attacker)=>{cast.push([school,attacker]);return true;};
order.flush(game,perform);
assert.deepEqual(cast,[['ward',target]]);
assert.deepEqual(scheduled.map(item=>item.delay),[.23,.46]);
for(const item of scheduled)item.fire();
assert.deepEqual(cast.map(item=>item[0]),['ward','fire','thunder']);
order.save();
assert.deepEqual(new SchoolOrder().order,order.order);

console.log('Deferred draw, overflow detection, merchant wallet, bank redemption, legacy training respec, summon focus, double-edged blessing, and school priority passed.');
