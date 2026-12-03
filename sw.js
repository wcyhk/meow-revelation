const scope=self.registration.scope;
const retiredPrefix='cat-revelation:'+scope+':';
const prefix='meow-pack:'+scope+':';
const metadataName='meow-pack-state:'+scope;
const scoped=path=>new URL(path,scope).href;
const manifestURL=scoped('offline-assets.js');
const bundleIndexURL=scoped('offline-bundles.json');
const manifestKey=scoped('_cached-release');
const buildingKey=scoped('_building-release');
const stagedKey=scoped('_staged-release');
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
const reported=new Map();
const inFlight=new Map();
const repairs=new Map();
let refreshing=null;
let retryRequested=false;
let activationManifest;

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
      const manifest=await readRecord(cache,manifestKey)??await readRecord(cache,stagedKey);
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

async function stagedRelease(){
  const state=await caches.open(metadataName);
  return loadRelease((await readRecord(state,stagedKey))?.version);
}

async function servingRelease(){
  return await currentRelease()??stagedRelease();
}

async function stage(manifest){
  const existing=await loadRelease(manifest.version);
  if(existing){
    const state=await caches.open(metadataName);
    await writeRecord(state,stagedKey,{version:manifest.version});
    return existing;
  }
  const cache=await caches.open(prefix+manifest.version);
  await writeRecord(cache,stagedKey,manifest);
  const state=await caches.open(metadataName);
  await writeRecord(state,stagedKey,{version:manifest.version});
  const release=pack(cache,manifest);
  releases.set(manifest.version,Promise.resolve(release));
  return release;
}

async function publish({version,files},state,bytes=0){
  const total=files.reduce((sum,[,size])=>sum+size,0);
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const client of windows)if(client.url.startsWith(scope)){
    const record=await pinRecord(client.id);
    if(record?.version===version)sendStatus(client,{state,bytes,total,version});
  }
}

function sendStatus(client,detail){
  if(!client)return;
  const identity=JSON.stringify(detail);
  if(reported.get(client.id)===identity)return;
  reported.set(client.id,identity);
  client.postMessage({kind:'offline-pack',...detail});
}

async function downloadFile(key,hash,priority){
  const address=new URL(key);
  address.searchParams.set('pack',hash.slice(0,16));
  for(let attempt=0;attempt<3;attempt++){
    try{
      return await within(7500,async signal=>{
        const response=await fetch(address,{cache:attempt?'reload':'force-cache',integrity:'sha256-'+hash,priority,redirect:'error',signal});
        if(!response.ok)throw new Error('HTTP '+response.status);
        return response;
      });
    }catch(error){
      if(attempt===2)throw error;
      await new Promise(resolve=>setTimeout(resolve,350*(attempt+1)));
    }
  }
}

async function asset(release,key,hash,priority){
  const {cache,version}=release;
  const stored=await cache.match(key);
  if(stored)return stored;
  const id=version+':'+key;
  let task=inFlight.get(id);
  if(!task){
    task=(async()=>{
      const response=await downloadFile(key,hash,priority);
      try{await cache.put(key,response.clone());}catch{ /* A verified response may still serve a live game. */ }
      return response;
    })().finally(()=>inFlight.delete(id));
    inFlight.set(id,task);
  }
  const response=await task;
  return priority==='high'?response.clone():response;
}

const bundleLimit=768*1024;
const bundleTypes=new Map(Object.entries({mjs:'text/javascript',css:'text/css',txt:'text/plain',webp:'image/webp',
  mp4:'video/mp4',mp3:'audio/mpeg',png:'image/png',jpg:'image/jpeg',html:'text/html; charset=utf-8',woff2:'font/woff2'}));

async function selectBundles(release,pending,previous){
  if(typeof DecompressionStream!=='function')return [];
  const missing=new Set(pending.filter(([key,,hash])=>previous?.entries.get(key)?.hash!==hash).map(([key])=>key));
  if(missing.size<24)return [];
  try{
    const address=new URL(bundleIndexURL);
    address.searchParams.set('v',release.version);
    const index=await within(2500,async signal=>{
      const response=await fetch(address,{cache:'force-cache',priority:'low',redirect:'error',signal});
      if(!response.ok)throw new Error('Offline shard index unavailable');
      return response.json();
    });
    if(index.version!==release.version||!Array.isArray(index.bundles))return [];
    const bundleName=new RegExp('^offline-packs/'+release.version+'/[0-9]{3}\\.bin$');
    const assigned=new Set();
    const selected=[];
    for(const bundle of index.bundles){
      if(!bundleName.test(bundle?.file)||!Array.isArray(bundle.paths)||bundle.paths.length<2)continue;
      const paths=new Set(bundle.paths);
      if(paths.size!==bundle.paths.length)continue;
      const contents=[];
      let size=0;
      for(const path of paths){
        if(typeof path!=='string')break;
        const key=scoped(path);
        const entry=release.entries.get(key);
        const type=bundleTypes.get(path.split('.').at(-1));
        if(!entry||!type||key!==scope+path||assigned.has(key))break;
        size+=entry.bytes;
        contents.push({key,type,...entry});
      }
      if(contents.length!==paths.size||size>bundleLimit)continue;
      const downloads=contents.filter(({key})=>missing.has(key));
      const missingBytes=downloads.reduce((total,entry)=>total+entry.bytes,0);
      // Across an interruption, favour the individual files if most of a shard is now cached.
      if(missingBytes<size*.8||downloads.length<2)continue;
      selected.push({file:bundle.file,size,contents,downloads});
      for(const {key} of contents)assigned.add(key);
    }
    return selected;
  }catch{return [];}
}

