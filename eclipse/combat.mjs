import {comboMove} from './weapon-combos.mjs?v=weapon-audit-1';
import {linkResonances} from './link-blessings.mjs?v=resonance-1';
import {castRelic,relicSpellRadius} from './relic-cast.mjs?v=skill-choreography-1';
import {awakeningFootprint} from './relic-awakenings.mjs?v=forged-arsenal-1';
import {dragonRelicSeal,flameRelicDescent,nativeRelicSignature} from './relic-signature-fx.mjs?v=forged-arsenal-1';
import {companionSpawn} from './relic-companion-skills.mjs?v=forged-arsenal-1';

const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const hitMargin=(unit,boss,other=0)=>unit.kind==='boss'?boss*(unit.bodyScale??1):other;
const active = (game,parts=false) => {
  const foes=game.enemies.filter(foe=>foe.hp>0&&!foe.possessed&&foe.age>=.23&&!(foe.turnedUntil>game.t));
  const anchors=game.bossArena?.targets;
  const rope=game.roomReversal?.rope;
  const targets=[...(anchors??[]),...foes,...game.breakables()];
  if(game.advancedCombat?.target)targets.push(game.advancedCombat.target);
  if(rope?.hp>0)targets.push(rope);
  if(parts&&game.battleTechniques)targets.unshift(...game.battleTechniques.parts(game));
  return targets;
};

function point(unit,y) {return {x:unit.x,y,z:unit.z};}

function closest(units,from,limit) {
  let found;
  for (const target of units) {
    const d=distance(from,target);
    if (d<=limit) {
      found=target;
      limit=d;
    }
  }
  return found;
}

function lineTargets(units,origin,dx,dz,range,width,start=0) {
  return units.filter(unit=>{
    const x=unit.x-origin.x, z=unit.z-origin.z;
    const margin=hitMargin(unit,.69,.22);
    const along=x*dx+z*dz;
    return along>=Math.max(-.29,start-margin)&&along<=range+margin&&Math.abs(-x*dz+z*dx)<width+margin;
  });
}

function arcTargets(units,origin,dx,dz,reach,halfAngle,all=false) {
  const edge=Math.cos(halfAngle);
  return units.filter(unit=>{
    const x=unit.x-origin.x,z=unit.z-origin.z;
    const gap=Math.hypot(x,z);
    return gap<=reach+hitMargin(unit,.73,.22)
      && (all||gap<.89||(x*dx+z*dz)/Math.max(.03,gap)>=edge);
  });
}

function turned(dx,dz,angle) {
  return [dx*Math.cos(angle)-dz*Math.sin(angle),dx*Math.sin(angle)+dz*Math.cos(angle)];
}

export function strikeTravel(move,reach,heavy) {
  if (move.shape==='arrow') return reach/(heavy?58:47);
  if (move.shape==='disk') return .38;
  if (move.shape==='cleave') return .12;
  return 0;
}

function bowShot(game,origin,dx,dz,reach,move,tint,heavy,land,confirm) {
  const touched=new Set();
  const targets=active(game,true);
  const linedUp=lineTargets(targets,origin,dx,dz,reach,move.width);
  const aim=closest(linedUp,origin,reach)??{x:origin.x+dx*reach,z:origin.z+dz*reach};
  const launch=game.weaponShot(dx,dz,aim);
  const lead=Math.max(0,(launch.x-origin.x)*dx+(launch.z-origin.z)*dz);
  const length=Math.max(.3,reach-lead);
  const duration=strikeTravel(move,length,heavy);
  const angles=move.angles??[0];
  const rays=angles.map(angle=>turned(launch.dx,launch.dz,angle));
  const shell=game.weapon.id==='cannon';
  const rifle=game.weapon.form==='gun';
  let blast=false;
  for (const [x,z] of rays) {
    if (shell) game.view.motion.shell(launch,x,z,length,tint,duration,heavy);
    else if(rifle)game.view.motion.rifle(launch,x,z,length,tint,duration,heavy);
    else game.view.comboArrow(launch,x,z,length,tint,duration,heavy);
  }
  const sections=4;
  for (let index=1;index<=sections;index++) {
    game.schedule(duration*index/sections,()=>{
      let hits=0;
      const units=active(game,true);
      for (const [ray,[x,z]] of rays.entries()) {
        const candidates=lineTargets(units,launch,x,z,length*index/sections,move.width,length*(index-1)/sections);
        if(index===1){
          const [nearX,nearZ]=turned(dx,dz,angles[ray]);
          const closeReach=Math.max(lead,Math.min(2.35,Math.hypot(launch.x-origin.x,launch.z-origin.z)));
          candidates.push(...lineTargets(units,origin,nearX,nearZ,closeReach,move.width));
        }
        for (const foe of candidates) {
          if (touched.has(foe)) continue;
          touched.add(foe);
          if (!land(foe,1,launch)) continue;
          hits++;
          if (shell&&heavy&&!blast) {
            blast=true;
            const center={x:foe.x,z:foe.z};
            game.view.threatImpact({...center,kind:'circle',radius:1.55,tint,effect:'fire',pattern:'burst'});
            for (const other of active(game)) {
              if (touched.has(other)||distance(other,center)>1.70) continue;
              touched.add(other);
              if (land(other,.47,center,.6)) hits++;
            }
          }
        }
      }
      if (hits) confirm?.(hits);
    });
  }
}

export const basicReach=game=>game.hero.reach*(game.hero.relicGiantUntil>game.t?1.38:1);

