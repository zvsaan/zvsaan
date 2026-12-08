// Kartu statistik GitHub buatan sendiri (tidak bergantung layanan pihak ketiga yang sering mati).
// Dijalankan harian oleh .github/workflows/profile.yml → assets/stats.svg
//   GITHUB_TOKEN ada  → GraphQL (akurat, ikut kontribusi privat jika "Private contributions" diaktifkan di profil)
//   tanpa token       → halaman kontribusi publik + REST publik (untuk uji lokal)
// Pakai: node scripts/stats.mjs <username>
import { D, svg } from "../build.mjs";

const USER = process.argv[2] ?? process.env.GITHUB_REPOSITORY_OWNER ?? "zvsaan";
const TOKEN = process.env.GITHUB_TOKEN;
const UA = { "User-Agent": "profile-stats-card" };

async function lewatGraphQL() {
  const q = `query($u:String!){ user(login:$u){
    contributionsCollection{ contributionYears contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } } }
    repositories(ownerAffiliations:OWNER,isFork:false,first:100,privacy:PUBLIC){ totalCount nodes{ stargazerCount
      languages(first:8,orderBy:{field:SIZE,direction:DESC}){ edges{ size node{ name } } } } } } }`;
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST", headers: { ...UA, Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: q, variables: { u: USER } }),
  });
  const j = await r.json();
  if (!j.data?.user) throw new Error("GraphQL gagal: " + JSON.stringify(j).slice(0, 300));
  const u = j.data.user;
  const hari = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays.map((d) => ({ tgl: d.date, n: d.contributionCount })));
  const bahasa = {};
  let bintang = 0;
  for (const repo of u.repositories.nodes) {
    bintang += repo.stargazerCount;
    for (const e of repo.languages.edges) bahasa[e.node.name] = (bahasa[e.node.name] ?? 0) + e.size;
  }
  let semua = 0;
  for (const th of u.contributionsCollection.contributionYears) {
    const r2 = await fetch("https://api.github.com/graphql", {
      method: "POST", headers: { ...UA, Authorization: `bearer ${TOKEN}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: `query($u:String!,$a:DateTime!,$b:DateTime!){ user(login:$u){ contributionsCollection(from:$a,to:$b){ contributionCalendar{ totalContributions } } } }`, variables: { u: USER, a: `${th}-01-01T00:00:00Z`, b: `${th}-12-31T23:59:59Z` } }),
    });
    semua += (await r2.json()).data?.user?.contributionsCollection.contributionCalendar.totalContributions ?? 0;
  }
  return { hari, total: u.contributionsCollection.contributionCalendar.totalContributions, semua, repo: u.repositories.totalCount, bintang, bahasa };
}

async function lewatPublik() {
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: UA })).text();
  const tip = {};
  for (const m of html.matchAll(/for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)<\/tool-tip>/g)) tip[m[1]] = m[2];
  const hari = [];
  for (const m of html.matchAll(/data-date="([\d-]+)" id="(contribution-day-component-[\d-]+)" data-level="(\d)"/g)) {
    const n = Number(/^(\d+) contribution/.exec(tip[m[2]] ?? "")?.[1] ?? (m[3] === "0" ? 0 : 1));
    hari.push({ tgl: m[1], n });
  }
  hari.sort((a, b) => a.tgl.localeCompare(b.tgl));
  const repos = await (await fetch(`https://api.github.com/users/${USER}/repos?per_page=100&type=owner`, { headers: UA })).json();
  const bahasa = {};
  let bintang = 0, jml = 0;
  for (const r of Array.isArray(repos) ? repos : []) {
    if (r.fork) continue;
    jml++; bintang += r.stargazers_count;
    if (r.language) bahasa[r.language] = (bahasa[r.language] ?? 0) + (r.size || 1);
  }
  let semua = 0;
  for (let th = 2015; th <= new Date().getUTCFullYear(); th++) {
    const h = await (await fetch(`https://github.com/users/${USER}/contributions?from=${th}-01-01&to=${th}-12-31`, { headers: UA })).text();
    semua += Number(/js-contribution-activity-description[^>]*>\s*([\d,]+)\s*contribution/.exec(h)?.[1]?.replace(/,/g, "") ?? 0);
  }
  return { hari, total: hari.reduce((a, d) => a + d.n, 0), semua, repo: jml, bintang, bahasa };
}

function hitungStreak(hari) {
  let terpanjang = 0, jalan = 0;
  for (const d of hari) { jalan = d.n > 0 ? jalan + 1 : 0; terpanjang = Math.max(terpanjang, jalan); }
  // streak sekarang: hari ini boleh masih kosong
  let i = hari.length - 1, sekarang = 0;
  if (i >= 0 && hari[i].n === 0) i--;
  while (i >= 0 && hari[i].n > 0) { sekarang++; i--; }
  return { terpanjang, sekarang };
}

const WARNA_BAHASA = { PHP: "#a78bfa", JavaScript: "#facc15", TypeScript: "#60a5fa", "C++": "#f472b6", Dart: "#22d3ee", Go: "#22d3ee", Blade: "#fb923c", CSS: "#c084fc", HTML: "#fb923c", "C#": "#4ade80", Python: "#60a5fa", Kotlin: "#f472b6", Java: "#fb923c" };

const data = TOKEN ? await lewatGraphQL() : await lewatPublik();
const { terpanjang, sekarang } = hitungStreak(data.hari);
const aktif = data.hari.filter((d) => d.n > 0).length;
const terbaik = data.hari.reduce((a, d) => (d.n > a.n ? d : a), { n: 0, tgl: "" });

const W = 1200, H = 330;
const p = [];
p.push(`<rect width="${W}" height="${H}" rx="20" fill="${D.bg}"/><rect width="${W}" height="${H}" rx="20" fill="url(#grid)" opacity=".6"/>
<rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="19.5" fill="none" stroke="${D.garis}" stroke-width="1.5"/>`);
const tx = (f, x, y, s, o = {}) => `<text class="${f}" x="${x}" y="${y}" font-size="${o.size ?? 14}" fill="${o.fill ?? D.teks}"${o.anchor ? ` text-anchor="${o.anchor}"` : ""}>${String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")}</text>`;

// heatmap 53 minggu
const minggu = [];
data.hari.forEach((d) => { const w = new Date(d.tgl + "T00:00:00Z").getUTCDay(); if (w === 0 || !minggu.length) minggu.push([]); minggu.at(-1)[w] = d; });
const SKALA = [D.panel2, "#164e63", "#0e7490", "#7c3aed", D.pink];
const maks = Math.max(1, ...data.hari.map((d) => d.n));
const level = (n) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / maks) * 4)));
const HX = 32, HY = 74, sel = 12, jar = 3;
p.push(tx("m7", HX, 46, "contributions · last 12 months", { size: 13, fill: D.redup }));
minggu.forEach((wk, wi) => wk.forEach((d, di) => {
  if (!d) return;
  const lv = level(d.n);
  p.push(`<rect x="${HX + wi * (sel + jar)}" y="${HY + di * (sel + jar)}" width="${sel}" height="${sel}" rx="3" fill="${SKALA[lv]}" opacity="0"><animate attributeName="opacity" from="0" to="1" begin="${(wi * 0.025).toFixed(3)}s" dur=".3s" fill="freeze"/>${lv ? `<title>${d.n} on ${d.tgl}</title>` : ""}</rect>`);
}));
const hxEnd = HX + minggu.length * (sel + jar);
// legenda
p.push(tx("m4", hxEnd - 150, HY + 7 * (sel + jar) + 22, "less", { size: 11, fill: D.gelap }));
SKALA.forEach((c, i) => p.push(`<rect x="${hxEnd - 116 + i * 16}" y="${HY + 7 * (sel + jar) + 12}" width="12" height="12" rx="3" fill="${c}"/>`));
p.push(tx("m4", hxEnd - 32, HY + 7 * (sel + jar) + 22, "more", { size: 11, fill: D.gelap }));

