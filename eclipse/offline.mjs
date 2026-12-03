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
    progress.hidden=state!=='downloading';
    if(value===null)progress.removeAttribute('value');
    else progress.value=value;
  }
}

if('serviceWorker' in navigator) {
  const workers=navigator.serviceWorker;
  let receiving=false;
  let registration;
  let pinnedVersion;
  const hasUpdate=()=>!!(workers.controller&&registration?.waiting);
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
    if(currentTarget.state==='redundant'&&!registration.active)show('離線資源未下載完成',true,'failed');
  }
  function watchInstalling(){
    registration.installing?.addEventListener('statechange',onCandidateState);
  }
  function watchRegistration(next){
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
    if(state==='ready'){
      receiving=false;
      show('已可離線遊玩',false,'ready',100);
    }else if(state==='downloading'){
      receiving=true;
      const percent=total>0?Math.min(99,Math.floor(bytes/total*100)):null;
      show('下載離線資源 '+(percent??0)+'%',false,'downloading',percent);
    }else if(state==='failed'||state==='missing'&&!receiving){
      receiving=false;
      show('離線資源未下載完成',true,'failed');
    }
  });
  const report=()=>workers.controller?.postMessage('offline-status');
  workers.addEventListener('controllerchange',report);
  addEventListener('pagehide',event=>{
    if(event.persisted)workers.controller?.postMessage({type:'offline-page',state:'dormant',version:pinnedVersion});
  });
  addEventListener('pageshow',event=>{
    if(event.persisted)workers.controller?.postMessage({type:'offline-page',state:'restored',version:pinnedVersion});
  });

  async function register() {
    show('準備離線資源⋯⋯',false,'downloading');
    try{
      const current=await workers.getRegistration(workerURL);
      if(current)watchRegistration(current);
      if(current?.active){
        current.active.postMessage('offline-status');
        if(retry.dataset.retry==='yes')current.active.postMessage('offline-repair');
      }
      if(!current?.active||navigator.onLine){
        const next=await workers.register(workerURL,{updateViaCache:'none'});
        watchRegistration(next);
        if(next.active){
          next.active.postMessage('offline-status');
          if(!next.installing&&!next.waiting)void next.update().catch(()=>{});
        }
      }
    }catch{
      if(!workers.controller&&!receiving)show('離線資源未下載完成',true,'failed');
    }
  }

  retry.addEventListener('click',()=>{
    retry.dataset.retry='yes';
    register();
  });
  status.parentElement.append(offlinePreflight(workerURL,register));
  register();
}else{
  show('此瀏覽器未支援離線下載');
  status.parentElement.append(offlinePreflight(workerURL,async()=>{}));
}
