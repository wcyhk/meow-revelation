import {local} from './journey-copy.mjs';

const melee=new Set(['line','arc','cleave','circle']);
const shafts=new Set(['spear','halberd','trident','scythe','staff','polearm']);
const flying=new Set(['arrow','round','bolt','wave','fan','chain','disk']);
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

export function handlingMove(game,move,h,dx,dz){
  const shape=move.shape;
  const form=game.weapon.form;
  const running=h.combo===1&&Math.hypot(h.vx,h.vz)>h.moveSpeed*.67&&h.vx*dx+h.vz*dz>h.moveSpeed*.20;
  if(game.isBlocked&&shafts.has(form)&&melee.has(shape)){
    const crowded=game.isBlocked({x:h.x+dx*1.11,z:h.z+dz*1.11},.21)||
      shape!=='line'&&[-1,1].some(side=>game.isBlocked({x:h.x-dz*side*.82,z:h.z+dx*side*.82},.15));
    if(crowded)return {...move,shape:'line',width:Math.min(.53,move.width),reach:move.reach*.79,
      wind:move.wind*.79,step:0,wallThrust:true};
  }
  if(!running)return move;
  if(flying.has(shape))return {...move,step:0,wind:move.wind*1.12,travelGrip:true};
  return {...move,step:Math.max(.24,move.step+.28),wind:move.wind*.92,force:move.force*1.12,travelGrip:true};
}

export function movementWhileAiming(move,age,firstHit,third){
  if(age>=firstHit)return age<.18?.65:1;
  if(move&&(flying.has(move.shape)))return move.shape==='arrow'?.62:move.shape==='chain'?.56:.45;
  return third?.55:.65;
}

export function recoilOil(hero){
  if(!hero?.braceDown||hero.braceDown.time<=0||hero.braceOil===0)return false;
  hero.braceOil=0;
  hero.braceDown=null;
  hero.reaction=null;
  hero.lanternOut=Math.max(.7,hero.lanternOut);
  return true;
}

export function prepareReprisal(hero,attacker,previous,current,now){
  if(!attacker||attacker.hp<=0||previous<=current||current<=0)return;
  hero.reprisal={attacker,through:now+2.25,left:Math.min(hero.maxHp*.11,(previous-current)*.31)};
}

export function reclaimHealth(hero,unit,time,source,strike){
  const mark=hero.reprisal;
  if(!mark||mark.through<=time||unit!==mark.attacker||source!=='basic'||!melee.has(strike?.move?.shape)||
    Math.hypot(unit.x-hero.x,unit.z-hero.z)>3.35)return 0;
  hero.reprisal=null;
  const amount=Math.min(hero.maxHp-hero.hp,mark.left);
  hero.hp+=amount;
  return amount;
}

export function setImpactChain(game,unit,knock,heavy,source){
  if(!heavy||source!=='basic'||knock<1.18||unit.kind==='boss'||unit.spec.mass>1.85)return;
  unit.kineticShove={until:game.t+.24,force:knock};
}

export function chaseMomentum(game,unit,dt,clearance){
  const shove=unit.kineticShove;
  if(!shove)return;
  if(shove.until<game.t){unit.kineticShove=null;return;}
  const speed=Math.hypot(unit.kx,unit.kz);
  if(speed<2.3)return;
  const x=unit.x+unit.kx*dt,z=unit.z+unit.kz*dt;
  for(const other of game.enemies){
    if(other===unit||other.hp<=0||other.kind==='boss'||other.spec.mass>2.2||other.age<.25)continue;
    const reach=clamp((other.spec.radius??.62)*.84+clearance,.60,1.30);
    const dx=other.x-x,dz=other.z-z;
    if(dx*dx+dz*dz>reach*reach||dx*unit.kx+dz*unit.kz<-.3)continue;
    unit.kineticShove=null;
    other.kx+=unit.kx*.38;other.kz+=unit.kz*.38;
    other.stun=Math.max(other.stun,.23);
    game.impact(other,unit,'heavy',other.spec.tint);
    return;
  }
}

export function paintReprisal(track,hero,now){
  if(!track)return;
  const mark=hero.reprisal;
  const visible=mark&&mark.through>now;
  const width=visible?Math.min(hero.maxHp-hero.hp,mark.left)/hero.maxHp:0;
  const left=hero.hp/hero.maxHp;
  const value=width>0?`linear-gradient(to right,transparent ${left*100}%,#d1d2c2 ${left*100}%,#d1d2c2 ${(left+width)*100}%,transparent ${(left+width)*100}%)`:'none';
  if(track.style.getPropertyValue('--reprisal-gradient')!==value)track.style.setProperty('--reprisal-gradient',value);
}

export function phaseMarks(track,unit){
  if(!track||track.phaseSpec===unit?.spec)return;
  track.phaseSpec=unit?.spec;
  for(const element of track.querySelectorAll('.boss-phase-mark'))element.remove();
  for(const part of unit?.spec.phases??[]){
    if(part<=0||part>=1)continue;
    const label=local('變身血量','变身血量','Transformation threshold','変身する残りHP')+' '+Math.round(part*100)+'%';
    const tick=document.createElement('span');tick.className='boss-phase-mark';
    tick.style.left=part*100+'%';tick.title=label;tick.dataset.phase=String(part);
    track.append(tick);
  }
  const label=local('變身血量','变身血量','Transformation at','変身条件');
  const levels=(unit?.spec.phases??[]).map(n=>Math.round(n*100)+'%').join(' / ');
  track.parentElement?.setAttribute('aria-description',levels?label+' '+levels:'');
}
