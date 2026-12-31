// IKON dan RILIS datang dari ikon.js dan rilis.js. Skrip biasa (bukan module) supaya index.html bisa dibuka langsung.
(() => {
'use strict';
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const tenang = matchMedia('(prefers-reduced-motion: reduce)'), LEMON = '#D8FF4A', NS = 'http://www.w3.org/2000/svg';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - clamp(t)) ** 4;
const pegas = t => t <= 0 ? 0 : 1 - Math.exp(-9.5 * t) * (Math.cos(12.5 * t) + .76 * Math.sin(12.5 * t));
const dua = n => String(n).padStart(2, '0'), jam = h => `${dua(Math.floor(h + 1e-6))}.${dua(Math.round((h % 1) * 60) % 60)}`;
const ikon = n => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${IKON[n]}"/></svg>`;
let raf = 0, sedang = false, minta = false; // satu frame hanya boleh menjadwalkan satu frame berikutnya
const mouse = { x: innerWidth * .62, y: innerHeight * .7 };

// ===== Rell: tiga goresan, angka yang sama dengan aplikasinya =====
const MUKA = {
  netral: [[42,47,42,58,42,69,15],[78,47,78,58,78,69,15],[54,88,60,93,66,88,5.5]], senang: [[31,63,42,43,53,63,10],[67,63,78,43,89,63,10],[49,83,60,99,71,83,6.5]],
  mengantuk: [[32,62,42,67,52,62,8],[68,62,78,67,88,62,8],[56,87,60,87,64,87,5.5]], fokus: [[34,59,42,59,50,60,13],[86,59,78,59,70,60,13],[54,88,60,88,66,88,5.5]],
  kaget: [[42,56,42,56.05,42,56.1,27],[78,56,78,56.05,78,56.1,27],[60,92,60,92.05,60,92.1,10]],
};
MUKA.kerling = [MUKA.netral[0], MUKA.senang[1], MUKA.senang[2]];
class Rell {
  static semua = [];
  constructor(svg) {
    const jenis = svg.dataset.rell; this.svg = svg; this.kecil = jenis === 'kecil'; const gelap = jenis === 'video';
    svg.setAttribute('viewBox', this.kecil ? '25 23 70 70' : '14 20 92 92');
    this.g = MUKA.netral.map((_, i) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('fill', 'none'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke', gelap ? '#000' : i === 2 ? LEMON : '#fff'); if (i === 2 && this.kecil) p.style.display = 'none'; svg.append(p); return p; });
    this.dari = this.ke = MUKA.netral; this.t0 = -9; this.dasar = 'netral'; this.look = [0, 0]; this.kedip = -1e9; this.berikut = performance.now() + 1800 + Math.random() * 2500; this.tampak = false;
    new IntersectionObserver(([e]) => { this.tampak = e.isIntersecting; bangun(); }).observe(svg); Rell.semua.push(this);
  }
  kini(t) { const p = tenang.matches ? 1 : pegas((t - this.t0) / 1000); return this.dari.map((s, i) => s.map((v, j) => lerp(v, this.ke[i][j], p))); }
  pasang(m) { const t = performance.now(); this.dari = this.kini(t); this.ke = MUKA[m]; this.t0 = t; bangun(); }
  suasana(m) { if (this.dasar === m) return; this.dasar = m; if (!this.reaksi) this.pasang(m); }
  colek() { clearTimeout(this.reaksi); this.pasang('kaget'); this.reaksi = setTimeout(() => { this.pasang('kerling'); this.reaksi = setTimeout(() => { this.reaksi = 0; this.pasang(this.dasar); }, 900); }, 420); }
  gambar(t) {
    const r = this.svg.getBoundingClientRect(), tx = this.kecil ? 0 : 9 * Math.tanh((mouse.x - r.x - r.width / 2) / 220), ty = this.kecil ? 0 : 6 * Math.tanh((mouse.y - r.y - r.height / 2) / 200);
    this.look = [lerp(this.look[0], tx, .16), lerp(this.look[1], ty, .16)];
    if (t > this.berikut) { this.kedip = t; this.berikut = t + 2400 + Math.random() * 3200; }
    const d = (t - this.kedip) / 1000, lid = d < .07 ? lerp(1, .1, d / .07) : d < .2 ? lerp(.1, 1, ease((d - .07) / .13)) : 1;
    this.kini(t).forEach((s, i) => { const [x0, y0, xc, yc, x1, y1, w] = s, m = (y0 + y1) / 2, k = i < 2 ? lid : 1, f = i < 2 ? 1 : .6, p = this.g[i]; p.setAttribute('d', `M${x0} ${y0}Q${xc} ${yc} ${x1} ${y1 + .01}`); p.setAttribute('stroke-width', Math.max(.5, w)); p.setAttribute('transform', `translate(${this.look[0] * f} ${m + this.look[1] * f}) scale(1 ${k}) translate(0 ${-m})`); });
  }
}
$$('[data-rell]').forEach(s => new Rell(s));
const [rPil, rUtama, rVideo, rUnduh] = ['kecil', 'utama', 'video', 'unduh'].map(j => Rell.semua.find(r => r.svg.dataset.rell === j));
rPil.dasar = 'senang'; rPil.pasang('senang'); rVideo.dasar = 'senang'; rVideo.pasang('senang');

// mata raksasa di latar
const mata = $$('.mata'); let mx = 0, my = 0, lidT = 2500, lidDi = -1e9;
function gambarMata(t) {
  mx = lerp(mx, 56 * Math.tanh((mouse.x - innerWidth / 2) / 460), .1); my = lerp(my, 34 * Math.tanh((mouse.y - innerHeight * .7) / 360), .1);
  if (t > lidT) { lidDi = t; lidT = t + 3200 + Math.random() * 3000; } const d = (t - lidDi) / 1000, lid = d < .08 ? lerp(1, .08, d / .08) : d < .24 ? lerp(.08, 1, ease((d - .08) / .16)) : 1;
  mata.forEach((m, i) => { const k = i ? .4 : 1; for (const e of m.children) e.style.transform = `translate(-50%,-50%) translate(${(mx * k).toFixed(1)}px,${(my * k).toFixed(1)}px) scaleY(${lid.toFixed(3)})`; });
}

// ===== goresan di canvas =====
const papan = [];
/** Canvas tajam di semua layar; gambar(g, w, h, m, umur) dipanggil hanya saat perlu. m = posisi kursor di canvas atau null. */
function kanvas(sel, gambar) {
  const c = $(sel), g = c.getContext('2d'), p = { c, kotor: true, m: null, mulai: performance.now(), hidup: 0 };
  p.lukis = t => { const w = c.clientWidth, h = c.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w || !h) return; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); gambar(g, w, h, p.m, tenang.matches ? 9 : (t - p.mulai) / 1000); };
  p.kena = () => { p.kotor = true; bangun(); };
  const luar = c.nextElementSibling?.type === 'range' ? c.nextElementSibling : c;
  luar.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(); p.m = [e.clientX - r.x, e.clientY - r.y]; p.kena(); });
  for (const ev of ['pointerleave', 'pointercancel']) luar.addEventListener(ev, () => { p.m = null; p.kena(); });
  p.ulang = () => { p.mulai = performance.now(); p.hidup = p.mulai + 1100; p.kena(); };
  new ResizeObserver(p.kena).observe(c); papan.push(p); return p;
}
const goresan = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, w / 2); g.fill(); };
const dekat = (x, m, r) => m ? Math.exp(-(((x - m[0]) / r) ** 2)) : 0;
const teks = (g, s, x, y, c, w, px = 12, tebal = 600) => { g.font = `${tebal} ${px}px "Segoe UI Variable Text","Segoe UI",system-ui`; g.fillStyle = c; const l = g.measureText(s).width; g.fillText(s, clamp(x - l / 2, 0, w - l), y); };

