import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';

const fire=0xff854c;
const amber=0xffdd9a;
const teal=0xa5e9ea;
const oathLength=3;
const oathScale=.8;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const known=(value,list)=>list.includes(value)?value:null;
const enemy=(unit,time)=>unit.hp>0&&unit.age>=.23&&!unit.possessed&&!(unit.turnedUntil>time);
const wallReach=(hero,center)=>Math.min(6.3,Math.max(2.65,dist(hero,center)));
const labels={
  panel:()=>local('出發裝備','出发装备','Expedition kit','遠征装備'),
  backup:()=>local('副神器','副神器','Backup relic','副神器'),
  solo:()=>local('單持神器','单持神器','One relic','神器は一つ'),
  pairing:()=>local(
    '第三擊命中後輕撳技能，換副神器追擊。拖住仍可瞄準。兩把共用冷卻。主副揀同一把時只帶一把。',
    '第三击命中后轻按技能，切换副神器追击。拖动依然可以瞄准。两把共用冷却。主副相同则只带一把。',
    'Tap after a third-hit combo to swap and follow up. Drag to aim. Both relics share a cooldown. Choose two different relics to enable the swap.',
    '三段目を当ててスキルをタップすると、副神器に替えて追撃。ドラッグで照準。待ち時間は共通です。持ち替えには異なる神器が二つ必要です。',
  ),
  mod:()=>local('薪火裁決改造','薪火裁决改造','Hearthfire Judgment modification','薪火裁決の改造'),
  standard:()=>local('原裝','原装','Original','標準'),
  wall:()=>local('推進火牆','推进火墙','Advancing Firewall','進撃の火壁'),
  wallDetail:()=>local('火牆沿瞄準方向推進，橫掃成排敵人。','火墙沿瞄准方向推进，横扫成排敌人。',
    'Send a wide wall of fire down your aim line.','照準方向へ横長の火壁を押し出し、敵を一掃します。'),
  mark:()=>local('伏火印','伏火印','Ember Trap','伏火の紋'),
  markDetail:()=>local('喺落點留印。四秒內再撳技能可手動引爆，等敵人行入去先出手。','在落点留印。四秒内再次按技能可手动引爆，等敌人走进去再出手。',
    'Leave a mark where you aim. Press the skill again within four seconds to detonate it when enemies step inside.',
    '狙った地点に紋を設置。敵が踏み込んだら、4秒以内にスキルをもう一度押して起爆します。'),
  detonate:()=>local('引爆火印','引爆火印','Detonate Ember Trap','伏火を起爆'),
  tool:()=>local('戰術道具','战术道具','Tactical item','戦術アイテム'),
  empty:()=>local('空置','空置','Empty','なし'),
  shield:()=>local('小木盾','小木盾','Wooden shield','木の小盾'),
  shieldDetail:()=>local('舉盾一秒半，擋住迎面飛彈。','举盾一秒半，挡住迎面飞弹。','Raise a shield for 1.5 seconds to stop incoming shots from the front.','1.5秒間盾を構えて正面の飛び道具を防ぎます。'),
  hook:()=>local('鉤索','钩索','Grappling hook','引き寄せ鉤'),
  hookDetail:()=>local('拉近一隻小怪，打亂盾衛嘅陣形。','拉近一个小怪，打乱盾卫的阵形。','Pull one minor foe closer to break the enemy formation.','ザコ敵1体を引き寄せて陣形を崩します。'),
  toolEmpty:()=>local('範圍內冇可拉嘅小怪','范围内没有可拉的小怪','No minor foe in range','範囲内に引き寄せられる敵がいません'),
  oath:()=>local('三層守燈契約','三层守灯契约','Three-floor Lantern Oath','三階の守灯の誓い'),
  oathDetail:()=>local(
    '接住三層生命上限減 20%。唔拾回血光，守燈關保住至少一半燈火。成功可額外重抽祝福一次。',
    '接下来三层生命上限降低 20%。不拾取回血光，守灯关保住至少一半灯火。成功可额外重抽祝福一次。',
    'For the next three floors, max HP drops by 20%. Leave healing motes alone and keep at least half the lantern’s light in defense rooms. Earn one extra blessing redraw.',
    '次の3階は最大体力が20%低下。回復の光を拾わず、守灯階で灯火を半分以上守ると、祝福を1回引き直せます。',
  ),
  oathAccept:()=>local('接受契約','接受契约','Accept oath','誓いを受ける'),
  oathAccepted:()=>local('已接受契約','已接受契约','Oath accepted','誓いを受けました'),
  oathWon:()=>local('完成三層契約','完成三层契约','Three-floor oath fulfilled','三階の誓いを達成'),
  oathLost:()=>local('守燈契約已結束','守灯契约已结束','Lantern oath ended','守灯の誓いが終了'),
  oathPrize:()=>local('祝福重抽 +1','祝福重抽 +1','Blessing redraw +1','祝福引き直し +1'),
  oathEnded:()=>local('生命上限已復原','生命上限已恢复','Max HP restored','最大体力が元に戻りました'),
};

