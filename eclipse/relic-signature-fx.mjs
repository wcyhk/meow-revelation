import {awakeningFx} from './relic-awakening-fx.mjs?v=forged-arsenal-1';

const wave=(o,a,d)=>({x:o.x+Math.cos(a)*d,z:o.z+Math.sin(a)*d});
const releases={
  tiger:['galeKnife','dash'],
  phoenix:['emberPinion','wing'],
  turtle:['icePlate','shell'],
  qilin:['gravityDial','anchor'],
  stormbow:['stormArrow','sight'],
  windhalberd:['windSickle','sweep'],
  frostlute:['harpString','strings'],
  chakra:['sunDisk','orbit'],
  reaper:['reapingEdge','scythe'],
  bell:['tollShell','bell'],
  fangs:['scarClaw','cross'],
  cannon:['slagShell','fuse'],
};

export function dragonRelicSeal(view,weapon,center,index){
  awakeningFx(view,'stormCrown',center,weapon.tone,{
    y:.20,lift:.76,life:.36+index*.05,size:.71+index*.12,spin:2.5,
  },weapon.id);
}

export function flameRelicDescent(view,weapon,center,wait,index){
  const side=index*2.4+.6;
  const blade=awakeningFx(view,'fallingSword',center,weapon.tone,{
    y:4.95,lift:-4.22,life:wait+.075,size:1.27,angle:side,opacity:.77,
  },weapon.id);
  blade.vertical.duration=Math.max(.075,wait);
}

export function nativeRelicSignature(view,weapon,origin,center,bearing,linked=false){
  const design=releases[weapon.id];
  if(!design)return;
  const [shape,layout]=design,palette=linked?0xfff1d5:weapon.tone;
  const fx=(form,where,settings,color=palette)=>awakeningFx(view,form,where,color,settings,weapon.id);
  switch(layout){
    case 'dash':
      for(let i=0;i<3;i++)fx(shape,wave(origin,bearing,.48+i*.64),{y:.42+i*.18,life:.21+i*.07,size:.58+i*.21,angle:-bearing,dx:Math.cos(bearing)*(1+i*.28),dz:Math.sin(bearing)*(1+i*.28)});
      break;
    case 'wing':
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const a=bearing+side*(.35+i*.26);
        fx(shape,wave(origin,a,1.0+i*.45),{y:.64+i*.28,size:.88,life:.45,angle:-a,dx:Math.cos(a)*1.7,dz:Math.sin(a)*1.7,lift:.46});
      }
      break;
    case 'shell':
      for(let i=0;i<6;i++)fx(shape,wave(origin,bearing+i*Math.PI/3,1.05),{y:.37,life:.72,size:1.1,angle:i*Math.PI/3,lift:.38});
      fx('frost',origin,{life:1.10,size:1.48});
      break;
    case 'anchor':
      fx(shape,center,{life:.67,y:2.85,lift:-2.44,size:1.44,spin:5,growth:.65});
      fx('trap',center,{life:1.33,size:2.20,spin:-1.4});
      break;
    case 'sight':
      for(let i=0;i<4;i++)fx(shape,wave(origin,bearing,2.0+i*1.30),{y:.48,life:.38+i*.12,size:.62,angle:-bearing,lift:.78});
      break;
    case 'sweep':
      for(let i=0;i<3;i++)fx(shape,origin,{y:.38+i*.46,size:1.17+i*.47,life:.46+i*.10,angle:bearing+i*2.2,spin:i%2?7:-6});
      break;
    case 'strings':
      for(let i=0;i<5;i++){
        const anchor=wave(center,bearing+Math.PI*.5,(i-2)*.40);
        fx(shape,wave(anchor,bearing,-1.48),{y:.45+i*.20,life:.59,size:.9,angle:Math.PI*.5-bearing,stretchZ:3.45,lift:.4});
      }
      break;
    case 'orbit':
      for(let i=0;i<8;i++)fx(shape,wave(origin,bearing+i*Math.PI*.25,2.32),{y:.41,life:.55,size:.55,angle:i*Math.PI*.25,spin:5});
      break;
    case 'scythe':
      fx(shape,center,{y:.90,life:.40,size:1.68,angle:bearing,lift:.72,spin:9});
      fx('notch',center,{y:.34,life:.57,size:2.12,angle:-bearing,spin:-4.3});
      break;
    case 'bell':
      for(let i=0;i<3;i++)fx(shape,center,{y:.44+i*.52,life:.53+i*.19,size:1.33-i*.26,lift:.65+i*.25});
      break;
    case 'cross':
      for(const side of [-1,1])for(let i=0;i<2;i++){
        const a=bearing+side*.49,where=wave(origin,a,1.15+i*1.0);
        fx(shape,where,{y:1.35-i*.42,life:.32+i*.12,size:1.18,angle:-a,dx:Math.cos(a)*2,dz:Math.sin(a)*2,lift:-.45});
      }
      break;
    case 'fuse':
      fx(shape,center,{y:3.78,life:.49,size:1.09,lift:-3.20,spin:8});
      fx('stone',center,{y:.30,life:.74,size:.79,lift:1.10,spin:-9});
      break;
  }
}
