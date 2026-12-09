// Серия 1, сцены 7–8 (Впадина): кадры 7.1–8.4. Пилот визуального стиля.
import * as THREE from 'three';
import { clamp, lerp, smooth, ease, range, v3, rng, drawTitle, W, H } from './engine.js';
import { makeKai, makeNerea, makeSkrip, makeChasm, makeBlock, makeMist, makeTower, makeVision,
  applyPose, applyFace, blendPose, animateNereaHair, poseSkrip, setShatter, breathAt } from './assets.js';

// ---------- позы (персонаж смотрит в +z) ----------
const P = {
  stand: { shLz: 0.08, shRz: -0.08, elL: -0.1, elR: -0.1 },
  hang: { shLx: -2.75, shRx: -2.9, shLz: 0.15, shRz: -0.15, elL: -0.35, elR: -0.25, hipLx: -1.15, hipRx: -0.85, kneeL: 1.0, kneeR: 0.65, spine: 0.15, neck: -0.1 },
  hopeful: { shLz: 0.1, shRz: -0.1, elL: -0.2, elR: -0.2, spine: 0.05, neck: -0.05, head: -0.05 },
  reach: { shRx: -1.45, shRz: -0.05, elR: -0.15, shLz: 0.12, elL: -0.15, spine: 0.08, neck: 0.05 },
  lick: { shRx: -1.25, shLx: -1.15, elR: -0.3, elL: -0.35, shLz: 0.2, shRz: -0.2, spine: 0.3, neck: 0.25, head: 0.05 },
  fallen: { hipsY: -0.72, spine: -0.45, neck: 0.25, head: 0.1, shLx: 0.7, shRx: 0.7, shLz: 0.25, shRz: -0.25, elL: -0.4, elR: -0.4, hipLx: -1.5, hipRx: -1.2, kneeL: 0.5, kneeR: 1.1 },
  kneelCatch: { hipsY: -0.42, hipLx: -1.5, kneeL: 1.55, hipRx: 0.05, kneeR: 1.55, ankR: 0.9, spine: 0.25, spineY: 0.3, neck: 0.35, neckY: 0.25, head: 0.25, shLx: -0.7, shLz: 0.9, elL: -0.9, shRx: -0.9, elR: -1.2, shRz: 0.2 },
  kneelHands: { hipsY: -0.42, hipLx: -1.5, kneeL: 1.55, hipRx: 0.05, kneeR: 1.55, ankR: 0.9, spine: 0.25, neck: 0.35, head: 0.3, shLx: -1.25, elL: -1.25, shLz: -0.15, shRx: -1.25, elR: -1.25, shRz: 0.15 },
  support: { shLz: 0.55, shLx: -0.35, elL: -0.5, shRz: -0.12, elR: -0.3, neck: -0.35, head: -0.3, spine: -0.05 },
};
const NP = {
  curled: { hipsY: -0.2, spine: 0.5, neck: 0.05, head: -0.1, headZ: 0.25, hipLx: -2.2, hipRx: -2.1, kneeL: 2.3, kneeR: 2.35, shLx: -1.0, shRx: -1.05, elL: -1.6, elR: -1.55, shLz: -0.2, shRz: 0.2 },
  fall: { spine: 0.3, neck: 0.2, head: 0.2, hipLx: -0.4, hipRx: -0.3, kneeL: 0.6, kneeR: 0.5, shLx: -0.6, shRx: -0.5, elL: -0.4, elR: -0.3 },
  limp: { hipsY: -0.74, spine: -0.32, spineZ: 0.12, neck: 0.05, neckZ: 0.2, head: 0.1, headZ: 0.15, shLx: -0.25, shRx: -0.35, shLz: 0.08, shRz: -0.1, elL: -0.5, elR: -0.7, hipLx: -1.45, hipRx: -1.3, kneeL: 0.35, kneeR: 0.7 },
  lean: { shRz: -1.55, shRx: -0.25, elR: -0.6, shLz: 0.1, elL: -0.2, spineZ: -0.08, neck: -0.3, head: -0.25 },
};

