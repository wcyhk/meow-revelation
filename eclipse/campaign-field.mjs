import * as Three from '../three.min.mjs';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {campaignCopy as copy} from './forest-campaign-copy.mjs';

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const ordinary=(unit,time)=>unit.hp>0&&unit.kind!=='boss'&&!unit.summoner&&!unit.possessed&&!(unit.turnedUntil>time);
const beast=new Set(['hound','stalker','salamander']);
const skin={iron:0x5e676e,wood:0x564235,gold:0xa38756,stone:0x555c69,evidence:0xe2be80,ghost:0x4fa59d};

export function campaignRoom(stage,enabled){
  if(!enabled||stage.boss)return stage;
  const {floor,room,chapter}=stage;
  if(chapter===0&&room<5)return stage;
  if(stage.objective){
    if(chapter%3!==2||stage.routePrize==='blessing')return stage;
    const escort={...stage.objective,type:'escort',title:copy.escort,hint:copy.escortHint,
      altar:{x:stage.spawn.x,z:stage.spawn.z-1.10},duration:46+chapter,
      maxLight:Math.round(stage.objective.maxLight*1.22),rest:[
        {x:Math.sign(stage.spawn.x)||1,z:2.7},{x:chapter%2===0?-2.6:2.6,z:-2.4},{x:0,z:-7.5},
      ]};
    return {...stage,objective:escort};
  }
  const flags={
    alarm:room===5&&chapter%2===0,
    hunt:room===6&&chapter%2===0,
    banner:room===8&&chapter%2===0,
    shields:room===8&&chapter%2===1,
    bridge:room===3&&chapter%2===0,
    shadow:room===7||room===8,
    priority:floor===28||floor===68,
    mirror:floor===48||floor===87,
  };
  const waves=stage.waves.map((wave,index)=>{
    if(index!==0)return wave;
    if(flags.shields)return ['sentinel','sentinel',...wave.slice(2)];
    if(flags.hunt)return ['hound','imp',...wave.slice(2)];
    return wave;
  });
  return {...stage,campaignFlags:flags,waves};
}

export function nextFieldLabel(stage){
  if(!stage)return '';
  const mode=stage.difficulty;
  const elite=!!mode&&stage.floor>=mode.eliteFrom&&mode.eliteEvery>0&&
    stage.waves.some((wave,index)=>wave.some(kind=>kind!=='boss')&&(stage.floor+index)%mode.eliteEvery===0);
  return stage.boss?copy.boss:stage.objective?.type==='escort'?copy.escort:
    stage.objective?copy.guard:elite||stage.routeVisitor||stage.chapterTravel==='expedient'?copy.elite:
      stage.campaignFlags?.priority||stage.campaignFlags?.shadow||stage.waves.length>1?copy.ambush:copy.duel;
}

export function bridgeBlocks(bridge,point,margin,previous){
  if(!bridge)return false;
  const closed=bridge.x+(bridge.lane===0?1:-1)*1.48;
  const inside=value=>Math.abs(value.x-closed)<1.18+margin&&Math.abs(value.z-bridge.z)<.59+margin;
  return inside(point)&&(!previous||!inside(previous));
}

