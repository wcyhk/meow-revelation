import * as T from '../three.min.mjs';
import {mountBestiary,poseBestiary,removeBestiary} from './bestiary-models.mjs?v=journey-handoff-1';
import {heroFrames} from './actor-art.mjs?v=ascendant-1';

const ring=new T.RingGeometry(.86,1,50);
const shine=new T.RingGeometry(.97,1,64);
const sigil=new T.RingGeometry(.77,1,4);
const ground=new T.PlaneGeometry(1,1);
const tileSize=1.54;
const flat=new T.Plane(new T.Vector3(0,1,0),0);
const palettes=[0xdae5ff,0xff7269,0xcb83ff];
const billboard=(texture,color)=>{
  const material=new T.SpriteMaterial({map:texture,color,depthWrite:false,transparent:true,alphaTest:.04});
  const sprite=new T.Sprite(material);sprite.scale.set(1.82,2.3,1);
  return sprite;
};

export class FriendArenaView {
  constructor(canvas,atlas,dossier,subdued){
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
    const border=this.circle(shine,0xc88b61,.65);border.scale.setScalar(5.8);
    const writing=this.circle(shine,0x668b98,.38);writing.scale.setScalar(5.49);
    this.actors=[billboard(atlas[heroFrames.idle],0xffffff),billboard(atlas[heroFrames.idle],0xc2eaff)];
    this.feet=[this.circle(ring,0xffd693,.78),this.circle(ring,0x87d9ff,.78)];
    this.cuts=[this.circle(sigil,0xffc47f,.8),this.circle(sigil,0x8ae8ff,.8)];
    this.heals=[this.circle(shine,0xaaeab8,.7),this.circle(shine,0xaaeab8,.7)];
    this.sharedMark=this.circle(sigil,0xaeefc3,.94);
    for(const actor of this.actors)this.scene.add(actor);
    this.warningCircle=this.circle(ring,0xff6c68,.77);
    this.warningLine=this.circle(ground,0xff624c,.30);
    this.flares=[this.circle(shine,0xdce9ff,.75),this.circle(ring,0xff6c68,.40)];
    this.spec=dossier.spec;
    this.model=mountBestiary(this.scene,this.spec.bestiary??this.spec.model??dossier.entry,2.72,true,{...this.spec,rigBatches:true});
    this.positions=[];
    this.ray=new T.Raycaster();this.point=new T.Vector3();
  }
  circle(geo,ink,opacity){
    const material=new T.MeshBasicMaterial({color:ink,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
    const mesh=new T.Mesh(geo,material);mesh.rotation.x=-Math.PI/2;
    mesh.position.y=.032;this.resources.push(material);this.scene.add(mesh);return mesh;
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
    for(const [i,unit] of state.heroes.entries()){
      const actor=this.actors[i],foot=this.feet[i],cut=this.cuts[i],heal=this.heals[i];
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
      cut.visible=actor.visible&&ready;
      cut.position.set(point.x,.043,point.z);cut.scale.setScalar(.52+(1-unit.attack/.33)*2.8);
      cut.rotation.z=time*9;cut.material.opacity=unit.attack*2.1;
      heal.visible=actor.visible&&unit.lamp>3.9;
      heal.position.set(point.x,.046,point.z);
      heal.scale.setScalar(1.7+.45*Math.sin(time*7));
    }
    const tint=palettes[boss.phase]??palettes[0];this.phaseLamp.color.setHex(tint);this.phaseLamp.position.set(boss.x,2.9,boss.z);
    const warning=boss.aim,flash=boss.flash?.until>time?boss.flash:null;
    const attack=warning??flash;
    const move=warning?{dx:warning.dx,dz:warning.dz,time:warning.left,windup:warning.delay,
      pattern:warning.kind==='line'?'lance':'burst'}:null;
    const unit={spec:this.spec,bossPhase:boss.phase,phase:0,attack:move,move:warning?0:.48,
      motion:flash?{age:.42-(flash.until-time),dx:flash.dx,dz:flash.dz,pattern:flash.kind==='line'?'lance':'burst'}:null};
    poseBestiary(this.model,unit,{dt,phase:boss.phase,heading:boss.heading??0,fall:boss.hp>0?0:1,subdued:this.subdued},time,boss.x,boss.z);
    this.warningCircle.visible=attack?.kind==='circle';
    this.warningLine.visible=attack?.kind==='line';
    if(attack){
      const line=attack.kind==='line',mesh=line?this.warningLine:this.warningCircle;
      mesh.material.color.setHex(warning?0xff4c57:tint);
      mesh.material.opacity=warning?(line?.45:.82):.54;
      mesh.position.set(attack.x+(line?attack.dx*4.3:0),.049,attack.z+(line?attack.dz*4.3:0));
      if(line){mesh.rotation.z=-Math.atan2(attack.dz,attack.dx);mesh.scale.set(10,1.72,1);}
      else mesh.scale.setScalar(attack.radius);
    }
    for(const [i,halo] of this.flares.entries()){
      halo.visible=!!(boss.intro>0||flash);
      halo.material.color.setHex(tint);halo.material.opacity=(flash?.until-time||boss.intro*.4)*(i?.7:1.5);
      halo.position.set(boss.x,.056+i*.001,boss.z);
      const spread=flash?.until>time?(.42-(flash.until-time))*5:1-boss.intro*.65;
      halo.scale.setScalar(1.7+i*.38+spread);
    }
    this.sharedMark.visible=!!state.mark;
    if(state.mark){
      this.sharedMark.position.set(state.mark.x,.08,state.mark.z);
      this.sharedMark.scale.setScalar(.5+Math.sin(time*7)*.15);
      this.sharedMark.rotation.z=time;
    }
    this.renderer.render(this.scene,this.camera);
  }
  dispose(){
    removeBestiary(this.scene,this.model);
    for(const resource of this.resources)resource.dispose();
    for(const actor of this.actors)actor.material.dispose();
    this.renderer.dispose();
  }
}
