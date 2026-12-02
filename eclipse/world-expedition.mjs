import {ExpeditionRoomArt,roomWallBlocks} from './expedition-room-art.mjs';
import {local} from './journey-copy.mjs';
import {ExplorationFeatures} from './exploration-features.mjs';
import {t} from './locale.mjs';
import {fieldNotes} from './objectives.mjs?v=bestiary-1';

const memoryKey='meow.expedition-fallen-lantern.v1';
const duelRoutes={
  10:{dialogue:11,encounter:12},
  40:{dialogue:41,encounter:42},
};
const chamberFloors=new Set([10,30,40,70]);
const masonryAttacks=new Set(['pounce','lance','sweep','cleave','burst','cross','cinders']);
const floorNumber=floor=>Number.isInteger(floor)&&floor>=1&&floor<=100;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clipNote=note=>typeof note==='string'?[...note.trim()].slice(0,160).join(''):'';
const copy={
  lift:local('拎起祭燈','拿起祭灯','Lift shrine lantern','祭灯を持ち上げる'),
  drop:local('放低祭燈','放下祭灯','Set down shrine lantern','祭灯を置く'),
  carrying:local('搬燈時移動較慢，暫時無法攻擊或翻滾。','搬灯时移动较慢，暂时无法攻击或翻滚。','Carrying slows you down and prevents attacking or dodging.','運搬中は移動が遅くなり、攻撃や回避ができません。'),
  blocked:local('呢度放唔低祭燈。行去空位再試。','这里放不下祭灯。走到空地再试。','The lantern will not fit here. Try open ground.','ここには置けません。空いている場所で試してください。'),
  candle:local('拾回上一局嘅遺燈','拾回上一局的遗灯','Recover the fallen lantern','前回の残り灯を拾う'),
  memory:local('遺燈留言','遗灯留言','Lantern note','残り灯の伝言'),
  note:local('寫低一句畀下次入林嘅自己（可留空）。','写一句给下次入林的自己（可以留空）。','Leave a note for your next expedition (optional).','次の遠征に伝言を残す（任意）。'),
  known:local('呢區嘅線索已經抄入手記。遺燈仲可以留一句話。','这一区的线索已经抄进手记。遗灯还可以留一句话。',
    'This district’s clue is already in your journal. You can still leave a note here.','この地区の手掛かりはすでに手記にある。ここには伝言を残せる。'),
  store:local('儲存留言','保存留言','Save note','伝言を保存'),
  close:local('返回戰場','返回战场','Return to the room','戦場に戻る'),
  remnant:local('同頭目殘魂講話','与首领残魂说话','Speak to the warden’s spirit','番人の残魂と話す'),
  unseal:local('解除契印','解除契印','Release the seal','契印を解く'),
  bind:local('保留鎮印','保留镇印','Keep the binding','鎮印を残す'),
  verdict:local('守衛嘅契印','守卫的契印','The warden’s seal','番人の契印'),
  verdictText:local('守衛已經無力再戰。解除契印可以畀佢取回意志。留住鎮印可困住佢，但殘留嘅命令仍可傳畀下一隊守衛。',
    '守卫已无力再战。解除契印能让它取回意志。保留镇印可困住它，但残留的命令仍会传给下一队守卫。',
    'The warden can no longer fight. Breaking the seal returns its will. Keeping it bound contains the warden, but the order can still pass to the next patrol.',
    '番人はもう戦えない。契印を解けば意志を取り戻す。鎮印を残せば番人は動けないが、命令は次の巡回隊に受け継がれる。'),
  freeLine:local('守衛喺清醒嗰刻留下路標，話會幫你截住前面嘅巡邏隊。','守卫在清醒的一刻留下路标，说会帮你截住前方的巡逻队。',
    'Before leaving, the freed warden marked the road and promised to stop the next patrol.','正気に戻った番人は、次の巡回隊を止めると言い残し、道に目印をつけた。'),
  bindLine:local('留住嘅鎮印仍然傳出舊命令。前面有一名守衛會接令突擊。','保留的镇印仍在传出旧命令。前方有一名守卫会接令突击。',
    'The binding still transmits the old order. A guard ahead is preparing to charge.','残した鎮印は今も古い命令を送っている。この先で命令を受けた衛兵が突撃を準備している。'),
  freeEffect:local('獲釋守衛截住咗前排。趁佢哋失衡，避開兩側。','获释守卫截住了前排。趁它们失衡，避开两侧。',
    'The freed warden caught the front line off guard. The flanks are still active.','解放された番人が前衛を足止めした。側面の敵には気をつけよう。'),
  bindEffect:local('鎮印激起前排守衛嘅突擊。先閃過佢嘅第一輪進攻。','镇印激起了前排守卫的突击。先躲开它的第一轮进攻。',
    'The binding spurs the lead guard into a rush. Dodge its opening attack.','鎮印で先頭の衛兵が突進してくる。初撃をかわそう。'),
  fracture:local('引頭目出重擊去打裂牆','引首领用重击打裂墙壁','Bait a heavy attack into the cracked wall','ボスの強攻撃をひび割れた壁に当てる'),
  chamber:local('牆後暗室','墙后暗室','Chamber behind the wall','壁裏の隠し部屋'),
  breach:local('裂牆打開咗。入暗室可以睇密帳。','裂墙打开了。进入暗室可以查看密账。',
    'The wall has fallen. Step into the chamber to read the hidden register.','壁が崩れた。隠し部屋に入ると、密帳を読める。'),
  read:local('讀暗室密帳','读暗室密账','Read the hidden register','隠し部屋の密帳を読む'),
  ledger:local('帳簿背面有一道手改嘅線，標住運名箱經牆後繞過正門。看守收到封牆命令，負責入庫嘅商會書記就保留咗副本。',
    '账簿背面有一道手改的线，标出运名箱经墙后绕过正门。看守收到封墙命令，负责入库的商会书记保留了副本。',
    'A hand-drawn route on the back shows the name crates slipping behind the wall and past the main gate. The guild clerk kept a copy when the guards were told to brick up the passage.',
    '帳簿の裏に手描きの線がある。名を運ぶ箱は壁の裏を通って表門を避けていた。通路を塞げという命令が出たとき、商会の書記は写しを残した。'),
};

