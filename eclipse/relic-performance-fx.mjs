import {awakeningFx} from './relic-awakening-fx.mjs?v=forged-arsenal-1';

// Starting and ending coordinates relative to the direction of the cast.
// Each pair also specifies its vertical motion, opening size and spin.
export const trajectories={
  rush:   [[.25,0,.15,1.65,0,.12,.91,0],[.04,-.22,-.05,1.16,-.36,.24,.62,0]],
  split:  [[.10,-.32,.12,.71,-1.16,.36,.86,-3],[.19,.35,.03,.67,1.06,.53,.69,3]],
  lift:   [[.42,0,-.12,.44,0,1.74,.86,1.2],[.14,.10,-.05,.26,.43,.89,.73,-2.9]],
  drop:   [[.11,0,1.53,.22,0,-.35,1.02,0],[.07,.33,1.02,.34,.52,-.23,.66,1.2]],
  fan:    [[.22,.18,.23,1.05,.82,.55,.95,2.9],[.18,-.19,.05,.76,-.91,.61,.73,-3.8]],
  open:   [[.24,0,.20,.45,.42,.62,.96,2.7],[.04,0,.04,.43,-.53,.44,.83,-4.4]],
  fold:   [[.39,-.70,.50,.17,0,.14,.89,-4.2],[.29,.62,.36,.04,0,.04,.75,3.5]],
  drawIn: [[.94,-.38,.49,.01,-.02,.08,.87,-1.6],[-.55,.64,.30,.13,.06,-.21,.65,4]],
  line:   [[.30,0,.16,1.43,0,.16,.89,0],[.06,.13,-.09,.93,.13,.09,.60,0]],
  orbit:  [[.19,-.61,.15,.43,.37,.48,1,8.2],[-.28,.52,.06,-.22,-.43,.28,.76,-6.5]],
  pulse:  [[0,0,.07,0,0,.39,.91,1.8],[.05,0,-.02,.05,0,.09,.65,-3.3]],
  burst:  [[.13,0,.09,.57,-.21,.58,1.11,-4],[-.10,-.09,.02,.32,.63,.34,.84,4.8]],
  stitch: [[.14,-.29,.19,.49,.26,.39,.77,1.9],[.35,.23,-.07,.92,-.38,.20,.71,-2.4]],
  bounce: [[.34,.27,.34,.89,-.51,.96,.84,2.2],[.07,-.31,.04,.43,.68,.62,.59,-2.5]],
  snap:   [[.08,.08,.10,.39,.84,.21,.93,4.7],[.12,-.08,.08,-.34,-.73,.44,.68,-4.1]],
  stamp:  [[.44,0,.56,.48,0,-.04,.95,0],[.59,.15,.25,.62,-.13,.01,.68,-1.1]],
};

export function relicGestureFx(view,profile,point,tint,angle,contact=false,sculpted=false){
  const [style,...shapes]=profile;
  const x=Math.cos(angle),z=Math.sin(angle);
  for(const [index,shape] of shapes.entries()){
    if(!view.motion.accent())break;
    const [from,side,y,to,endSide,endY,size,spin]=trajectories[style][index];
    const forward=to-from, strafe=endSide-side;
    const life=(index?.33:.38)+(style==='orbit'||style==='pulse'?.14:0);
    const height=contact?Math.max(.20,point.y-.19):point.y;
    const color=index||sculpted?tint:((tint&0xfefefe)>>>1)+0x796e60;
    const opacity=sculpted?(index?.39:.49):(index?.51:.78);
    awakeningFx(view,shape,{x:point.x+x*from-z*side,z:point.z+z*from+x*side},color,{
        y:Math.max(.10,height+y),dx:x*forward-z*strafe,dz:z*forward+x*strafe,lift:endY-y,
        angle:-angle+(index?-.35:.11),size:size*(contact?1.16:1),life,spin,
        growth:style==='drawIn'?-.48:style==='pulse'?.82:.27,opacity,
      });
  }
}
