import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ORIGIN='https://00gamedevs.com';
const CATALOG_URL=`${ORIGIN}/ai/catalog.v2.json`;
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const localCataloguePath=path.join(root,'eclipse/vendor/00gamedevs/catalogue.mjs');
const args=new Set(process.argv.slice(2));
const force=args.has('--force');
const checkOnly=args.has('--check');

function readLocalCatalogue(){
  try{
    const text=readFileSync(localCataloguePath,'utf8');
    const version=text.match(/catalogue ([a-f0-9]+)/)?.[1]??'';
    const json=text.match(/export const effects=(\[[\s\S]*?\]);/)?.[1];
    const effects=json?JSON.parse(json):[];
    return {version,effects:new Map(effects.map(entry=>[entry.id,entry.sha256]))};
  }catch{
    return {version:'',effects:new Map()};
  }
}

async function fetchWithRetry(url,asText=false,attempts=3){
  let lastError;
  for(let attempt=1;attempt<=attempts;attempt++){
    try{
      const response=await fetch(url,{headers:{'User-Agent':'meow-revelation-sync/1.0'}});
      if(!response.ok)throw new Error(`HTTP ${response.status} for ${url}`);
      return asText?await response.text():Buffer.from(await response.arrayBuffer());
    }catch(error){
      lastError=error;
      if(attempt<attempts)await new Promise(resolve=>setTimeout(resolve,400*attempt));
    }
  }
  throw lastError;
}

const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

const local=readLocalCatalogue();
const catalogText=await fetchWithRetry(CATALOG_URL,true);
const catalog=JSON.parse(catalogText);
if(catalog.schemaVersion!==2)throw new Error(`Unsupported catalog schemaVersion ${catalog.schemaVersion}`);

const remoteEffects=catalog.assets.filter(asset=>asset.kind==='effect');
const added=remoteEffects.filter(asset=>!local.effects.has(asset.id)).map(asset=>asset.id);
const updated=remoteEffects.filter(asset=>local.effects.has(asset.id)&&local.effects.get(asset.id)!==asset.download?.sha256).map(asset=>asset.id);
const remoteIds=new Set(remoteEffects.map(asset=>asset.id));
const removed=[...local.effects.keys()].filter(id=>!remoteIds.has(id));
const sameVersion=local.version===catalog.contentVersion;

if(checkOnly){
  if(sameVersion&&!added.length&&!updated.length&&!removed.length){
    console.log(`UP_TO_DATE ${catalog.contentVersion} (${remoteEffects.length} effects)`);
  }else{
    console.log(`UPDATE_AVAILABLE ${local.version||'none'} -> ${catalog.contentVersion} (+${added.length} ~${updated.length} -${removed.length})`);
  }
  process.exit(0);
}

if(sameVersion&&!force){
  console.log(`UP_TO_DATE ${catalog.contentVersion} (${remoteEffects.length} effects)`);
  process.exit(0);
}

const tempDir=mkdtempSync(path.join(os.tmpdir(),'00gamedevs-'));
try{
  writeFileSync(path.join(tempDir,'catalog.v2.json'),catalogText);
  const queue=[...remoteEffects];
  const concurrency=6;
  const worker=async()=>{
    while(queue.length){
      const asset=queue.shift();
      const {id,download}=asset;
      if(!/^[a-z0-9-]+$/.test(id)||!download?.url?.startsWith('/downloads/effects/')){
        throw new Error(`Invalid effect download metadata for ${id}`);
      }
      const bytes=await fetchWithRetry(`${ORIGIN}${download.url}`);
      if(bytes.length!==download.bytes||digest(bytes)!==download.sha256){
        throw new Error(`SHA-256 or byte-length mismatch for ${id}`);
      }
      writeFileSync(path.join(tempDir,`${id}.js`),bytes);
    }
  };
  await Promise.all(Array.from({length:Math.min(concurrency,queue.length)},worker));
  execFileSync(process.execPath,[path.join(root,'tools/import-00gamedevs.mjs'),tempDir],{cwd:root,stdio:'inherit'});
  console.log(`SYNCED ${catalog.contentVersion} (${remoteEffects.length} effects; +${added.length} added, ~${updated.length} updated, -${removed.length} removed)`);
  if(added.length)console.log(`ADDED: ${added.join(', ')}`);
  if(updated.length)console.log(`UPDATED: ${updated.join(', ')}`);
  if(removed.length)console.log(`REMOVED: ${removed.join(', ')}`);
}finally{
  rmSync(tempDir,{recursive:true,force:true});
}
