// Kaydırılabilir ve yakınlaştırılabilir dünya haritası. Arazi kabartması kodla çizilir.
import { fbm } from './modeller.js'; import { BOLUMLER } from './bolumler/index.js'; import { DUNYALAR } from './dunyalar.js'; import { K, DUNYA_BITTI } from './kayit.js';
export const GW = 760, GH = 3400; const DN = Object.keys(DUNYALAR), YM = i => GH - 270 - i * 52 - Math.floor(i / 10) * 92 - (i % 10 === 9 ? 46 : 0);
export const nokta = i => { const d = Math.floor(i / 10), j = i % 10; return [GW / 2 + Math.sin(i * .72 + d * 1.3) * 170 + Math.sin(i * 1.9) * 28, YM(i) + (j === 9 ? -6 : 0)]; };
let arazi = null;
function araziCiz() {
  const s = 2, w = GW / s, h = GH / s, c = document.createElement('canvas'); c.width = w; c.height = h; const im = new ImageData(w, h), Y = new Float32Array(w * h), R = [[[198, 214, 226], [240, 246, 250], [92, 112, 132]], [[62, 92, 44], [98, 128, 58], [44, 58, 36]], [[212, 172, 108], [236, 204, 146], [160, 116, 68]], [[66, 48, 46], [98, 66, 56], [38, 28, 30]], [[62, 52, 84], [90, 76, 116], [32, 26, 46]]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x * s / 100, v = y * s / 100, a = fbm(u + 11, v + 7, 5), m = Math.pow(Math.max(0, 1 - Math.abs(fbm(u * 1.5 + 50, v * 1.5 + 9, 4) * 2 - 1) * 1.5), 2), ke = Math.abs(x / w - .5) * 2; Y[y * w + x] = a * .75 + m * .4 - Math.pow(ke, 4) * .75 - Math.max(0, 1 - y / 40) * .4 - Math.max(0, 1 - (h - y) / 40) * .4; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, H = Y[i], dx = (Y[i + (x < w - 1 ? 1 : 0)] - Y[i - (x > 0 ? 1 : 0)]) * 9, dy = (Y[Math.min(h - 1, y + 1) * w + x] - Y[Math.max(0, y - 1) * w + x]) * 9, isik = Math.max(.35, Math.min(1.5, 1 - dx * .75 - dy * .75)), dw = (GH - 215 - y * s) / 612 + (fbm(x * .03, y * .03 + 40, 3) - .5) * .5, d = Math.max(0, Math.min(4, Math.floor(dw)));
    let q; if (H < .24) { const de = Math.max(0, H / .24), k = d === 3 ? [150, 46, 16] : d === 4 ? [40, 26, 66] : [36, 82, 112]; q = k.map(z => z * (.45 + de * .75) * (.9 + isik * .1)); if (H > .215) q = q.map((z, n) => z + 40); } else { const r = R[d], t = Math.max(0, Math.min(1, (H - .3) * 2.6)), z = H > .74 ? 2 : 0; q = [0, 1, 2].map(n => { let c0 = r[0][n] * (1 - t) + r[1][n] * t; if (z) c0 = c0 * .4 + (d === 0 ? 250 : r[2][n]) * .6; return c0 * isik; }); if (d === 3 && Math.abs(fbm(x * .05 + 8, y * .05, 3) - .5) < .012) q = [255, 110, 30]; }
    im.data.set([q[0], q[1], q[2], 255], i * 4); }
  c.getContext('2d').putImageData(im, 0, 0); return c;
}
let gor = { x: 0, y: 0, z: 1 }, kap, ic, W = 1, H = 1; const kisit = () => { const g = GW * gor.z, h = GH * gor.z; gor.x = g < W ? (W - g) / 2 : Math.min(0, Math.max(W - g, gor.x)); gor.y = Math.min(0, Math.max(H - h, gor.y)); ic.style.transform = `translate(${gor.x}px,${gor.y}px) scale(${gor.z})`; };
export function odakla(i, yumusak) { W = kap.clientWidth; H = kap.clientHeight; const [x, y] = nokta(i); gor.x = W / 2 - x * gor.z; gor.y = H * .55 - y * gor.z; ic.style.transition = yumusak ? 'transform .7s cubic-bezier(.2,.8,.2,1)' : 'none'; kisit(); }
export function haritaKur(el, sec, portre) {
  kap = el; ic = el.querySelector('#hIc'); ic.style.width = GW + 'px'; ic.style.height = GH + 'px'; arazi ??= araziCiz();
  const c = document.createElement('canvas'); c.width = GW; c.height = GH; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(arazi, 0, 0, GW, GH);
  x.lineCap = 'round'; for (const [r, w, d] of [['#1a120a88', 11, []], ['#f1dfb4', 5, [1, 12]]]) { x.strokeStyle = r; x.lineWidth = w; x.setLineDash(d); x.beginPath(); for (let i = 0; i < 49; i++) { const [a, b] = nokta(i), [e, f] = nokta(i + 1); if (!i) x.moveTo(a, b); x.quadraticCurveTo(a + (e - a) * .2, b + (f - b) * .6, e, f); } x.stroke(); }
  ic.replaceChildren(c); const ekle = (h, px, py, cl) => { const e = document.createElement('div'); e.className = cl; e.style.left = px + 'px'; e.style.top = py + 'px'; e.innerHTML = h; ic.append(e); return e; };
  DN.forEach((dn, d) => { const [, y0] = nokta(d * 10), [, y1] = nokta(d * 10 + 9), acik = K.acilan > d * 10, by = (y0 + y1) / 2, sol = nokta(d * 10 + 4)[0] > GW / 2;
    if (!acik) ekle('', GW / 2, by, 'sis'); ekle(`<b>${DUNYALAR[dn].ad}</b><i>${acik ? DUNYA_BITTI(d) ? 'Özgür' : 'Savaş sürüyor' : 'Kilitli'}</i>`, sol ? 130 : GW - 130, by + 20, 'dunyaAd');
    if (DUNYA_BITTI(d)) { const [bx, b2] = nokta(d * 10 + 9); ekle('<svg viewBox="0 0 60 80"><path d="M8 4v74" stroke="#3a2616" stroke-width="5"/><path class="dalga" d="M10 6c14-7 26 7 44 0v30c-18 7-30-7-44 0z" fill="#2f6fc0"/><path d="M26 14l3 7 7 .5-5.500 5 1.700 7-6.200-3.800-6.200 3.800 1.700-7-5.500-5 7-.5z" fill="#ffd873"/></svg>', bx + (bx > GW / 2 ? -84 : 84), b2 - 18, 'bayrakH'); } });
  BOLUMLER.forEach((b, i) => { const [px, py] = nokta(i), n = i + 1, kilit = n > K.acilan, y = K.yildiz[n] || 0, e = document.createElement('button'); e.className = 'dugum' + (b.boss ? ' boss' : '') + (kilit ? ' kilit' : '') + (n === K.acilan ? ' aktif' : ''); e.style.left = px + 'px'; e.style.top = py + 'px'; e.setAttribute('aria-label', `Bölüm ${n}: ${b.ad}${kilit ? ' (kilitli)' : ''}`);
    e.innerHTML = (b.boss ? '<img alt="">' : '') + (kilit ? '<svg class="kl" viewBox="0 0 24 24"><path d="M6 10V8a6 6 0 0 1 12 0v2h1v11H5V10zm3 0h6V8a3 3 0 0 0-6 0z"/></svg>' : b.boss ? `<span>${n}</span>` : `<b>${n}</b>`) + (y ? `<u>${'★'.repeat(y)}<s>${'★'.repeat(3 - y)}</s></u>` : '');
    if (b.boss) portre(b.boss.id).then(s => e.querySelector('img').src = s); e.onclick = () => { if (!surdu) sec(n, kilit); }; ic.append(e); });
  for (let i = 0; i < 5; i++) { const e = ekle('', 0, 300 + i * 660, 'bulut'); e.style.animationDelay = -i * 17 + 's'; }
  W = el.clientWidth; H = el.clientHeight; if (gor.z === 1) gor.z = Math.max(.62, Math.min(1.1, W / 620));
}
const p = new Map(); let surdu = false, bas = null;
export function haritaKontrol(el) {
  el.onpointerdown = e => { p.set(e.pointerId, [e.clientX, e.clientY]); if (p.size === 1) surdu = false; ic.style.transition = 'none'; bas = null; };
  onpointermove = e => { if (!p.has(e.pointerId)) return; const o = p.get(e.pointerId), v = [e.clientX, e.clientY]; p.set(e.pointerId, v); if (p.size === 1) { if (Math.hypot(v[0] - o[0], v[1] - o[1]) > 0) { bas = (bas || 0) + Math.hypot(v[0] - o[0], v[1] - o[1]); if (bas > 8) surdu = true; } gor.x += v[0] - o[0]; gor.y += v[1] - o[1]; } else { surdu = true; const [a, b] = [...p.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (bas) yak(d / bas, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); bas = d; } kisit(); };
  onpointerup = onpointercancel = e => { p.delete(e.pointerId); if (p.size) bas = null; }; el.onwheel = e => { ic.style.transition = 'none'; if (e.ctrlKey || e.altKey) yak(e.deltaY < 0 ? 1.12 : .89, e.clientX, e.clientY); else gor.y -= e.deltaY; kisit(); };
}
export function yak(k, x = W / 2, y = H / 2) { const z = Math.max(Math.max(.42, W / GW * .8), Math.min(2, gor.z * k)), o = z / gor.z; gor.x = x - (x - gor.x) * o; gor.y = y - (y - gor.y) * o; gor.z = z; kisit(); }
