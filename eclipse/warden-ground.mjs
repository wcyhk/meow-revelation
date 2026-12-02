const looks=[
  {light:'wardenSilver',tint:0xb9dcff,power:.87},
  {light:'wardenCrimson',tint:0xff713c,power:1.08},
  {light:'wardenMoon',tint:0xb098ff,power:.95},
];
export const wardenStrikeLook=phase=>looks[phase]??looks[0];
