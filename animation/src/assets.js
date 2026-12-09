// Ассеты «СОЛЬ»: материалы, персонажи (процедурные модели), окружение.
import * as THREE from 'three';
import { rng, fbm, noise3, clamp, lerp } from './engine.js';

export const C = {
  salt: '#ECE7DE', bone: '#E6DCCB', ochre: '#B79A72', rust: '#8B4A2F', indigo: '#121A31',
  cyan: '#62E4EA', turq: '#0FA6A0', scarf: '#9E3B26', lavender: '#9C98AA',
};
const M = (color, rough = 0.85, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });

// ---------- текстуры ----------
export function softDotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function hexGlowTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, S, S);
  const r = 32, hw = Math.sqrt(3) * r; const R = rng(7);
  for (let row = -1; row < S / (1.5 * r) + 2; row++) for (let col = -1; col < S / hw + 2; col++) {
    const cx = col * hw + (row % 2) * hw / 2, cy = row * 1.5 * r;
    const b = 0.25 + R() * 0.75;
    g.beginPath();
    for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(cx + r * 0.94 * Math.cos(a), cy + r * 0.94 * Math.sin(a)); }
    g.closePath();
    g.fillStyle = `rgba(40,150,160,${0.08 + 0.12 * b})`; g.fill();
    g.strokeStyle = `rgba(120,235,240,${0.35 + 0.6 * b})`; g.lineWidth = 2.2; g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function sailTexture() {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#8E9BA6'; g.fillRect(0, 0, S, S);
  const R = rng(3);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.05})`; g.fillRect(R() * S, R() * S, 1, 2); }
  g.strokeStyle = 'rgba(185,205,215,0.55)'; g.lineWidth = 2.5;
  for (let k = 0; k < 6; k++) {
    const cx = 30 + (k % 3) * 95, cy = 60 + Math.floor(k / 3) * 120;
    g.beginPath();
    for (let a = 0; a < 14; a += 0.1) { const rr = 2 + a * 2.4; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- гуманоид ----------
function mesh(geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scl); parent.add(m); return m;
}
const grp = (parent, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; };

export function makeHumanoid(o) {
  const s = o.h / 1.72;
  const skin = M(o.skin, 0.55, o.skinEmissive ? { emissive: o.skinEmissive, emissiveIntensity: o.skinEmissiveI || 0.2 } : {});
  const shirt = o.shirtMat || M(o.shirt, 0.92), pants = M(o.pants, 0.92), shoe = M(o.shoes || '#5c4330', 0.8);
  const root = new THREE.Group();
  const hips = grp(root, [0, 0.92 * s, 0]);
  mesh(new THREE.SphereGeometry(0.14 * s, 20, 14), pants, hips, [0, 0.01, 0], [0, 0, 0], [1.0, 0.62, 0.72]);
  const spine = grp(hips, [0, 0.05 * s, 0]);
  const tp = [[0.001, -0.02], [0.13, 0.0], [0.135, 0.06], [0.125, 0.14], [0.135, 0.24], [0.155, 0.33], [0.15, 0.38], [0.11, 0.42], [0.05, 0.445], [0.001, 0.45]].map(([r, y]) => new THREE.Vector2(r * s * (o.female && y > 0.2 && y < 0.36 ? 0.95 : 1), y * s));
  const torso = mesh(new THREE.LatheGeometry(tp, 28), shirt, spine, [0, -0.02 * s, 0], [0, 0, 0], [o.female ? 1.05 : 1.18, 1, 0.74]);
  const neck = grp(spine, [0, 0.43 * s, 0]);
  mesh(new THREE.CylinderGeometry(0.045 * s, 0.055 * s, 0.12 * s, 12), skin, neck, [0, 0.04 * s, 0]);
  const head = grp(neck, [0, 0.1 * s, 0]);
  const hr = 0.128 * s * (o.headScale || 1.08);
  mesh(new THREE.SphereGeometry(hr, 32, 24), skin, head, [0, hr * 0.85, 0], [0, 0, 0], [0.9, 1.08, 0.97]);
  // лицо
  const face = grp(head, [0, hr * 0.85, 0]);
  const white = M('#F2EFE8', 0.3), irisM = o.irisMat || M(o.iris || '#4a3b30', 0.25), pupil = M('#0b0b0d', 0.2);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eg = grp(face, [sx * 0.047 * s, 0.006 * s, hr * 0.78]);
    mesh(new THREE.SphereGeometry(0.033 * s, 20, 16), white, eg, [0, 0, 0], [0, 0, 0], [1, 0.92, 0.75]);
    const look = grp(eg, [0, 0, 0]);
    mesh(new THREE.SphereGeometry(0.021 * s * (o.irisScale || 1), 20, 14), irisM, look, [0, 0, 0.017 * s], [0, 0, 0], [1, 1, 0.45]);
    mesh(new THREE.SphereGeometry(0.0095 * s, 12, 8), pupil, look, [0, 0, 0.0255 * s], [0, 0, 0], [1, 1, 0.4]);
    mesh(new THREE.SphereGeometry(0.0035 * s, 8, 6), M('#ffffff', 0.1, { emissive: '#ffffff', emissiveIntensity: 0.12 }), look, [0.007 * s, 0.008 * s, 0.028 * s]);
    const lid = mesh(new THREE.SphereGeometry(0.035 * s, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), skin, eg, [0, 0.001, 0.001], [0, 0, 0], [1, 0.05, 0.82]);
    mesh(new THREE.TorusGeometry(0.031 * s, 0.0035 * s, 6, 20, Math.PI), M('#1a1210', 0.8), eg, [0, 0.002 * s, 0.012 * s], [0.25, 0, 0], [1, 0.95, 1]);
    const brow = mesh(new THREE.BoxGeometry(0.06 * s, 0.013 * s, 0.014 * s), M(o.brow || '#1d1611', 0.9), face, [sx * 0.048 * s, 0.05 * s, hr * 0.86]);
    eyes.push({ g: eg, look, lid, brow, sx });
  }
  mesh(new THREE.CapsuleGeometry(0.011 * s, 0.03 * s, 4, 8), skin, face, [0, -0.022 * s, hr * 0.95], [0.35, 0, 0], [1, 1, 1]);
  mesh(new THREE.SphereGeometry(0.014 * s, 10, 8), skin, face, [0, -0.04 * s, hr * 0.96], [0, 0, 0], [1.2, 0.8, 0.9]);
  const mouth = mesh(new THREE.CapsuleGeometry(0.0045 * s, 0.035 * s, 4, 8), M(o.lip || '#5a2e27', 0.6), face, [0, -0.07 * s, hr * 0.86], [0, 0, Math.PI / 2]);
  for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.026 * s, 10, 8), skin, face, [sx * hr * 0.9, -0.005 * s, -0.01], [0, 0, 0], [0.35, 1, 0.65]);
  // руки
  const arm = (sx) => {
    const sh = grp(spine, [sx * 0.2 * s, 0.37 * s, 0]);
    mesh(new THREE.SphereGeometry(0.058 * s, 12, 10), shirt, sh);
    mesh(new THREE.CapsuleGeometry(0.048 * s, 0.17 * s, 6, 12), shirt, sh, [0, -0.13 * s, 0]);
    const el = grp(sh, [0, -0.27 * s, 0]);
    mesh(new THREE.CapsuleGeometry(0.041 * s, 0.16 * s, 6, 12), o.sleeveLong ? shirt : skin, el, [0, -0.12 * s, 0]);
    const hand = grp(el, [0, -0.25 * s, 0]);
    mesh(new THREE.SphereGeometry(0.047 * s, 12, 10), o.gloves ? M('#F4F2EE', 0.6) : skin, hand, [0, -0.02 * s, 0], [0, 0, 0], [0.8, 1.15, 0.55]);
    return { sh, el, hand };
  };
  const leg = (sx) => {
    const hp = grp(hips, [sx * 0.085 * s, -0.03 * s, 0]);
    mesh(new THREE.CapsuleGeometry(0.068 * s, 0.28 * s, 6, 12), pants, hp, [0, -0.21 * s, 0]);
    const kn = grp(hp, [0, -0.43 * s, 0]);
    mesh(new THREE.CapsuleGeometry(0.054 * s, 0.29 * s, 6, 12), o.wraps ? M(o.wraps, 0.95) : (o.bareLegs ? skin : pants), kn, [0, -0.2 * s, 0]);
    const an = grp(kn, [0, -0.42 * s, 0]);
    mesh(new THREE.BoxGeometry(0.085 * s, 0.05 * s, 0.2 * s), o.barefoot ? skin : shoe, an, [0, -0.02 * s, 0.045 * s]);
    return { hip: hp, knee: kn, ankle: an };
  };
  const H = { root, hips, spine, neck, head, face, eyes, mouth, torso, s, hr,
    armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1), mats: { skin, shirt, pants } };
  return H;
}

// Позы: объект с углами (радианы). Отсутствующие ключи = 0.
const POSE_KEYS = ['hipsY', 'hipsZ', 'hipsRX', 'spine', 'spineY', 'spineZ', 'neck', 'neckY', 'neckZ', 'head', 'headY', 'headZ',
  'shLx', 'shLy', 'shLz', 'elL', 'shRx', 'shRy', 'shRz', 'elR', 'hipLx', 'hipLz', 'kneeL', 'hipRx', 'hipRz', 'kneeR', 'ankL', 'ankR'];
export function blendPose(a, b, t) { const o = {}; for (const k of POSE_KEYS) o[k] = lerp(a[k] || 0, b[k] || 0, t); return o; }
export function applyPose(H, p) {
  const s = H.s;
  H.hips.position.y = 0.92 * s + (p.hipsY || 0); H.hips.position.z = p.hipsZ || 0; H.hips.rotation.x = p.hipsRX || 0;
  H.spine.rotation.set(p.spine || 0, p.spineY || 0, p.spineZ || 0);
  H.neck.rotation.set(p.neck || 0, p.neckY || 0, p.neckZ || 0);
  H.head.rotation.set(p.head || 0, p.headY || 0, p.headZ || 0);
  H.armL.sh.rotation.set(p.shLx || 0, p.shLy || 0, p.shLz || 0); H.armL.el.rotation.x = p.elL || 0;
  H.armR.sh.rotation.set(p.shRx || 0, p.shRy || 0, p.shRz || 0); H.armR.el.rotation.x = p.elR || 0;
  H.legL.hip.rotation.set(p.hipLx || 0, 0, p.hipLz || 0); H.legL.knee.rotation.x = p.kneeL || 0;
  H.legR.hip.rotation.set(p.hipRx || 0, 0, p.hipRz || 0); H.legR.knee.rotation.x = p.kneeR || 0;
  H.legL.ankle.rotation.x = p.ankL || 0; H.legR.ankle.rotation.x = p.ankR || 0;
}
// Мимика: brow (-1 хмурый .. 1 удивлён), open (0..1 глаза), mouth (0..1 открыт), look [x,y]
export function applyFace(H, f) {
  const s = H.s;
  for (const e of H.eyes) {
    const open = f.open ?? 1;
    e.lid.scale.y = lerp(1.0, 0.05, open);
    e.lid.rotation.x = 0;
    e.look.rotation.set(-(f.look?.[1] || 0) * 0.5, (f.look?.[0] || 0) * 0.6, 0);
    const b = f.brow || 0;
    e.brow.position.y = (0.05 + b * 0.012) * s;
    e.brow.rotation.z = e.sx * (-(f.browIn || 0) * 0.35 + b * 0.1);
  }
  H.mouth.scale.set(1 + (f.mouth || 0) * 3, 1 - (f.mouth || 0) * 0.3, 1);
  H.mouth.rotation.z = Math.PI / 2 + (f.smirk || 0);
}

// ---------- КАЙ ----------
export function makeKai() {
  const H = makeHumanoid({ h: 1.72, skin: '#B07D57', shirt: '#D9C7A6', pants: '#A98552', wraps: '#E2D8C6', iris: '#6E5A48', brow: '#141010', lip: '#7a4636' });
  const R = rng(11);
  const hairM = M('#16130f', 0.8), tipM = M('#CFC9BE', 0.95);
  const hair = grp(H.head, [0, H.hr * 0.85, 0]);
  for (let i = 0; i < 70; i++) {
    const th = R() * Math.PI * 2, ph = 0.15 + R() * 1.25; // от макушки вниз
    const front = Math.cos(th) > 0.55 && ph > 0.7; if (front && ph > 0.95) continue; // открыть лицо
    const dir = new THREE.Vector3(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th));
    const len = (0.07 + R() * 0.06) * (front ? 0.7 : 1);
    const g = new THREE.Group(); g.position.copy(dir.clone().multiplyScalar(H.hr * 0.93)).multiply(new THREE.Vector3(0.9, 1.08, 0.97));
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().add(new THREE.Vector3(0, -0.5 - R() * 0.4, 0)).normalize());
    mesh(new THREE.ConeGeometry(0.03, len, 6), hairM, g, [0, len / 2, 0]);
    mesh(new THREE.ConeGeometry(0.012, len * 0.35, 5), tipM, g, [0, len * 0.95, 0]);
    hair.add(g);
  }
  mesh(new THREE.SphereGeometry(H.hr * 1.0, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM, hair, [0, 0.005, -0.008], [-0.25, 0, 0], [0.93, 1.1, 1.0]);
  // шрам: зазубрина в ЛЕВОЙ брови (персонаж смотрит в +z → его левая сторона = +x)
  const browL = H.eyes.find(e => e.sx === 1).brow;
  mesh(new THREE.BoxGeometry(0.009, 0.02, 0.02), H.mats.skin, browL, [0.006, 0, 0.002]);
  // очки на лбу
  const brass = M('#A8823E', 0.35, { metalness: 0.7 }), lens = M('#3E5257', 0.2, { metalness: 0.5 });
  const gog = grp(H.head, [0, H.hr * 1.72, H.hr * 0.55]); gog.rotation.x = -0.75;
  for (const sx of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 16), brass, gog, [sx * 0.042, 0, 0], [Math.PI / 2, 0, 0]);
    mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.032, 16), lens, gog, [sx * 0.042, 0, 0.002], [Math.PI / 2, 0, 0]);
  }
  mesh(new THREE.TorusGeometry(H.hr * 1.0, 0.008, 6, 32), M('#4a3526', 0.9), H.head, [0, H.hr * 1.25, 0], [Math.PI / 2 - 0.35, 0, 0], [0.95, 1.05, 1]);
  // шарф матери
  const scarfM = M(C.scarf, 0.95);
  mesh(new THREE.TorusGeometry(0.085, 0.035, 10, 24), scarfM, H.neck, [0, 0.0, 0.0], [Math.PI / 2, 0, 0], [1.1, 1, 1]);
  const tail = grp(H.spine, [0.06, 0.41, 0.1]);
  const tailA = grp(tail); mesh(new THREE.BoxGeometry(0.07, 0.18, 0.018), scarfM, tailA, [0, -0.09, 0]);
  const tailB = grp(tailA, [0, -0.18, 0]); mesh(new THREE.BoxGeometry(0.068, 0.14, 0.016), scarfM, tailB, [0, -0.07, 0]);
  // пояс, мешочек
  mesh(new THREE.TorusGeometry(0.17, 0.018, 6, 24), M('#5a3c27', 0.8), H.hips, [0, 0.03, 0], [Math.PI / 2, 0, 0], [1.05, 0.82, 1]);
  mesh(new THREE.BoxGeometry(0.07, 0.08, 0.04), M('#8a8780', 0.95), H.hips, [0.13, -0.02, 0.1]);
  // соль на костяшках
  for (const a of [H.armL, H.armR]) mesh(new THREE.SphereGeometry(0.03, 8, 6), M('#F7F5F0', 0.95), a.hand, [0, -0.04, 0.025], [0, 0, 0], [1, 0.5, 0.4]);
  H.scarfTail = { a: tailA, b: tailB };
  return H;
}

// ---------- НЕРЕЯ ----------
export function makeNerea() {
  const sail = sailTexture();
  const dressM = new THREE.MeshStandardMaterial({ color: '#B6C3CC', map: sail, roughness: 0.9, side: THREE.DoubleSide });
  const irisM = new THREE.MeshStandardMaterial({ color: C.turq, emissive: '#0FA6A0', emissiveIntensity: 0.8, roughness: 0.05 });
  const H = makeHumanoid({ h: 1.65, female: true, skin: '#E9E4E2', skinEmissive: '#2FB8B0', skinEmissiveI: 0.22, shirtMat: dressM, pants: '#AEBBC4',
    bareLegs: true, barefoot: true, irisMat: irisM, irisScale: 1.25, brow: '#5d7b80', lip: '#B8888A', headScale: 1.1 });
  H.mats.iris = irisM;
  // платье-парус (от груди до колен)
  const pts = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(0.15 + 0.13 * t + 0.03 * Math.sin(t * 9), 0.42 - t * 0.78)); }
  const dress = mesh(new THREE.LatheGeometry(pts, 28), dressM, H.hips, [0, 0.02, 0], [0, 0, 0], [1, 1, 0.82]);
  mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 24), M('#9C8A6A', 0.9), H.spine, [0, 0.12, 0], [Math.PI / 2, 0, 0], [1.05, 0.8, 1]);
  H.dress = dress;
  // волосы: пряди-цепочки, «плавают как под водой»
  const hairM = new THREE.MeshStandardMaterial({ color: '#0E2C33', roughness: 0.25, metalness: 0.1, emissive: '#06363A', emissiveIntensity: 0.35 });
  const R = rng(21);
  const strands = [];
  const hroot = grp(H.head, [0, H.hr * 0.85, 0]);
  mesh(new THREE.SphereGeometry(H.hr * 1.03, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.6), hairM, hroot, [0, 0.01, -0.012], [-0.3, 0, 0], [0.94, 1.1, 1.0]);
  for (let i = 0; i < 22; i++) {
    const th = Math.PI * 0.55 + (i / 21) * Math.PI * 0.9 + (R() - 0.5) * 0.1; // сзади и по бокам
    const base = grp(hroot, [Math.sin(th) * H.hr * 0.85, H.hr * (0.35 - R() * 0.3), Math.cos(th) * H.hr * 0.85]);
    base.rotation.y = th;
    const segs = []; let parent = base;
    const n = 8, len = 0.075 + R() * 0.02;
    for (let k = 0; k < n; k++) {
      const g = grp(parent, [0, k === 0 ? 0 : -len, 0]);
      mesh(new THREE.CapsuleGeometry(0.022 * (1 - k / n * 0.6), len, 4, 8), hairM, g, [0, -len / 2, 0]);
      segs.push(g); parent = g;
    }
    strands.push({ segs, ph: R() * 6.28, base });
  }
  H.hair = { strands, float: 1 };
  return H;
}
export function animateNereaHair(N, t, float = 1, gravityDir = 0) {
  for (const st of N.hair.strands) st.segs.forEach((g, k) => {
    const w = Math.sin(t * 0.7 + st.ph + k * 0.55);
    g.rotation.x = (k === 0 ? 0.35 + 0.25 * float : 0) + float * (0.22 * w) - (1 - float) * 0.02 + gravityDir;
    g.rotation.z = float * 0.16 * Math.cos(t * 0.5 + st.ph * 1.3 + k * 0.4);
  });
}

// ---------- СКРИП ----------
export function makeSkrip() {
  const root = new THREE.Group();
  const body = grp(root, [0, 0.75, 0]);
  const shell = M('#A65A3C', 0.7), under = M('#D8B79A', 0.85), band = M('#6b5a4c', 0.4, { metalness: 0.75 }), barn = M('#D9D3C4', 0.9);
  mesh(new THREE.SphereGeometry(0.75, 36, 20), shell, body, [0, 0, 0], [0, 0, 0], [1, 0.42, 0.78]);
  mesh(new THREE.SphereGeometry(0.72, 28, 12), under, body, [0, -0.05, 0], [0, 0, 0], [0.97, 0.3, 0.74]);
  const R = rng(5);
  for (let i = 0; i < 34; i++) {
    const a = R() * Math.PI * 2, r = 0.2 + R() * 0.5;
    const x = Math.cos(a) * r, z = Math.sin(a) * r * 0.75, y = 0.42 * 0.75 * Math.sqrt(Math.max(0, 1 - (r / 0.75) ** 2)) + 0.01;
    mesh(new THREE.ConeGeometry(0.035 + R() * 0.03, 0.05, 7), barn, body, [x, y, z], [R() * 0.4, 0, R() * 0.4]);
  }
  // седло — лодочное сиденье
  mesh(new THREE.BoxGeometry(0.5, 0.07, 0.36), M('#7a5235', 0.8), body, [0, 0.33, -0.05]);
  mesh(new THREE.BoxGeometry(0.5, 0.3, 0.06), M('#7a5235', 0.8), body, [0, 0.45, -0.22]);
  // глаза на стебельках
  const eyeM = new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.04, metalness: 0.2 });
  const stalks = [];
  for (const sx of [-1, 1]) {
    const st = grp(body, [sx * 0.15, 0.18, 0.5]);
    mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.32, 8), under, st, [0, 0.16, 0]);
    const ey = grp(st, [0, 0.34, 0]); mesh(new THREE.SphereGeometry(0.06, 16, 12), eyeM, ey);
    mesh(new THREE.SphereGeometry(0.014, 8, 6), M('#ffffff', 0.1, { emissive: '#ffffff', emissiveIntensity: 0.6 }), ey, [0.02 * sx, 0.025, 0.05]);
    stalks.push(st);
  }
  // ноги: по 3 с каждой стороны
  const legs = [];
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) {
    const L = grp(body, [sx * 0.55, -0.05, 0.25 - i * 0.28]); L.rotation.y = sx * (0.25 - i * 0.25) + (sx < 0 ? Math.PI : 0);
    const up = grp(L); up.rotation.z = 0.7;
    mesh(new THREE.CapsuleGeometry(0.05, 0.42, 4, 8), shell, up, [0.24, 0, 0], [0, 0, Math.PI / 2]);
    const low = grp(up, [0.48, 0, 0]); low.rotation.z = -1.9;
    mesh(new THREE.CapsuleGeometry(0.04, 0.55, 4, 8), shell, low, [0.3, 0, 0], [0, 0, Math.PI / 2]);
    legs.push({ L, up, low, sx, i });
  }
  // клешни: правая (персонажа) большая с бандажом. Краб смотрит в +z → правая сторона = -x
  const claws = {};
  for (const sx of [-1, 1]) {
    const big = sx === -1, k = big ? 1.6 : 0.9;
    const arm = grp(body, [sx * 0.42, 0.0, 0.48]); arm.rotation.set(0.3, 0, 0);
    mesh(new THREE.CapsuleGeometry(0.06 * k, 0.25 * k, 4, 8), shell, arm, [0, 0, 0.18 * k], [Math.PI / 2, 0, 0]);
    const hand = grp(arm, [0, 0, 0.38 * k]);
    mesh(new THREE.SphereGeometry(0.11 * k, 16, 12), shell, hand, [0, 0, 0.06 * k], [0, 0, 0], [0.8, 0.7, 1.2]);
    const pinA = mesh(new THREE.ConeGeometry(0.05 * k, 0.22 * k, 8), shell, hand, [0, 0.04 * k, 0.24 * k], [Math.PI / 2, 0, 0]);
    const pinB = grp(hand, [0, -0.04 * k, 0.12 * k]);
    mesh(new THREE.ConeGeometry(0.04 * k, 0.18 * k, 8), shell, pinB, [0, 0, 0.09 * k], [Math.PI / 2, 0, 0]);
    if (big) mesh(new THREE.TorusGeometry(0.1 * k, 0.022, 8, 20), band, hand, [0, 0, 0.0], [0, 0, 0], [0.85, 0.75, 1]);
    claws[big ? 'R' : 'L'] = { arm, hand, pinB };
  }
  return { root, body, stalks, legs, claws };
}
export function poseSkrip(S, t, o = {}) {
  const bow = o.bow || 0, walk = o.walk || 0, eyes = o.eyes ?? 1, tuck = o.tuck || 0;
  S.body.position.y = 0.75 - bow * 0.25 - tuck * 0.35 + Math.sin(t * 9) * 0.02 * walk;
  S.body.rotation.x = bow * 0.35;
  S.stalks.forEach((st, i) => { st.scale.y = Math.max(0.05, eyes); st.rotation.z = (i ? -1 : 1) * (0.15 + 0.1 * Math.sin(t * 1.3 + i)) + (o.look || 0); st.rotation.x = (o.eyeTilt || 0); });
  S.legs.forEach((l) => { const ph = t * 9 + l.i * 2.1 + (l.sx > 0 ? Math.PI : 0); l.up.rotation.z = 0.7 + walk * 0.25 * Math.sin(ph) - tuck * 0.5 + bow * 0.2; l.L.rotation.x = walk * 0.2 * Math.cos(ph); });
  for (const k of ['L', 'R']) { const c = S.claws[k]; c.arm.rotation.x = 0.3 + bow * 0.9 + tuck * 0.6 + (o.clawUp || 0); c.pinB.rotation.x = 0.15 + 0.15 * Math.max(0, Math.sin(t * (o.clack ? 18 : 0))); }
}

// ---------- ВПАДИНА ----------
export function makeChasm() {
  const root = new THREE.Group();
  const wallMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
  const mkWall = (sx, seed) => {
    const geo = new THREE.PlaneGeometry(260, 300, 180, 200);
    const pos = geo.attributes.position, col = [];
    const cS = new THREE.Color(C.salt), cD = new THREE.Color('#7FCFD3'), cV = new THREE.Color('#2a9aa0');
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i), v = pos.getY(i); // u → z, v → y (y: 0 ... -300)
      const y = v - 150, z = u;
      const n = fbm(z * 0.05 + seed, y * 0.05, seed, 5);
      const n2 = fbm(z * 0.4, y * 0.4, seed + 3, 3);
      const d = 3.5 * n + 0.6 * n2 + (y < -20 ? 0 : 0);
      pos.setXYZ(i, d, y, z);
      const depth = clamp(-y / 160);
      const vein = Math.pow(clamp(1 - Math.abs(noise3(z * 0.09, y * 0.07, seed + 9)) * 6), 3);
      const c = cS.clone().lerp(cD, depth * 0.55).lerp(cV, vein * (0.25 + depth * 0.6));
      col.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, wallMat);
    m.position.x = sx; // стена в плоскости YZ, двусторонний материал
    root.add(m); return m;
  };
  wallMat.side = THREE.DoubleSide;
  const wl = mkWall(-9, 1.3), wr = mkWall(14, 7.7);
  // уступ
  const ledgeM = M('#E9E3D9', 0.9);
  const ledge = mesh(new THREE.BoxGeometry(10, 2, 9), ledgeM, root, [-7.7, -41, 0]);
  const lg = ledge.geometry.attributes.position;
  for (let i = 0; i < lg.count; i++) if (lg.getY(i) > 0) lg.setY(i, 1 + 0.08 * noise3(lg.getX(i), 0, lg.getZ(i)));
  ledge.geometry.computeVertexNormals();
  // светящееся дно
  const glow = mesh(new THREE.PlaneGeometry(120, 400), new THREE.MeshBasicMaterial({ color: '#19D6CC' }), root, [2, -230, 0], [-Math.PI / 2, 0, 0]);
  // поверхность Пустоши наверху (обе стороны)
  const hex = hexGlowTexture(); hex.repeat.set(30, 30);
  const topMat = new THREE.MeshStandardMaterial({ color: '#8f99a6', roughness: 0.95, emissive: '#ffffff', emissiveMap: hex, emissiveIntensity: 0.9 });
  mesh(new THREE.PlaneGeometry(400, 400), topMat, root, [-209, 0.5, 0], [-Math.PI / 2, 0, 0]);
  mesh(new THREE.PlaneGeometry(400, 400), topMat, root, [214, 0.5, 0], [-Math.PI / 2, 0, 0]);
  return { root, wallMat, wl, wr, ledge, ledgeM, glow, topMat };
}

// ---------- ГЛЫБА ----------
export function makeBlock() {
  const root = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: '#7FE8E2', emissive: '#12B8B0', emissiveIntensity: 0.4, roughness: 0.12, metalness: 0.05,
    transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
  const geo = new THREE.IcosahedronGeometry(1, 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.12 * noise3(x * 2, y * 2, z * 2); p.setXYZ(i, x * 1.0 * n, y * 1.7 * n, z * 0.95 * n); }
  geo.computeVertexNormals();
  const shell = mesh(geo, mat, root); shell.renderOrder = 5;
  const core = mesh(new THREE.SphereGeometry(0.85, 24, 18), new THREE.MeshBasicMaterial({ color: '#0FA6A0', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending }), root, [0, 0, 0], [0, 0, 0], [1, 1.6, 1]);
  // трещины (линии), раскрываются по drawRange
  const R = rng(99), segs = [];
  const start = new THREE.Vector3(0.6, -0.2, 0.75);
  const branch = (p0, dir, n, depth) => {
    let p = p0.clone();
    for (let i = 0; i < n; i++) {
      const q = p.clone().add(dir.clone().multiplyScalar(0.18 + R() * 0.1)).add(new THREE.Vector3((R() - 0.5) * 0.15, (R() - 0.5) * 0.15, (R() - 0.5) * 0.08));
      // прижать к поверхности эллипсоида
      const e = new THREE.Vector3(q.x / 1.02, q.y / 1.72, q.z / 0.97); const L = e.length(); q.set(q.x / L * 1.02, q.y / L * 1.72, q.z / L * 0.97);
      segs.push(p.x, p.y, p.z, q.x, q.y, q.z); p = q;
      if (depth < 2 && R() < 0.3) branch(p, dir.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), (R() - 0.5) * 2.2), 3 + Math.floor(R() * 4), depth + 1);
    }
  };
  for (let k = 0; k < 7; k++) branch(start, new THREE.Vector3(Math.cos(k * 0.9), Math.sin(k * 0.9), -0.3).normalize(), 8, 0);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(segs, 3));
  const cracks = new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: '#E8FFFF', transparent: true, opacity: 1 }));
  cracks.renderOrder = 6; root.add(cracks);
  const crackCount = segs.length / 3;
  // осколки
  const shards = [], shardMat = mat.clone(); shardMat.opacity = 0.75;
  for (let i = 0; i < 90; i++) {
    const g = new THREE.TetrahedronGeometry(0.12 + R() * 0.22, 0);
    const m = new THREE.Mesh(g, shardMat); m.visible = false;
    const dir = new THREE.Vector3(R() - 0.5, (R() - 0.3) * 1.2, R() - 0.2).normalize();
    m.userData = { p0: new THREE.Vector3(dir.x * 0.8, dir.y * 1.4, dir.z * 0.8), v: dir.multiplyScalar(1.5 + R() * 3), r: new THREE.Vector3(R() * 3, R() * 3, R() * 3) };
    root.add(m); shards.push(m);
  }
  return { root, shell, core, mat, cracks, crackCount, shards, shardMat };
}
export function setShatter(B, k) { // k — время после взрыва (сек, уже с учётом замедления)
  const on = k > 0;
  B.shell.visible = !on; B.core.visible = !on; B.cracks.visible = !on;
  for (const s of B.shards) {
    s.visible = on;
    if (!on) continue;
    const d = s.userData;
    s.position.set(d.p0.x + d.v.x * k, d.p0.y + d.v.y * k - 1.2 * k * k, d.p0.z + d.v.z * k);
    s.rotation.set(d.r.x * k, d.r.y * k, d.r.z * k);
  }
  B.shardMat.opacity = 0.8 * clamp(1 - (k - 1.6) / 1.2);
}

// ---------- ТУМАН / ДЫХАНИЕ ----------
export function makeMist(emitters, perEmitter = 60, seed = 4) {
  const R = rng(seed), n = emitters.length * perEmitter;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(n * 3), alpha = new Float32Array(n), size = new Float32Array(n);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  geo.setAttribute('size', new THREE.BufferAttribute(size, 1));
  const parts = [];
  emitters.forEach((e, ei) => { for (let i = 0; i < perEmitter; i++) parts.push({ e, ph: R(), sx: (R() - 0.5), sz: (R() - 0.5), sp: 0.6 + R() * 0.8, sz0: 0.5 + R() }); });
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: softDotTexture() }, color: { value: new THREE.Color('#BFF6F4') }, gain: { value: 1 } },
    vertexShader: `attribute float alpha; attribute float size; varying float vA; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); float d=-mv.z; vA=alpha*smoothstep(0.8,5.0,d); gl_PointSize = min(size * 260.0 / d, 160.0); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 color; uniform float gain; varying float vA; void main(){ vec4 t=texture2D(map, gl_PointCoord); gl_FragColor=vec4(color, t.a*vA*gain); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false;
  const update = (t, breath = 1, burst = 0) => {
    parts.forEach((p, i) => {
      const e = p.e, life = 4;
      const u = ((t * p.sp / life) + p.ph) % 1;
      const out = e.dir || new THREE.Vector3(1, 0.3, 0);
      const k = u * (e.reach || 3) * (1 + burst * 3);
      pos[i * 3] = e.p.x + out.x * k + p.sx * (0.3 + u * 1.5);
      pos[i * 3 + 1] = e.p.y + out.y * k + u * u * 2.5 * (1 + burst * 4);
      pos[i * 3 + 2] = e.p.z + out.z * k + p.sz * (0.6 + u * 2);
      const env = Math.sin(u * Math.PI);
      alpha[i] = env * 0.07 * (0.25 + 0.75 * breath) * (e.gain || 1) * (1 + burst * 2);
      size[i] = (p.sz0 * (0.4 + u * 2.2)) * (e.scale || 1) * (1 + burst);
    });
    geo.attributes.position.needsUpdate = true; geo.attributes.alpha.needsUpdate = true; geo.attributes.size.needsUpdate = true;
  };
  return { points: pts, update, mat };
}
// Дыхание трещин: вдох 2 с / выдох 3 с
export const breathAt = (t, period = 5) => { const u = (t % period) / period; return u < 0.4 ? 0.15 * (1 - u / 0.4) : Math.sin((u - 0.4) / 0.6 * Math.PI); };