// ===== satu detak gambar; tidur saat tidak ada yang berubah =====
const heroEl = $('.hero'), hariEl = $('.hari'); let mataTampak = true;
new IntersectionObserver(es => { es.forEach(e => e.target.dataset.tampak = e.isIntersecting ? 1 : ''); mataTampak = !!(heroEl.dataset.tampak || hariEl.dataset.tampak); bangun(); }).observe(heroEl);
new IntersectionObserver(([e]) => { hariEl.dataset.tampak = e.isIntersecting ? 1 : ''; mataTampak = !!(heroEl.dataset.tampak || hariEl.dataset.tampak); bangun(); }).observe(hariEl);
function bangun() { if (sedang) { minta = true; return; } if (!raf && !document.hidden) raf = requestAnimationFrame(detak); }
function detak(t) {
  raf = 0; sedang = true; minta = false; let lagi = false;
  for (const r of Rell.semua) if (r.tampak && !(r === rUtama && !(buka && aktif === 'beranda')) && !(r === rPil && buka)) { r.gambar(t); lagi = true; }
  if (mataTampak && !tenang.matches) { gambarMata(t); lagi = true; }
  for (const p of papan) if (p.kotor || t < p.hidup) { p.kotor = false; p.lukis(t); if (t < p.hidup) lagi = true; }
  if (main) { langkahMusik(t); lagi = true; } if (jalan) { langkahFokus(t); lagi = true; }
  sedang = false; if (lagi || minta) bangun();
}
document.addEventListener('visibilitychange', bangun);
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

