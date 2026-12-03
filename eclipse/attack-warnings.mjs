import {createWarningIndicator} from './vendor/00gamedevs/spell-indicator.mjs?v=mobile-combat-ui-1';
import {friendlyWarningInk} from './threats.mjs?v=world-3d-1';
import {defaultWarningAppearance,dangerColor,dangerEdge,allyColor,allyEdge,echoWarningInk,echoWarningEdge} from './hud-warning-style.mjs';

const shapes={circle:'circle',cone:'sector',line:'rectangle',ring:'circle'};
const freeLimit=12;
const fits=value=>value>=.25&&value<=20;
const hex=ink=>`#${ink.toString(16).padStart(6,'0')}`;

export class AttackWarnings {
  constructor(scene,mobile=false) {
    this.scene=scene;
    this.mobile=mobile;
    this.active=[];
    this.free={circle:[],sector:[],rectangle:[]};
    this.appearance=defaultWarningAppearance;
  }

  styleOptions(ink,outline) {
    const allied=ink===friendlyWarningInk;
    const {scale,patterns}=this.appearance;
    const color=patterns&&ink!==echoWarningInk?(allied?allyColor:dangerColor):ink??0xff303e;
    return {color:hex(color),
      edgeScale:scale,outline,pattern:patterns?(allied?2:1):0};
  }

  styleEdge(indicator,ink) {
    const edge=indicator.group.children[0].material.uniforms.uEdgeColor.value;
    if(ink===echoWarningInk)edge.setHex(echoWarningEdge);
    else if(this.appearance.patterns)edge.setHex(ink===friendlyWarningInk?allyEdge:dangerEdge);
    else if(this.mobile&&ink!==friendlyWarningInk)edge.setHex(0xffd6aa);
  }

  setAppearance(appearance) {
    if(this.appearance.scale===appearance.scale&&this.appearance.patterns===appearance.patterns)return;
    this.appearance=appearance;
    for(const {indicator,ink,outline} of this.active){
      indicator.setOptions(this.styleOptions(ink,outline));
      this.styleEdge(indicator,ink);
    }
  }

  show(kind,x,z,radius,duration,angle,width,ink,active,elapsed,subdued,outline=ink===friendlyWarningInk) {
    const shape=shapes[kind];
    const angleDeg=width*360/Math.PI;
    if(!shape||!fits(radius)||(kind==='line'&&!fits(width*2))||(kind==='ring'&&!(width>0&&width<radius))||
      (kind==='cone'&&(angleDeg<5||angleDeg>360)))return false;

    const indicator=this.free[shape].pop()??createWarningIndicator(shape);
    indicator.reset();
    indicator.setOptions({...this.styleOptions(ink,outline),size:radius,length:radius,width:width*2,angleDeg,
      innerRadius:kind==='ring'?1-width/radius:0,
      fillMode:'center-out',detail:subdued?.25:1});
    // The imported surface adds .01 units above its group.
    indicator.group.position.set(x,.039,z);
    indicator.group.rotation.y=angle;
    const surface=indicator.group.children[0];
    const priority=this.mobile&&ink!==friendlyWarningInk;
    surface.renderOrder=priority?104:37;
    this.styleEdge(indicator,ink);
    this.scene.add(indicator.group);
    this.active.push({shape,indicator,duration,active,elapsed,age:0,subdued,ink,outline});
    return true;
  }

  update(dt,paused,freeze) {
    const step=paused||freeze?0:dt;
    for(let index=this.active.length-1;index>=0;index--){
      const warning=this.active[index];
      const {indicator,active,elapsed,duration,subdued}=warning;
      warning.age=elapsed?elapsed():warning.age+step;
      if(warning.age>=duration||(active&&!active())){
        this.recycle(warning);
        this.active.splice(index,1);
        continue;
      }
      indicator.setProgress(warning.age/duration);
      if(step&&!subdued)indicator.update(step);
    }
  }

  moveTo(group) {
    for(const {indicator} of this.active)group.add(indicator.group);
  }

  clear() {
    for(const warning of this.active)this.recycle(warning);
    this.active.length=0;
  }

  recycle({shape,indicator}) {
    indicator.group.removeFromParent();
    const reserve=this.free[shape];
    if(reserve.length<freeLimit)reserve.push(indicator);
    else indicator.dispose();
  }
}
