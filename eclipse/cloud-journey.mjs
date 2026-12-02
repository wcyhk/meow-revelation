import {format,language} from './locale.mjs';
import {local} from './journey-copy.mjs';
import {validJourney} from './journey-checkpoints.mjs';

const table='meow_journey_saves';
const fields='checkpoint,revision,updated_at';
const prefix='meow.handoff.v1:';
const dates=new Intl.DateTimeFormat(language,{dateStyle:'short',timeStyle:'short'});
const withinLimit=value=>new TextEncoder().encode(JSON.stringify(value)).length<=30000;
const ready=save=>validJourney(save,true)&&withinLimit(save);
const keyOf=save=>save?JSON.stringify([save.routeSeed,save.floor,save.weapon,save.savedAt??save.ms]):'';
const text=(...values)=>local(...values);

function node(tag,label,kind){
  const el=document.createElement(tag);
  if(label)el.textContent=label;
  if(kind)el.className=kind;
  if(tag==='button')el.type='button';
  return el;
}

export class CloudJourney {
  constructor(client,storage){
    this.players=client;
    this.storage=storage;
    this.queue=Promise.resolve();
    this.activeRunOwner=null;
    globalThis.addEventListener?.('online',()=>this.sync());
  }

  get uid(){return this.players.user?.id??null;}

  data(uid){
    try{return JSON.parse(this.storage.getItem(prefix+(uid??'guest')))??{};}
    catch{return {};}
  }

  set(uid,change){
    try{this.storage.setItem(prefix+(uid??'guest'),JSON.stringify({...this.data(uid),...change}));return true;}
    catch{return false;}
  }

  begin(){this.activeRunOwner=this.uid;}

  latest(uid=this.uid,ordinary=null){
    const candidates=[this.data(uid).local,ordinary];
    if(uid&& !ready(candidates[0]))candidates.push(this.data(null).local);
    return candidates.filter(ready)
      .sort((a,b)=>(b.savedAt??0)-(a.savedAt??0)||b.floor-a.floor)[0]??null;
  }

  capture(checkpoint){
    if(!ready(checkpoint))return;
    const uid=this.activeRunOwner;
    this.set(uid,{local:checkpoint});
    if(uid&&uid===this.uid)this.sync();
  }

  async request(uid,configure){
    if(!uid||uid!==this.uid||!navigator.onLine||!this.players.accessToken)throw Error('Cloud session unavailable');
    const token=this.players.accessToken;
    const builder=this.players.client.from(table);
    const {data,error}=await configure(builder).setHeader('Authorization','Bearer '+token).abortSignal(AbortSignal.timeout(10000));
    if(uid!==this.uid)throw Error('Cloud session changed');
    if(error)throw error;
    return data;
  }

  async fetch(uid=this.uid){
    const row=await this.request(uid,source=>source.select(fields).eq('player_id',uid).maybeSingle());
    if(row&&!ready(row.checkpoint))throw Error('Unrecognized cloud checkpoint');
    return row;
  }

  async upload(uid,save,revision){
    if(!ready(save))throw Error('Unrecognized checkpoint');
    const updated=await this.request(uid,source=>revision==null
      ?source.insert({player_id:uid,checkpoint:save}).select(fields).single()
      :source.update({checkpoint:save}).eq('player_id',uid).eq('revision',revision).select(fields).maybeSingle());
    if(!updated)throw Error('Cloud checkpoint changed');
    this.set(uid,{enabled:true,revision:updated.revision,syncedKey:keyOf(save)});
    return updated;
  }

  sync(){
    const uid=this.uid;
    if(!uid)return;
    this.queue=this.queue.catch(()=>{}).then(async()=>{
      const state=this.data(uid);
      if(!state.enabled||!ready(state.local)||keyOf(state.local)===state.syncedKey||uid!==this.uid||!navigator.onLine)return;
      const remote=await this.fetch(uid);
      if((remote?.revision??null)!==(state.revision??null))return;
      await this.upload(uid,state.local,remote?.revision);
    }).catch(()=>{}); // Explicit comparison remains available after a network or revision conflict.
  }

