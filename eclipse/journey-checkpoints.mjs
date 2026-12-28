import {bossMoveName} from './boss-vfx.mjs';

export const chapterBreak=50;
export const isCheckpoint=floor=>Number.isInteger(floor)&&floor>=10&&floor<100&&floor%10===0;
const key='meow.journey-checkpoints.v1';
const schema=2;
const modes=new Set(['vigil','blood','abyss']);
const numeric=(n,min=0,max=Number.MAX_SAFE_INTEGER)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
const textList=value=>Array.isArray(value)&&value.length<=150&&value.every(part=>typeof part==='string');
const floorList=value=>value===undefined||(Array.isArray(value)&&value.length<=100
  &&value.every(floor=>Number.isInteger(floor)&&floor>=1&&floor<=100));
const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
const pairs=(value,check)=>record(value)&&Object.values(value).every(check);
const routeBranches=value=>value===undefined||record(value)&&Object.entries(value).every(([floor,path])=>
  String(Number(floor))===floor&&isCheckpoint(Number(floor))&&(path==='lantern'||path==='rift'));
const convertedChapters=value=>value===undefined||Array.isArray(value)&&value.length<=2
  &&new Set(value).size===value.length&&value.every(chapter=>chapter===1||chapter===2);
const storyWitness=value=>value===undefined||(record(value)&&Array.isArray(value.lanterns)&&floorList(value.lanterns)
  &&Array.isArray(value.rescued)&&value.rescued.length<=3&&value.rescued.every(id=>['rationer','waterwright','smith'].includes(id)));
const worldChoices=value=>value===undefined||record(value)&&Object.entries(value).every(([floor,choice])=>
  (floor==='10'||floor==='40')&&(choice==='free'||choice==='bind'));
const exploration=value=>value===undefined||record(value)&&floorList(value.claimed)
  &&Array.isArray(value.supports)&&value.supports.length<=10
  &&value.supports.every(chapter=>Number.isInteger(chapter)&&chapter>=0&&chapter<=9)
  &&record(value.dispatch)&&Object.entries(value.dispatch).every(([chapter,helper])=>
    /^[0-9]$/.test(chapter)&&['rationer','waterwright','smith'].includes(helper))
  &&typeof value.armour==='boolean';
const forestCampaign=value=>value===undefined||record(value)&&Array.isArray(value.traces)&&value.traces.length<=20
  &&value.traces.every(floor=>Number.isInteger(floor)&&floor>=5&&floor<=100&&floor%5===0)
  &&Array.isArray(value.witnessed)&&value.witnessed.length<=3&&value.witnessed.every(floor=>[26,42,76].includes(floor))
  &&record(value.priorities)&&Object.entries(value.priorities).every(([floor,choice])=>['28','68'].includes(floor)&&['gate','rescue'].includes(choice))
  &&[null,'keep','return','share'].includes(value.letter)&&typeof value.statement==='boolean'&&typeof value.ended==='boolean';
const bossMemory=value=>value===undefined||(record(value)
  &&Number.isInteger(value.floor)&&numeric(value.floor,1,100)&&Number.isInteger(value.phase)&&numeric(value.phase,0,2)
  &&['hunter','visitor'].every(key=>value[key]===undefined||typeof value[key]==='string')
  &&['twin','reinforcement','reprise'].every(key=>value[key]===undefined||typeof value[key]==='boolean'));
export const validPendingHunt=(value,weapon)=>record(value)&&value.weapon===weapon
  &&Number.isInteger(value.floor)&&numeric(value.floor,1,102)&&numeric(value.remaining,0,9.4)&&value.remaining>0
  &&(value.pursuitOffered===undefined||typeof value.pursuitOffered==='boolean');
export const validJourney=(entry,anyFloor=false)=>record(entry)
  &&(anyFloor?Number.isInteger(entry.floor)&&numeric(entry.floor,1,99):isCheckpoint(entry.floor))
  &&modes.has(entry.difficulty)
  &&typeof entry.weapon==='string'&&textList(entry.relics)&&textList(entry.hunted)
  &&(entry.spellTuning===undefined||['original','focused','variant'].includes(entry.spellTuning))
  &&(entry.pausedSchools===undefined||(Array.isArray(entry.pausedSchools)&&entry.pausedSchools.length<=4&&
    entry.pausedSchools.every(school=>['wind','thunder','fire','ward'].includes(school))))
  &&(entry.guardedLanterns===undefined||(Number.isInteger(entry.guardedLanterns)&&numeric(entry.guardedLanterns,0,100)))
  &&(entry.defeatedHunters===undefined||textList(entry.defeatedHunters))&&bossMemory(entry.bossMemory)
  &&(entry.pendingHunt==null||validPendingHunt(entry.pendingHunt,entry.weapon))
  &&['routeSeed','arenaSeed'].every(name=>numeric(entry[name],0,0xffffffff))
  &&['hp','ms','kills','redraws'].every(name=>numeric(entry[name]))
  &&entry.hp>0&&pairs(entry.flags,value=>typeof value==='string')&&pairs(entry.training,value=>numeric(value,0,25))
  &&Array.isArray(entry.journal)&&entry.journal.length<=21&&entry.journal.every(row=>record(row)
    &&['title','record','chapter'].every(name=>typeof row[name]==='string'))
  &&textList(entry.skills)&&floorList(entry.relicDetours)&&floorList(entry.rewardedFloors)
  &&routeBranches(entry.routeBranches)&&convertedChapters(entry.convertedChapters)&&storyWitness(entry.storyWitness)&&worldChoices(entry.worldChoices)
  &&exploration(entry.exploration)&&forestCampaign(entry.forestCampaign)
  &&(entry.pursuitEchoes===undefined||textList(entry.pursuitEchoes));

