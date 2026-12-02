import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const key='meow.weapon-mastery.v1';
export const masteryRelics=['qilin','flameblade','stormbow'];
const titles={
  qilin:()=>local('破盾追刺','破盾追刺','Shieldbreaker follow-up','盾破りの追撃'),
  flameblade:()=>local('引爆火痕','引爆火痕','Ignite the flame marks','炎の印を起爆'),
  stormbow:()=>local('滿弦雷鏈','满弦雷链','Full-draw lightning chain','引き絞りから連鎖雷撃'),
};
const goals={
  qilin:()=>local('用第三擊破盾，趁接技提示亮起追刺命中。','用第三击破盾，趁连招提示亮起追刺命中。',
    'Break the shield with your third attack, then land the linked thrust while the cue glows.',
    '3撃目で盾を壊し、連携の合図が光っている間に追撃を当てる。'),
  flameblade:()=>local('用第三擊重劈留下火痕，再用接技引爆，波及旁邊嘅靶。',
    '用第三击重劈留下火痕，再用连招引爆，波及旁边的靶。',
    'Leave a flame mark with your third attack, then detonate it with a linked skill that also hits a nearby target.',
    '3撃目の重斬りで炎の印を刻み、連携技で起爆して近くの別の標的も巻き込む。'),
  stormbow:()=>local('滿弦第三箭命中後接技，令閃電從命中靶跳去另一隻靶。',
    '满弦第三箭命中后接连招，让闪电从命中的靶跳到另一个靶。',
    'Land the full-draw third arrow, then link a skill to arc lightning to a second target.',
    '3撃目の引き絞った矢を当て、連携技で別の標的へ雷を連鎖させる。'),
};

const copies=()=>({
  title:local('連段練習同神器精通','连段练习和神器精通','Combo drills and relic mastery','連撃練習と神器の熟練'),
  drill:local('練習目前神器連段','练习当前神器连段','Drill the selected relic','選択中の神器で連撃を練習'),
  seal:local('已獲精通印記','已获精通印记','Mastery seal earned','熟練の印を獲得済み'),
  start:local('開始練習','开始练习','Start drill','練習開始'),
  combo:local('三擊接技','三击连招','Three hits into a skill','三連撃から連携技'),
  first:local('第一擊','第一击','First','1撃目'),
  second:local('第二擊','第二击','Second','2撃目'),
  third:local('第三擊','第三击','Third','3撃目'),
  link:local('接技','连招','Link','連携'),
  ready:local('第三擊命中！亮窗內按技能。','第三击命中！在提示亮起时按技能。',
    'Third hit landed. Tap skill while the cue is lit.','3撃目命中！合図が光っている間にスキルを押してください。'),
  extra:local('接招已施放，睇命中。','连招已施放，观察命中。','Linked skill released. Watch it land.','連携技を発動。命中を確認しましょう。'),
  restart:local('重新練習','重新练习','Reset drill','やり直す'),
  early:local('太早。見到第三擊命中提示先按技能。','太早。在第三击命中提示出现后再按技能。',
    'Too early. Wait for the third-hit cue before pressing skill.','早すぎます。3撃目の命中合図を待ってください。'),
  manual:local('點按技能先可接招。拖住放手會手動瞄準。','点击技能才能连招。拖动松手会手动瞄准。',
    'Tap the skill to link. Dragging uses manual aim.','連携するにはスキルをタップしてください。ドラッグでは手動照準になります。'),
  cooling:local('第三擊已命中，但技能仲冷卻緊。可以撳重新練習。','第三击已命中，但技能仍在冷却。可以点击重新练习。',
    'The third hit landed. Your skill is still on cooldown. Reset to try again.',
    '3撃目は命中しました。スキルはまだクールダウン中です。やり直して再挑戦できます。'),
  late:local('太遲，接技窗口已關閉。再試三擊。','太晚，连招窗口已关闭。再试三击。',
    'Too late. The link window closed. Try three attacks again.','遅すぎます。受付時間が終了しました。もう一度3連撃を試してください。'),
  miss:local('第三擊打空。靠近或轉向練習靶再試。','第三击未命中。靠近或转向练习靶再试。',
    'Third hit missed. Move closer or aim at the practice target.','3撃目が空振りしました。標的に近づくか、向きを合わせてください。'),
  wrong:local('接技冇完成目標。按重新練習再試。','连招未完成目标。点击重新练习再试。',
    'The linked skill missed its target requirement. Reset to try again.','連携技が条件を満たしませんでした。やり直して再挑戦してください。'),
  contact:local('三次普攻，等第三擊命中，再點技能。','三次普攻，等第三击命中，再点技能。',
    'Use three normal attacks. After the third connects, tap skill.','通常攻撃を3回。3撃目が当たったらスキルを押してください。'),
  success:local('三擊接技成功！','三击连招成功！','Linked combo complete!','三連撃からの連携に成功！'),
  award:local('神器精通成功，印記已加入圖鑑。','神器精通成功，印记已加入图鉴。',
    'Relic mastered. Your seal is now in the codex.','神器を習熟しました。図鑑に熟練の印が付きました。'),
});

const node=(tag,text)=>{
  const element=document.createElement(tag);
  if(text)element.textContent=text;
  return element;
};

export class WeaponMastery {
  constructor(storage){
    this.storage=storage;
    this.earned=new Set();
    this.refresh();
  }

