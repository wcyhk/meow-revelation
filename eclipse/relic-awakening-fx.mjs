import {friendlyWarningInk} from './threats.mjs?v=skill-finish-1';

export function relicWallFootprint(view,start,end,radius,duration,active){
  const dx=end.x-start.x,dz=end.z-start.z;
  view.warning?.('line',(start.x+end.x)/2,(start.z+end.z)/2,Math.hypot(dx,dz)+radius*2,
    duration,-Math.atan2(dz,dx),radius,friendlyWarningInk,active,undefined,friendlyWarningInk);
}

const libraryShapes={
  mirror:'prism-parry',relay:'arc-ray',wire:'pulse-beam',stone:'magma-fissure',
  ice:'ice-shatter',crown:'astral-convergence',trap:'quicksand-seal',prism:'prism-guard',
  frost:'frost-field',rift:'astral-gate',vortex:'energy-vortex',blade:'radiant-beam',
  wheel:'frost-wheel',fang:'thorn-crown',toxin:'venom-pool',needle:'frost-wheel',
  thread:'sustained-arc',glass:'magic-barrier',hourglass:'energy-vortex',sun:'fire-explosion',
  notch:'pulse-beam',feather:'electric-magic-arrow-strike',book:'arcane-matrix',door:'astral-gate',
  pillar:'hellfire-pillar',shadowWing:'shadow-glaive',cartWake:'dust-devil',forgeBrand:'burning-ground',
  inkTooth:'binding-curse',paperSeal:'arcane-matrix',cairn:'magma-fissure',lens:'prism-guard',
  spur:'arcane-missile',galeKnife:'spiral-gale',stormCrown:'thunder-strike',emberPinion:'flame-surge',
  icePlate:'ice-shield-study',gravityDial:'black-hole',fallingSword:'fireball',stormArrow:'electric-magic-arrow-strike',
  windSickle:'wind-vortex',harpString:'pulse-beam',sunDisk:'astral-convergence',reapingEdge:'azure-sweep',
  tollShell:'shockwave',scarClaw:'comic-ink-arcs',slagShell:'billowing-airburst',
};
const flying=new Set(['wheel','needle','feather','shadowWing','fallingSword','stormArrow','galeKnife']);
export const awakeningShapes=new Set(Object.keys(libraryShapes));

export function awakeningFx(view,shape,p,tint,{size=1,life=.5,y=.14,angle=0,dx=0,dz=0,lift=0,stretchZ}={}){
  const moving=dx||dz||lift<-.2;
  const asset=shape==='wheel'&&!moving?'arcane-matrix':libraryShapes[shape]??'energy-burst';
  const from={x:p.x,y,z:p.z};
  const now=()=>view.combatSpellFx?.elapsed??view.time??0;
  const started=now();
  const handle={follow:null,ttl:life,get age(){return now()-started;}};
  const options={angle:-angle,duration:life,primary:false,active:()=>handle.age<handle.ttl};
  if(moving){
    const travel=flying.has(shape)||lift<-.2;
    const target={x:p.x+dx,y:y+lift,z:p.z+dz};
    const bearing=Math.atan2(dz,dx);
    view.libraryCast?.(asset,travel?'projectile':'line',from,size,tint,undefined,
      {...options,target,angle:bearing,travelSeconds:travel?life:undefined});
  }else if(stretchZ){
    const bearing=Math.PI/2-angle,length=size*stretchZ;
    const target={x:p.x+Math.cos(bearing)*length,y,z:p.z+Math.sin(bearing)*length};
    view.libraryCast?.(asset,'line',from,size,tint,undefined,{...options,target,angle:bearing});
  }else{
    const follow={get x(){return handle.follow?.x??p.x;},get z(){return handle.follow?.z??p.z;}};
    view.libraryCast?.(asset,'area',from,size,tint,undefined,{...options,follow});
  }
  return handle;
}
