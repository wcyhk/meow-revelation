import * as T from '../three.min.mjs';
import {blessingRankCap,blessings,schools} from './blessings.mjs?v=journey-handoff-1';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {summonEnemy} from './summon-combat.mjs';

const schoolIds=Object.keys(schools);
const orderKey='meow-workshop-school-order';
const string=(...words)=>local(...words);
const integer=(value,cap)=>Math.min(cap,Math.max(0,Math.floor(Number(value)||0)));
const vendorFloor=floor=>floor>=4&&floor%6===4&&floor<100;
const cacheFloor=floor=>floor>=2&&floor%6===2&&floor<100;
const nextVendor=floor=>Array.from({length:6},(_,offset)=>floor+offset+1).find(vendorFloor);
const bankableCache=floor=>cacheFloor(floor)&&!!nextVendor(floor);
const bankedPayout=(seed,floor)=>10+(Math.imul(seed^floor,0x9e3779b1)>>>0)%10;
const currentRank=(game,relic)=>game.ranks.get(relic.id)??0;
const activeSummons=game=>game.relicCompanions?.some(unit=>unit.until>game.t)
  ||game.branchCombat?.skills?.has('robot-squad')||game.branchCombat?.skills?.has('cthun-hand')
  ||game.turnedSummonUntil>game.t&&game.enemies?.some(unit=>unit.hp>0&&unit.turnedUntil>game.t);

function el(tag,className,label){
  const node=document.createElement(tag);
  node.className=className;
  if(label)node.textContent=label;
  return node;
}

function action(label,callback,disabled=false){
  const button=el('button','secondary workshop-action',label);
  button.type='button';
  button.disabled=disabled;
  button.addEventListener('click',callback);
  return button;
}

function group(title,description){
  const wrapper=el('section','workshop-block');
  wrapper.append(el('h3','',title),el('p','',description));
  return wrapper;
}

function confirm(game,title,description,commit){
  game.openModal({kind:'blessing',mark:'◇',title,copy:description,buttons:[
    action(string('返回','返回','Back','戻る'),()=>game.showBlessing()),
    action(string('確認','确认','Confirm','確定'),()=>{
      if(game.state==='blessing'&&game.altar&&commit())return;
      if(game.altar)game.showBlessing();
    }),
  ]});
}

export function nearAttackScale(hero,unit,origin,source){
  return hero.farpoint&&source==='basic'&&origin&&Math.hypot(unit.x-origin.x,unit.z-origin.z)<1.8?.76:1;
}

export class ExpeditionWorkshop{
  constructor(game,saved){
    this.game=game;
    this.wallet=integer(saved?.wallet,1e5);
    this.deferred=integer(saved?.deferred,99);
    this.deposit=saved?.deposit&&saved.deposit.due===nextVendor(saved.deposit.from)
      ?{from:integer(saved.deposit.from,99),due:integer(saved.deposit.due,99),value:integer(saved.deposit.value,40)}:null;
    this.transfer=schoolIds.includes(saved?.transfer)?saved.transfer:null;
    this.lanternPatch=!!saved?.lanternPatch;
    this.appraised=!!saved?.appraised;
    this.serviceFloors=new Set(Array.isArray(saved?.serviceFloors)?saved.serviceFloors.filter(vendorFloor):[]);
    this.resetFocus();
  }

  snapshot(){
    return {wallet:this.wallet,deferred:this.deferred,deposit:this.deposit,transfer:this.transfer,
      lanternPatch:this.lanternPatch,appraised:this.appraised,serviceFloors:[...this.serviceFloors]};
  }

  economy(){
    const g=this.game;
    return !g.testRun&&!g.practiceRun&&!g.duelMonster&&!g.storyRun&&!g.sharedChallenge
      &&!g.relayMode&&!g.weeklyRules?.rule;
  }

  earn(gold){
    this.wallet+=integer(gold,1e4);
  }

  credit(gold){
    if(!this.economy())return;
    this.earn(gold);
    this.game.runGold+=gold;
    this.game.progress.change(data=>{data.gold+=gold;return true;});
    this.game.updateEntryBalance();
  }

  spend(gold){
    if(gold>this.wallet||!this.economy())return false;
    const success=this.game.progress.change(data=>{
      if(data.gold<gold)return false;
      data.gold-=gold;
      return true;
    });
    if(!success)return false;
    this.wallet-=gold;
    this.game.runGold=Math.max(0,this.game.runGold-gold);
    this.game.updateEntryBalance();
    return true;
  }

