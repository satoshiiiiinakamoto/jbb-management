/* ============================================================
   Mesin gambar simulasi alis dan bulu mata.
   Semua koordinat dalam piksel kanvas.
   ============================================================ */

/* ---------- indeks titik MediaPipe (sudah diverifikasi pada foto uji) ---------- */
const IDX = {
  alisKaAtas: [70, 63, 105, 66, 107],      // luar -> dalam
  alisKaBawah: [46, 53, 52, 65, 55],
  alisKiAtas: [300, 293, 334, 296, 336],
  alisKiBawah: [276, 283, 282, 295, 285],
  kelopakKa: [133, 173, 157, 158, 159, 160, 161, 246, 33],   // dalam -> luar
  kelopakKi: [362, 398, 384, 385, 386, 387, 388, 466, 263],
  sudutDalamKa: 133, sudutLuarKa: 33,
  sudutDalamKi: 362, sudutLuarKi: 263,
  irisKa: 468, irisKaCincin: [469, 470, 471, 472],
  irisKi: 473, irisKiCincin: [474, 475, 476, 477],
  cupingKa: 64, cupingKi: 294,
  dahi: 10, dagu: 152,
};

const GAYA_ALIS = [
  { id: 'korea', nama: 'Natural Korea', ket: 'Lurus, tebal merata, ujung tumpul',
    puncak: 0.030, tebal: 1.10, wPangkal: 0.94, wPuncak: 1.00, ekor: 0.88, naikEkor: 0.015, uPuncak: 0.66 },
  { id: 'soft', nama: 'Soft Arch', ket: 'Lengkung halus, paling aman untuk semua bentuk wajah',
    puncak: 0.060, tebal: 1.00, wPangkal: 0.86, wPuncak: 1.00, ekor: 0.96, naikEkor: 0, uPuncak: 0.64 },
  { id: 'arch', nama: 'Classic Arch', ket: 'Puncak tegas, wajah terlihat lebih tirus',
    puncak: 0.095, tebal: 0.94, wPangkal: 0.78, wPuncak: 1.00, ekor: 1.00, naikEkor: -0.012, uPuncak: 0.62 },
  { id: 'scurve', nama: 'S-Curve', ket: 'Pangkal turun, puncak naik, ekor runcing',
    puncak: 0.082, tebal: 0.94, wPangkal: 0.96, wPuncak: 0.88, ekor: 1.04, naikEkor: -0.030, uPuncak: 0.60 },
  { id: 'bold', nama: 'Bold Ombre', ket: 'Tebal, pangkal lebih muda, badan pekat',
    puncak: 0.050, tebal: 1.32, wPangkal: 0.80, wPuncak: 1.04, ekor: 0.94, naikEkor: 0, uPuncak: 0.65 },
  { id: 'tipis', nama: 'Slim Natural', ket: 'Tipis dan rapi, cocok untuk wajah kecil',
    puncak: 0.066, tebal: 0.74, wPangkal: 0.82, wPuncak: 1.00, ekor: 0.99, naikEkor: 0, uPuncak: 0.64 },
];

const WARNA_ALIS = [
  { id: 'coklat-gelap', nama: 'Coklat Gelap', hex: '#3a291f' },
  { id: 'coklat', nama: 'Coklat', hex: '#59412f' },
  { id: 'coklat-abu', nama: 'Coklat Abu', hex: '#4b4138' },
  { id: 'hitam-soft', nama: 'Hitam Soft', hex: '#282220' },
];