export function strikeWith(game,dx,dz,move=comboMove(game.weapon,game.hero.combo),powerScale=1,confirm,onContact,strike) {
  const {hero:h,view,weapon:arm}=game;
  const finish=h.combo===3;
  const targets=active(game,true);
  const reach=basicReach(game)*move.reach;
  const source={x:h.x,z:h.z};
  const counter=game.battleTechniques?.consumeCounter(game,source);
  game.battleTechniques?.deflect(game,dx,dz,move,h.combo,reach);
  const power=h.damage*(finish?h.finisher:h.combo===2?1.12:1)*(h.surge>0?1.3:1)*(h.relicGiantUntil>game.t?1.35:1)
    *powerScale*(counter?1.63:1);
  const charge=move.stanceCharge??0;
  const weight=finish||charge===1?'heavy':'light';
  const land=(unit,scale=1,origin=source,force=move.force)=>{
    const spot=scale===1?game.advancedCombat?.sweetSpot(arm,move,source,unit,reach):null;
    const hit=game.hit(unit,power*scale*(1+charge*.39)*(spot?.power??1),origin,force*(spot?.force??1),
      counter?0xaceaff:arm.tone,weight,unit.kind==='bossPart'?undefined:onContact,'basic',undefined,strike);
    if(hit&&spot)game.advancedCombat.sweetImpact(unit,origin,spot);
    return hit;
  };
  let hits=0;
  if (move.shape==='arrow') {
    bowShot(game,source,dx,dz,reach,move,arm.tone,finish,land,confirm);
    return 0;
  }
  if (move.shape==='chain') {
    const aimPoint={x:source.x+dx*reach*.72,z:source.z+dz*reach*.72};
    const candidates=lineTargets(targets,source,dx,dz,reach,move.width);
    const first=closest(candidates,aimPoint,reach)||closest(targets,source,Math.min(1.8,reach));
    const end=first?point(first,.84):{x:source.x+dx*reach,y:.73,z:source.z+dz*reach};
    view.bolt(point(source,.91),end,arm.tone,finish?2.15:1.08);
    if (!first) return 0;
    const struck=new Set([first]);
    if (land(first)) hits++;
    let last=first;
    for (let index=0;index<(move.hops??0);index++) {
      const next=closest(targets.filter(foe=>!struck.has(foe)),last,3.45);
      if (!next) break;
      view.bolt(point(last,.81),point(next,.66),arm.tone,finish?1.43:1.01);
      struck.add(next);
      if (land(next,index===0?.64:.43,last,move.force*.47)) hits++;
      last=next;
    }
    if (move.burst) {
      view.shock(first.x,first.z,arm.tone,move.burst,.61);
      for (const foe of targets) {
        if (!struck.has(foe)&&distance(foe,first)<move.burst&&land(foe,.44,first)) hits++;
      }
    }
    return hits;
  }
  if (move.shape==='disk') {
    const curve=move.curve??0;
    view.spinningDisk(source.x,source.z,dx,dz,reach,arm.tone,curve,finish);
    const path={x:source.x-dz*curve*.52,z:source.z+dx*curve*.52};
    for (const foe of lineTargets(targets,path,dx,dz,reach,move.width)) if (land(foe)) hits++;
    game.schedule(.38,()=>{
      const end={x:source.x+dx*reach,z:source.z+dz*reach};
      view.spinningDisk(end.x,end.z,-dx,-dz,reach,arm.tone,curve,finish);
      const returning={x:end.x+dz*curve*.48,z:end.z-dx*curve*.48};
      let contacts=0;
      for (const foe of lineTargets(active(game,true),returning,-dx,-dz,reach,move.width+.03)) {
        if (land(foe,finish?.78:.69,end,move.force*.62)) contacts++;
      }
      if (contacts) confirm?.(contacts);
    });
    return hits;
  }

  view.comboTrail(source,dx,dz,reach,counter?0xaceaff:arm.tone,move,finish,arm.id);
  let affected;
  if (move.shape==='fan') {
    const lanes=new Set();
    for (const angle of [-.245,0,.245]) {
      const [x,z]=turned(dx,dz,angle);
      for (const foe of lineTargets(targets,source,x,z,reach,move.width)) lanes.add(foe);
    }
    affected=lanes;
  } else if (move.shape==='line'||move.shape==='wave') {
    affected=lineTargets(targets,source,dx,dz,reach,move.width);
  } else {
    affected=arcTargets(targets,source,dx,dz,reach,move.width,move.shape==='circle');
  }
  let impact;
  for (const foe of affected) {
    if (move.chill) foe.chill=Math.max(foe.chill,move.chill);
    if (!land(foe)) continue;
    hits++;
    if (!impact||distance(source,foe)<distance(source,impact)) impact={x:foe.x,z:foe.z};
  }
  if (move.shape==='cleave') {
    const center=impact??{x:source.x+dx*reach*.73,z:source.z+dz*reach*.73};
    game.bound(center);
    game.schedule(.12,()=>{
      view.threatImpact({...center,kind:'circle',radius:move.burst,tint:arm.tone,effect:'fire',pattern:'burst'});
      let contacts=0;
      for (const enemy of active(game)) {
        if (distance(enemy,center)<move.burst+.10&&land(enemy,.34,center,.53)) contacts++;
      }
      if (contacts) confirm?.(contacts);
    });
  }
  return hits;
}

export function targetCenter(game,dx,dz,range) {
  const h=game.hero;
  const end={x:h.x+dx*range,z:h.z+dz*range};
  const target=closest(lineTargets(active(game),h,dx,dz,range,1.45),end,range);
  return target ? {x:target.x,z:target.z} : end;
}