  enter(){
    this.clearStall();
    this.resetFocus();
    this.game.summonFocus?.hide();
    this.game.schoolOrder?.clear();
  }

  prepareAltar(altar){
    if(altar.bonus)return;
    const {game}=this;
    const floor=game.stage.floor;
    altar.redeemed=!!this.deferred&&floor>this.deferred;
    if(altar.redeemed)this.deferred=0;
    if(bankableCache(floor)&&this.appraised){
      this.appraised=false;
      altar.cacheIdentified=true;
    }
    if(this.economy()&&vendorFloor(floor)){
      this.placeStall();
      if(this.deposit&&this.deposit.due<=floor){
        const gold=this.deposit.value;
        this.deposit=null;
        this.credit(gold);
        altar.depositPaid=gold;
      }
    }
    altar.options=this.decorateOffers(altar.options);
  }

  decorateOffers(options){
    const {game}=this;
    const altar=game.altar;
    if(altar.bonus)return options;
    if(altar.redeemed&&options.length<4){
      const fourth=game.drawBlessings(game.blessingPool().filter(boon=>!options.includes(boon)))[0]
        ??blessings.find(boon=>!options.includes(boon));
      if(fourth)options=[...options,fourth];
    }else if(!altar.redeemed&&game.stage.floor>=12&&game.stage.floor%4===0){
      const capped=blessings.find(boon=>currentRank(game,boon)>=blessingRankCap(boon));
      if(capped&&!options.includes(capped))options=[...options.slice(0,2),capped];
    }
    return options;
  }

  canDefer(){
    const {game}=this;
    const altar=game.altar;
    return altar&&!altar.bonus&&!altar.redeemed&&!this.deferred&&game.stage.floor<100&&altar.options.length===3;
  }

  isOverflow(relic){
    return !relic.weaponId&&currentRank(this.game,relic)>=blessingRankCap(relic);
  }

  overflowLabel(){
    return string('已滿級 · 換回血或轉存','已满级 · 换回血或转存','Max rank · Heal or store','最大ランク · 回復か預け入れ');
  }

  overflow(relic){
    const {game}=this;
    if(!this.isOverflow(relic))return;
    const heal=()=>Math.max(0,Math.min(game.hero.maxHp-game.hero.hp,Math.ceil(game.hero.maxHp*.22)));
    game.openModal({kind:'blessing',mark:relic.mark,title:this.overflowLabel(),
      copy:string('立即回血，或者保留一級畀同流派嘅另一份祝福。只可轉存一份。',
        '立即回血，或者保留一级给同流派的另一份祝福。只能转存一份。',
        'Heal now or bank one rank for a different blessing in this school. You can bank one rank at a time.',
        '今すぐ回復するか、同じ系統の別の祝福に使える1ランクを預けます。保管できるのは1ランクまで。'),
      buttons:[
        action(string('返回','返回','Back','戻る'),()=>game.showBlessing()),
        action(string('回復 ','恢复 ','Heal ','回復 ')+Math.ceil(heal()),()=>{
          if(heal()<=0)return;
          game.hero.hp+=heal();
          game.completeBlessing(game.altar.bonus);
        },heal()===0),
        action(string('轉存一級','转存一级','Bank one rank','1ランク預ける'),()=>{
          if(this.transfer)return;
          this.transfer=relic.school;
          game.completeBlessing(game.altar.bonus);
        },!!this.transfer||game.stage.floor===100),
        action(string('放棄呢份祝福','放弃这份祝福','Leave this blessing','この祝福を見送る'),()=>game.completeBlessing(game.altar.bonus)),
      ]});
  }

  repairLantern(amount){
    if(!this.lanternPatch||amount<=0)return amount;
    this.lanternPatch=false;
    const {game}=this;
    const point=game.mission?.plan.altar;
    if(point)game.view.shock(point.x,point.z,0xffd88e,1.9,.8);
    return amount*.28;
  }

