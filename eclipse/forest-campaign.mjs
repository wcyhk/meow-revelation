import {CampaignField,campaignRoom,bridgeBlocks,nextFieldLabel} from './campaign-field.mjs';
import {bossTraces,campaignCopy as copy,letterOptions,letterScenes,wardTraces} from './forest-campaign-copy.mjs';
import {stages} from './expedition.mjs?v=expedition-complete-1';
import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {evidenceEntries} from './story-evidence.mjs';

const storageKey='meow.forest-chronicle.v1';
const letterIds=new Set(letterOptions.map(([id])=>id));
const witnesses=new Set([26,42,76]);
const choiceFloors=new Set([28,68]);
const traceFloor=floor=>Number.isInteger(floor)&&floor>=5&&floor<=100&&floor%5===0;
const list=(raw,check)=>[...new Set((Array.isArray(raw)?raw:[]).filter(check))];
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const floorCopy=floor=>local('第 '+floor+' 層','第 '+floor+' 层','Floor '+floor,floor+'階');
const say=text=>({speaker:'narrator',text});
const lineFor=(floor,stage=stages[floor-1])=>({floor,title:t(stage?.guardian?.name??stage?.name??''),
  text:floor%10===0?bossTraces[floor/10-1]:wardTraces[Math.floor(floor/10)]});
const events=[
  [26,letterScenes.find,'sealed-grain'],
  [42,letterScenes.see,'sealed-grain'],
  [76,letterScenes.end,'flooded-light'],
];

export function campaignMemory(raw){
  const priorities={};
  for(const floor of choiceFloors)if(['gate','rescue'].includes(raw?.priorities?.[floor]))priorities[floor]=raw.priorities[floor];
  return {traces:list(raw?.traces,traceFloor).sort((a,b)=>a-b),
    witnessed:list(raw?.witnessed,value=>witnesses.has(value)).sort((a,b)=>a-b),
    priorities,letter:letterIds.has(raw?.letter)?raw.letter:null,
    statement:raw?.statement===true,ended:raw?.ended===true};
}

export function recordedStoryOrder(raw){
  const data=campaignMemory(raw);
  const timeline=data.traces.map(floor=>({kind:'trace',...lineFor(floor)}));
  for(const [floor,text,art] of events){
    if(data.witnessed.includes(floor))timeline.push({kind:'letter',floor,title:copy.convoy,text,art});
  }
  if(data.ended){
    const letters=[];
    if(data.letter&&data.witnessed.includes(76))letters.push(letterScenes[data.letter]);
    if(Object.values(data.priorities).includes('rescue'))letters.push(letterScenes.rescued);
    if(Object.values(data.priorities).includes('gate'))letters.push(letterScenes.held);
    if(letters.length)timeline.push({kind:'ending',floor:100,title:copy.letter,text:letters.join('\n'),art:'flooded-light'});
  }
  return timeline.sort((a,b)=>a.floor-b.floor);
}

const element=(tag,cls='',value='')=>{
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(value)node.textContent=value;
  return node;
};

function comparison(title,discovered,entries){
  const section=element('details','campaign-notes');
  section.open=discovered;
  section.append(element('summary','',title));
  for(const [description,source,content] of entries){
    const entry=element('article','');
    entry.append(element('b','',description));
    if(source)entry.append(element('small','',source));
    if(content)entry.append(element('p','',content));
    section.append(entry);
  }
  return section;
}

export class ForestCampaign {
  constructor(game){
    this.game=game;
    this.field=new CampaignField(game);
    this.state=campaignMemory();
    this.archiveState=this.archiveRead();
  }

  active(){
    const game=this.game;
    return !game.testRun&&!game.practiceRun&&!game.duelMonster&&!game.sharedChallenge&&!game.relayMode
      &&!game.weeklyRules?.rule&&game.storyRun!=='chapter';
  }

  archiveRead(){
    try{return campaignMemory(JSON.parse(localStorage.getItem(storageKey)??'null'));}
    catch{return campaignMemory();}
  }