export function build(E) {
  const { scene } = E;
  scene.background = new THREE.Color('#0B1428');
  scene.fog = new THREE.FogExp2('#0c2a36', 0.011);

  const hemi = new THREE.HemisphereLight('#2a3d66', '#1a8f8a', 0.6); scene.add(hemi);
  const moon = new THREE.DirectionalLight('#9fb4ff', 0.7); moon.position.set(20, 100, 30); scene.add(moon);
  const deep = new THREE.PointLight('#22d8cf', 15000, 0, 2); deep.position.set(2, -90, 0); scene.add(deep);
  const blockLight = new THREE.PointLight('#1fe0d6', 5, 0, 2); scene.add(blockLight);
  const key = new THREE.PointLight('#fff0e2', 0, 0, 2); scene.add(key);

  const ch = makeChasm(); scene.add(ch.root);
  const blk = makeBlock(); blk.root.position.set(-7.55, -38.25, 0); scene.add(blk.root);
  blockLight.position.set(-5.7, -38.2, 0.5);

  const kai = makeKai(); kai.root.rotation.order = 'YXZ'; scene.add(kai.root);
  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.03, 4, 8), new THREE.MeshStandardMaterial({ color: '#c46a6a', roughness: 0.4 }));
  tongue.rotation.x = Math.PI / 2; tongue.position.set(0, -0.062 * kai.s, kai.hr * 0.9); tongue.visible = false; kai.face.add(tongue);
  // капли на ладонях (7.15)
  const dropMat = new THREE.MeshStandardMaterial({ color: '#d8fffd', roughness: 0.02, metalness: 0.1, emissive: '#2fd0c8', emissiveIntensity: 0.35 });
  const handDrops = [];
  for (const a of [kai.armL, kai.armR]) for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.006 + (i % 3) * 0.003, 10, 8), dropMat);
    d.position.set((i % 3 - 1) * 0.02, -0.03 - (i * 0.007), 0.024); d.visible = false; a.hand.add(d); handDrops.push(d);
  }

  const ner = makeNerea(); ner.root.rotation.order = 'YXZ'; scene.add(ner.root);
  const sk = makeSkrip(); sk.root.position.set(-12.3, 0.5, 1.5); sk.root.rotation.y = Math.PI / 2; scene.add(sk.root);

  // верёвка
  const ropeGeo = new THREE.BufferGeometry().setFromPoints([v3(0, 0, 0), v3(0, -1, 0)]);
  const rope = new THREE.Line(ropeGeo, new THREE.LineBasicMaterial({ color: '#c9b48a' })); scene.add(rope);

  // туман из трещин: эмиттеры на стенах
  const em = [];
  for (let i = 0; i < 26; i++) {
    const y = -6 - i * 3.1 + (i % 3) * 1.3, z = ((i * 37) % 23) - 11;
    em.push({ p: v3(-8.6, y, z), dir: v3(1, 0.25, 0), reach: 2.5, gain: 1, scale: 1 });
    em.push({ p: v3(13.4, y - 1.5, -z), dir: v3(-1, 0.25, 0), reach: 2.5, gain: 0.8, scale: 1 });
  }
  em.push({ p: v3(-8.4, -37.5, 2.5), dir: v3(1, 0.4, 0.2), reach: 2, gain: 1.4, scale: 0.6 });
  em.push({ p: v3(-8.4, -36, -2.4), dir: v3(1, 0.4, -0.2), reach: 2, gain: 1.4, scale: 0.6 });
  const mist = makeMist(em, 40, 9); scene.add(mist.points);
  // гигантские столбы (7.16): дополнительные эмиттеры
  const colEm = [];
  for (let i = 0; i < 14; i++) colEm.push({ p: v3(i % 2 ? -8 : 13, -20 - i * 9, (i * 13) % 30 - 15), dir: v3(i % 2 ? 0.3 : -0.3, 1, 0), reach: 30, gain: 1.6, scale: 5 });
  const columns = makeMist(colEm, 50, 12); scene.add(columns.points);

  // башни на краю
  const towers = [v3(-38, 0.5, -26), v3(-46, 0.5, 34), v3(42, 0.5, -18), v3(50, 0.5, 30)].map((p) => { const t = makeTower(scene); t.root.position.copy(p); scene.add(t.root); return t; });

  // капля и всплеск
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 18), dropMat); scene.add(drop);
  const splash = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.006, 8, 40), new THREE.MeshStandardMaterial({ color: '#dffffd', roughness: 0.05, emissive: '#3fd6ce', emissiveIntensity: 0.6, transparent: true }));
  splash.rotation.x = Math.PI / 2; scene.add(splash);

  // звёзды
  const sg = new THREE.BufferGeometry(); const sp = []; const SR = rng(42);
  for (let i = 0; i < 1500; i++) { const a = SR() * 6.28, r = 200 + SR() * 600; sp.push(Math.cos(a) * r, 300 + SR() * 300, Math.sin(a) * r); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#cfe3ff', size: 1.6, sizeAttenuation: false, fog: false })); scene.add(stars);

  // видение — отдельная «комната» далеко
  const vis = makeVision(); vis.root.position.set(0, 2000, 0); scene.add(vis.root);
  const visLight = new THREE.PointLight('#5ff0e8', 3000, 0, 2); visLight.position.set(0, 2005, 5); scene.add(visLight);

  return { ch, blk, kai, tongue, handDrops, ner, sk, rope, mist, columns, towers, drop, splash, blockLight, key, deep, hemi, vis };
}

