import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {roomBounds} from './lantern-route.mjs?v=twin-rig-2';
import {rescueListeningAt} from './story-expedition.mjs';
import {ExplorationArt,glassPalette,sanctuaryPreview} from './exploration-art.mjs';

const words={
  map:()=>local('探索地圖','探索地图','Exploration map','探索地図'),
  mapHint:()=>local('地圖只記低行過嘅地方。','地图只记录走过的地方。','The map records paths you have walked.','歩いた場所だけが地図に記されます。'),
  here:()=>local('你嘅位置','你的位置','You','現在地'),
  exit:()=>local('出口','出口','Exit','出口'),
  branch:()=>local('岔路','岔路','Fork','分かれ道'),
  wall:()=>local('裂牆','裂墙','Cracked wall','ひび割れた壁'),
  canal:()=>local('水渠','水渠','Canal','水路'),
  glass:()=>local('彩窗側房','彩窗侧室','Stained-glass alcove','彩窓の小部屋'),
  puzzle:()=>local('轉動彩窗，令投喺地上嘅三個印記，同牆上由左至右嘅次序一樣。','转动彩窗，让投在地上的三个印记与墙上从左至右的顺序一致。','Turn the windows until their three projected marks match the wall from left to right.','彩窓を回し、床に映る三つの印を壁の印と左から順にそろえてください。'),
  wallMarks:()=>local('牆上印記','墙上印记','Marks on the wall','壁の印'),
  chest:()=>local('打開寶櫃','打开宝柜','Open the cache','宝箱を開ける'),
  mismatch:()=>local('印記未對齊。','印记尚未对齐。','The marks are still misaligned.','印がまだそろっていません。'),
  solved:()=>local('已獲得一次祝福重抽。','已获得一次祝福重抽。','Earned one blessing reroll.','祝福の引き直しを1回獲得しました。'),
  intercept:()=>local('截聽守衛傳令','截听守卫传令','Intercept the guard’s message','衛兵の伝令を傍受する'),
  dossier:()=>local('暗房守衛嘅證詞','暗室守卫的证词','Testimony from the darkroom','暗室の衛兵の証言'),
  guard:()=>local(
    '我喺暗房抄名冊嗰晚，收到兩份相反嘅命令。王座要我查人點解失蹤，工頭就要我熄北門嘅燈。小燈喺門罅塞咗一張字條畀我，話佢一直認得返屋企條路，叫我唔好抹走屋企人嘅名。',
    '我在暗室抄名册的那晚收到了两份相反的命令。王座让我调查失踪者，工头却要我熄灭北门的灯。小灯从门缝递来一张纸条，说自己始终认得回家的路，让我别抹掉家人的名字。',
    'The night I copied the ledger in the darkroom, two orders came in. The throne told me to investigate the missing. The foreman told me to put out the north gate lamps. Glimmer slipped a note under the door. They still knew the way home and begged me to leave their family’s names untouched.',
    '暗室で名簿を写していた夜、相反する命令が届いた。玉座からは行方不明者を調べろ。親方からは北門の灯を消せ。ルゥが扉の隙間から紙切れを差し込んだ。「帰り道は覚えてる。家族の名前は消さないで」'),
  log:()=>local('聲音手記','声音手记','Sound journal','音の手記'),
  listen:()=>local('記低環境聲','记录环境声','Record this sound','環境音を記録'),
  recorded:()=>local('已記入聲音手記','已记入声音手记','Added to the sound journal','音の手記に記録しました'),
  useSound:()=>local('用喺主頁','设为主页背景声','Use on title screen','タイトル画面で流す'),
  useDefault:()=>local('關掉主頁環境聲','关闭主页环境声','Turn off title ambience','タイトル環境音をオフ'),
  sample:()=>local('試聽','试听','Preview','試聴'),
  soundNeed:()=>local('每區集齊三段聲，就可以設做主頁背景。','每区集齐三段声音，就可以设为主页背景。','Record all three sounds in a district to unlock its title-screen ambience.','各区域で3つの音を集めると、タイトル画面の環境音が解放されます。'),
  repairs:()=>local('修復營地祭殿','修复营地祭殿','Restore the camp sanctuary','野営地の聖堂を修復'),
  salvage:()=>local('修復用戰利品','修复用战利品','Restoration salvage','修復用の戦利品'),
  salvageHint:()=>local('主線每層頭目第一次擊敗並離場時，會帶返一份戰利品。','主线每层首领首次被击败并离开时，会带回一份战利品。','Bring back one piece of salvage the first time you defeat each story-floor boss and leave the floor.','本編で各階のボスを初めて倒してその階を出ると、戦利品を1つ持ち帰れます。'),
  tower:()=>local('鐘樓','钟楼','Bell tower','鐘楼'),
  towerNote:()=>local('鐘聲返嚟喇，夜晚返營地可以循聲搵路。','钟声回来了，夜晚回营地可以循声找路。','Its restored bells guide you home at night.','よみがえった鐘の音が、夜の帰り道を教えてくれる。'),
  mural:()=>local('林史壁畫','森林壁画','Forest mural','森の壁画'),
  muralNote:()=>local('牆上重新見到變故前嘅森林同朝陽。','墙上重新看得到变故前的森林和朝阳。','The mural shows the forest in the days when dawn still reached it.','壁画に描かれていた、朝日がまだ届いていた頃の森が姿を現した。'),
  done:()=>local('已修復','已修复','Restored','修復済み'),
  crew:()=>local('安排營地支援','安排营地支援','Dispatch camp support','野営地の支援を手配'),
  crewHint:()=>local('每章派一位已救返營地嘅角色。入章後喺路上領取支援。','每章派一位已救回营地的角色，进入该章后在路上领取支援。','Assign one rescued helper per chapter. Collect their support on the road.','各章に救助済みの仲間を1人手配し、道中で支援を受け取れます。'),
  none:()=>local('無人出勤','无人出勤','No helper','支援なし'),
  chapter:chapter=>local(`第 ${chapter} 章`,`第 ${chapter} 章`,`Chapter ${chapter}`,`第${chapter}章`),
  shed:()=>local('領取支援','领取支援','Collect support','支援を受け取る'),
  rationer:()=>local('多一次祝福重抽','额外一次祝福重抽','One extra blessing reroll','祝福の引き直しが1回増える'),
  waterwright:()=>local('回復 35% 生命','恢复 35% 生命','Recover 35% health','体力を35%回復'),
  smith:()=>local('修補護甲後擋下一次受傷','修补护甲后抵挡一次伤害','Mended armour absorbs the next hit','修理した鎧で次の一撃を防ぐ'),
  frozen:()=>local('結冰通道','结冰通道','Ice crossing','氷の足場'),
  burnt:()=>local('枯藤燒開','枯藤烧开','Bramble burned away','枯れ蔓を焼き払った'),
  drained:()=>local('水閘已開，留意低層嘅敵人','水闸已开，留意下层敌人','The sluice is open. Watch the lower approach.','水門が開いた。低い通路から来る敵に注意。'),
  back:()=>local('返回','返回','Back','戻る'),
};
const mapKey='meow.exploration.v1';
const glassFloors=new Set([7,17,27,37,47,67,87]);
const canalFloors=new Set([16,19,26,36,46,56,66,76,86,96]);
const guardFloor=27;
const restoreCosts={tower:2,mural:3};
const helpers=[4,18,58].map(rescueListeningAt);
const sounds=[
  {id:'well',ink:0xa5dcfb,label:()=>local('井水','井水','Well water','井戸水')},
  {id:'bell',ink:0xf4bb76,label:()=>local('風鐘','风铃','Wind chimes','風鈴')},
  {id:'gear',ink:0xd89ad8,label:()=>local('舊齒輪','旧齿轮','Old gears','古い歯車')},
];
const soundDistrict=index=>[
  local('村門林徑','村门林径','Village outskirts','村門の小径'),
  local('銀霧迴廊','银雾回廊','Silvermist galleries','銀霧の回廊'),
  local('後段遺跡','后段遗迹','Inner ruins','奥の遺構'),
][index];
const soundFloors=new Map([[2,0],[4,1],[6,2],[12,2],[13,0],[16,1],[61,1],[64,0],[68,2]]);
const soundAt=floor=>soundFloors.has(floor)?{district:floor<10?0:floor<20?1:2,format:soundFloors.get(floor)}:null;
const keyOf=point=>`${Math.floor(point.x)},${Math.floor(point.z)}`;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