  altarPanel(){
    const {game}=this;
    if(game.altar.bonus)return null;
    const floor=game.stage.floor;
    const root=el('div','workshop-rewards');
    const add=(label,copy,options)=>{const section=group(label,copy);section.append(...options);root.append(section);};
    if(game.altar.redeemed)root.append(el('p','workshop-notice',string('延領祝福已到：四揀一。','延领奖励已到：四选一。','Deferred reward ready: choose one of four.','繰り越した報酬：4つから1つ選択。')));
    if(this.canDefer()){
      const name=string('延後領取','延后领取','Defer reward','報酬を繰り越す');
      const copy=string('跳過今次三揀一，下層獎勵改為四揀一。',
        '跳过本次三选一，下层奖励改为四选一。','Skip this pick. Choose one of four at the next altar.','今回は見送り、次の祭壇で4つから1つ選べます。');
      add(name,copy,[action(name,()=>confirm(game,name,copy,()=>{
        if(!this.canDefer())return false;
        this.deferred=floor;
        game.completeBlessing(false);
        return true;
      }))]);
    }
    if(this.transfer){
      const category=this.transfer;
      const name=string('領取轉存級數','领取转存等级','Redeem stored rank','預けたランクを使う');
      const candidates=blessings.filter(boon=>boon.school===category&&currentRank(game,boon)<blessingRankCap(boon));
      add(name,t(schools[category].name),candidates.map(boon=>action(t(boon.name),()=>confirm(game,name,t(boon.name),()=>{
        if(this.transfer!==category||currentRank(game,boon)>=blessingRankCap(boon))return false;
        this.transfer=null;
        game.applyBlessing(boon);
        return false;
      }))));
    }
    if(!this.economy())return root.childElementCount?root:null;
    if(bankableCache(floor)&&!game.altar.cacheChosen&&!this.deposit){
      const title=string('途中秘匣','途中秘匣','Trail cache','道中の宝箱');
      const claim=string('即領 8 金幣','立即领 8 金币','Take 8 coins','8コインを受け取る');
      const deposit=string('寄存，下次商人領取','寄存，下次从商人处领取','Bank until the next merchant','次の商人まで預ける');
      const value=bankedPayout(game.routeSeed,floor);
      const terms=game.altar.cacheIdentified
        ?string('寄存可領 '+value+' 金幣。倒地結束挑戰會失去寄存獎勵。','寄存可领取 '+value+' 金币。倒地结束挑战会失去寄存奖励。','Banked payout: '+value+' coins. Ending the expedition forfeits the deposit.','預けると'+value+'コイン。遠征に失敗すると失います。')
        :string('即時領取，或冒險寄存換更多。倒地結束挑戰會失去寄存獎勵。','立即领取，或冒险寄存获得更多。倒地结束挑战会失去寄存奖励。','Claim now or risk the deposit for more. Ending the expedition forfeits the deposit.','すぐ受け取るか、預けてより多く獲得。遠征に失敗すると失います。');
      add(title,terms,[
        action(claim,()=>confirm(game,claim,terms,()=>{
          if(game.altar.cacheChosen)return false;
          game.altar.cacheChosen=true;
          this.credit(8);
          return false;
        })),
        action(deposit,()=>confirm(game,deposit,terms,()=>{
          if(game.altar.cacheChosen||this.deposit)return false;
          game.altar.cacheChosen=true;
          this.deposit={from:floor,due:nextVendor(floor),value};
          return false;
        })),
      ]);
    }
    if(vendorFloor(floor)){
      const goldName=string('本局可用金幣','本局可用金币','Coins available this run','この遠征で使えるコイン');
      const options=[];
      const offer=(label,detail,cost,available,apply)=>action(label+' · '+cost,()=>confirm(game,label,detail,()=>{
        if(this.serviceFloors.has(floor)||!available()||!this.spend(cost))return false;
        this.serviceFloors.add(floor);
        apply();
        return false;
      }),this.serviceFloors.has(floor)||this.wallet<cost||!available());
      options.push(offer(string('回復生命','恢复生命','Restore health','体力回復'),
        string('回復 30% 最大生命。','恢复 30% 最大生命。','Restore up to 30% of maximum HP.','最大HPの30%まで回復します。'),8,
        ()=>game.hero.hp<game.hero.maxHp,()=>{game.hero.hp=Math.min(game.hero.maxHp,game.hero.hp+Math.ceil(game.hero.maxHp*.3));}));
      options.push(offer(string('修補祭燈','修补祭灯','Repair the shrine lamp','祭灯を修理'),
        string('往後第一次祭燈受擊減傷 72%。','之后第一次祭灯受击减伤 72%。','Absorb 72% of the next hit to a shrine lamp.','次に祭灯が受けるダメージを72%軽減します。'),
        9,()=>!this.lanternPatch,()=>{this.lanternPatch=true;}));
      options.push(offer(string('鑑定秘匣','鉴定秘匣','Appraise a cache','宝箱の鑑定'),
        string('預知下一個秘匣寄存嘅確實金額，鑑定後可照常領取。','预知下一个秘匣寄存的确切金额，鉴定后仍可正常领取。','Reveal the exact banked payout of the next cache.','次の宝箱を預けた場合の正確な報酬を表示します。'),
        3,()=>!this.appraised&&bankableCache(floor+4),()=>{this.appraised=true;}));
      const paid=game.altar.depositPaid;
      const details=goldName+' · '+this.wallet+(paid?' · '+string('寄存已兌現 +','寄存已兑现 +','Deposit redeemed +','預けた報酬 +')+paid:'');
      add(string('旅途商人','旅途商人','Travelling merchant','旅の商人'),details,options);
    }
    return root.childElementCount?root:null;
  }