export function normalizeWorldChoices(values) {
  return Object.fromEntries(Object.keys(duelRoutes).filter(floor=>values?.[floor]==='free'||values?.[floor]==='bind')
    .map(floor=>[floor,values[floor]]));
}

const clueSource=value=>['story','field','known'].includes(value)?value:'field';

function restoreMemory(raw){
  const latest=raw?.latest;
  return {
    latest:floorNumber(latest?.floor)?{floor:latest.floor,source:clueSource(latest.source),seen:latest.seen===true}:null,
    notes:Object.fromEntries(Object.entries(raw?.notes??{}).filter(([floor,note])=>
      String(+floor)===floor&&floorNumber(+floor)&&clipNote(note)).map(([floor,note])=>[floor,clipNote(note)])),
  };
}

export class FallenLanternMemory {
  constructor(storage) {
    this.storage=storage;
    this.value=restoreMemory(null);
    this.refresh();
  }
  refresh(){
    try{
      const raw=this.storage.getItem(memoryKey);
      if(raw!==null)this.value=restoreMemory(JSON.parse(raw));
    }catch { /* Keep this browser session usable when storage is unavailable. */ }
  }
  save(){
    try {this.storage.setItem(memoryKey,JSON.stringify(this.value));}
    catch { /* The recovered text is still readable during this browser session. */ }
  }
  remember(floor,source){
    if(!floorNumber(floor))return;
    this.refresh();
    this.value.latest={floor,source:clueSource(source),seen:false};
    this.save();
  }
  find(floor){
    const {latest,notes}=this.value;
    const note=notes[floor]??'';
    if(latest?.floor===floor&&(!latest.seen||note))return {floor,source:latest.source,note};
    return note?{floor,source:'known',note}:null;
  }
  read(floor){
    this.refresh();
    if(this.value.latest?.floor!==floor)return;
    this.value.latest.seen=true;
    this.save();
  }
  leaveNote(floor,note){
    if(!floorNumber(floor))return;
    this.refresh();
    const line=clipNote(note);
    if(line)this.value.notes[floor]=line;
    else delete this.value.notes[floor];
    this.save();
  }
}