function uniqueIntegers(value,accept){
  return [...new Set(Array.isArray(value)?value.filter(n=>Number.isInteger(n)&&accept(n)):[])];
}

export function normalizeExploration(value){
  const soundbook=uniqueIntegers(value?.soundbook,n=>n>=0&&n<9);
  const rebuilt=(Array.isArray(value?.rebuilt)?[...new Set(value.rebuilt)]:[]).filter(id=>Object.hasOwn(restoreCosts,id));
  const earned=uniqueIntegers(value?.earned,n=>n>=5&&n<=100&&n%5===0);
  const dispatch=Object.fromEntries(Object.entries(value?.dispatch??{}).filter(([key,helper])=>
    /^[0-9]$/.test(key)&&helpers.some(person=>person.id===helper)));
  const ambience=[0,1,2].find(district=>district===value?.ambience&&districtComplete(soundbook,district))??null;
  return {soundbook,rebuilt,earned,dispatch,ambience};
}

export function districtComplete(soundbook,district){
  return sounds.every((sound,index)=>soundbook.includes(district*sounds.length+index));
}

export function glassAnswer(floor){
  const sequence=[floor%3,(floor+1)%3,(floor+2)%3];
  if(Math.floor(floor/10)%2===1)sequence.reverse();
  return sequence;
}

