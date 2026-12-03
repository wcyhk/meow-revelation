import {medalGold,normalizeMedals} from './practice-medals.mjs';

export const training = [
  {id:'vitality', name:'負燈鍛體', mark:'✚', costs:[35,65,105], detail:'每級增加 10 點最大生命。'},
  {id:'edge', name:'鍛刃', mark:'⚔', costs:[45,85,130], detail:'每級提高 5% 普攻傷害。'},
  {id:'focus', name:'聚息', mark:'◈', costs:[50,90,140], detail:'每級縮短 5% 神器技能冷卻。'},
];

export const techniques = [
  {id:'stride', name:'閃身步', mark:'»', cost:95, detail:'普通翻滾距離加長 18%，冷卻縮短 10%。'},
  {id:'ward', name:'思念護符', mark:'◇', cost:120, detail:'每層第一次受傷減傷 45%。'},
];

export const mawSkill={id:'funeral-seal',name:'撒托古亞之口',cost:190,damage:6,speed:4.5,duration:8,limit:8,
  detail:'每次擊倒都會吞噬敵人，獲得 +6% 傷害同 +4.5% 普攻速度。每層維持 8 秒，最多 8 層。'};

export const branches = [
  {id:'tech', name:'科技', tint:'#a9e3ee', skills:[
    {id:'robot-squad',name:'機械人小隊',cost:180,detail:'三台機械人以火箭、衝鋒槍同機槍追擊最強敵人。'},
    {id:'radar',name:'搜敵雷達',cost:140,detail:'持續偵測大範圍敵人（13 格），腳下紅印喺提燈熄滅時仍然可見。'},
    {id:'medic',name:'召喚急救小隊',cost:220,detail:'每次挑戰可用一次。受到致命傷害時立即急救，回滿生命並保住本輪守燈。'},
  ]},
  {id:'mystic',name:'神祕',tint:'#e4b8ef',skills:[
    {id:'cthun-hand',name:'克蘇恩之手',cost:180,detail:'三條背生觸手連打範圍內最強敵人。黑色近掃、紅色穿刺、紫色遠處破地。'},
    {id:'black-goat-eye',name:'黑山羊之眼',cost:135,detail:'持續擴散黑紫電波。敵人一進入 6 格範圍，即有眼印同減速。'},
    mawSkill,
  ]},
];

export function hasBranch(data,id) {
  return branches.find(branch=>branch.id===id)?.skills.some(skill=>data.branchSkills.includes(skill.id))??false;
}

export function loadoutSkills(data) {
  const branch=branches.find(item=>item.id===data.branch);
  return branch?.skills.filter(skill=>data.branchSkills.includes(skill.id)&&!data.disabledBranchSkills.includes(skill.id))??[];
}

export const moonlessTitle={id:'moonless',name:'無月歸名者',tint:'#bcdfff'};
export const moonlessLantern={id:'moonless',name:'無月引魂燈',tint:'#bcdfff',detail:'完成無月第 100 關並敲響歸名鐘。'};

export const lanterns = [
  {id:'original', name:'守燈籠', tint:'#ffa65f', detail:'守燈貓在入口領到的第一盞燈。'},
  {id:'crimson', name:'緋焰燈', tint:'#ff6e65', detail:'通過血月第 50 關永久解鎖。'},
  moonlessLantern,
];

export const milestones = {
  vigil:[],
  blood:[
    {floor:25, id:'redraw', name:'血月重抽', detail:'獲得一次重抽祝福，可留待本次挑戰後面使用。'},
    {floor:50, id:'crimson', name:'緋焰燈', detail:'永久解鎖緋紅燈焰，可喺訓練所換上。'},
  ],
  abyss:[
    {floor:75, id:'twins', name:'雙頭目遺贈', detail:'打低雙頭目後，額外揀一份祝福，或者將現有祝福換成另一流派。'},
    {floor:100, id:'moonless', name:moonlessLantern.name+'與'+moonlessTitle.name, detail:moonlessLantern.detail},
  ],
};

const storageKey='meow-revelation.eclipse.profile.v1';
const integer=(value,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(value)?Math.max(0,Math.min(max,Math.floor(value))):0;
const isDailyDate=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);

export const practiceGold=5;
export const dailyTrialGold=25;

