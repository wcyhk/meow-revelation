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
// 究極雷槍連鎖陣 / Ultimate Thunder Lance Array — Three.js r187 / WebGL2.
// Add fx.group at ground level (+Y up), call fx.update(deltaSeconds), then fx.render(renderer,scene,camera) to orient the wisps.
// An 8.8-second cast. seek(seconds) samples visual time; reset() replays. No external assets or gameplay collision.
import * as THREE from "../../../three.min.mjs";
import {__vfxModule} from './runtime-bf9bef4b0e66f0cd.mjs';
const FiveThunderSpearsVFX = __vfxModule.FiveThunderSpearsVFX;
const LANCE_TIMING = __vfxModule.LANCE_TIMING;
const createFiveThunderLancesEffect = __vfxModule.createFiveThunderLancesEffect;
const normalizeFiveThunderLancesOptions = __vfxModule.normalizeFiveThunderLancesOptions;

export const defaultOptions={"size":1,"speed":1,"quality":"high","coreColor":"#fff8e2","midColor":"#ffb829","outerColor":"#c44205","energyIntensity":1,"jitterScale":2,"pillarHeight":1,"pillarRadius":1,"formationSpread":1,"spearScale":1,"density":1,"burstDuration":2.45};
export default function createVFX(options={}){return createFiveThunderLancesEffect({"id":"five-thunder-lances","lifecycle":{"start":1.5,"end":1.5500000000000007}},{...defaultOptions,...options});}