  clearStall(){
    if(!this.stall)return;
    this.stall.removeFromParent();
    const materials=new Set();
    this.stall.traverse(node=>{
      node.geometry?.dispose();
      if(node.material)materials.add(node.material);
    });
    materials.forEach(material=>material.dispose());
    this.stall=null;
  }

  placeStall(){
    if(this.stall)return;
    const {game}=this;
    if(!game.view.scene||!game.escape)return;
    const point={x:game.escape.x+(game.escape.x>0?-1:1)*1.65,z:game.escape.z+1.0};
    game.bound(point,.7);
    const stall=new T.Group();
    stall.position.set(point.x,0,point.z);
    const material=(color,roughness,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
    const wood=material(0x3c201c,.84), brass=material(0xa3763d,.42,.63);
    const cloth=material(0x8e4536,.91);
    cloth.side=T.DoubleSide;
    const glass=new T.MeshBasicMaterial({color:0xffd285});
    function piece(geometry,paint,x,y,z){
      const mesh=new T.Mesh(geometry,paint);
      mesh.position.set(x,y,z);
      stall.add(mesh);
      return mesh;
    }
    for(const side of [-1,1]){
      piece(new T.CylinderGeometry(.038,.058,1.65,7),wood,side*.59,.82,0);
      piece(new T.CylinderGeometry(.09,.10,.055,8),brass,side*.59,1.43,.25);
      piece(new T.OctahedronGeometry(.102),glass,side*.59,1.29,.25);
      piece(new T.CylinderGeometry(.082,.095,.044,8),brass,side*.59,1.15,.25);
    }
    piece(new T.BoxGeometry(1.28,.10,.61),wood,0,.74,0);
    piece(new T.BoxGeometry(1.28,.04,.037),brass,0,.73,.312);
    const canopy=piece(new T.CylinderGeometry(.49,.55,1.42,14,1,true,0,Math.PI),cloth,0,1.63,0);
    canopy.rotation.set(0,0,Math.PI/2);
    for(const seam of [-.68,0,.68]){
      const piping=piece(new T.TorusGeometry(.52,.022,5,16,Math.PI),brass,seam,1.63,0);
      piping.rotation.y=Math.PI/2;
    }
    for(const side of [-1,1]){
      const valance=piece(new T.BoxGeometry(1.37,.17,.05),cloth,0,1.56,side*.52);
      valance.rotation.x=side*.1;
      for(const x of [-.54,-.27,0,.27,.54]){
        piece(new T.OctahedronGeometry(.038),brass,x,1.49,side*.552);
      }
    }
    for(const side of [-1,1])piece(new T.BoxGeometry(.36,.41,.40),wood,side*.32,.21,.04);
    for(const side of [-1,1])piece(new T.BoxGeometry(.38,.050,.42),brass,side*.32,.29,.04);
    piece(new T.CylinderGeometry(.18,.21,.27,8),wood,.31,.92,-.03);
    piece(new T.CylinderGeometry(.19,.19,.045,8),brass,.31,1.07,-.03);
    piece(new T.BoxGeometry(.23,.075,.27),brass,-.30,.84,.11);
    piece(new T.OctahedronGeometry(.09),glass,-.30,.95,.11);
    game.view.scene.add(stall);
    game.view.shock(point.x,point.z,0xffbf75,1.45,.9);
    this.stall=stall;
  }

  resetFocus(){
    this.focusUsed=false;
    this.focusTarget=null;
    this.focusUntil=0;
  }

  focus(){
    return this.game.t<this.focusUntil&&summonEnemy(this.game,this.focusTarget)?this.focusTarget:null;
  }

  command(target){
    if(this.focusUsed||!summonEnemy(this.game,target))return false;
    this.focusUsed=true;
    this.focusTarget=target;
    this.focusUntil=this.game.t+6;
    this.game.view.shock(target.x,target.z,0xffd284,1.32,.72);
    this.game.view.spark(target.x,.45,target.z,0xffd284,8,.72,'flare');
    this.game.audio.play('warning');
    return true;
  }
}

export class SummonFocus{
  constructor(game){
    this.game=game;
    this.armed=false;
    this.button=action(string('集火','集火','Focus summons','集中攻撃'),()=>this.toggle());
    this.button.classList.add('summon-focus');
    this.label=el('span','summon-focus-hint',string('點選敵人','点击敌人','Tap an enemy','敵をタップ'));
    this.pin=el('i','summon-focus-pin','⌖');
    this.pin.setAttribute('aria-hidden','true');
    this.hide();
    game.view.canvas.parentElement.append(this.button,this.label,this.pin);
    game.view.canvas.addEventListener('pointerdown',event=>this.point(event),{capture:true});
  }

