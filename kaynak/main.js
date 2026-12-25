import * as T from 'three';
import * as M from './modeller.js';
import { yeniOyun, SON_BOLUM } from './sim.js';
import * as Ses from './ses.js';
const { sin, cos, min, max, abs, PI, floor, random, sqrt, atan2 } = Math, $ = s => document.querySelector(s);
const X = x => x / 40, Z = y => (y - 640) / 22;
const TEMALAR = [
  { ad: 'Karlı Geçit', ust: '#3f78b8', ufuk: '#cfe2f1', gunes: '#fff0d8', isik: 3.1, amb: .75, sis: '#c3d8e9', gy: [-9, 11, 1], gece: 0, bulut: .55 },
  { ad: 'Altın Saat', ust: '#4b6da3', ufuk: '#f6c79b', gunes: '#ffc186', isik: 3.5, amb: .62, sis: '#dcbfb0', gy: [-10, 6.5, -2.5], gece: 0, bulut: .7 },
  { ad: 'Buz Vadisi', ust: '#46617d', ufuk: '#b4c6d5', gunes: '#dfeaff', isik: 1.9, amb: .9, sis: '#a9bccc', gy: [-7, 12, 2], gece: 0, bulut: 1 },
  { ad: 'Kuzey Işıkları', ust: '#081630', ufuk: '#2f5c80', gunes: '#a9cbff', isik: 2.3, amb: .95, sis: '#31536f', gy: [-8, 10, -1], gece: 1, bulut: .15 },
];
const temaNo = n => floor((n - 1) / 2) % 4;