  panel(ordinary,weaponName,resume){
    const uid=this.uid;
    const panel=node('section',null,'cloud-journey expedition-feature-panel');
    panel.append(node('h3',text('跨裝置存檔','跨设备存档','Cross-device saves','端末間のセーブ')));
    const message=node('p');
    message.setAttribute('role','status');
    const cards=node('div',null,'cloud-snapshot-list');
    panel.append(message,cards);
    const offline=text('請連網再比較雲端存檔。','请联网再比较云端存档。','Connect to compare cloud saves.','オンラインでクラウドセーブを確認できます。');
    const changed=text('雲端有更新，請重新比較。','云端存档有更新，请重新比较。','The cloud save changed. Compare again.','クラウドが更新されました。もう一度比較してください。');
    const saveStatus=text('往後已結算嘅樓層會自動同步。','往后已结算的楼层会自动同步。','Future settled floors sync automatically.','以降、確定した階が自動で同期されます。');
    const compare=node('button',text('比較本機同雲端','比较本机与云端','Compare device and cloud','端末とクラウドを比較'),'secondary');
    panel.append(compare);
    const localSave=this.latest(uid,ordinary);
    const describe=save=>{
      if(!save)return text('未有存檔','暂无存档','No save yet','セーブなし');
      const date=new Date(save.savedAt??0);
      return [format('第 《0》 關',save.floor),weaponName(save.weapon),date.getTime()?dates.format(date):''].filter(Boolean).join(' · ');
    };
    const render=(remote,verified)=>{
      cards.replaceChildren();
      for(const [label,save] of [
        [text('本機','本机','Device','この端末'),localSave],
        [text('雲端','云端','Cloud','クラウド'),remote?.checkpoint],
      ]){
        const card=node('article');
        card.append(node('strong',label),node('p',describe(save)));
        cards.append(card);
      }
      const use=(card,label,action)=>{
        const button=node('button',label,'secondary');
        button.addEventListener('click',async()=>{
          button.disabled=true;
          try{await action();}
          catch{message.textContent=changed;button.disabled=false;}
        });
        card.append(button);
      };
      if(localSave)use(cards.firstChild,text('由本機續玩','从本机继续','Continue on this device','この端末から再開'),()=>resume(localSave));
      if(!verified)return;
      if(localSave)use(cards.firstChild,text('用本機存檔同步','用本机存档同步','Sync this device save','端末のセーブを同期'),async()=>{
        await this.upload(uid,localSave,remote?.revision);
        this.set(uid,{local:localSave});
        message.textContent=saveStatus;
        void compare.click();
      });
      if(remote)use(cards.lastChild,text('用雲端存檔續玩','用云端存档继续','Continue from cloud','クラウドから再開'),()=>{
        if(uid!==this.uid)throw Error('Cloud session changed');
        this.set(uid,{enabled:true,local:remote.checkpoint,revision:remote.revision,syncedKey:keyOf(remote.checkpoint)});
        resume(remote.checkpoint);
      });
    };
    render(null,false);
    message.textContent=uid?text(
      '首次同步前，先比較兩份進度。','首次同步前，请先比较两份进度。',
      'Compare both saves before syncing for the first time.','初回の同期前に、両方のセーブを比較してください。',
    ):text('登入後可跨裝置存檔。','登录后即可跨设备存档。','Sign in to sync between devices.','ログインすると端末間で同期できます。');
    compare.disabled=!uid;
    compare.addEventListener('click',async()=>{
      if(!navigator.onLine){message.textContent=offline;return;}
      compare.disabled=true;
      try{render(await this.fetch(uid),true);message.textContent=this.data(uid).enabled?saveStatus:'';}
      catch{message.textContent=offline;}
      finally{compare.disabled=false;}
    });
    return panel;
  }
}
