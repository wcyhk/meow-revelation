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
const gameAssets=scoped('eclipse/');
const gameEntries=new Set([scoped('index.html'),scoped('eclipse/index.html')]);
const entryBudget=1500;
const pinGrace=60_000;
const dormantGrace=60*60_000;
const dormantRecordGrace=24*dormantGrace;
const staleRelease=Symbol('stale release');
const validVersion=version=>typeof version==='string'&&/^[a-f0-9]{20}$/.test(version);
const releases=new Map();
const pins=new Map();
const pinRecords=new Map();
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
    const name=prefix+version;
    if(await caches.has(name)){
      const cache=await caches.open(name);
      const manifest=await readRecord(cache,manifestKey);
      if(manifest?.version===version)return pack(cache,manifest);
    }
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

async function entryRelease(update,key){
  const previous=await currentRelease();
  if(!previous||!await previous.cache.match(key))return update;
  let timer;
  try{
    const deadline=new Promise(resolve=>{timer=setTimeout(()=>resolve(previous),entryBudget);});
    return await Promise.race([update,deadline]);
  }finally{clearTimeout(timer);}
}

async function pinRecord(clientId){
  if(pinRecords.has(clientId))return pinRecords.get(clientId);
  const state=await caches.open(metadataName);
  const saved=await readRecord(state,pinPrefix+clientId);
  if(saved&&!pinRecords.has(clientId))pinRecords.set(clientId,saved);
  return pinRecords.get(clientId);
}

async function savePin(clientId,record){
  pinRecords.set(clientId,record);
  try{
    const state=await caches.open(metadataName);
    await writeRecord(state,pinPrefix+clientId,record);
  }catch{ /* A full disk must not prevent opening a readable release. */ }
}

async function pin(clientId,release){
  if(!clientId)return;
  pins.set(clientId,Promise.resolve(release));
  await savePin(clientId,{version:release.version});
}

async function documentVersion(client){
  if(!client||client.type!=='window')return null;
  const channel=new MessageChannel();
  let timer;
  try{
    return await new Promise(resolve=>{
      channel.port1.onmessage=({data})=>resolve(validVersion(data)?data:null);
      timer=setTimeout(()=>resolve(null),500);
      client.postMessage({kind:'offline-pack',state:'identify'},[channel.port2]);
    });
  }catch{return null;}
  finally{
    clearTimeout(timer);
    channel.port1.close();
  }
}

function pinnedRelease(clientId){
  if(!clientId)return currentRelease();
  if(!pins.has(clientId))pins.set(clientId,(async()=>{
    const saved=await pinRecord(clientId);
    if(saved)return await loadRelease(saved.version)??staleRelease;
    // A best-effort pin can be lost when the worker restarts under storage pressure.
    // Ask the running document rather than assuming it was loaded from today's pack.
    const version=await documentVersion(await self.clients.get(clientId));
    const release=await loadRelease(version);
    if(!release)return staleRelease;
    await pin(clientId,release);
    return release;
  })());
  return pins.get(clientId);
}

async function prune(){
  const state=await caches.open(metadataName);
  const open=new Set((await self.clients.matchAll({type:'window',includeUncontrolled:true})).map(client=>client.id));
  const keep=new Set([(await readRecord(state,currentKey))?.version]);
  const known=new Set(pinRecords.keys());
  for(const key of await state.keys())if(key.url.startsWith(pinPrefix))known.add(key.url.slice(pinPrefix.length));
  const now=Date.now();
  await Promise.all([...known].map(async id=>{
    const saved=await pinRecord(id);
    if(!saved)return;
    if(open.has(id)){
      keep.add(saved.version);
      if(saved.absentSince)await savePin(id,{version:saved.version,dormantUntil:saved.dormantUntil});
      return;
    }
    // Client enumeration excludes documents suspended in the back-forward cache.
    // Measure absence from the first time we observe it, not their last navigation.
    if(!saved.absentSince){
      keep.add(saved.version);
      await savePin(id,{...saved,absentSince:now});
      return;
    }
    if(now-saved.absentSince<pinGrace||now<(saved.dormantUntil??0)){
      keep.add(saved.version);
      return;
    }
    pins.delete(id);
    if(now-saved.absentSince<dormantRecordGrace)return;
    pinRecords.delete(id);
    await state.delete(pinPrefix+id);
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

async function pageLifecycle(client,data){
  const id=client?.id;
  if(!id)return;
  const saved=await pinRecord(id);
  const version=validVersion(data.version)?data.version:saved?.version;
  if(!validVersion(version))return;
  if(data.state==='dormant'){
    await savePin(id,{...saved,version,dormantUntil:Date.now()+dormantGrace});
    return;
  }
  if(await caches.has(prefix+version)){
    const release=await loadRelease(version);
    if(release){
      await pin(id,release);
      return;
    }
  }
  await savePin(id,{version});
  pins.set(id,Promise.resolve(staleRelease));
  client.postMessage({kind:'offline-pack',state:'stale'});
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
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  await Promise.all(windows.filter(client=>client.url.startsWith(scope)).map(async client=>{
    if(!await pinRecord(client.id))await pin(client.id,release);
  }));
  await self.clients.claim();
  await publish(release,'ready',release.files.reduce((sum,[,size])=>sum+size,0));
})()));

self.addEventListener('message',event=>{
  const {data,source}=event;
  if(data?.type==='offline-page'&&(data.state==='dormant'||data.state==='restored')){
    event.waitUntil(pageLifecycle(source,data).catch(()=>{}));
    return;
  }
  if(data?.type==='offline-audit'&&event.ports[0]){
    const reply=event.ports[0];
    event.waitUntil((async()=>{
      let release=await pinnedRelease(source?.id);
      if(!release||release===staleRelease){reply.postMessage({unavailable:true});return;}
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
      if(!release||release===staleRelease)return;
      if(data==='offline-repair')release=await prepareFiles(release,null,true);
      const {remaining}=await auditPack(release);
      const total=release.files.reduce((sum,[,size])=>sum+size,0);
      source?.postMessage({kind:'offline-pack',state:remaining?'missing':'ready',bytes:remaining?0:total,total,version:release.version});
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
  const update=entering?refresh():null;
  const selection=update?entryRelease(update,key):request.mode==='navigate'?currentRelease():pinnedRelease(event.clientId);
  const respond=(async()=>{
    let release;
    try{release=await selection;}catch{return request.mode==='navigate'?fetch(request):Response.error();}
    if(release===staleRelease){
      if(!key.startsWith(gameAssets)&&!(await currentRelease())?.entries.has(key))return fetch(request);
      (await self.clients.get(event.clientId))?.postMessage({kind:'offline-pack',state:'stale'});
      return Response.error();
    }
    const entry=release?.entries.get(key);
    if(!entry)return fetch(request);
    let response=await release.cache.match(key);
    if(!response){
      // A partial browser cache can only be repaired with bytes from the same release.
      response=await downloadFile(key,entry.hash);
      try{await release.cache.put(key,response.clone());}catch{ /* The verified response is still playable. */ }
    }
    if(request.mode==='navigate')await pin(event.resultingClientId,release);
    return response;
  })();
  if(update)event.waitUntil(Promise.allSettled([respond,update]).then(()=>prune()).catch(()=>{}));
  event.respondWith(respond);
});
