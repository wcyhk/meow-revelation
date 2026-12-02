import {ending} from './campaign.mjs?v=story-repair-1';
import {chapterInterlude,storyDialogue} from './dialogue-scenes.mjs?v=journey-1';
import {stages} from './expedition.mjs?v=expedition-complete-1';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {zoneRules} from './zone-rules.mjs';

const storeKey='meow.expedition-stories.v1';
const gateTitle=local('第一章完 · 金庫門前','第一章完 · 金库门前','Chapter I Clear · The Vault Gate','第1章完・金庫の門');
const refugees=[
  {
    id:'rationer',floor:4,color:0xf1a26f,art:'ration-book',name:local('配糧員阿桔','配粮员阿桔','Tangerine, the rationer','配給係のみかん'),
    speech:local('多謝你掹開道木柵。我喺糧袋見過一個菱印，三劃封口。押住我嗰個衛兵，護甲上都有同一個印。',
      '谢谢你拉开木栅。我在粮袋上见过一个菱印，三划封口。押着我的卫兵护甲上也有同一个印。',
      'Thank you for opening the gate. I packed grain sacks stamped with a diamond and three slashes. The guard who took me wore that same mark.',
      '柵を開けてくれてありがとう。配給袋の菱形の印には三本の刻みがある。私を連れていった衛兵の鎧にも、同じ印があったよ。'),
    ending:local('阿桔喺村口將第一碗分返畀當年最後一戶未領糧嘅人。','阿桔在村口把第一碗分给当年最后一户没能领粮的人。',
      'At the village gate, Tangerine serves the first bowl to the last family denied a ration.','みかんは村の入口で、配給を受けられなかった最後の一家に最初の一杯を渡した。'),
  },
  {
    id:'waterwright',floor:18,color:0x81dfd8,art:'flooded-light',name:local('修水人青葦','修水人青苇','Reed, the waterwright','水路職人のアシ'),
    speech:local('井牆會留住重擊嘅回音。以前我哋聽聲找漏位，守衛依家亦會跟過去。入口嘅濾水閥我已經接返，好快有乾淨水。',
      '井墙会留下重击的回声。以前我们靠声音找漏点，守卫现在也会循声走过去。入口的滤水阀已经接好，很快就有干净水。',
      'The well holds the echo of a strong blow. We used to trace leaks by sound. Now the guards follow it, too. I repaired the filter at the gate. Clean water should flow soon.',
      '井戸の壁は強い一撃の残響を留めるんだ。昔は音で漏れを探したが、今は衛兵も音に寄っていく。入口のろ過弁は直した。じきにきれいな水が流れるよ。'),
    ending:local('青葦扭開村井嘅閥，水渠第一次照出小燈完整嘅影。','青苇打开村井的阀门，水渠第一次映出了小灯完整的影子。',
      'Reed opens the village sluice. For the first time the water shows Glimmer’s whole reflection.','アシが村の水門を開けると、水面にルゥの姿がくっきり映った。'),
  },
  {
    id:'smith',floor:58,color:0xffc37a,art:'sealed-grain',name:local('補甲匠綴銅','补甲匠缀铜','Copper, the armoursmith','鎧職人のカネ'),
    speech:local('我偷偷留低咗原印嘅拓樣。嗰三劃係同一個商會工頭嘅私記，糧袋同甲片都由同一張單落貨。依家我可以幫入口修燈。',
      '我偷偷留下了原印的拓样。那三划是同一个商会工头的私记，粮袋和甲片都由同一张单发货。现在我能在入口帮忙修灯。',
      'I kept a rubbing of the original seal. Those three slashes were the guild foreman’s own mark. The sacks and the armour plates shipped under one receipt. I can mend the gate lamps now.',
      '元の印をこっそり拓本に取った。三本の刻みは商会の親方の印だよ。穀物袋も鎧の板も同じ伝票で出荷された。今は入口で灯を直せる。'),
    ending:local('綴銅將拆落嚟嘅舊護甲熔成燈罩，親手喺窗邊鉚好最後一片。','缀铜把拆下的旧护甲熔成灯罩，亲手在窗边铆好最后一片。',
      'Copper remelts the old guard plates into lantern shields and rivets the last one by the window.','カネは古鎧を溶かして灯の覆いにし、窓辺で最後の一枚を留めた。'),
  },
];
export const rescueListeningAt=floor=>refugees.find(person=>person.floor===floor);

