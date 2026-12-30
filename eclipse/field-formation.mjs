const ambushers=new Set(['hound','stalker','salamander']);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function available(unit,now) {
  return unit.kind!=='boss'&&unit.hp>0&&unit.age>.36&&!unit.possessed&&!(unit.turnedUntil>now)&&!unit.raider;
}

function direction(from,to) {
  const d=Math.max(.04,distance(from,to));
  return [(to.x-from.x)/d,(to.z-from.z)/d];
}

export function screenCovers(guard,ally,origin,now) {
  if(!guard||!available(guard,now)||guard.stun>0||guard.guardOpen>0||guard.frozen>0)return false;
  const d=distance(guard,ally);
  const [x,z]=direction(origin,ally);
  const gx=guard.x-origin.x,gz=guard.z-origin.z;
  return d<3.4&&gx*x+gz*z>0&&distance(guard,origin)<distance(ally,origin)-.35
    &&Math.abs(gx*z-gz*x)<.94;
}

export class FieldFormation {
  constructor(game) {
    this.game=game;
    this.screen=new Map();
    this.rear=new Map();
    this.flanks=new Set();
    this.flankAngles=new Map();
    this.slots=new Set();
    this.lastSlotAt=-Infinity;
  }

  maxConcurrent() {
    const id=this.game.difficulty?.id;
    return id==='abyss'?5:id==='blood'?4:3;
  }

  claimAttackSlot(unit,now=this.game.t) {
    if(unit.kind==='boss'||unit.summoner||unit.omen)return true;
    if(this.slots.has(unit))return true;
    if(this.slots.size>=this.maxConcurrent())return false;
    if(now-this.lastSlotAt<.18)return false;
    this.slots.add(unit);
    this.lastSlotAt=now;
    return true;
  }

  prepare() {
    const {game}=this;
    for(const unit of this.slots){
      if(unit.hp<=0||!unit.attack)this.slots.delete(unit);
    }
    this.screen.clear();this.rear.clear();this.flanks.clear();this.flankAngles.clear();
    if(game.discovery)return;
    const active=game.enemies.filter(unit=>available(unit,game.t));
    if(active.length>=4){
      const limit=this.maxConcurrent();
      const melee=active.filter(unit=>!unit.spec.ranged&&!unit.attack);
      let extra=0;
      for(const unit of melee){
        if(this.slots.has(unit)||this.slots.size+extra<limit){
          extra++;
          continue;
        }
        const side=(extra%2===0?1:-1);
        const tier=Math.floor((extra-limit)/2);
        this.flankAngles.set(unit,side*(.96+Math.min(.55,tier*.22)));
        extra++;
      }
    }
    if(game.stage.floor<3)return;
    const group=active.filter(unit=>unit.noticedUntil>game.t);
    if(group.length<2)return;
    const guards=group.filter(unit=>unit.spec.guard);
    const casters=group.filter(unit=>unit.spec.ranged&&!unit.spec.guard);
    for(const caster of casters){
      let closest=5.6,guard;
      for(const candidate of guards){
        if(this.rear.has(candidate)||candidate.guardOpen>0)continue;
        const gap=distance(candidate,caster);
        if(gap<closest){guard=candidate;closest=gap;}
      }
      if(guard){this.screen.set(caster,guard);this.rear.set(guard,caster);}
    }
    for(const unit of group)if(ambushers.has(unit.kind))this.flanks.add(unit);
  }

  coveringUnit(unit,origin) {
    const guard=this.screen.get(unit);
    return screenCovers(guard,unit,origin,this.game.t)?guard:null;
  }

  movement(unit,target,dirX,dirZ,approach) {
    const partner=this.rear.get(unit);
    if(partner){
      const [x,z]=direction(partner,target);
      const point={x:partner.x+x*1.72,z:partner.z+z*1.72};
      return distance(unit,point)>.64?{heading:direction(unit,point),pace:.95}:{heading:[dirX,dirZ],pace:0};
    }
    if(this.flanks.has(unit)&&distance(unit,target)>unit.spec.reach*.78){
      const side=unit.phase>Math.PI?-1:1;
      const offset={x:target.x-dirZ*2.9*side,z:target.z+dirX*2.9*side};
      return {heading:direction(unit,offset),pace:1.07};
    }
    const angle=this.flankAngles.get(unit);
    if(angle!==undefined&&approach>0){
      const dist=distance(unit,target);
      if(dist>unit.spec.reach*.85&&dist<7.5){
        const radius=Math.max(unit.spec.reach*.95,Math.min(dist,3.3));
        const cos=Math.cos(angle),sin=Math.sin(angle);
        const point={x:target.x-(dirX*cos-dirZ*sin)*radius,z:target.z-(dirX*sin+dirZ*cos)*radius};
        return {heading:direction(unit,point),pace:.96};
      }
    }
    if(this.screen.has(unit)&&approach>0&&distance(unit,target)<unit.spec.reach)return {heading:[dirX,dirZ],pace:0};
    return null;
  }

  spellTarget(unit,target,pattern) {
    if(!unit.spec.ranged||unit.kind==='boss'||target!==this.game.hero||!['marked','prison','web','gravity'].includes(pattern))return target;
    const speed=Math.hypot(target.vx,target.vz);
    if(speed<1.25||!(unit.noticedUntil>this.game.t))return target;
    const offset=Math.min(1.7,speed*.28);
    const point={x:target.x+target.vx/speed*offset,z:target.z+target.vz/speed*offset};
    this.game.bound(point);
    return this.game.isBlocked(point,.32)?target:point;
  }
}
