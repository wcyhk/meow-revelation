import {language} from './locale.mjs';

const groupTime=.20;
const lifetime=.65;
const cap=12;
const number=new Intl.NumberFormat(language,{maximumFractionDigits:0});

export class DamageReadout {
  constructor(hud){
    this.root=document.createElement('div');
    this.root.className='damage-readout';
    this.root.setAttribute('aria-hidden','true');
    this.root.hidden=true;
    this.hits=new Map();
    hud.append(this.root);
  }
  add(unit,damage,mark,time){
    if(!Number.isFinite(damage)||damage<=0)return;
    let hit=this.hits.get(unit);
    if(hit&&time-hit.started>groupTime){this.remove(unit,hit);hit=null;}
    if(!hit){
      if(this.hits.size>=cap){const [key,old]=this.hits.entries().next().value;this.remove(key,old);}
      const element=document.createElement('span');element.className='damage-number';
      hit={element,started:time,total:0};
      this.hits.set(unit,hit);this.root.append(element);
    }
    hit.total+=damage;hit.last=time;
    hit.element.classList.toggle('heavy',mark==='heavy'||mark==='break'||hit.element.classList.contains('heavy'));
    hit.element.textContent=number.format(hit.total);
  }
  remove(unit,hit){
    hit.element.remove();
    this.hits.delete(unit);
  }
  update(view,time,enabled){
    this.root.hidden=!enabled||!this.hits.size;
    if(!enabled){for(const [unit,hit] of this.hits)this.remove(unit,hit);return;}
    for(const [unit,hit] of this.hits){
      const age=time-hit.last;
      if(age>lifetime){this.remove(unit,hit);continue;}
      const point=view.project(unit.x,(unit.spec?.height??1)*.66,unit.z);
      hit.element.hidden=!Number.isFinite(point.x+point.y)||point.x<0||point.x>view.width||point.y<0||point.y>view.height;
      if(!hit.element.hidden){
        hit.element.style.transform=`translate3d(${Math.round(point.x)}px,${Math.round(point.y-age*38)}px,0) translateX(-50%)`;
        hit.element.style.opacity=String(Math.min(1,2.5*(1-age/lifetime)));
      }
    }
  }
}