  recordArchive(){
    if(!this.active())return;
    const before=this.archiveRead(),current=this.state;
    this.archiveState=campaignMemory({
      traces:[...before.traces,...current.traces],witnessed:[...before.witnessed,...current.witnessed],
      letter:current.ended&&current.witnessed.includes(76)?current.letter:before.letter,
      priorities:current.ended?current.priorities:before.priorities,
      ended:before.ended||current.ended,statement:before.statement||current.statement,
    });
    try{localStorage.setItem(storageKey,JSON.stringify(this.archiveState));}catch{}
  }

  start(saved){
    this.clear();
    this.state=campaignMemory(saved?.forestCampaign);
  }

  snapshot(){
    return campaignMemory(this.state);
  }

  stage(stage){
    return campaignRoom(stage,this.active());
  }

  enter(){
    this.trace=null;
    this.letter=null;
    this.preview=null;
    if(this.active())this.field.enter();
    else this.field.clear();
  }

  clear(){
    this.field.clear();
    this.trace=this.letter=null;
  }

  next(){
    if(!this.active()||!this.game?.stage||this.game.stage.floor>=stages.length)return '';
    return this.preview??=(copy.next+' · '+nextFieldLabel(this.game.journeyStage(this.game.stage.floor)));
  }

  blocked(point,margin,previous){
    return bridgeBlocks(this.field.bridge,point,margin,previous);
  }

  recordPriority(id){
    const {floor}=this.game.stage;
    if(choiceFloors.has(floor))this.state.priorities[floor]=id;
  }

  onClear(){
    if(!this.active())return;
    const game=this.game,{floor,boss}=game.stage;
    if(boss&&!this.state.traces.includes(floor)&&game.floorBossesDefeated>0){
      const point=this.place({x:0,z:-4.3});
      if(point){
        const trace=lineFor(floor,game.stage);
        this.trace={...point,trace};
        this.field.makeToken(point,'evidence');
      }
    }
    const event=events.find(([at])=>at===floor);
    const expected=events[events.findIndex(([at])=>at===floor)-1]?.[0];
    if(!event||this.state.witnessed.includes(floor)||expected&&!this.state.witnessed.includes(expected))return;
    const point=this.place({x:floor===42?5.3:-4.5,z:-2.4});
    if(point){
      this.letter={...point,event};
      if(floor===42)this.field.makeWitness(point);
      else this.field.makeToken(point,'ghost');
    }
  }

  place(point){
    const {escape,hero}=this.game;
    return this.field.place([point,{x:hero.x-1.5,z:hero.z-.5},{x:hero.x+1.7,z:hero.z-.5},
      {x:-3.4,z:1.8},{x:4.3,z:-3.3}].filter(candidate=>distance(candidate,escape)>2.5),.55);
  }

  paint(){
    const {game}=this;
    if(!this.active()||game.state!=='play')return;
    this.field.paint();
    if(this.trace)this.field.mark('trace','◇',this.trace,true,'evidence-node');
    if(this.letter)this.field.mark('letter','✉',this.letter,true,'evidence-node');
  }

  returnToRoom(){
    const {game}=this;
    game.closeModal();game.state='play';game.view.canvas.focus({preventScroll:true});
  }

  interact(show){
    const {game}=this;
    if(!this.active()||game.state!=='play')return false;
    let action=this.field.interaction();
    const nearby=target=>target&&distance(game.hero,target)<1.72;
    if(!action&&nearby(this.trace))action=[copy.evidence,()=>this.readTrace()];
    if(!action&&nearby(this.letter))action=[copy.convoy,()=>this.readLetter()];
    if(!action)return false;
    const [caption,perform]=action;
    if(!show){perform();return true;}
    const button=game.ui.inspect;
    button.hidden=false;
    const label=button.querySelector('span');
    if(label.textContent!==caption)label.textContent=caption;
    return true;
  }

  readTrace(){
    const {game}=this,trace=this.trace?.trace;
    if(!trace)return;
    this.state.traces.push(trace.floor);
    this.trace=null;
    this.field.removeToken('evidence');
    this.recordArchive();
    game.state='story';
    game.openDialogue(trace.title,copy.keepsake,{cast:[],intro:[say(trace.text)]},copy.agree,()=>this.returnToRoom());
  }