// ---------- помощники ----------
const BLOCK = v3(-7.55, -38.25, 0), LEDGE = -40;
function placeKai(A, x, z, yaw = -Math.PI / 2, lean = 0) { A.kai.root.position.set(x, LEDGE, z); A.kai.root.rotation.set(lean, yaw, 0); }
function cam(E, p, t) { E.camera.position.copy(p); E.camera.lookAt(t); }
function camPath(E, p0, p1, t0, t1, u, fov) { E.camera.position.copy(p0.clone().lerp(p1, ease(u))); E.camera.lookAt(t0.clone().lerp(t1, ease(u))); if (fov) { E.camera.fov = fov; E.camera.updateProjectionMatrix(); } }
function setFov(E, f) { if (E.camera.fov !== f) { E.camera.fov = f; E.camera.updateProjectionMatrix(); } }
function nereaInBlock(A, t) {
  const N = A.ner; N.root.position.set(BLOCK.x + 0.05, BLOCK.y - 0.95, BLOCK.z); N.root.rotation.set(0.05, Math.PI / 2, 0); N.root.scale.setScalar(0.95);
  applyPose(N, NP.curled); applyFace(N, { open: 0 }); animateNereaHair(N, 3.0, 0.9);
}
const NSEAT = v3(-5.15, LEDGE, 0.25), KSEAT = v3(-5.6, LEDGE, 0.72);
function nereaInArms(A) {
  const N = A.ner; N.root.scale.setScalar(1);
  N.root.rotation.set(0, Math.PI / 2 + 0.15, 0); N.root.position.copy(NSEAT);
  applyPose(N, NP.limp);
}
function kaiKneel(A, pose = P.kneelCatch) { A.kai.root.position.copy(KSEAT); A.kai.root.rotation.set(0, Math.PI / 2 - 0.35, 0); applyPose(A.kai, pose); }
function kaiWorld(A, part) { const v = new THREE.Vector3(); part.getWorldPosition(v); return v; }
function updateRope(A, show, endPart) {
  A.rope.visible = show; if (!show) return;
  const end = kaiWorld(A, endPart);
  A.rope.geometry.setFromPoints([v3(-8.6, 0.6, 1.0), end]);
}
function common(E, A, T, o = {}) {
  const b = breathAt(T);
  A.mist.update(T, b, 0); A.mist.mat.uniforms.gain.value = o.mistGain ?? 1;
  A.columns.points.visible = !!o.columns; if (o.columns) A.columns.update(T, 1, o.columns);
  A.blockLight.intensity = (o.blockGlow ?? 1) * (4 + 5 * b);
  A.blk.mat.emissiveIntensity = Math.min(1.1, (o.blockGlow ?? 1) * (0.3 + 0.35 * b));
  A.ch.wallMat.roughness = o.wet !== undefined ? lerp(0.92, 0.42, o.wet) : 0.92;
  A.ch.wallMat.metalness = o.wet ? 0.05 * o.wet : 0;
  A.tongue.visible = false; A.handDrops.forEach((d) => (d.visible = false));
  A.drop.visible = false; A.splash.visible = false;
  A.rope.visible = false;
  A.towers.forEach((t) => t.aim(v3(t.root.position.x * 0.2 + Math.sin(T * 0.4 + t.root.position.z) * 30, 0, t.root.position.z * 0.3 + Math.cos(T * 0.3 + t.root.position.x) * 30), 0.7));
  A.key.intensity = 0;
  E.grade.uniforms.uFade.value = 0; E.grade.uniforms.uWhite.value = 0;
  E.grade.uniforms.uTint.value.set(1, 1, 1); E.grade.uniforms.uSat.value = 1;
  setShatter(A.blk, -1); A.blk.cracks.geometry.setDrawRange(0, 0);
  poseSkrip(A.sk, T, {});
  A.kai.scarfTail.a.rotation.x = 0.1 + 0.06 * Math.sin(T * 1.7); A.kai.scarfTail.b.rotation.x = 0.1 * Math.sin(T * 2.1);
  applyFace(A.ner, { open: 0 });
  A.ner.mats.iris.emissiveIntensity = 0.7;
  setFov(E, 35);
  const D = window.DBG || {};
  if (D.nomist) { A.mist.points.visible = false; }
  if (D.b !== undefined) A.blockLight.intensity *= D.b;
  if (D.nobloom !== undefined) E.bloom.strength = 0;
  if (D.nocone) A.towers.forEach((t) => { t.cone.visible = false; t.spot.intensity = 0; });
  if (D.nofog) E.scene.fog.density = 0.0001;
}
const keyAt = (A, p, i) => { A.key.position.copy(p); A.key.intensity = i * 0.12 * (window.DBG?.k ?? 1); };