function button(text,action){
  const el=document.createElement('button');
  el.type='button';
  el.className='secondary';
  el.textContent=text;
  el.addEventListener('click',action);
  return el;
}

function paragraph(text){
  const el=document.createElement('p');
  el.textContent=text;
  return el;
}

function details(title){
  const root=document.createElement('details');
  root.className='expedition-kit-panel';
  const summary=document.createElement('summary');
  summary.textContent=title;
  root.append(summary);
  return root;
}

function selectField(text,options,onChange){
  const label=document.createElement('label');
  label.textContent=text;
  const field=document.createElement('select');
  for(const [value,name] of options){
    const choice=document.createElement('option');
    choice.value=value;
    choice.textContent=name;
    field.append(choice);
  }
  field.addEventListener('change',()=>onChange(field.value));
  label.append(field);
  return label;
}

export function expeditionKitPicker(weapons,draft){
  const root=details(labels.panel());
  const pair=selectField(labels.backup(),[['',labels.solo()],...weapons.map(weapon=>[weapon.id,t(weapon.name)])],
    value=>{draft.backup=value||null;});
  pair.querySelector('select').id='kit-backup';
  const info=paragraph('');
  const mod=selectField(labels.mod(),[['',labels.standard()],['wall',labels.wall()],['mark',labels.mark()]],value=>{
    draft.mod=value||null;
    info.hidden=!value;
    info.textContent=value?labels[value+'Detail']():'';
  });
  mod.querySelector('select').id='kit-flame-mod';
  info.hidden=true;
  const toolInfo=paragraph('');
  const item=selectField(labels.tool(),[['',labels.empty()],['shield',labels.shield()],['hook',labels.hook()]],value=>{
    draft.tool=value||null;
    toolInfo.hidden=!value;
    toolInfo.textContent=value?labels[value+'Detail']():'';
  });
  item.querySelector('select').id='kit-tool';
  toolInfo.hidden=true;
  root.append(pair,paragraph(labels.pairing()),mod,info,item,toolInfo);
  const oath=document.createElement('label');
  const opt=document.createElement('input');
  opt.type='checkbox';
  opt.id='kit-oath';
  opt.addEventListener('change',()=>{draft.oath=opt.checked?{first:1,cleared:0}:null;draft.oathUsed=opt.checked;});
  oath.className='expedition-oath-option';
  oath.append(opt,labels.oath());
  root.append(oath,paragraph(labels.oathDetail()));
  return root;
}

function loadOath(value){
  if(!Number.isInteger(value?.first)||value.first<1||value.first+oathLength-1>100)return null;
  if(!Number.isInteger(value.cleared)||value.cleared<0||value.cleared>=oathLength)return null;
  return {first:value.first,cleared:value.cleared};
}

