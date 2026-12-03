import {withinThreat} from './threats.mjs?v=world-3d-1';
import {roomBounds} from './lantern-route.mjs?v=world-3d-1';
import {local} from './journey-copy.mjs';

const supported=new Set(['line','cone','circle','ring']);

export function rehearsalHazard(hazard,attacker,pattern,position){
  if(!hazard||!position)return null;
  const {x,z,radius,width=0,angle=0,tint=0xff8e64,effect='fire',shape}=hazard;
  const windup=hazard.notice??hazard.windup?.windup??attacker?.spec?.time??1;
  const notice=Math.min(2.45,Math.max(.52,windup));
  const kind=hazard.kind==='residue'?shape:hazard.kind;
  const origin={x:position.x,z:position.z};
  const common={pattern:pattern??hazard.pattern,tint,effect,delay:notice,bossPhase:attacker?.bossPhase};
  const opponent=attacker?.spec?{kind:attacker.kind,spec:attacker.base??attacker.spec,
    bossPhase:attacker.bossPhase??0,x:attacker.x,z:attacker.z}:null;
  if(kind==='projectile'){
    const {dx,dz,speed}=hazard;
    if(![x,z,dx,dz,speed].every(Number.isFinite)||speed<=0)return null;
    const extent=Math.max(2,speed*.48);
    const bearing=Math.atan2(dz,dx);
    const launch={x:x-dx*extent,z:z-dz*extent,dx,dz,speed,delay:.96};
    return {origin,mark:{...common,kind:'line',x,z,radius:extent*2,width:.52,angle:bearing},launch,attacker:opponent};
  }
  if(!supported.has(kind)||![x,z,radius,width,angle].every(Number.isFinite)||radius<=0)return null;
  return {origin,mark:{...common,kind,x,z,radius,width,angle},attacker:opponent};
}

export function rehearsalLane(origin,dx,dz,length,width,tint,effect){
  return {kind:'line',x:origin.x+dx*length*.5,z:origin.z+dz*length*.5,
    radius:length,width,angle:Math.atan2(dz,dx),tint,effect};
}

export function rehearsalEscape({origin,mark},blocked){
  for(const distance of [1.15,1.85,2.65,3.55]){
    for(let index=0;index<16;index++){
      const angle=index*Math.PI/8;
      const dx=Math.cos(angle),dz=Math.sin(angle);
      const destination={x:origin.x+dx*distance,z:origin.z+dz*distance};
      if(withinThreat(destination,mark))continue;
      let clear=true;
      for(let fraction=.25;fraction<=1;fraction+=.25){
        const point={x:origin.x+dx*distance*fraction,z:origin.z+dz*distance*fraction};
        if(point.x<roomBounds.minX+.45||point.x>roomBounds.maxX-.45||point.z<roomBounds.minZ+.45||point.z>roomBounds.maxZ-.45
          ||blocked(point)) {clear=false;break;}
      }
      if(clear)return {from:origin,angle,length:distance};
    }
  }
  return null;
}

export function dodgeCopy(){
  return {
    action:local('即練致命一招','立即练习致命招式','Practise the finishing blow','とどめの一撃を練習'),
    title:local('閃避練習','闪避练习','Dodge rehearsal','回避の練習'),
    guide:local('跟住箭嘴走，或者睇準出招翻滾。','沿箭头移动，或在攻击落下时闪避。','Follow the arrow out of danger, or dodge as the attack lands.','矢印に沿って移動するか、攻撃に合わせて回避。'),
    timing:local('留意對手蓄力，攻擊到嗰下翻滾。','留意对手蓄力，在攻击命中前翻滚。','Watch the windup, then dodge just before contact.','相手の溜めを見て、攻撃が当たる直前に回避。'),
    success:local('成功避開','成功避开','Attack dodged','回避成功'),
    failure:local('被擊中','被击中','The attack hit','被弾'),
    retry:local('再練一次','再练一次','Try again','もう一度練習'),
    result:local('練習不影響金幣、冒險進度或排行榜。','练习不影响金币、冒险进度或排行榜。','Rehearsals keep your gold, progress and rankings as they are.','練習ではコインや冒険の進捗、ランキングは変わりません。'),
  };
}
