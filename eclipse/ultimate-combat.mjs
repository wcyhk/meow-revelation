const tau=Math.PI*2;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const position=({x,z})=>({x,z});
const lift=(p,y)=>({x:p.x,y,z:p.z});
const along=(p,dx,dz,d)=>({x:p.x+dx*d,z:p.z+dz*d});
const ultimateAssets={
  flameblade:'fire-explosion',tiger:'comic-ink-arcs',dragon:'thunder-strike',phoenix:'flame-surge',
  turtle:'ice-shatter',qilin:'golden-chain-rain',stormbow:'thunder-strike',windhalberd:'spatial-sweep',
  frostlute:'frost-lance-rain',chakra:'astral-convergence',reaper:'binding-curse',bell:'shockwave',
  fangs:'darkchain-detonation',cannon:'billowing-airburst',
};

function bearing(a,b,fallback=[0,-1]) {
  const length=distance(a,b);
  return length>.06?[(b.x-a.x)/length,(b.z-a.z)/length]:fallback;
}

function valid(game,unit) {
  return unit.hp>0&&unit.age>=.23&&unit.phaseGuard<=0&&!(game.bossArena?.boss===unit&&game.bossArena.locked);
}

function nearby(game,from,limit,seen) {
  let next;
  for (const unit of game.enemies) {
    if (seen?.has(unit)||!valid(game,unit)) continue;
    const gap=distance(from,unit);
    if (gap>limit) continue;
    next=unit;
    limit=gap;
  }
  return next;
}

function lockIce(unit,duration) {
  if (unit.hp<=0||unit.phaseGuard>0) return;
  unit.chill=Math.max(unit.chill,2.35);
  if (unit.kind==='boss') return;
  unit.frozen=Math.max(unit.frozen??0,duration);
  unit.kx=unit.kz=0;
  if (unit.attack) unit.attack.interrupted=true;
  unit.attack=unit.motion=null;
}

function field(game,center,life,advance,finish) {
  const effect={...center,age:0,life,advance,finish,alive:true,pulse:0};
  game.ultimateFields.push(effect);
  return effect;
}

export function updateUltimates(game,dt) {
  for (const effect of game.ultimateFields) {
    effect.age+=dt;
    effect.advance(effect,dt);
    if (effect.age>=effect.life) {
      effect.alive=false;
      effect.finish?.(effect);
    }
  }
  if (game.ultimateFields.some(effect=>!effect.alive)) game.ultimateFields=game.ultimateFields.filter(effect=>effect.alive);
}

export function clearUltimates(game) {
  for (const effect of game.ultimateFields) effect.alive=false;
  game.ultimateFields.length=0;
}