export class ExpeditionKit {
  constructor(data,active,findWeapon){
    this.findWeapon=findWeapon;
    this.backup=typeof data?.backup==='string'&&data.backup!==active&&findWeapon(data.backup)?data.backup:null;
    this.mod=known(data?.mod,['wall','mark']);
    this.tool=known(data?.tool,['shield','hook']);
    this.oath=loadOath(data?.oath);
    this.oathUsed=!!this.oath||data?.oathUsed===true;
  }

  mount(game){
    game.ui.hud.querySelector('#expedition-tool')?.remove();
    game.ui.hud.querySelector('#expedition-oath')?.remove();
    this.control=button('',()=>this.useTool(game));
    this.control.id='expedition-tool';
    this.control.hidden=true;
    this.control.addEventListener('keydown',event=>{
      if(event.code==='Space')event.stopPropagation();
    });
    this.status=document.createElement('small');
    this.status.id='expedition-oath';
    this.status.setAttribute('role','status');
    this.status.hidden=true;
    game.ui.hud.append(this.status,this.control);
  }

  snapshot(){
    if(!this.backup&&!this.mod&&!this.tool&&!this.oathUsed)return;
    return {backup:this.backup,mod:this.mod,tool:this.tool,oath:this.oath?{...this.oath}:null,oathUsed:this.oathUsed};
  }

  partner(weapon){
    return this.backup&&this.backup!==weapon.id?this.findWeapon(this.backup):null;
  }

  exchange(active){
    const partner=this.partner(active);
    if(partner)this.backup=active.id;
    return partner;
  }

  replace(active,replacement){
    if(this.backup===replacement.id)this.backup=active.id===replacement.id?null:active.id;
  }

  modified(weapon){return weapon.id==='flameblade'?this.mod:null;}

  canDetonate(time){return !!this.trap&&this.trap.until>time;}

  setCap(hero,active){
    hero.oathCap=active?oathScale:1;
    if(!hero.naturalMaxHp)return;
    hero.maxHp=Math.floor(hero.naturalMaxHp*hero.oathCap);
    hero.hp=Math.min(hero.hp,hero.maxHp);
  }

  enter(game,floor){
    this.trap=null;
    this.shield=null;
    if(this.oath&&floor>this.oath.first+this.oath.cleared)this.finishOath(game,false);
    this.setCap(game.hero,!!this.oath&&floor===this.oath.first+this.oath.cleared);
  }

  clearFloor(game,floor,mission){
    if(!this.oath||floor<this.oath.first+this.oath.cleared)return;
    if(floor!==this.oath.first+this.oath.cleared||['defend','escort'].includes(mission?.plan?.type)&&mission.light<mission.plan.maxLight*.5){
      this.finishOath(game,false);
      return;
    }
    this.oath.cleared++;
    if(this.oath.cleared===oathLength)this.finishOath(game,true);
  }

  sip(game){
    if(this.oath&&game.stage.floor>=this.oath.first)this.finishOath(game,false);
  }

  finishOath(game,success){
    this.oath=null;
    this.setCap(game.hero,false);
    if(success)game.redraws++;
    this.receiptFloor=game.stage.floor;
    this.receipt=success?labels.oathWon()+' · '+labels.oathPrize():labels.oathLost()+' · '+labels.oathEnded();
    game.announce(labels.oath(),success?labels.oathWon():labels.oathLost(),success?labels.oathPrize():labels.oathEnded(),1.7);
  }

