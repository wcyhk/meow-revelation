import assert from 'node:assert/strict';
import {enemies} from '../eclipse/bestiary.mjs';
import {enemySpec,stages} from '../eclipse/expedition.mjs';
import {difficulties,eliteOmen,modeStage,waveBeats} from '../eclipse/nightfall.mjs';
import {twinSpec} from '../eclipse/lantern-route.mjs';

let checked=0;
for(const mode of Object.values(difficulties)){
  for(const stage of stages.map(stage=>modeStage(stage,mode))){
    const twinFloor=[75,85,95].includes(stage.floor);
    if(stage.boss)assert.equal(enemySpec(stage,'boss').rigBatches,twinFloor,'pack guardian on floor '+stage.floor);
    const twin=twinSpec(stage);
    assert.equal(!!twin,twinFloor&&(stage.floor!==75||mode.id==='abyss'));
    if(twin)assert.equal(twin.rigBatches,true,'pack twin on floor '+stage.floor);
    for(const kind of new Set(stage.waves.flat())){
      if(kind!=='boss')assert.equal(!!enemySpec(stage,kind).rigBatches,stage.floor===95,'pack guards on floor '+stage.floor);
    }
    for(const [index,kinds] of stage.waves.entries()){
      const omen=eliteOmen(stage,index,9,kinds.some(kind=>kind!=='boss'));
      const {opening,reserves}=waveBeats(kinds,omen,stage.floor>1);
      const all=[...opening,...reserves];
      assert.deepEqual(all.sort((a,b)=>a.slot-b.slot).map(entry=>entry.kind),kinds);
      assert.equal(all.filter(entry=>entry.omen).length,Number(!!omen));
      assert.ok(reserves.every(entry=>entry.kind!=='boss'));
      if(reserves.length){
        assert.ok(opening.length<kinds.length);
        assert.ok(opening.length<=3);
        assert.ok(!opening.some(entry=>enemies[entry.kind]?.ranged)
          || !reserves.some(entry=>!entry.omen&&!enemies[entry.kind].ranged));
        if(omen)assert.equal(reserves.at(-1).omen,omen);
      }
      checked++;
    }
  }
}
console.log(checked+' waves across all 100 floors and all difficulty levels preserve rosters, slots and elite assignments.');
