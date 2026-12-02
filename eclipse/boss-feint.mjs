export const feintLead=.30;
const meleeForms=new Set(['forest-11','forest-12','forest-13','forest-3','forest-15','forest-16','forest-19']);

export function feintAttacks(spec){
  if(spec.finalWarden||spec.relicWeapon)return [];
  if(meleeForms.has(spec.model?.id)||spec.attacks?.includes('lance')&&spec.attacks?.includes('sweep'))
    return ['lance','sweep'];
  return [];
}

export function canUseFeint(unit,index,pattern){
  const {spec}=unit;
  return unit.kind==='boss'&&!spec.finalWarden&&!unit.summoner&&!unit.hunt&&index%3!==2
    &&(pattern==='lance'||pattern==='sweep')&&feintAttacks(spec).length>0;
}

export function feintFinish(unit,target,index,seed){
  const distance=Math.hypot(target.x-unit.x,target.z-unit.z);
  const roll=((seed>>>0)+Math.imul(index,11)+Math.imul(unit.bossPhase??0,7))&3;
  const thrust=distance>5.7?roll!==0:distance<3.4?roll===0:roll<2;
  return thrust?'lance':'sweep';
}