async function unpackBundle({file,size,contents},cache){
  const bytes=await within(12_000,async signal=>{
    const response=await fetch(scoped(file),{cache:'force-cache',priority:'low',redirect:'error',signal});
    if(!response.ok||!response.body)throw new Error('Offline shard unavailable');
    const reader=response.body.pipeThrough(new DecompressionStream('gzip')).getReader();
    const data=new Uint8Array(size);
    let position=0;
    try{
      while(true){
        const {value,done}=await reader.read();
        if(done)break;
        if(position+value.byteLength>size)throw new Error('Offline shard is larger than its manifest');
        data.set(value,position);
        position+=value.byteLength;
      }
      if(position!==size)throw new Error('Offline shard is incomplete');
      return data;
    }finally{void reader.cancel().catch(()=>{});}
  });
  let cursor=0;
  const members=await Promise.all(contents.map(async entry=>{
    const data=bytes.slice(cursor,cursor+entry.bytes);
    cursor+=entry.bytes;
    const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
    if(btoa(String.fromCharCode(...digest))!==entry.hash)throw new Error('Offline shard integrity mismatch');
    return {...entry,data};
  }));
  // Only exact, individually verified assets reach the regular cache.
  for(const {key,type,data} of members){
    if(!await cache.match(key))await cache.put(key,new Response(data,{headers:{'Content-Type':type,'Content-Length':String(data.byteLength)}}));
  }
}

async function prepareFiles(release,previous,notify=false){
  const {cache,files,version}=release;
  await writeRecord(cache,buildingKey,{at:Date.now()});
  const stored=new Set((await cache.keys()).map(request=>request.url));
  const pending=[];
  let completed=0,finished=0,failure=null;
  for(const [path,bytes,hash] of files){
    const key=scoped(path);
    if(stored.has(key))completed+=bytes;
    else pending.push([key,bytes,hash]);
  }
  if(notify)await publish(release,'downloading',completed);
  const bundles=await selectBundles(release,pending,previous);
  const bundledKeys=new Set(bundles.flatMap(bundle=>bundle.downloads.map(({key})=>key)));
  const direct=pending.filter(([key])=>!bundledKeys.has(key));
  async function progress(bytes,count=1){
    completed+=bytes;
    const last=finished;
    finished+=count;
    if(notify&&Math.floor(last/10)!==Math.floor(finished/10))await publish(release,'downloading',completed);
  }
  async function single([key,bytes,hash]){
    const matching=previous?.entries.get(key)?.hash===hash?await previous.cache.match(key):null;
    if(matching)await cache.put(key,matching);
    else{await asset(release,key,hash,'low');if(!await cache.match(key))throw new Error('Offline storage is unavailable');}
    await progress(bytes);
  }
  async function bundle({downloads,...shard}){
    try{await unpackBundle(shard,cache);}
    catch{
      for(const {key,bytes,hash} of downloads){
        if(failure)return;
        await single([key,bytes,hash]);
      }
      return;
    }
    await progress(downloads.reduce((sum,{bytes})=>sum+bytes,0),downloads.length);
  }
  function pool(items,limit,run){
    let cursor=0;
    return Array.from({length:Math.min(limit,items.length)},async()=>{
      while(!failure&&cursor<items.length){
        try{await run(items[cursor++]);}
        catch(error){failure=error;}
      }
    });
  }
  await Promise.all([...pool(direct,12,single),...pool(bundles,4,bundle)]);
  if(failure){
    if(notify)await publish(release,self.navigator?.onLine===false?'paused':'failed',completed);
    throw failure;
  }
  const complete={version,files,storedAt:Date.now()};
  await writeRecord(cache,manifestKey,complete);
  await cache.delete(buildingKey);
  await cache.delete(stagedKey);
  return release;
}

function refresh(queueRetry=false){
  if(refreshing){
    if(queueRetry)retryRequested=true;
    return refreshing;
  }
  refreshing=(async()=>{
    const previous=await currentRelease();
    do{
      retryRequested=false;
      try{
        const justActivated=activationManifest;
        activationManifest=null;
        const manifest=justActivated&&Date.now()-justActivated.at<5000?justActivated.manifest:await fromOrigin();
        if(manifest.version===previous?.version){
          if(queueRetry)await claim(previous);
          return previous;
        }
        const release=await stage(manifest);
        if(!previous||queueRetry)await claim(release);
        await prepareFiles(release,previous,true);
        const state=await caches.open(metadataName);
        await writeRecord(state,currentKey,{version:release.version});
        await state.delete(stagedKey);
        await publish(release,'ready',release.files.reduce((sum,[,size])=>sum+size,0));
        return release;
      }catch(error){
        if(retryRequested)continue;
        if(previous)return previous;
        throw error;
      }
    }while(true);
  })().finally(()=>{refreshing=null;retryRequested=false;});
  return refreshing;
}

