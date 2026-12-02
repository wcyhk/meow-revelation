import * as T from '../three.min.mjs';
import {mountBestiary,poseBestiary,removeBestiary} from './bestiary-models.mjs?v=journey-handoff-1';
import {heroFrames} from './actor-art.mjs?v=ascendant-1';
import {CombatSpellFx} from './combat-spell-fx.mjs?v=library-alignment-1';

const ring=new T.RingGeometry(.86,1,50);
const shine=new T.RingGeometry(.97,1,64);
const sigil=new T.RingGeometry(.77,1,4);
const ground=new T.PlaneGeometry(1,1);
const tileSize=1.54;
const flat=new T.Plane(new T.Vector3(0,1,0),0);
const palettes=[0xdae5ff,0xff7269,0xcb83ff];
const floorEdge=5.3;
function attackEnd({x,z,dx,dz}){
  const far=(position,direction)=>Math.abs(direction)<.001?Infinity:((direction>0?floorEdge:-floorEdge)-position)/direction;
  const reach=Math.max(.03,Math.min(far(x,dx),far(z,dz)));
  return {x:x+dx*reach,y:.42,z:z+dz*reach};
}
const billboard=(texture,color)=>{
  const material=new T.SpriteMaterial({map:texture,color,depthWrite:false,transparent:true,alphaTest:.04});
  const sprite=new T.Sprite(material);sprite.scale.set(1.82,2.3,1);
  return sprite;
};

