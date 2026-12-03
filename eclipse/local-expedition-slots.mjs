import {JourneyCheckpoints} from './journey-checkpoints.mjs?v=forest-foundry-1';
import {Progression} from './progression.mjs?v=story-repair-1';
import {local} from './journey-copy.mjs';
const selection='meow.selected-local-journey.v1';
const slots=['main','two','three'];
export const localSlotKey=(key,slot)=>slot==='main'?key:key+'.slot-'+slot;

export function selectedSlot(storage){
  try{
    const value=storage.getItem(selection);
    if(slots.includes(value))return value;
  }catch{}
  return 'main';
}

const storesByStorage=new WeakMap();
export function slotStores(storage,id){
  const slot=slots.includes(id)?id:'main';
  let profiles=storesByStorage.get(storage);
  if(!profiles){
    profiles=new Map();
    storesByStorage.set(storage,profiles);
  }
  let stores=profiles.get(slot);
  if(stores){
    stores.progress.refresh();
    stores.checkpoints.refresh();
    stores.weekly.refresh();
  }else{
    stores={
      id:slot,
      progress:new Progression(storage,localSlotKey('meow-revelation.eclipse.profile.v1',slot)),
      checkpoints:new JourneyCheckpoints(storage,localSlotKey('meow.journey-checkpoints.v1',slot)),
      weekly:new JourneyCheckpoints(storage,localSlotKey('meow.journey-weekly.v1',slot)),
    };
    profiles.set(slot,stores);
  }
  return stores;
}

export function slotOptions(storage,current,change){
  const box=document.createElement('section');
  box.className='expedition-feature-panel';
  const label=document.createElement('label');
  label.textContent=local('本機旅程存檔槽','本机旅程存档槽','Local expedition slots','端末の冒険スロット');
  const choice=document.createElement('select');
  const copies=[
    local('主要存檔 · 支援帳號同步','主要存档 · 支持账号同步','Main slot · Account sync available','メイン・アカウント同期対応'),
    local('存檔二 · 只存本機','存档二 · 只存本机','Slot 2 · This device only','スロット2・端末内のみ'),
    local('存檔三 · 只存本機','存档三 · 只存本机','Slot 3 · This device only','スロット3・端末内のみ'),
  ];
  for(const [index,id] of slots.entries()){
    const option=document.createElement('option');
    option.textContent=copies[index];option.value=id;choice.append(option);
  }
  choice.value=current;
  label.append(choice);box.append(label);
  const apply=document.createElement('button');
  apply.className='secondary';apply.type='button';
  apply.textContent=local('切換存檔槽','切换存档槽','Switch slot','スロットを切り替える');
  apply.disabled=true;
  choice.addEventListener('change',()=>{apply.disabled=choice.value===current;});
  apply.addEventListener('click',()=>{
    try{storage.setItem(selection,choice.value);}catch{}
    change(choice.value);
  });
  const note=document.createElement('small');
  note.textContent=local('各槽有獨立旅程、訓練同金幣。','各槽有独立旅程、训练和金币.','Each slot has its own journey, training, and coins.','冒険の進行・訓練・コインはスロットごとに保存されます。');
  box.append(apply,note);
  return box;
}
