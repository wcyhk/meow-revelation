import {language} from './locale.mjs';
import {local} from './journey-copy.mjs';
import {RunStore} from './challenge-records.mjs';

const groups={
  world:()=>local('地圖同場景','地图与场景','Maps and scenery','マップ・背景'),
  bosses:()=>local('頭目同模型','首领与模型','Bosses and models','ボス・モデル'),
  audio:()=>local('音樂同音效','音乐与音效','Music and sound','音楽・効果音'),
  core:()=>local('介面同其餘遊戲資源','界面与其他游戏资源','Interface and other game assets','UI・その他の素材'),
};
const saveKeys=['meow-revelation.eclipse.profile.v1','meow.journey-checkpoints.v1','meow.journey-weekly.v1'];

export async function checkOfflineSaves(storage){
  try{
    const key='meow.storage-check.'+crypto.randomUUID();
    let saved=false;
    for(const id of saveKeys){
      const raw=storage.getItem(id);
      if(!raw)continue;
      const data=JSON.parse(raw);
      if(!data||typeof data!=='object'||Array.isArray(data))return 'unreadable';
      saved=true;
    }
    storage.setItem(key,'ok');
    const readable=storage.getItem(key)==='ok';
    storage.removeItem(key);
    if(!readable)return 'unreadable';
    const runs=new RunStore();
    try{await runs.meta('guest');}
    finally{runs.close();}
    return saved?'ready':'empty';
  }catch{return 'unreadable';}
}

async function askWorker(workerURL,repair){
  const registration=await navigator.serviceWorker?.getRegistration(workerURL);
  const worker=registration?.active??registration?.waiting;
  if(!worker)return null;
  const channel=new MessageChannel();
  try{
    return await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(new Error('Offline check timeout')),repair?90000:6500);
      channel.port1.onmessage=event=>{clearTimeout(timer);resolve(event.data);};
      worker.postMessage({type:'offline-audit',repair},[channel.port2]);
    });
  }finally{channel.port1.close();}
}

function el(tag,text,classes){
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(classes)node.className=classes;
  return node;
}

export function offlinePreflight(workerURL,register){
  const title=local('離線出發檢查','离线出发检查','Offline readiness check','オフライン出発チェック');
  const trigger=el('button',title);
  trigger.id='offline-preflight';
  trigger.type='button';
  const dialog=el('dialog',null,'offline-preflight-dialog');
  const header=el('h2',title);
  header.id='offline-preflight-title';
  dialog.setAttribute('aria-labelledby',header.id);
  const status=el('p');
  status.setAttribute('role','status');
  const list=el('dl');
  const footer=el('div',null,'offline-preflight-actions');
  const check=el('button',local('再檢查','重新检查','Check again','再確認'));
  const repair=el('button',local('補下載缺少資源','补下载缺少的资源','Download missing assets','不足分をダウンロード'));
  const close=el('button',local('關閉','关闭','Close','閉じる'));
  [check,repair,close].forEach(button=>{button.type='button';});
  footer.append(check,repair,close);
  dialog.append(header,status,list,footer);
  document.body.append(dialog);
  const row=(label,result)=>{
    const item=el('div');
    item.append(el('dt',label),el('dd',result));
    list.append(item);
  };
  const ready=()=>local('可離線使用','可离线使用','Available offline','オフラインで利用可');
  const pending=()=>local('尚未確認','尚未确认','Pending','未確認');
  const number=new Intl.NumberFormat(language,{maximumFractionDigits:1});

  async function refresh(repairing=false){
    check.disabled=repair.disabled=true;
    repair.hidden=true;
    status.textContent=repairing
      ?local('補下載中…','正在补下载…','Downloading missing assets…','不足分をダウンロード中…')
      :local('檢查中…','正在检查…','Checking…','確認中…');
    try{
      if(repairing)await register();
      const [pack,saves]=await Promise.all([
        askWorker(workerURL,repairing).catch(()=>null),
        checkOfflineSaves(localStorage),
      ]);
      list.replaceChildren();
      for(const [id,label] of Object.entries(groups)){
        const group=pack?.groups?.[id];
        row(label(),group?(group.missing?local(
          `缺 ${group.missing} 個`,`缺 ${group.missing} 个`,`${group.missing} missing`,`${group.missing}件不足`,
        ):ready()):pending());
      }
      row(local('本機存檔','本机存档','Local saves','ローカルセーブ'),
        saves==='ready'?ready():saves==='empty'?
          local('可儲存，暫未有紀錄','可以保存，暂未有记录','Storage ready, no save yet','保存可・記録なし'):
          local('無法讀取或儲存','无法读取或保存','Storage unavailable','読み書き不可'));
      if(!pack?.groups){
        status.textContent=local(
          '離線資源未確認。首次下載完成後可以再檢查。',
          '离线资源未确认。首次下载完成后可以重新检查。',
          'Offline assets are pending. Check again after the initial download.',
          'オフライン素材は未確認です。初回ダウンロード後に再確認できます。',
        );
      }else if(pack.remaining){
        const mb=number.format(pack.bytes/1e6);
        status.textContent=local(
          `尚欠 ${pack.remaining} 個資源，約 ${mb} MB。`,
          `还缺 ${pack.remaining} 个资源，约 ${mb} MB。`,
          `${pack.remaining} assets missing, about ${mb} MB.`,
          `あと${pack.remaining}件、約${mb} MBです。`,
        );
        if(pack.repairFailed)status.textContent+=' '+local(
          '有資源下載失敗，可以再試。','有资源下载失败，可以重试。',
          'Some downloads failed. You can retry.','一部のダウンロードに失敗しました。再試行できます。',
        );
      }else{
        status.textContent=local('遊戲資源齊全。','游戏资源齐全。','All game assets are cached.','ゲーム素材はすべて保存済みです。');
      }
      repair.hidden=!!pack?.groups&&!pack.remaining||!navigator.serviceWorker;
      repair.disabled=!navigator.onLine;
    }finally{check.disabled=false;}
  }
  const run=repairing=>refresh(repairing).catch(()=>{
    status.textContent=local('暫時無法檢查。','暂时无法检查。','The check is unavailable right now.','現在確認できません。');
  });
  trigger.addEventListener('click',()=>{dialog.showModal();close.focus();void run(false);});
  check.addEventListener('click',()=>void run(false));
  repair.addEventListener('click',()=>void run(true));
  close.addEventListener('click',()=>dialog.close());
  return trigger;
}
