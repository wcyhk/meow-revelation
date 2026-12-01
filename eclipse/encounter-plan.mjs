import {stages} from './expedition.mjs?v=execution-guards-1';
import {visitorFor} from './monster-bestiary.mjs?v=boss-foundry-1';

const range=0x100000000;
const next=value=>(Math.imul(value,1664525)+1013904223)>>>0;

export class EncounterPlan {
  #seed;
  #visitors;

  constructor(routeSeed){
    this.#seed=routeSeed>>>0;
    this.#visitors=stages.map(stage=>visitorFor(stage,this.#seed));
  }

  get seed(){return this.#seed;}

  visitor({floor,boss,objective}){
    if(boss||objective)return null;
    return this.#visitors[floor-1]??null;
  }

  huntRoll(level,weaponId){
    // Key draws to the equip choice so querying future encounters cannot advance the RNG.
    let seed=this.#seed^Math.imul(level+1,0x9e3779b9);
    for(const char of weaponId)seed=Math.imul(seed^char.codePointAt(0),16777619);
    const offsetRoll=next(seed);
    return {offset:Math.floor(offsetRoll/range*3),seconds:3.6+next(offsetRoll)/range*5.8};
  }
}