export function practiceReward(data,date) {
  return isDailyDate(date)&&(!data.dailyGoldDate||date>data.dailyGoldDate)?dailyTrialGold:practiceGold;
}

export function lanternUnlocked(data,id) {
  if (id==='crimson') return data.crimson;
  if (id===moonlessLantern.id) return data.records.abyss.fastest!==null;
  return id==='original';
}

function normalize(raw) {
  const unlocked=Array.isArray(raw?.techniques)?raw.techniques:[];
  const owned=techniques.filter(item=>unlocked.includes(item.id)).map(item=>item.id);
  const learned=Array.isArray(raw?.branchSkills)?raw.branchSkills:[];
  const disabled=Array.isArray(raw?.disabledBranchSkills)?raw.disabledBranchSkills:[];
  const crimson=raw?.crimson===true;
  const records=Object.fromEntries(Object.keys(milestones).map(mode=>{
    const old=raw?.records?.[mode];
    return [mode,{cleared:integer(old?.cleared,100),reached:integer(old?.reached,100),fastest:integer(old?.fastest)||null}];
  }));
  const allocation=Object.fromEntries(training.map(item=>[item.id,integer(raw?.training?.[item.id],item.costs.length)]));
  const purchased=Object.fromEntries(training.map(item=>[item.id,integer((raw?.trainingUnlocks??raw?.training)?.[item.id],item.costs.length)]));
  const total=levels=>Object.values(levels).reduce((sum,level)=>sum+level,0);
  const data={
    gold:integer(raw?.gold),
    dailyGoldDate:isDailyDate(raw?.dailyGoldDate)?raw.dailyGoldDate:null,
    practiceMedals:normalizeMedals(raw?.practiceMedals),
    training:total(allocation)===total(purchased)?allocation:{...purchased},
    trainingUnlocks:purchased,
    techniques:owned,
    technique:owned.includes(raw?.technique)?raw.technique:null,
    branchSkills:branches.flatMap(branch=>branch.skills.filter(skill=>learned.includes(skill.id)
      ||(skill.id==='black-goat-eye'&&learned.includes('veil'))).map(skill=>skill.id)),
    disabledBranchSkills:[],
    crimson,
    records,
  };
  data.disabledBranchSkills=data.branchSkills.filter(id=>disabled.includes(id));
  data.lantern=lanternUnlocked(data,raw?.lantern)?raw.lantern:'original';
  data.branch=hasBranch(data,raw?.branch)?raw.branch:null;
  data.title=raw?.title===moonlessTitle.id&&records.abyss.fastest!==null?raw.title:null;
  return data;
}

export class Progression {
  constructor(storage=globalThis.localStorage,key=storageKey) {
    this.storage=storage;this.key=key;
    this.storagePending=false;
    this.pendingEdits=[];
    this.data=this.read()??normalize();
  }

  read() {
    try {
      this.stored=this.storage?.getItem(this.key)??null;
      return this.stored?normalize(JSON.parse(this.stored)):null;
    } catch {
      return null;
    }
  }

  refresh() {
    if(this.storagePending)this.persist();
    else this.data=this.read()??this.data;
  }

  persist() {
    try {
      const latest=this.storage.getItem(this.key)??null;
      if(latest!==(this.stored??null)){
        // Reapply the actions so each reward or purchase checks the current profile.
        const current=latest?normalize(JSON.parse(latest)):normalize();
        for(const edit of this.pendingEdits)edit(current);
        this.data=current;
        this.stored=latest;
      }
      const payload=JSON.stringify(this.data);
      this.storage.setItem(this.key,payload);
      this.stored=payload;
      this.pendingEdits.length=0;
      this.storagePending=false;
      return;
    } catch { /* Keep the newer progress in memory until another write succeeds. */ }
    this.storagePending=true;
  }

  change(edit) {
    this.refresh();
    const before=JSON.stringify(this.data);
    const result=edit(this.data);
    if(JSON.stringify(this.data)!==before){
      this.pendingEdits.push(edit);
      this.persist();
    }
    return result;
  }

  reach(mode,floor) {
    if (floor<=(this.data.records[mode]?.reached??0)) return;
    this.change(data=>{data.records[mode].reached=Math.max(data.records[mode].reached,floor);});
  }