export function traceWalk(cells,point,last){
  const key=keyOf(point);
  if(key===last)return last;
  cells.add(key);
  return key;
}

function el(tag,name,copy){
  const node=document.createElement(tag);
  if(name)node.className=name;
  if(copy!==undefined)node.textContent=copy;
  return node;
}

function button(label,callback){
  const node=el('button','expedition-world-control',label);
  node.type='button';
  node.addEventListener('click',callback);
  return node;
}

function insideCanal(canal,point,margin=0){
  return Math.abs(point.x-canal.x)<2.17+margin&&Math.abs(point.z-canal.z)<1.41+margin;
}

function sigil(color){
  const node=el('span','exploration-glyph',['✶','◇','☾'][color]);
  node.style.setProperty('--glass-ink','#'+glassPalette[color].toString(16));
  return node;
}

function drawMap(canvas,walked,markers,hero){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const {width,height}=canvas, {minX,minZ,maxX,maxZ}=roomBounds;
  const scale=Math.min((width-48)/(maxX-minX),(height-44)/(maxZ-minZ));
  const left=(width-(maxX-minX)*scale)/2, top=(height-(maxZ-minZ)*scale)/2;
  const x=n=>left+(n-minX)*scale, z=n=>top+(n-minZ)*scale;
  ctx.fillStyle='#151520';
  ctx.fillRect(0,0,width,height);
  ctx.strokeStyle='#4c3c3b';ctx.lineWidth=1;
  ctx.strokeRect(11.5,11.5,width-23,height-23);
  for(const key of walked){
    const [i,j]=key.split(',').map(Number);
    ctx.fillStyle=(i+j)%2?'#4b4041':'#514446';
    ctx.fillRect(x(i),z(j),scale+.35,scale+.35);
    ctx.strokeStyle='#e9c59336';ctx.strokeRect(x(i)+.7,z(j)+.7,scale-1.4,scale-1.4);
  }
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 18px sans-serif';
  for(const {point,glyph,ink} of markers){
    ctx.fillStyle='#201a20';ctx.beginPath();ctx.arc(x(point.x),z(point.z),9,0,2*Math.PI);ctx.fill();
    ctx.fillStyle=ink;ctx.fillText(glyph,x(point.x),z(point.z)+1);
  }
  ctx.fillStyle='#ffe7a8';ctx.beginPath();ctx.arc(x(hero.x),z(hero.z),5.3,0,2*Math.PI);ctx.fill();
}

class Ambience {
  constructor(audio){this.audio=audio;this.buffers=new Map();}

  buffer(voice){
    if(this.buffers.has(voice))return this.buffers.get(voice);
    const {context}=this.audio, duration=5, sampleRate=16000;
    const buffer=context.createBuffer(1,duration*sampleRate,sampleRate), data=buffer.getChannelData(0);
    const format=voice%3, region=Math.floor(voice/3);
    const pitch=1+region*.19, tau=Math.PI*2;
    let noise=0, seed=74383+voice*72;
    for(let i=0;i<data.length;i++){
      const time=i/sampleRate, angle=time/duration*Math.PI*2;
      seed=(1664525*seed+1013904223)>>>0;
      noise=noise*.78+(seed/2147483648-1)*.22;
      const drop=Math.pow(Math.abs(Math.sin(angle*(4+region))),16);
      if(voice===9){
        const age=(time+1.1)%1.8;
        data[i]=Math.min(1,age*80)*Math.exp(-age*3.1)
          *(.31*Math.sin(time*152*tau)+.17*Math.sin(time*228*tau)+.09*Math.sin(time*367*tau));
      }else if(format===0){
        data[i]=noise*(.31+.17*Math.cos(angle*(2+region)))+.11*drop*Math.sin(time*(3510*pitch+150*Math.sin(angle*4)));
      }else if(format===1){
        data[i]=noise*.15+drop*(Math.sin(time*245*pitch*tau)*.13+Math.sin(time*388*pitch*tau)*.068);
      }else{
        data[i]=noise*.08+Math.pow(Math.abs(Math.sin(angle*(14+region*3))),25)*noise*.42+Math.sin(time*58*pitch*tau)*.035;
      }
    }
    for(let i=0;i<360;i++)data[i]*=i/360, data[data.length-1-i]*=i/360;
    this.buffers.set(voice,buffer);
    return buffer;
  }