  offers(game,isBonus,stages){
    if(isBonus||game.sharedChallenge||game.testRun||game.practiceRun||game.duelMonster)return null;
    const floor=game.stage.floor;
    const oathOffer=!this.oathUsed&&floor+oathLength<=stages.length
      &&stages.slice(floor,floor+oathLength).some(stage=>stage.objective);
    const toolOffer=!this.tool&&floor%5===0&&floor<stages.length;
    const justAccepted=this.oath?.first===floor+1;
    const receipt=this.receiptFloor===floor?this.receipt:null;
    if(!oathOffer&&!toolOffer&&!receipt&&!justAccepted)return null;
    const panel=details(labels.panel());
    if(receipt){
      panel.append(paragraph(receipt));
      panel.open=true;
    }
    const live=()=>game.state==='blessing'&&!game.altar?.bonus&&game.stage.floor===floor;
    if(oathOffer){
      const accept=button(labels.oathAccept(),()=>{
        if(live()&&!this.oathUsed){
          this.oathUsed=true;
          this.oath={first:floor+1,cleared:0};
          game.showBlessing();
        }
      });
      panel.append(paragraph(labels.oathDetail()),accept);
    }else if(justAccepted){
      panel.append(paragraph(labels.oathAccepted()));
      panel.open=true;
    }
    if(toolOffer){
      for(const tool of ['shield','hook']){
        panel.append(button(labels[tool](),()=>{
          if(live()&&!this.tool){
            this.tool=tool;
            game.showBlessing();
          }
        }),paragraph(labels[tool+'Detail']()));
      }
    }
    return panel;
  }

  paint(game){
    const tool=game.state==='play'&&!game.discovery&&!game.escape?.ready&&!game.combatCloseup&&!game.mission?.carrying?this.tool:null;
    if(this.control.hidden!==!tool)this.control.hidden=!tool;
    if(tool&&this.control.dataset.tool!==tool){
      this.control.dataset.tool=tool;
      this.control.textContent=tool==='shield'?'◈':'↝';
      this.control.title=labels[tool+'Detail']();
      this.control.setAttribute('aria-label',labels[tool]());
    }
    const show=!!this.oath&&game.hero.oathCap<1;
    if(this.status.hidden===show)this.status.hidden=!show;
    if(show){
      const text=labels.oath()+' · '+this.oath.cleared+'/'+oathLength;
      if(this.status.textContent!==text)this.status.textContent=text;
    }
  }

  useTool(game){
    if(game.state!=='play'||game.discovery||game.escape?.ready||game.combatCloseup||game.mission?.carrying||!this.tool)return false;
    const {hero,view}=game;
    if(hero.hp<=0||hero.rolling>0)return false;
    if(this.tool==='shield'){
      this.shield={until:game.t+1.5,dx:hero.dx,dz:hero.dz};
      view.sealFx(hero.x,hero.z,teal,1.42,1.5,()=>!!this.shield&&game.t<this.shield.until);
      game.audio.impact('block','armor');
    }else{
      const dx=hero.dx,dz=hero.dz;
      let target,score=Infinity;
      for(const unit of game.enemies){
        const gap=dist(hero,unit);
        if(unit.kind==='boss'||!enemy(unit,game.t)||gap<=1.05||gap>6.4)continue;
        const dot=((unit.x-hero.x)*dx+(unit.z-hero.z)*dz)/gap;
        const rank=gap-(dot>0?dot*2:0);
        if(rank<score){target=unit;score=rank;}
      }
      if(!target){
        game.announce(labels.hook(),labels.toolEmpty(),'',1.1);
        return false;
      }
      const gap=dist(hero,target),px=(target.x-hero.x)/gap,pz=(target.z-hero.z)/gap;
      view.thrust(hero.x,hero.z,px,pz,gap,amber,false);
      const travel=Math.min(3.4,gap-1.05);
      const steps=Math.max(1,Math.ceil(travel/.42));
      for(let i=0;i<steps;i++)game.moveUnit(target,-px*travel/steps,-pz*travel/steps,.37);
      target.guardOpen=Math.max(target.guardOpen??0,1.15);
      target.stun=Math.max(target.stun??0,.55);
      view.spark(target.x,.75,target.z,amber,view.mobile?5:9,.61,'stone');
      game.audio.impact('light','armor');
    }
    this.tool=null;
    this.paint(game);
    return true;
  }

