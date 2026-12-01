const video=document.getElementById('poster-fire');
const cover=document.getElementById('cover');
const modal=document.getElementById('modal');
const game=document.getElementById('game');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
const firePlate=new URL('./art/title-fire.mp4',import.meta.url);

let loading=false;
let syncPending=false;
let suspended=false;

function visible(){
  return !suspended&&!document.hidden&&!cover.hidden&&modal.hidden
    &&!reduceMotion.matches&&!game.classList.contains('subdued-effects');
}

async function sync(){
  if(!visible()){
    video.pause();
    video.removeAttribute('data-playing');
    return;
  }
  if(loading){syncPending=true;return;}
  if(!video.paused)return;
  loading=true;
  try{
    if(!video.src){
      // An ordinary fetch also works with the completed offline cache on browsers
      // that require byte ranges when a video reads directly from the server.
      const response=await fetch(firePlate,{priority:'low'});
      if(!response.ok)throw new Error('Title fire is unavailable');
      video.src=URL.createObjectURL(await response.blob());
    }
    if(visible())await video.play();
    if(visible()&&!video.paused)video.dataset.playing='';
  }catch{
    // Keep the original static poster if loading or muted autoplay is blocked.
  }finally{
    loading=false;
    if(syncPending){
      syncPending=false;
      if(visible()&&video.paused)sync();
    }
  }
}

const observe=new MutationObserver(sync);
for(const panel of [cover,modal])observe.observe(panel,{attributes:true,attributeFilter:['hidden']});
observe.observe(game,{attributes:true,attributeFilter:['class']});
reduceMotion.addEventListener('change',sync);
document.addEventListener('visibilitychange',sync);
window.addEventListener('pagehide',()=>{suspended=true;sync();});
window.addEventListener('pageshow',()=>{suspended=false;sync();});
sync();
