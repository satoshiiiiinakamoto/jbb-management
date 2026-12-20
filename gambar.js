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

/* Angka di bawah ini dikalibrasi dari 9 foto hasil sulam VIALI:
   tebal alis / lebar mata  = 0.154 sampai 0.204 (median 0.180)
   penambahan tebal sulam   = +9% rata-rata dari alis asli, bukan dua kali lipat
   posisi puncak            = 0.58 sampai 0.72 panjang alis (rata 0.67)
   warna pigmen terukur     = #5f4339 sampai #977868, jauh lebih hangat dari hitam */
const TEBAL_RASIO_MIN = 0.150;   // terhadap lebar mata
const TEBAL_RASIO_MAX = 0.215;
const TAMBAH_SULAM = 1.09;
const KOMPENSASI_TEPI = 1.28;   // tepi atas memudar, jadi digambar sedikit lebih tebal       // sulam hanya menambah sekitar 9% dari alis asli

const GAYA_ALIS = [
  { id: 'korea', nama: 'Natural Korea', ket: 'Lurus, tebal merata, ujung tumpul',
    puncak: 0.022, tebal: 1.04, wPangkal: 0.95, wPuncak: 1.00, ekor: 0.88, naikEkor: 0.014, uPuncak: 0.67 },
  { id: 'soft', nama: 'Soft Arch', ket: 'Lengkung halus, paling aman untuk semua bentuk wajah',
    puncak: 0.045, tebal: 1.00, wPangkal: 0.88, wPuncak: 1.00, ekor: 0.95, naikEkor: 0, uPuncak: 0.65 },
  { id: 'arch', nama: 'Classic Arch', ket: 'Puncak tegas, wajah terlihat lebih tirus',
    puncak: 0.072, tebal: 0.96, wPangkal: 0.80, wPuncak: 1.00, ekor: 1.00, naikEkor: -0.010, uPuncak: 0.63 },
  { id: 'scurve', nama: 'S-Curve', ket: 'Pangkal turun, puncak naik, ekor runcing',
    puncak: 0.064, tebal: 0.96, wPangkal: 0.96, wPuncak: 0.90, ekor: 1.03, naikEkor: -0.024, uPuncak: 0.60 },
  { id: 'bold', nama: 'Bold Ombre', ket: 'Paling tebal dan pekat, tetap dalam batas natural',
    puncak: 0.038, tebal: 1.12, wPangkal: 0.84, wPuncak: 1.03, ekor: 0.93, naikEkor: 0, uPuncak: 0.66 },
  { id: 'tipis', nama: 'Slim Natural', ket: 'Tipis dan rapi, cocok untuk wajah kecil',
    puncak: 0.050, tebal: 0.90, wPangkal: 0.85, wPuncak: 1.00, ekor: 0.98, naikEkor: 0, uPuncak: 0.66 },
];

const WARNA_ALIS = [
  { id: 'taupe', nama: 'Taupe Hangat', hex: '#8a6d5e' },
  { id: 'coklat', nama: 'Coklat', hex: '#7a5c4e' },
  { id: 'coklat-abu', nama: 'Coklat Abu', hex: '#6b5750' },
  { id: 'gelap', nama: 'Coklat Gelap', hex: '#5f4339' },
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
function gelapkan(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f), g2 = Math.round(((n >> 8) & 255) * f),
        b = Math.round((n & 255) * f);
  return '#' + [r, g2, b].map(v => v.toString(16).padStart(2, '0')).join('');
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
  const tebalAlami = Math.max(4, gap / atas.length);
  // garis bawah alis asli jadi acuan tinggi, diturunkan sedikit supaya
  // alis baru benar-benar menutup bekas alis lama
  const lebarMata = jarak(sDalam, sLuar);
  // tebal sasaran: alis asli + 9%, ditahan di rentang yang terukur dari hasil nyata
  const tebalAsli = Math.min(
    Math.max(tebalAlami * TAMBAH_SULAM, lebarMata * TEBAL_RASIO_MIN),
    lebarMata * TEBAL_RASIO_MAX) * KOMPENSASI_TEPI;
  const yBawah = bawah.reduce((s, p) => s + p.y, 0) / bawah.length + tebalAlami * 0.34;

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

  return { pangkal, puncak, ekor, uPuncakWajah: u, tebalAsli, tebalAlami, lebarMata,
           lebar: rentang, pxPerMm: rentang / 50, yBawah,
           polaAsli: { atas, bawah } };
}