  refresh(){
    try{
      const raw=JSON.parse(this.storage.getItem(key)??'null');
      if(Array.isArray(raw))for(const id of raw)if(masteryRelics.includes(id))this.earned.add(id);
    }catch { /* Mastery remains available in this session. */ }
  }

  award(id){
    this.refresh();
    if(!masteryRelics.includes(id)||this.earned.has(id))return false;
    this.earned.add(id);
    try{this.storage.setItem(key,JSON.stringify([...this.earned]));}catch { /* Keep the earned seal in memory. */ }
    return true;
  }

  caption(id){
    this.refresh();
    return this.earned.has(id)?`◆ ${copies().seal} · ${titles[id]()}`:'';
  }

  panel(draft,weapons,start){
    this.refresh();
    const copy=copies();
    const panel=node('section');panel.className='weapon-mastery';
    const detail=node('details');
    detail.append(node('summary',copy.title));
    const grid=node('div');grid.className='mastery-trials';
    for(const id of masteryRelics){
      const weapon=weapons.find(item=>item.id===id);
      const trial=node('article');
      trial.append(node('h4',t(weapon.name)),node('p',goals[id]()));
      const begin=node('button',`${copy.start} · ${titles[id]()}`);
      begin.type='button';begin.className='secondary';begin.dataset.masteryDrill=id;
      begin.addEventListener('click',()=>start(weapon,id));
      trial.append(begin);
      if(this.earned.has(id))trial.append(node('small',this.caption(id)));
      grid.append(trial);
    }
    const drill=node('button',copy.drill);
    drill.type='button';drill.className='secondary';drill.dataset.comboDrill='';
    drill.addEventListener('click',()=>start(draft.weapon,null));
    detail.append(grid,drill);
    panel.append(detail);
    return panel;
  }
}

export class ComboDrill {
  constructor(goal){
    this.goal=goal;
    this.reset();
  }

  reset(){
    this.step=0;
    this.state='contact';
    this.contact=null;
    this.brokeShield=false;
    this.targets=new Set();
    this.end=0;
    this.window=0;
    this.newSeal=false;
  }

  attack(step){
    if(this.state==='success')return;
    this.step=step;
    this.state='contact';
    this.contact=null;
    this.brokeShield=false;
    this.targets.clear();
  }

  arm(link,unit,kind){
    if(this.state==='success')return;
    this.contact??=unit;
    this.brokeShield||=kind==='break';
    this.end=link.until;
    this.window=link.window;
    this.state='ready';
  }

  miss(){
    if(this.step===3&&!this.contact&&this.state!=='success')this.state='miss';
  }

  cooling(unit){
    if(this.state==='success')return;
    this.contact=unit;
    this.state='cooling';
  }

  tap(link,manual,time){
    if(['success','extra','miss','cooling'].includes(this.state))return;
    if(this.contact&&time>=this.end)this.state='late';
    else if(manual&&link?.contacts.length)this.state='manual';
    else if(!link?.contacts.length)this.state='early';
  }

  cast(link,time){
    if(!link||this.state==='success')return;
    if(!this.goal){
      this.state='success';
      this.step=4;
      return;
    }
    this.state='extra';
    this.end=time+1.6;
  }

  hit(unit){
    if(this.state!=='extra')return false;
    this.targets.add(unit);
    const reached=this.targets.has(this.contact)&&(this.goal==='qilin'?this.brokeShield:this.targets.size>=2);
    if(reached){
      this.state='success';
      this.step=4;
    }
    return reached;
  }

  progress(time){
    if(this.state==='extra'&&time>=this.end)this.state='wrong';
    if(this.state==='ready'&&time>=this.end)this.state='late';
    return this.state==='ready'?Math.max(0,(this.end-time)/this.window):0;
  }

  mount(hud,restart){
    const copy=copies();
    const panel=node('section');
    panel.id='combo-drill';panel.className='combo-drill';
    const header=node('div');
    header.append(node('strong',this.goal?titles[this.goal]():copy.combo));
    const retry=node('button',copy.restart);
    retry.type='button';retry.className='secondary';retry.dataset.comboReset='';
    retry.addEventListener('click',restart);
    header.append(retry);
    const steps=node('ol');
    for(const label of [copy.first,copy.second,copy.third,copy.link])steps.append(node('li',label));
    this.message=node('p');
    this.message.setAttribute('role','status');
    this.gauge=node('i');
    const gauge=node('div');gauge.className='combo-drill-gauge';gauge.setAttribute('aria-hidden','true');
    gauge.append(this.gauge);
    panel.append(header,steps,this.message,gauge);
    this.panel=panel;
    this.steps=[...steps.children];
    this.copy=copy;
    hud.append(panel);
    this.paint(0);
  }

  paint(time){
    if(!this.panel)return;
    const fraction=this.progress(time);
    const step=this.step;
    const state=this.state;
    this.gauge.style.transform=`scaleX(${fraction.toFixed(3)})`;
    if(state===this.renderedState&&step===this.renderedStep)return;
    this.renderedState=state;
    this.renderedStep=step;
    this.panel.dataset.step=state;
    this.message.textContent=this.newSeal?this.copy.award:state==='contact'&&this.goal?goals[this.goal]():this.copy[state];
    for(const [index,item] of this.steps.entries()){
      const completed=state==='success'||index<step-1||(index===2&&!!this.contact);
      item.classList.toggle('complete',completed);
      if(state!=='success'&&index===Math.min(3,Math.max(0,this.contact?step:step-1)))item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    }
  }
}
