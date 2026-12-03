import * as T from '../three.min.mjs';

// The light slots stay registered so that a spell cannot trigger a shader
// recompile. Outside a light's cutoff, Three's falloff is already exactly zero.
const localLightGuard=(light)=>`
  vec3 lVector = ${light}.position - geometryPosition;
  float cutoff = ${light}.distance;
  if ( ${light}.color == vec3( 0.0 ) ||
       ( cutoff > 0.0 && dot( lVector, lVector ) > cutoff * cutoff * 1.00001 ) ) {
    light.color = vec3( 0.0 );
    light.direction = vec3( 0.0 );
    light.visible = false;
    return;
  }
`;

const declarations=T.ShaderChunk.lights_pars_begin
  .replace('vec3 lVector = pointLight.position - geometryPosition;',localLightGuard('pointLight'))
  .replace('vec3 lVector = spotLight.position - geometryPosition;',localLightGuard('spotLight'));

export const localLightPass=T.ShaderChunk.lights_fragment_begin
  .replace(/(get(?:Point|Spot)LightInfo\([^\n]+\);[\s\S]*?)(RE_Direct\([^\n]+\);)/g,
    '$1if ( directLight.visible ) $2');

export function installLocalLightShaders(){
  T.ShaderChunk.lights_pars_begin=declarations;
  T.ShaderChunk.lights_fragment_begin=localLightPass;
}