  clear(mode,floor,gold,unlockCrimson) {
    return this.change(data=>{
      const record=data.records[mode];
      record.reached=Math.max(record.reached,floor);
      record.cleared=Math.max(record.cleared,floor);
      data.gold+=gold;
      if (!unlockCrimson||data.crimson) return false;
      data.crimson=true;
      data.lantern='crimson';
      return true;
    });
  }

  rewardPractice(date,medal){
    return this.change(data=>{
      const gold=practiceReward(data,date);
      if(gold===dailyTrialGold)data.dailyGoldDate=date;
      data.gold+=gold;
      if(!medal)return gold;
      const {id,bits}=medal;
      const valid=Object.hasOwn(normalizeMedals({[id]:bits}),id);
      const old=valid?(data.practiceMedals[id]??0):0;
      const earned=valid?(bits&~old):0;
      const bonus=((earned&1)+Number(!!(earned&2))+Number(!!(earned&4)))*medalGold;
      if(earned){
        data.practiceMedals[id]=old|earned;
        data.gold+=bonus;
      }
      return {gold,earned,bonus};
    });
  }

  win(mode,milliseconds) {
    return this.change(data=>{
      const record=data.records[mode];
      const firstMoonlessWin=mode==='abyss'&&record.fastest===null;
      if (!record.fastest||milliseconds<record.fastest) record.fastest=Math.max(1,milliseconds);
      return firstMoonlessWin;
    });
  }

  train(id) {
    const item=training.find(entry=>entry.id===id);
    if (!item) return false;
    return this.change(data=>{
      const priceLevel=data.trainingUnlocks[id];
      const cost=item.costs[priceLevel];
      if (cost===undefined||data.training[id]>=item.costs.length||data.gold<cost) return false;
      data.gold-=cost;
      data.trainingUnlocks[id]++;
      data.training[id]++;
      return true;
    });
  }

  respecTraining(allocation){
    if(!allocation||training.some(item=>!Number.isInteger(allocation[item.id])||allocation[item.id]<0||
      allocation[item.id]>item.costs.length))return false;
    return this.change(data=>{
      const total=key=>training.reduce((sum,item)=>sum+key[item.id],0);
      if(total(allocation)!==total(data.trainingUnlocks))return false;
      data.training=Object.fromEntries(training.map(item=>[item.id,allocation[item.id]]));
      return true;
    });
  }

  equipTechnique(id) {
    const item=techniques.find(entry=>entry.id===id);
    if (!item) return false;
    return this.change(data=>{
      if (!data.techniques.includes(id)) {
        if (data.gold<item.cost) return false;
        data.gold-=item.cost;
        data.techniques.push(id);
      }
      data.technique=data.technique===id?null:id;
      return true;
    });
  }

  learnBranchSkill(id) {
    const branch=branches.find(entry=>entry.skills.some(skill=>skill.id===id));
    const skill=branch?.skills.find(entry=>entry.id===id);
    if (!skill) return false;
    return this.change(data=>{
      if (data.branchSkills.includes(id)||data.gold<skill.cost) return false;
      data.gold-=skill.cost;
      data.branchSkills.push(id);
      data.branch??=branch.id;
      return true;
    });
  }

  equipBranch(id) {
    return this.change(data=>{
      if (id!==null&&!hasBranch(data,id)) return false;
      data.branch=id;
      return true;
    });
  }

  toggleBranchSkill(id) {
    return this.change(data=>{
      const branch=branches.find(item=>item.id===data.branch);
      if (!branch?.skills.some(skill=>skill.id===id)||!data.branchSkills.includes(id)) return false;
      if (data.disabledBranchSkills.includes(id)) data.disabledBranchSkills=data.disabledBranchSkills.filter(skill=>skill!==id);
      else data.disabledBranchSkills.push(id);
      return true;
    });
  }

  equipLantern(id) {
    return this.change(data=>{
      if (!lanternUnlocked(data,id)) return false;
      data.lantern=id;
      return true;
    });
  }

  toggleTitle() {
    return this.change(data=>{
      if (data.records.abyss.fastest===null) return false;
      data.title=data.title===moonlessTitle.id?null:moonlessTitle.id;
      return true;
    });
  }
}

export function floorGold(stage) {
  return (7+Math.floor((stage.floor-1)/5)+(stage.boss?12:0))*stage.difficulty.gold;
}

export function formatTime(seconds) {
  const total=Math.floor(seconds);
  return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');
}