  source(voice,volume,repeat,offset=0){
    const {context,musicBus,master}=this.audio;
    if(context?.state!=='running'||this.audio.muted)return null;
    const bus=context.createGain();
    bus.gain.value=volume;
    bus.connect(musicBus??master);
    const source=context.createBufferSource();
    source.buffer=this.buffer(voice);
    source.loop=repeat;
    source.connect(bus);
    source.start(0,offset);
    source.onended=()=>bus.disconnect();
    return source;
  }

  async preview(voice){
    await this.audio.start().catch(()=>{});
    this.sample?.stop();
    this.sample=this.source(voice,.48,false);
    if(this.sample){
      const sample=this.sample;
      sample.addEventListener('ended',()=>{if(this.sample===sample)this.sample=null;},{once:true});
    }
  }

  stop(){
    for(const voice of this.playing??[])voice?.stop();
    this.playing=null;
    this.district=null;
    this.sample?.stop();
    this.sample=null;
  }

  cover(district){
    if(district===null||this.district===district||this.audio.muted||this.audio.context?.state!=='running')return;
    this.stop();
    this.district=district;
    this.playing=sounds.map((sound,i)=>this.source(district*sounds.length+i,i===district?.37:.13,true,i*.41));
  }
}

export class ExplorationFeatures {
  constructor(expedition,storage){
    this.expedition=expedition;
    this.game=expedition.game;
    this.storage=storage;
    this.art=new ExplorationArt(this.game.view.scene);
    this.audio=new Ambience(this.game.audio);
    this.read();
  }

  mountHud(){
    this.button=button('◇',()=>this.openMap());
    this.button.id='exploration-map-toggle';
    this.button.hidden=true;
    document.body.append(this.button);
    const resumeAmbience=()=>{
      if(this.game.state==='cover'&&this.data.ambience!==null
        &&this.game.audio.context?.state!=='running')this.game.audio.start().catch(()=>{});
    };
    document.addEventListener('pointerdown',resumeAmbience,{passive:true});
    document.addEventListener('keydown',resumeAmbience);
  }

  read(){
    try{this.data=normalizeExploration(JSON.parse(this.storage.getItem(mapKey)));}catch{this.data=normalizeExploration();}
  }

  save(){
    this.data=normalizeExploration(this.data);
    try{this.storage.setItem(mapKey,JSON.stringify(this.data));}catch{/* optional personal journal */}
  }

  start(saved){
    this.read();
    this.claimed=uniqueIntegers(saved?.exploration?.claimed,floor=>glassFloors.has(floor));
    this.supports=uniqueIntegers(saved?.exploration?.supports,chapter=>chapter>=0&&chapter<=9);
    this.dispatch=saved?.exploration?.dispatch??{...this.data.dispatch};
    this.armour=saved?.exploration?.armour===true;
  }

  snapshot(){return {claimed:this.claimed,supports:this.supports,dispatch:this.dispatch,armour:this.armour};}

  clear(){
    this.art.clear();
    this.canal=this.vine=this.glass=this.echo=this.aid=null;
    this.walked=new Set();
    this.discovered=new Map();
    this.lastCell=null;
  }

  eligible(){
    const {game}=this;
    return this.expedition.active()&&!game.sharedChallenge&&!game.activeChallenge&&!game.relayMode&&!game.weeklyRules?.rule;
  }

  clearSpot(candidates,footprint){
    const taken=[this.canal,this.vine,this.glass,this.echo,this.aid].filter(Boolean);
    const {game}=this;
    return candidates.find(at=>
      distance(game.stage.spawn,at)>2.1&&distance(game.escape??{x:0,z:-14},at)>3&&
      taken.every(spot=>distance(spot,at)>3.2)&&
      footprint.every(([x,z])=>!game.isBlocked({x:at.x+x,z:at.z+z},.52))
    );
  }

