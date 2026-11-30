import assert from 'node:assert/strict';
import {enemies} from '../eclipse/bestiary.mjs';
import {stages} from '../eclipse/expedition.mjs';
import {difficulties,eliteOmen,modeStage,waveBeats} from '../eclipse/nightfall.mjs';

let checked=0;
for(const mode of Object.values(difficulties)){
  for(const stage of stages.map(stage=>modeStage(stage,mode))){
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
