const scope=self.registration.scope;
const retiredPrefix='cat-revelation:'+scope+':';
const prefix='meow-pack:'+scope+':';
const metadataName='meow-pack-state:'+scope;
const scoped=path=>new URL(path,scope).href;
const manifestURL=scoped('offline-assets.js');
const manifestKey=scoped('_cached-release');
const buildingKey=scoped('_building-release');
const currentKey=scoped('_current-release');
const pinPrefix=scoped('_release-pin/');
const gameEntries=new Set([scoped('index.html'),scoped('eclipse/index.html')]);
const pinGrace=60_000;
const releases=new Map();
const pins=new Map();
let refreshing=null;

async function within(ms,operation){
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),ms);
  try{return await operation(abort.signal);}
  finally{clearTimeout(timer);}
}

async function fromOrigin(){
  return within(3500,async signal=>{
    const address=new URL(manifestURL);
    address.searchParams.set('check',Date.now());
    const response=await fetch(address,{cache:'no-store',signal,redirect:'error'});
    if(!response.ok)throw new Error('Offline manifest HTTP '+response.status);
    // The generator serves a classic script. Read its data without executing it.
    const parts=(await response.text()).match(/^const offlineRelease=\{version:"([a-f0-9]{20})",files:(\[[^\r\n]*\])\};$/m);
    if(!parts)throw new Error('Invalid offline manifest');
    const [,version,entries]=parts;
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(entries));
    const actual=Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,'0')).join('');
    if(!actual.startsWith(version))throw new Error('Offline release digest does not match');
    const files=JSON.parse(entries);
    const names=new Set();
    for(const [path,bytes,hash] of files){
      if(!/^(?:[A-Za-z0-9][\w.-]*\/)*[A-Za-z0-9][\w.-]*$/.test(path)||names.has(path)||
        !Number.isSafeInteger(bytes)||bytes<=0||!/^[A-Za-z0-9+/]{43}=$/.test(hash))throw new Error('Invalid offline resource');
      names.add(path);
    }
    if(!names.has('index.html'))throw new Error('Offline game entry missing');
    return {version,files};
  });
}

function readRecord(cache,key){
  return cache.match(key).then(response=>response?.json());
}

function writeRecord(cache,key,data){
  return cache.put(key,new Response(JSON.stringify(data),{headers:{'content-type':'application/json'}}));
}

function pack(cache,manifest){
  return {...manifest,cache,entries:new Map(manifest.files.map(([path,bytes,hash])=>[scoped(path),{bytes,hash}]))};
}

function loadRelease(version){
  if(!version)return null;
  if(!releases.has(version))releases.set(version,(async()=>{
    const cache=await caches.open(prefix+version);
    const manifest=await readRecord(cache,manifestKey);
    if(manifest?.version===version)return pack(cache,manifest);
    releases.delete(version);
    return null;
  })());
  return releases.get(version);
}

async function currentRelease(){
  const state=await caches.open(metadataName);
  return loadRelease((await readRecord(state,currentKey))?.version);
}

async function publish({files},state,bytes=0){
  const total=files.reduce((sum,[,size])=>sum+size,0);
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows)if(client.url.startsWith(scope))client.postMessage({kind:'offline-pack',state,bytes,total});
}

async function downloadFile(key,hash){
  const address=new URL(key);
  address.searchParams.set('pack',hash.slice(0,16));
  for(let attempt=0;attempt<3;attempt++){
    try{
      return await within(7500,async signal=>{
        const response=await fetch(address,{cache:attempt?'reload':'force-cache',integrity:'sha256-'+hash,redirect:'error',signal});
        if(!response.ok)throw new Error('HTTP '+response.status);
        return response;
      });
    }catch(error){
      if(attempt===2)throw error;
      await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    }
  }
}

async function prepareFiles(manifest,previous,notify=false){
  const cache=await caches.open(prefix+manifest.version);
  await writeRecord(cache,buildingKey,{at:Date.now()});
  const stored=new Set((await cache.keys()).map(request=>request.url));
  const pending=[];
  let completed=0,finished=0,failure=null;
  for(const [path,bytes,hash] of manifest.files){
    const key=scoped(path);
    if(stored.has(key))completed+=bytes;
    else pending.push([key,bytes,hash]);
  }
  if(notify)await publish(manifest,'downloading',completed);
  let cursor=0;
  async function worker(){
    while(!failure&&cursor<pending.length){
      const [key,bytes,hash]=pending[cursor++];
      try{
        const matching=previous?.entries.get(key)?.hash===hash?await previous.cache.match(key):null;
        await cache.put(key,matching??await downloadFile(key,hash));
        completed+=bytes;
        if(notify&&++finished%10===0)await publish(manifest,'downloading',completed);
      }catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:6},worker));
  if(failure){
    if(notify)await publish(manifest,'failed',completed);
    throw failure;
  }
  const complete={version:manifest.version,files:manifest.files,storedAt:Date.now()};
  await writeRecord(cache,manifestKey,complete);
  await cache.delete(buildingKey);
  const release=pack(cache,complete);
  releases.set(manifest.version,Promise.resolve(release));
  return release;
}

function refresh(){
  refreshing??=(async()=>{
    const previous=await currentRelease();
    try{
      const manifest=await fromOrigin();
      if(manifest.version===previous?.version)return previous;
      const release=await loadRelease(manifest.version)??await prepareFiles(manifest,previous,!previous);
      const state=await caches.open(metadataName);
      await writeRecord(state,currentKey,{version:release.version});
      return release;
    }catch(error){
      if(previous)return previous;
      throw error;
    }
  })().finally(()=>{refreshing=null;});
  return refreshing;
}

