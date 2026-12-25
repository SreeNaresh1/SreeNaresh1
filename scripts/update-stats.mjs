import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const USERNAME = 'SreeNaresh1';
const NPM_PACKAGE = 'episteme-check';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = path.join(ROOT, 'assets', 'telemetry.svg');

const headers = {
  'User-Agent': 'SreeNaresh1-profile-stats',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

const LANG_COLORS = {
  Python: '#38bdf8',
  TypeScript: '#3b82f6',
  JavaScript: '#f59e0b',
  'Jupyter Notebook': '#f97316',
  HTML: '#ef4444',
  CSS: '#a855f7',
  Shell: '#3fb950',
  Dockerfile: '#06b6d4',
};

async function fetchJson(url, opts = {}) {
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

function fmt(n) {
  return new Intl.NumberFormat('en-US').format(Number(n) || 0);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildSvg({ followers, publicRepos, npmVersion, npmDownloads, updatedAt, langEntries }) {
  const totalBytes = Math.max(1, langEntries.reduce((s, l) => s + l.bytes, 0));
  const barWidth = 912;

  let cursorX = 24;
  const segments = langEntries
    .map((l, i) => {
      const pct = (l.bytes / totalBytes) * 100;
      const w = i === langEntries.length - 1
        ? Math.max(4, 24 + barWidth - cursorX)
        : Math.max(6, Math.round((pct / 100) * barWidth));
      const x = cursorX;
      cursorX += w;
      return `<rect x="${x}" y="148" width="${w}" height="10" fill="${l.color}"/>`;
    })
    .join('\n    ');

  const legend = langEntries
    .map((l, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const lx = 24 + col * 308;
      const ly = 180 + row * 20;
      const pct = ((l.bytes / totalBytes) * 100).toFixed(1);
      return `<circle cx="${lx + 5}" cy="${ly - 3.5}" r="4" fill="${l.color}"/>
      <text class="mono lang-lbl" x="${lx + 16}" y="${ly}">${esc(l.name)}</text>
      <text class="mono lang-pct" x="${lx + 272}" y="${ly}" text-anchor="end">${pct}%</text>`;
    })
    .join('\n    ');

  const legendRows = Math.ceil(langEntries.length / 3);
  const height = 176 + legendRows * 20 + 20;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" role="img" aria-label="Live GitHub and npm telemetry for SreeNaresh1">
  <defs>
    <clipPath id="langBarClip">
      <rect x="24" y="148" width="${barWidth}" height="10" rx="5"/>
    </clipPath>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
      .hdr { font-size: 11px; font-weight: 700; fill: #7d8da0; letter-spacing: 0.9px; }
      .ts { font-size: 10.5px; font-weight: 500; fill: #5f7085; }
      .k-lbl { font-size: 10px; font-weight: 700; fill: #7d8da0; letter-spacing: 0.8px; }
      .k-val { font-size: 26px; font-weight: 800; fill: #f0f6fc; }
      .k-sub { font-size: 10.5px; font-weight: 500; fill: #5f7085; }
      .lang-lbl { font-size: 11.5px; font-weight: 600; fill: #c9d1d9; }
      .lang-pct { font-size: 11px; font-weight: 600; fill: #7d8da0; }
      .live-dot { animation: blink 2.2s ease-in-out infinite; }
      .bar-pulse { animation: barGlow 4s ease-in-out infinite; }
      @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      @keyframes barGlow { 0%, 100% { opacity: 0.88; } 50% { opacity: 1; } }
    </style>
  </defs>

  <rect width="960" height="${height}" rx="12" fill="#0d1117" stroke="#263140" stroke-width="1"/>

  <!-- Top bar -->
  <circle class="live-dot" cx="30" cy="24" r="3.5" fill="#3fb950"/>
  <text class="mono hdr" x="42" y="28">LIVE PROFILE TELEMETRY · AUTO-UPDATED EVERY 6H</text>
  <text class="mono ts" x="936" y="28" text-anchor="end">UPDATED ${esc(updatedAt)} UTC</text>

  <!-- 4 Metric tiles (no star vanity metrics) -->
  <g transform="translate(24, 42)">
    <rect width="218" height="68" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="16" y="22">FOLLOWERS</text>
    <text class="sans k-val" x="16" y="50">${fmt(followers)}</text>
    <text class="mono k-sub" x="202" y="50" text-anchor="end">github</text>

    <rect x="231" width="218" height="68" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="247" y="22">PUBLIC REPOS</text>
    <text class="sans k-val" x="247" y="50">${fmt(publicRepos)}</text>
    <text class="mono k-sub" x="433" y="50" text-anchor="end">repositories</text>

    <rect x="462" width="218" height="68" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="478" y="22">NPM PACKAGE</text>
    <text class="sans k-val" x="478" y="50">v${esc(npmVersion)}</text>
    <text class="mono k-sub" x="664" y="50" text-anchor="end">${esc(NPM_PACKAGE)}</text>

    <rect x="693" width="219" height="68" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="709" y="22">NPM DOWNLOADS</text>
    <text class="sans k-val" x="709" y="50">${fmt(npmDownloads)}</text>
    <text class="mono k-sub" x="896" y="50" text-anchor="end">last 7 days</text>
  </g>

  <!-- Language breakdown (live from GitHub /languages) -->
  <text class="mono hdr" x="24" y="136">CODEBASE LANGUAGE MIX · NON-FORK REPOSITORIES</text>
  <rect x="24" y="148" width="${barWidth}" height="10" rx="5" fill="#18212c"/>
  <g class="bar-pulse" clip-path="url(#langBarClip)">
    ${segments}
  </g>
  <g>
    ${legend}
  </g>
</svg>
`;
}

async function main() {
  const [user, repos, npmPkg, npmDl] = await Promise.all([
    fetchJson(`https://api.github.com/users/${USERNAME}`, { headers }),
    fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100`, { headers }),
    fetchJson(`https://registry.npmjs.org/${NPM_PACKAGE}`).catch(() => ({ 'dist-tags': { latest: '1.0.1' } })),
    fetchJson(`https://api.npmjs.org/downloads/point/last-week/${NPM_PACKAGE}`).catch(() => ({ downloads: 0 })),
  ]);

  const ownRepos = repos.filter((r) => !r.fork && r.name.toLowerCase() !== USERNAME.toLowerCase());
  const langTotals = new Map();

  const langResults = await Promise.all(
    ownRepos.map((r) => fetchJson(r.languages_url, { headers }).catch(() => ({})))
  );
  for (const map of langResults) {
    for (const [lang, bytes] of Object.entries(map)) {
      langTotals.set(lang, (langTotals.get(lang) || 0) + Number(bytes || 0));
    }
  }

  const sortedLangs = [...langTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([name, bytes]) => ({
      name,
      bytes,
      color: LANG_COLORS[name] || '#64748b',
    }));

  const now = new Date();
  const updatedAt = now.toISOString().slice(0, 16).replace('T', ' ');

  const svg = buildSvg({
    followers: user.followers,
    publicRepos: user.public_repos,
    npmVersion: npmPkg['dist-tags']?.latest || '1.0.1',
    npmDownloads: npmDl.downloads || 0,
    updatedAt,
    langEntries: sortedLangs,
  });

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, svg, 'utf8');
  console.log(`Updated ${OUT_PATH} — followers=${user.followers}, repos=${user.public_repos}, npm=v${npmPkg['dist-tags']?.latest} (${npmDl.downloads}/wk), langs=${sortedLangs.map((l) => l.name).join(',')}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
