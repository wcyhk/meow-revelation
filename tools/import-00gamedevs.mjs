import {createHash} from 'node:crypto';
import {mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync} from 'node:fs';
import path from 'node:path';

const directory=process.argv[2];
if(!directory)throw new Error('Usage: node tools/import-00gamedevs.mjs <verified downloads directory>');
const output=new URL('../eclipse/vendor/00gamedevs/',import.meta.url);
const catalog=JSON.parse(readFileSync(path.join(directory,'catalog.v2.json'),'utf8'));
if(catalog.schemaVersion!==2)throw new Error('Unsupported catalog version');
const effects=catalog.assets.filter(asset=>asset.kind==='effect');
const digest=source=>createHash('sha256').update(source).digest('hex');
const clean=source=>source.replace(/[\t ]+$/gm,'');
const shared=new Map();
const entries=[];

function adaptRuntime(key,runtime){
  if(key==='runtime-425eeb97bf8b8465'){
    return runtime
      .replace('\t\t\tget lifecycle() {\n\t\t\t\treturn { ...lifecycle };\n\t\t\t},',
        '\t\t\tget lifecycle() {\n\t\t\t\treturn { ...lifecycle };\n\t\t\t},\n\t\t\t// Host attachment: expose the same local contact used by hit().\n\t\t\tprojectileTip(out) {\n\t\t\t\treturn kind === 0 ? projectileContact(out) : out.set(0, 0, 0);\n\t\t\t},')
      .replace('\t\t\treset,\n\t\t\tdispose,\n\t\t\tsetEndpoints() {},',
        '\t\t\treset,\n\t\t\tdispose,\n\t\t\tsetEndpoints() {},\n\t\t\t// Host attachment: keep the visible arrow tip on the simulation path.\n\t\t\tprojectileTip(out) {\n\t\t\t\treturn out.set(electricArrowTip(settings.size), 0, 0);\n\t\t\t},');
  }
  if(key!=='runtime-e31e21da0e96e087')return runtime;
  // Mobile combat retains the beam, crown and crater without building a flight atlas.
  return runtime.replace('function createStarbladeEffect(T, spec, options = {}) {',`function createStarbladeEffect(T, spec, options = {}) {
    const liteLayers = options.liteSweep ? new Set(["petal-membranes", "charge-orb", "beam", "impact-flash", "ground-waves", "branch-cracks"]) : null;`)
    .replace('layerIndex < 0 || starbladeLayers[layerIndex] === name',
      'layerIndex < 0 ? (!liteLayers || liteLayers.has(name)) : starbladeLayers[layerIndex] === name')
    .replace('setObject(null);','if (!liteLayers) setObject(null);')
    .replace('const random = rnd(spec.seed ?? 829661), seeds = Float32Array.from({ length: (22090 + groundBlastCount + beamEndpointCount) * 4 }, () => random());',
      'const random = rnd(spec.seed ?? 829661), seeds = new Float32Array((22090 + groundBlastCount + beamEndpointCount) * 4);\n\t\tfor (let i = 0; i < seeds.length; i++) seeds[i] = random();')
    .replace('formationGeo.setAttribute("aSeed", new T.InstancedBufferAttribute(Float32Array.from({ length: formationCount * 4 }, () => formationRandom()), 4));',
      'const formationSeeds = new Float32Array(formationCount * 4);\n\t\tfor (let i = 0; i < formationSeeds.length; i++) formationSeeds[i] = formationRandom();\n\t\tformationGeo.setAttribute("aSeed", new T.InstancedBufferAttribute(formationSeeds, 4));')
    .replace('g.setAttribute(name, new T.InstancedBufferAttribute(Float32Array.from(ids.flatMap((i) => Array.from(attr.array.slice(i * attr.itemSize, (i + 1) * attr.itemSize)))), attr.itemSize));',
      'const size = attr.itemSize, values = new Float32Array(ids.length * size);\n\t\t\t\tfor (let i = 0; i < ids.length; i++) {\n\t\t\t\t\tconst offset = ids[i] * size;\n\t\t\t\t\tfor (let j = 0; j < size; j++) values[i * size + j] = attr.array[offset + j];\n\t\t\t\t}\n\t\t\t\tg.setAttribute(name, new T.InstancedBufferAttribute(values, size));')
    .replace('const redRows = Array.from({ length: redSeeds.count }, (_, i) => Array.from(redSeeds.array.slice(i * 4, i * 4 + 4)));\n\t\tconst crossWidth = (s) => Math.abs(Math.sqrt(-2 * Math.log(Math.max(.004, s[2]))) * Math.sin(s[3] * Math.PI * 2) * .43);\n\t\tredRows.sort((a, b) => crossWidth(b) - crossWidth(a));\n\t\tredRows.forEach((row, i) => redSeeds.array.set(row, i * 4));',
      'const redRows = redSeeds.array.slice(), widths = new Float64Array(redSeeds.count), order = new Uint32Array(redSeeds.count);\n\t\t// Preserve the authored width sort, without recomputing log/sine for every comparison.\n\t\tfor (let i = 0; i < order.length; i++) {\n\t\t\tconst offset = i * 4;\n\t\t\twidths[i] = Math.abs(Math.sqrt(-2 * Math.log(Math.max(.004, redRows[offset + 2]))) * Math.sin(redRows[offset + 3] * Math.PI * 2) * .43);\n\t\t\torder[i] = i;\n\t\t}\n\t\torder.sort((a, b) => widths[b] - widths[a]);\n\t\tfor (let i = 0; i < order.length; i++) redSeeds.array.set(redRows.subarray(order[i] * 4, order[i] * 4 + 4), i * 4);');
}