export function skillFootprint(game,{dx,dz,center}) {
  const {hero,weapon,ranks}=game;
  const range=hero.spellRadius;
  const lane=(width,length=range)=>({lane:{x:hero.x+dx*length/2,z:hero.z+dz*length/2,dx,dz,length,width}});
  const area=(point,radius)=>({area:{x:point.x,z:point.z,radius}});
  const endpoint={x:hero.x+dx*range,z:hero.z+dz*range};
  game.bound(endpoint);
  if(weapon.spell){
    if(weapon.awakening)return awakeningFootprint(weapon,hero,range,{dx,dz},center,ranks.get(weapon.blessing.id)??0);
    const {action,hits,look}=weapon.spell;
    const radius=relicSpellRadius(weapon,Math.min(3,ranks.get(weapon.blessing.id)??0));
    switch(action){
      case 'guard': return area(hero,radius);
      case 'morph':
      case 'buff': return area(hero,radius*1.2);
      case 'return': return lane(radius+range*Math.sin((hits-1)*.085));
      case 'wave': return lane(radius*(1+(hits-1)*.18),range+radius);
      case 'spikes': return lane(radius,1+range*hits/(hits+1)+radius);
      case 'beam': return look==='overhead'?area(center,radius*1.54):lane(
        look==='electric-wheel'?radius+range*.16:radius*.64+range*Math.sin((hits-1)*.065));
      case 'blink': return {...lane(.28),...area(endpoint,radius)};
      case 'rain': return area(center,radius*(hits>1?1.60:1));
      case 'storm': return area(center,radius*(look==='three-vortices'?1.83:look==='snowfall'?1.57:1));
      case 'wall': return {lane:{...center,dx:-dz,dz:dx,length:(hits-1)*.92+radius*2,width:radius}};
      case 'volley': return area(center,radius*1.6);
      case 'minion': {
        return area(companionSpawn(game,hero,center,Math.atan2(dz,dx)),radius);
      }
      default: return area(center,radius);
    }
  }
  switch(weapon.id){
    case 'tiger': return lane(.86);
    case 'phoenix': return lane(1.17);
    case 'stormbow': return lane(2.05,range);
    case 'fangs': return {...lane(.86),...area(endpoint,2.8)};
    case 'reaper': return area(hero,4.38);
    case 'turtle':
    case 'windhalberd':
    case 'chakra': return area(hero,range);
    case 'dragon': return area(center,range*.31);
    case 'qilin': return area(center,range*.76);
    case 'flameblade': return area(center,3.32);
    case 'frostlute': return area(center,3.22);
    case 'bell': return area(center,3.23);
    case 'cannon': return area(center,3.37);
    default: return area(center,range);
  }
}

function nightSkill(game,source,dx,dz,center,hit,release,linked) {
  const {hero:h,weapon:arm,view}=game;
  const tint=arm.tone;
  const shock=(p,r,effect='void')=>view.threatImpact({...p,kind:'circle',radius:r,tint,effect,pattern:'burst'});
  const each=(p,r,fn)=>{for(const foe of active(game)) if(distance(foe,p)<r+hitMargin(foe,.54,.15)) fn(foe);};
  switch (arm.id) {
    case 'reaper':
      release(()=>{
        const p=linked?center:source;
        view.vortex(p.x,p.z,3.92,tint);
        each(p,4.15,foe=>hit(foe,.55,source,-2.42));
      },.015);
      release(()=>{
        const p={x:h.x,z:h.z};
        view.slash(p.x,p.z,dx,dz,tint,4.15,true,-1,.86);
        each(p,4.38,foe=>hit(foe,(linked?1.37:1.10)+(1-Math.min(1,foe.hp/(foe.spec?.hp??foe.hp)))*.73,p,1.31));
      },.30);
      break;
    case 'bell':
      for(let i=0;i<3;i++) release(()=>{
        const radius=1.67+i*.78;
        view.sealFx(center.x,center.z,tint,radius,.52);
        view.shock(center.x,center.z,tint,radius,.70);
        each(center,radius,foe=>{
          if(linked&&i===2&&distance(center,foe)<1.26){hit(foe,1.36,center,1.32);return;}
          if(hit(foe,i===0?.90:.77,center,i===2?1.47:.27)) foe.chill=Math.max(foe.chill,1.5+i*.4);
        });
      },.01+i*.23);
      break;
    case 'fangs':
      if (!linked) {
        h.rolling=h.rollDuration=.29;h.rollX=dx;h.rollZ=dz;h.rollSpeed=h.spellRadius/.29;
        h.rush=new Set();h.invulnerable=Math.max(h.invulnerable,.35);
      }
      for(const [i,side] of (linked?[-1,1]:[1]).entries()) release(()=>{
        const p=linked?center:{x:h.x,z:h.z};
        const [nx,nz]=linked?turned(dx,dz,side*.88):[-dx,-dz];
        const from={x:p.x-nx*1.35,z:p.z-nz*1.35};
        view.motion.rush(from,p,tint);
        view.slash(p.x,p.z,nx,nz,tint,3.43,true,side,.69);
        for(const foe of arcTargets(active(game),p,nx,nz,2.80,1.37,true)) hit(foe,linked?.92:1.14,p,.95);
      },linked?.025+i*.20:.29);
      break;
    case 'cannon': {
      const bursts=linked?2:3;
      for(let i=0;i<bursts;i++) {
        const offset=linked?0:(i-1)*1.24;
        const p={x:center.x-dz*offset,z:center.z+dx*offset};
        release(()=>{
          const {origin,dx,dz,reach}=game.aimedWeaponShot(p);
          const travel=Math.max(.05,reach/31);
          view.motion.shell(origin,dx,dz,reach,tint,travel,true);
          game.schedule(travel,()=>{
            const radius=linked?2.49+i*.49:2.13;
            shock(p,radius,'fire');
            each(p,radius,foe=>hit(foe,linked?1.27:.88,p,linked?1.05:.65));
          });
        },i*.22);
      }
      break;
    }
  }
}