export class FriendArenaView {
  constructor(canvas,atlas,dossier,subdued,gateSites=[]){
    this.canvas=canvas;this.atlas=atlas;this.subdued=subdued;
    this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(1.5,devicePixelRatio||1));
    this.renderer.toneMapping=T.ACESFilmicToneMapping;this.renderer.toneMappingExposure=1.37;
    this.scene=new T.Scene();this.scene.background=new T.Color(0x080c17);
    this.camera=new T.OrthographicCamera(-7,7,7,-7,.1,90);
    this.camera.position.set(0,14,12);this.camera.lookAt(0,.25,0);
    this.scene.add(new T.HemisphereLight(0xc9dcff,0x482627,2.5));
    const side=new T.DirectionalLight(0xffcf90,3.3);side.position.set(-3,8,5);this.scene.add(side);
    this.phaseLamp=new T.PointLight(palettes[0],31,14,2);this.phaseLamp.position.set(0,3,-2.5);this.scene.add(this.phaseLamp);
    const tile=new T.BoxGeometry(tileSize-.055,.35,tileSize-.055,1,1,1);
    const stone=new T.MeshStandardMaterial({color:0xa4adc5,roughness:.79,metalness:.19});
    const floor=new T.InstancedMesh(tile,stone,64);
    const pose=new T.Object3D();
    for(let idx=0;idx<64;idx++){
      const x=(idx%8-3.5)*tileSize,z=(Math.floor(idx/8)-3.5)*tileSize;
      pose.position.set(x,-.19,z);pose.rotation.y=Math.sin(idx*6.25)*.014;pose.updateMatrix();floor.setMatrixAt(idx,pose.matrix);
      floor.setColorAt(idx,new T.Color().setHSL(.65+(idx%7)*.006,.12,.32+((idx*17)%19)/190));
    }
    this.scene.add(floor);
    this.resources=[tile,stone];
    this.gates=this.makeGates(gateSites);
    const border=this.circle(shine,0xc88b61,.65);border.scale.setScalar(5.8);
    const writing=this.circle(shine,0x668b98,.38);writing.scale.setScalar(5.49);
    this.actors=[billboard(atlas[heroFrames.idle],0xffffff),billboard(atlas[heroFrames.idle],0xc2eaff)];
    this.feet=[this.circle(ring,0xffd693,.78),this.circle(ring,0x87d9ff,.78)];
    this.sharedMark=this.circle(sigil,0xaeefc3,.94);
    for(const actor of this.actors)this.scene.add(actor);
    this.warningCircle=this.circle(ring,0xff6c68,.77);
    this.warningLine=this.circle(ground,0xff624c,.30);
    this.spec=dossier.spec;
    this.model=mountBestiary(this.scene,this.spec.bestiary??this.spec.model??dossier.entry,2.72,true,{...this.spec,rigBatches:true});
    this.positions=[];
    this.ray=new T.Raycaster();this.point=new T.Vector3();
    this.spells=new CombatSpellFx(this.scene,matchMedia('(pointer: coarse)').matches,this.renderer,this.camera);
    for(const id of ['azure-sweep','verdant-restoration','radiant-beam','energy-burst','astral-convergence'])this.spells.load(id);
    this.casts=[{attack:0,lamp:0},{attack:0,lamp:0}];
  }
  circle(geo,ink,opacity){
    const material=new T.MeshBasicMaterial({color:ink,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
    const mesh=new T.Mesh(geo,material);mesh.rotation.x=-Math.PI/2;
    mesh.position.y=.032;this.resources.push(material);this.scene.add(mesh);return mesh;
  }
  makeGates(sites){
    if(!sites.length)return [];
    const box=new T.BoxGeometry(1,1,1);
    const iron=new T.MeshStandardMaterial({color:0x607b93,metalness:.7,roughness:.38});
    const rim=new T.MeshStandardMaterial({color:0xc29a67,metalness:.66,roughness:.36});
    const rock=new T.MeshStandardMaterial({color:0x363949,metalness:.14,roughness:.76});
    this.resources.push(box,iron,rim,rock);
    const put=(parent,material,position,scale)=>{
      const mesh=new T.Mesh(box,material);
      mesh.position.set(...position);mesh.scale.set(...scale);parent.add(mesh);
      return mesh;
    };
    return sites.map(({x,z,leverZ})=>{
      const root=new T.Group();root.position.set(x,0,z);this.scene.add(root);
      const lever=new T.Group();lever.position.set(x,0,leverZ);this.scene.add(lever);
      for(const dx of [-.67,.67]){
        put(root,rock,[dx,.59,0],[.25,1.18,.46]);
        put(root,rim,[dx,1.25,0],[.32,.16,.55]);
      }
      put(root,rock,[0,1.39,0],[1.64,.19,.49]);
      put(lever,rock,[0,.22,0],[.6,.46,.58]);
      const grip=put(lever,rim,[0,.58,0],[.11,.36,.11]);
      grip.rotation.z=.55;
      const grate=new T.Group();root.add(grate);
      for(const dx of [-.38,-.18,.02,.22,.42])
        put(grate,iron,[dx,.37,0],[.057,.68,.14]);
      put(grate,rim,[0,.64,.05],[1.02,.10,.18]);
      put(grate,iron,[0,.19,.05],[1.03,.064,.17]);
      return {root,lever,grate,grip};
    });
  }
  fit(){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h||(w===this.width&&h===this.height))return;
    this.width=w;this.height=h;
    const extent=6.4,ratio=w/h;
    this.camera.left=-extent*Math.max(1,ratio);this.camera.right=-this.camera.left;
    this.camera.bottom=-extent*Math.max(1,1/ratio);this.camera.top=-this.camera.bottom;
    this.camera.updateProjectionMatrix();this.renderer.setSize(w,h,false);
  }
  onFloor(event){
    const rect=this.canvas.getBoundingClientRect();
    this.ray.setFromCamera({x:(event.clientX-rect.left)/rect.width*2-1,y:1-(event.clientY-rect.top)/rect.height*2},this.camera);
    return this.ray.ray.intersectPlane(flat,this.point);
  }
  render(state,viewer,coop,dt){
    this.fit();
    const {boss,time}=state;
    for(const [i,gate] of this.gates.entries()){
      gate.root.visible=gate.lever.visible=coop;
      const closed=state.gates?.[i]?.activeUntil>time;
      gate.grate.position.y=T.MathUtils.damp(gate.grate.position.y,closed?.03:.58,15,dt);
      gate.grip.rotation.z=closed?-.55:.55;
    }
    for(const [i,unit] of state.heroes.entries()){
      const actor=this.actors[i],foot=this.feet[i],timing=this.casts[i];
      const point=this.positions[i]??={x:unit.x,z:unit.z};
      point.x=T.MathUtils.damp(point.x,unit.x,25,dt);
      point.z=T.MathUtils.damp(point.z,unit.z,25,dt);
      actor.visible=foot.visible=coop||i===0;
      const ready=unit.attack>.15;
      const move=actor.position.distanceToSquared(this.point.set(unit.x,actor.position.y,unit.z))>.04;
      const frame=unit.hp<=0?heroFrames.recoil:ready?heroFrames.attack:move?heroFrames.run:heroFrames.idle;
      actor.material.map=this.atlas[frame];actor.material.opacity=unit.hp<=0?.52:1;
      actor.position.set(point.x,unit.hp<=0?.65:1.16+Math.sin(time*8+i)*.045,point.z);
      foot.material.opacity=i===viewer?.95:.64;
      foot.position.set(point.x,.036,point.z);foot.scale.setScalar(.55);
      if(actor.visible&&ready&&unit.attack>timing.attack+.08)this.spells.cue('azure-sweep',unit,2.62,.72,
        i===0?0xffc47f:0x8ae8ff,null,this.subdued,{angle:Math.atan2(boss.z-unit.z,boss.x-unit.x),primary:true});
      if(actor.visible&&unit.lamp>3.9&&unit.lamp>timing.lamp+.5)this.spells.cue('verdant-restoration',
        unit,2.9,1.56,0xaaeab8,point,this.subdued,{primary:true});
      timing.attack=unit.attack;timing.lamp=unit.lamp;
    }
    const tint=palettes[boss.phase]??palettes[0];this.phaseLamp.color.setHex(tint);this.phaseLamp.position.set(boss.x,2.9,boss.z);
    const warning=boss.aim,flash=boss.flash?.until>time?boss.flash:null;
    const move=warning?{dx:warning.dx,dz:warning.dz,time:warning.left,windup:warning.delay,
      pattern:warning.kind==='line'?'lance':'burst'}:null;
    const unit={spec:this.spec,bossPhase:boss.phase,phase:0,attack:move,move:warning?0:.48,
      motion:flash?{age:.42-(flash.until-time),dx:flash.dx,dz:flash.dz,pattern:flash.kind==='line'?'lance':'burst'}:null};
    poseBestiary(this.model,unit,{dt,phase:boss.phase,heading:boss.heading??0,fall:boss.hp>0?0:1,subdued:this.subdued},time,boss.x,boss.z);
    this.warningCircle.visible=warning?.kind==='circle';
    this.warningLine.visible=warning?.kind==='line';
    if(warning){
      const line=warning.kind==='line',mesh=line?this.warningLine:this.warningCircle;
      mesh.material.color.setHex(0xff4c57);
      mesh.material.opacity=line?.45:.82;
      if(line){
        const tip=attackEnd(warning),x=warning.x-warning.dx*.7,z=warning.z-warning.dz*.7;
        mesh.position.set((tip.x+x)*.5,.049,(tip.z+z)*.5);
        mesh.rotation.z=-Math.atan2(warning.dz,warning.dx);
        mesh.scale.set(Math.hypot(tip.x-x,tip.z-z),1.70,1);
      }else{
        mesh.position.set(warning.x,.049,warning.z);
        mesh.scale.setScalar(warning.radius);
      }
    }
    if(flash&&flash.until!==this.lastRelease){
      this.lastRelease=flash.until;
      if(flash.kind==='line')this.spells.cue('radiant-beam',
        {x:flash.x-flash.dx*.7,y:.42,z:flash.z-flash.dz*.7},.85,.67,tint,null,this.subdued,
        {target:attackEnd(flash),boss:true,primary:true});
      else this.spells.cue('energy-burst',flash,flash.radius,.89,tint,null,this.subdued,{boss:true,primary:true});
    }else if(!flash)this.lastRelease=null;
    if(this.lastPhase!==boss.phase){
      this.lastPhase=boss.phase;
      this.spells.cue('astral-convergence',boss,1.71,.89,tint,null,this.subdued,{boss:true,primary:true});
    }
    this.sharedMark.visible=!!state.mark;
    if(state.mark){
      this.sharedMark.position.set(state.mark.x,.08,state.mark.z);
      this.sharedMark.scale.setScalar(.5+Math.sin(time*7)*.15);
      this.sharedMark.rotation.z=time;
    }
    this.spells.update(dt);
    this.spells.render(this.renderer,this.scene,this.camera);
  }
  dispose(){
    removeBestiary(this.scene,this.model);
    for(const resource of this.resources)resource.dispose();
    for(const actor of this.actors)actor.material.dispose();
    this.spells.dispose();
    this.renderer.dispose();
  }
}