const chapters=stages.filter(stage=>stage.clue).map(stage=>({
  key:stage.clue.title,floor:stage.floor,chapter:stage.chapter,location:stage.zone.name,clue:stage.clue,
}));
chapters.splice(5,0,{key:'vault-gate',floor:50,location:local('第 50 層','第 50 层','Floor 50','50階')});
chapters.push({key:ending.title,floor:100,location:local('尾聲','尾声','Epilogue','エピローグ'),clue:ending});
const knownChapters=new Set(chapters.map(chapter=>chapter.key));
const knownRescues=new Set(refugees.map(person=>person.id));
const memoryIds=value=>Array.isArray(value)?[...new Set(value.filter(item=>knownRescues.has(item)))]:[];
const sceneFlags=value=>Object.fromEntries(Object.entries(value??{}).filter(([key,choice])=>knownChapters.has(key)&&typeof choice==='string'));
const guardFloors=value=>Array.isArray(value)?[...new Set(value.filter(item=>Number.isInteger(item)&&stages[item-1]?.objective))].sort((a,b)=>a-b):[];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const say=(text,speaker='narrator')=>({speaker,text});
const witnessAction=local('打開木柵救人','打开木栅救人','Free the captive','柵を開けて救出');

export function storyWitness(data){
  return {rescued:memoryIds(data?.rescued),lanterns:guardFloors(data?.lanterns)};
}

export class StoryLedger {
  constructor(storage){
    this.storage=storage;
    this.data={memories:Object.create(null),rescued:[]};
    this.refresh();
  }

  refresh(){
    try{
      const stored=JSON.parse(this.storage.getItem(storeKey)??'null');
      if(!stored||stored.version!==1)return;
      const memories=Object.create(null);
      for(const [key,memory] of Object.entries(stored.memories??{})){
        if(!knownChapters.has(key)||!memory||typeof memory!=='object')continue;
        memories[key]={
          choice:typeof memory.choice==='string'?memory.choice:null,
          flags:sceneFlags(memory.flags),
        };
      }
      this.data={memories,rescued:memoryIds(stored.rescued)};
    }catch { /* Keep the current local ledger if storage is unavailable. */ }
  }

  save(change){
    this.refresh();
    change(this.data);
    try{this.storage.setItem(storeKey,JSON.stringify({version:1,...this.data}));}
    catch { /* The current session still has its ledger. */ }
  }

  remember(key,choice,flags){
    if(!knownChapters.has(key))return;
    this.save(data=>{data.memories[key]={choice:choice??null,flags:sceneFlags(flags)};});
  }

  rescue(id){
    if(!knownRescues.has(id)||this.data.rescued.includes(id))return;
    this.save(data=>{data.rescued=memoryIds([...data.rescued,id]);});
  }

  recoverSave(saved){
    if(!saved)return;
    this.save(data=>{
      const flags=saved.flags??{};
      for(const row of saved.journal??[]){
        if(knownChapters.has(row.title))
          data.memories[row.title]??={choice:flags[row.title]??null,flags:sceneFlags(flags)};
      }
      data.rescued=memoryIds([...data.rescued,...storyWitness(saved.storyWitness).rescued]);
    });
  }
}

const guildClue={
  0:local('糧袋角落有枚菱形烙印，中央落咗三劃。你抄低印款，等搵到第二件有同印嘅物件再核對。',
    '粮袋角落有枚菱形烙印，中央有三划。你抄下印样，等找到第二件有同印的物件再核对。',
    'A diamond brand with three strokes marks the corner of a ration sack. You sketch it to check against anything bearing the same mark.',
    '配給袋の隅に、三本の刻みが入った菱形の焼き印がある。同じ印の品と照らし合わせるため、君は形を写した。'),
  3:local('磨亮甲片上一角，同糧袋一樣嘅三劃菱印就浮出嚟。送糧同捉人嘅貨，都係由同一班人驗收。',
    '擦亮甲片一角，与粮袋一样的三划菱印显了出来。送粮与押人的物资，都是同一批人验收的。',
    'A rubbed corner of a guard’s breastplate shows the same three-stroke diamond as the rations. The grain convoys and the raiding guards had the same quartermaster.',
    '衛兵の胸甲の隅を磨くと、配給袋と同じ三本刻みの菱印が現れた。配給と人狩りの物資を、同じ者が検品していた。'),
  5:local('密帳將三劃菱印列為同一張運單嘅收貨印。一欄寫糧袋，另一欄寫追名衛甲。救災斷糧嗰晚，庫內仍然按數交齊兩批貨。',
    '密账把三划菱印列为同一张运单的收货印。一栏是粮袋，另一栏是追名卫甲。赈灾断粮那晚，库内仍照数交齐两批货。',
    'The hidden ledger lists the three-stroke diamond as a delivery stamp. Grain sacks fill one column, name-collectors’ armour the other. Both shipments went through on the night the relief ran out.',
    '裏帳簿には、三本刻みの菱印が共通の受取印として記されていた。一方に配給袋、もう一方に名を徴収する衛兵の鎧。救済の糧が尽きた夜も、両方が予定通り出荷されていた。'),
};