// ===== notch =====
const notch = $('#notch'), TAB = [['beranda', 'Home', 'Beranda'], ['musik', 'Music', 'Musik'], ['fokus', 'Timer', 'Fokus'], ['tugas', 'Tasks', 'Tugas'], ['salat', 'Moon', 'Salat'], ['layar', 'Hourglass', 'Waktu layar']];
let buka = true, aktif = 'beranda', dipaksa = false, tutupNanti = 0;
$('#tab').innerHTML = '<i></i>' + TAB.map(([id, ic, n]) => `<button role="tab" id="t-${id}" data-tab="${id}" aria-label="${n}" title="${n}">${ikon(ic)}</button>`).join('');
$$('#isi>section').forEach(s => { s.setAttribute('role', 'tabpanel'); s.setAttribute('aria-labelledby', 't-' + s.dataset.panel); });
function pilih(id, fokus) {
  const lama = TAB.findIndex(t => t[0] === aktif), i = TAB.findIndex(t => t[0] === id); aktif = id; $('#isi').style.setProperty('--arah', i >= lama ? '18px' : '-18px');
  $$('#isi>section').forEach(s => s.hidden = s.dataset.panel !== id);
  $$('#tab button').forEach(b => { const a = b.dataset.tab === id; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1; if (a) { $('#tab i').style.translate = b.offsetLeft - 4 + 'px 0'; if (fokus) b.focus(); } });
  $('#tabNama').textContent = TAB[i][2]; ({ musik: pLagu, fokus: pCincin, salat: pHari, layar: pMinggu })[id]?.ulang(); bangun();
}
$('#tab').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pilih(b.dataset.tab); });
$('#tab').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pilih(TAB[(TAB.findIndex(t => t[0] === aktif) + d + TAB.length) % TAB.length][0], true); } });
function atur(b) { if (b === buka) return; buka = b; notch.dataset.buka = b ? 1 : 0; $('#pil').setAttribute('aria-expanded', b); $('#panel').inert = !b; if (b) pilih(aktif); bangun(); }
const diAtas = () => scrollY < 90;
let diPuncak = true;
addEventListener('scroll', () => { const a = diAtas(); if (diPuncak && !a) dipaksa = false; diPuncak = a; if (a) atur(true); else if (!dipaksa) atur(false); gulirHari(); }, { passive: true });
$('#pil').addEventListener('click', () => { dipaksa = true; atur(true); $('#tab [aria-selected=true]').focus({ preventScroll: true }); });
notch.addEventListener('pointerenter', e => { clearTimeout(tutupNanti); if (e.pointerType === 'mouse' && !e.target.closest?.('.pil-unduh')) { dipaksa = true; tutupNanti = setTimeout(() => notch.matches(':hover') && !$('.pil-unduh').matches(':hover') && atur(true), 140); } });
notch.addEventListener('pointerleave', e => { clearTimeout(tutupNanti); if (e.pointerType === 'mouse' && !diAtas()) tutupNanti = setTimeout(() => { if (!notch.contains(document.activeElement) || !document.activeElement.matches('input')) { dipaksa = false; atur(false); } }, 420); });
addEventListener('pointerdown', e => { if (!notch.contains(e.target) && !diAtas()) { dipaksa = false; atur(false); } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !diAtas()) { dipaksa = false; atur(false); $('#pil').focus({ preventScroll: true }); } });

