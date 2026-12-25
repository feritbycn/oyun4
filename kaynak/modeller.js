// Bütün 3B modeller ve dokular kodla üretilir; dışarıdan dosya yüklenmez.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kar = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const mod = (a, n) => ((a % n) + n) % n;
// Döşenebilir gürültü
export function gurultu(x, y, px = 1e6, py = 1e6) {
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const k = (a, b) => kar(mod(a, px), mod(b, py));
  return (k(xi, yi) * (1 - u) + k(xi + 1, yi) * u) * (1 - v) + (k(xi, yi + 1) * (1 - u) + k(xi + 1, yi + 1) * u) * v;
}
export function fbm(x, y, o = 4, px = 1e6, py = 1e6) { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * gurultu(x, y, px, py); t += a; x *= 2; y *= 2; px *= 2; py *= 2; a *= .5; } return s / t; }
export const yum = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---------- dokular ----------
export function dokuYap(S, pikselFn, guc, isik) {
  const h = new Float32Array(S * S), c1 = document.createElement('canvas'), c2 = document.createElement('canvas');
  c1.width = c1.height = c2.width = c2.height = S;
  const a = new ImageData(S, S), n = new ImageData(S, S), p = [0, 0, 0, 0, 0];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { pikselFn(x / S, y / S, p); const i = y * S + x; h[i] = p[4]; a.data.set([p[0], p[1], p[2], p[3]], i * 4); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4, dx = (h[y * S + mod(x - 1, S)] - h[y * S + mod(x + 1, S)]) * guc, dy = (h[mod(y + 1, S) * S + x] - h[mod(y - 1, S) * S + x]) * guc, l = 1 / Math.hypot(dx, dy, 1);
    n.data[i] = (dx * l * .5 + .5) * 255; n.data[i + 1] = (dy * l * .5 + .5) * 255; n.data[i + 2] = (l * .5 + .5) * 255; n.data[i + 3] = 255;
  }
  c1.getContext('2d').putImageData(a, 0, 0); c2.getContext('2d').putImageData(n, 0, 0);
  const t = [c1, c2].map(c => { const q = new T.CanvasTexture(c); q.wrapS = q.wrapT = T.RepeatWrapping; q.anisotropy = 8; return q; });
  t[0].colorSpace = T.SRGBColorSpace;
  if (isik) { const c3 = document.createElement('canvas'); c3.width = c3.height = S; const e = new ImageData(S, S), q = [0, 0, 0]; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { isik(x / S, y / S, h[y * S + x], q); e.data.set([...q, 255], (y * S + x) * 4); } c3.getContext('2d').putImageData(e, 0, 0); const w = new T.CanvasTexture(c3); w.wrapS = w.wrapT = T.RepeatWrapping; w.colorSpace = T.SRGBColorSpace; t.push(w); }
  return t;
}
export function yolDokusu(o, S = 768) {
  const { N = 17, tas = [62, 62, 66], fark = 40, ort = [208, 217, 224], esik = [.5, .68], derz = .4, lav = 0, ince: G = 62 } = o;
  const bosluk = new Float32Array(S * S); let sayac = 0;
  return dokuYap(S, (u, v, p) => {
    const wx = u * N + (fbm(u * 8, v * 8, 2, 8, 8) - .5) * .5, wy = v * N + (fbm(u * 8 + 40, v * 8, 2, 48, 8) - .5) * .5;
    let d1 = 9, d2 = 9, id = 0; const cx = Math.floor(wx), cy = Math.floor(wy);
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = mod(cx + i, N), b = mod(cy + j, N), k = kar(a + 7, b + 3), dx = cx + i + .5 + (k - .5) * .62 - wx, dy = cy + j + .5 + (kar(a + 51, b + 9) - .5) * .62 - wy, d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; id = k; } else if (d < d2) d2 = d; }
    const t = yum(.05, .2, d2 - d1), ince = fbm(u * 48, v * 48, 3, 48, 48), genis = fbm(u * 5, v * 5, 4, 5, 5);
    const k = Math.min(1, yum(esik[0], esik[1], genis + (1 - t) * .2 + (ince - .5) * .2) + (1 - t) * derz), g = (id * fark + (ince - .5) * G), c = .42 + .58 * t, b = (ince - .5) * 40;
    for (let i = 0; i < 3; i++) p[i] = Math.max(0, Math.min(255, (tas[i] + g) * c * (1 - k) + (ort[i] + b) * k));
    p[3] = 255 * (1 - yum(.8, .97, Math.abs(u - .5) * 2 + (fbm(u * 14, v * 14, 3, 14, 14) - .5) * .3)); p[4] = (t * .8 + ince * .28 + id * .14) * (1 - k * .6) + k * .45; bosluk[sayac++] = t;
  }, 3.4, lav ? (u, v, h, q) => { const t = 1 - bosluk[Math.round(v * S) * S + Math.round(u * S)], n = yum(.38, .62, fbm(u * 5 + 3, v * 5, 3, 5, 5)) * t * t; q[0] = 255 * n; q[1] = 92 * n * n; q[2] = 12 * n; } : null);
}
export function karDokusu(renk = [226, 231, 238], S = 512, oynak = 1) {
  return dokuYap(S, (u, v, p) => { const a = fbm(u * 6, v * 6, 4, 6, 6), b = fbm(u * 50, v * 50, 2, 50, 50), t = 1 + ((a - .5) * .16 + (b - .5) * .13) * oynak; for (let i = 0; i < 3; i++) p[i] = Math.max(0, Math.min(255, renk[i] * t)); p[3] = 255; p[4] = a * 2.4 + b * .5; }, 3);
}
export function ahsapDokusu(S = 256) {
  return dokuYap(S, (u, v, p) => {
    const N = 10, k = Math.floor(u * N), f = u * N - k, r = kar(k, 4), d = fbm(u * 60, v * 4 + r * 9, 3, 60, 1e6), ek = yum(0, .09, Math.min(f, 1 - f));
    const t = (.55 + d * .7 + (r - .5) * .3) * (.3 + .7 * ek); p[0] = 148 * t; p[1] = 92 * t; p[2] = 50 * t; p[3] = 255; p[4] = ek * 1.2 + d * .5;
  }, 2.6);
}