export function invokeArm(game,input,aim=null) {
  const {hero:h,view,weapon:arm}=game;
  const [dx,dz]=aim?[aim.dx,aim.dz]:game.aim(input,Math.max(h.reach+.8,h.spellRadius+.55));
  const origin={x:h.x,z:h.z};
  const range=h.spellRadius, power=h.spellDamage;
  const target=()=>aim?.center??targetCenter(game,dx,dz,range);
  h.dx=dx; h.dz=dz;
  if (Math.abs(dx)>.12) h.face=Math.sign(dx);
  h.attackAge=0;
  if(arm.spell){
    const center=target();
    game.bound(center);
    castRelic(game,origin,dx,dz,center,power,range);
    return;
  }
  nativeRelicSignature(view,arm,origin,target(),Math.atan2(dz,dx));
  const strike=(foe,amount,point,force)=>game.hit(foe,amount,point,force,arm.tone,undefined,undefined,'skill');
  switch (arm.id) {
    case 'tiger':
      h.rolling=.35;
      h.rollDuration=.35;
      h.rollX=dx; h.rollZ=dz;
      h.rollSpeed=range/.35;
      h.invulnerable=Math.max(h.invulnerable,.42);
      h.attackAge=1; h.slash=null;
      h.rush=new Set();
      view.shock(h.x,h.z,arm.tone,1.67,.78);
      view.sealFx(h.x,h.z,arm.tone,1.24,.38);
      break;
    case 'dragon': {
      const landing=target();
      const struck=new Set();
      for (let pulse=0;pulse<3;pulse++) {
        game.schedule(.09+pulse*.27,()=>{
          const enemies=active(game);
          const focus=closest(enemies.filter(foe=>!struck.has(foe)),landing,range*.68)
            || closest(enemies,landing,range*.68) || landing;
          struck.add(focus);
          dragonRelicSeal(view,arm,focus,pulse);
          view.bolt(point(focus,7.0),point(focus,.28),arm.tone,2.45);
          view.shock(focus.x,focus.z,arm.tone,range*.31,.84);
          view.sealFx(focus.x,focus.z,arm.tone,range*.28,.56);
          for (const foe of enemies) {
            if (distance(foe,focus)<range*.31+hitMargin(foe,.25,.25)) strike(foe,power,focus,.71);
          }
        });
      }
      break;
    }
    case 'phoenix':
      for (let pulse=0;pulse<3;pulse++) {
        game.schedule(.02+pulse*.19,()=>{
          view.wave(origin.x,origin.z,dx,dz,range,arm.tone,true,'fire');
          for (const foe of lineTargets(active(game),origin,dx,dz,range,1.17)) {
            if(strike(foe,power,origin,.65))foe.exposed=Math.max(foe.exposed,3.3);
          }
        });
      }
      break;
    case 'turtle':
      h.ward=3;
      h.linkWard=false;
      view.shock(h.x,h.z,arm.tone,range,.76);
      view.sealFx(h.x,h.z,arm.tone,range*.92,.67);
      for (const foe of active(game)) {
        if (distance(h,foe)<range+hitMargin(foe,.22,.22)) {
          if(strike(foe,power*.72,h,.97))foe.chill=Math.max(foe.chill,2.6);
        }
      }
      break;
    case 'qilin': {
      const center=target();
      game.bound(center);
      h.surge=2.6;
      for (let pulse=0;pulse<5;pulse++) {
        game.schedule(.05+pulse*.47,()=>{
          const radius=range*.76;
          view.vortex(center.x,center.z,radius,arm.tone);
          for (const foe of active(game)) {
            const d=distance(foe,center);
            if (d>radius+hitMargin(foe,.23,.23)) continue;
            strike(foe,power,center,-2.25);
            foe.chill=Math.max(foe.chill,.55);
          }
        });
      }
      break;
    }
    case 'flameblade': {
      const center=target();
      game.bound(center);
      for (let pulse=0;pulse<3;pulse++) {
        const angle=pulse*Math.PI*2/3;
        const point={x:center.x+Math.cos(angle)*.8,z:center.z+Math.sin(angle)*.8};
        const fallTime=.12+pulse*.24;
        view.motion.bladefall(point.x,point.z,arm.tone,fallTime,pulse);
        flameRelicDescent(view,arm,point,fallTime,pulse);
        game.schedule(fallTime,()=>{
          view.threatImpact({...point,kind:'circle',radius:2.52,tint:arm.tone,effect:'fire',pattern:'burst'});
          for (const enemy of active(game)) if (distance(enemy,point)<2.52+hitMargin(enemy,.17,.17)) strike(enemy,power,point,.87);
        });
      }
      break;
    }
    case 'stormbow':
      view.thrust(origin.x,origin.z,dx,dz,range,arm.tone,true);
      for (const enemy of lineTargets(active(game),origin,dx,dz,range,1.03)) strike(enemy,power*.84,origin,.42);
      for (let pulse=1;pulse<=4;pulse++) {
        const spot={x:origin.x+dx*range*pulse*.22,z:origin.z+dz*range*pulse*.22};
        game.schedule(pulse*.13,()=>{
          view.bolt(point(spot,6.7),point(spot,.22),arm.tone,1.95);
          view.shock(spot.x,spot.z,arm.tone,1.84,.61);
          if (pulse===4) view.sealFx(spot.x,spot.z,arm.tone,2.02,.55);
          for (const enemy of active(game)) if (distance(spot,enemy)<2.05) strike(enemy,power,spot,.43);
        });
      }
      break;
    case 'windhalberd':
      for (let pulse=0;pulse<3;pulse++) game.schedule(.07+pulse*.24,()=>{
        view.vortex(h.x,h.z,range,arm.tone);
        for (const enemy of active(game)) {
          if (distance(h,enemy)<range+hitMargin(enemy,.26,.26)) strike(enemy,power,h,pulse===2?2.54:.95);
        }
      });
      break;
    case 'frostlute': {
      const center=target();
      game.bound(center);
      for (let pulse=0;pulse<3;pulse++) game.schedule(.12+pulse*.42,()=>{
        view.sealFx(center.x,center.z,arm.tone,2.12+pulse*.24,.52);
        view.threatImpact({...center,kind:'circle',radius:2.76+pulse*.23,tint:arm.tone,effect:'ice',pattern:'icicles'});
        for (const enemy of active(game)) {
          if (distance(center,enemy)>2.95+pulse*.23) continue;
          enemy.chill=Math.max(enemy.chill,3.2);
          strike(enemy,power,center,.44);
        }
      });
      break;
    }
    case 'chakra':
      for (let pulse=0;pulse<3;pulse++) game.schedule(.08+pulse*.27,()=>{
        const radius=range*(1-pulse*.25);
        view.sealFx(origin.x,origin.z,arm.tone,radius*.76,.49);
        view.threatImpact({...origin,kind:'ring',radius,width:radius*.38,tint:arm.tone,effect:'gold',pattern:'ring'});
        for (const enemy of active(game)) {
          const gap=distance(origin,enemy);
          if (gap<radius+.34 && (pulse===2||gap>radius*.62)) strike(enemy,power,origin,-1.05);
        }
      });
      break;
    default:
      nightSkill(game,origin,dx,dz,target(),(foe,n,from,force)=>strike(foe,power*n,from,force),
        (fn,delay)=>game.schedule(.05+delay,fn),false);
  }
}