  enter(){
    if(!this.expedition.active())return;
    const {game}=this,{floor,chapter,room}=game.stage;
    const side=game.escape?.x>2?-1:1;
    const pockets=[{x:side*7.7,z:-3.1},{x:-side*7.7,z:-3.1},{x:side*8,z:3.2},{x:-side*8,z:3.2}];
    if(canalFloors.has(floor)){
      const offsets=[[-9,-6],[-8,5.7],[8,5.7],[9,-6],[-5.7,-6.6],[5.7,-6.6]];
      const alternate=offsets.map(([x,z])=>({x:x*side,z}));
      const at=this.clearSpot([...pockets,...alternate],[[0,0],[-2,-1.3],[2,-1.3],[-2,1.3],[2,1.3],[0,2]]);
      if(at){
        this.canal={...at,drained:false,frozen:0,charge:0};
        this.art.canal(at);
      }
    }
    if(glassFloors.has(floor)){
      const at=this.clearSpot(pockets,[[0,0],[-1.8,-1.3],[1.8,-1.3],[0,1.4]]);
      if(at){
        const solved=this.claimed.includes(floor);
        this.glass={...at,colors:solved?glassAnswer(floor):[0,0,0],solved};
        this.art.glass(at,glassAnswer(floor));
        this.art.paintGlass(this.glass.colors,solved);
      }
    }
    if((floor===8||floor===16||floor===48||floor===68||floor===88)){
      const at=this.clearSpot([{x:side*6,z:.2},{x:-side*6,z:.2},{x:side*7,z:-3.7}],[[0,0],[-.7,0],[.7,0]]);
      if(at){
        this.vine={...at,burned:false};
        this.art.vines(at);
      }
    }
    if(!this.eligible())return;
    const echo=soundAt(floor);
    if(echo&&!this.data.soundbook.includes(echo.district*sounds.length+echo.format)){
      const at=this.clearSpot([{x:side*3.6,z:3.9},{x:-side*3.6,z:3.9},...pockets],[[0,0]]);
      if(at)this.echo={...at,...echo,art:this.art.object(at,'echo')};
    }
    if(room===1&&!this.supports.includes(chapter)){
      const person=helpers.find(item=>item.id===this.dispatch?.[chapter]);
      if(person){
        const at=this.clearSpot([{x:game.stage.spawn.x+side*2.5,z:game.stage.spawn.z-.58},
          {x:game.stage.spawn.x-side*2.5,z:game.stage.spawn.z-.58},...pockets],[[0,0]]);
        if(at)this.aid={...at,person,art:this.art.object(at,'support')};
      }
    }
  }

  blocked(point,margin,previous){
    const {canal,vine,glass}=this;
    if(glass&&Math.abs(point.x-glass.x)<1.93+margin&&Math.abs(point.z-(glass.z-1.35))<.12+margin)return true;
    if(vine&&!vine.burned&&Math.abs(point.x-vine.x)<.95+margin&&Math.abs(point.z-vine.z)<.26+margin)return true;
    if(!canal||canal.drained||canal.frozen>this.game.t||!insideCanal(canal,point,margin))return false;
    return !previous||!insideCanal(canal,previous,margin);
  }

  wave(index){
    if(index!==1||!this.canal||this.canal.drained)return;
    const {game,canal}=this;
    canal.drained=true;
    game.announce(words.canal(),words.drained(),'',1.75);
    game.view.shock(canal.x,canal.z,0x87deca,2.08,.67);
  }

  wavePosition(slot){
    const {canal}=this;
    if(this.game.wave!==1&&this.game.wave!==2||!canal?.drained||slot>2)return null;
    return {x:canal.x+(slot-1)*1.15,z:canal.z+(slot%2?.52:-.34)};
  }

