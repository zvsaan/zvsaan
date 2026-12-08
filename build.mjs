// Generator aset README profil GitHub — tema "dev OS" gelap (terminal, editor, git log).
// Jalankan: node build.mjs  → menulis assets/*.svg
// Font (JetBrains Mono, Space Grotesk; lisensi OFL) diambil dari Google Fonts, dipotong
// hanya huruf yang dipakai, lalu ditanam di tiap SVG supaya tampil sama di GitHub.
// Semua animasi memakai SMIL (jalan di <img> GitHub, tanpa JavaScript).
import { mkdirSync, writeFileSync } from "node:fs";

export const D = {
  bg: "#0a0c10", panel: "#0f1218", panel2: "#151a23", garis: "#232a37", teks: "#e6edf3", redup: "#8b95a7",
  gelap: "#5b6475", cyan: "#22d3ee", ungu: "#a78bfa", pink: "#f472b6", hijau: "#4ade80", kuning: "#facc15",
  oranye: "#fb923c", biru: "#60a5fa", merah: "#f87171",
};
const FONT = {
  m4: { family: "JetBrains Mono", css: "JetBrains+Mono:wght@400", wght: 400 },
  m7: { family: "JetBrains Mono", css: "JetBrains+Mono:wght@700", wght: 700 },
  g5: { family: "Space Grotesk", css: "Space+Grotesk:wght@500", wght: 500 },
  g7: { family: "Space Grotesk", css: "Space+Grotesk:wght@700", wght: 700 },
};
const CW = 0.6; // lebar karakter JetBrains Mono = 0.6em

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const f2 = (n) => Number(n.toFixed(2));

/** Teks. o: { size, fill, anchor, ls, op, extra } */
function t(f, x, y, teks, o = {}) {
  const a = [`class="${f}"`, `x="${f2(x)}"`, `y="${f2(y)}"`, `font-size="${o.size ?? 16}"`, `fill="${o.fill ?? D.teks}"`];
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`);
  if (o.ls) a.push(`letter-spacing="${o.ls}"`);
  if (o.op != null) a.push(`opacity="${o.op}"`);
  if (o.extra) a.push(o.extra);
  return `<text ${a.join(" ")}>${esc(teks)}</text>`;
}

/** Baris kode berwarna: token [teks, warna], font mono → posisi x dihitung pasti. */
function kode(x, y, token, size, f = "m4") {
  let cx = x;
  return token.map(([s, warna]) => {
    const el = s.trim() ? t(f, cx, y, s, { size, fill: warna, extra: 'xml:space="preserve"' }) : "";
    cx += s.length * size * CW;
    return el;
  }).join("");
}

/** Muncul (fade + naik sedikit) sekali, lalu diam. */
const muncul = (mulai, dur = 0.5, dy = 8) =>
  `<animate attributeName="opacity" from="0" to="1" begin="${mulai}s" dur="${dur}s" fill="freeze"/>` +
  (dy ? `<animateTransform attributeName="transform" type="translate" from="0 ${dy}" to="0 0" begin="${mulai}s" dur="${dur}s" fill="freeze"/>` : "");

/** Jendela aplikasi gelap dengan title bar. */
function jendela(x, y, w, h, judul, o = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${o.fill ?? D.panel}" stroke="${D.garis}" stroke-width="1.5"/>
<path d="M${x} ${y + 40} h${w}" stroke="${D.garis}" stroke-width="1.5"/>
<circle cx="${x + 22}" cy="${y + 20}" r="6" fill="#ff5f57"/><circle cx="${x + 42}" cy="${y + 20}" r="6" fill="#febc2e"/><circle cx="${x + 62}" cy="${y + 20}" r="6" fill="#28c840"/>
${judul ? t("m4", x + w / 2, y + 25, judul, { size: 13, fill: D.redup, anchor: "middle" }) : ""}`;
}

/** Pil kecil (tag). */
function pil(x, y, teks, warna, o = {}) {
  const size = o.size ?? 12;
  const w = teks.length * size * CW + (o.titik ? 34 : 22);
  const h = o.h ?? 26;
  return {
    w,
    svg: `<rect x="${f2(x)}" y="${y}" width="${f2(w)}" height="${h}" rx="${h / 2}" fill="${warna}" fill-opacity="${o.isi ?? 0.12}" stroke="${warna}" stroke-opacity=".55"/>
${o.titik ? `<circle cx="${f2(x + 14)}" cy="${y + h / 2}" r="4" fill="${warna}"/>` : ""}
${t("m4", x + (o.titik ? 24 : 11), y + h / 2 + size * 0.36, teks, { size, fill: o.warnaTeks ?? warna })}`,
  };
}

/** Efek mengetik: klip melebar per karakter. Mengembalikan { defs, g } */
let idKlip = 0;
function ketik(x, y, isi, size, mulai, perHuruf = 0.06) {
  const id = `k${idKlip++}`;
  const n = isi.reduce((a, [s]) => a + s.length, 0);
  const cw = size * CW;
  const vals = Array.from({ length: n + 1 }, (_, i) => f2(i * cw)).join(";");
  return `<clipPath id="${id}"><rect x="${x}" y="${y - size}" height="${size * 1.5}" width="0">
<animate attributeName="width" values="${vals}" calcMode="discrete" begin="${mulai}s" dur="${f2(n * perHuruf)}s" fill="freeze"/>
<set attributeName="width" to="${f2(n * cw + 2)}" begin="${f2(mulai + n * perHuruf)}s" fill="freeze"/></rect></clipPath>
<g clip-path="url(#${id})">${kode(x, y, isi, size)}</g>`;
}

const gradNama = (id, warna = [D.cyan, D.ungu, D.pink]) => `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0" gradientUnits="objectBoundingBox">
${warna.map((c, i) => `<stop offset="${i / (warna.length - 1)}" stop-color="${c}"/>`).join("")}
</linearGradient>`;

