import {relicPerformances} from './relic-performances.mjs?v=artisan-skills-1';

// Voice notes are [oscillator, start ratio, end ratio, beat, duration, gain, attack].
// The attack and the contact are separate cues, so a whiff still reads as a cast.
const timbres={
  gust:{open:[['triangle',1.37,.66,0,.17,.12,.032],['sine',2.02,1.33,1,.12,.058,.018]],hit:[['triangle',1.87,.78,0,.09,.107,.003]],noise:[1720,.16,.11,2390,.075,.11]},
  electric:{open:[['sawtooth',.84,1.89,0,.09,.083,.004],['square',2.42,.62,1,.069,.052,.003],['triangle',1.31,.57,2,.119,.083,.006]],hit:[['square',2.48,.92,0,.051,.077,.002],['triangle',.91,.47,.29,.135,.102,.007]],noise:[3300,.09,.09,4700,.055,.12]},
  horn:{open:[['triangle',.62,1.01,0,.35,.19,.073],['sawtooth',1.48,1.27,.65,.26,.071,.056]],hit:[['triangle',1.11,.43,0,.28,.161,.016]],noise:[560,.21,.1,670,.15,.13]},
  glass:{open:[['sine',1.02,.99,0,.30,.13,.009],['sine',2.58,2.52,.65,.21,.087,.004],['triangle',3.16,2.94,1.65,.15,.078,.007]],hit:[['sine',3.45,2.31,0,.15,.102,.002],['sine',1.36,1.30,.8,.23,.089,.006]],noise:[4050,.05,.046,3400,.071,.11]},
  stone:{open:[['triangle',1.2,.47,0,.28,.21,.022],['sine',.91,.36,1,.24,.11,.012]],hit:[['triangle',.86,.28,0,.26,.224,.004]],noise:[480,.22,.14,850,.13,.18]},
  fire:{open:[['triangle',1.91,1.12,0,.16,.12,.022],['sawtooth',1.09,.54,.71,.25,.11,.012]],hit:[['triangle',1.34,.38,0,.15,.17,.008],['sawtooth',2.94,.59,.56,.10,.05,.005]],noise:[1430,.18,.16,1670,.15,.138]},
  bow:{open:[['sine',.56,1.08,0,.12,.10,.032],['triangle',2.07,.47,1,.09,.157,.003]],hit:[['triangle',1.48,.58,0,.093,.155,.003]],noise:[2240,.064,.084,2670,.075,.102]},
  chime:{open:[['sine',1,1.004,0,.32,.108,.014],['triangle',1.5,1.49,1,.24,.092,.008],['sine',2.02,2.01,2,.26,.103,.004]],hit:[['sine',2.23,2.21,0,.23,.111,.004],['triangle',.99,.96,.72,.16,.103,.006]]},
  bell:{open:[['sine',1,.995,0,.54,.18,.009],['triangle',2.74,2.62,.22,.43,.095,.004]],hit:[['triangle',1.58,1.54,0,.38,.154,.004],['sine',.51,.49,.09,.32,.11,.009]]},
  void:{open:[['sine',.66,1.40,0,.34,.18,.082],['sawtooth',.83,.35,.76,.31,.082,.063]],hit:[['sawtooth',1.77,.41,0,.20,.094,.014],['sine',.58,.33,.68,.22,.121,.023]],noise:[640,.19,.13,1050,.12,.10]},
  blood:{open:[['triangle',.86,.54,0,.17,.14,.009],['sawtooth',1.85,.98,1.26,.19,.10,.017]],hit:[['triangle',1.23,.59,0,.11,.20,.005],['sine',.72,.38,.65,.13,.13,.007]],noise:[1050,.12,.11,1330,.105,.134]},
  blast:{open:[['sawtooth',2.40,.62,0,.18,.19,.003],['triangle',.89,.30,.34,.36,.21,.009]],hit:[['triangle',1.52,.36,0,.27,.23,.004]],noise:[850,.19,.205,1400,.17,.17]},
  metal:{open:[['triangle',2.53,.97,0,.18,.15,.003],['sine',3.18,2.93,1.14,.24,.10,.008]],hit:[['triangle',2.12,1.02,0,.127,.15,.003],['sine',3.79,3.76,.62,.21,.072,.003]],noise:[1830,.09,.093,3110,.087,.128]},
  clock:{open:[['square',1.94,1.83,0,.049,.059,.003],['triangle',1.43,1.47,1,.063,.104,.004],['sine',.69,.45,2,.23,.137,.021]],hit:[['triangle',2.74,1.12,0,.097,.128,.003],['square',1.27,.64,1,.056,.065,.003]]},
  liquid:{open:[['sine',.51,.98,0,.129,.11,.008],['triangle',.92,1.55,.78,.18,.106,.029]],hit:[['sine',2.60,.65,0,.12,.145,.008],['sine',1.13,.47,1.2,.094,.113,.006]],noise:[830,.14,.10,1080,.092,.12]},
  page:{open:[['triangle',.86,1.19,0,.11,.089,.017],['sine',2.14,1.54,1.39,.24,.13,.026]],hit:[['triangle',1.76,.72,0,.144,.143,.005]],noise:[2900,.12,.14,2050,.065,.12]},
  shot:{open:[['square',1.29,.86,0,.051,.093,.002],['triangle',2.30,.36,1,.12,.176,.003]],hit:[['triangle',1.16,.32,0,.13,.168,.004]],noise:[2840,.10,.17,1950,.059,.145]},
};

export function playRelicVoice(audio,id,stage,linked=false){
  const profile=relicPerformances[id];
  if(!profile||!audio.context||audio.muted)return;
  const [timbre,pitch,beat]=profile.voice;
  const voice=timbres[timbre];
  const now=audio.context.currentTime;
  const power=linked?1.15:1;
  if(voice.noise){
    const [filter,length,gain]=voice.noise.slice(stage==='open'?0:3);
    audio.rasp(now,length,gain*power,filter);
  }
  for(const [osc,start,end,offset,length,gain,attack] of voice[stage]){
    audio.note(pitch*start,pitch*end,now+offset*beat,length,gain*power,osc,attack);
  }
}