export function expeditionDialogue(clue,flags,chapter){
  const scene=storyDialogue(clue,flags);
  const lines=[...scene.intro];
  if(guildClue[chapter])lines.splice(-1,0,say(guildClue[chapter]));
  const rule=zoneRules[chapter];
  if(rule)lines.splice(-1,0,say(rule[1]+' · '+rule[2]));
  return {...scene,intro:lines};
}

export function replayChapter(chapter,memory){
  const flags=sceneFlags(memory.flags);
  const scene=chapter.clue?expeditionDialogue(chapter.clue,flags,chapter.chapter):chapterInterlude(flags);
  const selected=scene.options?.find(option=>option.id===memory.choice);
  const note=selected&&say(local(
    '你當時揀咗「'+t(selected.label)+'」。','你当时选了「'+t(selected.label)+'」。',
    'You chose “'+t(selected.label)+'”.','あの時選んだのは「'+t(selected.label)+'」。'));
  return {...scene,options:[],intro:[...scene.intro,...(note?[note,...selected.reply??[]]:[]),...scene.outro??[]]};
}

export function epilogueLines(witness){
  const data=storyWitness(witness);
  const dialogue=refugees.filter(person=>data.rescued.includes(person.id)).map(person=>say(person.ending));
  const saved=data.lanterns.at(-1);
  if(saved){
    const count=data.lanterns.length;
    const room=t(stages[saved-1].name);
    dialogue.push(say(local(
      `你守住過 ${count} 盞祭燈。小燈沿住${room}留下嘅火接出第一串路燈。`,
      `你守住了 ${count} 盏祭灯。小灯用${room}留下的火点亮第一串路灯。`,
      `You kept ${count} shrine ${count===1?'lantern':'lanterns'} alight. Glimmer lights the first roadside lamps from the flame at ${room}.`,
      `君は${count}基の祭灯を守り抜いた。ルゥは${room}の火を分け、道沿いの灯をともしていく。`)));
  }
  return dialogue;
}

function node(tag,className,text){
  const item=document.createElement(tag);
  if(className)item.className=className;
  if(text)item.textContent=text;
  return item;
}

const archiveTitle=()=>local('章節追憶','章节追忆','Chapter memories','章の回想');
const campTitle=()=>local('營地來客','营地来客','Camp visitors','野営地の客人');
const backTitle=()=>local('返回入口','返回入口','Back to entrance','入口に戻る');

export class StoryExpedition {
  constructor(game,storage){
    this.game=game;
    this.ledger=new StoryLedger(storage);
    this.witness=storyWitness();
  }

  start(saved){
    this.witness=storyWitness(saved?.storyWitness);
    this.ledger.recoverSave(saved);
  }

  remember(clue,selected){
    const game=this.game;
    if(game.testRun||game.practiceRun||game.duelMonster)return;
    this.ledger.remember(clue,selected?.id,game.storyChoices);
  }

  enter(){
    this.captive=null;
    this.pin?.remove();
    this.pin=null;
  }

  roomCleared(message){
    const game=this.game;
    if(game.practiceRun||game.duelMonster)return;
    const floor=game.stage.floor;
    if(message==='祭燈已守住')this.witness=storyWitness({...this.witness,lanterns:[...this.witness.lanterns,floor]});
    const person=rescueListeningAt(floor);
    if(!person||this.witness.rescued.includes(person.id))return;
    const point=[{x:-4.1,z:4.1},{x:4.1,z:4.1},{x:0,z:5.7}].find(point=>
      distance(point,game.escape)>3.1&&!game.isBlocked(point,.58));
    if(!point)return;
    this.captive={...person,...point};
    game.view.placeCampWitness(this.captive);
    this.pin=node('i','camp-rescue-pin');
    this.pin.textContent='♧';
    this.pin.setAttribute('aria-hidden','true');
    game.ui['mission-pins'].append(this.pin);
  }