// ---------- кадры ----------
export const shots = [
  { id: 'intro', dur: 3.5, draw(E, A, t, T, ctx) {
      common(E, A, T); E.grade.uniforms.uFade.value = 1;
      const a = clamp(Math.min(t / 0.6, (3.5 - t) / 0.6));
      drawTitle(ctx, 'СОЛЬ', a, 84, H / 2 - 40);
      drawTitle(ctx, 'Серия 1 «Дыхание» · фрагмент: сцены 7–8 (пилот)', a * 0.9, 24, H / 2 + 40, '#62E4EA', 2);
    } },
  // 7.1 спуск по верёвке
  { id: '7.1', dur: 6, draw(E, A, t, T) {
      common(E, A, T);
      const u = t / 6, y = lerp(-27.5, -37.6, ease(u));
      A.kai.root.position.set(-7.75, y, 1.0); A.kai.root.rotation.set(-0.55, -Math.PI / 2, 0);
      const sway = Math.sin(t * 2.2) * 0.08; applyPose(A.kai, blendPose(P.hang, { ...P.hang, kneeL: 0.6, kneeR: 1.0, hipLx: -0.9, hipRx: -1.15 }, 0.5 + 0.5 * Math.sin(t * 2.2)));
      applyFace(A.kai, { open: 1, brow: -0.4, browIn: 0.6, look: [0, -0.6] });
      A.kai.root.updateMatrixWorld(true); updateRope(A, true, A.kai.armL.hand);
      nereaInBlock(A, T);
      keyAt(A, v3(-4, y + 1.5, 3), 40);
      cam(E, v3(-2.2, y - 1.2 + sway, 4.2), v3(-7.6, y + 0.6, 0.9)); E.grade.uniforms.uFade.value = clamp(1 - t / 0.6);
    } },
  // 7.2 стена дышит, соль начинает блестеть
  { id: '7.2', dur: 5, draw(E, A, t, T) {
      common(E, A, T, { wet: smooth(t / 5) });
      placeKai(A, -4.6, 1.6); A.kai.root.position.y = LEDGE; applyPose(A.kai, P.stand); applyFace(A.kai, { look: [0.4, 0.2] });
      nereaInBlock(A, T);
      camPath(E, v3(4, -33, 9), v3(2.5, -35, 7), v3(-8.5, -36, -2), v3(-8.5, -38, 0), t / 5);
    } },
  // 7.3 раскрытие глыбы
  { id: '7.3', dur: 6, draw(E, A, t, T) {
      common(E, A, T, { wet: 1 });
      placeKai(A, -4.4, 1.8); applyPose(A.kai, P.stand); applyFace(A.kai, { brow: 0.3 });
      nereaInBlock(A, T);
      camPath(E, v3(-2.0, -38.6, 7.5), v3(-2.2, -38.4, 4.6), v3(-4.2, -38.8, 2), v3(-7.4, -38.3, 0), t / 6);
    } },
  // 7.4 «Мама?..»
  { id: '7.4', dur: 3, subs: [[0.4, 2.9, 'Мама?..']], draw(E, A, t, T) {
      common(E, A, T, { wet: 1 });
      placeKai(A, -4.4, 0.9); applyPose(A.kai, P.hopeful); applyFace(A.kai, { brow: 0.6, browIn: 0.4, mouth: t > 0.5 && t < 1.6 ? 0.25 + 0.2 * Math.sin(t * 20) : 0.05, look: [0, 0.05] });
      nereaInBlock(A, T);
      keyAt(A, v3(-5.5, -38.2, 0.9), 14);
      cam(E, v3(-6.2, -38.35 + 0.02 * Math.sin(t), 0.95), v3(-4.4, -38.42, 0.92)); setFov(E, 30);
    } },
  // 7.5 ладонь на глыбе
  { id: '7.5', dur: 5, draw(E, A, t, T) {
      const u = t / 5;
      common(E, A, T, { wet: 1, blockGlow: 1 + smooth(range(t, 2.5, 4.5)) * 1.2 });
      const x = lerp(-4.4, -5.75, ease(range(t, 0, 2.6)));
      placeKai(A, x, 0.7); applyPose(A.kai, blendPose(P.stand, P.reach, ease(range(t, 1.6, 3.0))));
      applyFace(A.kai, { brow: 0.3, browIn: 0.3 });
      nereaInBlock(A, T); keyAt(A, v3(-6.3, -38.4, 1.4), 10 + 40 * smooth(range(t, 2.5, 4.5)));
      camPath(E, v3(-2.0, -38.6, 4.2), v3(-3.0, -38.6, 3.4), v3(-5.6, -38.7, 0.6), v3(-6.6, -38.5, 0.3), u);
    } },
  // 7.6 сквозь кристалл: лицо девушки
  { id: '7.6', dur: 5, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.5, mistGain: 0.1 });
      placeKai(A, -5.75, 0.7); applyPose(A.kai, P.reach);
      nereaInBlock(A, T); A.blk.core.visible = false; A.blockLight.intensity = 0.5; keyAt(A, v3(-5.4, -37.8, 0.6), 6);
      A.blk.mat.opacity = lerp(0.7, 0.3, smooth(t / 4)); A.blk.mat.emissiveIntensity = 0.25;
      const f = v3(); A.ner.face.getWorldPosition(f);
      cam(E, v3(f.x + 1.75 - 0.15 * smooth(t / 5), f.y - 0.08, f.z + 0.12), f); setFov(E, 24);
      E.grade.uniforms.uTint.value.set(0.85, 1.05, 1.05);
    }, after(A) { A.blk.mat.opacity = 0.45; A.blk.core.visible = true; } },
  // 7.7 разочарование → благоговение
  { id: '7.7', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 1.6 });
      placeKai(A, -5.75, 0.7); applyPose(A.kai, P.reach);
      const k = smooth(range(t, 0.8, 2.6));
      applyFace(A.kai, { brow: lerp(-0.3, 0.6, k), browIn: lerp(0.8, 0.2, k), mouth: 0.08 * k, look: [0, 0] });
      nereaInBlock(A, T);
      keyAt(A, v3(-6.6, -38.4, 0.7), 18 + 18 * breathAt(T));
      cam(E, v3(-7.3, -38.5, 1.05), v3(-5.75, -38.42, 0.72)); setFov(E, 30);
    } },
  // 7.8 касание языком
  { id: '7.8', dur: 2, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 1.6 });
      placeKai(A, -5.75, 0.7); applyPose(A.kai, blendPose(P.reach, P.lick, ease(range(t, 0, 0.9))));
      applyFace(A.kai, { open: 0.6, brow: 0.2 });
      A.tongue.visible = t > 0.8 && t < 1.6; A.tongue.scale.z = 1 + 1.5 * Math.sin(clamp((t - 0.8) / 0.8) * Math.PI);
      nereaInBlock(A, T); keyAt(A, v3(-6.4, -38.2, 2), 20);
      cam(E, v3(-6.2, -38.35, 2.4), v3(-6.25, -38.4, 0.6)); setFov(E, 26);
    } },
  // 7.9 видение
  { id: '7.9', dur: 4, draw(E, A, t, T) {
      common(E, A, T);
      A.vis.update(t);
      cam(E, v3(0, 2000 + Math.sin(t * 7) * 0.3, 6), v3(0, 2000, -40)); setFov(E, 60);
      E.grade.uniforms.uTint.value.set(0.8, 1.1, 1.1);
      E.grade.uniforms.uWhite.value = clamp((t - 3.6) / 0.4);
      E.grade.uniforms.uFade.value = 0;
    } },
  // 7.10 отброшен на уступ
  { id: '7.10', dur: 3, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 1.8 });
      const k = ease(range(t, 0, 0.6));
      placeKai(A, lerp(-5.75, -4.2, k), 0.7); applyPose(A.kai, blendPose(P.lick, P.fallen, k));
      applyFace(A.kai, { open: 1, brow: 0.8, mouth: 0.35 * Math.max(0, Math.sin(t * 4)) });
      nereaInBlock(A, T); keyAt(A, v3(-4.5, -38.5, 2.5), 20);
      cam(E, v3(-2.4, -39.0, 3.6), v3(-4.6, -39.4, 0.6));
      E.grade.uniforms.uWhite.value = clamp(0.7 - t * 1.5);
    } },
  // 7.11 трещины бегут по кристаллу
  { id: '7.11', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 1.6 });
      placeKai(A, -4.2, 0.7); applyPose(A.kai, P.fallen);
      nereaInBlock(A, T);
      A.blk.cracks.geometry.setDrawRange(0, Math.floor(A.blk.crackCount * ease(range(t, 0.2, 3.8)) / 2) * 2);
      camPath(E, v3(-4.6, -38.2, 2.6), v3(-4.9, -38.25, 2.2), v3(-7.0, -38.4, 0.4), v3(-7.1, -38.4, 0.4), t / 4);
    } },
  // 7.12 КАПЛЯ — ключевой кадр
  { id: '7.12', dur: 6, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 1.4, mistGain: 0.5 });
      placeKai(A, -4.2, 0.7); applyPose(A.kai, P.fallen);
      nereaInBlock(A, T); A.blk.cracks.geometry.setDrawRange(0, A.blk.crackCount);
      const tip = v3(-6.62, -39.45, 0.62), ground = LEDGE + 0.03;
      A.drop.visible = true;
      if (t < 3.2) { const g = smooth(t / 3.2); A.drop.position.copy(tip).add(v3(0, -0.02 * g, 0)); A.drop.scale.set(0.3 + 0.7 * g, 0.3 + 0.9 * g, 0.3 + 0.7 * g); }
      else { const f = (t - 3.2); const y = tip.y - 0.02 - 0.9 * f * f; A.drop.position.set(tip.x, Math.max(ground, y), tip.z); A.drop.scale.set(0.9, 1.3, 0.9); if (y < ground) A.drop.visible = false; }
      const hitT = 3.2 + Math.sqrt((tip.y - 0.02 - ground) / 0.9);
      if (t > hitT) { const k = t - hitT; A.splash.visible = true; A.splash.position.set(tip.x, ground, tip.z); A.splash.scale.setScalar(1 + k * 3); A.splash.material.opacity = clamp(1 - k / 1.4); }
      keyAt(A, v3(-6.2, -39.2, 1.3), 6);
      cam(E, v3(tip.x + 0.75, ground + 0.3, tip.z + 0.85), v3(tip.x, ground + 0.24, tip.z)); setFov(E, 30);
    } },
  // 7.13 глыба разлетается
  { id: '7.13', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 2.2 });
      placeKai(A, -4.2, 0.7); applyPose(A.kai, P.fallen); applyFace(A.kai, { brow: 0.9, open: 1 });
      const k = t * 0.45; setShatter(A.blk, k + 0.001);
      const N = A.ner, f = ease(range(t, 0.6, 4));
      N.root.scale.setScalar(1); N.root.position.set(lerp(-7.5, -6.0, f), lerp(-39.15, -39.6, f), lerp(0, 0.1, f)); N.root.rotation.set(lerp(0.05, 0.9, f), Math.PI / 2, 0);
      applyPose(N, blendPose(NP.curled, NP.fall, f)); animateNereaHair(N, 3.0 + t * 0.3, 0.9);
      A.blockLight.intensity = 30 * clamp(1 - t / 2.5) + 4;
      E.grade.uniforms.uWhite.value = clamp(0.35 - t);
      camPath(E, v3(-3.4, -38.9, 3.8), v3(-3.0, -38.9, 4.6), v3(-7.0, -38.6, 0.2), v3(-6.5, -38.8, 0.2), t / 4);
    } },
  // 7.14 Кай подхватывает
  { id: '7.14', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      const k = ease(range(t, 0, 1.4));
      A.kai.root.position.set(lerp(-4.2, KSEAT.x, k), LEDGE, lerp(0.7, KSEAT.z, k)); A.kai.root.rotation.set(0, lerp(-Math.PI / 2, Math.PI / 2 - 0.35, k), 0);
      applyPose(A.kai, blendPose(P.fallen, P.kneelCatch, k)); applyFace(A.kai, { brow: 0.7, open: 1 });
      const N = A.ner; const f = ease(range(t, 0.3, 1.6));
      if (f < 1) { N.root.position.set(lerp(-6.0, NSEAT.x, f), lerp(-39.6, LEDGE, f), lerp(0.1, NSEAT.z, f)); N.root.rotation.set(lerp(0.9, 0, f), Math.PI / 2 + 0.15 * f, 0); applyPose(N, blendPose(NP.fall, NP.limp, f)); }
      else nereaInArms(A);
      animateNereaHair(A.ner, 3.3, 0.6);
      keyAt(A, v3(-3.6, -38.6, 0.9), 24);
      cam(E, v3(-2.4, -39.0, 1.6), v3(-5.3, -39.4, 0.4));
    } },
  // 7.15 мокрые ладони
  { id: '7.15', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      kaiKneel(A, P.kneelHands); A.handDrops.forEach((d) => (d.visible = true));
      A.kai.armL.hand.rotation.set(-0.6 + 0.2 * Math.sin(t), 0.6 * Math.sin(t * 0.7), 0); A.kai.armR.hand.rotation.set(-0.6, -0.5 * Math.sin(t * 0.7), 0);
      nereaInArms(A); animateNereaHair(A.ner, 3.3, 0.4);
      const hc = kaiWorld(A, A.kai.armL.hand).add(kaiWorld(A, A.kai.armR.hand)).multiplyScalar(0.5);
      keyAt(A, hc.clone().add(v3(0.6, 0.4, 0.6)), 6);
      const hd = kaiWorld(A, A.kai.head); cam(E, hc.clone().add(v3(0.55, 0.05, -0.12)), hc.clone().lerp(hd, 0.25)); setFov(E, 34);
    }, after(A) { A.kai.armL.hand.rotation.set(0, 0, 0); A.kai.armR.hand.rotation.set(0, 0, 0); } },
  // 7.16 вдох — и вся Впадина выдыхает
  { id: '7.16', dur: 5, draw(E, A, t, T) {
      const burst = smooth(range(t, 1.2, 3));
      common(E, A, T, { wet: 1, blockGlow: 0.6, columns: burst, mistGain: 1 + burst });
      setShatter(A.blk, 3.0); kaiKneel(A); nereaInArms(A);
      A.deep.intensity = 15000 * (1 + burst * 1.5);
      camPath(E, v3(10, -62, 40), v3(9, -48, 46), v3(-4, -36, 0), v3(-2, -22, 0), t / 5); setFov(E, 40);
    }, after(A) { A.deep.intensity = 15000; } },
  // 7.17 глаза открываются
  { id: '7.17', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      kaiKneel(A); nereaInArms(A);
      animateNereaHair(A.ner, T, 0.3);
      const open = smooth(range(t, 0.8, 2.6)); applyFace(A.ner, { open, look: [0, 0.3] });
      A.ner.mats.iris.emissiveIntensity = 0.2 + 0.8 * open;
      const f = v3(); A.ner.face.getWorldPosition(f);
      keyAt(A, f.clone().add(v3(0.5, 0.4, 0.3)), 5);
      setFov(E, 28); cam(E, f.clone().add(v3(0.62 - 0.08 * smooth(t / 4), 0.04, 0.12)), f);
    } },
  // 7.18 «Ауа…» — «…Что?»
  { id: '7.18', dur: 4, subs: [[0.3, 1.9, 'Ауа…'], [2.2, 3.9, '…Что?']], draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      kaiKneel(A);
      applyFace(A.kai, { brow: 0.8, open: t > 3.0 && t < 3.15 ? 0.1 : 1, mouth: t > 2.3 && t < 3 ? 0.3 : 0.04 });
      nereaInArms(A); applyFace(A.ner, { open: 1, look: [0, 0.4], mouth: t > 0.4 && t < 1.7 ? 0.25 + 0.1 * Math.sin(t * 9) : 0 });
      animateNereaHair(A.ner, T, smooth(range(t, 0, 4)));
      A.ner.mats.iris.emissiveIntensity = 1.0;
            keyAt(A, v3(-3.8, -38.4, 0.6), 14); cam(E, v3(-3.55, -39.05, 0.75), v3(-5.35, -39.25, 0.5)); setFov(E, 34);
    } },
  // 7.19 Скрип кланяется на краю
  { id: '7.19', dur: 3, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      kaiKneel(A); nereaInArms(A);
      poseSkrip(A.sk, T, { bow: smooth(range(t, 0.3, 2.2)), eyes: 1, eyeTilt: 0.6 });
      keyAt(A, v3(-9.5, 3, 4), 120);
      cam(E, v3(-6.2, -1.2, 5.5), v3(-12.0, 1.0, 1.5)); setFov(E, 32);
    } },
  // 8.1 прожекторы сходятся
  { id: '8.1', dur: 5, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      kaiKneel(A); nereaInArms(A); animateNereaHair(A.ner, T, 1);
      const k = ease(range(t, 0.3, 3.2)), tgt = v3(-5.0, LEDGE, 0.3);
      A.towers.forEach((tw, i) => { const free = v3(tw.root.position.x * 0.3, 0, tw.root.position.z * 0.4 + 20 * Math.sin(T * 0.4 + i)); tw.aim(free.lerp(tgt, k), 0.7 + 0.5 * k, 0.6); });
      keyAt(A, v3(-4.5, -30, 2), 120 * k);
      cam(E, v3(7, -31, 20), v3(-5, -38.5, 0.3)); setFov(E, 40);
    } },
  // 8.2 Кай поднимает её, смотрит в свет
  { id: '8.2', dur: 4, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      const tgt = v3(-5.0, LEDGE, 0.3); A.towers.forEach((tw) => tw.aim(tgt, 1.2, 0.5));
      placeKai(A, -4.8, 0.6, Math.PI / 2); applyPose(A.kai, P.support); applyFace(A.kai, { open: 0.45, brow: -0.6, browIn: 0.7, look: [0, 0.6] });
      const N = A.ner; N.root.scale.setScalar(1); N.root.position.set(-4.85, LEDGE, 0.0); N.root.rotation.set(0, Math.PI / 2, 0);
      applyPose(N, NP.lean); applyFace(N, { open: 0.7, look: [0, 0.5] }); animateNereaHair(N, T, 1);
      keyAt(A, v3(-3.0, -36.5, 0.3), 40);
      cam(E, v3(-2.1, -38.9 + 0.1 * t / 4, 0.35), v3(-4.8, -38.45, 0.3)); setFov(E, 36);
    } },
  // 8.3 сверху: две фигурки в перекрестье лучей
  { id: '8.3', dur: 5, draw(E, A, t, T) {
      common(E, A, T, { wet: 1, blockGlow: 0.6 }); setShatter(A.blk, 3.0);
      const tgt = v3(-5.0, LEDGE, 0.3); A.towers.forEach((tw) => tw.aim(tgt, 1.3, 0.18));
      placeKai(A, -4.8, 0.6, Math.PI / 2); applyPose(A.kai, P.support);
      const N = A.ner; N.root.position.set(-4.85, LEDGE, 0.0); N.root.rotation.set(0, Math.PI / 2, 0); applyPose(N, NP.lean);
      keyAt(A, v3(-4.5, -30, 1), 150);
      E.camera.up.set(1, 0, 0);
      cam(E, v3(-3.0, lerp(-22, 30, ease(t / 5)), 1.0), v3(-4.6, LEDGE, 0.3)); setFov(E, 40);
      E.camera.up.set(0, 1, 0);
      E.grade.uniforms.uFade.value = clamp((t - 4.6) / 0.4);
    } },
  // 8.4 тьма, удар сердца, счётчик
  { id: '8.4', dur: 6, draw(E, A, t, T, ctx) {
      common(E, A, T); E.grade.uniforms.uFade.value = 1;
      const a = clamp(Math.min((t - 1.8) / 0.8, (6 - t) / 0.8));
      drawTitle(ctx, 'ДО ПРИЛИВА: 39 ДНЕЙ', a, 46, H / 2, '#62E4EA', 10);
    } },
];
