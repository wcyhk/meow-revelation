/*!
00GameDevs exported assets — original code only
This license applies only to original code delivered by the VFX, Shader and Object copy/download functions. Website UI code, branding, avatars and promotional images are not licensed by this notice. Third-party code retains its own copyright and license.

The MIT License

Copyright (c) 2026 00GameDevs (@00vchannel)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Third-party dependency: Three.js (including its addons).
Keep the notices supplied with each dependency when distributing your game.
The notice below does not replace any additional notices in imported modules.

The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
*/
// 大飛斬 / Grand Flying Slash — Three.js r128–r187+ / WebGL1 & WebGL2 (Zero-FBO Single-Pass).
// Add fx.group to the scene, call fx.update(deltaSeconds), and render normally with renderer.render(scene,camera) — zero offscreen render targets or post-process hooks required.
// Optional during loading: await fx.prewarm(renderer,camera,scene) or prewarmGrandFlyingSlash(renderer,camera) for zero first-cast shader compile hitch.
// 25 distinct stylized 3D VFX layers + built-in analytical 3-scale Level-2 optical halo mega-batched into 10 compact GPU batches (only 2-4 active draw calls during flight and piercing climax, 100% GPU vertex-shader morphing & kinematics, 0.00 KB/frame dynamic GPU uploads, matrixAutoUpdate=false static nodes, O(1) subtree culling, shared ref-counted 256x256 procedural noise DataTexture & Uint16 geometry pool, frustumCulled:true, fog:false, WebGL1/2, EffectComposer & transparent canvas safe).
// Unified monolithic GPU-morphing crescent energy wave (1.22s default at speed 1): left-hip Iaido draw ignition -> wide 182-deg draw cleave morphing seamlessly on the GPU into a sleek 148-deg long-horned flying moon-scythe with swallowtail concave wake -> directional piercing target-hit burst -> 3-beat sculptural unraveling finale into drifting petals and stardust (100% floating midair, zero ground decals, exact 0% clean exit).
// Full Web-game combat API: slashRadius, arcAngleDeg, travelDistance (0 for stationary melee cleave), flightDuration, flightMode ('easeOut'|'linear'), forwardAxis ('+z'|'+x'), pierceMode, autoImpact (set false when driving hits from host physics), hitWindowStart/End, getHitState(out) (Zero-GC), isPointInHitbox(worldPos, targetRadius), triggerImpact(worldPos, opts) / triggerHitBurst(worldPos, opts) (4-slot multi-target pool), cancel()/stop(), recycle(), seek()/setTime(), setLayerVisibility(), restoreContext(), plus callbacks (onSlashStart, onHitWindowStart, onHitWindowEnd, onFlightStart, onImpact, onComplete). Procedural DataTexture only; zero offscreen FBOs, camera shake, Impact Frame, or external assets.
import * as THREE from "../../../three.min.mjs";
import {__vfxModule} from './runtime-6198f3895c6b672c.mjs';
const GRAND_FLYING_SLASH = __vfxModule.GRAND_FLYING_SLASH;
const GRAND_FLYING_SLASH_DEFAULTS = __vfxModule.GRAND_FLYING_SLASH_DEFAULTS;
const GRAND_FLYING_SLASH_DURATION = __vfxModule.GRAND_FLYING_SLASH_DURATION;
const GRAND_FLYING_SLASH_LAYER_NAMES = __vfxModule.GRAND_FLYING_SLASH_LAYER_NAMES;
const GRAND_FLYING_SLASH_MAX_PARTICLES = __vfxModule.GRAND_FLYING_SLASH_MAX_PARTICLES;
const createGrandFlyingSlashEffect = __vfxModule.createGrandFlyingSlashEffect;
const normalizeGrandFlyingSlashOptions = __vfxModule.normalizeGrandFlyingSlashOptions;
const prewarmGrandFlyingSlash = __vfxModule.prewarmGrandFlyingSlash;
const restoreGrandFlyingSlashContext = __vfxModule.restoreGrandFlyingSlashContext;

export {GRAND_FLYING_SLASH,GRAND_FLYING_SLASH_DURATION,GRAND_FLYING_SLASH_MAX_PARTICLES,GRAND_FLYING_SLASH_DEFAULTS,GRAND_FLYING_SLASH_LAYER_NAMES,normalizeGrandFlyingSlashOptions,prewarmGrandFlyingSlash,restoreGrandFlyingSlashContext};
export const defaultOptions={"size":1,"speed":1,"slashRadius":4.15,"innerRadiusRatio":0.25,"arcAngleDeg":182,"travelDistance":9.2,"chargeDuration":0.09,"swingDuration":0.16,"flightDuration":0.55,"dissipateDuration":0.42,"hitWindowStart":0.1,"hitWindowEnd":0.84,"slashTiltDeg":-15,"slashPitchDeg":6,"slashHeight":1.55,"flightMode":"easeOut","forwardAxis":"+z","pierceMode":true,"autoImpact":true,"impactRatio":0.3,"intensity":1.14,"scallopDepth":1.06,"density":1,"glowIntensity":1,"colorCore":"#f8feff","colorPrimary":"#16ecff","colorMid":"#1266ff","colorDeep":"#122c9e","colorAccent":"#8ef9ff","quality":"high","seed":2026};
export default function createVFX(options={}){return createGrandFlyingSlashEffect({"id":"grand-flying-slash","seed":2026,"lifecycle":{"start":0.09,"end":0.42}},{...defaultOptions,...options});}