function jamKini() { const d = new Date(), h = d.getHours(), s = `${dua(h)}.${dua(d.getMinutes())}`; $$('[data-jam]').forEach(e => e.textContent = s); $('#sapa').textContent = 'Selamat ' + (h < 4 || h >= 18 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'siang' : 'sore'); return h + d.getMinutes() / 60; }
const UCAP = ['Hai! Geli, tahu.', 'Aku melirik ke mana pun kursormu pergi.', 'Coba tab Fokus, garisnya bisa habis.', 'Kalau kamu gulir, aku mengecil sendiri.']; let ucap = 0;
$('.muka').addEventListener('click', () => { rUtama.colek(); $('#barisRell').textContent = UCAP[ucap++ % UCAP.length]; });

// --- musik ---
const SAMPUL = `<rect width="480" height="480" fill="#FF5B35"/><rect x="96" y="-60" width="288" height="220" rx="60"/><rect x="196" y="48" width="28" height="72" rx="14" fill="#fff"/><rect x="256" y="48" width="28" height="72" rx="14" fill="#fff"/>` +
  Array.from({ length: 15 }, (_, i) => { const h = 54 + 120 * Math.abs(Math.sin(i * .62 + .5)); return `<rect x="${33 + i * 28.6}" y="${440 - h}" width="14" height="${h}" rx="7" fill="${i % 5 === 2 ? '#141210' : '#FFD3B8'}"/>`; }).join('');
$('#sampul').innerHTML = SAMPUL;
const LIRIK = [[12, 'Pagi masih malu-malu di jendela'], [16.5, 'Kopi hangat, tugas menunggu di meja'], [21, 'Aku hinggap di tepi layarmu'], [25.4, 'Menjaga harimu tetap teratur'], [30, 'Satu lagu, satu fokus, satu langkah'], [34.5, 'Pelan-pelan, semua pasti selesai'], [41, 'Kalau lelah, berhenti sebentar'], [45.5, 'Regangkan badan, tarik napas panjang'], [50, 'Aku di sini, tak akan ke mana'], [54.5, 'Dua mata kecil di ujung pandangan'], [59, 'Satu lagu, satu fokus, satu langkah'], [63.5, 'Pelan-pelan, semua pasti selesai'], [70, '']];
let pos = 50, main = false, tMusik = 0, detik = -1; const rLagu = $('#lagu-r');
const pLagu = kanvas('#lagu', (g, w, h, m, u) => { const n = Math.floor((w - 3) / 8) + 1, lit = Math.round(pos / 200 * n), gr = ease(u / .7); for (let i = 0; i < n; i++) { const x = 1.5 + i * (w - 3) / (n - 1), b = h * (i === lit - 1 ? .8 : .42); goresan(g, x, h / 2, 3, (b + (h - b) * dekat(x, m, 20)) * clamp(gr * 2 - i / n, .15, 1), i < lit ? '#FF5B35' : '#3A3A3C'); } });
function tulisMusik() { const s = Math.floor(pos); if (s === detik) return; detik = s; $('#lagu-a').textContent = `${s / 60 | 0}:${dua(s % 60)}`; rLagu.value = s; rLagu.setAttribute('aria-valuetext', `${s / 60 | 0} menit ${s % 60} detik`); $('#lirik').textContent = LIRIK.findLast(l => l[0] <= pos % 70)?.[1] || LIRIK[0][1]; pLagu.kena(); }
function langkahMusik(t) { pos = (pos + (t - tMusik) / 1000) % 200; tMusik = t; tulisMusik(); }
function putar(b) { main = b; tMusik = performance.now(); $('#putar').innerHTML = ikon(b ? 'Pause' : 'Play'); status(); bangun(); }
rLagu.addEventListener('input', () => { pos = +rLagu.value; detik = -1; tulisMusik(); }); $('#putar').addEventListener('click', () => putar(!main));