const knownSchema=raw=>raw?.version===1||raw?.version===schema;
const checkpointData=raw=>({latest:validJourney(raw.latest)?raw.latest:null,
  chapterTwo:validJourney(raw.chapterTwo)&&raw.chapterTwo.floor===chapterBreak?raw.chapterTwo:null});
const timestamp=entry=>numeric(entry.savedAt)?entry.savedAt:0;

function preferCheckpoint(saved,pending){
  if(!saved||!pending)return saved??pending;
  if(saved.floor!==pending.floor)return saved.floor>pending.floor?saved:pending;
  return timestamp(saved)>=timestamp(pending)?saved:pending;
}

export class JourneyCheckpoints {
  constructor(storage,storageKey=key){
    this.storage=storage;
    this.key=storageKey;
    this.data={latest:null,chapterTwo:null};
    this.storagePending=false;
    this.refresh();
  }

  refresh(){
    if(this.storagePending){this.persist();return;}
    try{
      this.stored=this.storage.getItem(this.key)??null;
      const raw=JSON.parse(this.stored??'null');
      this.legacy=raw?.version===1?this.stored:null;
      if(!knownSchema(raw))return;
      this.data=checkpointData(raw);
      if(this.legacy&&(this.data.latest||this.data.chapterTwo))this.persist(false);
    }catch { /* Local storage may be unavailable. In-session saves still work. */ }
  }

  persist(reportFailure=true){
    try{
      const current=this.storage.getItem(this.key)??null;
      if(this.storagePending&&current!==(this.stored??null)&&this.acceptConcurrentSave(current))return true;
      if(current===(this.stored??null)){
        const backup=this.key+'.migration-v1';
        if(this.legacy&&!this.storage.getItem(backup))this.storage.setItem(backup,this.legacy);
        const payload=JSON.stringify({version:schema,...this.data});
        this.storage.setItem(this.key,payload);
        this.stored=payload;
        this.legacy=null;
        this.storagePending=false;
        return true;
      }
    }catch { /* The latest journey remains playable in this session. */ }
    this.storagePending=reportFailure;
    return false;
  }

  acceptConcurrentSave(current){
    const raw=JSON.parse(current??'null');
    if(!knownSchema(raw))return false;
    const saved=checkpointData(raw);
    if(!saved.latest&&!saved.chapterTwo)return false;
    this.data={latest:preferCheckpoint(saved.latest,this.data.latest),
      chapterTwo:preferCheckpoint(saved.chapterTwo,this.data.chapterTwo)};
    this.stored=current;
    this.legacy=raw.version===1?current:null;
    if(this.legacy||this.data.latest!==saved.latest||this.data.chapterTwo!==saved.chapterTwo)return false;
    this.storagePending=false;
    return true;
  }

  recovery(){
    try{
      const copy=JSON.parse(this.storage.getItem(this.key+'.migration-v1')??'null');
      return validJourney(copy?.latest)?copy.latest:null;
    }catch{return null;}
  }

  save(entry){
    if(!validJourney(entry))return false;
    if(!this.storagePending)this.refresh();
    const {latest,chapterTwo}=this.data;
    this.data={
      latest:!latest||entry.floor>=latest.floor ? entry : latest,
      chapterTwo:entry.floor===chapterBreak ? entry : chapterTwo,
    };
    return this.persist();
  }

}

export function chapterStage(stage,reprise){
  if(!reprise||stage.floor!==100)return stage;
  return {...stage,guardian:{...stage.guardian,name:'斷誓王冠',signature:'亡約回響',effect:'void',tint:0xd3bbff,
    chapterTrial:true,attacks:['gravefan','gravity','toll','lance','prison','blink','eclipse','cinders'],
    finishing:'gravefan',moveLabels:{...stage.guardian.moveLabels,gravefan:bossMoveName('gravefan',{effect:'void'})}}};
}