function element(tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text)node.textContent=text;
  return node;
}

const button=(label,action,style='secondary')=>{
  const control=element('button',style,label);
  control.type='button';
  control.addEventListener('click',action);
  return control;
};

const chapterRoute=(key,floor)=>Object.entries(duelRoutes).find(([,route])=>route[key]===floor)?.[0];

export class WorldExpedition {
  constructor(game,storage){
    this.game=game;
    this.art=new ExpeditionRoomArt(game.view.scene);
    this.memory=new FallenLanternMemory(storage);
    this.choices={};
    this.exploration=new ExplorationFeatures(this,storage);
  }

  active(){
    const {game}=this;
    return !game.testRun&&!game.practiceRun&&!game.duelMonster;
  }

  start(saved){
    this.clearRoom();
    this.choices=normalizeWorldChoices(saved?.worldChoices);
    this.recovered=new Set();
    this.memory.refresh();
    this.exploration.start(saved);
  }

  clearRoom(){
    if(this.game.mission?.carrying)this.game.mission.carrying=false;
    this.candle=this.remnant=this.chamber=null;
    this.followupApplied=false;
    this.art.clear();
    this.exploration.clear();
  }

  enter(bossLayout){
    const {game}=this;
    this.clearRoom();
    if(!this.active())return;
    const {stage}=game;
    const memory=!game.sharedChallenge&&this.memory.find(stage.floor);
    if(memory&&!this.recovered.has(stage.floor)){
      const position=this.openSpot([
        {x:stage.spawn.x-2,z:stage.spawn.z-1.2},{x:stage.spawn.x+2,z:stage.spawn.z-1.2},
        {x:stage.spawn.x-1.8,z:stage.spawn.z+1.25},{x:stage.spawn.x+1.8,z:stage.spawn.z+1.25},
      ]);
      if(position){
        this.candle={...position,memory};
        this.art.fallen(position);
      }
    }
    if(stage.boss&&chamberFloors.has(stage.floor))this.installChamber(bossLayout?.());
    this.exploration.enter();
  }

  openSpot(points){
    return points.find(point=>!this.game.isBlocked(point,.63)&&
      (!this.game.escape||distance(this.game.escape,point)>2.1));
  }

  installChamber(layout){
    const {game}=this;
    const side=game.escape?.x>3?-1:1;
    const arenaFixtures=[...(layout?.first?.pillars??[]),...(layout?.last?.pillars??[]),
      ...(layout?.first?.sites??[]),...(layout?.last?.sites??[])];
    for(const point of [
      {x:side*6.6,z:-3.4},{x:-side*6.6,z:-3.4},{x:side*8.2,z:.2},{x:-side*8.2,z:.2},
      {x:side*9.4,z:2.15},{x:-side*9.4,z:2.15},{x:side*5.5,z:4},{x:-side*5.5,z:4},
    ]){
      const clear=[-.95,0,.95].every(x=>[.83,-.50,-1.85,-2.48].every(z=>
        !game.isBlocked({x:point.x+x,z:point.z+z},.51)));
      const overlaps=arenaFixtures.some(site=>
        Math.abs(site.x-point.x)<1.65+(site.radius??.65)&&Math.abs(site.z-(point.z-1.2))<1.9+(site.radius??.65));
      if(!clear||overlaps||distance(game.escape??{x:0,z:-14},point)<4)continue;
      this.chamber={...point,opened:false,read:false};
      this.art.chamber(point);
      break;
    }
  }

  blocked(point,margin,previous){
    return (!!this.chamber&&roomWallBlocks(this.chamber,this.chamber.opened,point,margin))||
      this.exploration.blocked(point,margin,previous);
  }

  chamberHint(){return this.chamber?[copy.chamber,copy.fracture]:null;}

