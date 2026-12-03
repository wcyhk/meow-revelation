import {t as textForLocale} from './locale.mjs';
import {local} from './journey-copy.mjs';
import {offlinePreflight} from './offline-preflight.mjs';
const status=document.getElementById('offline-status');
const retry=document.getElementById('offline-retry');
const progress=document.getElementById('offline-progress');
const workerURL=new URL('../sw.js',import.meta.url);

function show(label,canRetry=false,state='idle',value=null) {
  status.textContent=textForLocale(label);
  retry.hidden=!canRetry;
  status.parentElement.dataset.state=state;
  status.setAttribute('aria-busy',String(state==='downloading'));
  if(progress){
    progress.hidden=state!=='downloading'&&(state!=='paused'||value===null);
    if(value===null)progress.removeAttribute('value');
    else progress.value=value;
  }
}

if('serviceWorker' in navigator) {
  const workers=navigator.serviceWorker;
  let receiving=false;
  let resuming=false;
  let complete=false;
  let downloadPercent=null;
  let registration;
  let registering;
  let pinnedVersion;
  let retryTimer;
  let retryAttempts=0;
  const hasUpdate=()=>!!(workers.controller&&registration?.waiting);
  function clearRetry(){
    clearTimeout(retryTimer);
    retryTimer=undefined;
  }
  function showPaused(){
    if(complete||hasUpdate())return;
    receiving=false;
    const label=local('下載暫停，連網後續傳','下载暂停，联网后续传',
      'Paused · resumes when online','一時停止中・接続後に再開');
    show(label,false,'paused',downloadPercent);
  }
  function showUpdate(){
    if(hasUpdate())show(local(
      '新版已就緒。關閉所有遊戲分頁後再開啟。',
      '新版已就绪。关闭所有游戏标签页后重新打开。',
      'Update ready. Close all game tabs, then reopen.',
      '更新の準備ができました。ゲームのタブをすべて閉じてから開き直してください。',
    ),false,'update');
  }
  function onCandidateState({currentTarget}){
    if(currentTarget.state==='installed')showUpdate();
    if(currentTarget.state==='activated'&&!workers.controller)connect(currentTarget);
    if(currentTarget.state==='redundant'&&!registration.active)show('離線資源未下載完成',true,'failed');
  }
  function watchInstalling(){
    registration.installing?.addEventListener('statechange',onCandidateState);
  }
  function watchRegistration(next){
    if(registration===next)return;
    registration=next;
    next.addEventListener('updatefound',watchInstalling);
    watchInstalling();
    showUpdate();
  }
  workers.addEventListener('message',({data,ports})=>{
    if(data?.kind!=='offline-pack')return;
    if(data.state==='identify'){
      ports[0]?.postMessage(pinnedVersion??null);
      return;
    }
    if(data.state==='stale'){
      location.reload();
      return;
    }
    if(data.version)pinnedVersion=data.version;
    if(hasUpdate())return;
    const {state,bytes,total}=data;
    if(total>0)downloadPercent=Math.min(99,Math.floor(bytes/total*100));
    if(state==='ready'){
      complete=true;
      receiving=false;
      resuming=false;
      clearRetry();
      show('已可離線遊玩',false,'ready',100);
    }else if(state==='downloading'){
      complete=false;
      if(!navigator.onLine){showPaused();return;}
      receiving=true;
      const label=downloadPercent===null?'準備離線資源⋯⋯':'下載離線資源 '+downloadPercent+'%';
      show(label,false,'downloading',downloadPercent);
    }else if(state==='missing'&&!receiving){
      complete=false;
      if(!navigator.onLine)showPaused();
      else{
        show('準備離線資源⋯⋯',false,'downloading',downloadPercent);
        requestDownload();
      }
    }else if(state==='failed'||state==='paused'){
      complete=false;
      receiving=false;
      resuming=false;
      if(!navigator.onLine||state==='paused')showPaused();
      else show('離線資源未下載完成',true,'failed');
      retryDownload();
    }
  });
  function requestDownload(worker=workers.controller??registration?.active){
    if(!navigator.onLine||resuming)return;
    if(!worker){void register();return;}
    resuming=true;
    worker.postMessage('offline-resume');
  }
  function retryDownload(){
    if(retryTimer!==undefined||!navigator.onLine||document.hidden||retryAttempts>=2)return;
    retryTimer=setTimeout(()=>{
      retryTimer=undefined;
      if(!complete&&!receiving)requestDownload();
    },retryAttempts++===0?2500:10000);
  }
  function connect(worker){
    worker?.postMessage('offline-status');
  }
  workers.addEventListener('controllerchange',()=>{
    complete=false;
    resuming=false;
    connect(workers.controller);
  });
  addEventListener('offline',showPaused);
  addEventListener('online',()=>{
    retryAttempts=0;
    resuming=false;
    clearRetry();
    if(!complete)requestDownload();
  });
  addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!complete&&!receiving)requestDownload();
  });
  addEventListener('pagehide',event=>{
    if(event.persisted)workers.controller?.postMessage({type:'offline-page',state:'dormant',version:pinnedVersion});
  });
  addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    workers.controller?.postMessage({type:'offline-page',state:'restored',version:pinnedVersion});
    if(!complete&&!receiving)requestDownload();
  });

  async function registerWorker() {
    try{
      const current=await workers.getRegistration(workerURL);
      if(current)watchRegistration(current);
      if(current?.active)connect(current.active);
      if(!current?.active||navigator.onLine){
        const next=await workers.register(workerURL,{updateViaCache:'none'});
        watchRegistration(next);
        if(next.active){
          if(next.active!==current?.active)connect(next.active);
          if(!next.installing&&!next.waiting)void next.update().catch(()=>{});
        }
      }
    }catch{
      if(!workers.controller&&!receiving){
        if(navigator.onLine)show('離線資源未下載完成',true,'failed');
        else showPaused();
      }
    }
  }
  function register(){
    registering??=registerWorker().finally(()=>{registering=null;});
    return registering;
  }

  retry.addEventListener('click',()=>{
    retryAttempts=0;
    clearRetry();
    const worker=workers.controller??registration?.active;
    if(worker)worker.postMessage('offline-repair');
    else void register();
  });
  status.parentElement.append(offlinePreflight(workerURL,register));
  if(navigator.onLine)show('準備離線資源⋯⋯',false,'downloading');
  else showPaused();
  register();
}else{
  show('此瀏覽器未支援離線下載');
  status.parentElement.append(offlinePreflight(workerURL,async()=>{}));
}