function stagePieces(scene){
  if(!scene)return null;
  const root=new Three.Group();
  const box=new Three.BoxGeometry(1,1,1);
  const data={
    ...Object.fromEntries(Object.entries(skin).map(([key,color])=>
      [key,new Three.MeshStandardMaterial({color,roughness:.53,metalness:key==='gold'||key==='iron'?.73:.19})])),
    projected:new Three.MeshBasicMaterial({color:0x03030b,transparent:true,opacity:.58,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
    hue:new Three.MeshBasicMaterial({color:0x869fd9,transparent:true,opacity:.18,depthWrite:false}),
  };
  const put=(owner,x,y,z,dimensions,color)=>{
    const piece=new Three.Mesh(box,data[color]);
    piece.scale.set(...dimensions);
    piece.position.set(x,y,z);
    owner.add(piece);
    return piece;
  };
  const group=point=>{
    const mesh=new Three.Group();
    mesh.position.set(point.x,0,point.z);root.add(mesh);
    return mesh;
  };
  const shadows=[];
  scene.add(root);
  return {root,put,group,
    shadow(){
      for(const polygon of [
        [[-.6,0],[-.63,.56],[-.30,.81],[-.43,1.45],[-.10,1.19],[.12,1.19],[.48,1.46],[.37,.83],[.67,.52],[.58,0]],
        [[-.41,0],[-.78,.62],[-1.17,.88],[-1.34,1.34],[-.36,.92],[-.13,1.28],[.18,1.26],[.39,.94],[1.34,1.34],[1.10,.84],[.74,.49],[.41,0]],
        [[-.48,0],[-.49,.65],[-.26,.94],[-.21,1.26],[.20,1.27],[.37,.88],[.58,.64],[.75,1.51],[.90,1.71],[.90,.58],[.58,.21],[.37,0]],
      ]){
        const shape=new Three.Shape();
        shape.moveTo(...polygon[0]);
        for(const point of polygon.slice(1))shape.lineTo(...point);
        shape.closePath();
        shadows.push(new Three.ShapeGeometry(shape));
      }
      const mesh=new Three.Mesh(shadows[0],data.projected);
      mesh.userData.shadows=shadows;
      mesh.rotation.x=-Math.PI/2;mesh.visible=false;
      root.add(mesh);return mesh;
    },
    tint(value){data.hue.opacity=value;},
    dispose(){root.removeFromParent();box.dispose();for(const geo of shadows)geo.dispose();for(const material of Object.values(data))material.dispose();}
  };
}

export class CampaignField {
  constructor(game){
    this.game=game;
    this.markers=new Map();
    this.tokens=new Map();
  }

  clear(){
    this.art?.dispose();
    this.art=null;
    this.shadow=null;
    this.bridge=null;
    this.bell=null;
    this.mirror=null;
    this.priorities=null;
    this.banner=null;
    this.shield=null;
    this.shieldModel=null;
    this.fed=false;
    this.tokens=new Map();
    this.flags=null;
    for(const marker of this.markers.values())marker.remove();
    this.markers.clear();
  }

  enter(){
    this.clear();
    const game=this.game,{stage,view}=game;
    this.flags=stage.campaignFlags;
    if(!this.flags)return;
    const {bridge,alarm,priority,mirror,shadow,shields}=this.flags;
    if(bridge||alarm||priority||mirror||shadow||shields)this.art=stagePieces(view.scene);
    if(this.flags.bridge)this.buildBridge();
    if(this.flags.alarm)this.buildBell();
    if(this.flags.priority)this.buildPriorities();
    if(this.flags.mirror)this.buildMirror();
    if(this.flags.shadow)this.shadow=this.art?.shadow();
  }

  makeToken(point,kind){
    this.art??=stagePieces(this.game.view.scene);
    if(!this.art)return;
    const {group,put}=this.art, token=group(point);
    put(token,0,.075,0,[.65,.15,.54],'stone');
    const shell=put(token,0,.22,-.02,[.47,.16,.37],'iron');
    shell.rotation.y=.43;
    const seal=put(token,0,.319,-.02,[.24,.055,.26],kind);
    seal.rotation.y=.69;
    this.tokens.set(kind,token);
  }

  makeWitness(point){
    this.art??=stagePieces(this.game.view.scene);
    if(!this.art)return;
    const {group,put}=this.art,body=group(point);
    put(body,0,.76,0,[.58,.91,.39],'wood');
    put(body,0,1.34,0,[.52,.28,.43],'ghost');
    put(body,0,1.11,.08,[.62,.16,.49],'gold');
    for(const x of [-.14,.14]){
      put(body,x,.24,0,[.13,.40,.19],'iron');
      const ear=put(body,x,1.52,0,[.14,.18,.12],'ghost');ear.rotation.z=x*4;
    }
    const receipt=put(body,.39,.96,.18,[.16,.25,.025],'evidence');receipt.rotation.z=-.20;
    this.tokens.set('ghost',body);
  }

  removeToken(kind){
    this.tokens.get(kind)?.removeFromParent();
    this.tokens.delete(kind);
  }

  place(candidates,margin=.68){
    return candidates.find(point=>!this.game.isBlocked(point,margin));
  }

  buildBridge(){
    const point=this.place([{x:0,z:.2},{x:-1.7,z:-1},{x:1.8,z:1.45}],1.15);
    if(!point)return;
    const lever=this.place([{x:point.x,z:point.z+1.9},{x:point.x+1.8,z:point.z+2.1}],.47);
    if(!lever)return;
    const bridge=this.bridge={...point,lever,lane:0,decks:[]};
    if(!this.art)return;
    const {group,put}=this.art;
    for(const sign of [-1,1]){
      const x=point.x+sign*1.48;
      const left=group({x,z:point.z-.55});
      for(let plank=0;plank<5;plank++)
        put(left,0,.03,plank*.29,[2.55,.12,.25],'wood');
      for(const offset of [-1.13,1.13])
        put(left,offset,.095,.57,[.105,.15,1.56],'iron');
      bridge.decks.push(left);
      put(group({x,z:point.z}),0,-.038,0,[2.65,.04,1.5],'projected');
    }
    const base=group(lever);
    put(base,0,.25,0,[.55,.53,.54],'stone');
    put(base,0,.52,0,[.67,.14,.66],'gold');
    const handle=put(base,0,.77,0,[.12,.48,.12],'iron');
    handle.rotation.z=-.45;
    put(base,.10,.95,0,[.30,.097,.13],'gold');
    bridge.decks[1].rotation.x=-1.54;
  }

  buildBell(){
    const point=this.place([{x:7.5,z:-5.4},{x:-7.5,z:-5.1},{x:0,z:-8.2}],.72);
    if(!point)return;
    this.bell={...point,scout:null,ring:false};
    if(!this.art)return;
    const {group,put}=this.art, frame=group(point);
    for(const x of [-.48,.48]){
      put(frame,x,.57,0,[.20,1.14,.34],'wood');
      put(frame,x,.13,0,[.31,.27,.48],'stone');
    }
    put(frame,0,1.2,0,[1.26,.16,.41],'iron');
    this.bell.pendant=put(frame,0,.84,0,[.49,.45,.46],'gold');
    put(frame,0,.59,0,[.62,.15,.62],'gold');
  }

  buildPriorities(){
    const rescue=this.place([{x:-4.9,z:3.5},{x:-5.4,z:2.2},{x:-3.3,z:4.1}],.68);
    const gate=this.place([{x:5.8,z:3.35},{x:5.1,z:3.7},{x:7.3,z:3.2}],.68);
    if(!rescue||!gate)return;
    this.priorities={rescue,gate,ends:0,choice:null};
    if(!this.art)return;
    const {group,put}=this.art, cage=group(rescue), captive=group(rescue), shutter=group(gate);
    put(cage,0,.13,0,[1.17,.26,.88],'stone');
    put(cage,0,1.28,0,[1.15,.14,.87],'wood');
    const cageDoor=new Three.Group();cageDoor.position.set(-.46,0,.37);cage.add(cageDoor);
    for(const x of [-.46,-.22,0,.22,.46]){
      put(cage,x,.72,-.37,[.039,1.13,.046],'iron');
      put(cageDoor,x+.46,.72,0,[.039,1.13,.046],'iron');
    }
    put(captive,0,.64,-.02,[.39,.60,.39],'wood');
    put(captive,0,.97,-.02,[.42,.27,.42],'ghost');
    for(const x of [-.12,.12]){
      const ear=put(captive,x,1.13,.02,[.10,.16,.11],'ghost');ear.rotation.z=x*4;
      put(captive,x,.36,.04,[.10,.27,.15],'iron');
    }
    for(const x of [-.57,.57])put(shutter,x,.78,0,[.25,1.54,.40],'stone');
    put(shutter,0,1.55,0,[1.38,.16,.35],'iron');
    put(shutter,0,.32,.02,[1.17,.10,.19],'gold');
    this.priorities.cageDoor=cageDoor;
    this.priorities.captive=captive;
    this.priorities.shutter=shutter;
  }

  buildMirror(){
    const point=this.place([{x:-5.4,z:1.3},{x:4.9,z:1.7},{x:-3,z:-4}],.64);
    if(!point)return;
    this.mirror={...point,active:false};
    if(!this.art)return;
    const {group,put}=this.art, frame=group(point);
    put(frame,0,.14,0,[1.1,.28,.65],'stone');
    put(frame,0,.92,0,[.90,1.61,.23],'gold');
    put(frame,0,.95,-.047,[.72,1.39,.22],'ghost');
    const split=put(frame,-.084,.97,.079,[.022,1.17,.027],'iron');
    split.rotation.z=.27;
    const trace=group({x:point.x+2.32,z:point.z-2.18});
    put(trace,0,.12,0,[2.1,.22,1.7],'hue');
    for(const x of [-.72,.72])put(trace,x,.74,-.48,[.33,1.50,.33],'hue');
    put(trace,0,1.48,-.48,[1.78,.33,.36],'hue');
    put(trace,0,.25,.79,[1.95,.037,.13],'hue');
    trace.visible=false;
    this.mirror.trace=trace;
  }

  mark(key,label,point,visible=true,style=''){
    if(typeof document==='undefined'||!this.game.ui?.['mission-pins'])return;
    const {view}=this.game, screen=view.project(point.x,point.y??.54,point.z);
    let marker=this.markers.get(key);
    if(!marker){
      marker=document.createElement('i');
      marker.className='campaign-field-pin '+style;
      marker.setAttribute('aria-hidden','true');
      this.markers.set(key,marker);
    }
    if(!marker.isConnected)this.game.ui['mission-pins'].append(marker);
    marker.hidden=!visible||!Number.isFinite(screen.x+screen.y)||screen.x<21||screen.x>view.width-21||screen.y<72||screen.y>view.height-92;
    if(marker.hidden)return;
    if(marker.textContent!==label)marker.textContent=label;
    marker.style.transform=`translate(${Math.round(screen.x)}px,${Math.round(screen.y)}px) translate(-50%,-50%)`;
  }

  paint(){
    const {game}=this;
    if(!game.stage||game.state!=='play')return;
    for(const pin of this.markers.values())pin.hidden=true;
    const mission=game.mission;
    if(mission&&!mission.finished&&(!mission.started||mission.nextRaid<2.05)){
      const {altar}=mission.plan;
      for(const [index,entrance] of mission.raidPreview().entries()){
        const dx=altar.x-entrance.x,dz=altar.z-entrance.z;
        const arrow=Math.abs(dx)>Math.abs(dz)?(dx>0?'→':'←'):(dz>0?'↓':'↑');
        this.mark('foot'+index,arrow+' '+entrance.count,entrance,entrance.count>0,'flight-print');
      }
    }
    if(mission?.escort&&mission.started&&!mission.finished){
      const waypoint=mission.rest[mission.restIndex];
      if(waypoint)this.mark('escort-route','◇',waypoint,true,'choice-pin');
    }
    if(this.priorities&&!this.priorities.choice&&game.t<this.priorities.ends){
      this.mark('captive','♧',this.priorities.rescue,true,'choice-pin');
      this.mark('shutter','⊓',this.priorities.gate,true,'choice-pin');
    }
    if(this.bell?.scout&&this.bell.scout.hp>0){
      const scout=this.bell.scout;
      this.mark('scout','!',{x:scout.x,z:scout.z,y:scout.spec.height+.23},true,'alarm-pin');
    }
    if(this.banner?.hp>0)
      this.mark('company','⚑',{x:this.banner.x,z:this.banner.z,y:this.banner.spec.height+.26},true,'choice-pin');
    if(this.shield?.pair.every(unit=>unit.hp>0)){
      const unit=this.shield.pair[this.shield.index];
      this.mark('shield-unit','◈',{x:unit.x,z:unit.z,y:unit.spec.height+.2});
    }
  }

  interaction(){
    const {game,bridge,mirror,priorities}=this;
    const mission=game.mission;
    if(mission?.escortCanRest())
      return [mission.paused?copy.escortResume:copy.escortRest,()=>mission.toggleEscortRest()];
    if(bridge&&distance(bridge.lever,game.hero)<1.53)
      return [copy.bridge,()=>{
        bridge.lane=1-bridge.lane;
        game.audio.play('well-echo');
        game.announce(copy.bridge,copy.bridgeSide,'',1.67);
      }];
    if(mirror&&game.escape?.ready&&distance(mirror,game.hero)<1.78)
      return [copy.mirror,()=>{
        mirror.active=!mirror.active;
        if(mirror.trace)mirror.trace.visible=mirror.active;
        game.announce(copy.mirror,mirror.active?copy.past:copy.present,'',1.45);
      }];
    if(!priorities||priorities.choice||game.t>=priorities.ends)return null;
    for(const [id,title] of [['rescue',copy.rescue],['gate',copy.gate]]){
      if(distance(priorities[id],game.hero)>1.48)continue;
      return [title,()=>this.choosePriority(id)];
    }
    return null;
  }

  choosePriority(id){
    const {game,priorities}=this;
    if(!priorities||priorities.choice)return;
    priorities.choice=id;this.game.campaign?.recordPriority(id);
    if(id==='rescue'&&priorities.captive){
      priorities.captive.visible=false;
      priorities.cageDoor.rotation.y=-1.22;
    }
    if(id==='gate'&&priorities.shutter)priorities.shutter.rotation.x=-.45;
    game.audio.play('blessing');
    game.announce(copy.duelChoice,id==='rescue'?copy.freed:copy.closed,'',2);
  }

  wave(){
    if(this.priorities&&!this.priorities.ends){
      this.priorities.ends=this.game.t+11;
      this.game.announce(copy.duelChoice,copy.pick,'',2.3);
    }
  }

  step(dt){
    const {game,bridge,bell,shadow}=this;
    if(bridge){
      for(const [index,deck] of bridge.decks.entries())
        deck.rotation.x=Three.MathUtils.damp(deck.rotation.x,index===bridge.lane?0:-1.5,6,dt);
    }
    if(!this.flags||game.escape?.ready||!game.enemies.length){
      if(shadow)shadow.visible=false;
      if(this.shieldModel)this.shieldModel.visible=false;
      return;
    }
    if(this.priorities&&this.priorities.ends&&game.t>=this.priorities.ends&&this.priorities.choice!=='gate'&&!this.priorities.arrived){
      this.priorities.arrived=true;
      const gate=this.priorities.gate;
      game.spawn(game.stage.zone.foes[0],gate.x,gate.z-2);
    }
    if(this.flags.banner&&!this.banner)
      this.banner=game.enemies.find(unit=>ordinary(unit,game.t)&&!unit.raider);
    if(this.flags.shields)this.handoff();
    if(this.flags.hunt)this.feed();
    if(bell?.pendant)bell.pendant.rotation.z=bell.ring?Math.sin(game.t*12)*.14:0;
    if(shadow)this.castShadow(shadow);
  }

  handoff(){
    const {game}=this, pair=game.enemies.filter(unit=>unit.kind==='sentinel'&&ordinary(unit,game.t)).slice(0,2);
    if(pair.length<2){
      const last=this.shield?.pair.find(unit=>unit.hp>0);
      if(last&&!last.spec.guard)last.spec={...last.spec,guard:true};
      this.shield=null;
      if(this.shieldModel)this.shieldModel.visible=false;
      return;
    }
    const now=game.t;
    if(!this.shield)this.shield={pair,index:0,lastIndex:0,swapAt:now+4.1,swapped:-Infinity};
    if(game.t>=this.shield.swapAt&&distance(...pair)<5.6){
      this.shield.lastIndex=this.shield.index;
      this.shield.index=1-this.shield.index;
      this.shield.swapAt=now+4.1;
      this.shield.swapped=now;
      for(const unit of pair)unit.guardOpen=Math.max(unit.guardOpen,.48);
    }
    for(const [i,unit] of pair.entries()){
      const guard=i===this.shield.index;
      if(!!unit.spec.guard!==guard)unit.spec={...unit.spec,guard};
    }
    if(!this.art)return;
    if(!this.shieldModel){
      const {group,put}=this.art,shell=this.shieldModel=group({x:0,z:0});
      put(shell,0,0,0,[.58,.76,.14],'iron');
      put(shell,0,.32,.052,[.73,.13,.17],'gold');
      put(shell,0,-.22,.08,[.43,.17,.15],'stone');
      const inset=put(shell,0,.06,.09,[.29,.28,.11],'ghost');
      inset.rotation.z=Math.PI*.25;
    }
    const model=this.shieldModel,{index,lastIndex,swapped}=this.shield;
    const from=pair[lastIndex],to=pair[index],progress=Math.min(1,(now-swapped)/.49);
    const x=Three.MathUtils.lerp(from.x,to.x,progress),z=Three.MathUtils.lerp(from.z,to.z,progress);
    const facing=Math.atan2(game.hero.x-x,game.hero.z-z);
    model.visible=true;
    model.position.set(x+Math.sin(facing)*.58,1.35+Math.sin(progress*Math.PI)*.45,z+Math.cos(facing)*.58);
    model.rotation.set(-.19*Math.sin(progress*Math.PI),facing,.08);
  }

  feed(){
    const {game}=this;
    if(this.fed)return;
    const prey=game.enemies.find(unit=>ordinary(unit,game.t)&&unit.kind==='imp');
    const hunter=prey&&game.enemies.find(unit=>ordinary(unit,game.t)&&beast.has(unit.kind)&&distance(unit,prey)<.77);
    if(!hunter||prey.age<.43)return;
    this.fed=true;
    if(!game.hit(prey,Math.max(prey.hp*3,30),hunter,0,hunter.spec.tint,'heavy',null,'counter'))return;
    hunter.spec={...hunter.spec,hp:Math.round(hunter.spec.hp*1.18),speed:hunter.spec.speed*1.12,hurt:hunter.spec.hurt*1.10};
    hunter.hp=Math.min(hunter.spec.hp,hunter.hp+hunter.spec.hp*.17);
    hunter.campaignFed=true;
    game.announce(copy.combat,copy.feeding,'',2.25);
  }

  castShadow(mesh){
    const {stage,hero,enemies}=this.game;
    let found=null,piece=null;
    for(const foe of enemies){
      if(!ordinary(foe,this.game.t)||distance(foe,hero)>8.2)continue;
      const dx=foe.x-hero.x,dz=foe.z-hero.z,squared=dx*dx+dz*dz;
      if(squared<=1.2)continue;
      piece=stage.props.find(object=>{
        const t=((object.x-hero.x)*dx+(object.z-hero.z)*dz)/squared;
        return t>.20&&t<.86&&Math.hypot(hero.x+dx*t-object.x,hero.z+dz*t-object.z)<object.radius+.20;
      });
      if(piece){found=foe;break;}
    }
    mesh.visible=!!found;
    if(!found)return;
    const type=['crane','kite'].includes(found.kind)?1:found.spec.guard?2:0;
    mesh.geometry=mesh.userData.shadows[type];
    const dx=piece.x-hero.x,dz=piece.z-hero.z,n=Math.max(.2,Math.hypot(dx,dz));
    mesh.position.set(piece.x-dx/n*piece.radius*.44,.055,piece.z-dz/n*piece.radius*.44);
    mesh.rotation.z=Math.atan2(dx,dz)+Math.PI;mesh.scale.set(1.08,1.38,1);
  }

  divert(unit,dt,clearance){
    const {game,bell,banner}=this;
    if(!this.flags||!ordinary(unit,game.t)||unit.raider)return false;
    if(bell&&!bell.ring&&!bell.scout&&unit.hp<unit.spec.hp*.31&&unit.age>.7){
      bell.scout=unit;
      game.announce(copy.combat,copy.alert,'',1.58);
    }
    if(bell?.scout===unit&&!bell.ring){
      const gap=distance(unit,bell);
      if(gap<1.05){
        bell.ring=true;
        const spot=this.place([{x:bell.x-1,z:bell.z-1.2},{x:bell.x+1,z:bell.z+1.2}],.48);
        if(spot)game.spawn(game.stage.zone.foes[0],spot.x,spot.z);
        game.audio.play('well-echo');
        game.announce(copy.combat,copy.alarm,'',1.82);
        return true;
      }
      const speed=unit.spec.speed*1.16/Math.max(1,gap);
      const travelled=game.moveUnit(unit,(bell.x-unit.x)*speed*dt,(bell.z-unit.z)*speed*dt,clearance);
      unit.move=Math.max(unit.move,Math.min(1,travelled/Math.max(.002,dt)/3.2));
      return travelled>.0002;
    }
    if(banner&&banner!==unit&&ordinary(banner,game.t)&&unit.hp>unit.spec.hp*.55&&distance(unit,banner)>3.8&&
      distance(unit,game.hero)>unit.spec.reach+1.8){
      const gap=distance(unit,banner),speed=unit.spec.speed*.83/gap;
      return game.moveUnit(unit,(banner.x-unit.x)*speed*dt,(banner.z-unit.z)*speed*dt,clearance)>.0002;
    }
    return false;
  }
}