// ---------- karakter parçaları ----------
const R = new T.Color();
// uzuv: [pivotY, pivotZ, genlik] — köşe gölgelendiricide yürüyüş salınımı
export function P(geo, renk, o = {}) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
  if (o.s) g.scale(...(Array.isArray(o.s) ? o.s : [o.s, o.s, o.s]));
  if (o.r) g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...o.r)));
  if (o.p) g.translate(...o.p);
  const n = g.attributes.position.count, c = new Float32Array(n * 3), b = new Float32Array(n * 3), l = new Float32Array(n * 4), kp = new Float32Array(n * 3), pos = g.attributes.position;
  const [ru, me, pa] = [o.ru ?? .85, o.me ?? 0, o.pa ?? 0], u = o.u ?? [0, 0, 0], kk = o.k ?? [0, 0, 0, 0];
  R.set(renk);
  for (let i = 0; i < n; i++) {
    // hafif kir/kumaş değişimi, aşağı doğru koyulaşma
    const m = pa ? 1 : (.8 + .32 * gurultu(pos.getX(i) * 17 + 50, pos.getY(i) * 17 + pos.getZ(i) * 13 + 50)) * (.72 + .28 * Math.min(1, pos.getY(i) / 1.1));
    c.set([R.r * m, R.g * m, R.b * m], i * 3); b.set([ru, me, pa], i * 3); l.set([kk[3] || 0, u[0], u[1], u[2]], i * 4); kp.set([kk[0], kk[1], kk[2] || 0], i * 3);
  }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('aPbr', new T.BufferAttribute(b, 3)); g.setAttribute('aUzuv', new T.BufferAttribute(l, 4)); g.setAttribute('aKip', new T.BufferAttribute(kp, 3));
  return g;
}
export const kap = (r, h, s = 7) => new T.CapsuleGeometry(r, h, 3, s), kure = (r, a = 12, b = 9) => new T.SphereGeometry(r, a, b), sil = (a, b, h, s = 10, acik = false) => new T.CylinderGeometry(a, b, h, s, 1, acik), kutu = (x, y, z) => new T.BoxGeometry(x, y, z), kon = (r, h, s = 8) => new T.ConeGeometry(r, h, s);
export const torna = (p, s = 14, a = 0, b = Math.PI * 2) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), s, a, b);
export const kivrim = (g, y0, y1, guc = .034) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 + guc / .3 * Math.max(0, (y1 - y) / (y1 - y0)) * (Math.sin(a * 11) + .5 * Math.sin(a * 17 + 1)); p.setXYZ(i, x * k, y, z * k); } g.computeVertexNormals(); return g; };
export const sag = (r, tepe) => torna([[r, 0], [r * .97, tepe * .35], [r * .78, tepe * .7], [r * .42, tepe * .93], [.004, tepe]], 14);
export function kurk(r, y, renk, kalin = .06, n = 13) { const o = [], k = rng(9); for (let i = 0; i < n; i++) { const a = i / n * 6.283; o.push(P(new T.IcosahedronGeometry(kalin * (.85 + k() * .5), 1), renk, { s: [1.15, .85, 1.1], p: [Math.sin(a) * r, y + (k() - .5) * .03, Math.cos(a) * r * .82], ru: 1 })); } return o; }
export function bacaklar(pantolon, cizme) {
  const o = [];
  for (const d of [-1, 1]) {
    const u = [.78, 0, d * .62];
    o.push(P(kap(.085, .3), pantolon, { p: [d * .1, .56, 0], u, ru: .95 }), P(kap(.075, .24), cizme, { p: [d * .1, .24, 0], u, ru: .6 }), P(kap(.066, .1), cizme, { r: [1.57, 0, 0], p: [d * .1, .07, .06], u, ru: .6 }), P(new T.TorusGeometry(.082, .026, 5, 9), '#8d8174', { r: [1.57, 0, 0], p: [d * .1, .38, 0], u, ru: 1 }));
  }
  return o;
}
export function okcu(lider = false) {
  const kumas = lider ? '#3a5472' : '#4a5d70', pel = lider ? '#28456b' : '#3a526c', deri = '#5a3a24', celik = '#b9c4ce', altin = '#d9a63c';
  const o = [...bacaklar('#3a3d47', '#3d2a1d')];
  o.push(P(torna([[.27, .58], [.235, .8], [.2, .95], [.225, 1.15], [.2, 1.32], [.1, 1.4], [.01, 1.42]]), kumas, { s: [1, 1, .78], ru: .92 }));
  o.push(P(torna([[.212, .9], [.22, .93], [.212, .98]]), deri, { s: [1.02, 1, .82], ru: .5 }), P(kutu(.07, .06, .02), altin, { p: [0, .94, .18], me: 1, ru: .3 }));
  // pelerin: arkada açık yarım koni, rüzgârla salınır
  o.push(P(kivrim(torna([[.33, .42], [.32, .6], [.275, .9], [.25, 1.18], [.17, 1.37]], 30, Math.PI * .56, Math.PI * .88), .42, 1.37), pel, { s: [1.08, 1, 1], u: [1.35, 0, .11], ru: .95 }));
  o.push(P(kivrim(torna([[.337, .405], [.34, .44], [.333, .47]], 30, Math.PI * .56, Math.PI * .88), .42, 1.37), lider ? altin : '#cfd9e4', { s: [1.08, 1, 1], u: [1.35, 0, .11], me: lider ? .9 : 0, ru: lider ? .35 : 1 }));
  o.push(...kurk(.17, 1.37, lider ? '#e9eef2' : '#a99c8b', .062));
  for (const d of [-1, 1]) o.push(P(kure(.095, 10, 7), celik, { s: [1, .7, 1], p: [d * .235, 1.33, 0], me: 1, ru: .35 }));
  // baş + miğfer
  o.push(P(kure(.105), '#c99572', { s: [.92, 1.1, 1], p: [0, 1.52, .01], ru: .65 }));
  o.push(P(sag(.128, .19), lider ? altin : celik, { p: [0, 1.53, 0], me: 1, ru: .28 }), P(new T.TorusGeometry(.127, .015, 6, 18), lider ? '#f3d583' : altin, { r: [1.57, 0, 0], p: [0, 1.535, 0], me: 1, ru: .3 }), P(torna([[.15, 1.35], [.135, 1.45], [.125, 1.53]], 12, 1.1, 4.1), '#8b97a3', { me: .9, ru: .45 }));
  o.push(lider ? P(kap(.035, .22, 6), '#c92f35', { s: [1, 1, 2.1], r: [.75, 0, 0], p: [0, 1.82, -.1], ru: 1 }) : P(kon(.018, .09, 6), altin, { p: [0, 1.755, 0], me: 1, ru: .3 }));
  // sadak + oklar
  const q = [.1, 0, -.42];
  o.push(P(sil(.068, .052, .46, 9), deri, { r: q, p: [.09, 1.12, -.3], ru: .55 }), P(new T.TorusGeometry(.067, .012, 5, 10), altin, { r: [1.67, -.42, 0], p: [.18, 1.33, -.32], me: 1, ru: .35 }));
  for (let i = 0; i < 5; i++) { const x = .185 + (i % 3 - 1) * .035, z = -.325 + (i % 2 - .5) * .05; o.push(P(sil(.006, .006, .16, 4), '#c8a878', { r: q, p: [x + .02, 1.39, z] }), P(kutu(.034, .085, .006), i % 2 ? '#e9edf2' : '#c23b3b', { r: q, p: [x + .045, 1.45, z], ru: 1 })); }
  // kollar: sol kol yayı uzatır, sağ kol kirişi çeker
  o.push(P(kap(.058, .2), kumas, { r: [0, 0, 1.0], p: [.32, 1.24, .1] }), P(kap(.05, .24), deri, { r: [1.5, 0, 0], p: [.38, 1.2, .28], ru: .6 }), P(kure(.05, 8, 6), '#5a3a24', { p: [.38, 1.2, .45] }));
  o.push(P(kap(.058, .2), kumas, { r: [0, 0, -1.1], p: [-.31, 1.26, 0] }), P(kap(.05, .22), deri, { r: [1.4, 0, 1.0], p: [-.24, 1.25, .16], ru: .6 }));
  const yay = new T.CatmullRomCurve3([[0, .5, -.16], [0, .4, .0], [0, .2, .075], [0, 0, .045], [0, -.2, .075], [0, -.4, 0], [0, -.5, -.16]].map(v => new T.Vector3(...v)));
  o.push(P(new T.TubeGeometry(yay, 14, .017, 5), lider ? altin : '#6b3f1f', { p: [.38, 1.2, .46], ru: .4, me: lider ? .8 : 0 }), P(sil(.004, .004, 1, 3), '#e8e2d0', { p: [.38, 1.2, .3] }));
  return mergeGeometries(o);
}
export function akinci() {
  const demir = '#6e747c', deri = '#4a3123', kirmizi = '#8a2a28', kemik = '#d8ccb0';
  const o = [...bacaklar('#33292a', '#46301f')];
  o.push(P(torna([[.29, .55], [.25, .8], [.225, .95], [.255, 1.16], [.225, 1.33], [.1, 1.41], [.01, 1.42]]), '#4b4f56', { s: [1, 1, .8], me: .75, ru: .55 }));
  o.push(P(torna([[.31, .5], [.265, .8], [.24, .95], [.268, 1.16], [.235, 1.3]], 8, -.75, 1.5), kirmizi, { s: [1, 1, .84], ru: .95, u: [.95, 0, .05] }));
  o.push(P(torna([[.24, .9], [.255, .94], [.24, .99]]), deri, { s: [1.04, 1, .86], ru: .5 }), P(sil(.05, .05, .02, 10), '#c79a45', { r: [1.57, 0, 0], p: [0, .945, .22], me: 1, ru: .35 }));
  o.push(...kurk(.21, 1.36, '#4d3b2e', .09, 12));
  o.push(P(kure(.108), '#c08a68', { s: [.95, 1.1, 1], p: [0, 1.53, .01], ru: .65 }), P(kon(.095, .24, 8), '#7a3d1c', { r: [Math.PI - .2, 0, 0], s: [1, 1, .7], p: [0, 1.4, .1], ru: 1 }));
  o.push(P(sag(.132, .2), demir, { p: [0, 1.55, 0], me: 1, ru: .42 }), P(new T.TorusGeometry(.13, .02, 6, 16), '#8d6b3a', { r: [1.57, 0, 0], p: [0, 1.555, 0], me: 1, ru: .4 }), P(kutu(.028, .12, .02), demir, { p: [0, 1.51, .13], me: 1, ru: .4 }));
  for (const d of [-1, 1]) {
    o.push(P(kure(.014, 6, 5), '#ff5a2a', { p: [d * .042, 1.525, .108], pa: 1.6 }));
    const b = new T.CatmullRomCurve3([[d * .12, 1.6, 0], [d * .24, 1.63, .01], [d * .29, 1.74, .03], [d * .27, 1.86, .06]].map(v => new T.Vector3(...v)));
    const t = new T.TubeGeometry(b, 7, .034, 6), p = t.attributes.position; // uca doğru sivrilen boynuz
    for (let i = 0; i < p.count; i++) { const h = Math.floor(i / 7) / 7, m = b.getPointAt(h), k = 1 - h * .88; p.setXYZ(i, m.x + (p.getX(i) - m.x) * k, m.y + (p.getY(i) - m.y) * k, m.z + (p.getZ(i) - m.z) * k); }
    o.push(P(t, kemik, { ru: .5 }));
  }
  // yuvarlak kalkan
  o.push(P(kap(.062, .22), deri, { r: [.5, 0, .5], p: [.3, 1.2, .08] }), P(kap(.055, .2), '#b98463', { r: [1.3, 0, -.3], p: [.33, 1.06, .2] }));
  o.push(P(sil(.27, .27, .035, 18), kirmizi, { r: [1.5, 0, 0], p: [.3, 1.02, .33], ru: .7 }), P(new T.TorusGeometry(.27, .022, 6, 20), demir, { p: [.3, 1.02, .335], me: 1, ru: .4 }), P(kure(.075, 10, 6), demir, { s: [1, 1, .6], p: [.3, 1.02, .355], me: 1, ru: .3 }), P(kutu(.5, .045, .012), kemik, { p: [.3, 1.02, .353] }), P(kutu(.045, .5, .012), kemik, { p: [.3, 1.02, .353] }));
  // savaş baltası (yürürken sallanır)
  const u = [1.3, 0, .28];
  o.push(P(kap(.062, .22), deri, { r: [.2, 0, -.4], p: [-.31, 1.2, .03], u }), P(kap(.055, .2), '#b98463', { r: [1.2, 0, 0], p: [-.36, 1.05, .15], u }), P(sil(.018, .02, .78, 6), '#5d3c22', { r: [.35, 0, 0], p: [-.36, 1.2, .33], u }));
  const s = new T.Shape(); s.moveTo(0, .05); s.lineTo(.16, .13); s.quadraticCurveTo(.22, 0, .16, -.15); s.lineTo(0, -.05);
  o.push(P(new T.ExtrudeGeometry(s, { depth: .022, bevelSize: .008, bevelThickness: .008, bevelSegments: 1 }), '#c3cbd3', { r: [.35, -1.35, 0], p: [-.36, 1.48, .43], me: 1, ru: .25, u }));
  return mergeGeometries(o);
}
export function kral() {
  const zirh = '#44617f', koyu = '#22344a', buz = '#8fdcff', kurkR = '#e6edf4', altin = '#c9a24a';
  const o = [...bacaklar(koyu, zirh)];
  o.push(P(torna([[.36, .42], [.32, .7], [.26, .92], [.32, 1.16], [.29, 1.34], [.12, 1.43], [.01, 1.44]], 18), koyu, { s: [1, 1, .8], ru: .8 }));
  o.push(P(torna([[.27, .95], [.335, 1.14], [.31, 1.32], [.16, 1.41]], 18), zirh, { s: [1.02, 1, .84], me: .95, ru: .3 }));
  o.push(P(torna([[.27, .89], [.295, .94], [.27, 1]], 16), altin, { s: [1.02, 1, .84], me: 1, ru: .3 }), P(new T.OctahedronGeometry(.075), buz, { p: [0, 1.2, .29], pa: 1.5 }));
  for (let i = -2; i < 3; i++) o.push(P(kutu(.115, .36, .02), i % 2 ? zirh : '#5d7c9c', { r: [-.12, i * .3, 0], p: [i * .115, .72, .27 - Math.abs(i) * .03], me: .9, ru: .35, u: [.9, 0, .05] }));
  o.push(P(kivrim(torna([[.5, .1], [.46, .5], [.38, 1], [.34, 1.36]], 40, Math.PI * .5, Math.PI), .1, 1.36, .04), '#2d4b72', { u: [1.35, 0, .08], ru: .95 }));
  o.push(...kurk(.29, 1.38, kurkR, .12, 15), P(sil(.09, .13, .22, 10), '#6f8496', { p: [0, 1.5, 0] }));
  for (const d of [-1, 1]) {
    o.push(P(kure(.17, 14, 9), zirh, { s: [1.1, .75, 1], p: [d * .39, 1.36, 0], me: .95, ru: .28 }));
    for (let i = 0; i < 3; i++) o.push(P(kon(.04, .26 - i * .05, 5), buz, { r: [0, 0, -d * (.35 + i * .4)], p: [d * (.38 + i * .08), 1.55 - i * .06, 0], pa: .5, ru: .1 }));
    o.push(P(kure(.02, 8, 6), '#7fe6ff', { p: [d * .05, 1.8, .13], pa: 3 }));
  }
  o.push(P(kure(.13, 14, 11), '#9db4c6', { s: [.95, 1.12, 1], p: [0, 1.78, .01], ru: .6 }));
  o.push(P(kutu(.2, .035, .05), '#c3d2de', { r: [.25, 0, 0], p: [0, 1.835, .125] }), P(kon(.03, .1, 5), '#8ea6b9', { p: [0, 1.76, .145] }));
  for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2.1; o.push(P(kon(.05, .42 - Math.abs(a) * .13, 6), '#c3d2de', { r: [Math.PI - .16, 0, a * .22], p: [Math.sin(a) * .1, 1.56, .07 + Math.cos(a) * .1], ru: .95 })); }
  o.push(P(torna([[.16, 1.4], [.158, 1.7], [.138, 1.86]], 12, 1.25, 3.8), '#dbe6ee', { ru: 1 }), P(new T.TorusGeometry(.142, .03, 8, 22), altin, { r: [1.57, 0, 0], p: [0, 1.86, 0], me: 1, ru: .25 }));
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, h = i % 2 ? .17 : .32; o.push(P(kon(.034, h, 5), buz, { r: [Math.cos(a) * .22, 0, -Math.sin(a) * .22], p: [Math.sin(a) * .155, 1.87 + h / 2, Math.cos(a) * .155], pa: .65, ru: .08 })); }
  const u = [1.35, 0, -1.5], ATK = [0, 3, 0, 0];
  o.push(P(kap(.09, .24), koyu, { r: [0, 0, .4], p: [.45, 1.17, .03] }), P(kap(.085, .22), zirh, { r: [1.1, 0, 0], p: [.5, .98, .13], me: .9, ru: .35 }), P(kure(.08, 9, 7), koyu, { p: [.5, .92, .28] }));
  o.push(P(kap(.09, .24), koyu, { r: [0, 0, -.4], p: [-.45, 1.17, .03], u, k: ATK }), P(kap(.085, .22), zirh, { r: [1.1, 0, 0], p: [-.5, .98, .13], me: .9, ru: .35, u, k: ATK }), P(kure(.08, 9, 7), koyu, { p: [-.5, .92, .28], u, k: ATK }));
  o.push(P(sil(.028, .032, 1.5, 8), '#4a3626', { p: [-.5, .98, .32], u, k: ATK }), ...[-1, 1].map(d => { const s = new T.Shape(); s.moveTo(0, .1); s.lineTo(d * .34, .34); s.quadraticCurveTo(d * .52, 0, d * .34, -.36); s.lineTo(0, -.12); return P(new T.ExtrudeGeometry(s, { depth: .07, bevelSize: .025, bevelThickness: .02, bevelSegments: 1 }), '#6fc4f2', { p: [-.5, 1.62, .29], ru: .07, pa: .4, u, k: ATK }); }), P(kon(.06, .3, 5), buz, { p: [-.5, 1.88, .32], pa: .7, u, k: ATK }));
  return mergeGeometries(o);
}
export function karakterMalzemesi() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aPbr; attribute vec4 aUzuv; attribute vec3 aKip; attribute vec4 aAnim; varying vec3 vPbr; varying float vParla; varying float vDurum; varying vec3 vYer;
vec3 don(vec3 p, float a){float c=cos(a),n=sin(a); if(aKip.x<.5) return vec3(p.x,c*p.y-n*p.z,n*p.y+c*p.z); if(aKip.x<1.5) return vec3(c*p.x+n*p.z,p.y,c*p.z-n*p.x); return vec3(c*p.x-n*p.y,n*p.x+c*p.y,p.z);}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
float yr = sin(aAnim.x+aKip.z); float ac = aUzuv.w*(aKip.y<.5?yr:aKip.y<1.5?aAnim.z:.22*yr+aAnim.z); objectNormal = don(objectNormal, ac); vPbr=aPbr; vParla=aAnim.y; vDurum=aAnim.w; vYer=position;`)
      .replace('#include <begin_vertex>', `vec3 transformed = don(position-aUzuv.xyz, ac)+aUzuv.xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPbr; varying float vParla; varying float vDurum; varying vec3 vYer;\nfloat hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