const GAYA_BULU = [
  { id: 'natural', nama: 'Natural', ket: 'Mengikuti bentuk mata asli, nyaris tidak kelihatan dipasang',
    peta: [6, 7, 8, 8, 7, 6], curl: 0.30, rapat: 0.92 },
  { id: 'doll', nama: 'Doll Eye', ket: 'Terpanjang di tengah, mata terlihat lebih bulat',
    peta: [7, 8.5, 10, 10, 8.5, 7], curl: 0.44, rapat: 1.05 },
  { id: 'cat', nama: 'Cat Eye', ket: 'Memanjang ke ujung luar, kesan mata menyipit',
    peta: [5.5, 6.5, 7.5, 9, 10, 10.5], curl: 0.26, rapat: 1.00 },
  { id: 'squirrel', nama: 'Squirrel', ket: 'Puncak di dua per tiga, paling aman untuk mata turun',
    peta: [6, 7, 8.5, 10, 9.5, 8], curl: 0.36, rapat: 1.00 },
  { id: 'kimk', nama: 'Kim-K Spike', ket: 'Berselang panjang pendek, efek bulu mata palsu',
    peta: [7, 8.5, 8.5, 9.5, 9, 8], curl: 0.40, rapat: 1.10, spike: true },
  { id: 'wispy', nama: 'Wispy Volume', ket: 'Lembut berumbai, padat tapi tidak kaku',
    peta: [6.5, 7.5, 9, 9.5, 8.5, 7.5], curl: 0.42, rapat: 1.30, acak: 0.20 },
];

const WARNA_BULU = [
  { id: 'hitam', nama: 'Hitam', hex: '#120f0e' },
  { id: 'hitam-coklat', nama: 'Hitam Kecoklatan', hex: '#221a15' },
  { id: 'coklat', nama: 'Coklat', hex: '#3a2a1e' },
];

/* ---------- bantu ---------- */
const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const campur = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const jepit = (v, a, b) => Math.min(Math.max(v, a), b);