  readLetter(){
    const {game}=this,event=this.letter?.event;
    if(!event)return;
    const [floor,text,art]=event;
    const source=this.state.traces.some(at=>at<=floor)
      ||game.journal.some(row=>['缺頁的口糧簿','商會的印模'].includes(row.title));
    const witness=floor===42;
    const options=floor===26?letterOptions.map(([id,label])=>({id,label})):
      witness&&source?[{id:'statement',label:local('展示商印或頭目遺物','展示商印或首领遗物','Show the guild seal or boss relic','商会の印かボスの遺留品を見せる'),reply:[say(letterScenes.witness)]},
        {id:'defer',label:local('收好線索，暫時唔問','收好线索，暂时不问','Keep the evidence for later','今は証拠をしまっておく')}]:[];
    const intro=[say(text)];
    if(witness){
      const reading=letterScenes.readings[this.state.letter];
      if(reading)intro.push(say(reading));
      intro.push(say(source?letterScenes.confront:letterScenes.noProof));
    }
    game.state='story';
    game.openDialogue(witness?copy.deputy:copy.convoy,t(game.stage.zone.name),{cast:[],illustration:art,intro,options,
      names:{narrator:witness?copy.deputy:copy.convoy}},copy.agree,selected=>{
      if(floor===26&&letterIds.has(selected?.id))this.state.letter=selected.id;
      if(selected?.id==='statement')this.state.statement=true;
      this.state.witnessed.push(floor);
      this.letter=null;
      this.field.removeToken('ghost');
      this.recordArchive();
      this.returnToRoom();
    });
  }

  ending(){
    const {game}=this;
    if(!this.active())return [];
    if(game.stage.floor===100&&!this.state.traces.includes(100))this.state.traces.push(100);
    this.state.ended=true;
    this.recordArchive();
    const records=recordedStoryOrder(this.state);
    const lines=[];
    const ledger=records.findLast(item=>item.kind==='trace'&&item.floor===100);
    if(ledger)lines.push(say(ledger.text));
    const last=records.find(item=>item.kind==='ending');
    if(last)lines.push(...last.text.split('\n').map(say));
    return lines;
  }

  recap(save){
    if(!save)return null;
    const section=element('details','campaign-notes');
    section.append(element('summary','',copy.resume));
    const last=save.journal?.filter(row=>!row.hiddenClue).at(-1);
    if(last){
      section.append(element('b','',t(last.title)),element('p','',t(last.record)));
      if(last.note)section.append(element('p','',t(last.note)));
    }
    const memory=campaignMemory(save.forestCampaign),tip=letterOptions.find(([key])=>key===memory.letter)?.[1];
    if(tip)section.append(element('small','',copy.convoy+' · '+tip));
    const next=stages[save.floor];
    if(next)section.append(element('p','',copy.next+' · '+t(next.name)));
    return section;
  }

  journal(){
    const {game}=this,book=element('details','campaign-notes');
    book.append(element('summary','',copy.contrast));
    const known=evidenceEntries(game.journal);
    for(const entry of known){
      const proof=entry.proofs.map(([source,text])=>[copy.source,t(source),text]);
      const report=comparison(entry.title,false,[[copy.official,null,entry.question],
        ...entry.witnesses.map(([source,text])=>[local('證詞','证词','Testimony','証言'),t(source),text]),
        ...proof,[entry.resolved?copy.confirmed:copy.open,null,entry.truth]]);
      book.append(report);
    }
    if(this.state.statement)book.append(element('p','',letterScenes.witness));
    const traces=recordedStoryOrder(this.state);
    if(traces.length){
      const group=element('details','campaign-notes');
      group.append(element('summary','',copy.keepsake));
      for(const record of traces)group.append(element('p','',floorCopy(record.floor)+' · '+record.title+' — '+record.text));
      book.append(group);
    }
    return book;
  }

  archive(refresh){
    const {game}=this;
    const memories=recordedStoryOrder(this.archiveRead());
    if(!memories.length)return null;
    const panel=element('details','campaign-notes campaign-timeline');
    panel.append(element('summary','',copy.memory));
    for(const record of memories){
      const button=element('button','secondary',floorCopy(record.floor)+' · '+record.title);
      button.type='button';
      button.addEventListener('click',()=>game.openDialogue(record.title,copy.memory,{cast:[],illustration:record.art,
        intro:record.text.split('\n').map(say)},copy.memory,refresh));
      panel.append(button);
    }
    return panel;
  }
}
