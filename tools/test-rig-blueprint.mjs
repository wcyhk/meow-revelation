import assert from 'node:assert/strict';
import * as T from '../three.min.mjs';
import {mountBestiary, poseBestiary, removeBestiary} from '../eclipse/bestiary-models.mjs';
import {enemySpec, stages} from '../eclipse/expedition.mjs';
import {packRigidRig} from '../eclipse/rigid-rig-batches.mjs';
import {blueprintStats, clearBlueprints} from '../eclipse/rig-blueprint.mjs';

// 1. Matte vertex-color baking merges opaque non-metal PBR materials into a single draw call while keeping metal/glow separate.
{
  const root = new T.Group();
  const jointA = new T.Group();
  const jointB = new T.Group();
  root.add(jointA, jointB);

  const mkMat = (hex, metalness, roughness) => new T.MeshStandardMaterial({
    color: hex, metalness, roughness, vertexColors: true,
  });
  const body = mkMat(0x884422, 0.10, 0.75);
  const edge = mkMat(0xcc9966, 0.17, 0.47);
  const deep = mkMat(0x221111, 0.07, 0.88);
  const trim = mkMat(0xd4a460, 0.45, 0.43);
  const glow = new T.MeshBasicMaterial({color: 0xffaa55});

  const makeBox = mat => {
    const g = new T.BoxGeometry().toNonIndexed();
    const n = g.attributes.position.count;
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3).fill(1), 3));
    return new T.Mesh(g, mat);
  };
  const mBody = makeBox(body);
  const mEdge = makeBox(edge);
  const mDeep = makeBox(deep);
  const mTrim1 = makeBox(trim);
  const mTrim2 = makeBox(trim);
  const mGlow = new T.Mesh(new T.BoxGeometry().toNonIndexed(), glow);
  jointA.add(mBody, mEdge, mTrim1, mGlow);
  jointB.add(mDeep, mTrim2);

  const materials = {body, edge, deep, trim, glow};
  const batches = packRigidRig(root, [mBody, mEdge, mDeep, mTrim1, mTrim2, mGlow], materials, [], null, {bakeColors: true});
  const merged = root.children.filter(n => n.name === 'rigid-rig-batch');
  assert.equal(merged.length, 2, '3 matte materials merge into 1 batch, 2 metal trim meshes merge into 1 batch');

  const matteBatch = merged.find(m => m.material.color.getHex() === 0xffffff);
  assert.ok(matteBatch, 'baked matte batch material must use white base color so vertex colors carry material tint');
  const colAttr = matteBatch.geometry.attributes.color;
  // First mesh vertices carry body.color; last mesh vertices carry deep.color.
  assert.ok(Math.abs(colAttr.getX(0) - body.color.r) < 1e-5, 'first mesh vertex color should bake body.color');
  assert.ok(Math.abs(colAttr.getX(colAttr.count - 1) - deep.color.r) < 1e-5, 'last mesh vertex color should bake deep.color');
  assert.equal(mGlow.parent, jointA, 'single glow mesh stays independent');
  batches.dispose();
}

// 2. Field monster blueprint cache: shared static BufferGeometry, independent bones/materials/textures/aura, faster repeat spawns.
{
  clearBlueprints();
  const scene = new T.Scene();
  const spec = enemySpec(stages[0], 'imp');
  const entry = spec.bestiary ?? spec.model;

  const rigs = [];
  const times = [];
  for (let i = 0; i < 4; i++) {
    const t0 = performance.now();
    const rig = mountBestiary(scene, entry, spec.height, true, spec);
    times.push(performance.now() - t0);
    rigs.push(rig);
  }
  const stats = blueprintStats();
  assert.equal(stats.misses, 1, 'first spawn builds blueprint once');
  assert.equal(stats.hits, 3, 'subsequent spawns hit blueprint cache');
  assert.equal(stats.size, 1);

  const countVisibleMeshes = rig => {
    let n = 0;
    rig.root.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) n++; });
    return n;
  };
  const baseCount = countVisibleMeshes(rigs[0]);
  assert.ok(baseCount <= 5, `baked field imp should have <= 5 meshes (got ${baseCount})`);
  for (let i = 1; i < rigs.length; i++) {
    assert.equal(countVisibleMeshes(rigs[i]), baseCount, 'cloned rigs must have exact same mesh count (no duplicate aura)');
    assert.notEqual(rigs[i].root, rigs[0].root);
    assert.notEqual(rigs[i].body, rigs[0].body);
    assert.notEqual(rigs[i].materials.body, rigs[0].materials.body);
    assert.notEqual(rigs[i].batches, rigs[0].batches);
  }

  // Verify rigid-rig-batch geometries are shared across all instances.
  const getBatchGeos = rig => {
    const geos = [];
    rig.root.traverse(o => { if (o.name === 'rigid-rig-batch') geos.push(o.geometry); });
    return geos;
  };
  const g0 = getBatchGeos(rigs[0]);
  const g1 = getBatchGeos(rigs[1]);
  assert.equal(g0.length, g1.length);
  for (let i = 0; i < g0.length; i++) {
    assert.equal(g0[i], g1[i], 'batch geometry must be shared by reference');
    assert.equal(g0[i].userData.sharedBlueprint, true, 'shared geometry must be protected from disposal');
  }

  // Mutating material emissive on instance 0 must not leak to instance 1.
  rigs[0].materials.body.emissiveIntensity = 0.99;
  assert.notEqual(rigs[1].materials.body.emissiveIntensity, 0.99, 'materials must remain isolated per instance');

  // Verify aura disposal protection: removing instance 0 must NOT dispose shared BufferGeometry.
  let sharedDisposed = false;
  g0[0].addEventListener('dispose', () => { sharedDisposed = true; });
  removeBestiary(scene, rigs[0]);
  assert.equal(sharedDisposed, false, 'removing one instance must never dispose shared blueprint geometry');

  // Remaining instances still pose cleanly.
  const fakeUnit = {x: 1, z: 2, hp: 100, face: 1, bossPhase: 0, move: 0.5, attack: null, motion: null, reaction: null, spec};
  for (let i = 1; i < rigs.length; i++) {
    poseBestiary(rigs[i], fakeUnit, {phase: 0, flash: 0.2, dt: 0.016}, 1.5, i, 0);
    removeBestiary(scene, rigs[i]);
  }
  const avgCloneMs = times.slice(1).reduce((a, b) => a + b, 0) / 3;
  console.log(`Rig blueprint test passed: meshes=${baseCount}, first=${times[0].toFixed(2)}ms, avgClone=${avgCloneMs.toFixed(2)}ms, hits=${stats.hits}`);
}