  hide(){
    this.button.hidden=this.pin.hidden=this.label.hidden=true;
    this.armed=false;
  }

  toggle(){
    const {game}=this;
    if(game.state==='play'&&activeSummons(game)&&!game.workshop?.focusUsed)this.armed=!this.armed;
    this.paint();
  }

  point(event){
    const {game}=this;
    if(!this.armed||game.state!=='play'||event.button!==0)return;
    const rect=game.view.canvas.getBoundingClientRect();
    const x=event.clientX-rect.left,z=event.clientY-rect.top;
    let target,nearest=Infinity;
    for(const enemy of game.enemies){
      if(!summonEnemy(game,enemy))continue;
      const hit=game.view.project(enemy.x,enemy.kind==='boss'?1.7:.8,enemy.z);
      const gap=Math.hypot(hit.x-x,hit.y-z);
      if(gap<nearest&&gap<(enemy.kind==='boss'?62:42)){
        nearest=gap;
        target=enemy;
      }
    }
    if(!target||!game.workshop.command(target))return;
    event.preventDefault();
    event.stopImmediatePropagation();
    this.armed=false;
    this.paint();
  }

  paint(){
    const {game}=this;
    if(game.state!=='play'||!game.workshop?.focusUsed&&!activeSummons(game)){this.hide();return;}
    const target=game.workshop?.focus();
    this.button.hidden=!!game.workshop?.focusUsed;
    this.button.setAttribute('aria-pressed',String(this.armed));
    this.label.hidden=!this.armed;
    this.pin.hidden=!target;
    if(target){
      const point=game.view.project(target.x,target.kind==='boss'?2.35:1.55,target.z);
      this.pin.style.transform='translate('+Math.round(point.x)+'px,'+Math.round(point.y)+'px) translate(-50%,-50%)';
    }
  }
}

export class SchoolOrder{
  constructor(){
    this.pending=new Map();
    this.order=[];
    try{
      const order=JSON.parse(localStorage.getItem(orderKey));
      if(Array.isArray(order))this.order=[...new Set(order.filter(id=>schoolIds.includes(id)))];
    }catch{}
    if(this.order.length!==schoolIds.length)this.order=[];
  }

  clear(){this.pending.clear();}

  queue(game,school,attacker){
    if(!game.learned.has(school)||game.t<(game.autoReady.get(school)??0)||game.state!=='play')return false;
    if(attacker||!this.pending.has(school))this.pending.set(school,attacker);
    return true;
  }