function localImports(source){
  return source.replace(/(\/\*[\s\S]*?\*\/)|(^import\s+[^;]+?\bfrom\s+)["']([^"']+)["']/gm, (whole,comment,prefix,name)=>{
    if(comment)return whole;
    if(name==='three')return `${prefix}"../../../three.min.mjs"`;
    if(name==='three/addons/postprocessing/Pass.js')return `${prefix}"./pass.mjs"`;
    throw new Error(`Unrecognized dependency ${name}`);
  });
}

mkdirSync(output,{recursive:true});
for(const asset of effects){
  const {id,name,category,description,integration,parameters,load,download}=asset;
  if(!/^[a-z0-9-]+$/.test(id)||asset.license!=='MIT'||asset.dependencies.three!=='0.187.0'){
    throw new Error(`Unexpected asset metadata ${id}`);
  }
  const bytes=readFileSync(path.join(directory,`${id}.js`));
  if(bytes.length!==download.bytes||digest(bytes)!==download.sha256)throw new Error(`Mismatched original ${id}`);
  let source=localImports(bytes.toString('utf8'));
  const bundleStart=source.indexOf('var __vfxModule = (function(');
  const factory=source.match(/^const \w+ = __vfxModule\.\w+;$/m);
  const title=source.match(/^\/\*![\s\S]*?\*\//)?.[0];
  if(!title)throw new Error(`Missing original license ${id}`);
  if(bundleStart>=0&&factory&&source.length>100_000){
    const bundleEnd=factory.index;
    const bundle=source.slice(bundleStart,bundleEnd);
    const imports=source.slice(0,bundleStart).match(/^import .+;$/gm)??[];
    const runtime=imports.join('\n')+'\n'+bundle;
    const key=`runtime-${digest(runtime).slice(0,16)}`;
    if(!shared.has(key))shared.set(key,`${title}\n${adaptRuntime(key,runtime)}\nexport {__vfxModule};\n`);
    source=`${source.slice(0,bundleStart)}import {__vfxModule} from './${key}.mjs';\n${source.slice(bundleEnd)}`;
  }
  writeFileSync(new URL(`${id}.mjs`,output),clean(source));
  entries.push({id,name,category,description,schools:asset.schools??[],type:integration.type,playback:integration.playback,
    level:load.level,methods:integration.methods,parameters,sha256:download.sha256});
}
for(const [id,source] of shared)writeFileSync(new URL(`${id}.mjs`,output),clean(source));
const keep=new Set(['pass.mjs','spell-indicator.mjs','catalogue.mjs','loaders.mjs',...entries.map(({id})=>`${id}.mjs`),...[...shared.keys()].map(id=>`${id}.mjs`)]);
for(const file of readdirSync(output)){
  if(file.endsWith('.mjs')&&!keep.has(file))unlinkSync(new URL(file,output));
}
const modules=entries.map(({id})=>`  '${id}':()=>import('./${id}.mjs'),`).join('\n');
writeFileSync(new URL('catalogue.mjs',output),
  `// Generated from 00GameDevs catalogue ${catalog.contentVersion}.\nexport const effects=${JSON.stringify(entries,null,2)};\nexport {loaders} from './loaders.mjs';\n`);
writeFileSync(new URL('loaders.mjs',output),`// Generated by tools/import-00gamedevs.mjs.\nexport const loaders={\n${modules}\n};\n`);
console.log(`${entries.length} SHA-256 checked effects · ${shared.size} shared runtimes`);
