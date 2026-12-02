import {local} from './journey-copy.mjs';
import {t} from './locale.mjs';
import {formatTime} from './progression.mjs?v=story-repair-1';

const key='meow.community.v1',milestoneKey='meow.relic-milestones.v1';
const load=(name,defaultValue)=>{try{return JSON.parse(localStorage.getItem(name))??defaultValue;}catch{return defaultValue;}};
const store=(name,value)=>{try{localStorage.setItem(name,JSON.stringify(value));}catch{}};
const node=(tag,copy)=>{const el=document.createElement(tag);if(copy)el.textContent=copy;return el;};
const modes=['vigil','blood','abyss'],floors=[50,100];
const unlocked={close:20,mid:40,far:60};
const inks={close:0xf5a16c,mid:0x7df2da,far:0xb4aaff};
const family=weapon=>weapon.reach<3.05?'close':weapon.reach<4.85?'mid':'far';
const names=()=>({
  close:local('近身試煉','近身试炼','Close-range mastery','近接の試練'),
  mid:local('中距試煉','中距试炼','Mid-range mastery','中距離の試練'),
  far:local('遠程試煉','远程试炼','Long-range mastery','遠距離の試練'),
});

export class CommunityVenture {
  constructor(players){
    this.players=players;
    this.state=load(key,{lantern:false,rare:false,pending:[]});
    if(!Array.isArray(this.state.pending))this.state.pending=[];
    this.mastery=load(milestoneKey,{progress:{},equipped:''});
    this.refresh();
    addEventListener('online',()=>this.refresh());
    players.addEventListener('change',()=>{
      const user=players.user?.id;
      if(user!==this.user){this.user=user;this.refresh();}
      if(user&&!players.syncing&&this.state.pending.length)this.flush();
    });
  }
  async rpc(method,params){
    if(!this.players.client||!navigator.onLine)return null;
    const {data,error}=await this.players.client.rpc(method,params).abortSignal(AbortSignal.timeout(8000));
    if(error)throw error;
    return data;
  }
  async refresh(){
    try{
      this.total=await this.rpc('meow_lantern_totals');
      document.documentElement.toggleAttribute('data-lantern-festival',!!this.total?.goal&&this.total.total>=this.total.goal);
      this.paint?.();
    }
    catch{/* Public page or mirror may be offline. */}
  }
  get ink(){
    const key=this.mastery.equipped;
    return this.mastery.progress?.[key]>=unlocked[key]?inks[key]:null;
  }
  afterFloor(game,floor){
    if(game.profileSlot&&game.profileSlot!=='main'||game.practiceRun||game.testRun||game.storyRun||game.sharedChallenge||game.relayMode||game.weeklyRules?.rule)return;
    const type=family(game.weapon);
    const progress=this.mastery.progress??={};
    if(floor>(progress[type]??0)){progress[type]=floor;store(milestoneKey,this.mastery);}
    if(this.state.lantern&&this.players.user&&game.hero.hp>0){
      this.rpc('meow_offer_lantern',{p_floor:floor,p_rare:this.state.rare&&game.rareEncounterFloor===floor})
        .then(ok=>{if(ok&&(floor===1||floor%5===0))this.refresh();}).catch(()=>{});
    }
    if(!floors.includes(floor)||!game.challengeRunId)return;
    const run={id:game.challengeRunId,floor,elapsed:Math.round(game.elapsed*1000),actor:this.players.actor};
    this.state.pending=[...this.state.pending.filter(row=>row.id!==run.id||row.floor!==run.floor),run].slice(-160);
    store(key,this.state);
    this.players.writes.finally(()=>this.flush());
  }
  async flush(){
    if(this.sending||this.players.syncing||!this.players.user||!navigator.onLine)return;
    this.sending=true;
    const actor=this.players.actor;
    try{
      for(const row of [...this.state.pending]){
        if(actor!==this.players.actor)break;
        // Guest runs are claimed by the first account using the same local guest ID.
        if(row.actor!==actor&&row.actor!==this.players.guestId)continue;
        const sent=await this.rpc('meow_submit_split',{p_run_id:row.id,p_floor:row.floor,p_elapsed:row.elapsed});
        if(sent)this.state.pending=this.state.pending.filter(other=>other!==row);
      }
      store(key,this.state);
    }catch{/* Leave the verified run ID pending across disconnects. */}
    finally{this.sending=false;}
  }
  masteryPanel(change){
    const box=node('details');box.className='expedition-feature-panel relic-milestones';
    box.append(node('summary',local('神器里程碑同外觀','神器里程碑与外观','Relic milestones and cosmetics','神器の達成記録と外見')));
    const list=node('div');
    const draw=()=>{
      list.replaceChildren();
      for(const [type,at] of Object.entries(unlocked)){
        const current=this.mastery.progress?.[type]??0;
        const item=node('div'),caption=node('span',names()[type]+' · '+Math.min(at,current)+' / '+at);
        const active=this.mastery.equipped===type;
        const button=node('button',active?local('卸下','卸下','Unequip','外す'):local('換上燈同頭像','装备灯笼与头像','Equip lamp and portrait','灯籠と肖像を装備'));
        button.className='secondary';button.disabled=current<at;
        button.addEventListener('click',()=>{
          this.mastery.equipped=active?'':type;store(milestoneKey,this.mastery);draw();change(this.ink);
        });
        item.append(caption,button);list.append(item);
      }
    };
    box.append(list);draw();
    return box;
  }
  eventPanel(){
    const box=node('details');box.className='expedition-feature-panel community-panel';
    const title=node('summary',local('全服共點百燈','全服共点百灯','Festival of shared lanterns','みんなで灯す祭り'));
    const progress=node('progress'),message=node('p'),sightings=node('ol');
    const opts=node('div');
    const copy={
      lantern:local('參與活動（登入後每月每層可點一盞燈）','参与活动（登录后每月每层可点一盏灯）','Contribute one lantern per floor per month when signed in','ログイン中、毎月各階で一灯を奉納'),
      rare:local('加入匿名異象統計（至少 3 位玩家先顯示）','加入匿名异象统计（至少 3 位玩家才显示）','Share anonymous rare sightings (shown after 3 players)','異変の匿名集計に参加（3人以上で表示）'),
    };
    for(const [flag,text] of Object.entries(copy)){
      const label=node('label',text),check=node('input');check.type='checkbox';check.checked=!!this.state[flag];
      check.addEventListener('change',()=>{this.state[flag]=check.checked;store(key,this.state);});
      label.prepend(check);opts.append(label);
    }
    this.paint=()=>{
      const {total,goal,sightings:counts}=this.total??{};
      progress.hidden=!goal;
      if(goal){progress.max=goal;progress.value=total;}
      const festival=!!goal&&total>=goal;
      box.classList.toggle('festival-lit',festival);
      document.documentElement.toggleAttribute('data-lantern-festival',festival);
      message.textContent=goal?festival?local('百燈已燃，入口祭燈亮起！','百灯已燃，入口祭灯亮起！','Goal reached. The entrance lanterns are lit!','目標達成。入口の灯籠が点灯！'):
        total+' / '+goal:local('連網後可讀取活動進度。','联网后可查看活动进度。','Connect to view festival progress.','オンラインで進み具合を表示します。');
      sightings.replaceChildren(...Object.entries(counts??{}).map(([floor,count])=>node('li',
        local('第 '+floor+' 層','第 '+floor+' 层','Floor '+floor,floor+'階')+' · '+count)));
    };
    box.append(title,progress,message,opts,sightings);this.paint();this.refresh();
    return box;
  }
  splitPanel(){
    const box=node('details');box.className='expedition-feature-panel split-board';
    box.append(node('summary',local('章節限時榜','章节限时榜','Chapter split rankings','章別タイムランキング')));
    const mode=node('select'),floor=node('select'),results=node('ol'),status=node('p');
    mode.setAttribute('aria-label',local('難度','难度','Difficulty','難易度'));
    floor.setAttribute('aria-label',local('樓層','楼层','Floor','階層'));
    for(const [i,id] of modes.entries()){const el=node('option',t(['巡燈','血月','無月'][i]));el.value=id;mode.append(el);}
    for(const n of floors){const el=node('option',local('第 '+n+' 層','第 '+n+' 层','Floor '+n,n+'階'));el.value=n;floor.append(el);}
    let serial=0;
    const draw=async()=>{
      const turn=++serial;
      status.textContent=local('讀取中…','读取中…','Loading…','読み込み中…');results.replaceChildren();
      let rows;
      try{rows=await this.rpc('meow_split_ranking',{p_difficulty:mode.value,p_floor:Number(floor.value)});}catch{}
      if(turn!==serial||!box.isConnected)return;
      status.textContent=rows?.length?'':local('暫未有成績，或目前未連網。','暂无成绩，或目前未联网。','No times available.','タイムを取得できませんでした。');
      if(rows?.length)results.append(...rows.map(row=>node('li',row.display_name+' · '+formatTime(row.elapsed_ms/1000))));
    };
    box.addEventListener('toggle',()=>{if(box.open)draw();});mode.addEventListener('change',draw);floor.addEventListener('change',draw);
    box.append(mode,floor,status,results);return box;
  }
}
