import * as T from '../three.min.mjs';

let mark;
function glyph(){
  if(mark)return mark;
  const canvas=document.createElement('canvas');
  canvas.width=128;
  canvas.height=128;
  const ink=canvas.getContext('2d');
  ink.fillStyle='#eadabc';
  ink.strokeStyle='#eadabc';
  ink.lineJoin='bevel';
  ink.lineCap='square';
  ink.lineWidth=9;
  ink.beginPath();
  ink.moveTo(64,9);
  ink.lineTo(112,64);
  ink.lineTo(64,118);
  ink.lineTo(16,64);
  ink.closePath();
  ink.stroke();
  for(let i=0;i<3;i++){
    const x=43+i*15;
    ink.beginPath();
    ink.moveTo(x,82-i*3);
    ink.lineTo(x+10,50-i*3);
    ink.stroke();
  }
  for(const [x,y] of [[64,22],[100,64],[64,105],[28,64]])ink.fillRect(x-3,y-3,6,6);
  mark=new T.CanvasTexture(canvas);
  mark.colorSpace=T.SRGBColorSpace;
  mark.anisotropy=4;
  return mark;
}

function mesh(parent,geometry,material,x,y,z){
  const item=new T.Mesh(geometry,material);
  item.position.set(x,y,z);
  parent.add(item);
  return item;
}

function badge(parent,width,x,y,z,color){
  return mesh(parent,new T.PlaneGeometry(width,width),new T.MeshBasicMaterial({
    color,map:glyph(),alphaTest:.25,polygonOffset:true,polygonOffsetFactor:-1,
  }),x,y,z);
}

export function paintGuardSeal(rig){
  if(!rig?.body)return null;
  const seal=badge(rig.body,.30,.13,.47,.558,0xe4ae72);
  seal.name='Merchants’ receiving stamp';
  seal.rotation.y=.18;
  return seal;
}

export function putReliefSacks(parent,stage){
  if(![1,11,31,51].includes(stage.floor))return;
  const load=new T.Group();
  load.name='Guild relief sacks';
  load.position.set(-3.35,0,-1.45);
  load.rotation.y=.12;
  const weave=new T.MeshStandardMaterial({color:0x927453,roughness:.96});
  const seam=new T.MeshStandardMaterial({color:0x544334,roughness:.92});
  for(const [i,x] of [-.58,.50].entries()){
    const sack=new T.Group();
    sack.position.x=x;
    sack.scale.setScalar(i?.82:1);
    sack.rotation.z=i?.17:-.08;
    load.add(sack);
    const profile=[[0,.035],[.39,.035],[.49,.16],[.51,.40],[.47,.72],[.34,.99],[.14,1.12],[.19,1.23],[.24,1.27],[0,1.27]];
    mesh(sack,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),16),weave,0,0,0);
    const tie=mesh(sack,new T.TorusGeometry(.147,.026,6,16),seam,0,1.12,0);
    tie.rotation.x=Math.PI/2;
    const label=badge(sack,.43,0,.59,.515,0x51332c);
    label.rotation.x=-.07;
  }
  parent.add(load);
}

export function buildCampWitness(person){
  const group=new T.Group();
  group.name=person.name;
  group.position.set(person.x,0,person.z);
  const wool=new T.MeshStandardMaterial({color:person.color,roughness:.92});
  const face=new T.MeshStandardMaterial({color:0x65514e,roughness:.83});
  const wood=new T.MeshStandardMaterial({color:0x473629,roughness:.94});
  const lamp=new T.MeshBasicMaterial({color:0xfac182});
  const mantle=mesh(group,new T.CylinderGeometry(.23,.40,.78,11,2),wool,0,.49,0);
  mantle.scale.z=.72;
  mesh(group,new T.SphereGeometry(.28,13,10),face,0,1.02,.02);
  for(const side of [-1,1]){
    const ear=mesh(group,new T.ConeGeometry(.12,.29,7),face,side*.19,1.26,.022);
    ear.rotation.z=-side*.24;
    mesh(group,new T.SphereGeometry(.026,8,6),lamp,side*.109,1.04,.267);
    mesh(group,new T.BoxGeometry(.12,.24,.14),wood,side*.22,.11,.06);
  }
  mesh(group,new T.CylinderGeometry(.085,.085,.19,8),lamp,.29,.56,.14);
  const gate=mesh(group,new T.BoxGeometry(1.05,.095,.12),wood,0,.19,.42);
  gate.rotation.y=.29;
  return group;
}