  react(at,element,reach){
    const {game,canal,vine}=this;
    if(!canal&&!vine)return;
    if(vine&&!vine.burned&&element==='fire'&&Math.abs(at.x-vine.x)<1+reach&&Math.abs(at.z-vine.z)<.45+reach){
      vine.burned=true;
      game.view.shock(vine.x,vine.z,0xf27740,1.22,.59);
      game.view.spark(vine.x,.4,vine.z,0xff974a,game.view.mobile?9:15,1.0,'fire');
      game.announce(words.burnt(),'','',1.10);
    }
    if(!canal||canal.drained||!insideCanal(canal,at,reach))return;
    if(element==='ice'){
      canal.frozen=game.t+6.8;
      game.view.shock(canal.x,canal.z,0x8fdeff,2.48,.75);
      game.view.spark(canal.x,.16,canal.z,0xa1dfff,game.view.mobile?9:16,.7,'ice');
      game.announce(words.frozen(),'','',1.1);
    }
    if(element==='lightning'&&game.t>=canal.charge){
      canal.charge=game.t+1.1;
      game.view.shock(canal.x,canal.z,0xffd59b,2.29,.61);
      game.view.spark(canal.x,.18,canal.z,0x9dedff,game.view.mobile?9:15,.82,'flare');
      let branches=game.view.mobile?3:6;
      for(const foe of game.enemies.slice()){
        if(foe.hp<=0||!insideCanal(canal,foe,.66))continue;
        if(branches>0){
          game.view.bolt?.({x:canal.x,y:.19,z:canal.z},{x:foe.x,y:.37,z:foe.z},0x9deaff,1.18);
          branches--;
        }
        foe.stun=Math.max(foe.stun,.44);
        game.hit(foe,game.hero.spellDamage*.28||game.hero.damage*.46,canal,.06,0xacf4ff,'light',undefined,'support');
      }
    }
  }

  track(){
    const {game}=this;
    const previous=this.lastCell;
    this.lastCell=traceWalk(this.walked,game.hero,previous);
    if(previous===this.lastCell)return;
    const remember=(id,point,glyph,ink)=>{
      if(point&&distance(point,game.hero)<4.2)this.discovered.set(id,{point,glyph,ink,text:words[id]});
    };
    remember('exit',game.escape,'⇥','#f9cc8b');
    remember('wall',this.expedition.chamber,'╳','#e9aaa4');
    remember('glass',this.glass,'✶','#eec7a0');
    remember('canal',this.canal,'≈','#9cdef4');
    if(game.stage.clue)remember('branch',game.stage.clue,'⋔','#a8d6b2');
    else if(game.stage.routeBranch)remember('branch',game.stage.props[0],'⋔','#a8d6b2');
  }

  step(){
    if(!this.expedition.active())return;
    this.track();
    this.art.step(this.game.t,!!this.canal?.drained,this.canal?.frozen>this.game.t,!!this.vine?.burned);
  }

  sync(){
    const {game,button}=this;
    if(!button)return;
    const visible=game.state==='play'&&this.expedition.active()&&!game.ui.hud.hidden;
    if(button.hidden===visible)button.hidden=!visible;
    if(visible&&button.getAttribute('aria-label')!==words.map()){
      button.textContent='◇';
      button.setAttribute('aria-label',words.map());
      button.title=words.map();
    }
    if(game.state==='cover'){
      this.audio.cover(this.data.ambience);
    }else if(this.audio.playing)this.audio.stop();
  }

  openMap(){
    const {game}=this;
    if(game.state!=='play'||!this.expedition.active())return;
    this.track();
    const content=el('div','exploration-map');
    const canvas=el('canvas');
    canvas.width=420;canvas.height=350;
    canvas.setAttribute('role','img');
    const marks=[...this.discovered.values()];
    canvas.setAttribute('aria-label',marks.length?`${words.here()} · ${marks.map(marker=>marker.text()).join(' · ')}`:words.here());
    content.append(canvas);
    drawMap(canvas,this.walked,marks,game.hero);
    const keys=el('ul','exploration-map-key');
    for(const mark of [{text:words.here,glyph:'●',ink:'#ffe7a8'},...marks]){
      const key=el('li','',`${mark.glyph}  ${mark.text()}`);
      key.style.color=mark.ink;
      keys.append(key);
    }
    content.append(keys);
    game.state='world-interlude';
    game.openModal({kind:'world-interlude',mark:'◇',kicker:local('守燈貓手記','守灯猫手记','Lanternkeeper’s journal','灯守の手記'),
      title:words.map(),copy:words.mapHint(),content,buttons:[button(words.back(),()=>this.expedition.returnToRoom())]});
  }

  interaction(){
    const {game,glass,echo,aid}=this;
    if(glass&&distance(game.hero,glass)<1.71&&(!glass.solved||game.stage.floor===guardFloor&&!glass.read))
      return {label:words.glass(),act:()=>this.openGlass()};
    if(echo&&distance(game.hero,echo)<1.48)return {label:words.listen(),act:()=>this.record(echo)};
    if(aid&&distance(game.hero,aid)<1.48)return {label:words.shed(),act:()=>this.collect(aid)};
    return null;
  }