float dk = ns(vYer*46.), dg = ns(vYer*11.); diffuseColor.rgb *= mix(.62+.42*dk+.34*dg, .8+.2*dk+.12*dg, vPbr.y);
if(vDurum>.5&&vDurum<1.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.45,.78,1.),.62); else if(vDurum>1.5&&vDurum<2.5) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.8,.15),.4); else if(vDurum>2.5){ vec2 q=floor(gl_FragCoord.xy); if(mod(q.x+q.y*2.,3.)<vDurum-2.5) discard; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vPbr.x + (dg-.4)*.35*vPbr.y, .06, 1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', `float kenar = pow(1.-saturate(dot(normal, normalize(vViewPosition))), 3.);
totalEmissiveRadiance += diffuseColor.rgb*vPbr.z + vec3(1.,.8,.55)*vParla*.3 + vec3(.55,.7,.9)*kenar*.16;`);
  };
  return m;
}

// ---------- çevre ----------
export function renkle(g, fn) { g = g.index ? g.toNonIndexed() : g; g.computeVertexNormals(); g.deleteAttribute('uv'); const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { fn(R, n.getY(i), p.getX(i), p.getY(i), p.getZ(i)); c.set([R.r, R.g, R.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; }
export function cam(tohum) {
  const k = rng(tohum), o = [], kat = 9;
  o.push(renkle(sil(.05, .15, 1.4, 7).translate(0, .7, 0), r => r.set('#3a2a20')));
  o.push(renkle(kon(.62, 4.3, 8).translate(0, 2.9, 0), (r, n, x, y) => r.set('#10241f')));
  for (let j = 0; j < kat; j++) {
    const h = j / (kat - 1), y = .85 + h * 3.75, u = (1 - h) * 1.45 + .24, say = Math.round(10 - h * 4);
    for (let i = 0; i < say; i++) {
      const L = u * (.82 + k() * .36), a = (i + k() * .5 + j * .5) / say * 6.283, w = L * .21 + .05, e = L * .36;
      const v = [[0, .1, 0], [w, -.04, L * .55], [0, .05 - e * .35, L * .55], [-w, -.04, L * .55], [0, -e, L], [0, -.12, L * .4]].map(q => new T.Vector3(...q));
      const g = new T.BufferGeometry(), f = [0, 3, 2, 0, 2, 1, 3, 4, 2, 2, 4, 1, 0, 1, 5, 0, 5, 3, 1, 4, 5, 3, 5, 4];
      g.setAttribute('position', new T.Float32BufferAttribute(f.flatMap(q => v[q].toArray()), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(48).fill(0), 2)); g.computeVertexNormals();
      const kl = .55 + k() * .6;
      renkle(g, (r, n) => n > .25 ? r.set('#24483b').lerp(new T.Color('#eef5fb'), Math.min(1, kl * yum(.3, .8, n))) : r.set('#16332a'));
      g.rotateY(a); g.translate(0, y, 0); o.push(g);
    }
  }
  o.push(renkle(kon(.14, .6, 6).translate(0, 5.05, 0), r => r.set('#e8f0f7')));
  return mergeGeometries(o);
}
export function kaya(tohum, taban = '#5b626b', ust = '#eaf2f9', esik = .45, sivri = 0) {
  const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = .62 + .55 * fbm(x * 1.5 + tohum * 7 + 20, y * 1.7 + z * 1.3 + 20, 3) + .1 * gurultu(x * 6 + 30, z * 6 + y * 5 + 30); p.setXYZ(i, x * d * 1.2, Math.max(-.25, y * d * (.85 + sivri * Math.max(0, y) * 1.6)), z * d); if (sivri) { const s = 1 - Math.max(0, y) * .55; p.setX(i, p.getX(i) * s); p.setZ(i, p.getZ(i) * s); } }
  return renkle(g, (r, n, x, y) => r.set(taban).multiplyScalar(.75 + .5 * gurultu(x * 5 + 9, y * 6 + 9)).lerp(new T.Color(ust), yum(esik, esik + .3, n)));
}
export function zemin(L, yukseklik) {
  const g = new T.PlaneGeometry(64, L, 76, 48); g.rotateX(-Math.PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const s = p.getX(i) / 32, x = Math.sign(s) * Math.pow(Math.abs(s), 1.7) * 32; p.setXYZ(i, x, yukseklik(x, p.getZ(i)), p.getZ(i)); uv.setXY(i, x / 6, p.getZ(i) / 6); }
  g.computeVertexNormals();
  const n = g.attributes.normal, c = 77; for (let i = 0; i < c; i++) { const b = 48 * c + i, v = new T.Vector3(n.getX(i) + n.getX(b), n.getY(i) + n.getY(b), n.getZ(i) + n.getZ(b)).normalize(); n.setXYZ(i, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return g;
}
export function daglar(tohum, W, H, D, taban = '#49566a', ust = '#f0f6fc', esik = .42) {
  const g = new T.PlaneGeometry(W, D, 130, 34); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), q = 1 - Math.abs(z) / (D / 2); let s = 0, a = .55, f = .035;
    for (let j = 0; j < 5; j++) { s += a * (1 - Math.abs(gurultu(x * f + tohum * 31 + 200, z * f + 200) * 2 - 1)); a *= .48; f *= 2.05; }
    p.setY(i, Math.pow(q, .8) * Math.pow(s, 1.9) * H * (.55 + .45 * Math.min(1, Math.abs(x) / 28)) - 3);
  }
  return renkle(g, (r, n, x, y, z) => r.set(taban).lerp(new T.Color(ust), yum(esik, esik + .28, n + (gurultu(x * .4 + 90, z * .4 + 90) - .5) * .25)));
}
export function kale() {
  const o = [], tas = '#6d7683', B = (g, x, y, z, c = tas) => { g.translate(x, y, z); o.push(renkle(g, (r, n, a, b, d) => r.set(c).multiplyScalar(.75 + .45 * gurultu(a * 1.7 + 70, b * 2.2 + d + 70)).lerp(new T.Color('#eef5fb'), n > .8 ? .95 : 0))); };
  const kule = (x, z, r, h) => {
    B(sil(r, r * 1.14, h, 16), x, h / 2, z); B(sil(r * 1.2, r, .9, 16), x, h + .4, z);
    for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; B(kutu(.6, .8, .6), x + Math.sin(a) * r * 1.08, h + 1.2, z + Math.cos(a) * r * 1.08); }
    B(kon(r * 1.05, r * 2.3, 14), x, h + 1.9 + r * .8, z, '#b9cfe4');
  };
  const duvar = (x, w, h, z) => { B(kutu(w, h, 2.4), x, h / 2, z); for (let i = 0; i < w / 1.5; i++) B(kutu(.75, .9, .7), x - w / 2 + .6 + i * 1.5, h + .4, z + .9); };
  duvar(-13, 17, 8, 0); duvar(13, 17, 8, 0); duvar(0, 10, 11, -.4);
  kule(-5.4, .6, 2, 13); kule(5.4, .6, 2, 13); kule(-21, 0, 2.6, 11); kule(21, 0, 2.6, 11); kule(-9, -9, 2.5, 19); kule(9, -10, 2.3, 17); kule(0, -13, 3.6, 25);
  B(kutu(5, 6.4, .5), 0, 3.2, .9, '#2b2019'); for (let i = -2; i < 3; i++) B(kutu(.16, 6.4, .2), i, 3.2, 1.2, '#8b949e'); for (let i = 0; i < 4; i++) B(kutu(5, .16, .2), 0, 1 + i * 1.6, 1.2, '#8b949e');
  return mergeGeometries(o);
}
export function kalePencere() { const o = [], k = (x, y, z) => o.push(kutu(.5, 1.1, .3).translate(x, y, z)); for (const d of [-1, 1]) { k(d * 5.4, 9.5, 2.65); k(d * 5.4, 6, 2.8); k(d * 9, 14, -6.6); k(d * 21, 8, 2.7); k(d * 1.3, 20, -9.5); } k(0, 17, -9.3); return mergeGeometries(o); }
export function fici() {
  const p = [[.01, 0], [.46, 0], [.56, .25], [.61, .56], [.56, .87], [.46, 1.12]], g = torna(p, 22);
  const cem = [.12, .4, .73, 1.0].map(y => torna([[(y < .2 || y > .9 ? .525 : .605), y - .045], [(y < .2 || y > .9 ? .54 : .618), y], [(y < .2 || y > .9 ? .525 : .605), y + .045]], 22));
  const kars = new T.SphereGeometry(.5, 18, 6, 0, 6.3, 0, 1.57).scale(1, .2, 1).translate(0, 1.1, 0);
  return { govde: g, cember: mergeGeometries(cem), kar: kars };
}
export function mesale() {
  const o = []; const B = (g, c) => o.push(renkle(g, (r, n) => r.set(c).lerp(new T.Color('#eef5fb'), c === '#6b727c' && n > .7 ? .9 : 0)));
  B(kutu(.75, 1.5, .75).translate(0, .6, 0), '#6b727c'); B(kutu(.95, .22, .95).translate(0, 1.42, 0), '#6b727c'); B(sil(.3, .16, .34, 9, true).translate(0, 1.72, 0), '#23262b');
  for (let i = 0; i < 6; i++) { const a = i * 1.047; B(sil(.022, .022, .5, 4).translate(Math.sin(a) * .3, 1.8, Math.cos(a) * .3), '#23262b'); }
  return mergeGeometries(o);
}
export function duvarTasi() {
  const o = [], k = rng(5); for (let i = 0; i < 9; i++) { const g = new T.IcosahedronGeometry(.27 + k() * .1, 1); g.scale(1.25, .75, .9); g.rotateY(k() * 3); g.translate(k() * .2, .15 + (i % 3) * .27, (Math.floor(i / 3) - 1) * .55 + (i % 3 % 2) * .22); o.push(renkle(g, (r, n, x, y) => r.set('#646b76').multiplyScalar(.8 + k() * .25).lerp(new T.Color('#eef5fb'), i % 3 === 2 ? yum(.3, .6, n) : yum(.8, .95, n) * .6))); }
  return mergeGeometries(o);
}
export function ok() {
  const o = [], B = (g, c, me = 0) => o.push(renkle(g, r => r.set(c)));
  B(sil(.014, .014, .95, 5).rotateX(1.57), '#d8b988'); B(kon(.04, .15, 5).rotateX(-1.57).translate(0, 0, -.54), '#e8f0f6');
  for (let i = 0; i < 3; i++) B(kutu(.004, .11, .2).translate(0, .06, .38).rotateZ(i * 2.09), '#ffffff');
  return mergeGeometries(o);
}

// Kale duvarı: taş örgüsü
export function orguMalzemesi() {
  const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vYer;varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYer=position;vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vYer;varying vec3 vNo;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`).replace('#include <color_fragment>', `#include <color_fragment>
if(abs(vNo.y)<.35){ vec2 q=vec2(abs(vNo.z)>.7?vYer.x:vYer.z*.8+vYer.x*.6, vYer.y)*vec2(.85,1.7); float sr=floor(q.y); q.x+=mod(sr,2.)*.5+hs(vec2(sr,3.))*.3; vec2 f=fract(q), k=min(f,1.-f); float der=smoothstep(.0,.07,k.x)*smoothstep(.0,.1,k.y); diffuseColor.rgb*=(.72+.5*hs(vec2(floor(q.x),sr)))*mix(.45,1.,der); diffuseColor.rgb*=.78+.22*smoothstep(0.,7.,vYer.y); }`);
  };
  return m;
}