// ---------- pembungkus SVG + font tertanam ----------
const cacheFont = new Map();
async function ambilFont(kodeF, huruf) {
  const f = FONT[kodeF];
  const teks = [...new Set(huruf)].sort().join("");
  const kunci = kodeF + teks;
  if (cacheFont.has(kunci)) return cacheFont.get(kunci);
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${f.css}&text=${encodeURIComponent(teks)}`, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36" },
  })).text();
  const url = /url\((https:[^)]+)\)/.exec(css)?.[1];
  if (!url) throw new Error(`font ${kodeF} gagal: ${css.slice(0, 200)}`);
  const data = Buffer.from(await (await fetch(url)).arrayBuffer()).toString("base64");
  const hasil = `@font-face{font-family:"${f.family}";font-weight:${f.wght};src:url(data:font/woff2;base64,${data}) format("woff2")}
.${kodeF}{font-family:"${f.family}",ui-monospace,monospace;font-weight:${f.wght}}`;
  cacheFont.set(kunci, hasil);
  return hasil;
}

export async function svg(nama, w, h, isi, judul, defs = "", dir = "assets") {
  const huruf = {};
  const un = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  for (const m of isi.matchAll(/<text class="(\w+)"[^>]*>([^<]*)<\/text>/g)) (huruf[m[1]] ??= []).push(...un(m[2]));
  const gaya = [];
  for (const [k, daftar] of Object.entries(huruf)) gaya.push(await ambilFont(k, daftar.join("") + " "));
  const hasil = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(judul)}">
<title>${esc(judul)}</title>
<defs>
<style>${gaya.join("\n")}</style>
<pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="#1a2030" stroke-width="1"/></pattern>
<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>
<filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
${defs}
</defs>
${isi}
</svg>`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/${nama}.svg`, hasil);
  console.log(`${dir}/${nama}.svg  ${(hasil.length / 1024).toFixed(1)} KB`);
}

/** Latar kartu: gelap + grid + cahaya bergerak. */
function latar(w, h, cahaya = [[0.15, 0.2, D.cyan], [0.85, 0.8, D.ungu]]) {
  return `<rect width="${w}" height="${h}" rx="20" fill="${D.bg}"/>
<g clip-path="url(#potong)">
<rect width="${w}" height="${h}" fill="url(#grid)" opacity=".7"/>
${cahaya.map(([cx, cy, c], i) => `<circle cx="${w * cx}" cy="${h * cy}" r="${Math.min(170, h * 0.42)}" fill="${c}" opacity=".22" filter="url(#blur)">
<animate attributeName="cx" values="${w * cx};${w * cx + (i % 2 ? -60 : 60)};${w * cx}" dur="${9 + i * 3}s" repeatCount="indefinite"/></circle>`).join("")}
</g>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="19.5" fill="none" stroke="${D.garis}" stroke-width="1.5"/>`;
}
const potong = (w, h) => `<clipPath id="potong"><rect width="${w}" height="${h}" rx="20"/></clipPath>`;

// =========================================================
// 1. HERO — terminal + orbit teknologi
// =========================================================
const PERAN = ["Fullstack Developer", "ERP & School Systems", "IoT Tinkerer (ESP32)", "Web · Mobile · GIS"];

function hero() {
  const W = 1200, H = 480;
  const p = [], defs = [potong(W, H), gradNama("gNama")];
  p.push(latar(W, H, [[0.12, 0.15, D.cyan], [0.78, 0.55, D.ungu], [0.45, 1, D.pink]]));

  // terminal
  const X = 36, Y = 36;
  p.push(jendela(X, Y, 680, 408, "fauzy@dev: ~", { fill: "#0d1016" }));
  const sx = X + 32;
  p.push(ketik(sx, Y + 86, [["~ ", D.cyan], ["$ ", D.pink], ["whoami", D.teks]], 18, 0.4, 0.09));
  // nama besar
  p.push(`<g opacity="0">${muncul(1.2, 0.6, 12)}${t("g7", sx - 3, Y + 168, "Fauzy Ihsan", { size: 78, fill: "url(#gNama)", ls: -1.5 })}</g>`);

  // peran berganti (ketik → tahan → hapus), kursor mengikuti
  const size = 22, cw = size * CW, py = Y + 222, px = sx + 2 * cw;
  const slot = 3.6, T = slot * PERAN.length, per = 0.06, hapus = 0.025;
  const kursor = [[0, 0]]; // [waktu, lebar]
  PERAN.forEach((r, i) => {
    const id = `r${i}`, n = r.length, t0 = i * slot;
    const ev = [[0, 0]];
    for (let k = 1; k <= n; k++) ev.push([t0 + k * per, k * cw]);
    const tH = t0 + slot - n * hapus - 0.25;
    for (let k = n - 1; k >= 0; k--) ev.push([tH + (n - k) * hapus, k * cw]);
    if (t0 > 0) ev.splice(1, 0, [t0, 0]);
    ev.slice(1).forEach((e) => kursor.push(e));
    const kt = ev.map(([tt]) => f2(tt / T)).join(";");
    defs.push(`<clipPath id="${id}"><rect x="${px}" y="${py - size}" height="${size * 1.5}" width="0">
<animate attributeName="width" values="${ev.map(([, v]) => f2(v)).join(";")}" keyTimes="${kt}" calcMode="discrete" dur="${T}s" begin="1.8s" repeatCount="indefinite"/></rect></clipPath>`);
    p.push(`<g clip-path="url(#${id})">${t("m7", px, py, r, { size, fill: D.teks })}</g>`);
  });
  kursor.sort((a, b) => a[0] - b[0]);
  p.push(t("m7", sx, py, ">", { size, fill: D.hijau }));
  p.push(`<rect x="${px}" y="${py - size + 3}" width="${cw}" height="${size + 2}" fill="${D.hijau}">
<animate attributeName="x" values="${kursor.map(([, v]) => f2(px + v)).join(";")}" keyTimes="${kursor.map(([tt]) => f2(tt / T)).join(";")}" calcMode="discrete" dur="${T}s" begin="1.8s" repeatCount="indefinite"/>
<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1s" repeatCount="indefinite"/></rect>`);

  p.push(`<g opacity="0">${muncul(2.2)}${kode(sx, Y + 270, [["// ", D.gelap], ["I build secure, modern web apps that just work.", D.redup]], 16)}</g>`);
  p.push(`<g opacity="0">${muncul(2.6)}${kode(sx, Y + 322, [["~ ", D.cyan], ["$ ", D.pink], ["cat ", D.teks], ["status.txt", D.kuning]], 16)}</g>`);
  // status
  const st = [["available for work", D.hijau], ["Karanganyar, ID · WIB", D.cyan], ["remote / hybrid", D.ungu]];
  let bx = sx;
  p.push(`<g opacity="0">${muncul(3)}${st.map(([s, c]) => { const q = pil(bx, Y + 346, s, c, { titik: true, size: 13, h: 30 }); bx += q.w + 10; return q.svg; }).join("")}
<circle cx="${sx + 14}" cy="${Y + 361}" r="4" fill="none" stroke="${D.hijau}"><animate attributeName="r" values="4;11" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.6s" repeatCount="indefinite"/></circle></g>`);

  // orbit teknologi
  const cx = 960, cy = 240;
  const orbit = [[190, 74, 26, ["Laravel", "Next.js", "Flutter"], D.ungu], [130, 50, 18, ["ESP32", "PostgreSQL"], D.cyan], [92, 34, 14, ["Go"], D.pink]];
  orbit.forEach(([rx, ry, dur, label, c], oi) => {
    const jalur = `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
    p.push(`<path d="${jalur}" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="1.2" stroke-dasharray="${oi === 1 ? "4 6" : "none"}" transform="rotate(-14 ${cx} ${cy})"/>`);
    label.forEach((l, li) => {
      const w = l.length * 13 * CW + 22;
      p.push(`<g transform="rotate(-14 ${cx} ${cy})"><g><animateMotion path="${jalur}" dur="${dur}s" begin="-${f2((dur / label.length) * li + oi * 3)}s" repeatCount="indefinite"/>
<g transform="rotate(14)"><rect x="${f2(-w / 2)}" y="-13" width="${f2(w)}" height="26" rx="13" fill="${D.panel2}" stroke="${c}" stroke-width="1.3"/>
${t("m7", 0, 4.5, l, { size: 13, fill: c, anchor: "middle" })}</g></g></g>`);
    });
  });
  // inti
  p.push(`<circle cx="${cx}" cy="${cy}" r="44" fill="${D.ungu}" opacity=".25" filter="url(#blur)"/>
<circle cx="${cx}" cy="${cy}" r="38" fill="${D.panel2}" stroke="url(#gNama)" stroke-width="2.5"/>
${t("m7", cx, cy + 9, "</>", { size: 26, fill: D.teks, anchor: "middle" })}
<circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="${D.cyan}" stroke-width="1.5" opacity=".6"><animate attributeName="r" values="38;60" dur="2.8s" repeatCount="indefinite"/><animate attributeName="opacity" values=".6;0" dur="2.8s" repeatCount="indefinite"/></circle>`);
  // bintang berkedip
  [[790, 80], [1130, 110], [1080, 420], [800, 400], [1160, 300], [870, 150]].forEach(([x, y], i) =>
    p.push(`<circle cx="${x}" cy="${y}" r="1.8" fill="${D.teks}"><animate attributeName="opacity" values=".1;1;.1" dur="${2 + (i % 3)}s" begin="${i * 0.4}s" repeatCount="indefinite"/></circle>`));
  p.push(t("m4", cx, 440, "~ 3+ years shipping to production ~", { size: 12.5, fill: D.gelap, anchor: "middle" }));

  return svg("hero", W, H, p.join("\n"), "Fauzy Ihsan — Fullstack Developer from Karanganyar, Indonesia. I build secure, modern web apps that just work.", defs.join("\n"));
}

// =========================================================
// NAV — tombol kecil yang bisa diklik (tiap tombol = 1 gambar)
// =========================================================
export const NAV = [["about", D.cyan], ["projects", D.ungu], ["experience", D.pink], ["stack", D.kuning], ["stats", D.hijau], ["contact", D.oranye]];
async function nav() {
  for (const [i, [n, c]] of NAV.entries()) {
    const label = `0${i + 1}.${n}`;
    const W = Math.round(label.length * 15 * CW + 44), H = 40;
    await svg(`nav-${n}`, W, H, `<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="10" fill="${D.panel}" stroke="${c}" stroke-opacity=".6" stroke-width="1.5"/>
<rect x="12" y="15" width="10" height="10" rx="2" fill="${c}"><animate attributeName="opacity" values="1;.35;1" dur="2s" begin="${i * 0.3}s" repeatCount="indefinite"/></rect>
${kode(30, 25.5, [[`0${i + 1}.`, D.gelap], [n, D.teks]], 15)}`, `Go to ${n}`);
  }
}

/** Judul bagian: "## 01 / about" bergaya komentar kode. */
async function judul(no, nama, sub, warna) {
  const W = 1200, H = 64;
  await svg(`h-${nama}`, W, H, `${kode(0, 40, [["#", warna], [` ${no} `, D.gelap], ["/ ", D.gelap]], 26, "m7")}
${t("g7", 26 * CW * 7 + 4, 41, nama, { size: 32, fill: D.teks })}
${t("m4", W - 6, 40, sub, { size: 13, fill: D.redup, anchor: "end" })}
<rect x="0" y="58" width="${W}" height="1.5" fill="${D.garis}"/>
<rect x="0" y="57" width="0" height="3.5" rx="2" fill="${warna}"><animate attributeName="width" from="0" to="140" dur="1s" begin=".2s" fill="freeze"/></rect>`, `${no} ${nama}`);
}

// =========================================================
// 2. ABOUT — editor kode + panel statistik
// =========================================================
function about() {
  const W = 1200, H = 470;
  const p = [], defs = [potong(W, H), gradNama("gAngka")];
  p.push(latar(W, H, [[0.05, 0.9, D.ungu], [0.95, 0.1, D.cyan]]));
  // editor
  const X = 24, Y = 24, EW = 744, EH = 422;
  p.push(`<rect x="${X}" y="${Y}" width="${EW}" height="${EH}" rx="14" fill="#0d1016" stroke="${D.garis}" stroke-width="1.5"/>
<path d="M${X} ${Y + 42} h${EW}" stroke="${D.garis}" stroke-width="1.5"/>`);
  [["about.ts", D.biru, true], ["stack.json", D.kuning], ["README.md", D.redup]].reduce((tx, [n, c, aktif]) => {
    const w = n.length * 13 * CW + 46;
    p.push(`${aktif ? `<rect x="${tx}" y="${Y + 1}" width="${w}" height="41" fill="${D.panel2}"/><rect x="${tx}" y="${Y + 1}" width="${w}" height="2" fill="${D.cyan}"/>` : ""}
<rect x="${tx + 14}" y="${Y + 17}" width="9" height="9" rx="2" fill="${c}"/>${t("m4", tx + 30, Y + 26, n, { size: 13, fill: aktif ? D.teks : D.redup })}`);
    return tx + w;
  }, X + 1);
  const S = 16.5, LH = 27, gx = X + 58, cy0 = Y + 80;
  const k = (s) => [s, D.ungu], v = (s) => [s, D.biru], pr = (s) => [s, D.cyan], sg = (s) => [s, D.hijau], pu = (s) => [s, D.redup], cm = (s) => [s, D.gelap], bo = (s) => [s, D.oranye];
  const BARIS = [
    [cm("// hi there, thanks for dropping by")],
    [],
    [k("const "), v("fauzy"), pu(" = {")],
    [pr("  role"), pu(": "), sg('"Fullstack Developer"'), pu(",")],
    [pr("  now"), pu(": "), sg('"PMO UTama"'), pu(", "), cm("// since Nov 2026")],
    [pr("  base"), pu(": "), sg('"Karanganyar, Central Java"'), pu(",")],
    [pr("  edu"), pu(": "), sg('"D3 Informatics Eng. @ UNS"'), pu(",")],
    [pr("  builds"), pu(": ["), sg('"ERP"'), pu(", "), sg('"schools"'), pu(", "), sg('"IoT"'), pu(", "), sg('"GIS"'), pu("],")],
    [pr("  superpower"), pu(": "), sg('"messy process -> simple app"'), pu(",")],
    [pr("  openTo"), pu(": ["), sg('"remote"'), pu(", "), sg('"hybrid"'), pu("],")],
    [pr("  available"), pu(": "), bo("true"), pu(",")],
    [pu("};")],
  ];
  // sorot baris aktif bergerak turun lalu berhenti di baris terakhir
  p.push(`<rect x="${X + 1}" y="${cy0 - 19}" width="${EW - 2}" height="${LH}" fill="${D.cyan}" opacity=".07">
<animate attributeName="y" values="${BARIS.map((_, i) => cy0 - 19 + i * LH).join(";")}" calcMode="discrete" dur="${f2(BARIS.length * 0.16)}s" begin=".3s" fill="freeze"/></rect>`);
  BARIS.forEach((b, i) => {
    const y = cy0 + i * LH;
    p.push(t("m4", gx - 20, y, String(i + 1), { size: 13, fill: D.gelap, anchor: "end" }));
    if (b.length) p.push(`<g opacity="0">${muncul(0.3 + i * 0.16, 0.3, 0)}${kode(gx, y, b, S)}</g>`);
  });
  const akhir = BARIS.length - 1, lebarAkhir = 2 * S * CW;
  p.push(`<rect x="${gx + lebarAkhir + 2}" y="${cy0 + akhir * LH - 15}" width="2" height="20" fill="${D.teks}" opacity="0">
<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1s" begin="${f2(0.3 + BARIS.length * 0.16)}s" repeatCount="indefinite"/></rect>`);
  // status bar editor
  p.push(`<rect x="${X + 1}" y="${Y + EH - 28}" width="${EW - 2}" height="27" fill="${D.panel2}"/>
${kode(X + 16, Y + EH - 10, [["● ", D.hijau], ["main", D.redup], ["   TypeScript", D.redup], ["   UTF-8", D.redup]], 12)}
${t("m4", X + EW - 16, Y + EH - 10, "Ln 12, Col 3", { size: 12, fill: D.redup, anchor: "end" })}`);

  // panel statistik 2x2
  const SX = 792, SW = 186, SH = 130, G = 16;
  [["20+", "apps maintained", D.cyan, 0.9], ["3+", "years building", D.ungu, 0.6], ["6", "roles & internships", D.pink, 0.5], ["19", "featured projects", D.kuning, 0.75]].forEach(([n, l, c, isi], i) => {
    const x = SX + (i % 2) * (SW + G), y = 24 + Math.floor(i / 2) * (SH + G);
    p.push(`<g opacity="0">${muncul(0.4 + i * 0.15)}
<rect x="${x}" y="${y}" width="${SW}" height="${SH}" rx="14" fill="${D.panel}" stroke="${D.garis}" stroke-width="1.5"/>
<rect x="${x}" y="${y}" width="4" height="${SH}" rx="2" fill="${c}"/>
${t("g7", x + 22, y + 66, n, { size: 50, fill: D.teks, ls: -1 })}
${t("m4", x + 22, y + 92, l, { size: 13, fill: D.redup })}
<rect x="${x + 22}" y="${y + 106}" width="${SW - 44}" height="5" rx="2.5" fill="${D.garis}"/>
<rect x="${x + 22}" y="${y + 106}" width="0" height="5" rx="2.5" fill="${c}"><animate attributeName="width" from="0" to="${f2((SW - 44) * isi)}" begin="${0.8 + i * 0.15}s" dur="1.2s" fill="freeze" calcMode="spline" keySplines=".2 .8 .2 1" keyTimes="0;1"/></rect></g>`);
  });
  // sedang membangun
  const by = 24 + 2 * (SH + G), bh = 446 - by, bw = SW * 2 + G;
  p.push(`<g opacity="0">${muncul(1)}
<rect x="${SX}" y="${by}" width="${bw}" height="${bh}" rx="14" fill="${D.panel}" stroke="${D.garis}" stroke-width="1.5"/>
${kode(SX + 22, by + 32, [["● ", D.hijau], ["CURRENTLY BUILDING", D.redup]], 12, "m7")}
${t("g7", SX + 22, by + 62, "Internal procurement & ERP", { size: 22, fill: D.teks })}
${t("m4", SX + 22, by + 84, "@ PMO UTama · Nov 2026 – present", { size: 13, fill: D.cyan })}
<rect x="${SX + 22}" y="${by + bh - 22}" width="${bw - 44}" height="8" rx="4" fill="${D.garis}"/>
<rect x="${SX + 22}" y="${by + bh - 22}" width="40" height="8" rx="4" fill="url(#gAngka)"><animate attributeName="width" values="40;${bw - 44};${bw - 44}" keyTimes="0;.85;1" dur="4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;.9;1" dur="4s" repeatCount="indefinite"/></rect>
${t("m4", SX + bw - 22, by + 32, "shipping…", { size: 11.5, fill: D.gelap, anchor: "end" })}
</g>`);
  return svg("about", W, H, p.join("\n"), "About Fauzy: Fullstack Developer at PMO UTama since Nov 2026, based in Karanganyar, Central Java. 20+ apps maintained, 3+ years building, 6 roles, 19 featured projects.", defs.join("\n"));
}

// =========================================================
// 3. PROYEK — kartu (tiap proyek = 1 gambar, bisa diklik)
// =========================================================
export const PROYEK = [
  { slug: "sma-saradan", judul: "SMA Saradan", sub: "School Website & Management System", isi: ["Public site plus the internal system that runs", "school life: attendance, library, permits, logs."], tek: ["Laravel", "MySQL"], warna: D.cyan, ilus: "dashboard" },
  { slug: "agritech-mapping", judul: "Agritech Mapping", sub: "Staff Monitoring & Farmland GIS", isi: ["Geo-polygon mapping of farmland, plus an", "Android app that keeps working offline."], tek: ["Next.js", "Prisma", "PostgreSQL", "Flutter"], warna: D.hijau, ilus: "peta" },
  { slug: "qiuparts", judul: "Qiuparts", sub: "Heavy Equipment Import ERP", isi: ["Spare-part purchasing from overseas & local", "suppliers: PO, landed cost, stock, accounting."], tek: ["Laravel", "PostgreSQL", "Bootstrap"], warna: D.kuning, ilus: "tabel" },
  { slug: "erp-payung-asli", judul: "CV Payung Asli", sub: "Inventory & Payroll ERP", isi: ["End-to-end modules that automate stock", "management and salary calculation."], tek: ["Laravel", "PostgreSQL"], warna: D.pink, ilus: "grafik" },
  { slug: "thinkfast-3d-room", judul: "Thinkfast", sub: "Real-time 3D Room Customizer", isi: ["Interactive 3D web app to customize a warehouse", "room live, used as a sales display at the office."], tek: ["Laravel", "Three.js", "WebGL"], warna: D.ungu, ilus: "kubus" },
];

function ilus(jenis, x, y, w, h, c) {
  const o = [];
  if (jenis === "dashboard") {
    o.push(`<rect x="${x}" y="${y}" width="${w * 0.28}" height="${h}" rx="8" fill="${c}" opacity=".12"/>`);
    [0, 1, 2, 3].forEach((i) => o.push(`<rect x="${x + 12}" y="${y + 16 + i * 22}" width="${w * 0.28 - 24 - (i % 2) * 18}" height="8" rx="4" fill="${i === 0 ? c : D.gelap}" opacity="${i === 0 ? 0.9 : 0.6}"/>`));
    const bx = x + w * 0.28 + 20, bw = w - w * 0.28 - 20;
    [[0.35, 0.8], [0.6, 0.45], [0.42, 0.9], [0.75, 0.55], [0.55, 0.85], [0.9, 0.6]].forEach(([a, b], i) => {
      const lw = bw / 6 - 12, lx = bx + i * (bw / 6), h1 = (h - 20) * a, h2 = (h - 20) * b;
      o.push(`<rect x="${f2(lx)}" y="${f2(y + h - h1)}" width="${f2(lw)}" height="${f2(h1)}" rx="4" fill="${c}" opacity="${0.45 + i * 0.09}">
<animate attributeName="height" values="${f2(h1)};${f2(h2)};${f2(h1)}" dur="${3 + i * 0.3}s" repeatCount="indefinite"/><animate attributeName="y" values="${f2(y + h - h1)};${f2(y + h - h2)};${f2(y + h - h1)}" dur="${3 + i * 0.3}s" repeatCount="indefinite"/></rect>`);
    });
  } else if (jenis === "peta") {
    o.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#0c1a14"/>`);
    for (let i = 1; i < 6; i++) o.push(`<path d="M${x} ${y + (h / 6) * i} h${w} M${x + (w / 6) * i} ${y} v${h}" stroke="${c}" stroke-opacity=".08"/>`);
    const poli = [[`${x + 30},${y + 30} ${x + 180},${y + 20} ${x + 210},${y + 100} ${x + 60},${y + 120}`], [`${x + 240},${y + 40} ${x + 400},${y + 30} ${x + 420},${y + 130} ${x + 260},${y + 120}`]];
    poli.forEach(([pts], i) => o.push(`<polygon points="${pts}" fill="${c}" fill-opacity=".14" stroke="${c}" stroke-width="2" stroke-dasharray="8 6"><animate attributeName="stroke-dashoffset" values="0;-28" dur="${1.5 + i}s" repeatCount="indefinite"/></polygon>`));
    [[0.2, 0.45], [0.5, 0.35], [0.72, 0.6], [0.9, 0.3]].forEach(([a, b], i) => {
      const px = x + w * a, py = y + h * b;
      o.push(`<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -6;0 0" dur="1.4s" begin="${i * 0.35}s" repeatCount="indefinite"/>
<path d="M${f2(px)} ${f2(py)} c-7 -9 -9 -13 -9 -17 a9 9 0 0 1 18 0 c0 4 -2 8 -9 17z" fill="${i % 2 ? D.pink : c}"/><circle cx="${f2(px)}" cy="${f2(py - 17)}" r="3.5" fill="${D.bg}"/></g>`);
    });
  } else if (jenis === "tabel") {
    [0, 1, 2, 3, 4].forEach((i) => {
      const ry = y + i * (h / 5);
      o.push(`<rect x="${x}" y="${ry}" width="${w}" height="${h / 5 - 6}" rx="5" fill="${i === 0 ? c : D.panel2}" fill-opacity="${i === 0 ? 0.25 : 1}"/>
<rect x="${x + 12}" y="${ry + 10}" width="${70 + (i * 37) % 60}" height="7" rx="3.5" fill="${i === 0 ? c : D.gelap}"/>
<rect x="${x + w * 0.5}" y="${ry + 10}" width="50" height="7" rx="3.5" fill="${D.gelap}" opacity=".7"/>
<rect x="${x + w - 80}" y="${ry + 10}" width="60" height="7" rx="3.5" fill="${i === 0 ? c : i % 2 ? D.hijau : D.oranye}" opacity=".85"/>`);
    });
    o.push(`<rect x="${x - 2}" y="${y + h / 5 - 2}" width="${w + 4}" height="${h / 5 - 2}" rx="6" fill="none" stroke="${c}" stroke-width="2">
<animate attributeName="y" values="${[1, 2, 3, 4, 1].map((i) => f2(y + i * (h / 5) - 2)).join(";")}" calcMode="discrete" dur="4s" repeatCount="indefinite"/></rect>`);
  } else if (jenis === "grafik") {
    const n = [20, 48, 36, 80, 62, 110, 135], pts = n.map((v, i) => `${f2(x + 10 + i * ((w - 20) / 6))},${f2(y + h - 10 - v * (h - 30) / 140)}`);
    for (let i = 0; i < 4; i++) o.push(`<path d="M${x} ${y + 10 + i * ((h - 20) / 3)} h${w}" stroke="${D.garis}" stroke-dasharray="3 5"/>`);
    o.push(`<polygon points="${x + 10},${y + h} ${pts.join(" ")} ${x + w - 10},${y + h}" fill="${c}" opacity=".12"/>
<polyline points="${pts.join(" ")}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="900" stroke-dashoffset="900"><animate attributeName="stroke-dashoffset" values="900;0;0" keyTimes="0;.5;1" dur="4s" repeatCount="indefinite"/></polyline>
${pts.map((pt, i) => { const [a, b] = pt.split(","); return `<circle cx="${a}" cy="${b}" r="4.5" fill="${D.bg}" stroke="${c}" stroke-width="2.5" opacity="0"><animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;${f2(0.07 * i)};${f2(0.07 * i + 0.02)};.95;1" dur="4s" repeatCount="indefinite"/></circle>`; }).join("")}`);
  } else if (jenis === "kubus") {
    const cx = x + w / 2, cy = y + h / 2 + 6, s = Math.min(h * 0.36, 60);
    for (let i = -3; i <= 3; i++) o.push(`<path d="M${cx + i * 40 - 120} ${y + h} L${cx + i * 40 + 120} ${y + h - 70}" stroke="${c}" stroke-opacity=".12"/>`);
    o.push(`<ellipse cx="${cx}" cy="${y + h - 14}" rx="${s}" ry="8" fill="#000" opacity=".5"><animate attributeName="rx" values="${s};${s * 0.75};${s}" dur="3s" repeatCount="indefinite"/></ellipse>
<g><animateTransform attributeName="transform" type="translate" values="0 0;0 -10;0 0" dur="3s" repeatCount="indefinite"/>
<g stroke="${D.bg}" stroke-width="1.5" stroke-linejoin="round">
<path d="M${cx} ${cy - s} L${cx + s} ${cy - s / 2} L${cx} ${cy} L${cx - s} ${cy - s / 2}Z" fill="${c}"><animate attributeName="fill" values="${c};${D.cyan};${D.pink};${c}" dur="6s" repeatCount="indefinite"/></path>
<path d="M${cx - s} ${cy - s / 2} L${cx} ${cy} L${cx} ${cy + s} L${cx - s} ${cy + s / 2}Z" fill="${c}" opacity=".65"/>
<path d="M${cx + s} ${cy - s / 2} L${cx} ${cy} L${cx} ${cy + s} L${cx + s} ${cy + s / 2}Z" fill="${c}" opacity=".4"/></g></g>`);
  }
  return o.join("\n");
}

function kartuProyek(pr, i, lebar) {
  const W = lebar, H = 340, lebarPenuh = W > 900;
  const p = [], defs = [potong(W, H)];
  p.push(latar(W, H, [[lebarPenuh ? 0.8 : 0.85, 0.15, pr.warna]]));
  // area ilustrasi
  const ix = lebarPenuh ? W * 0.5 : 24, iy = lebarPenuh ? 32 : 24, iw = lebarPenuh ? W * 0.5 - 32 : W - 48, ih = lebarPenuh ? H - 64 : 140;
  p.push(`<rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" rx="12" fill="${D.panel}" stroke="${D.garis}" stroke-width="1.5"/>`);
  p.push(ilus(pr.ilus, ix + 18, iy + 16, iw - 36, ih - 32, pr.warna));
  // teks
  const tx = lebarPenuh ? 40 : 28, ty = lebarPenuh ? 124 : 206;
  p.push(kode(tx, ty - (lebarPenuh ? 32 : 0), [[`0${i + 1}`, pr.warna], [" / 05", D.gelap]], 13, "m7"));
  if (lebarPenuh) p.push(kode(tx, ty - 58, [["★ ", D.kuning], ["featured", D.redup]], 13, "m7"));
  p.push(t("g7", tx + (lebarPenuh ? 0 : 82), ty + (lebarPenuh ? 18 : 0), pr.judul, { size: lebarPenuh ? 40 : 26, fill: D.teks, ls: -0.5 }));
  const sy = ty + (lebarPenuh ? 52 : 28);
  p.push(t("m4", tx, sy, pr.sub, { size: 14, fill: pr.warna }));
  p.push(t("g5", tx, sy + 28, pr.isi[0], { size: 15.5, fill: D.redup }));
  p.push(t("g5", tx, sy + 50, pr.isi[1], { size: 15.5, fill: D.redup }));
  let px = tx;
  pr.tek.forEach((s) => { const q = pil(px, sy + 68, s, pr.warna, { size: 12 }); px += q.w + 8; p.push(q.svg); });
  // panah "buka"
  p.push(`<g transform="translate(${W - 50} ${lebarPenuh ? H - 50 : sy + 81})"><circle r="16" fill="${pr.warna}" fill-opacity=".12" stroke="${pr.warna}" stroke-opacity=".6"/>
<path d="M-5 5 L5 -5 M-3 -5 H5 V3" stroke="${pr.warna}" stroke-width="2" fill="none" stroke-linecap="round"><animateTransform attributeName="transform" type="translate" values="0 0;2 -2;0 0" dur="1.6s" repeatCount="indefinite"/></path></g>`);
  return svg(`project-${i + 1}`, W, H, p.join("\n"), `${pr.judul}: ${pr.sub}. ${pr.isi.join(" ")} Built with ${pr.tek.join(", ")}.`, defs.join("\n"));
}

// =========================================================
// 4. PENGALAMAN — git log --graph
// =========================================================
export const KERJA = [
  { tgl: "Nov 2026 – now", peran: "Fullstack Developer", di: "PMO UTama", isi: "End-to-end internal procurement & operations system; ERP and client projects.", warna: D.hijau, head: true },
  { tgl: "Jul 2025 – now", peran: "Web & IoT Developer", di: "Freelance · remote", isi: "Company profiles, custom web systems, real-time IoT dashboards and REST APIs.", warna: D.ungu, cabang: true },
  { tgl: "Nov 2025 – Nov 2026", peran: "Software Engineer (Web, Mobile & ERP)", di: "7Smart Indonesia · Boyolali", isi: "30+ web & Android projects end to end; ERP inventory, payroll, purchasing, accounting.", warna: D.cyan },
  { tgl: "Feb 2025 – Mar 2025", peran: "IoT Developer", di: "Kumbung Jamur Alugoro · Sragen", isi: "GrowMatic: ESP32 + DHT22 mushroom-farm monitoring with automatic pump control.", warna: D.oranye },
  { tgl: "Sep 2024 – Dec 2024", peran: "Fullstack Developer (Intern)", di: "PT Tri Tunggal Madiun Terang", isi: "GIS street-lighting monitoring (Laravel + React) handling thousands of points.", warna: D.kuning },
  { tgl: "Feb 2024 – Jul 2024", peran: "Project Manager (Intern)", di: "PT eFishery · remote", isi: "Led Digital Sign, a web-based digital signature system; also wrote the code.", warna: D.pink },
];
const HASH = ["e3b0c44", "9f86d08", "a665a45", "2c26b46", "fcde2b2", "d4735e3"];

function experience() {
  const BARIS = 92, Y0 = 146, W = 1200, H = Y0 + KERJA.length * BARIS + 20;
  const p = [], defs = [potong(W, H)];
  p.push(latar(W, H, [[0.9, 0.2, D.pink], [0.1, 0.85, D.cyan]]));
  p.push(jendela(24, 24, W - 48, H - 48, "~/career — zsh", { fill: "#0d1016" }));
  p.push(ketik(56, 98, [["~/career ", D.cyan], ["$ ", D.pink], ["git log --graph --author=", D.teks], ['"fauzy"', D.hijau]], 16, 0.3, 0.035));
  const L1 = 78, L2 = 110;
  const yN = (i) => Y0 + i * BARIS;
  // jalur utama (digambar)
  const panjang = yN(KERJA.length - 1) - yN(0);
  p.push(`<path d="M${L1} ${yN(0)} V${yN(KERJA.length - 1)}" stroke="${D.cyan}" stroke-width="2.5" stroke-dasharray="${panjang}" stroke-dashoffset="${panjang}"><animate attributeName="stroke-dashoffset" from="${panjang}" to="0" begin="1.4s" dur="1.6s" fill="freeze"/></path>`);
  // cabang freelance: keluar dari baris 3 (7Smart) ke jalur 2, naik sampai sekarang
  const cab = `M${L1} ${yN(2)} C${L1} ${yN(2) - 30} ${L2} ${yN(2) - 40} ${L2} ${yN(2) - 70} V${yN(1)}`;
  p.push(`<path d="${cab}" fill="none" stroke="${D.ungu}" stroke-width="2.5" stroke-dasharray="200" stroke-dashoffset="200"><animate attributeName="stroke-dashoffset" from="200" to="0" begin="2.6s" dur=".8s" fill="freeze"/></path>
<path d="M${L2} ${yN(1)} V${yN(0) - 26}" stroke="${D.ungu}" stroke-width="2.5" stroke-dasharray="4 5" opacity="0">${muncul(3.2, 0.4, 0)}</path>`);
  KERJA.forEach((k, i) => {
    const y = yN(i), nx = k.cabang ? L2 : L1, tx = 150, mulai = 1.5 + i * 0.22;
    let row = `<circle cx="${nx}" cy="${y}" r="9" fill="${D.bg}" stroke="${k.warna}" stroke-width="3"/><circle cx="${nx}" cy="${y}" r="3.5" fill="${k.warna}"/>`;
    if (k.head) row += `<circle cx="${nx}" cy="${y}" r="9" fill="none" stroke="${k.warna}" stroke-width="2"><animate attributeName="r" values="9;20" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.8s" repeatCount="indefinite"/></circle>`;
    row += t("m7", tx, y + 6, HASH[i], { size: 15, fill: D.kuning });
    let rx = tx + 7 * 15 * CW + 14;
    if (k.head) { const q = pil(rx, y - 12, "HEAD -> main", D.hijau, { size: 12, h: 24 }); row += q.svg; rx += q.w + 10; }
    if (k.cabang) { const q = pil(rx, y - 12, "origin/freelance", D.ungu, { size: 12, h: 24 }); row += q.svg; rx += q.w + 10; }
    row += t("g7", rx, y + 7, k.peran, { size: 20, fill: D.teks });
    row += t("m4", W - 64, y + 5, k.tgl, { size: 13, fill: D.redup, anchor: "end" });
    row += kode(tx, y + 34, [["@ ", D.gelap], [k.di, k.warna]], 14);
    row += t("g5", tx + (k.di.length + 2) * 14 * CW + 16, y + 34, "— " + k.isi, { size: 14.5, fill: D.redup });
    p.push(`<g opacity="0">${muncul(mulai, 0.45, 0)}${row}</g>`);
  });
  return svg("experience", W, H, p.join("\n"), "Experience as git log: Fullstack Developer at PMO UTama (now), freelance Web & IoT developer, Software Engineer at 7Smart Indonesia, IoT developer at Kumbung Jamur Alugoro, Fullstack intern at PT Tri Tunggal Madiun Terang, Project Manager intern at eFishery.", defs.join("\n"));
}

// =========================================================
// 5. STACK — baris berjalan (marquee) per kategori
// =========================================================
export const STACK = [
  ["frontend", D.cyan, ["JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "Bootstrap", "Three.js", "HTML & CSS"]],
  ["backend", D.ungu, ["Laravel", "PHP", "Node.js", "Express", "Golang", "CodeIgniter", "REST API", "Prisma"]],
  ["data & mobile", D.hijau, ["PostgreSQL", "MySQL", "PostGIS", "Redis", "Flutter", "Dart", "Android"]],
  ["iot · 3d · ops", D.oranye, ["ESP32", "Arduino", "C++", "Unity", "Blender", "Docker", "Git", "Linux", "Nginx", "Cloudflare", "Figma"]],
];

function stack() {
  const W = 1200, RH = 66, Y0 = 92, H = Y0 + STACK.length * RH + 34;
  const p = [], defs = [potong(W, H), `<linearGradient id="pudar" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".08" stop-color="#fff"/><stop offset=".92" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="tepi"><rect x="196" y="0" width="${W - 220}" height="${H}" fill="url(#pudar)"/></mask>`];
  p.push(latar(W, H, [[0.5, 0.5, D.ungu]]));
  p.push(kode(32, 52, [["$ ", D.pink], ["npm ls ", D.teks], ["--depth=0 ", D.redup], ["# tools i ship with", D.gelap]], 16));
  p.push(t("m4", W - 32, 52, `${STACK.reduce((a, r) => a + r[2].length, 0)} packages · 0 vulnerabilities`, { size: 13, fill: D.hijau, anchor: "end" }));
  STACK.forEach(([kat, c, isi], r) => {
    const y = Y0 + r * RH;
    p.push(`<rect x="24" y="${y}" width="${W - 48}" height="${RH - 14}" rx="12" fill="${D.panel}" stroke="${D.garis}"/>`);
    p.push(kode(44, y + 32, [["▸ ", c], [kat, D.teks]], 14, "m7"));
    // isi berjalan
    const pils = []; let x = 0;
    const satu = () => isi.forEach((s) => { const q = pil(x, y + 12, s, c, { titik: true, size: 14, h: 28, isi: 0.1, warnaTeks: D.teks }); pils.push(q.svg); x += q.w + 12; });
    satu(); const S = x; while (x < (W - 220) + S) satu();
    const kiri = r % 2 === 0, dur = f2(S / 38);
    p.push(`<g mask="url(#tepi)"><g transform="translate(206 0)"><g>
<animateTransform attributeName="transform" type="translate" values="${kiri ? `0 0;${-S} 0` : `${-S} 0;0 0`}" dur="${dur}s" repeatCount="indefinite"/>
${pils.join("\n")}</g></g></g>`);
  });
  return svg("stack", W, H, p.join("\n"), "Tech stack: " + STACK.map(([k, , s]) => `${k}: ${s.join(", ")}`).join("; ") + ".", defs.join("\n"));
}

// =========================================================
// 6. FOOTER — ajakan
// =========================================================
function footer() {
  const W = 1200, H = 300;
  const p = [], defs = [potong(W, H), gradNama("gF")];
  p.push(latar(W, H, [[0.2, 0.3, D.cyan], [0.8, 0.7, D.pink], [0.5, 0.1, D.ungu]]));
  // gelombang
  [0, 1, 2].forEach((i) => {
    const yy = 230 + i * 18, a = 14 - i * 3;
    const d = (o) => `M0 ${yy} ${Array.from({ length: 16 }, (_, k) => `Q${k * 100 + 50 + o} ${yy + (k % 2 ? a : -a)} ${(k + 1) * 100} ${yy}`).join(" ")}`;
    p.push(`<path d="${d(0)}" fill="none" stroke="${[D.cyan, D.ungu, D.pink][i]}" stroke-opacity=".35" stroke-width="1.5" clip-path="url(#potong)"><animateTransform attributeName="transform" type="translate" values="0 0;-200 0" dur="${6 + i * 2}s" repeatCount="indefinite"/></path>`);
  });
  p.push(kode(W / 2 - 15 * 16 * CW / 2, 70, [["$ ", D.pink], ["./say-hi.sh", D.teks]], 16));
  p.push(`<rect x="${W / 2 + 13 * 16 * CW / 2 + 4}" y="56" width="9" height="18" fill="${D.hijau}"><animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.5;.5;1" dur="1s" repeatCount="indefinite"/></rect>`);
  p.push(t("g7", W / 2, 150, "Let's build something.", { size: 66, fill: "url(#gF)", anchor: "middle", ls: -1.5 }));
  p.push(t("g5", W / 2, 192, "Got a messy process? I'll turn it into a simple, reliable app.", { size: 19, fill: D.redup, anchor: "middle" }));
  return svg("footer", W, H, p.join("\n"), "Let's build something. Open to remote and hybrid work.", defs.join("\n"));
}

const SEMUA = async () => {
  await hero(); await nav(); await about(); await experience(); await stack(); await footer();
  for (const [i, pr] of PROYEK.entries()) await kartuProyek(pr, i, i === 4 ? 1200 : 590);
  await judul("01", "about", "whoami --verbose", D.cyan);
  await judul("02", "projects", "5 featured · 19 total · click a card", D.ungu);
  await judul("03", "experience", "git log --graph", D.pink);
  await judul("04", "stack", "npm ls --depth=0", D.kuning);
  await judul("05", "stats", "updated daily by GitHub Actions", D.hijau);
};
if (process.argv[1]?.endsWith("build.mjs")) await SEMUA();