function resonanceTarget(game,unit) {
  return unit.kind!=='arenaAnchor'&&unit.kind!=='breakable'&&unit.hp>0&&!unit.possessed&&unit.age>=.23&&unit.phaseGuard<=0
    && !(game.bossArena?.boss===unit&&game.bossArena.locked);
}

function jumpTarget(game,seen,from,range,longJump=false) {
  const targets=game.enemies.filter(unit=>!seen.has(unit)&&resonanceTarget(game,unit));
  if (!longJump) return closest(targets,from,range);
  let chosen, distanceSoFar=0;
  for (const unit of targets) {
    const gap=distance(from,unit);
    if (gap<=range&&gap>distanceSoFar) {
      chosen=unit;
      distanceSoFar=gap;
    }
  }
  return chosen;
}

function frostLance(game,center,power,fusion) {
  const {view}=game;
  const radius=2.17+fusion.rank*.31;
  view.sealFx(center.x,center.z,fusion.tint,radius*.90,.57);
  view.threatImpact({...center,kind:'circle',radius,tint:fusion.tint,effect:'ice',pattern:'icicles'});
  game.audio.weave(fusion.id);
  for (const unit of game.enemies) {
    if (!resonanceTarget(game,unit)||distance(unit,center)>radius+hitMargin(unit,.40)) continue;
    if (!game.hit(unit,power*(.30+fusion.rank*.06),center,.26,fusion.tint,'light',undefined,'blessing')||unit.hp<=0||unit.phaseGuard>0) continue;
    unit.chill=Math.max(unit.chill,1.85+fusion.rank*.28);
    if (unit.kind==='boss') continue;
    unit.frozen=Math.max(unit.frozen??0,.47+fusion.rank*.23);
    unit.kx=unit.kz=0;
    if (unit.attack) unit.attack.interrupted=true;
    unit.attack=unit.motion=null;
  }
}

function railCut(game,from,to,power,fusion,first,last) {
  const reach=distance(from,to);
  if (reach<.15) return;
  const dx=(from.x-to.x)/reach,dz=(from.z-to.z)/reach;
  game.view.wave(to.x,to.z,dx,dz,reach,fusion.tint,true);
  game.audio.weave(fusion.id);
  for (const unit of lineTargets(game.enemies,to,dx,dz,reach,.39+fusion.rank*.12)) {
    if (unit===first||unit===last||!resonanceTarget(game,unit)) continue;
    game.hit(unit,power*(.43+fusion.rank*.09),to,.75,fusion.tint,undefined,undefined,'blessing');
  }
}

export function dischargeFusion(game,attacker,fusion) {
  const {hero:h,view}=game;
  const foes=game.enemies.filter(unit=>resonanceTarget(game,unit));
  const target=foes.includes(attacker)&&distance(h,attacker)<8.0?attacker:closest(foes,h,4.6);
  if (!target) return;
  const from={x:h.x,z:h.z};
  const seen=new Set();
  game.audio.weave(fusion.id);
  const arc=(origin,unit,index)=>{
    if (!resonanceTarget(game,unit)) return;
    seen.add(unit);
    const spot={x:unit.x,z:unit.z};
    view.bolt(point(origin,.85),point(unit,.62),fusion.tint,1.70-index*.21);
    view.shock(spot.x,spot.z,fusion.tint,.83,.55);
    game.hit(unit,h.spellDamage*(index===0?.87:.54),origin,.64,fusion.tint,undefined,undefined,'blessing');
    if (index>=Math.min(2,fusion.rank)) return;
    game.schedule(.11,()=>{
      const next=jumpTarget(game,seen,spot,3.54);
      if (next) arc(spot,next,index+1);
    });
  };
  arc(from,target,0);
}