async function pin(clientId,release){
  if(!clientId)return;
  const state=await caches.open(metadataName);
  await writeRecord(state,pinPrefix+clientId,{version:release.version,at:Date.now()});
  pins.set(clientId,Promise.resolve(release));
}

function pinnedRelease(clientId){
  if(!clientId)return currentRelease();
  if(!pins.has(clientId))pins.set(clientId,(async()=>{
    const state=await caches.open(metadataName);
    const saved=await readRecord(state,pinPrefix+clientId);
    const release=await loadRelease(saved?.version)??await currentRelease();
    if(!saved&&release)await pin(clientId,release);
    return release;
  })());
  return pins.get(clientId);
}

async function prune(){
  const state=await caches.open(metadataName);
  const open=new Set((await self.clients.matchAll({type:'window',includeUncontrolled:true})).map(client=>client.id));
  const keep=new Set([(await readRecord(state,currentKey))?.version]);
  const pinsInStorage=(await state.keys()).filter(key=>key.url.startsWith(pinPrefix));
  await Promise.all(pinsInStorage.map(async key=>{
    const id=key.url.slice(pinPrefix.length),saved=await readRecord(state,key);
    if(!saved)return;
    if(open.has(id)||Date.now()-saved.at<pinGrace){keep.add(saved.version);return;}
    pins.delete(id);
    await state.delete(key);
  }));
  for(const name of await caches.keys()){
    if(!name.startsWith(prefix))continue;
    const version=name.slice(prefix.length);
    if(keep.has(version))continue;
    const cache=await caches.open(name);
    const [complete,building]=await Promise.all([readRecord(cache,manifestKey),readRecord(cache,buildingKey)]);
    if(Date.now()-Math.max(complete?.storedAt??0,building?.at??0)<pinGrace)continue;
    releases.delete(version);
    await caches.delete(name);
  }
}

function packGroup(path){
  if(/\/audio\/|\.(?:mp3|ogg|m4a)$/i.test(path))return 'audio';
  if(/(?:boss|monster|warden|model|rig|creature|bestiary|actor|enemy)/i.test(path))return 'bosses';
  if(/(?:landscape|scenery|ext-stage|routes|expedition|map|room|ground|environment|\/art\/)/i.test(path))return 'world';
  return 'core';
}

async function auditPack(release){
  const stored=new Set((await release.cache.keys()).map(request=>request.url));
  const groups={core:{total:0,missing:0},world:{total:0,missing:0},bosses:{total:0,missing:0},audio:{total:0,missing:0}};
  let remaining=0,bytes=0;
  for(const [path,size] of release.files){
    const group=groups[packGroup(path)];
    group.total++;
    if(stored.has(scoped(path)))continue;
    group.missing++;
    remaining++;
    bytes+=size;
  }
  return {groups,remaining,bytes,version:release.version};
}

self.addEventListener('install',event=>event.waitUntil(refresh()));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const release=await currentRelease();
  if(!release)return;
  // The older worker is gone at activation. All playthrough data lives outside Cache Storage.
  const retired=(await caches.keys()).filter(name=>name.startsWith(retiredPrefix));
  await Promise.all(retired.map(name=>caches.delete(name)));
  await self.clients.claim();
  await publish(release,'ready',release.files.reduce((sum,[,size])=>sum+size,0));
})()));

self.addEventListener('message',event=>{
  const {data,source}=event;
  if(data?.type==='offline-audit'&&event.ports[0]){
    const reply=event.ports[0];
    event.waitUntil((async()=>{
      let release=await pinnedRelease(source?.id);
      let repairFailed=false;
      if(data.repair){
        try{release=await prepareFiles(release,null,true);}
        catch{repairFailed=true;}
      }
      reply.postMessage({...await auditPack(release),repairFailed});
    })().catch(()=>reply.postMessage({unavailable:true})));
    return;
  }
  if(data==='offline-repair'||data==='offline-status'){
    event.waitUntil((async()=>{
      let release=await pinnedRelease(source?.id);
      if(!release)return;
      if(data==='offline-repair')release=await prepareFiles(release,null,true);
      const {remaining}=await auditPack(release);
      const total=release.files.reduce((sum,[,size])=>sum+size,0);
      source?.postMessage({kind:'offline-pack',state:remaining?'missing':'ready',bytes:remaining?0:total,total});
    })().catch(()=>{}));
  }
});

self.addEventListener('fetch',event=>{
  const {request}=event;
  if(request.method!=='GET'||!request.url.startsWith(scope))return;
  const url=new URL(request.url);
  url.search='';
  url.hash='';
  if(url.pathname.endsWith('/'))url.pathname+='index.html';
  const key=url.href;
  const entering=request.mode==='navigate'&&gameEntries.has(key);
  if(key===manifestURL||key.startsWith(pinPrefix)||key===manifestKey||key===buildingKey||key===currentKey)return;
  const selection=entering?refresh():request.mode==='navigate'?currentRelease():pinnedRelease(event.clientId);
  const respond=(async()=>{
    let release;
    try{release=await selection;}catch{return fetch(request);}
    const entry=release?.entries.get(key);
    if(!entry)return fetch(request);
    let response=await release.cache.match(key);
    if(!response){
      // A partial browser cache can only be repaired with bytes from the same release.
      response=await downloadFile(key,entry.hash);
      await release.cache.put(key,response.clone());
    }
    if(request.mode==='navigate')await pin(event.resultingClientId,release);
    return response;
  })();
  if(entering)event.waitUntil(respond.then(()=>prune()).catch(()=>{}));
  event.respondWith(respond);
});
