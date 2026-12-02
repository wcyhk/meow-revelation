import {local} from './journey-copy.mjs';
import {language,t} from './locale.mjs';

const ideas={
  'floor-20':()=>local('沉水岩蓮同護甲倒影，改良環刃同回潮攻勢。','沉水岩莲与护甲倒影，改良环刃与回潮攻势。','Drowned stone lotus armour, rippling reflections and clearer tidal blade attacks.','水底の石蓮の鎧に反射を加え、輪刃と潮の攻撃を明瞭にする。'),
  'floor-40':()=>local('貼身重甲接縫、熔鐵裂紋同動態爐口光。','贴身重甲接缝、熔铁裂纹与动态炉口光。','Form-fitted heavy armour, molten seams and animated furnace lighting.','体に沿う重鎧、溶鉄の継ぎ目、動く炉の光。'),
  'floor-80':()=>local('重新雕細頭冠同層疊外套，強化剪影同近身出招。','重雕头冠与层叠外套，强化剪影与近身出招。','Resculpt the crown and layered cloth, sharpen the silhouette and improve close-range moves.','冠と重なった布を作り直し、輪郭と近距離攻撃を磨く。'),
};
const el=(tag,text)=>{const node=document.createElement(tag);if(text)node.textContent=text;return node;};

function silhouette(source){
  if(!source||!source.width||!source.height)return null;
  const canvas=el('canvas');
  canvas.width=160;canvas.height=116;
  canvas.setAttribute('aria-hidden','true');
  const draw=canvas.getContext('2d');
  if(!draw)return null;
  const scale=Math.min(142/source.width,108/source.height);
  const width=source.width*scale,height=source.height*scale;
  draw.drawImage(source,(160-width)/2,(116-height)/2,width,height);
  draw.globalCompositeOperation='source-in';
  const gradient=draw.createLinearGradient(0,0,0,116);
  gradient.addColorStop(0,'#daa989');gradient.addColorStop(.8,'#765d8b');gradient.addColorStop(1,'#393448');
  draw.fillStyle=gradient;
  draw.fillRect(0,0,160,116);
  return canvas;
}

export function bossPolishPoll(client,bosses,resolve,atlas){
  const panel=el('details');panel.className='campaign-notes boss-polish-poll';
  panel.append(el('summary',local('投票揀下一隻重製頭目','投票选下一只重制首领','Vote on the next boss overhaul','次に改修するボスに投票')));
  const status=el('p');status.setAttribute('role','status');
  const cards=el('div');cards.className='boss-polish-candidates';
  const options=[];
  for(const [id,copy] of Object.entries(ideas)){
    const boss=bosses.find(entry=>entry.id===id);
    if(!boss)continue;
    const info=resolve(boss);
    const item=el('article');
    const image=silhouette(atlas?.[info.spec.frame]?.image);
    const total=el('output');
    const vote=el('button',local('投一票','投一票','Vote','投票する'));
    vote.className='secondary';vote.type='button';vote.disabled=true;
    vote.addEventListener('click',async()=>{
      if(!client.user||busy)return;
      busy=true;paint();
      try{
        const {data,error}=await client.client.rpc('meow_boss_polish_vote',{p_candidate:id}).abortSignal(AbortSignal.timeout(8000));
        if(error)throw error;
        snapshot=data;
      }catch{snapshot=null;}
      finally{busy=false;paint();}
    });
    if(image)item.append(image);
    item.append(el('b',t(boss.name)),el('p',copy()),vote,total);
    options.push({id,total,vote});cards.append(item);
  }
  let snapshot=null,busy=false;
  const paint=()=>{
    for(const {id,total,vote} of options){
      vote.disabled=busy||!snapshot?.open||!client.user;
      vote.setAttribute('aria-pressed',String(snapshot?.mine===id));
      total.textContent=snapshot?String(snapshot.totals?.[id]??0):'—';
    }
    if(busy){
      status.textContent=local('讀取中…','读取中…','Loading…','読み込み中…');
      return;
    }
    if(!snapshot){
      status.textContent=local('投票暫時未能讀取。重開呢欄可以重試。','投票暂时无法读取。重新打开此栏可重试。','Poll unavailable. Reopen this section to retry.','投票を取得できません。欄を開き直すと再試行できます。');
      return;
    }
    const limit=new Date(snapshot.ends_at).toLocaleString(language,{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'});
    status.textContent=snapshot.open?(client.user?local('每個帳號一票，截止前可更改。','每个账号一票，截止前可更改。','One vote per account. Change it until the deadline.','1アカウント1票、締切までは変更できます。'):
      local('登入後可以投票。','登录后可以投票。','Sign in to vote.','ログインすると投票できます。'))+' '+limit:
      local('投票已截止。','投票已截止。','Voting has closed.','投票は終了しました。');
  };
  panel.addEventListener('toggle',async()=>{
    if(!panel.open||busy)return;
    busy=true;paint();
    try{
      const {data,error}=await client.client.rpc('meow_boss_polish_status').abortSignal(AbortSignal.timeout(8000));
      if(error)throw error;
      snapshot=data;
    }catch{snapshot=null;}
    finally{busy=false;paint();}
  });
  panel.append(status,cards);
  return panel;
}