  updatePin(){
    if(!this.captive||!this.pin?.isConnected)return;
    const {x,z}=this.captive;
    const {view}=this.game;
    const screen=view.project(x,1.52,z);
    this.pin.hidden=screen.x<15||screen.x>view.width-15||screen.y<70||screen.y>view.height-30;
    if(!this.pin.hidden)this.pin.style.transform=`translate(${Math.round(screen.x)}px,${Math.round(screen.y)}px) translate(-50%,-50%)`;
  }

  updateRescuePrompt(input){
    if(!this.captive||!this.game.escape?.ready||distance(this.game.hero,this.captive)>1.8)return false;
    const button=this.game.ui.inspect;
    button.hidden=false;
    const label=button.querySelector('span');
    if(label.textContent!==witnessAction)label.textContent=witnessAction;
    if(input.interact)this.rescue();
    return true;
  }

  rescue(){
    const person=this.captive;
    const game=this.game;
    if(!person||!game.escape?.ready||distance(game.hero,person)>1.8)return false;
    this.witness=storyWitness({...this.witness,rescued:[...this.witness.rescued,person.id]});
    if(!game.testRun)this.ledger.rescue(person.id);
    game.view.spark(person.x,.55,person.z,person.color,11,.65,'light');
    game.view.placeCampWitness(null);
    this.enter();
    game.ui.inspect.hidden=true;
    game.announce(campTitle(),person.name,local('已經安全返抵入口。','已经安全返回入口。','Safely back at the gate.','無事に入口へ戻った。'),1.48);
    return true;
  }

  zoneNote(){
    const rule=zoneRules[this.game.stage?.chapter];
    if(!rule||!this.game.zoneRules.kind)return null;
    const card=node('aside','zone-rule-note');
    card.append(node('strong','',rule[1]),node('p','',rule[2]));
    return card;
  }

  camp(returnToTraining){
    this.ledger.refresh();
    const people=refugees.filter(person=>this.ledger.data.rescued.includes(person.id));
    if(!people.length)return null;
    const game=this.game;
    const panel=node('section','camp-people');
    panel.append(node('h3','',campTitle()));
    for(const person of people){
      const button=node('button','secondary camp-person',person.name);
      button.type='button';
      button.dataset.witness=person.id;
      button.style.setProperty('--guest-color','#'+person.color.toString(16));
      button.addEventListener('click',()=>{
        game.state='camp-conversation';
        const scene={cast:[],names:{narrator:person.name},illustration:person.art,intro:[say(person.speech)]};
        game.openDialogue(person.name,campTitle(),scene,local('返回訓練所','返回训练所','Back to training','訓練場へ戻る'),returnToTraining);
      });
      panel.append(button);
    }
    return panel;
  }

  archive(){
    const game=this.game;
    if(game.state!=='cover'&&game.state!=='chapter-memory')return;
    game.state='chapter-memory';
    this.ledger.recoverSave(game.checkpoints.data.latest);
    this.ledger.refresh();
    const archive=node('div','chapter-memories');
    for(const chapter of chapters){
      const title=chapter.clue?t(chapter.clue.title):gateTitle;
      const memory=this.ledger.data.memories[chapter.key];
      const card=node('button','secondary chapter-memory');
      card.type='button';
      card.disabled=!memory;
      const floor=chapter.floor;
      const designation=local(`第 ${floor} 層`,`第 ${floor} 层`,`Floor ${floor}`,`${floor}階`);
      const state=memory?title:local('未讀到呢段','尚未读到这段','Undiscovered','まだ見ていない');
      card.append(node('small','',designation),node('strong','',state));
      if(memory)card.addEventListener('click',()=>{
        game.openDialogue(title,t(chapter.location),replayChapter(chapter,memory),archiveTitle(),()=>this.archive());
      });
      archive.append(card);
    }
    const timeline=game.campaign?.archive(()=>this.archive());
    if(timeline)archive.append(timeline);
    const back=node('button','primary',backTitle());
    back.type='button';
    back.addEventListener('click',()=>game.showCover());
    game.openModal({kind:'chapter-memories',mark:'',kicker:'',title:archiveTitle(),copy:'',content:archive,buttons:[back]});
  }
}