  openGlass(){
    const {game,glass}=this;
    if(!glass)return;
    const trial=glassAnswer(game.stage.floor), content=el('section','exploration-glass');
    content.append(el('h3','',words.wallMarks()));
    const answer=el('div','exploration-glass-strip');
    answer.append(...trial.map(sigil));
    const controls=el('div','exploration-glass-strip'), status=el('p','exploration-status');
    status.setAttribute('aria-live','polite');
    function update(node,color){
      node.replaceChildren(sigil(color));
      const label=local('彩窗','彩窗','Window','彩窓');
      node.setAttribute('aria-label',`${label} ${Number(node.dataset.position)+1} · ${node.textContent}`);
    }
    glass.colors.forEach((color,i)=>{
      const node=button('',()=>{
        glass.colors[i]=(glass.colors[i]+1)%3;
        this.art.paintGlass(glass.colors,false);
        game.backdropDirty=true;
        status.textContent='';
        update(node,glass.colors[i]);
      });
      node.dataset.position=i;
      node.disabled=glass.solved;
      node.classList.add('glass-pane');
      update(node,color);
      controls.append(node);
    });
    const chest=button(words.chest(),()=>{
      if(glass.solved)return;
      if(!trial.every((color,i)=>glass.colors[i]===color)){
        status.textContent=words.mismatch();return;
      }
      glass.solved=true;
      this.claimed.push(game.stage.floor);
      game.redraws++;
      this.art.paintGlass(glass.colors,true);
      game.backdropDirty=true;
      this.audio.preview(1);
      for(const node of controls.children)node.disabled=true;
      chest.disabled=true;
      status.textContent=words.solved();
    });
    chest.disabled=glass.solved;
    content.append(answer,controls,chest,status);
    if(game.stage.floor===guardFloor&&!glass.read)content.append(button(words.intercept(),()=>{
      glass.read=true;
      if(!game.journal.some(entry=>entry.explorationId==='darkroom-guard'))
        game.journal.push({title:words.dossier(),record:words.guard(),chapter:game.stage.zone.name,explorationId:'darkroom-guard'});
      game.openDialogue(words.dossier(),t(game.stage.name),{
        cast:[],intro:[{speaker:'narrator',text:words.guard()}],
      },words.back(),()=>this.expedition.returnToRoom());
    }));
    game.state='world-interlude';
    game.openModal({kind:'world-interlude',mark:'✶',kicker:t(game.stage.name),title:words.glass(),copy:words.puzzle(),
      content,buttons:[button(words.back(),()=>this.expedition.returnToRoom())]});
  }

  record(echo){
    const {game}=this;
    this.data.soundbook.push(echo.district*sounds.length+echo.format);
    this.save();
    echo.art.visible=false;
    this.echo=null;
    const sound=sounds[echo.format];
    game.view.spark(echo.x,.56,echo.z,sound.ink,8,.68,'flare');
    game.announce(sound.label(),words.recorded(),' ',1.5);
    this.audio.preview(echo.district*sounds.length+echo.format);
  }

  collect(aid){
    const {game}=this,{person}=aid;
    this.supports.push(game.stage.chapter);
    if(person.id==='rationer')game.redraws++;
    if(person.id==='waterwright')game.hero.hp=Math.min(game.hero.maxHp,game.hero.hp+game.hero.maxHp*.35);
    if(person.id==='smith')this.armour=true;
    aid.art.visible=false;
    this.aid=null;
    game.view.spark(aid.x,.32,aid.z,0xffd192,10,.74,'gold');
    game.announce(t(person.name),words[person.id](),'',1.55);
  }

  absorb(){
    if(!this.armour||!this.expedition.active())return false;
    this.armour=false;
    const {game}=this;
    game.view.shock(game.hero.x,game.hero.z,0xffcb80,1.11,.44);
    return true;
  }

  journalEntry(entry){
    if(entry.explorationId!=='darkroom-guard')return null;
    return {title:words.dossier(),record:words.guard()};
  }

  floorExit(){
    const {game}=this;
    if(!this.eligible()||game.storyRun||!game.stage.boss)return;
    this.data.earned.push(game.stage.floor);
    this.save();
  }