  bossImpact(hazard,withinThreat){
    const {chamber,game}=this;
    if(!chamber||chamber.opened||hazard.owner?.kind!=='boss'||hazard.owner.summoner||
      hazard.owner.hunt||hazard.friendly||hazard.windup?.interrupted||!masonryAttacks.has(hazard.pattern))return false;
    if(![-1.18,0,1.18].some(x=>withinThreat({x:chamber.x+x,z:chamber.z+.17},hazard)))return false;
    chamber.opened=true;
    this.art.crack();
    game.view.shock(chamber.x,chamber.z,0xfed39b,1.48,.67);
    game.view.spark(chamber.x,.77,chamber.z,0xeab682,game.view.mobile?9:17,.80,'stone');
    game.audio.impact('heavy','stone');
    game.announce(copy.chamber,copy.breach,'',1.75);
    return true;
  }

  roomCleared(){
    const {game}=this;
    if(game.mission?.carrying)game.mission.carrying=false;
    if(!this.active()||!duelRoutes[game.stage.floor]||this.choices[game.stage.floor])return;
    const side=(this.chamber?.x??1)>0?-1:1;
    const point=this.openSpot([{x:side*3.2,z:-2.2},{x:0,z:-1.9},{x:side*2.75,z:1.8},{x:-side*4.2,z:-.1}]);
    if(!point)return;
    this.remnant=point;
    this.art.showRemnant(point);
  }

  addDialogue(scene){
    const next=chapterRoute('dialogue',this.game.stage.floor);
    const choice=next&&this.choices[next];
    if(!choice)return scene;
    return {...scene,intro:[...scene.intro,{speaker:'narrator',text:choice==='free'?copy.freeLine:copy.bindLine}]};
  }

  followup(){
    const {game}=this;
    if(this.followupApplied||!this.active())return;
    const next=chapterRoute('encounter',game.stage.floor);
    const choice=next&&this.choices[next];
    if(!choice)return;
    const unit=game.enemies.find(enemy=>enemy.hp>0&&enemy.kind!=='boss');
    if(!unit)return;
    this.followupApplied=true;
    if(choice==='free'){
      unit.stun=Math.max(unit.stun,4.4);
      unit.exposed=Math.max(unit.exposed,4.4);
      game.view.shock(unit.x,unit.z,0x84efda,1.55,.79);
    }else{
      unit.guardOpen=0;
      unit.morale=12;
      unit.cool=Math.min(unit.cool,.43);
      game.view.shock(unit.x,unit.z,0xffbc77,1.55,.79);
    }
    game.announce(copy.verdict,choice==='free'?copy.unseal:copy.bind,choice==='free'?copy.freeEffect:copy.bindEffect,2.1);
  }

  rememberDown(reason){
    const {game}=this;
    if(!this.active()||game.sharedChallenge||reason==='leave'||!game.stage)return;
    const {stage}=game;
    const missed=stage.clue&&!game.journal.some(entry=>entry.title===stage.clue.title);
    const noted=game.journal.some(entry=>entry.title===fieldNotes(stage.chapter)[0]);
    this.memory.remember(stage.floor,missed?'story':noted?'known':'field');
  }

  limitInput(input,buffered){
    const mission=this.game.mission;
    if(!mission?.carrying)return input;
    buffered.dodge=buffered.spell=buffered.strike=0;
    return {...input,x:input.x*.68,z:input.z*.68,dodge:false,spell:false,strike:false};
  }

  carryAfterMove(){
    if(this.game.mission?.carrying)this.game.mission.followLantern();
  }

  interaction(){
    const {game,chamber,remnant,candle}=this;
    if(game.state!=='play'||!this.active())return null;
    const {hero,mission}=game;
    if(mission?.started&&!mission.escort&&!mission.finished&&mission.light>0&&(mission.carrying||distance(hero,mission.plan.altar)<1.47))
      return {label:mission.carrying?copy.drop:copy.lift,act:()=>this.carryLantern()};
    if(remnant&&distance(hero,remnant)<1.64)return {label:copy.remnant,act:()=>this.wardensChoice()};
    if(candle&&distance(hero,candle)<1.5)return {label:copy.candle,act:()=>this.readFallen()};
    if(chamber&&!chamber.opened&&Math.abs(hero.x-chamber.x)<1.9&&Math.abs(hero.z-chamber.z)<2.0)
      return {label:copy.fracture,act:()=>this.game.announce(copy.chamber,copy.fracture,'',1.5)};
    if(chamber?.opened&&!chamber.read&&Math.abs(hero.x-chamber.x)<1.20&&Math.abs(hero.z-(chamber.z-1.86))<.75)
      return {label:copy.read,act:()=>this.readChamber()};
    return this.exploration.interaction();
  }