// --- fokus (60 kali lebih cepat) ---
let sisa = 1500, jalan = false, tFokus = 0, det = -1;
const pCincin = kanvas('#cincin', (g, w, h, m, u) => { const R = w / 2, left = sisa / 25, T = w * .078, head = Math.ceil(left) - 1, gr = ease(u / .8); for (let i = 0; i < 60; i++) { const l = T * (i === head ? 1.35 : 1) * clamp(gr * 3 - i / 30, .15, 1); g.save(); g.translate(R, R); g.rotate(i * Math.PI / 30); for (const [c, a] of [['#2C2C2E', 1], [LEMON, clamp(left - i)]]) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.roundRect(-2, -R + T * 1.35 - l, 4, l, 2); g.fill(); } g.restore(); } });
function tulisFokus() { const s = Math.ceil(sisa); if (s !== det) { det = s; $('#sisa').textContent = `${dua(s / 60 | 0)}:${dua(s % 60)}`; if (!buka) status(); } $('#fase').textContent = sisa <= 0 ? 'Selesai' : jalan ? 'Fokus' : sisa < 1500 ? 'Jeda' : 'Siap'; $('#fokusMulai').textContent = jalan ? 'Jeda' : sisa <= 0 ? 'Lagi' : sisa < 1500 ? 'Lanjut' : 'Mulai'; pCincin.kena(); }
function langkahFokus(t) { sisa = Math.max(0, sisa - (t - tFokus) * .06); tFokus = t; if (sisa <= 0) { jalan = false; rPil.suasana('senang'); status(); } tulisFokus(); }
$('#fokusMulai').addEventListener('click', () => { if (sisa <= 0) sisa = 1500; jalan = !jalan; tFokus = performance.now(); rPil.suasana(jalan ? 'fokus' : 'senang'); tulisFokus(); status(); bangun(); });
$('#fokusUlang').addEventListener('click', () => { sisa = 1500; jalan = false; rPil.suasana('senang'); tulisFokus(); status(); pCincin.ulang(); });
function status() { $('#pilStatus').innerHTML = jalan ? `<b class="lemon">${$('#sisa').textContent}</b>` : `<svg viewBox="0 0 480 480" aria-hidden="true">${SAMPUL}</svg>`; }

// --- tugas ---
const POLA = /\b(?:jam\s*)?([01]?\d|2[0-3])[.:]([0-5]\d)\b/i;
function baca(s) { const j = s.match(POLA), b = /\bbesok\b/i.test(s); return { teks: s.replace(POLA, '').replace(/\bbesok\b/i, '').replace(/\s+/g, ' ').trim(), kapan: [b && 'besok', j && `${dua(j[1])}.${j[2]}`].filter(Boolean).join(' ') }; }
function tambah({ teks: s, kapan }, beres) { const li = document.createElement('li'), l = document.createElement('label'), c = document.createElement('input'), n = document.createElement('span'), w = document.createElement('time'); c.type = 'checkbox'; c.checked = !!beres; n.textContent = s; w.textContent = kapan; l.append(c, n, w); li.append(l); $('#daftar').prepend(li); }
[['Revisi laporan bab 3', '16.30'], ['Rapat tim desain', '15.00']].forEach(([a, b]) => tambah({ teks: a, kapan: b })); tambah({ teks: 'Kirim laporan mingguan', kapan: '09.00' }, true);
$('#tugasBaru').addEventListener('input', e => $('#tugasJam').textContent = baca(e.target.value).kapan);
$('#formTugas').addEventListener('submit', e => { e.preventDefault(); const i = $('#tugasBaru'), b = baca(i.value); if (!b.teks) return; tambah(b); $('#daftar').scrollTop = 0; i.value = ''; $('#tugasJam').textContent = ''; });

