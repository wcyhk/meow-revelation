export const chapterBreak=50;
export const isCheckpoint=floor=>Number.isInteger(floor)&&floor>=10&&floor<100&&floor%10===0;
const key='meow.journey-checkpoints.v1';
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
  &&(entry.defeatedHunters===undefined||textList(entry.defeatedHunters))&&bossMemory(entry.bossMemory)
  &&(entry.pendingHunt==null||validPendingHunt(entry.pendingHunt,entry.weapon))
  &&['routeSeed','arenaSeed'].every(name=>numeric(entry[name],0,0xffffffff))
  &&['hp','ms','kills','redraws'].every(name=>numeric(entry[name]))
  &&entry.hp>0&&pairs(entry.flags,value=>typeof value==='string')&&pairs(entry.training,value=>numeric(value,0,25))
  &&Array.isArray(entry.journal)&&entry.journal.length<=21&&entry.journal.every(row=>record(row)
    &&['title','record','chapter'].every(name=>typeof row[name]==='string'))
  &&textList(entry.skills)&&floorList(entry.relicDetours)&&floorList(entry.rewardedFloors)
  &&routeBranches(entry.routeBranches)&&convertedChapters(entry.convertedChapters)&&storyWitness(entry.storyWitness)&&worldChoices(entry.worldChoices)
  &&exploration(entry.exploration)
  &&(entry.pursuitEchoes===undefined||textList(entry.pursuitEchoes));

export class JourneyCheckpoints {
  constructor(storage,storageKey=key){
    this.storage=storage;
    this.key=storageKey;
    this.data={latest:null,chapterTwo:null};
    this.refresh();
  }

  refresh(){
    try{
      const raw=JSON.parse(this.storage.getItem(this.key)??'null');
      if(raw?.version!==1)return;
      this.data={latest:validJourney(raw.latest)?raw.latest:null,
        chapterTwo:validJourney(raw.chapterTwo)&&raw.chapterTwo.floor===chapterBreak?raw.chapterTwo:null};
    }catch { /* Local storage may be unavailable. In-session saves still work. */ }
  }

  save(entry){
    if(!validJourney(entry))return false;
    this.refresh();
    const {latest,chapterTwo}=this.data;
    const data={
      latest:!latest||entry.floor>=latest.floor ? entry : latest,
      chapterTwo:entry.floor===chapterBreak ? entry : chapterTwo,
    };
    this.data=data;
    try{this.storage.setItem(this.key,JSON.stringify({version:1,...data}));return true;}
    catch{return false;}
  }
}

export function chapterStage(stage,reprise){
  if(!reprise||stage.floor!==100)return stage;
  return {...stage,guardian:{...stage.guardian,name:'斷誓王冠',signature:'亡約回響',effect:'void',tint:0xd3bbff,
    chapterTrial:true,attacks:['gravefan','gravity','toll','lance','prison','blink','eclipse','cinders'],
    finishing:'gravefan',moveLabels:{...stage.guardian.moveLabels,gravefan:'亡約回響'}}};
}