async function entryRelease(update,key){
  const previous=await currentRelease();
  if(!previous)return stagedRelease();
  if(!await previous.cache.match(key))return update;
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
  if(!clientId)return servingRelease();
  if(!pins.has(clientId))pins.set(clientId,(async()=>{
    const saved=await pinRecord(clientId);
    if(saved)return await loadRelease(saved.version)??staleRelease;
    // A best-effort pin can be lost when the worker restarts under storage pressure.
    // Ask the running document rather than assuming it was loaded from today's pack.
    const version=await documentVersion(await self.clients.get(clientId));
    const release=await loadRelease(version);
    if(!release)return await servingRelease()?staleRelease:null;
    await pin(clientId,release);
    return release;
  })());
  return pins.get(clientId);
}

async function prune(){
  const state=await caches.open(metadataName);
  const open=new Set((await self.clients.matchAll({type:'window',includeUncontrolled:true})).map(client=>client.id));
  const keep=new Set([(await readRecord(state,currentKey))?.version]);
  keep.add((await readRecord(state,stagedKey))?.version);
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
    reported.delete(id);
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

async function claim(release){
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  await Promise.all(windows.filter(client=>client.url.startsWith(scope)).map(async client=>{
    if(await pinRecord(client.id))return;
    const identified=await documentVersion(client);
    if(!identified){await pin(client.id,release);return;}
    const previous=await loadRelease(identified);
    if(previous)await pin(client.id,previous);
  }));
  await self.clients.claim();
}

async function report(source,failure=false){
  const release=await pinnedRelease(source?.id);
  const offline=self.navigator?.onLine===false;
  if(!release||release===staleRelease){
    sendStatus(source,{state:offline?'paused':failure?'failed':'missing'});
    return;
  }
  const {remaining,bytes}=await auditPack(release);
  const total=release.files.reduce((sum,[,size])=>sum+size,0);
  const state=remaining?(offline?'paused':failure?'failed':refreshing?'downloading':'missing'):'ready';
  sendStatus(source,{state,bytes:total-bytes,total,version:release.version});
}

async function resume(source){
  try{
    const completed=await refresh(true);
    const release=await pinnedRelease(source?.id);
    if(release&&release!==staleRelease){
      if(release.version===(await stagedRelease())?.version){await report(source,true);return;}
      if(release.version===completed.version&&(await auditPack(release)).remaining)await repair(release);
    }
    await report(source);
  }
  catch{await report(source,true);}
  finally{await prune();}
}

async function repair(release){
  if((await stagedRelease())?.version===release.version)return refresh(true);
  if(!repairs.has(release.version)){
    repairs.set(release.version,prepareFiles(release,null,true).finally(()=>repairs.delete(release.version)));
  }
  return repairs.get(release.version);
}

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  let release;
  try{
    const manifest=await fromOrigin();
    const previous=await currentRelease();
    release=manifest.version===previous?.version?previous:await stage(manifest);
    activationManifest={manifest,at:Date.now()};
  }catch{
    // Without verifying the origin, an already open uncontrolled document may be a different generation.
    // Its next navigation or online notification can resume building a matching release.
    return;
  }
  // The older worker is gone at activation. All playthrough data lives outside Cache Storage.
  const retired=(await caches.keys()).filter(name=>name.startsWith(retiredPrefix));
  await Promise.all(retired.map(name=>caches.delete(name)));
  await claim(release);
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
        try{await repair(release);}
        catch{repairFailed=true;}
      }
      reply.postMessage({...await auditPack(release),repairFailed});
    })().catch(()=>reply.postMessage({unavailable:true})));
    return;
  }
  if(data==='offline-resume'){
    if(!refreshing&&source?.id)reported.delete(source.id);
    event.waitUntil(resume(source).catch(()=>{}));
    return;
  }
  if(data==='offline-repair'||data==='offline-status'){
    event.waitUntil((async()=>{
      if(data==='offline-repair'){
        const release=await pinnedRelease(source?.id);
        if(release&&release!==staleRelease)await repair(release).catch(()=>{});
      }
      await report(source);
      if(data==='offline-status'&&!refreshing&&!await currentRelease()&&self.navigator?.onLine!==false)await resume(source);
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
  if(key===manifestURL||key.startsWith(pinPrefix)||key===manifestKey||key===buildingKey||key===currentKey||key===stagedKey)return;
  const update=entering?refresh():null;
  const selection=update?entryRelease(update,key):request.mode==='navigate'?servingRelease():pinnedRelease(event.clientId);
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
    const response=await asset(release,key,entry.hash,'high');
    if(request.mode==='navigate')await pin(event.resultingClientId,release);
    return response;
  })();
  if(update)event.waitUntil(Promise.allSettled([respond,update]).then(()=>prune()).catch(()=>{}));
  event.respondWith(respond);
});