// --- salat ---
const SALAT = [['Subuh', 4 + 18 / 60], ['Dzuhur', 11 + 59 / 60], ['Ashar', 15 + 25 / 60], ['Maghrib', 18.2], ['Isya', 19 + 28 / 60]]; let kini = 14.33;
function hitungSalat() { const i = SALAT.findIndex(s => s[1] > kini), n = SALAT[Math.max(0, i)], d = (n[1] - kini + 24) % 24, m = Math.round(d * 60); $('#salatNama').textContent = n[0]; $('#salatJam').textContent = jam(n[1]); $('#salatSisa').textContent = m >= 60 ? `${m / 60 | 0} jam ${m % 60} menit lagi` : `${m} menit lagi`; return Math.max(0, i); }
const pHari = kanvas('#hari', (g, w, h, m, u) => {
  const t0 = SALAT[0][1] - 1.1, t1 = SALAT[4][1] + 1.1, X = v => 4 + (v - t0) / (t1 - t0) * (w - 8), mid = h - 76, gr = ease(u / .8), nx = hitungSalat(), now = kini > SALAT[4][1] ? t0 : Math.max(kini, t0), sempit = w < 420, bagi = sempit ? 3 : 6;
  for (let k = Math.ceil(t0 * bagi); k / bagi <= t1; k++) { const v = k / bagi, x = X(v); goresan(g, x, mid, 2.5, ((k % bagi ? 14 : 24) + 20 * dekat(x, m, 26)) * clamp(gr * 2 - x / w, .12, 1), v < now ? '#3A3A3C' : v < SALAT[nx][1] ? LEMON : '#6b6b70'); }
  SALAT.forEach(([n, v], i) => { const x = X(v), hv = m && Math.abs(x - m[0]) < 20, lewat = i !== nx && v <= now; goresan(g, x, mid, 14, 60, '#000'); goresan(g, x, mid, 7, (i === nx || hv ? 62 : 50) * clamp(gr * 2 - x / w, .15, 1), i === nx ? LEMON : lewat ? '#6b6b70' : '#fff'); const geser = sempit && i === 4 ? 10 : sempit && i === 3 ? -8 : 0; teks(g, n, x + geser, h - 22, i === nx || hv ? '#fff' : '#a3a3a6', w); teks(g, jam(v), x + geser, h - 5, i === nx ? LEMON : hv ? '#fff' : '#a3a3a6', w); });
  const ex = clamp(X(now), 12, w - 12), l = m ? 2.4 * Math.tanh((m[0] - ex) / 80) : 1.4; goresan(g, ex - 6 + l, mid - 48, 6, 17, '#fff'); goresan(g, ex + 6 + l, mid - 48, 6, 17, '#fff'); goresan(g, ex, mid, 3, 38, '#fff');
  if (m && Math.abs(m[0] - ex) > 34 && !SALAT.some(s => Math.abs(X(s[1]) - m[0]) < 20)) teks(g, jam(t0 + (m[0] - 4) / (w - 8) * (t1 - t0)), m[0], mid - 36, '#a3a3a6', w);
});

// --- waktu layar ---
const LAYAR = [['Jum', 5], ['Sab', 6.25], ['Min', 4.5], ['Sen', 7.75], ['Sel', 4], ['Rab', 7.25], ['Kam', 4.07]];
const pMinggu = kanvas('#minggu', (g, w, h, m, u) => { const s = w / 7, cw = Math.min(s - 6, 38), b = h - 20, st = (b - 18) / 8, hv = m ? clamp(Math.floor(m[0] / s), 0, 6) : -1, gr = ease((u - .08) / .9);
  LAYAR.forEach(([n, v], i) => { for (let r = 0; r < 8; r++) { const x = s * i + (s - cw) / 2, y = b - st * (r + 1) + (st - 5) / 2, p = clamp(v * gr - r); for (const [c, q] of [['#232326', 1], [i === hv ? '#fff' : i === 6 ? LEMON : '#6b6b70', p]]) if (q > .02) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(5, cw * q), 5, 2.5); g.fill(); } } teks(g, n, s * (i + .5), h - 3, i === hv || i === 6 ? '#fff' : '#a3a3a6', w); });
  g.strokeStyle = '#a3a3a6'; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(0, b - st * 6); g.lineTo(w, b - st * 6); g.stroke(); g.setLineDash([]); if (hv >= 0) { const v = LAYAR[hv][1]; teks(g, `${v | 0} j ${Math.round(v % 1 * 60)} m`, s * (hv + .5), 12, '#fff', w); } });