/* ============================================================
   Hapus alis asli: isi area alis dengan kulit sekitarnya
   ============================================================ */
function hapusAlisAsli(g, kanvas, foto, m, kuat = 1, jalurBaru = null, dalam = 0.34) {
  const { atas, bawah } = m.polaAsli;
  const semua = atas.concat(bawah);
  const pad = Math.max(16, (m.tebalAlami || m.tebalAsli) * 2.7);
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
  tg.filter = `blur(${Math.max(3, (m.tebalAlami || m.tebalAsli) * 0.5).toFixed(2)}px)`;
  const luar = jepit(kuat, 0, 1);
  tg.fillStyle = `rgba(0,0,0,${luar})`;
  tg.beginPath();
  const sp = atas.concat(bawah.slice().reverse());
  const cx = sp.reduce((s, p) => s + p.x, 0) / sp.length;
  const cy = sp.reduce((s, p) => s + p.y, 0) / sp.length;
  const bentangX = (Math.max(...semua.map(p => p.x)) - Math.min(...semua.map(p => p.x))) / 2;
  tg.ellipse(cx - x0, cy - y0, bentangX * 1.14, (m.tebalAlami || m.tebalAsli) * 1.55, 0, 0, 7);
  tg.fill();
  // di dalam bentuk alis yang baru, tambalan dilemahkan supaya rambut asli
  // client tetap terlihat menembus pigmen, persis seperti hasil sulam sungguhan
  if (jalurBaru && luar > 0.01) {
    const sisa = jepit(1 - jepit(dalam, 0, 1) / luar, 0, 1);
    if (sisa > 0.01) {
      tg.globalCompositeOperation = 'destination-out';
      tg.fillStyle = `rgba(0,0,0,${sisa})`;
      tg.save(); tg.translate(-x0, -y0); tg.fill(jalurBaru); tg.restore();
    }
  }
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

/** Garis luar alis sebagai Path2D, dipakai untuk mengisi warna dan
    untuk menentukan bagian mana alis asli yang boleh dibiarkan. */
function jalurAlis(t, m, gaya, atur = {}) {
  const { bawah: cB, atas: cA } = tepiAlis(t, m, gaya, atur);
  const N = 80, jalur = new Path2D();
  const B = [], A = [];
  for (let i = 0; i <= N; i++) { B.push(kurva(cB, i / N)); A.push(kurva(cA, i / N)); }
  jalur.moveTo(B[0].x, B[0].y);
  for (const q of B) jalur.lineTo(q.x, q.y);
  for (let i = A.length - 1; i >= 0; i--) jalur.lineTo(A[i].x, A[i].y);
  jalur.closePath();
  return { jalur, B, A, cB, cA };
}

function gambarAlis(g, t, m, gaya, atur = {}) {
  const { bawah: cB, atas: cA, tebalDasar } = tepiAlis(t, m, gaya, atur);
  const { jalur, B, A } = jalurAlis(t, m, gaya, atur);
  const warna = atur.warna || '#8a6d5e';
  const opasitas = atur.opasitas ?? 0.78;
  const titikB = u => kurva(cB, u), titikA = u => kurva(cA, u);

  /* ---- 1. lapisan serbuk: lembut, tepi atas memudar, pangkal jauh lebih muda.
       Digambar di kanvas terpisah supaya bisa diberi masker gradasi. ---- */
  const semua = B.concat(A);
  const pad = tebalDasar * 1.1 + 6;
  const x0 = Math.floor(Math.min(...semua.map(q => q.x)) - pad);
  const y0 = Math.floor(Math.min(...semua.map(q => q.y)) - pad);
  const w = Math.ceil(Math.max(...semua.map(q => q.x)) + pad) - x0;
  const h = Math.ceil(Math.max(...semua.map(q => q.y)) + pad) - y0;
  if (w > 1 && h > 1 && w < 4000 && h < 4000) {
    const off = document.createElement('canvas');
    off.width = w; off.height = h;
    const og = off.getContext('2d');
    og.translate(-x0, -y0);
    og.fillStyle = warna;
    og.fill(jalur);

    // masker 1: tegak lurus alis, pekat di garis bawah lalu memudar ke atas
    const tengah = Math.round(B.length / 2);
    const pB = B[tengah], pA = A[tengah];
    og.globalCompositeOperation = 'destination-in';
    const gTegak = og.createLinearGradient(
      pB.x, pB.y, pA.x + (pA.x - pB.x) * 0.22, pA.y + (pA.y - pB.y) * 0.22);
    gTegak.addColorStop(0, 'rgba(0,0,0,1)');
    gTegak.addColorStop(0.62, 'rgba(0,0,0,0.96)');
    gTegak.addColorStop(0.88, 'rgba(0,0,0,0.52)');
    gTegak.addColorStop(1, 'rgba(0,0,0,0)');
    og.fillStyle = gTegak;
    og.fillRect(x0, y0, w, h);

    // masker 2: sepanjang alis, pangkal muda (efek ombre), ekor sedikit turun
    const gPanjang = og.createLinearGradient(t.pangkal.x, t.pangkal.y, t.ekor.x, t.ekor.y);
    const muda = gaya.id === 'bold' ? 0.34 : 0.24;
    gPanjang.addColorStop(0, `rgba(0,0,0,${muda})`);
    gPanjang.addColorStop(0.2, 'rgba(0,0,0,0.8)');
    gPanjang.addColorStop(0.5, 'rgba(0,0,0,1)');
    gPanjang.addColorStop(0.9, 'rgba(0,0,0,0.96)');
    gPanjang.addColorStop(1, 'rgba(0,0,0,0.68)');
    og.fillStyle = gPanjang;
    og.fillRect(x0, y0, w, h);
    og.globalCompositeOperation = 'source-over';

    g.save();
    g.globalAlpha = opasitas;
    g.filter = `blur(${Math.max(0.7, tebalDasar * 0.10).toFixed(2)}px)`;
    g.drawImage(off, x0, y0);
    g.restore();
  }

  /* ---- 2. helai rambut: inilah yang bikin terbaca sebagai alis, bukan blok cat.
       Tegak di pangkal, makin rebah ke arah ekor, sebagian menyembul di tepi atas. ---- */
  const rnd = acakTetap(4242);
  const warnaHelai = gelapkan(warna, 0.62);
  const helai = Math.round(240 * (atur.helai ?? 1));
  g.save();
  g.lineCap = 'round';
  for (let i = 0; i < helai; i++) {
    const u = jepit(Math.pow(rnd(), 0.74), 0, 0.99);
    const pB2 = titikB(u), pA2 = titikA(u);
    const sg = singgung(cB, u);
    const hh = jarak(pB2, pA2) || 1;
    const nn = { x: (pA2.x - pB2.x) / hh, y: (pA2.y - pB2.y) / hh };
    const mulai = rnd() * hh * 0.26;
    // sebagian kecil helai boleh lewat tepi atas, seperti alis asli
    const lewat = rnd() < 0.14 ? 1.18 : 0.92;
    const pjg = hh * (0.5 + rnd() * 0.6) * lewat;
    const condong = 0.26 + u * 1.18;
    const a = { x: pB2.x + nn.x * mulai, y: pB2.y + nn.y * mulai };
    const bb = { x: a.x + (nn.x * (1 - condong * 0.6) + sg.x * condong) * pjg,
                 y: a.y + (nn.y * (1 - condong * 0.6) + sg.y * condong) * pjg };
    // pangkal alis paling muda, badan paling pekat
    const kuat = u < 0.2 ? 0.3 + u * 2.6 : (u > 0.9 ? 1 - (u - 0.9) * 3 : 1);
    g.strokeStyle = warnaAlpha(warnaHelai, opasitas * (0.42 + rnd() * 0.48) * Math.max(kuat, 0.12));
    g.lineWidth = Math.max(0.45, hh * 0.062) * (0.75 + rnd() * 0.5);
    g.beginPath(); g.moveTo(a.x, a.y);
    g.quadraticCurveTo((a.x + bb.x) / 2 + sg.x * pjg * 0.08, (a.y + bb.y) / 2, bb.x, bb.y);
    g.stroke();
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
    gambarBulu, tepiAlis, jalurAlis, kurva, singgung, jarak, campur, warnaAlpha, jepit };
}