function linkedResonance(game,power,tier,fusion) {
  const {view,weapon:arm}=game;
  let spent=false;
  return (unit,source)=>{
    if (spent||unit.kind==='arenaAnchor'||unit.kind==='breakable') return;
    spent=true;
    const target={x:unit.x,z:unit.z};
    const seed=arm.id==='flameblade'?{x:source.x,z:source.z}:target;
    const recipe=fusion?.id;
    const embers=recipe==='emberbolt';
    const echoes=embers?Math.max(tier.fire,tier.thunder):linkResonances.fire.echoes[tier.fire];
    if (recipe==='frostlance'&&arm.id!=='qilin') game.schedule(.06,()=>frostLance(game,target,power,fusion));
    if (recipe==='firewhirl'||recipe==='steam') game.schedule(.075,()=>{
      const radius=2.35+fusion.rank*.24;
      if (recipe==='firewhirl') view.vortex(seed.x,seed.z,radius,fusion.tint);
      else {
        view.shock(seed.x,seed.z,fusion.tint,radius,.69);
        view.spark(seed.x,.50,seed.z,0xe8efeb,15,.72,'water');
      }
      game.audio.weave(recipe);
      for (const foe of game.enemies) {
        if (!resonanceTarget(game,foe)||distance(foe,seed)>radius+.15) continue;
        if (recipe==='firewhirl') game.hit(foe,power*.27,seed,-2.36,fusion.tint,'light',undefined,'blessing');
        else {
          const chilled=foe.chill>0;
          if (game.hit(foe,power*(chilled?.67:.27),seed,.45,fusion.tint,'light',undefined,'blessing')) {
            foe.exposed=Math.max(foe.exposed,1.65+fusion.rank*.35);
            if (chilled) view.spark(foe.x,.58,foe.z,0xc6eff5,9,.87,'ice');
          }
        }
      }
    });
    if (echoes) {
      const lit=new Set([unit]), burns=new Map();
      const blast=(spot,index)=>{
        const next=closest(game.enemies.filter(foe=>!lit.has(foe)&&resonanceTarget(game,foe)),spot,embers?3.52+fusion.rank*.21:3.40);
        if (next) lit.add(next);
        const center=next?{x:next.x,z:next.z}:spot;
        const tint=embers?fusion.tint:0xff945c;
        const radius=arm.id==='flameblade'?2.34:1.92;
        const gap=distance(spot,center);
        if (embers&&next) {
          view.bolt(point(spot,.80),point(center,.60),tint,1.94);
          view.spark(center.x,.55,center.z,0xffc78a,7,.81,'fire');
        } else if (gap>.07) view.wave(spot.x,spot.z,(center.x-spot.x)/gap,(center.z-spot.z)/gap,gap,tint,false,'fire');
        if (embers) game.audio.weave(recipe,index);
        view.threatImpact({...center,kind:'circle',radius,tint,effect:'fire',pattern:'burst'});
        for (const foe of game.enemies) {
          const count=burns.get(foe)??0;
          if (count>=2||!resonanceTarget(game,foe)||distance(center,foe)>radius+.17) continue;
          const strike=(arm.id==='flameblade'?.54:.43)+(embers&&foe===next?.13+fusion.rank*.045:0);
          if (game.hit(foe,power*strike*(count?.66:1),center,.45,tint,undefined,undefined,'blessing')) burns.set(foe,count+1);
        }
        if (index+1<echoes) game.schedule(.17,()=>blast(center,index+1));
      };
      game.schedule(.16,()=>blast(seed,0));
    }
    const hops=arm.id==='stormbow'||embers?0:linkResonances.thunder.hops[tier.thunder];
    if (hops) {
      const struck=new Set([unit]);
      const jump=(from,remaining)=>{
        const next=jumpTarget(game,struck,from,linkResonances.thunder.range[tier.thunder],recipe==='rail'&&remaining===hops);
        if (!next) return;
        struck.add(next);
        const tint=0x9bdcff;
        const spot={x:next.x,z:next.z};
        view.bolt(point(from,.84),point(next,.71),tint,1.55);
        view.spark(next.x,.72,next.z,tint,6,.75);
        game.hit(next,power*.52,from,.35,tint,undefined,undefined,'blessing');
        if (recipe==='rail'&&remaining===hops) railCut(game,from,spot,power,fusion,unit,next);
        if (remaining>1) game.schedule(.10,()=>jump(spot,remaining-1));
      };
      game.schedule(.10,()=>jump(target,hops));
    }
  };
}