// ---------- БАШНИ И ПРОЖЕКТОРЫ ----------
export function makeTower(scene) {
  const root = new THREE.Group();
  const m = M('#E8EDF0', 0.4, { emissive: '#9fb4bf', emissiveIntensity: 0.15 });
  mesh(new THREE.BoxGeometry(3, 12, 3), m, root, [0, 6, 0]);
  mesh(new THREE.BoxGeometry(4, 1.2, 4), m, root, [0, 12.4, 0]);
  const lamp = mesh(new THREE.SphereGeometry(0.6, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffffff' }), root, [0, 13.6, 0]);
  const coneGeo = new THREE.ConeGeometry(9, 120, 32, 1, true); coneGeo.translate(0, -60, 0); coneGeo.rotateX(-Math.PI / 2);
  const coneMat = new THREE.ShaderMaterial({
    uniforms: { op: { value: 0.12 } },
    vertexShader: `varying float vZ; void main(){ vZ = -position.z/120.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
    fragmentShader: `uniform float op; varying float vZ; void main(){ gl_FragColor=vec4(0.95,0.98,1.0, op*(1.0-vZ)*(0.4+0.6*(1.0-vZ))); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
  });
  const beam = new THREE.Group(); beam.position.set(0, 13.6, 0); root.add(beam);
  const cone = new THREE.Mesh(coneGeo, coneMat); cone.rotation.y = Math.PI; beam.add(cone);
  const spot = new THREE.SpotLight('#f2f8ff', 0, 0, 0.09, 0.5, 2); beam.add(spot);
  const tgt = new THREE.Object3D(); scene.add(tgt); spot.target = tgt;
  const aim = (p, power = 1, coneK = 1) => { beam.lookAt(p); cone.lookAt(p); cone.rotation.set(0, 0, 0); beam.lookAt(p); tgt.position.copy(p); spot.intensity = 5000 * power; coneMat.uniforms.op.value = 0.13 * power * coneK; };
  return { root, beam, cone, spot, aim, coneMat };
}

// ---------- ВИДЕНИЕ (тысячи лиц, волна) ----------
export function makeVision() {
  const root = new THREE.Group();
  const R = rng(77);
  const faceMat = new THREE.MeshStandardMaterial({ color: '#7fd8d4', emissive: '#0f8f8a', emissiveIntensity: 0.8, transparent: true, opacity: 0.35, roughness: 0.3, depthWrite: false });
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#02191b' });
  const faces = [];
  for (let i = 0; i < 160; i++) {
    const g = new THREE.Group();
    mesh(new THREE.SphereGeometry(0.5, 16, 12), faceMat, g, [0, 0, 0], [0, 0, 0], [0.85, 1.1, 0.8]);
    for (const sx of [-1, 1]) mesh(new THREE.SphereGeometry(0.07, 8, 6), eyeMat, g, [sx * 0.17, 0.08, 0.38]);
    mesh(new THREE.SphereGeometry(0.07, 8, 6), eyeMat, g, [0, -0.2, 0.38], [0, 0, 0], [1.4, 0.5 + R(), 0.5]);
    g.userData = { x: (R() - 0.5) * 22, y: (R() - 0.5) * 12, z0: -R() * 90, sp: 12 + R() * 14, rot: (R() - 0.5) };
    root.add(g); faces.push(g);
  }
  const waveGeo = new THREE.PlaneGeometry(160, 80, 80, 40);
  const wave = mesh(waveGeo, new THREE.MeshStandardMaterial({ color: '#0d6f78', emissive: '#0a5a60', emissiveIntensity: 0.6, roughness: 0.15, side: THREE.DoubleSide, transparent: true, opacity: 0.9 }), root, [0, -20, -70]);
  const base = Float32Array.from(waveGeo.attributes.position.array);
  const update = (t) => {
    faces.forEach((g) => { const d = g.userData; g.position.set(d.x, d.y, ((d.z0 + t * d.sp) % 90 + 90) % 90 - 85); g.rotation.z = d.rot + t * 0.3 * d.rot; });
    const p = waveGeo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = base[i * 3], y = base[i * 3 + 1]; const rise = clamp(t / 3.2); p.setZ(i, Math.sin(x * 0.05 + t * 1.2) * 4 + (y + 40) * (y + 40) * 0.012 * rise); p.setY(i, y + rise * 45); }
    p.needsUpdate = true; waveGeo.computeVertexNormals();
  };
  return { root, update };
}