  prompt(input){
    const choice=this.interaction();
    if(!choice)return false;
    const control=this.game.ui.inspect;
    control.hidden=false;
    const label=control.querySelector('span');
    if(label.textContent!==choice.label)label.textContent=choice.label;
    if(input.interact)choice.act();
    return true;
  }

  interact(){
    const choice=this.interaction();
    if(!choice)return false;
    choice.act();
    return true;
  }

  carryLantern(){
    const {game}=this;
    const {mission,hero}=game;
    if(!mission?.started||mission.finished||hero.rolling>0||hero.slash)return;
    if(mission.carrying){
      if(mission.putLanternDown())game.view.shock(mission.plan.altar.x,mission.plan.altar.z,0xffd89c,.92,.43);
      else game.announce(copy.drop,copy.blocked,'',1.18);
      return;
    }
    if(distance(hero,mission.plan.altar)>1.47)return;
    mission.carrying=true;
    mission.followLantern();
    game.announce(copy.lift,copy.carrying,'',1.6);
  }

  returnToRoom(){
    const {game}=this;
    game.closeModal();
    game.state='play';
    game.view.canvas.focus({preventScroll:true});
  }

  readFallen(){
    const {game,candle}=this;
    if(!candle)return;
    const {stage,view}=game;
    const {memory}=candle;
    this.recovered.add(stage.floor);
    this.memory.read(stage.floor);
    this.candle=null;
    if(this.art.echo)this.art.echo.visible=false;
    view.spark(candle.x,.49,candle.z,0xdaaaff,10,.55,'light');
    const hidden=fieldNotes(stage.chapter);
    const source=memory.source==='story'&&stage.clue?[stage.clue.title,stage.clue.record]:hidden.slice(2);
    const content=element('div','fallen-lantern-note');
    if(memory.source==='known')content.append(element('p','',copy.known));
    else content.append(element('h3','',t(source[0])),element('p','',t(source[1])));
    const label=element('label','',copy.note);
    const textarea=element('textarea','');
    textarea.maxLength=160;
    textarea.rows=3;
    textarea.value=memory.note;
    label.append(textarea);
    content.append(label);
    game.state='world-interlude';
    game.openModal({kind:'fallen-lantern',mark:'◇',kicker:copy.memory,title:copy.candle,copy:'',
      content,buttons:[button(copy.close,()=>this.returnToRoom()),button(copy.store,()=>{
        this.memory.leaveNote(stage.floor,textarea.value);
        this.returnToRoom();
      },'primary')]});
  }

  wardensChoice(){
    const {game,remnant}=this;
    const floor=game.stage.floor;
    if(!remnant||this.choices[floor])return;
    game.state='world-interlude';
    game.openDialogue(copy.verdict,t(game.stage.guardian.name),{
      cast:[],intro:[{speaker:'narrator',text:copy.verdictText}],
      options:[{id:'free',label:copy.unseal},{id:'bind',label:copy.bind}],
    },copy.close,selected=>{
      if(selected?.id==='free'||selected?.id==='bind'){
        this.choices[floor]=selected.id;
        this.remnant=null;
        this.art.hideRemnant();
        game.view.shock(remnant.x,remnant.z,selected.id==='free'?0x83edca:0xe8b37d,1.74,.63);
      }
      this.returnToRoom();
    });
  }

  readChamber(){
    const {game,chamber}=this;
    if(!chamber?.opened||chamber.read)return;
    chamber.read=true;
    game.state='world-interlude';
    game.openDialogue(copy.chamber,t(game.stage.name),{
      cast:[],intro:[{speaker:'narrator',text:copy.ledger}],
    },copy.close,()=>this.returnToRoom());
  }
}