export function invokeLinkedArm(game,link,wind,fusion,perform) {
  const {hero:h,view,weapon:arm}=game;
  const {tone}=arm;
  const marks=link.contacts;
  const origin={x:h.x,z:h.z};
  const live=unit=>unit.hp>0&&unit.phaseGuard<=0&&game.enemies.includes(unit);
  const primary=marks.find(mark=>mark.kind==='break'&&live(mark.unit))
    ??marks.find(mark=>live(mark.unit))??marks[0];
  const focus=()=>live(primary.unit)&&distance(primary.unit,primary)<3.6?primary.unit:primary;
  const toward=(from,to)=>{
    const d=distance(from,to);
    return d>.09?[(to.x-from.x)/d,(to.z-from.z)/d]:[link.dx,link.dz];
  };
  const [dx,dz]=toward(origin,focus());
  if(arm.id==='tiger')perform([dx,dz]);
  else game.schedule(wind,()=>perform([dx,dz]));
  h.dx=dx; h.dz=dz;
  if (Math.abs(dx)>.12) h.face=Math.sign(dx);
  h.attackAge=0;
  const power=h.spellDamage, range=h.spellRadius;
  const tier=h.resonance;
  const resonates=tier.fire||(tier.thunder&&arm.id!=='stormbow')||fusion?.id==='frostlance';
  const connect=resonates?linkedResonance(game,power,tier,fusion):null;
  const hit=(unit,scale,source,force,category='link')=>{
    const landed=game.hit(unit,power*scale,source,force,tone,undefined,undefined,category);
    if (landed) connect?.(unit,source);
    return landed;
  };
  const release=(callback,after=0)=>game.schedule(wind+after,callback);
  const impact=(center,radius,effect,pattern)=>view.threatImpact({x:center.x,z:center.z,kind:'circle',radius,tint:tone,effect,pattern});
  const area=(center,radius,callback)=>{
    for (const foe of active(game)) if (distance(foe,center)<=radius+hitMargin(foe,.42,.15)) callback(foe);
  };
  if(arm.spell){
    release(()=>{
      const target=focus();
      castRelic(game,origin,dx,dz,{x:target.x,z:target.z},power,range,true,connect);
    });
    return;
  }
  release(()=>nativeRelicSignature(view,arm,origin,focus(),Math.atan2(dz,dx),true));
  switch (arm.id) {
    case 'tiger':
      h.rolling=h.rollDuration=.32;
      h.rollX=dx; h.rollZ=dz;
      h.rollSpeed=Math.min(range,Math.max(3.7,distance(origin,focus())+1.8))/.32;
      h.invulnerable=Math.max(h.invulnerable,.40);
      h.attackAge=1;
      h.rush=new Set();
      h.rushLink={connect};
      view.shock(h.x,h.z,tone,1.55,.76);
      break;
    case 'dragon':
      for (let pulse=0;pulse<3;pulse++) release(()=>{
        const center=focus();
        dragonRelicSeal(view,arm,center,pulse);
        view.bolt(point(center,7),point(center,.28),tone,2.42);
        view.shock(center.x,center.z,tone,1.93,.82);
        area(center,1.95,foe=>hit(foe,foe===primary.unit?1.12:.64,center,.69));
      },pulse*.19);
      break;
    case 'phoenix': {
      const center={x:focus().x,z:focus().z};
      for (let pulse=0;pulse<3;pulse++) release(()=>{
        const [fx,fz]=turned(dx,dz,(pulse-1)*.45);
        const from={x:center.x-fx*2.2,z:center.z-fz*2.2};
        view.wave(from.x,from.z,fx,fz,4.4,tone,true,'fire');
        if (pulse===2) view.shock(center.x,center.z,tone,1.8,.75);
        for (const foe of lineTargets(active(game),from,fx,fz,4.4,.95)) {
          if (hit(foe,1.08,from,.57)) foe.exposed=Math.max(foe.exposed,3.8);
        }
      },pulse*.15);
      break;
    }
    case 'turtle':
      h.ward=4.3+linkResonances.ward.wardTime[tier.ward];
      h.linkWard=true;
      release(()=>{
        const center={x:h.x,z:h.z};
        impact(center,range+.45,'ice','icicles');
        view.sealFx(center.x,center.z,tone,range,.73);
        area(center,range+.45,foe=>{
          if (hit(foe,1.08,center,.94)) foe.chill=Math.max(foe.chill,3.45);
        });
      });
      break;
    case 'qilin': {
      h.surge=2.6;
      let froze=false;
      release(()=>{
        const center=focus();
        const [fx,fz]=toward(h,center);
        const gap=distance(h,center);
        const step=h.rolling>0?0:Math.min(1.56,Math.max(0,gap-1.23));
        for (let i=0;i<4&&step>0;i++) {
          if (game.moveUnit(h,fx*step/4,fz*step/4,.38)<.03) break;
        }
        const from={x:h.x,z:h.z};
        const reach=Math.min(range+1.55,Math.max(2.25,distance(from,center)+.5));
        view.comboTrail(from,fx,fz,reach,tone,{shape:'line',width:.62,pose:'lunge'},true,arm.id);
        for (const foe of lineTargets(active(game),from,fx,fz,reach,.61)) {
          const broken=foe===primary.unit&&primary.kind==='break';
          if (hit(foe,broken?1.70:1.12,from,1.28)&&broken) {
            foe.guardOpen=Math.max(foe.guardOpen,1.62);
            foe.exposed=Math.max(foe.exposed,1.62);
            foe.stun=Math.max(foe.stun,.40);
            const pursuits=linkResonances.wind.pursuit[tier.wind];
            for (let i=0;i<pursuits;i++) game.schedule(.15+i*.17,()=>{
              if (!live(foe)||!resonanceTarget(game,foe)||foe.guardOpen<=0||distance(from,foe)>reach+.9) return;
              const [tx,tz]=toward(from,foe);
              const length=distance(from,foe)+.28;
              const ghost={x:from.x-tz*(i?.28:-.28),z:from.z+tx*(i?.28:-.28)};
              view.comboTrail(ghost,tx,tz,length,0xf6e4b6,{shape:'line',width:.47,pose:'jab'},false,arm.id);
              if (game.hit(foe,power*(tier.wind===1?.57:.70),ghost,.52,0xf6e4b6,'light',undefined,'blessing')) {
                view.spark(foe.x,.91,foe.z,0xffd591,8,.82);
                game.audio.attack(arm.id,2,'release',i);
                if (!froze&&fusion?.id==='frostlance') {
                  froze=true;
                  frostLance(game,{x:foe.x,z:foe.z},power,fusion);
                }
              }
            });
          }
        }
        const swirl={x:center.x,z:center.z};
        for (const delay of [.06,.33]) game.schedule(delay,()=>{
          view.vortex(swirl.x,swirl.z,2.20,tone);
          area(swirl,2.2,foe=>hit(foe,.56,swirl,-1.18));
        });
      });
      break;
    }
    case 'flameblade': {
      const fires=[];
      for (const mark of marks) {
        if (!fires.some(fire=>distance(fire,mark)<1.15)) fires.push(mark);
        if (fires.length>=3) break;
      }
      const touched=new Set();
      fires.forEach((center,index)=>release(()=>{
        const radius=index===0?2.79:2.27;
        view.motion.bladefall(center.x,center.z,tone,.06,index);
        flameRelicDescent(view,arm,center,.06,index);
        impact(center,radius,'fire','burst');
        if (index===0&&fusion?.id==='emberbolt') connect?.(center.unit,center);
        area(center,radius,foe=>{
          if (touched.has(foe)) return;
          if (hit(foe,foe===center.unit?1.58:1.18,center,1.18)) touched.add(foe);
        });
      },index*.08));
      release(()=>{
        impact(primary,2.04,'fire','cinders');
        area(primary,2.10,foe=>hit(foe,.75,primary,.65));
      },.33);
      break;
    }
    case 'stormbow':
      release(()=>{
        const seen=new Set([primary.unit]);
        const maxHops=3+linkResonances.thunder.hops[tier.thunder];
        const jumpRange=linkResonances.thunder.range[tier.thunder]||3.48;
        const chain=(from,foe,hop,previous)=>{
          const end=foe??from;
          if (hop===0) view.bolt(point(end,6.5),point(end,.7),tone,2.53);
          else view.bolt(point(from,.82),point(end,.72),tone,1.69-hop*.15);
          view.shock(end.x,end.z,tone,hop===0?1.32:.77,.59);
          if (foe) hit(foe,Math.max(.53,1.53-hop*.29),from,hop===0?1.07:.48,hop>3?'blessing':'link');
          if (hop===1&&fusion?.id==='rail') railCut(game,from,end,power,fusion,previous,foe);
          if (hop>=maxHops) return;
          const spot={x:end.x,z:end.z};
          game.schedule(.09,()=>{
            const next=jumpTarget(game,seen,spot,jumpRange,fusion?.id==='rail'&&hop===0);
            if (!next) return;
            seen.add(next);
            chain(spot,next,hop+1,foe);
          });
        };
        chain(focus(),live(primary.unit)?primary.unit:null,0);
      });
      break;
    case 'windhalberd':
      release(()=>{
        const center={x:h.x,z:h.z};
        view.vortex(center.x,center.z,range+1.25,tone);
        area(center,range+1.34,foe=>hit(foe,.87,center,-2.52));
      });
      release(()=>{
        const center={x:h.x,z:h.z};
        view.comboTrail(center,dx,dz,range+.71,tone,{shape:'circle',pose:'whirl'},true,arm.id);
        view.shock(center.x,center.z,tone,range+.71,.83);
        area(center,range+.71,foe=>hit(foe,1.46,center,2.38));
      },.29);
      break;
    case 'frostlute': {
      const center={x:focus().x,z:focus().z};
      for (let pulse=0;pulse<2;pulse++) release(()=>{
        const radius=2.18+pulse*.65;
        view.sealFx(center.x,center.z,tone,radius*.88,.55);
        impact(center,radius,'ice','icicles');
        area(center,radius,foe=>{
          if (hit(foe,foe.chill>0?1.36:.77,center,.54)) foe.chill=Math.max(foe.chill,4.3);
        });
      },pulse*.25);
      break;
    }
    case 'chakra':
      release(()=>{
        const center=focus(), end={x:h.x,z:h.z};
        const [fx,fz]=toward(center,end);
        const length=Math.max(.65,distance(center,end));
        view.spinningDisk(center.x,center.z,fx,fz,length,tone,-.42,true);
        for (const foe of lineTargets(active(game),center,fx,fz,length,1.05)) hit(foe,1.28,end,1.26);
        game.schedule(.30,()=>{
          view.shock(end.x,end.z,tone,2.71,.85);
          view.sealFx(end.x,end.z,tone,2.4,.49);
          area(end,2.72,foe=>hit(foe,1.11,end,-.83));
        });
      });
      break;
    default:
      nightSkill(game,origin,dx,dz,{x:focus().x,z:focus().z},hit,release,true);
  }
}