// ===== satu hari =====
const HARI = [[8, 'Tugas', 'Tulis "Rapat 15.00" dan pengingatnya jadi sendiri. Nanti Rell yang mengetuk.', 'tugas', '#D8FF4A', '#C9EF33'], [9.5, 'Fokus', 'Enam puluh garis untuk 25 menit. Selama garisnya masih ada, pengingat gerak ditahan.', 'fokus', '#E7E7E1', '#DADAD3'], [12, 'Rehat', 'Kelamaan duduk? Rell makin gelisah, lalu mengajakmu berdiri.', 'rehat', '#D8FF4A', '#C9EF33'],
  [14.33, 'Salat', 'Satu hari jadi satu penggaris, dan Rell berdiri di jam sekarang. Dihitung offline untuk kotamu.', 'salat', '#E7E7E1', '#DADAD3'], [16, 'Musik', 'Foto album dan lirik dari Spotify atau YouTube. Warna tombolnya mengikuti sampul.', 'musik', '#FF5B35', '#F24A24'], [21, 'Waktu layar', 'Satu garis satu jam. Kalau batasmu lewat, Rell sudah mengantuk duluan.', 'layar', '#24241A', '#33332a']];
const layarEl = $('#layarLaptop'), gbr = HARI.map(([, n, , f]) => { const i = new Image(720, 360); i.src = `gambar/${f}.webp`; i.alt = `Tampilan ${n} di Derell`; i.loading = 'lazy'; layarEl.append(i); return i; }), rHari = $('#penggaris-r'); let langkah = -1, jamHari = 8;
const pJam = kanvas('#penggaris', (g, w, h, m) => { const X = v => 14 + (v - 7) / 15 * (w - 28), mid = 44, bagi = w < 600 ? 2 : 6; for (let k = 7 * bagi; k <= 22 * bagi; k++) { const v = k / bagi, x = X(v); goresan(g, x, mid, 3, (k % bagi ? 14 : 26) + 22 * dekat(x, m, 30) + 20 * Math.exp(-(((v - jamHari) / .5) ** 2)), v <= jamHari ? '#000' : '#b3b3aa'); } HARI.forEach((s, i) => { const x = X(s[0]); goresan(g, x, mid, 9, i === langkah ? 72 : 50, i === langkah ? '#000' : s[0] <= jamHari ? '#000' : '#8d8d84'); if (w > 520 || i === langkah) teks(g, jam(s[0]), x, h - 4, i === langkah ? '#000' : '#6d6d65', w, 13); }); });
function tampilHari(i) { if (i === langkah) return; langkah = i; const [j, n, s, , a, b] = HARI[i]; $('#hNama').textContent = n; $('#hTeks').textContent = s; rHari.value = i; rHari.setAttribute('aria-valuetext', `${jam(j)}, ${n}`); layarEl.style.setProperty('--a', a); layarEl.style.setProperty('--b', b); gbr.forEach((g, k) => g.classList.toggle('aktif', k === i)); pJam.kena(); }
function gulirHari() { const r = hariEl.getBoundingClientRect(), p = clamp(-r.top / (r.height - innerHeight)) * (HARI.length - .01), i = Math.floor(p), f = clamp((p - i - .6) / .4); if (r.bottom < 0 || r.top > innerHeight) return; const n = HARI[Math.min(i + 1, HARI.length - 1)][0]; jamHari = lerp(HARI[i][0], n, f); $('#hJam').textContent = jam(Math.floor(jamHari * 12 + .01) / 12 === jamHari ? jamHari : f ? Math.floor(jamHari * 12) / 12 : jamHari); tampilHari(i); pJam.kena(); }
function keHari(i) { const r = hariEl.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (i + .3) / HARI.length * (r.height - innerHeight), behavior: tenang.matches ? 'auto' : 'smooth' }); }
rHari.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); keHari(clamp(langkah + d, 0, 5)); } });
rHari.addEventListener('pointerdown', e => { e.preventDefault(); const r = rHari.getBoundingClientRect(), v = 7 + (e.clientX - r.x - 14) / (r.width - 28) * 15; let b = 0; HARI.forEach((s, i) => { if (Math.abs(s[0] - v) < Math.abs(HARI[b][0] - v)) b = i; }); keHari(b); });

