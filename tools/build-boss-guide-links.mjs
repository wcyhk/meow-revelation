import {readFile,writeFile} from 'node:fs/promises';

// Capture and publishing records live in the sibling reversal-film workspace.
const film=new URL('../../reversal-film/',import.meta.url);
const destination=new URL('../eclipse/boss-guide-links.mjs',import.meta.url);
const read=async path=>JSON.parse(await readFile(new URL(path,film),'utf8'));
const {episodes,publishTime}=await read('release_state.json');
const locales=['zh-Hant','zh-Hans','en','ja'];
const rows={};

function timeMap(report,lead,tail){
  const stop=report.spots.length/36+3.3;
  const rolls=report.events.filter(event=>event.kind==='roll').map(event=>[event.time-lead,event.time+tail]);
  const timeline=[];
  let raw=0;
  while(raw<stop){
    timeline.push(raw);
    raw+=(rolls.some(([from,to])=>raw>=from&&raw<=to)?.5:1)/24;
  }
  return timeline;
}

for(const [floor,{date,shorts}] of Object.entries(episodes)){
  if(!/^\d{3}$/.test(floor)||!locales.every(language=>/^[A-Za-z0-9_-]{11}$/.test(shorts?.[language])))continue;
  const report=await read('raw/'+floor+'-abyss-continuous.json');
  let timeline=timeMap(report,.06,.357);
  for(const [lead,tail] of [[.035,.32],[0,.30]]){
    if(timeline.length<=Math.floor(179.75*24))break;
    timeline=timeMap(report,lead,tail);
  }
  const spans=[];
  const found=new Set();
  for(const event of report.events){
    const {kind,pattern}=event;
    if(!['attack','pillar','mirror','phase','seal'].includes(kind)||!Number.isFinite(event.time))continue;
    const name=pattern??kind+(event.phase??'');
    if(found.has(name))continue;
    found.add(name);
    let i=timeline.findIndex(time=>time>=event.time);
    if(i<0)i=timeline.length-1;
    spans.push([name,Math.max(0,Math.floor(i/24)-1)]);
  }
  rows[Number(floor)]={since:date+'T'+publishTime+':00+08:00',videos:locales.map(language=>shorts[language]),spans};
}

const records=Object.entries(rows).map(([floor,guide])=>'  '+floor+':'+JSON.stringify(guide)+',');
await writeFile(destination,'// Built from release schedules and the exact Shorts timeline.\nexport const bossGuideLinks={\n'+records.join('\n')+'\n};\n');
console.log(records.length+' published/scheduled boss guides');