  camp(){
    this.read();
    const root=el('section','expedition-world-camp');
    const sanctuary=el('section','expedition-camp-pane'), field=el('section','expedition-camp-pane'), journal=el('section','expedition-camp-pane');
    const canvas=el('canvas','sanctuary-preview'), status=el('p','exploration-status'), selection=el('div','exploration-camp-actions');
    canvas.width=430;canvas.height=217;
    canvas.setAttribute('role','img');
    const balance=()=>Math.max(0,this.data.earned.length-this.data.rebuilt.reduce((total,item)=>total+restoreCosts[item],0));
    const paintSanctuary=()=>{
      const remaining=balance();
      status.textContent=`${words.salvage()} · ${remaining}`;
      const built=this.data.rebuilt.map(id=>words[id]()).join(' · ');
      canvas.setAttribute('aria-label',built||words.repairs());
      for(const item of selection.children){
        const id=item.dataset.id, done=this.data.rebuilt.includes(id);
        item.disabled=done||remaining<restoreCosts[id];
        item.textContent=`${words[id]()} · ${done?words.done():restoreCosts[id]}`;
        item.title=words[id+'Note']();
      }
      sanctuaryPreview(canvas,this.data.rebuilt);
      description.textContent=this.data.rebuilt.map(id=>words[id+'Note']()).join(' ');
    };
    const description=el('p','exploration-status');
    for(const id of Object.keys(restoreCosts)){
      const repair=button('',()=>{
        if(this.data.rebuilt.includes(id)||balance()<restoreCosts[id])return;
        this.data.rebuilt.push(id);
        this.save();
        paintSanctuary();
        if(id==='tower')this.audio.preview(9);
      });
      repair.dataset.id=id;
      selection.append(repair);
    }
    sanctuary.append(el('h3','',words.repairs()),canvas,el('p','',words.salvageHint()),status,selection,description);
    paintSanctuary();

    const crew=helpers.filter(person=>this.game.storyExpedition.ledger.data.rescued.includes(person.id));
    const chapter=el('select'), who=el('select'), help=el('p','exploration-status');
    chapter.setAttribute('aria-label',words.chapter(''));
    who.setAttribute('aria-label',words.crew());
    for(let i=0;i<10;i++){
      const option=el('option','',words.chapter(i+1));
      option.value=i;
      chapter.append(option);
    }
    const nobody=el('option','',words.none());nobody.value='';who.append(nobody);
    for(const person of crew){const option=el('option','',t(person.name));option.value=person.id;who.append(option);}
    const show=()=>{
      who.value=this.data.dispatch[chapter.value]??'';
      help.textContent=words[who.value]?.()??'';
    };
    chapter.addEventListener('change',show);
    who.addEventListener('change',()=>{
      if(who.value)this.data.dispatch[chapter.value]=who.value;
      else delete this.data.dispatch[chapter.value];
      this.save();
      show();
    });
    show();
    who.disabled=!crew.length;
    field.append(el('h3','',words.crew()),el('p','',words.crewHint()),chapter,who,help);

    const slots=el('div','exploration-soundbook');
    for(let district=0;district<3;district++){
      const shelf=el('div','exploration-sound-shelf');
      const count=sounds.filter((sound,i)=>this.data.soundbook.includes(district*3+i)).length;
      shelf.append(el('h4','',`${soundDistrict(district)} · ${count}/3`));
      for(let i=0;i<sounds.length;i++){
        const sample=button(sounds[i].label(),()=>this.audio.preview(district*sounds.length+i));
        sample.disabled=!this.data.soundbook.includes(district*3+i);
        sample.setAttribute('aria-label',`${words.sample()} · ${sounds[i].label()}`);
        shelf.append(sample);
      }
      const use=button(words.useSound(),async()=>{
        this.data.ambience=this.data.ambience===district?null:district;
        this.save();
        for(const choice of slots.querySelectorAll('[data-ambience]')){
          const enabled=Number(choice.dataset.ambience)===this.data.ambience;
          choice.setAttribute('aria-pressed',String(enabled));
          choice.textContent=enabled?words.useDefault():words.useSound();
        }
        this.audio.stop();
        await this.game.audio.start().catch(()=>{});
        if(this.data.ambience===district)this.audio.preview(district*sounds.length+district);
      });
      use.dataset.ambience=district;
      use.disabled=!districtComplete(this.data.soundbook,district);
      const enabled=this.data.ambience===district;
      use.setAttribute('aria-pressed',String(enabled));
      if(enabled)use.textContent=words.useDefault();
      shelf.append(use);
      slots.append(shelf);
    }
    journal.append(el('h3','',words.log()),el('p','',words.soundNeed()),slots);
    root.append(sanctuary,field,journal);
    return root;
  }
}