  blocksShot(game,x,z,hazard){
    const shield=this.shield;
    if(!shield||shield.until<=game.t||hazard?.kind!=='projectile')return false;
    const dx=game.hero.x-x,dz=game.hero.z-z;
    const fromX=hazard.dx??dx,fromZ=hazard.dz??dz;
    if(fromX*shield.dx+fromZ*shield.dz>-.08)return false;
    game.view.spark(game.hero.x+.51*shield.dx,.87,game.hero.z+.51*shield.dz,teal,game.view.mobile?4:7,.64,'ice');
    game.audio.impact('block','armor');
    return true;
  }

  invoke(game,aim,linked){
    const {hero,view}=game;
    if(this.mod==='mark'){
      const spot={x:aim.center.x,z:aim.center.z};
      const record={spot,until:game.t+4,power:hero.spellDamage*(linked?2.11:1.83),linked};
      this.trap=record;
      view.sealFx(spot.x,spot.z,fire,2.04,4,()=>this.trap===record);
      view.spark(spot.x,.42,spot.z,amber,view.mobile?7:11,.79,'fire');
      return;
    }
    const {dx,dz}=aim;
    const range=wallReach(hero,aim.center);
    const origin={x:hero.x,z:hero.z};
    const power=hero.spellDamage*(linked?1.34:1.12);
    const touched=new Set();
    for(let i=1;i<=4;i++)game.schedule((i-1)*.12,()=>{
      const x=origin.x+dx*range*i*.25,z=origin.z+dz*range*i*.25;
      const wave={x,z,kind:'line',angle:Math.atan2(dz,dx)+Math.PI/2,radius:4.65,width:.56,tint:fire,effect:'fire',pattern:'sweep'};
      game.bound(wave);
      view.threatImpact(wave);
      for(const offset of (view.mobile?[-1,1]:[-1.33,0,1.33])){
        view.relicWall?.({tone:fire},{x:wave.x-dz*offset,z:wave.z+dx*offset},wave.angle,.18);
      }
      for(const unit of game.enemies){
        const ex=unit.x-wave.x,ez=unit.z-wave.z;
        if(Math.abs(ex*dx+ez*dz)>.79||Math.abs(-ex*dz+ez*dx)>2.42||touched.has(unit)||!enemy(unit,game.t))continue;
        if(game.hit(unit,power,wave,.67,fire,'heavy',undefined,linked?'link':'skill'))touched.add(unit);
      }
    });
  }

  detonate(game){
    if(!this.canDetonate(game.t))return false;
    const {spot,power,linked}=this.trap;
    this.trap=null;
    const radius=2.52;
    game.view.threatImpact({...spot,kind:'circle',radius,tint:fire,effect:'fire',pattern:'burst'});
    game.view.shock(spot.x,spot.z,amber,radius,.91);
    game.audio.play('warning');
    for(const unit of game.enemies){
      if(enemy(unit,game.t)&&dist(spot,unit)<=radius)game.hit(unit,power,spot,1.16,fire,'heavy',undefined,linked?'link':'skill');
    }
    return true;
  }

  footprint(hero,weapon,aim){
    const mod=this.modified(weapon);
    if(mod==='mark')return {area:{...aim.center,radius:2.52}};
    if(mod!=='wall')return null;
    const {dx,dz}=aim;
    const length=wallReach(hero,aim.center);
    return {lane:{x:hero.x+dx*length/2,z:hero.z+dz*length/2,dx,dz,length,width:2.42}};
  }

  skillLabel(game,link){
    if(this.canDetonate(game.t))return labels.detonate();
    const partner=link&&this.partner(game.weapon);
    if(partner)return local('換神器追擊','切换神器追击','Relic swap follow-up','神器持ち替え追撃')+' · '+t(partner.name);
    const mod=this.modified(game.weapon);
    return mod?labels[mod]():null;
  }
}
