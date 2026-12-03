export const defaultWarningAppearance=Object.freeze({scale:1,patterns:false});

export function warningAppearance({warning=100,patterns=false}={}){
  return {scale:warning/100,patterns};
}

export const dangerColor=0xffa04c;
export const dangerEdge=0xffeed1;
export const allyColor=0x64d6ef;
export const allyEdge=0xdbfaff;
export const echoWarningInk=0xaee5ff;
export const echoWarningEdge=0xe7f0ff;

export const warningPatternGLSL=`
float warningMark(float pattern){
  vec2 px=gl_FragCoord.xy;
  if(pattern<1.5){
    float line=abs(fract((px.x+px.y)*.068)-.5);
    return 1.-smoothstep(.055,.13,line);
  }
  vec2 cell=fract(px*.089)-.5;
  return 1.-smoothstep(.11,.21,length(cell));
}
`;