// angka
const ANGKA = [[data.semua, "all-time contributions", D.cyan], [data.total, "last 12 months", D.biru], [`${sekarang}d`, "current streak", D.hijau], [`${terpanjang}d`, "longest streak", D.ungu]];
const AY = 228, AW = (hxEnd - HX + 14) / ANGKA.length;
ANGKA.forEach(([n, l, c], i) => {
  const x = HX + i * AW;
  p.push(`<rect x="${x}" y="${AY}" width="${AW - 14}" height="72" rx="12" fill="${D.panel}" stroke="${D.garis}"/><rect x="${x}" y="${AY + 14}" width="3" height="44" rx="1.5" fill="${c}"/>`);
  p.push(tx("g7", x + 18, AY + 40, n, { size: 30 }));
  p.push(tx("m4", x + 18, AY + 60, l, { size: 12, fill: D.redup }));
});

// bahasa
const LX = hxEnd + 36, LW = W - LX - 32;
const urut = Object.entries(data.bahasa).sort((a, b) => b[1] - a[1]).slice(0, 6);
const jumlah = urut.reduce((a, [, v]) => a + v, 0) || 1;
p.push(`<rect x="${LX}" y="24" width="${LW}" height="${H - 48}" rx="14" fill="${D.panel}" stroke="${D.garis}"/>`);
p.push(tx("m7", LX + 20, 54, "top languages · public repos", { size: 12.5, fill: D.redup }));
let bx = LX + 20;
urut.forEach(([nama, v], i) => {
  const w = ((LW - 40) * v) / jumlah, c = WARNA_BAHASA[nama] ?? [D.cyan, D.ungu, D.pink, D.hijau, D.kuning, D.oranye][i];
  p.push(`<rect x="${bx.toFixed(1)}" y="70" width="${Math.max(0, w - 2).toFixed(1)}" height="10" rx="3" fill="${c}"/>`);
  bx += w;
  const y = 112 + i * 30;
  p.push(`<circle cx="${LX + 26}" cy="${y - 4}" r="5" fill="${c}"/>${tx("m4", LX + 40, y, nama, { size: 14 })}${tx("m4", LX + LW - 20, y, ((v / jumlah) * 100).toFixed(1) + "%", { size: 13, fill: D.redup, anchor: "end" })}`);
});
if (!urut.length) p.push(tx("m4", LX + 20, 112, "no public code yet", { size: 13, fill: D.gelap }));
p.push(tx("m4", LX + 20, H - 42, `${data.repo} public repos · ★ ${data.bintang}`, { size: 12, fill: D.gelap }));

const kapan = new Date().toISOString().slice(0, 10);
p.push(tx("m4", hxEnd, 46, `updated ${kapan}${terbaik.n ? ` · best day ${terbaik.n}` : ""}`, { size: 12, fill: D.gelap, anchor: "end" }));

await svg("stats", W, H, p.join("\n"), `GitHub stats for ${USER}: ${data.total} contributions in the last year, current streak ${sekarang} days, longest streak ${terpanjang} days.`);