export function rushHit(game,start) {
  const {hero:h,view,weapon:arm}=game;
  const step=distance(h,start);
  view.motion.rush(start,h,arm.tone);
  for (const foe of lineTargets(active(game),start,h.rollX,h.rollZ,step+.27,.86)) {
    if (h.rush.has(foe)) continue;
    h.rush.add(foe);
    if (game.hit(foe,h.spellDamage,start,1.28,undefined,undefined,undefined,h.rushLink?'link':'skill')) h.rushLink?.connect?.(foe,start);
  }
  if (Math.random()<.65) view.spark(h.x,.36,h.z,arm.tone,4,.78);
}

export function finishLinkedRush(game) {
  const {hero:h,view,weapon:arm}=game;
  const center={x:h.x,z:h.z};
  view.comboTrail(center,-h.rollX,-h.rollZ,2.65,arm.tone,{shape:'arc',width:1.45,pose:'return'},true,arm.id);
  view.shock(center.x,center.z,arm.tone,2.05,.65);
  for (const foe of arcTargets(active(game),center,-h.rollX,-h.rollZ,2.65,1.45)) {
    if (game.hit(foe,h.spellDamage*.78,center,1.18,undefined,undefined,undefined,'link')) h.rushLink?.connect?.(foe,center);
  }
}

export function reflectHit(game,attacker) {
  const {hero:h,view,weapon:arm}=game;
  const range=h.spellRadius;
  view.shock(h.x,h.z,arm.tone,range,.85);
  const target=attacker?.hp>0 ? attacker : closest(active(game),h,range+.8);
  if (!target) return;
  view.bolt(point(h,.61),point(target,.77),arm.tone,1.68);
  game.hit(target,h.spellDamage*(h.linkWard?1.60:1.15),h,1.22,undefined,undefined,undefined,h.linkWard?'link':'skill');
  target.chill=h.linkWard?3.45:2.4;
}