  flush(game,perform){
    if(!this.pending.size)return;
    if(game.state!=='play'){this.clear();return;}
    const floor=game.stage.floor;
    let delay=0;
    const queued=[...this.pending];
    this.pending.clear();
    for(const [school,attacker] of queued.sort(([a],[b])=>this.order.indexOf(a)-this.order.indexOf(b))){
      if(delay===0){
        if(perform(game,school,attacker))delay=.23;
      }else{
        const lock=game.t+delay;
        game.autoReady.set(school,lock);
        game.schedule(delay,()=>{
          if(game.state!=='play'||game.stage.floor!==floor)return;
          if(game.autoReady.get(school)===lock)game.autoReady.delete(school);
          perform(game,school,attacker);
        });
        delay+=.23;
      }
    }
  }

  save(){
    try{localStorage.setItem(orderKey,JSON.stringify(this.order));}catch{}
  }

  panel(){
    const wrapper=group(string('自動祝福次序','自动祝福顺序','Automatic blessing order','自動祝福の順序'),
      string('同時符合條件時，按呢個次序施放。','同时满足条件时，按此顺序释放。','Choose which school goes first when several trigger together.','複数の条件を同時に満たしたときに発動する順番です。'));
    const controls=el('div','school-order-controls');
    const list=el('div','school-order-list');
    const render=()=>{
      const custom=this.order.length>0;
      const toggle=action(custom?string('恢復原有次序','恢复原有顺序','Restore default order','既定に戻す')
        :string('自訂次序','自定义顺序','Customize order','順序を変更'),()=>{
        this.order=custom?[]:[...schoolIds];
        this.save();
        render();
      });
      controls.replaceChildren(toggle);
      list.replaceChildren(...this.order.map((school,index)=>{
        const row=el('div','school-order-row');
        row.append(el('strong','',(index+1)+'. '+t(schools[school].name)));
        for(const [shift,mark,label] of [[-1,'↑',string('上移','上移','Move up','上へ')],[1,'↓',string('下移','下移','Move down','下へ')]]){
          const step=index+shift;
          const button=action(mark,()=>{
            [this.order[step],this.order[index]]=[this.order[index],this.order[step]];
            this.save();
            render();
            list.children[step]?.querySelector(shift<0?'button:first-of-type':'button:last-of-type')?.focus();
          },step<0||step>=this.order.length);
          button.setAttribute('aria-label',t(schools[school].name)+' '+label);
          row.append(button);
        }
        return row;
      }));
    };
    wrapper.append(controls,list);
    render();
    return wrapper;
  }
}

export function trainingRespec(profile,items,onSave){
  const label=string('重配基礎能力','重配基础能力','Reallocate training','訓練ポイントを振り直す');
  const panel=el('details','workshop-block training-respec');
  panel.append(el('summary','',label));
  const choices=el('div','');
  panel.append(choices);
  let draft;
  const render=()=>{
    const existing=profile.data.training;
    const total=items.reduce((sum,item)=>sum+existing[item.id],0);
    const remaining=total-items.reduce((sum,item)=>sum+draft[item.id],0);
    const changed=items.some(item=>existing[item.id]!==draft[item.id]);
    const note=el('p','',string('未分配訓練點','未分配训练点','Unspent training points','未使用の訓練ポイント')+' · '+remaining);
    note.setAttribute('aria-live','polite');
    choices.replaceChildren(note,...items.map(item=>{
      const row=el('div','school-order-row');
      row.append(el('strong','',t(item.name)+' · '+draft[item.id]+'/'+item.costs.length));
      for(const [step,mark,verb] of [[-1,'−',string('減一點','减一点','Remove one point','1ポイント減らす')],[1,'+',string('加一點','加一点','Add one point','1ポイント増やす')]]){
        const disabled=step>0?(remaining===0||draft[item.id]===item.costs.length):draft[item.id]===0;
        const button=action(mark,()=>{
          draft[item.id]+=step;
          render();
          choices.querySelector('[data-allocation="'+item.id+':'+step+'"]')?.focus();
        },disabled);
        button.dataset.allocation=item.id+':'+step;
        button.setAttribute('aria-label',t(item.name)+' · '+verb);
        row.append(button);
      }
      return row;
    }),action(string('儲存配點','保存加点','Save allocation','振り直しを保存'),()=>{
      if(profile.respecTraining(draft)){
        panel.open=false;
        onSave();
      }
    },!changed||remaining!==0));
  };
  panel.addEventListener('toggle',()=>{
    if(!panel.open)return;
    draft={...profile.data.training};
    render();
  });
  return panel;
}
