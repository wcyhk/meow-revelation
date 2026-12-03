import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';

const root=path.resolve(process.argv[2]);
const release=vm.runInNewContext(fs.readFileSync(path.join(root,'offline-assets.js'),'utf8')+';offlineRelease');
const packed=new Set(release.files.map(([file])=>file));
for(const [file,size,hash] of release.files){
 const bytes=fs.readFileSync(path.join(root,file));assert.equal(bytes.length,size,file);
 assert.equal(createHash('sha256').update(bytes).digest('base64'),hash,file);
 assert.doesNotMatch(file,/infinite-requiem|korean-art|jushang-references|gersang-frames|\/review\//,'Retired content must not be cached');
}
const bundleIndex=JSON.parse(fs.readFileSync(path.join(root,'offline-bundles.json'),'utf8'));
assert.equal(bundleIndex.version,release.version);
const bundled=new Set();
const entries=new Map(release.files.map(([file,size,hash])=>[file,{size,hash}]));
for(const [i,{file,paths}] of bundleIndex.bundles.entries()){
 assert.equal(file,`offline-packs/${release.version}/${String(i+1).padStart(3,'0')}.bin`);
 assert.ok(paths.length>0,file);
 const data=gunzipSync(fs.readFileSync(path.join(root,file)),{maxOutputLength:768*1024});
 let offset=0;
 for(const member of paths){
  assert.ok(entries.has(member)&&!bundled.has(member),member);
  const {size,hash}=entries.get(member);
  assert.ok(size<=256*1024,member);
  assert.equal(createHash('sha256').update(data.subarray(offset,offset+size)).digest('base64'),hash,member);
  bundled.add(member);
  offset+=size;
 }
 assert.equal(data.length,offset,file);
}
assert.equal(bundled.size,release.files.filter(([,size])=>size<=256*1024).length,'Every eligible asset is in exactly one bundle');
const seen=new Set();
function visit(file){
 if(seen.has(file))return;seen.add(file);assert.ok(packed.has(file),'Active module must be available offline: '+file);
 const source=fs.readFileSync(path.join(root,file),'utf8');
 assert.doesNotMatch(source,/52jushang\.com|gersangjjang\.com|KoreanWeaponColors|KoreanBossArt/,'No external-game reference data in active module: '+file);
 for(const match of source.matchAll(/['"]((?:\.\.\/|\.\/)[^'"\n]*?\.mjs(?:\?[^'"\n]*)?)['"]/g)){
  visit(path.posix.normalize(path.posix.join(path.posix.dirname(file),match[1].split('?')[0])));
 }
}
visit('eclipse/game.mjs');visit('eclipse/offline.mjs');
assert.equal(fs.existsSync(path.join(root,'eclipse/audio/infinite-requiem.mp3')),false);
const music=fs.readFileSync(path.join(root,'eclipse/audio/night-watch-metal.mp3'));
assert.equal(createHash('sha256').update(music).digest('hex'),'3b8f87fb9230c81d6b4f201e1247c971ce92e11e0c5ee47f2e3eb2563b5d9503');
assert.ok(packed.has('eclipse/audio/MUSIC-LICENSE.txt'));assert.ok(packed.has('THREE-LICENSE.txt'));
console.log('Active original-world graph, release and offline bundle hashes, retired-content exclusion and licensed music provenance passed. '+seen.size+' active modules; '+packed.size+' cached files.');
