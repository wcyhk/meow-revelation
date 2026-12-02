import {awakeningFx} from './relic-awakening-fx.mjs?v=forged-arsenal-1';
import {chaseSummon,clearSummonShot,focusSummon,summonEnemy,summonGap as distance} from './summon-combat.mjs';
import {mercuryHydra} from './spell-library.mjs';

const offset=(point,angle,reach)=>({x:point.x+Math.cos(angle)*reach,z:point.z+Math.sin(angle)*reach});
const bearing=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x);
const position=({x,z})=>({x,z});
const configurations={
  'oni-bow':{reach:7.8,spawn:'shadowWing'},
  'turtle-bow':{reach:2.30,spawn:'cartWake',runup:2.05},
  'zhurong-axe':{reach:5.35,spawn:'forgeBrand',follow:true},
  snake:{reach:1.95,spawn:'inkTooth'},
  'western-rifle':{reach:9.2,spawn:'paperSeal',follow:true},
};

export function companionSpawn(game,origin,center,heading){
  const config=configurations[game.weapon.id];
  const spawn=config.follow?offset(origin,heading+Math.PI*.67,1.08):offset(center,heading,-(config.runup??0));
  game.bound(spawn);
  return game.isBlocked(spawn,.30)?position(origin):spawn;
}

export function castCompanion(game,{origin,center,heading,strike,burst,schedule,rank}){
  const {hero,weapon,view}=game;
  const id=weapon.id,tint=weapon.tone,{hits,interval,radius}=weapon.spell;
  const config=configurations[id];
  const point=companionSpawn(game,origin,center,heading);
  const lifetime=2.55+hits*.20;
  const familiar=view.relicCompanion(weapon,point,lifetime);
  const tracker={};
  const memory=new WeakMap();
  let showedHydra=false;
  const fx=(shape,p,settings,color=tint)=>awakeningFx(view,shape,p,color,settings,id);
  const line=(from,to,width,hit)=>{
    const length=distance(from,to);
    if(length<.05)return;
    const dx=(to.x-from.x)/length,dz=(to.z-from.z)/length;
    for(const foe of [...game.enemies,...game.breakables()]){
      if(foe.kind==='breakable'?foe.hp<=0:!summonEnemy(game,foe))continue;
      const x=foe.x-from.x,z=foe.z-from.z,along=x*dx+z*dz;
      const margin=foe.kind==='boss'?.54*(foe.bodyScale??1):.27;
      if(along>=-margin&&along<=length+margin&&Math.abs(x*dz-z*dx)<=width+margin)hit(foe);
    }
  };
  fx(config.spawn,point,{life:.50,size:1.14,growth:.69,angle:-heading,y:.15},0xffe8cc);

  function shadows(target,direction){
    const end=position(target),start=position(point),touched=new Set();
    const sides=[-1,1].map(side=>offset(start,direction+side*Math.PI/2,1.14));
    for(const [i,from] of sides.entries()){
      const angle=bearing(from,end);
      if(!clearSummonShot(game,from,end))continue;
      fx('shadowWing',from,{life:.20,y:1.01+i*.17,size:.76,angle:-angle,dx:end.x-from.x,dz:end.z-from.z},i?0xf1b0ff:0x8b70ff);
      schedule(.20,()=>line(from,end,.38,foe=>{
        if(touched.has(foe))return;
        touched.add(foe);
        if(strike(foe,from,.76,.24))hero.hp=Math.min(hero.maxHp,hero.hp+1.3+rank*.45);
      }));
    }
    schedule(.20,()=>fx('shadowWing',end,{life:.24,y:.52,size:1.04,spin:7,angle:-direction,growth:.31}));
  }

  function charge(target,direction){
    const from=position(point),next=offset(point,direction,Math.max(.14,Math.min(distance(point,target)-.32,config.reach+.57)));
    const steps=5;
    let landing=from;
    for(let i=1;i<=steps;i++){
      const probe={x:from.x+(next.x-from.x)*i/steps,z:from.z+(next.z-from.z)*i/steps};
      if(game.isBlocked(probe,.20))break;
      landing=probe;
    }
    view.relicLunge(familiar,from,landing,direction);
    for(let i=0;i<3;i++){
      const track=offset(from,direction,distance(from,landing)*i/3);
      fx('cartWake',track,{life:.36+i*.04,y:.13,size:.86,angle:-direction,growth:.31},0xffca85);
    }
    schedule(.14,()=>{
      const end=offset(landing,direction,.54);
      line(from,end,.66,foe=>{
        if(strike(foe,from,foe.kind==='breakable'?2.50:.91,1.44)&&foe.kind!=='boss'&&foe.spec)foe.stun=Math.max(foe.stun??0,.48+rank*.1);
      });
      fx('cartWake',landing,{life:.33,y:.30,size:1.15,lift:.27,angle:-direction,growth:.48},0xffebca);
      Object.assign(point,landing);
      familiar.drift=null;
    });
  }

  function furnace(target,direction){
    const start=offset(point,direction,.65),end=position(target);
    view.relicLine?.(weapon,start,end,.63,{asset:'radiant-beam'});
    const landed=strike(target,start,.69,.38);
    if(!landed)return;
    const marks=(memory.get(target)??0)+1;
    memory.set(target,marks%3);
    for(let i=0;i<marks;i++){
      const brand=offset(target,(i+1)*Math.PI*.67,.46);
      fx('forgeBrand',brand,{life:.45,y:.21,size:.54,spin:1.6,growth:.14},i%2?0xffbb57:0xff5e27);
    }
    if(marks===3||target.hp<=0){
      schedule(.19,()=>{
        const p=target.hp>0?position(target):end;
        fx('forgeBrand',p,{life:.55,y:.19,size:1.05,growth:radius,lift:.62,spin:3.1},0xffb447);
        burst(p,radius,1.12,0,false,1.18);
      });
    }
  }

  function ink(target,direction){
    const bite=position(target),when=(memory.get(target)??0)+1;
    memory.set(target,when%3);
    for(const side of [-1,1]){
      const p=offset(bite,direction+side*Math.PI/2,.71);
      fx('inkTooth',p,{life:.24,y:.21,size:.64,dx:bite.x-p.x,dz:bite.z-p.z,lift:.62},side>0?0xa8edac:0x628866);
    }
    if(!strike(target,point,.61,.26))return;
    if(when!==3)return;
    if(!showedHydra){
      view.relicArea?.(weapon,bite,2.1,{asset:mercuryHydra});
      showedHydra=true;
    }
    fx('trap',bite,{life:.58,y:.11,size:.57,growth:1.19,spin:-1.4},0x749f7a);
    for(const foe of game.enemies){
      if(!summonEnemy(game,foe)||distance(foe,bite)>2.10)continue;
      if(strike(foe,bite,.41,.33))foe.chill=Math.max(foe.chill??0,1.55);
      fx('inkTooth',foe,{life:.31,y:.28,size:.37,lift:.42},0xc4ffc4);
    }
  }

  function paper(target,direction){
    const shot=view.relicShot(familiar,point,direction,target,tint,()=>game.t);
    game.audio.ghostRifle();
    const grazed=new Set();
    let stopped=false;
    const sections=4;
    for(let section=1;section<=sections;section++)schedule(shot.duration*section/sections,()=>{
      if(stopped)return;
      const contacts=[];
      for(const foe of game.enemies){
        if(!summonEnemy(game,foe)||grazed.has(foe))continue;
        const x=foe.x-shot.origin.x,z=foe.z-shot.origin.z;
        const along=x*shot.dx+z*shot.dz;
        const size=foe.kind==='boss'?.85*(foe.bodyScale??1):.42;
        if(along<-size||along>shot.reach*section/sections+size
          ||along<shot.reach*(section-1)/sections-size||Math.abs(x*shot.dz-z*shot.dx)>size)continue;
        contacts.push({foe,along});
      }
      contacts.sort((a,b)=>a.along-b.along);
      for(const {foe,along} of contacts){
        if(foe!==target&&foe.kind!=='boss'){
          grazed.add(foe);
          strike(foe,shot.origin,.33,.25);
          continue;
        }
        stopped=true;
        if(shot.projectile){
          const distance=Math.min(shot.reach,Math.max(0,along));
          shot.projectile.contact={x:shot.origin.x+shot.dx*distance,z:shot.origin.z+shot.dz*distance};
          shot.projectile.ended=shot.projectile.impact=true;
        }
        const sealed=memory.get(foe);
        if(!strike(foe,shot.origin,sealed?1.07:.76,sealed?1.35:.51))break;
        memory.set(foe,!sealed);
        const stamp=fx('paperSeal',foe,{life:sealed?.26:.67,y:sealed?.64:1.15,size:sealed?.84:.48,
          angle:-direction,growth:sealed?.44:0,lift:sealed?.42:.12},sealed?0xfffae0:0xffcc81);
        if(!sealed)stamp.follow=foe;
        break;
      }
      if(section===sections&&shot.projectile&&!stopped)shot.projectile.ended=true;
    });
  }

  const fire={'oni-bow':shadows,'turtle-bow':charge,'zhurong-axe':furnace,snake:ink,'western-rifle':paper}[id];
  let next=game.t+.13;
  const fight=dt=>{
    const target=focusSummon(game,tracker,hero);
    if(!target){
      if(distance(point,hero)>2)chaseSummon(game,point,hero,9.3*dt,.25);
      familiar.mesh.position.set(point.x,.03,point.z);
      return;
    }
    if(familiar.drift)return;
    const reach=config.reach+(target.kind==='boss'?.50*(target.bodyScale??1):0);
    const gap=distance(point,target),aim=bearing(point,target);
    const ready=game.t>=next&&gap<=reach&&clearSummonShot(game,point,target);
    if(!ready&&(gap>reach*.72||game.t>=next))chaseSummon(game,point,target,10.5*dt,.26);
    familiar.mesh.position.set(point.x,.03,point.z);
    familiar.mesh.rotation.y=-aim;
    if(!ready)return;
    next=game.t+Math.max(.21,interval*.69);
    familiar.fired=familiar.age;
    fire(target,aim);
  };
  (game.relicCompanions??=[]).push({visual:familiar,until:game.t+lifetime,fight});
}