export function launchUltimate(game,link,wind,rite) {
  const {view,hero:h}=game;
  const mark=link.contacts.find(m=>m.kind==='break'&&valid(game,m.unit))??link.contacts.find(m=>valid(game,m.unit))??link.contacts[0];
  const here=position(h);
  const [dx,dz]=bearing(here,mark,[link.dx,link.dz]);
  const angle=Math.atan2(dz,dx);
  h.dx=dx;h.dz=dz;h.attackAge=0;
  if (Math.abs(dx)>.12) h.face=Math.sign(dx);
  const {tint}=rite;
  const power=h.spellDamage;
  const release=(fn,delay=0)=>game.schedule(wind+delay,fn);
  const hit=(unit,scale,from,force=1,weight)=>game.hit(unit,power*scale,from,force,tint,weight,undefined,'link');
  const spell=(asset,shape,from,radius,options={})=>view.libraryCast?.(asset,shape,from,radius,tint,
    game.weapon?.element??game.weapon?.effect,options);
  const rune=(asset,center,radius,volume)=>spell(asset,'area',center,radius,
    {follow:volume,active:()=>volume.alive,duration:volume.life});
  const disk=(center,radius,fn,low=0)=>{
    spell(ultimateAssets[rite.weapon],'area',center,radius,{primary:radius>1.95,duration:.72});
    for (const unit of game.enemies) {
      if (!valid(game,unit)) continue;
      const gap=distance(center,unit);
      if (gap<=radius+(unit.kind==='boss'?.52:.18)&&gap>=low) fn(unit);
    }
  };
  const beam=(from,to,width,fn,start=-.22,draw=true)=>{
    if(draw)spell(null,'line',lift(from,.62),width,{target:lift(to,.62),duration:.61});
    const reach=distance(from,to);
    const [nx,nz]=bearing(from,to);
    for (const unit of game.enemies) {
      if (!valid(game,unit)) continue;
      const x=unit.x-from.x,z=unit.z-from.z,margin=unit.kind==='boss'?.61:.18;
      const on=x*nx+z*nz;
      if (on>=start-margin&&on<=reach+margin&&Math.abs(z*nx-x*nz)<width+margin) fn(unit);
    }
  };
  const sound=(index=0)=>{
    if(index===0){
      const element=rite.weapon==='flameblade'||rite.weapon==='phoenix'?'fire':
        rite.weapon==='turtle'||rite.weapon==='frostlute'?'ice':
        ['dragon','stormbow','chakra'].includes(rite.weapon)?'lightning':'light';
      view.feedback.surge(element,h,1);
    }
    game.audio.ultimate(rite.skin,index);
  };
  const focus=()=>valid(game,mark.unit)&&distance(mark,mark.unit)<4?position(mark.unit):position(mark);

  switch (rite.weapon) {
    case 'flameblade':
      release(()=>{
        // Fire starts at the cut, so a target killed by the finisher still leaves a live ember.
        const seed=position(mark), life=2.48;
        let target=valid(game,mark.unit)?mark.unit:null;
        let vx=dx*2.9,vz=dz*2.9;
        const cyclone=field(game,seed,life,(f,dt)=>{
          if (!target||!valid(game,target)||distance(f,target)>10.5) target=nearby(game,f,10.5);
          const gap=target?distance(f,target):0;
          const [tx,tz]=target?bearing(f,target,[0,0]):[0,0];
          const speed=Math.min(7.3,gap*4.1);
          const curve=1-Math.exp(-dt*8.3);
          vx+=(tx*speed-vx)*curve;vz+=(tz*speed-vz)*curve;
          f.x+=vx*dt;f.z+=vz*dt;game.bound(f);
          if (f.age>=f.pulse) {
            f.pulse+=.32;
            const origin=position(f);
            disk(origin,1.82,foe=>hit(foe,.30,origin,-.59,'light'));
          }
        },f=>{
          const center=position(f);
          disk(center,2.72,foe=>hit(foe,1.25,center,1.66,'heavy'));
          sound(2);
        });
        rune('lightning-fire-tornado',seed,1.82,cyclone);
        sound();
      });
      break;

    case 'tiger':
      release(()=>{
        const first=focus();
        const visited=new Set();
        const leap=(from,index)=>{
          const foe=index===0&&valid(game,mark.unit)?mark.unit:nearby(game,from,4.7,visited);
          if (!foe&&index>0) return;
          if (foe) visited.add(foe);
          const to=foe?position(foe):first;
          spell('soul-siphon','line',lift(from,.66),.54,{target:lift(to,.66),primary:false,duration:.42});
          disk(to,1.60,unit=>hit(unit,.76,to,.71));
          if (index<2) game.schedule(.17,()=>leap(to,index+1));
        };
        leap(here,0);
        game.schedule(.59,()=>{
          disk(first,2.35,unit=>hit(unit,1.44,first,1.54,'heavy'));
          sound(2);
        });
        sound();
      });
      break;

    case 'dragon': {
      const center=focus();
      const vertices=Array.from({length:3},(_,i)=>{
        const a=angle+i*tau/3;
        const node=along(center,Math.cos(a),Math.sin(a),2.60);
        game.bound(node);
        return node;
      });
      vertices.forEach((p,i)=>release(()=>{
        const q=vertices[(i+1)%3];
        beam(p,q,.79,unit=>hit(unit,.78,p,.43));
        disk(p,1.03,unit=>hit(unit,.38,p,.22));
        sound(i);
      },i*.19));
      release(()=>{
        disk(center,3.05,unit=>hit(unit,1.56,center,-.85,'heavy'));
      },.66);
      break;
    }

    case 'phoenix': {
      const center=focus();
      release(()=>{
        const struck=new Set();
        for (const sign of [-1,1]) {
          const a=angle+sign*.48;
          const nx=Math.cos(a),nz=Math.sin(a);
          const from=along(center,-nx,-nz,2.64),end=along(center,nx,nz,3.19);
          beam(from,end,1.22,unit=>{
            if (struck.has(unit)) return;
            struck.add(unit);
            if (hit(unit,1.32,from,.75)) unit.exposed=Math.max(unit.exposed,2.25);
          });
        }
        sound();
      });
      release(()=>{
        const home=position(h),[nx,nz]=bearing(center,home);
        const turn=along(center,-nx,-nz,1.65);
        let healed=false;
        beam(turn,home,1.40,unit=>{healed=hit(unit,1.19,turn,.83)||healed;});
        if (healed) h.hp=Math.min(h.maxHp,h.hp+h.maxHp*.10);
        if(healed)spell('healing-field','area',home,1.36,{primary:false,duration:.43});
        sound(2);
      },.49);
      break;
    }

    case 'turtle':
      release(()=>{
        const life=1.91;
        h.ward=Math.max(h.ward,5.6);
        h.linkWard=true;
        const frost=field(game,h,life,(f)=>{
          f.x=h.x;f.z=h.z;
          if (f.age>=f.pulse) {
            f.pulse+=.43;
            const origin=position(f);
            disk(origin,2.46,unit=>{if (hit(unit,.31,origin,.42,'light')) unit.chill=Math.max(unit.chill,1.45);});
          }
        },f=>{
          const origin=position(f);
          disk(origin,3.1,unit=>{if (hit(unit,1.30,origin,1.15,'heavy')) lockIce(unit,.87);});
          sound(2);
        });
        rune('ice-shield-study',h,2.46,frost);
        sound();
      });
      break;

    case 'qilin': {
      let center;
      for (const [i,offset] of [-.71,.71,0].entries()) release(()=>{
        center??=focus();
        const nx=Math.cos(angle+offset),nz=Math.sin(angle+offset);
        const from=along(center,-nx,-nz,3.85),end=along(center,nx,nz,1.85);
        if(i===2)spell('golden-chain-rain','area',center,1.9,{primary:false,duration:.52});
        beam(from,end,i===2?.96:.72,unit=>{
          if (hit(unit,i===2?1.72:.64,from,i===2?1.7:.18,i===2?'heavy':'light')&&i===2&&unit===mark.unit&&mark.kind==='break') {
            unit.exposed=Math.max(unit.exposed,2.65);
            unit.guardOpen=Math.max(unit.guardOpen,2.65);
          }
        });
        sound(i);
      },i*.19);
      break;
    }

    case 'stormbow': {
      const reach=Math.min(10.8,h.spellRadius+1.15);
      for (const [index,spread] of [-.22,0,.22].entries()) {
        const nx=Math.cos(angle+spread),nz=Math.sin(angle+spread);
        const end=along(here,nx,nz,reach);
        game.bound(end);
        release(()=>{
          const {origin,dx:fx,dz:fz,reach:length}=game.aimedWeaponShot(end);
          const travel=Math.max(.04,length/49);
          const landing=along(origin,fx,fz,length);
          spell('electric-magic-arrow-strike','projectile',origin,.74,{target:lift(landing,.72),travelSeconds:travel});
          sound(index);
          const pierced=new Set();
          for (let segment=1;segment<=3;segment++) game.schedule(travel*segment/3,()=>{
            beam(origin,along(origin,fx,fz,length*segment/3),.62,unit=>{
              if (!pierced.has(unit)&&hit(unit,.93,origin,.44)) pierced.add(unit);
            },(segment-1)*length/3,false);
          });
          game.schedule(travel+.14,()=>{
            const star=nearby(game,landing,2.1),p=star?position(star):landing;
            disk(p,1.72,unit=>hit(unit,.94,p,.83));
          });
        },index*.075);
      }
      break;
    }

    case 'windhalberd': {
      const center=focus();
      const pass=(nx,nz,last)=>{
        const from=along(center,-nx,-nz,4.1),to=along(center,nx,nz,4.1);
        beam(from,to,last?1.51:1.65,unit=>hit(unit,last?1.70:.92,center,last?2.48:-2.65,last?'heavy':'light'));
        sound(last?2:0);
      };
      release(()=>pass(dx,dz,false));
      release(()=>pass(-dz,dx,true),.39);
      break;
    }

    case 'frostlute': {
      const center=focus();
      for (let i=0;i<3;i++) release(()=>{
        const radius=1.66+i*1.13;
        disk(center,radius,unit=>{
          const chilled=unit.chill>0;
          if (!hit(unit,i===2?(chilled?1.42:1.06):.52,center,.55,i===2?'heavy':'light')) return;
          if (i===2) lockIce(unit,.92);
          else unit.chill=Math.max(unit.chill,2.0);
        },i===1?.85:0);
        sound(i);
      },i*.23);
      break;
    }

    case 'chakra':
      release(()=>{
        const center=focus(),life=1.58;
        const lastHit=new Map();
        for (const [index,side] of [-1,1].entries()) {
          const orbit=field(game,center,life,(f)=>{
            const a=angle+index*Math.PI+f.age*side*5.6;
            const radius=Math.sin(Math.PI*Math.min(1,f.age/f.life))*.67+2.24;
            f.x=center.x+Math.cos(a)*radius;f.z=center.z+Math.sin(a)*radius;game.bound(f);
            if (f.age>=f.pulse) {
              f.pulse+=.10;
              const p=position(f);
              disk(p,1.2,unit=>{
                if (game.t-(lastHit.get(unit)??-1)<.31) return;
                if (hit(unit,.52,p,.49,'light')) lastHit.set(unit,game.t);
              });
            }
          },()=>{
            if (index!==1) return;
            disk(center,3.48,unit=>hit(unit,1.53,center,-.71,'heavy'));
            sound(2);
          });
          const start=along(center,Math.cos(angle+index*Math.PI),Math.sin(angle+index*Math.PI),2.24);
          Object.assign(orbit,start);
          rune('energy-vortex',start,1.11,orbit);
        }
        sound();
      });
      break;

    case 'reaper': {
      const center=focus();
      for(let i=0;i<3;i++) release(()=>{
        disk(center,3.33,unit=>hit(unit,.34,center,-1.58,'light'));
        if(!i)sound();
      },i*.145);
      release(()=>{
        disk(center,3.34,unit=>hit(unit,unit.hp<unit.spec.hp*.35?2.22:1.36,center,1.23,'heavy'));
        sound(2);
      },.57);
      break;
    }

    case 'bell': {
      const center=focus();
      for(let i=0;i<3;i++) release(()=>{
        const radius=4.72-i*1.21;
        disk(center,radius,unit=>{
          if(!hit(unit,i===2?1.43:.52,center,i===2?1.23:-.77,i===2?'heavy':'light'))return;
          if(i===2)lockIce(unit,.93);else unit.chill=Math.max(unit.chill,1.67);
        });
        sound(i);
      },i*.24);
      break;
    }

    case 'fangs': {
      const center=focus();
      for(const [i,side] of [-1,1].entries()) release(()=>{
        const a=angle+side*.84,nx=Math.cos(a),nz=Math.sin(a);
        const from=along(center,-nx,-nz,3.45),to=along(center,nx,nz,3.45);
        beam(from,to,1.0,unit=>hit(unit,1.02,center,.32));
        sound(i);
      },i*.15);
      release(()=>{
        const struck=new Set();
        for(let i=0;i<4;i++){
          const a=angle+i*tau/4,nx=Math.cos(a),nz=Math.sin(a);
          beam(center,along(center,nx,nz,3.36),.74,unit=>{if(!struck.has(unit)){struck.add(unit);hit(unit,1.31,center,1.17,'heavy');}});
        }
        sound(2);
      },.38);
      break;
    }

    case 'cannon': {
      const center=focus();
      release(()=>{
        const {origin,reach}=game.aimedWeaponShot(center);
        const flight=Math.max(.08,reach/28);
        spell('fireball','projectile',origin,1.15,{target:lift(center,.40),travelSeconds:flight});
        sound();
        game.schedule(flight,()=>{
          disk(center,3.28,unit=>hit(unit,.85,center,-1.91));
          game.schedule(.36,()=>{
            const struck=new Set();
            for(let i=0;i<5;i++){
              const a=angle+i*tau/5,nx=Math.cos(a),nz=Math.sin(a);
              beam(center,along(center,nx,nz,4.45),.88,unit=>{if(!struck.has(unit)){struck.add(unit);hit(unit,1.56,center,1.40,'heavy');}});
            }
            sound(2);
          });
        });
      });
      break;
    }
  }
}