function kurva(titik, u) {
  const n = titik.length - 1;
  if (n < 1) return titik[0];
  const f = jepit(u, 0, 1) * n;
  const i = Math.min(Math.floor(f), n - 1), t = f - i;
  const p0 = titik[Math.max(i - 1, 0)], p1 = titik[i];
  const p2 = titik[i + 1], p3 = titik[Math.min(i + 2, n)];
  const t2 = t * t, t3 = t2 * t;
  return {
    x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
       (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
       (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}
function singgung(titik, u) {
  const d = 0.004;
  const a = kurva(titik, Math.max(0, u - d)), b = kurva(titik, Math.min(1, u + d));
  const p = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / p, y: (b.y - a.y) / p };
}
function acakTetap(benih) {
  let s = benih >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function warnaAlpha(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${jepit(a, 0, 1)})`;
}

/* ============================================================
   Mapping alis: tiga titik klasik, dihitung dari wajah sendiri
   ============================================================ */
function mappingAlis(P, sisi) {
  const ka = sisi === 'ka';
  const cuping = P[ka ? IDX.cupingKa : IDX.cupingKi];
  const sDalam = P[ka ? IDX.sudutDalamKa : IDX.sudutDalamKi];
  const sLuar = P[ka ? IDX.sudutLuarKa : IDX.sudutLuarKi];
  const iris = P[ka ? IDX.irisKa : IDX.irisKi];
  const cincin = (ka ? IDX.irisKaCincin : IDX.irisKiCincin).map(i => P[i]);
  const rIris = cincin.reduce((s, p) => s + jarak(p, iris), 0) / cincin.length;
  const arahLuar = Math.sign(sLuar.x - sDalam.x) || 1;
  const irisLuar = { x: iris.x + arahLuar * rIris, y: iris.y };

  const atas = (ka ? IDX.alisKaAtas : IDX.alisKiAtas).map(i => P[i]);
  const bawah = (ka ? IDX.alisKaBawah : IDX.alisKiBawah).map(i => P[i]);
  // ketebalan asli: jarak tegak rata-rata antara garis atas dan garis bawah
  let gap = 0;
  for (let i = 0; i < atas.length; i++) gap += Math.abs(bawah[i].y - atas[i].y);
  const tebalAsli = Math.max(5, (gap / atas.length) * 1.15);
  // garis bawah alis asli jadi acuan tinggi, diturunkan sedikit supaya
  // alis baru benar-benar menutup bekas alis lama
  const yBawah = bawah.reduce((s, p) => s + p.y, 0) / bawah.length + tebalAsli * 0.22;

  const naikKe = (lewat, y) => {
    const dy = lewat.y - cuping.y;
    if (Math.abs(dy) < 1e-6) return { x: lewat.x, y };
    const t = (y - cuping.y) / dy;
    return { x: cuping.x + (lewat.x - cuping.x) * t, y };
  };

  const xDalam = bawah[bawah.length - 1].x, xLuar = bawah[0].x;
  const rentang = Math.abs(xLuar - xDalam) || 40;

  // proyeksi murni, lalu ditahan supaya tidak melenceng saat wajah miring
  const pPangkal = naikKe(sDalam, yBawah);
  const pEkor = naikKe(sLuar, yBawah);
  const pPuncak = naikKe(irisLuar, yBawah);
  // campur proyeksi dengan ujung alis asli: perspektif wajah ikut terjaga,
  // jadi sisi yang menjauh dari kamera tidak jadi kepanjangan
  const pangkal = { x: xDalam + (pPangkal.x - xDalam) * 0.45, y: yBawah };
  const ekor = { x: xLuar + (pEkor.x - xLuar) * 0.45, y: yBawah };
  // puncak: rata-rata proyeksi dengan posisi dua per tiga, supaya tidak terlalu ke ujung
  const uProy = (pPuncak.x - pangkal.x) / ((ekor.x - pangkal.x) || 1);
  const u = jepit((jepit(uProy, 0.45, 0.80) + 0.64) / 2, 0.52, 0.72);
  const puncak = { x: pangkal.x + (ekor.x - pangkal.x) * u, y: yBawah };

  return { pangkal, puncak, ekor, uPuncakWajah: u, tebalAsli, lebar: rentang,
           pxPerMm: rentang / 50, yBawah,
           polaAsli: { atas, bawah } };
}

/* ============================================================
   Hapus alis asli: isi area alis dengan kulit sekitarnya
   ============================================================ */
function hapusAlisAsli(g, kanvas, foto, m, kuat = 1) {
  const { atas, bawah } = m.polaAsli;
  const semua = atas.concat(bawah);
  const pad = Math.max(12, m.tebalAsli * 1.9);
  let x0 = Math.min(...semua.map(p => p.x)) - pad * 1.3;
  let x1 = Math.max(...semua.map(p => p.x)) + pad * 1.3;
  let y0 = Math.min(...semua.map(p => p.y)) - pad * 1.25;
  let y1 = Math.max(...semua.map(p => p.y)) + pad * 1.25;
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(kanvas.width, Math.ceil(x1)); y1 = Math.min(kanvas.height, Math.ceil(y1));
  const w = x1 - x0, h = y1 - y0;
  if (w < 4 || h < 4) return;

  // 1. ambil potongan foto asli
  const src = document.createElement('canvas');
  src.width = w; src.height = h;
  src.getContext('2d').drawImage(foto, x0, y0, w, h, 0, 0, w, h);
  const dat = src.getContext('2d').getImageData(0, 0, w, h);
  const d = dat.data;

  // 2. ambil warna kulit di pita atas dan pita bawah, rata-rata beberapa baris
  const TEBAL_PITA = Math.max(3, Math.round(h * 0.09));
  const atasRGB = new Float32Array(w * 3), bawahRGB = new Float32Array(w * 3);
  for (let x = 0; x < w; x++) {
    let ra = 0, ga = 0, ba = 0, rb = 0, gb = 0, bb = 0;
    for (let k = 0; k < TEBAL_PITA; k++) {
      let i = (k * w + x) * 4;
      ra += d[i]; ga += d[i + 1]; ba += d[i + 2];
      i = ((h - 1 - k) * w + x) * 4;
      rb += d[i]; gb += d[i + 1]; bb += d[i + 2];
    }
    atasRGB[x * 3] = ra / TEBAL_PITA; atasRGB[x * 3 + 1] = ga / TEBAL_PITA;
    atasRGB[x * 3 + 2] = ba / TEBAL_PITA;
    bawahRGB[x * 3] = rb / TEBAL_PITA; bawahRGB[x * 3 + 1] = gb / TEBAL_PITA;
    bawahRGB[x * 3 + 2] = bb / TEBAL_PITA;
  }
  // poni atau rambut di pita atas akan jauh lebih gelap dari kulit: pakai pita bawah saja
  const terang = (a, i) => 0.299 * a[i * 3] + 0.587 * a[i * 3 + 1] + 0.114 * a[i * 3 + 2];
  let acuanBawah = 0;
  for (let x = 0; x < w; x++) acuanBawah += terang(bawahRGB, x);
  acuanBawah /= w;
  for (let x = 0; x < w; x++) {
    if (terang(atasRGB, x) < acuanBawah * 0.78) {
      atasRGB[x * 3] = bawahRGB[x * 3];
      atasRGB[x * 3 + 1] = bawahRGB[x * 3 + 1];
      atasRGB[x * 3 + 2] = bawahRGB[x * 3 + 2];
    }
  }
  // ratakan mendatar supaya tidak ada garis tegak
  const halus = (arr) => {
    const out = new Float32Array(arr.length), R = Math.max(4, Math.round(w * 0.07));
    for (let x = 0; x < w; x++) {
      let r = 0, g2 = 0, b = 0, n = 0;
      for (let k = -R; k <= R; k++) {
        const xx = jepit(x + k, 0, w - 1);
        r += arr[xx * 3]; g2 += arr[xx * 3 + 1]; b += arr[xx * 3 + 2]; n++;
      }
      out[x * 3] = r / n; out[x * 3 + 1] = g2 / n; out[x * 3 + 2] = b / n;
    }
    return out;
  };
  const A = halus(atasRGB), B = halus(bawahRGB);

  // 3. isi kolom dengan gradasi dari pita atas ke pita bawah
  const rnd = acakTetap(7);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) {
      const t = y / (h - 1);
      const i = (y * w + x) * 4;
      const n = (rnd() - 0.5) * 4.5;            // butiran halus supaya tidak rata plastik
      d[i] = jepit(A[x * 3] + (B[x * 3] - A[x * 3]) * t + n, 0, 255);
      d[i + 1] = jepit(A[x * 3 + 1] + (B[x * 3 + 1] - A[x * 3 + 1]) * t + n, 0, 255);
      d[i + 2] = jepit(A[x * 3 + 2] + (B[x * 3 + 2] - A[x * 3 + 2]) * t + n, 0, 255);
    }
  }
  const tambal = document.createElement('canvas');
  tambal.width = w; tambal.height = h;
  const tg = tambal.getContext('2d');
  const mentah = document.createElement('canvas');
  mentah.width = w; mentah.height = h;
  mentah.getContext('2d').putImageData(dat, 0, 0);
  // haluskan sedikit supaya sambungan tidak bergaris
  tg.filter = `blur(${Math.max(1.5, m.tebalAsli * 0.16).toFixed(2)}px)`;
  tg.drawImage(mentah, 0, 0);
  tg.filter = 'none';

  // 3. masker lonjong berbulu halus, hanya menutupi alis
  tg.globalCompositeOperation = 'destination-in';
  tg.filter = `blur(${Math.max(3, m.tebalAsli * 0.42).toFixed(2)}px)`;
  tg.fillStyle = `rgba(0,0,0,${jepit(kuat, 0, 1)})`;
  tg.beginPath();
  const sp = atas.concat(bawah.slice().reverse());
  const cx = sp.reduce((s, p) => s + p.x, 0) / sp.length;
  const cy = sp.reduce((s, p) => s + p.y, 0) / sp.length;
  const bentangX = (Math.max(...semua.map(p => p.x)) - Math.min(...semua.map(p => p.x))) / 2;
  tg.ellipse(cx - x0, cy - y0, bentangX * 1.22, m.tebalAsli * 1.24, 0, 0, 7);
  tg.fill();
  tg.filter = 'none';
  tg.globalCompositeOperation = 'source-over';

  g.drawImage(tambal, x0, y0);
}

/* ============================================================
   Gambar alis
   ============================================================ */
function bentukAlis(m, gaya, atur = {}) {
  const lebar = Math.abs(m.ekor.x - m.pangkal.x) || m.lebar;
  const naik = lebar * gaya.puncak * (atur.tinggiPuncak ?? 1);
  const panjangEkor = gaya.ekor * (atur.panjangEkor ?? 1);
  const u = gaya.uPuncak ?? m.uPuncakWajah;

  const pangkal = { x: m.pangkal.x, y: m.pangkal.y + lebar * 0.012 };
  const puncak = { x: m.pangkal.x + (m.ekor.x - m.pangkal.x) * u, y: m.yBawah - naik };
  const ekorPenuh = { x: m.ekor.x, y: m.ekor.y + lebar * gaya.naikEkor };
  const ekor = { x: puncak.x + (ekorPenuh.x - puncak.x) * panjangEkor,
                 y: puncak.y + (ekorPenuh.y - puncak.y) * panjangEkor };
  return { pangkal, puncak, ekor };
}

/** Dua tepi alis sebagai kurva terpisah: bawah membumi, atas melengkung, ekor meruncing. */
function tepiAlis(t, m, gaya, atur = {}) {
  const tebalDasar = m.tebalAsli * gaya.tebal * (atur.ketebalan ?? 1);
  const h0 = tebalDasar * gaya.wPangkal;        // tebal di pangkal
  const h1 = tebalDasar * gaya.wPuncak;         // tebal di puncak
  let dx = t.ekor.x - t.pangkal.x, dy = t.ekor.y - t.pangkal.y;
  const pj = Math.hypot(dx, dy) || 1; dx /= pj; dy /= pj;
  let naik = { x: dy, y: -dx };                 // tegak lurus, arahkan ke atas layar
  if (naik.y > 0) naik = { x: -naik.x, y: -naik.y };
  const N = (p, k) => ({ x: p.x + naik.x * k, y: p.y + naik.y * k });

  const lendut = tebalDasar * 0.10, angkat = tebalDasar * 0.12;
  const bawah = [
    t.pangkal,
    N(campur(t.pangkal, t.puncak, 0.45), -lendut),
    t.puncak,
    campur(t.puncak, t.ekor, 0.55),
    t.ekor,
  ];
  const atas = [
    N(t.pangkal, h0),
    N(campur(N(t.pangkal, h0), N(t.puncak, h1), 0.45), angkat),
    N(t.puncak, h1),
    N(campur(t.puncak, t.ekor, 0.5), h1 * 0.34),
    t.ekor,
  ];
  return { bawah, atas, tebalDasar, naik };
}

function gambarAlis(g, t, m, gaya, atur = {}) {
  const { bawah: cB, atas: cA, tebalDasar } = tepiAlis(t, m, gaya, atur);
  const warna = atur.warna || '#3a291f';
  const opasitas = atur.opasitas ?? 0.9;

  const titikB = u => kurva(cB, u), titikA = u => kurva(cA, u);
  const tebalDi = u => jarak(titikB(u), titikA(u));

  const N = 80, bawah = [], atas = [];
  for (let i = 0; i <= N; i++) { bawah.push(titikB(i / N)); atas.push(titikA(i / N)); }

  const jalur = new Path2D();
  jalur.moveTo(bawah[0].x, bawah[0].y);
  for (const p of bawah) jalur.lineTo(p.x, p.y);
  for (let i = atas.length - 1; i >= 0; i--) jalur.lineTo(atas[i].x, atas[i].y);
  jalur.closePath();

  const tulang = cB;
  g.save();
  // badan alis, pangkal lebih muda (efek ombre)
  const grad = g.createLinearGradient(t.pangkal.x, t.pangkal.y, t.ekor.x, t.ekor.y);
  const muda = gaya.id === 'bold' ? 0.34 : 0.48;
  grad.addColorStop(0, warnaAlpha(warna, opasitas * muda));
  grad.addColorStop(0.26, warnaAlpha(warna, opasitas * 0.88));
  grad.addColorStop(0.72, warnaAlpha(warna, opasitas));
  grad.addColorStop(1, warnaAlpha(warna, opasitas * 0.78));
  g.fillStyle = grad;
  g.filter = `blur(${Math.max(0.6, tebalDasar * 0.085).toFixed(2)}px)`;
  g.fill(jalur);
  g.filter = 'none';

  // helai rambut DI DALAM bentuk, supaya tidak terlihat seperti lempengan
  g.save();
  g.clip(jalur);
  const rnd = acakTetap(1337);
  const helai = Math.round(150 * (atur.helai ?? 1));
  g.lineCap = 'round';
  for (let i = 0; i < helai; i++) {
    const u = jepit(Math.pow(rnd(), 0.8), 0, 0.985);
    const pB = titikB(u), pA = titikA(u);
    const s = singgung(tulang, u);
    const h = jarak(pB, pA) || 1;
    const nn = { x: (pA.x - pB.x) / h, y: (pA.y - pB.y) / h };   // bawah -> atas
    const mulai = rnd() * h * 0.72;
    const pjg = h * (0.42 + rnd() * 0.7);
    const condong = 0.32 + u * 1.05;        // tegak di pangkal, rebah ke ekor
    const a = { x: pB.x + nn.x * mulai, y: pB.y + nn.y * mulai };
    const b = { x: a.x + (nn.x * (1 - condong * 0.62) + s.x * condong) * pjg,
                y: a.y + (nn.y * (1 - condong * 0.62) + s.y * condong) * pjg };
    g.strokeStyle = warnaAlpha(warna, opasitas * (0.34 + rnd() * 0.46) * (u < 0.2 ? 0.5 : 1));
    g.lineWidth = Math.max(0.5, h * 0.072);
    g.beginPath(); g.moveTo(a.x, a.y);
    g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2, b.x, b.y); g.stroke();
  }
  g.restore();

  // beberapa helai halus menyembul di tepi atas, hanya di badan alis
  const rnd2 = acakTetap(99);
  g.lineCap = 'round';
  for (let i = 0; i < Math.round(16 * (atur.helai ?? 1)); i++) {
    const u = 0.22 + rnd2() * 0.56;
    const pB = titikB(u), pA = titikA(u), s = singgung(tulang, u);
    const h = jarak(pB, pA) || 1;
    const nn = { x: (pA.x - pB.x) / h, y: (pA.y - pB.y) / h };
    const a = { x: pB.x + nn.x * h * 0.8, y: pB.y + nn.y * h * 0.8 };
    const pjg = h * (0.26 + rnd2() * 0.3);
    const condong = 0.55 + u * 0.6;
    const b = { x: a.x + (nn.x * (1 - condong * 0.6) + s.x * condong) * pjg,
                y: a.y + (nn.y * (1 - condong * 0.6) + s.y * condong) * pjg };
    g.strokeStyle = warnaAlpha(warna, opasitas * (0.18 + rnd2() * 0.2));
    g.lineWidth = Math.max(0.5, h * 0.055);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  g.restore();
}

/* ============================================================
   Bulu mata
   ============================================================ */
function garisKelopak(P, sisi) {
  return (sisi === 'ka' ? IDX.kelopakKa : IDX.kelopakKi).map(i => P[i]);
}
function ukuranMata(P, sisi) {
  const ka = sisi === 'ka';
  const lebar = jarak(P[ka ? IDX.sudutDalamKa : IDX.sudutDalamKi],
                      P[ka ? IDX.sudutLuarKa : IDX.sudutLuarKi]);
  return { lebar, pxPerMm: lebar / 30 };
}
/** Arah "atas" pada wajah, supaya helai tidak melenceng saat kepala miring. */
function atasWajah(P) {
  const a = P[IDX.dagu], b = P[IDX.dahi];
  const p = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return { x: (b.x - a.x) / p, y: (b.y - a.y) / p };
}

function gambarBulu(g, lid, pusatMata, uk, gaya, atur = {}, naik = { x: 0, y: -1 }) {
  const warna = atur.warna || '#120f0e';
  const opasitas = atur.opasitas ?? 0.92;
  const skala = (atur.panjang ?? 1) * uk.pxPerMm;
  const rnd = acakTetap(20261220);
  const jml = Math.round(52 * gaya.rapat * (atur.kepadatan ?? 1));
  const peta = gaya.peta;

  g.save();
  g.lineCap = 'round';

  // garis dasar tipis supaya pangkal menyatu dengan kelopak
  g.beginPath();
  g.moveTo(lid[0].x, lid[0].y);
  for (let i = 1; i <= 40; i++) { const p = kurva(lid, i / 40); g.lineTo(p.x, p.y); }
  g.strokeStyle = warnaAlpha(warna, opasitas * 0.3);
  g.lineWidth = Math.max(0.8, uk.lebar * 0.008);
  g.stroke();

  // satu arah dasar untuk seluruh mata: bulu mata asli tumbuh hampir sejajar,
  // bukan memancar seperti kipas
  let bx = 0, by = 0;
  for (let k = 1; k <= 8; k++) {
    const uu = k / 9, pp = kurva(lid, uu), ss = singgung(lid, uu);
    let nn = { x: -ss.y, y: ss.x };
    if ((pp.x - pusatMata.x) * nn.x + (pp.y - pusatMata.y) * nn.y < 0) nn = { x: -nn.x, y: -nn.y };
    bx += nn.x; by += nn.y;
  }
  { const pb = Math.hypot(bx, by) || 1; bx /= pb; by /= pb; }
  bx = bx * 0.58 + naik.x * 0.42; by = by * 0.58 + naik.y * 0.42;
  { const pb = Math.hypot(bx, by) || 1; bx /= pb; by /= pb; }

  for (let i = 0; i < jml; i++) {
    const u = 0.09 + (0.85 * (i + 0.5) / jml) + (rnd() - 0.5) * (0.6 / jml);
    const p = kurva(lid, u), s = singgung(lid, u);
    let n = { x: -s.y, y: s.x };
    if ((p.x - pusatMata.x) * n.x + (p.y - pusatMata.y) * n.y < 0) n = { x: -n.x, y: -n.y };
    // sedikit saja mengikuti kelopak, sisanya arah dasar tadi
    let nx = n.x * 0.26 + bx * 0.74, ny = n.y * 0.26 + by * 0.74;
    // goyangan arah antar helai, supaya tidak sejajar sempurna seperti sisir
    const goy = (rnd() - 0.5) * 0.17;
    nx += s.x * goy; ny += s.y * goy;
    const pn = Math.hypot(nx, ny) || 1; nx /= pn; ny /= pn;

    const f = u * (peta.length - 1);
    const k = Math.min(Math.floor(f), peta.length - 2);
    let mm = peta[k] + (peta[k + 1] - peta[k]) * (f - k);
    if (gaya.spike) mm *= (i % 3 === 0) ? 1.28 : 0.82;
    // ragam panjang antar helai, supaya ujungnya tidak rata seperti dipotong
    mm *= 1 + (rnd() - 0.5) * 2 * (gaya.acak ?? 0.13);
    const pjg = mm * skala;

    const miring = 0.12 + u * 0.34;
    const curl = gaya.curl * (atur.curl ?? 1);
    const ujung = { x: p.x + nx * pjg * (1 - miring * 0.35 + curl * 0.5) + s.x * pjg * miring,
                    y: p.y + ny * pjg * (1 - miring * 0.35 + curl * 0.5) + s.y * pjg * miring };
    const kendali = { x: p.x + nx * pjg * 0.4 + s.x * pjg * miring * 0.3,
                      y: p.y + ny * pjg * 0.4 + s.y * pjg * miring * 0.3 };

    // makin ke sudut dalam makin tipis, supaya tidak terlihat ditempel
    const redup = u < 0.2 ? 0.45 + u * 2.75 : 1;
    const tebal = Math.max(0.6, uk.lebar * 0.0125) * (0.8 + rnd() * 0.45);
    g.strokeStyle = warnaAlpha(warna, opasitas * (0.62 + rnd() * 0.32) * redup);
    g.lineWidth = tebal;
    g.beginPath(); g.moveTo(p.x, p.y);
    g.quadraticCurveTo(kendali.x, kendali.y, ujung.x, ujung.y); g.stroke();

    // pangkal lebih tebal
    g.strokeStyle = warnaAlpha(warna, opasitas * 0.7 * redup);
    g.lineWidth = tebal * 1.8;
    g.beginPath(); g.moveTo(p.x, p.y);
    g.lineTo(campur(p, kendali, 0.55).x, campur(p, kendali, 0.55).y); g.stroke();
  }
  g.restore();
}

if (typeof window !== 'undefined') {
  window.MESIN = { IDX, GAYA_ALIS, GAYA_BULU, WARNA_ALIS, WARNA_BULU, mappingAlis,
    hapusAlisAsli, bentukAlis, gambarAlis, garisKelopak, ukuranMata, atasWajah,
    gambarBulu, tepiAlis, kurva, singgung, jarak, campur, warnaAlpha, jepit };
}