// ===== video, daftar fitur, unduhan =====
const vid = $('#vid'), tombolV = $('#vidMain'); tombolV.addEventListener('click', () => { rVideo.colek(); tombolV.classList.add('pergi'); vid.controls = true; vid.play().catch(() => {}); vid.focus(); }); vid.addEventListener('ended', () => { tombolV.classList.remove('pergi'); vid.controls = false; });
$('#lain').innerHTML = [['Mic', 'Dikte', 'Tahan, bicara, lepas. Ucapanmu jadi teks di aplikasi yang sedang dibuka.', 'Ctrl + Win'], ['Crop', 'Jepret', 'Potret sebagian layar, beri coretan, atau ambil teks dari gambarnya.', 'Alt + Shift + S'], ['Clipboard', 'Papan', 'Riwayat teks dan gambar yang pernah kamu salin.'], ['Tray', 'Rak', 'Seret file ke notch, ambil lagi saat dibutuhkan.'], ['Waves', 'Suara latar', 'Hujan, kafe, ombak, dan sebelas suara lain yang bisa dicampur.'], ['Sliders', 'Kontrol', 'Volume tiap aplikasi, kecerahan, Wi-Fi, dan Bluetooth.'], ['Camera', 'Kaca', 'Cek muka sebelum rapat. Kamera hanya menyala saat panelnya terbuka.'], ['Bell', 'Notifikasi', 'Notifikasi dari aplikasi lain ikut tampil di notch.']]
  .map(([i, n, s, k]) => `<div>${ikon(i)}<dt>${n}</dt>${k ? `<kbd>${k}</kbd>` : ''}<dd>${s}</dd></div>`).join('');
$('#versi').textContent = RILIS.versi; $('#shaNama').textContent = RILIS.lengkap.file;
for (const j of ['lengkap', 'ringan']) { const a = $(`[data-unduh=${j}]`), r = RILIS[j]; a.href = r.url; a.innerHTML = `${ikon('Download').replace('<svg', '<svg width="20" height="20"')}${String(r.mb).replace('.', ',')} MB`; a.setAttribute('aria-label', `Unduh versi ${j}, ${r.mb} MB`); $(`[data-sha=${j}]`).textContent = r.sha; a.addEventListener('click', () => rUnduh.colek()); }
function pilihOS(o) { $$('#os button').forEach(b => { const a = b.dataset.os === o; b.setAttribute('aria-selected', a); b.tabIndex = a ? 0 : -1; $('#os-' + b.dataset.os).hidden = !a; }); rUnduh.suasana(o === 'windows' ? 'senang' : 'mengantuk'); }
$('#os').addEventListener('click', e => e.target.dataset.os && pilihOS(e.target.dataset.os));
$('#os').addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const b = $$('#os button'), n = b[(b.findIndex(x => x.tabIndex === 0) + d + 3) % 3]; pilihOS(n.dataset.os); n.focus(); } });
const ua = navigator.userAgent; pilihOS(/Android|iPhone|iPad/.test(ua) ? 'windows' : /Mac/.test(ua) ? 'mac' : /Linux|X11/.test(ua) ? 'linux' : 'windows');
$('#salin').addEventListener('click', async e => { try { await navigator.clipboard.writeText(location.href.split('#')[0]); e.target.textContent = 'tautan sudah disalin'; } catch { prompt('Salin tautan ini:', location.href.split('#')[0]); } });

// ===== mulai =====
kini = jamKini(); setInterval(() => { kini = jamKini(); pHari.kena(); }, 15000);
putar(false); tulisMusik(); tulisFokus(); hitungSalat(); tampilHari(0); pilih('beranda'); if (!diAtas()) atur(false); gulirHari(); document.fonts.ready.then(() => pilih(aktif)); bangun();
})();