let cizer;
try { cizer = new T.WebGLRenderer({ canvas: $('#sahne'), antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#yukle').innerHTML = 'Bu cihaz WebGL 2 desteklemiyor.<br>Tarayıcını veya Android System WebView uygulamasını güncelle.'; throw e; }
cizer.toneMapping = T.ACESFilmicToneMapping; cizer.shadowMap.enabled = true; cizer.shadowMap.type = T.PCFShadowMap;
const sahne = new T.Scene(), kamera = new T.PerspectiveCamera(60, 1, .5, 420), yazi = $('#yazi').getContext('2d');
sahne.fog = new T.Fog('#fff', 26, 150);

// ---------- gökyüzü ----------
const gokMat = new T.ShaderMaterial({
  side: T.BackSide, depthWrite: false, fog: false, uniforms: { ust: { value: new T.Color() }, ufuk: { value: new T.Color() }, gunes: { value: new T.Color() }, gece: { value: 0 }, bulut: { value: 0 }, t: { value: 0 }, yer: { value: 0 } },
  vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 ust,ufuk,gunes; uniform float gece,bulut,t,yer;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){ vec3 v=normalize(d); float y=max(v.y,0.);
 vec3 c=mix(ufuk,ust,pow(smoothstep(0.,.62,y),.62));
 vec3 g=normalize(vec3(-.42,.2,-1.)); float s=max(dot(v,g),0.);
 c+=gunes*(pow(s,5.)*.22+pow(s,60.)*.35)*(1.-gece*.75);
 vec2 q=v.xz/(y+.16); float b=smoothstep(.45,.85,fb(q*1.15+t*.008))*bulut*smoothstep(.02,.22,y);
 c=mix(c,mix(ufuk*.8,vec3(1.)*mix(1.,.2,gece),.45+.4*s)+gunes*pow(s,8.)*.25,b*.72);
 if(gece>.5){ vec2 k=v.xz/(y+.3)*70.; float w=h(floor(k)); c+=step(.985,w)*smoothstep(.45,.0,length(fract(k)-.5))*smoothstep(.05,.3,y)*(.5+.5*sin(t*2.+w*900.));
  float dx=v.x*3.+sin(y*4.+t*.1)*.4, p=fb(vec2(dx*1.4+t*.03,t*.02))-.5, e=y-.3-p*.45; float a=smoothstep(-.02,.05,e)*exp(-max(e,0.)*7.); a*=.45+.9*n(vec2(dx*14.+t*.25,t*.1));
  c+=a*mix(vec3(.1,.95,.55),vec3(.45,.25,.95),smoothstep(0.,.3,e))*.75; }
 if(yer>.5&&v.y<0.) c=ufuk*.75;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`,
});
const gok = new T.Mesh(new T.SphereGeometry(300, 32, 20), gokMat); gok.renderOrder = -1; sahne.add(gok);
const pmrem = new T.PMREMGenerator(cizer), gokSahne = new T.Scene(), gok2 = new T.Mesh(new T.SphereGeometry(50, 32, 20), gokMat); gokSahne.add(gok2);
const yarim = new T.HemisphereLight('#fff', '#9fb0c4', .5), gunes = new T.DirectionalLight('#fff', 3); sahne.add(yarim, gunes, gunes.target);
gunes.castShadow = true; gunes.shadow.mapSize.set(1536, 1536); Object.assign(gunes.shadow.camera, { left: -15, right: 15, top: 20, bottom: -20, near: 1, far: 85 }); gunes.shadow.bias = -.0006; gunes.shadow.normalBias = .035;
let cevre, sonTema = -1;
function temaKur(i) {
  if (i === sonTema) return; sonTema = i; const t = TEMALAR[i], u = gokMat.uniforms;
  u.ust.value.set(t.ust); u.ufuk.value.set(t.ufuk); u.gunes.value.set(t.gunes); u.gece.value = t.gece; u.bulut.value = t.bulut;
  sahne.fog.color.set(t.sis); gunes.color.set(t.gunes); gunes.intensity = t.isik; gunes.userData.y = new T.Vector3(...t.gy).normalize().multiplyScalar(34); yarim.color.set(t.ufuk); yarim.intensity = t.gece ? .9 : .45;
  u.yer.value = 1; const e = pmrem.fromScene(gokSahne, .03); u.yer.value = 0; cevre?.dispose(); cevre = e; sahne.environment = e.texture; sahne.environmentIntensity = t.amb;
  pencere.material.color.set(t.gece ? '#ffb45a' : '#d98f46');
}

// ---------- zemin ve çevre ----------
const L = 48, rk = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92 }), [kA, kN] = M.karDokusu(), [yA, yN] = M.yolDokusu(), [aA, aN] = M.ahsapDokusu();
yA.repeat.set(1, L / 9.6); yN.repeat.copy(yA.repeat);
const karM = new T.MeshStandardMaterial({ map: kA, normalMap: kN, roughness: .82, color: '#eef4fa' }), yolM = new T.MeshStandardMaterial({ map: yA, normalMap: yN, normalScale: new T.Vector2(1.25, 1.25), roughness: .72, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
const parcalar = [], zg = M.zemin(L), yg = new T.PlaneGeometry(9.6, L, 1, 1).rotateX(-PI / 2), camlar = [M.cam(3), M.cam(8)], kayalar = [M.kaya(1), M.kaya(2)], mesG = M.mesale(), duvG = M.duvarTasi(), D = new T.Object3D(), RK = new T.Color();
function ornek(g, m, liste, golge = true) { const q = new T.InstancedMesh(g, m, liste.length); liste.forEach((o, i) => { D.position.set(...o.p); D.rotation.set(0, o.r || 0, o.e || 0); D.scale.setScalar(o.s || 1); D.updateMatrix(); q.setMatrixAt(i, D.matrix); }); q.castShadow = golge; q.receiveShadow = true; q.frustumCulled = false; return q; }
const mesaleYer = [[-5.15, -8], [5.15, -20], [-5.15, -32], [5.15, -44]], k0 = M.rng(77), agac = [[], []], tasl = [[], []], duv = [], yh = (x, z) => M.zeminYukseklik(x, z, L);
for (let i = 0; i < 52; i++) { const y = i % 2 ? 1 : -1, x = y * (7 + Math.pow(k0(), 1.35) * 21), z = -(i + k0()) / 52 * L; agac[i % 4 < 2 ? 0 : 1].push({ p: [x, yh(x, z + L / 2) - .15, z + L / 2], r: k0() * 6, s: .68 + k0() * .75, e: (k0() - .5) * .07 }); }
for (let i = 0; i < 26; i++) { const y = i % 2 ? 1 : -1, x = y * (5.6 + k0() * 9), z = (k0() - .5) * L; tasl[i % 4 < 2 ? 0 : 1].push({ p: [x, yh(x, z) - .05, z], r: k0() * 6, s: .25 + Math.pow(k0(), 2) * 1.5 }); }
for (let i = 0; i < 15; i++) { const y = i % 2 ? 1 : -1, z = -(i / 15) * L + L / 2 - 1; if (i % 5 === 3) continue; duv.push({ p: [y * 4.95, -.05, z], r: (k0() - .5) * .12, s: .8 + k0() * .25 }, { p: [y * 4.95, -.05, z - 1.7], r: PI + (k0() - .5) * .1, s: .7 + k0() * .3 }); }
for (let i = 0; i < 4; i++) {
  const g = new T.Group(), a = new T.Mesh(zg, karM), b = new T.Mesh(yg, yolM); a.receiveShadow = b.receiveShadow = true; b.position.y = .012;
  g.add(a, b, ornek(camlar[0], rk, agac[0]), ornek(camlar[1], rk, agac[1]), ornek(kayalar[0], rk, tasl[0]), ornek(kayalar[1], rk, tasl[1]), ornek(duvG, rk, duv), ornek(mesG, rk, mesaleYer.map(([x, z]) => ({ p: [x, 0, z + L / 2] }))));
  sahne.add(g); parcalar.push(g);
}
const dagM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
[[1, 330, 62, 60, -165, 0], [2, 240, 36, 46, -118, 0]].forEach(([t, w, h, d, z]) => { const m = new T.Mesh(M.daglar(t, w, h, d), dagM); m.position.z = z; sahne.add(m); });
const kaleG = new T.Group(), kl = new T.Mesh(M.kale(), M.orguMalzemesi()), pencere = new T.Mesh(M.kalePencere(), new T.MeshBasicMaterial()); kaleG.add(kl, pencere); sahne.add(kaleG);
const kaleTepe = new T.Mesh(M.kaya(5), rk); kaleTepe.scale.set(40, 3, 16); kaleTepe.position.y = -2.2; kaleG.add(kaleTepe);

// ---------- karakterler ----------
const krM = M.karakterMalzemesi();
function suru(g, n) { const q = new T.InstancedMesh(g, krM, n); g.setAttribute('aAnim', q.anim = new T.InstancedBufferAttribute(new Float32Array(n * 2), 2)); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; q.count = 0; sahne.add(q); return q; }
const okcular = suru(M.okcu(), 90), lider = suru(M.okcu(true), 1), akincilar = suru(M.akinci(), 90), kralM = suru(M.kral(), 1);
function koy(q, x, y, z, s, ry, faz, parla = 0, rx = 0, rz = 0) { const i = q.count; if (i >= q.instanceMatrix.count) return; D.position.set(x, y, z); D.rotation.set(rx, ry, rz, 'YXZ'); D.scale.setScalar(s); D.updateMatrix(); q.setMatrixAt(i, D.matrix); q.anim.setXY(i, faz, parla); q.count++; }
const fg = M.fici(), fMat = [new T.MeshStandardMaterial({ map: aA, normalMap: aN, roughness: .7 }), new T.MeshStandardMaterial({ color: '#59626d', metalness: 1, roughness: .4 }), new T.MeshStandardMaterial({ color: '#eef5fb', roughness: .8 })];
aA.repeat.set(3, 1); aN.repeat.set(3, 1);
const ficilar = [fg.govde, fg.cember, fg.kar].map((g, i) => { const q = new T.InstancedMesh(g, fMat[i], 16); q.castShadow = q.receiveShadow = true; q.frustumCulled = false; sahne.add(q); return q; });
const okM = new T.InstancedMesh(M.ok(), new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, emissive: '#6b5230', emissiveIntensity: .5 }), 420); okM.frustumCulled = false; sahne.add(okM);
const izG = new T.PlaneGeometry(.07, 2.1).rotateX(-PI / 2).translate(0, 0, 1.3), izM = new T.InstancedMesh(izG, new T.MeshBasicMaterial({ color: '#ffe2a8', transparent: true, opacity: .16, depthWrite: false, blending: T.AdditiveBlending, fog: false }), 420); izM.frustumCulled = false; sahne.add(izM);
const buz = new T.InstancedMesh(new T.IcosahedronGeometry(.55, 1), new T.MeshStandardMaterial({ color: '#8fd2f5', roughness: .12, metalness: .1, emissive: '#2b9be0', emissiveIntensity: .75, flatShading: true }), 6); buz.castShadow = true; buz.frustumCulled = false; sahne.add(buz);
const uyari = new T.InstancedMesh(new T.PlaneGeometry(2.5, 17).rotateX(-PI / 2).translate(0, .06, -8.5), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: gokMat.uniforms.t }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float t;void main(){float k=abs(u.x-.5)*2.;float o=smoothstep(1.,.8,k)*(.16+.5*smoothstep(.72,.95,k)+.22*step(.5,fract(u.y*7.+t*1.6+k*.35)));gl_FragColor=vec4(1.,.22,.14,o*smoothstep(0.,.12,u.y)*(1.-u.y)*.95);}' }), 6); uyari.frustumCulled = false; uyari.renderOrder = 3; uyari.material.polygonOffset = true; uyari.material.polygonOffsetFactor = -8; uyari.material.polygonOffsetUnits = -8; sahne.add(uyari);
const enkazG = new T.BoxGeometry(.13, .6, .05), enkazM = new T.InstancedMesh(enkazG, new T.MeshStandardMaterial({ roughness: .8 }), 90); enkazM.castShadow = true; enkazM.frustumCulled = false; for (let i = 0; i < 90; i++) enkazM.setColorAt(i, RK.set(i % 3 ? '#7d4c28' : '#a86f3e')); sahne.add(enkazM);

// ---------- parçacıklar ----------
const PN = 520, pg = new T.BufferGeometry(), pA = ['position', 'renk', 'ozel'].map((a, i) => { const b = new T.BufferAttribute(new Float32Array(PN * 3), 3); b.setUsage(T.DynamicDrawUsage); pg.setAttribute(a, b); return b; }), olc = { value: 1 };
sahne.add(Object.assign(new T.Points(pg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { olc }, vertexShader: 'attribute vec3 renk,ozel;uniform float olc;varying vec4 c;varying float e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=ozel.x*olc/-m.z;c=vec4(renk,ozel.y);e=ozel.z;}', fragmentShader: 'varying vec4 c;varying float e;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);a*=mix(a,1.,.25)*c.a;gl_FragColor=vec4(c.rgb*a,a*(1.-e));}' })), { frustumCulled: false, renderOrder: 5 }));
let par = [];
function toz(x, y, z, o) { if (par.length < 420) par.push({ x, y, z, vx: 0, vy: 0, vz: 0, g: 0, b: .3, bb: 0, o: 1, r: [1, 1, 1], e: 0, s: 0, ...o, m: o.t }); }
const puf = (x, y, z, n, r, hiz = 2, b = .5, e = 0, t = .7) => { for (let i = 0; i < n; i++) { const a = random() * 6.28, v = hiz * (.35 + random()); toz(x, y, z, { vx: cos(a) * v, vz: sin(a) * v, vy: random() * hiz * 1.1, g: e ? 6 : 2, t: t * (.6 + random() * .6), b: b * (.6 + random() * .7), bb: e ? -.1 : .9, r, e, o: e ? 1 : .55 }); } };
const KN = 750, kg = new T.BufferGeometry(), kp = new Float32Array(KN * 3); for (let i = 0; i < KN * 3; i++) kp[i] = random(); kg.setAttribute('position', new T.BufferAttribute(kp, 3));
const karU = { t: gokMat.uniforms.t, olc, yol: { value: 0 }, guc: { value: 1 } };
sahne.add(Object.assign(new T.Points(kg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: karU, vertexShader: 'uniform float t,olc,yol,guc;varying float a;void main(){vec3 p=position;float k=fract(p.x*91.7);vec3 q=vec3((fract(p.x+t*.02*guc+sin(t*.6+k*30.)*.012)-.5)*36.,fract(p.y-t*(.09+k*.07)*guc)*15.,fract(p.z+yol/44.)*44.-34.);vec4 m=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;gl_PointSize=min((.05+k*.07)*olc/-m.z,14.);a=smoothstep(1.5,5.,-m.z)*(.45+k*.5);}', fragmentShader: 'varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,1.,1.,a*smoothstep(1.,.2,d));}' })), { frustumCulled: false, renderOrder: 6 }));

// ---------- oyun durumu ----------
let acilan = 1, bolum, durum = 'hazir', g, saat = 0, faz = 0, sarsinti = 0, cesetler = [], enkaz = [], yazilar = [], kopya = [], bitisT = 0, yakin = 1, kayX = 0, sonOrdu = 0, zaman = 1;
try { acilan = max(1, min(SON_BOLUM, +localStorage.kuzey2 || 1)); } catch {}
const kirmiziP = [.55, .06, .05], altinP = [1, .72, .25], karP = [.93, .96, 1], buzP = [.45, .8, 1];
function olay(ad, o) {
  const x = o ? X(o.x) : 0, z = o ? Z(o.y) : 0;
  if (ad === 'atis') Ses.cal.atis();
  else if (ad === 'isabet') { Ses.cal.isabet(); puf(x + (random() - .5) * .4, o.tip === 'kral' ? 2.5 + random() * 2 : .9, z + .5, 2, o.tip === 'fici' ? [.75, .5, .28] : o.tip === 'kral' ? buzP : altinP, 2.4, .16, 1, .3); }
  else if (ad === 'yikildi') {
    if (o.tip === 'fici') {
      Ses.cal.fici(); puf(x, .6, z, 12, karP, 2.4, .8); yazilar.push({ x, y: 1.9, z, t: 1.2, s: '+' + o.kazanc + ' OKÇU', r: '#ffd873', b: 24 });
      for (let i = 0; i < 14; i++) enkaz.push({ x: x + (random() - .5) * .8, y: .3 + random() * .8, z: z + (random() - .5) * .8, vx: (random() - .5) * 6, vy: 2 + random() * 4, vz: (random() - .7) * 5, a: random() * 6, b: random() * 6, va: (random() - .5) * 14, vb: (random() - .5) * 14, t: 1.7 });
      if (enkaz.length > 90) enkaz.splice(0, enkaz.length - 90);
    } else if (o.tip === 'dusman') { Ses.cal.dusman(); puf(x, .8, z, 5, karP, 1.6, .55); cesetler.push({ q: akincilar, x, z, t: 0, s: 1.02, d: random() < .5 ? -1 : 1, y: random() * .8 - .4 }); }
    else { cesetler.push({ q: kralM, x, z, t: 0, s: 3.1, d: 1, y: 0, kral: 1 }); puf(x, 2.5, z, 46, buzP, 6, .7, 1, 1.3); puf(x, 1, z, 26, karP, 5, 1.8, 0, 1.4); sarsinti = 1; }
  }
  else if (ad === 'kral') Ses.cal.kral(); else if (ad === 'tas') Ses.cal.tas();
  else if (ad === 'iska') { puf(x, .3, 0, 16, buzP, 3, .5, 1); puf(x, .2, 0, 10, karP, 2.5, .9); Ses.cal.patla(); sarsinti = max(sarsinti, .35); }
  else if (ad === 'hasar') { puf(x, .9, 0, 10, o.tip === 'tas' ? buzP : kirmiziP, 3, .4, 1); puf(x, .4, 0, 8, karP, 2, .8); (o.tip === 'tas' ? Ses.cal.patla : Ses.cal.hasar)(); sarsinti = max(sarsinti, .6); $('#kizil').animate([{ opacity: .75 }, { opacity: 0 }], 420); navigator.vibrate?.(40); }
  else if (ad === 'zafer' || ad === 'yenilgi') { bitisT = ad === 'zafer' ? 1.7 : .9; durum = 'bitis'; Ses.cal[ad](); }
}
function baslat(n) {
  bolum = n; durum = 'hazir'; g = yeniOyun(n, olay); cesetler = []; enkaz = []; yazilar = []; par = []; kopya = []; sonOrdu = g.ordu; faz = 0; zaman = 1; kayX = 0; temaKur(temaNo(n));
  karU.guc.value = temaNo(n) === 2 ? 2 : 1; $('#pencere').hidden = true; document.body.dataset.durum = 'hazir';
  $('#baslik b').textContent = 'Bölüm ' + n; $('#baslik i').textContent = TEMALAR[temaNo(n)].ad + (n <= 5 ? ', kolay' : n < 13 ? ', orta' : ', zor');
  $('#bolumNo').textContent = n; $('#kralBar').hidden = true;
}
function pencere2(baslik, metin, dugme, fn, tur = '') {
  $('#pencere').hidden = false; $('#kart').className = tur; $('#kart').innerHTML = `<h2>${baslik}</h2><p>${metin}</p><button class=ana>${dugme}</button><button class=ikinci>Bölümler</button><button class=ikinci id=sesD></button>`;
  const s = $('#sesD'), yaz = () => s.textContent = Ses.acik ? 'Ses açık' : 'Ses kapalı'; yaz(); s.onclick = () => { Ses.hazirla(); Ses.sesDegistir(); yaz(); };
  $('#kart .ana').onclick = fn; $('#kart .ikinci').onclick = () => bolumler(() => pencere2(baslik, metin, dugme, fn, tur));
}
function bolumler(geri) {
  $('#kart').className = ''; $('#kart').innerHTML = '<h2>Bölüm seç</h2><section></section><button class=ikinci>Geri</button>'; $('#kart .ikinci').onclick = geri;
  for (let i = 1; i <= SON_BOLUM; i++) { const e = document.createElement('button'); e.textContent = i; e.disabled = i > acilan; e.className = i === bolum ? 'secili' : ''; e.setAttribute('aria-label', 'Bölüm ' + i); e.onclick = () => baslat(i); $('#kart section').append(e); }
}
function bitir() {
  const z = g.can > 0; durum = 'son';
  if (z) { acilan = max(acilan, min(SON_BOLUM, bolum + 1)); try { localStorage.kuzey2 = acilan; } catch {} }
  const sonra = z && bolum < SON_BOLUM;
  pencere2(z ? bolum === SON_BOLUM ? 'Kuzey kurtuldu' : 'Zafer' : 'Birlik dağıldı', z ? `Buz Kralı devrildi. ${bolum}. bölümü ${g.ordu} okçuyla bitirdin.` : 'Önce fıçıları kırıp okçu topla, sonra yaklaşan akıncılara doğru kay.', sonra ? 'Sonraki bölüm' : 'Tekrar oyna', () => baslat(sonra ? bolum + 1 : bolum), z ? 'zafer' : 'yenilgi');
}
function mola() { if (durum !== 'oyun' && durum !== 'hazir') return; const o = durum; durum = 'mola'; pencere2('Mola', o === 'oyun' ? `Bölüm ${bolum}, ${g.ordu} okçu` : 'Fıçının üzerindeki sayı, kırılması için gereken isabeti gösterir.', 'Devam et', () => { $('#pencere').hidden = true; durum = o; if (o === 'oyun') Ses.hazirla(); }); }
function basla() { if (durum !== 'hazir') return; Ses.hazirla(); durum = 'oyun'; document.body.dataset.durum = 'oyun'; }
// Android tarafı uygulama arka plana geçince bunları kullanır
Object.defineProperty(window, 'state', { get: () => durum === 'oyun' ? 'play' : durum }); window.pause = () => { mola(); Ses.durdur(); };

// ---------- kontroller ----------
let sur = null; const kis = v => max(-139, min(139, v)), alan = $('#sahne');
alan.onpointerdown = e => { basla(); try { alan.setPointerCapture(e.pointerId); } catch {} sur = [e.clientX, g.hedef]; };
alan.onpointermove = e => { if (sur && durum === 'oyun') g.hedef = kis(sur[1] + (e.clientX - sur[0]) * 500 / min(innerWidth, innerHeight * .62)); };
alan.onpointerup = alan.onpointercancel = () => sur = null;
$('#mola').onclick = mola;
onkeydown = e => { if (e.key === 'Escape') mola(); else if (e.key.startsWith('Arrow') && $('#pencere').hidden) { basla(); g.hedef = kis(g.hedef + (e.key === 'ArrowLeft' ? -46 : e.key === 'ArrowRight' ? 46 : 0)); } };
document.onvisibilitychange = () => { if (document.hidden) { if (durum === 'oyun') mola(); Ses.durdur(); } };

let W, H, ko = min(devicePixelRatio || 1, 2);
function boyut() { W = innerWidth; H = innerHeight; cizer.setPixelRatio(ko); cizer.setSize(W, H, false); const y = $('#yazi'), d = min(2, devicePixelRatio || 1); y.width = W * d; y.height = H * d; yazi.setTransform(d, 0, 0, d, 0, 0); kamera.aspect = W / H; const hf = 2 * Math.atan(Math.tan(19.3 * PI / 180) / kamera.aspect) * 180 / PI; kamera.fov = max(44, min(74, hf)); kamera.updateProjectionMatrix(); olc.value = H * ko / 2 / Math.tan(kamera.fov * PI / 360); }
onresize = boyut;

// ---------- kare ----------
const V = new T.Vector3(), kPoz = new T.Vector3(0, 5, 9), kBak = new T.Vector3(), don = PI;
const ekran = (x, y, z) => { V.set(x, y, z).project(kamera); return [(V.x + 1) * W / 2, (1 - V.y) * H / 2, V.z < 1]; };
function etiket(s, x, y, b, r, kalin = 4) { yazi.font = `800 ${b}px ui-rounded,"Roboto",system-ui,sans-serif`; yazi.textAlign = 'center'; yazi.textBaseline = 'middle'; yazi.lineJoin = 'round'; yazi.lineWidth = kalin; yazi.strokeStyle = '#0c1724d9'; yazi.strokeText(s, x, y); yazi.fillStyle = r; yazi.fillText(s, x, y); }
function sahneKur(dt) {
  saat += dt; gokMat.uniforms.t.value = saat;
  const yol = g.yol / 22, kosu = durum === 'oyun' && !g.kral; faz += dt * (kosu ? 9.5 : 0); karU.yol.value = yol;
  parcalar.forEach((p, i) => { let z = -i * L - L / 2 + 14 + yol % (L * 4); if (z > L / 2 + 14) z -= L * 4; p.position.z = z; p.visible = z > -128; const gl = !golgeKapali && z > -46; if (p.userData.g !== gl) { p.userData.g = gl; for (let j = 2; j < p.children.length; j++) p.children[j].castShadow = gl; } });
  kaleG.position.z = -88 + 40 * g.ilerleme * g.ilerleme;
  for (const q of [okcular, lider, akincilar, kralM]) q.count = 0;
  // birlik: geniş ve düzenli saflar
  const gx = X(g.x), n = min(g.ordu, 84);
  while (kopya.length < n) kopya.push({ x: gx + (random() - .5) * 2, z: kopya.length < g.a.ordu ? 0 : -1.5, f: random() * 6 }); kopya.length = n;
  const sig = min(9, max(3, Math.ceil(sqrt(n * 1.7)))); let i = 0;
  for (let s = 0; i < n; s++) { const k = min(s ? sig : max(1, sig - 2), n - i); for (let j = 0; j < k; j++, i++) { const b = kopya[i], jj = (j % 2 ? 1 : -1) * Math.ceil(j / 2) + (k % 2 ? 0 : .5), ge = min(.62, 5.4 / sig), hx = max(-4.25, min(4.25, gx * (1 - s * .015) + jj * ge + (s % 2) * ge * .3)), hz = s * .82 + (abs(jj) * .1) + .1 * sin(i * 9.1);
    const e = 1 - Math.exp(-dt * (i ? 11 : 20)); b.x += (hx - b.x) * e; b.z += (hz - b.z) * e; const eg = max(-.35, min(.35, (hx - b.x) * .35)), f = i ? faz + b.f : faz;
    koy(i ? okcular : lider, b.x, kosu ? abs(sin(f)) * .05 : .008 * sin(saat * 2 + b.f), b.z, i ? .98 + (i * 7 % 5) * .012 : 1.13, don + eg, kosu ? f : sin(saat * 1.4 + b.f) * .1, 0, kosu ? .07 : 0); } }
  if (kosu && random() < dt * 22) toz(gx + (random() - .5) * 3, .08, .5 + random() * 2, { vx: (random() - .5), vy: .6, vz: 1.5, t: .6, b: .3, bb: .8, r: karP, o: .4 });
  // hedefler
  let fn = 0, bn = 0; const et = [];
  for (const o of g.nesne) {
    const x = X(o.x), z = Z(o.y); if (z < -100) continue;
    if (o.tip === 'dusman') { const f = saat * 11 + o.id * 2.1; koy(akincilar, x, abs(sin(f)) * .06, z, 1.02, atan2(gx - x, 9 - z) * .6, durum === 'hazir' ? 0 : f, max(0, o.parla * 9), .1); if (o.can < o.tam) et.push(['bar', x, 2.15, z, o.can / o.tam]); }
    else if (o.tip === 'fici' && fn < 16) { const tr = o.parla > 0 ? .05 : 0; D.position.set(x + tr * sin(saat * 90), 0, z); D.rotation.set(0, o.id, tr * sin(saat * 70)); D.scale.setScalar(1.12); D.updateMatrix(); ficilar.forEach(q => q.setMatrixAt(fn, D.matrix)); fn++; koy(okcular, x, 1.3, z, .86, sin(saat * 1.5 + o.id) * .3, sin(saat * 3) * .1); if (z > -36) et.push(['fici', x, .68, z, o]); }
    else if (o.tip === 'kral') { const yr = o.y < 250; koy(kralM, x, yr ? abs(sin(saat * 5)) * .12 : 0, z, 3.1, cos(g.sure * 1.6) * .28, saat * (yr ? 6 : 4.4), max(0, o.parla * 3), .03); if (random() < dt * 24) toz(x + (random() - .5) * 3, random() * 5, z, { vy: .4, t: 1.1, b: .28, r: buzP, e: 1, o: .8 }); }
    else if (o.tip === 'tas' && bn < 6) { const u = max(0, min(1, (o.y - 253) / 100)); D.position.set(x, .62 + (1 - u) * (1 - u) * 3, z); D.rotation.set(saat * 7, o.id, 0); D.scale.setScalar(1.05); D.updateMatrix(); buz.setMatrixAt(bn, D.matrix); D.position.set(x, 0, .6); D.rotation.set(0, 0, 0); D.scale.setScalar(1); D.updateMatrix(); uyari.setMatrixAt(bn, D.matrix); bn++; for (let k = 0; k < 2; k++) toz(x + (random() - .5) * .5, .6 + (1 - u) * 3 * (1 - u) + random() * .4, z - .4, { vy: .5, vz: -1, t: .45, b: .55, r: buzP, e: 1, o: .5 }); }
  }
  ficilar.forEach(q => { q.count = fn; q.instanceMatrix.needsUpdate = true; }); buz.count = uyari.count = bn; buz.instanceMatrix.needsUpdate = uyari.instanceMatrix.needsUpdate = true;
  // devrilenler
  const ak = kosu ? g.a.hiz / 22 * dt : 0;
  for (const c of cesetler) { c.t += dt; c.z += ak; const v = c.kral ? .9 : .42, u = min(1, c.t / v), e = u * u, bt = max(0, c.t - (c.kral ? 2.6 : 1.3)); koy(c.q, c.x, (c.kral ? .5 : .17) * e - bt * .5, c.z - e * (c.kral ? .4 : .7), c.s, c.y, .8, max(0, .5 - c.t * 4), -1.5 * e, c.d * .15 * e); if (!c.toz && u === 1) { c.toz = 1; puf(c.x, .15, c.z - 1, c.kral ? 40 : 5, karP, c.kral ? 5 : 1.6, c.kral ? 1.7 : .6); if (c.kral) { sarsinti = 1; Ses.cal.patla(); } } }
  cesetler = cesetler.filter(c => c.t < (c.kral ? 9 : 2.6));
  for (const q of [okcular, lider, akincilar, kralM]) { q.instanceMatrix.needsUpdate = true; q.anim.needsUpdate = true; }
  // oklar
  let on = 0; for (const s of g.ok) { if (on >= 420) break; s.k ??= random(); D.position.set(X(s.x), 1.05 + s.k * .2, Z(s.y) - s.k * 1.9); D.rotation.set(0, -atan2(s.v / 40, 865 / 22), 0); D.scale.setScalar(1); D.updateMatrix(); okM.setMatrixAt(on, D.matrix); izM.setMatrixAt(on++, D.matrix); }
  okM.count = izM.count = on; okM.instanceMatrix.needsUpdate = izM.instanceMatrix.needsUpdate = true;
  // tahta parçaları
  let en = 0; for (const p of enkaz) { p.t -= dt; p.vy -= 13 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt + ak; if (p.y < .06) { p.y = .06; p.vy *= -.3; p.vx *= .6; p.vz *= .6; p.va *= .4; p.vb *= .4; } p.a += p.va * dt; p.b += p.vb * dt; D.position.set(p.x, p.y, p.z); D.rotation.set(p.a, p.b, 0); D.scale.setScalar(min(1, p.t * 3)); D.updateMatrix(); enkazM.setMatrixAt(en++, D.matrix); }
  enkaz = enkaz.filter(p => p.t > 0); enkazM.count = en; enkazM.instanceMatrix.needsUpdate = true;
  // parçacıklar + meşale alevleri
  let pi = 0; const yazP = (x, y, z, r, b, o, e) => { if (pi < PN) { pA[0].setXYZ(pi, x, y, z); pA[1].setXYZ(pi, ...r); pA[2].setXYZ(pi++, b, o, e); } };
  for (const p of parcalar) if (p.visible) for (const [mx, mz] of mesaleYer) { const z = p.position.z + mz + L / 2; if (z < -62 || z > 7) continue; yazP(mx, 2.15, z, [1, .42, .12], 2.7 + .25 * sin(saat * 13 + z), .3, 1); for (let k = 0; k < 6; k++) { const h = (saat * 1.5 + k / 6 + mx) % 1; yazP(mx + sin(saat * 6 + k * 4) * .09 * h, 1.82 + h * .75, z, [1, .78 - h * .55, .3 - h * .27], .62 * (1 - h * .75), .95 * (1 - h), 1); } }
  for (const p of par) { p.t -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y = max(.03, p.y + p.vy * dt); p.z += p.vz * dt + ak; const u = max(0, p.t / p.m); yazP(p.x, p.y, p.z, p.r, p.b + p.bb * (1 - u), p.o * u, p.e); }
  par = par.filter(p => p.t > 0); pg.setDrawRange(0, pi); pA.forEach(a => a.needsUpdate = true);
  // kamera
  yakin += ((durum === 'hazir' || (durum === 'mola' && !g.sure) ? 1 : 0) - yakin) * (1 - Math.exp(-dt * 2.6)); const y = yakin * yakin * (3 - 2 * yakin);
  kayX += (gx - kayX) * (1 - Math.exp(-dt * 7)); sarsinti = max(0, sarsinti - dt * 2.2); const sr = sarsinti * sarsinti * .3;
  kPoz.set(kayX * .42 + y * (2.3 + sin(saat * .25) * .5), 9.3 - y * 5.6, 11.6 - y * 3.6); kBak.set(kayX * .34, .4 + y * .75, -8.8 + y * 4.4);
  kamera.position.set(kPoz.x + (random() - .5) * sr, kPoz.y + (random() - .5) * sr, kPoz.z); kamera.lookAt(kBak); kamera.updateMatrixWorld();
  gunes.target.position.set(0, 0, -7); gunes.position.copy(gunes.userData.y).add(gunes.target.position); gok.position.copy(kamera.position);
  // 2B etiketler
  yazi.clearRect(0, 0, W, H); if (durum === 'son') return; const bi = H / 2 / Math.tan(kamera.fov * PI / 360);
  et.sort((a, b) => a[3] - b[3]);
  for (const [t, x, yy, z, v] of et) { const uz = kamera.position.distanceTo(V.set(x, yy, z)), b = bi / uz, [ex, ey] = ekran(x, yy, z + (t === 'fici' ? .7 : 0));
    if (t === 'bar') { const w = b * .8, h = max(3, b * .1); yazi.fillStyle = '#0c1724b0'; yazi.beginPath(); yazi.roundRect(ex - w / 2, ey, w, h, h / 2); yazi.fill(); yazi.fillStyle = '#ff5a4a'; yazi.beginPath(); yazi.roundRect(ex - w / 2, ey, max(h, w * v), h, h / 2); yazi.fill(); }
    else { etiket(max(0, v.can), ex, ey, max(13, b * .62), '#fff', max(3, b * .11)); const [qx, qy] = ekran(x, 3.2, z); etiket('+' + v.kazanc, qx, qy, max(12, b * .46), '#ffd873', max(3, b * .09)); } }
  for (const q of yazilar) { q.t -= dt; q.y += dt * 1.5; q.z += ak; const [ex, ey] = ekran(q.x, q.y, q.z); yazi.globalAlpha = min(1, q.t * 2.5); etiket(q.s, ex, ey, q.b, q.r, 5); yazi.globalAlpha = 1; } yazilar = yazilar.filter(q => q.t > 0);
  if (durum === 'oyun') { const [ex, ey] = ekran(gx, 2.5, 0); sonOrdu += (g.ordu - sonOrdu) * min(1, dt * 9); etiket(Math.round(sonOrdu), ex, ey, 25 + min(9, abs(g.ordu - sonOrdu) * 2.5), '#fff', 6); }
}
let hudS = '';
function hud() {
  const k = g.kral, s = [g.can, floor(g.ilerleme * 100), k ? Math.ceil(k.can / k.tam * 200) : -1].join(); if (s === hudS) return; hudS = s;
  $('#can').style.setProperty('--v', max(0, g.can) / 100); $('#can b').textContent = max(0, g.can); $('#yol').style.setProperty('--v', g.ilerleme);
  $('#kralBar').hidden = !k; if (k) $('#kralBar').style.setProperty('--v', max(0, k.can / k.tam));
}
let son = 0, golgeKapali = false, ort = 16, sayac = 0;
function kare(t) {
  requestAnimationFrame(kare); const ham = t - son; son = t; const dt = min(.07, max(0, ham / 1000));
  ilerlet(dt); cizer.render(sahne, kamera);
  // yavaş telefonda çözünürlüğü, sonra gölge ayrıntısını kademeli düşür
  if (ham < 250) { ort += (ham - ort) * .05; if (++sayac > 70) { sayac = 0; if (ort > 24) { if (ko > .85) { ko = max(.85, ko - .3); boyut(); } else if (gunes.shadow.mapSize.x > 800) { gunes.shadow.mapSize.set(768, 768); gunes.shadow.map?.dispose(); gunes.shadow.map = null; } else golgeKapali = true; } } }
}
function ilerlet(dt) {
  if (durum === 'bitis') { zaman = .45; if ((bitisT -= dt) <= 0) bitir(); } else zaman = 1;
  let k = durum === 'oyun' ? dt : 0; while (k > 0 && durum === 'oyun') { g.adim(min(k, 1 / 90)); k -= 1 / 90; }
  sahneKur((durum === 'mola' ? 0 : dt) * zaman); hud();
}
boyut(); baslat(acilan);
if (HATA_AYIKLA) { window.__t = { sahne, cizer, kamera, ilerlet, baslat, ciz: () => cizer.render(sahne, kamera), get g() { return g; }, basla, tema: temaKur }; $('#yukle').remove(); }
else { cizer.compile(sahne, kamera); requestAnimationFrame(t => { son = t; kare(t); requestAnimationFrame(() => $('#yukle').remove()); }); }
