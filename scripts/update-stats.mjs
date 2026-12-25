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

function shortDate(iso) {
  if (!iso) return '';
  return iso.slice(0, 10);
}

function buildSvg({ followers, publicRepos, npmVersion, npmDownloads, updatedAt, langEntries, recentRepos }) {
  const totalBytes = Math.max(1, langEntries.reduce((s, l) => s + l.bytes, 0));
  const barWidth = 912;

  let cursorX = 24;
  const segments = langEntries
    .map((l, i) => {
      const pct = (l.bytes / totalBytes) * 100;
      const w = i === langEntries.length - 1
        ? Math.max(6, 24 + barWidth - cursorX)
        : Math.max(8, Math.round((pct / 100) * barWidth));
      const x = cursorX;
      cursorX += w;
      return `<rect x="${x}" y="164" width="${w}" height="12" fill="${l.color}"/>`;
    })
    .join('\n    ');

  const legend = langEntries
    .map((l, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const lx = 24 + col * 308;
      const ly = 202 + row * 24;
      const pct = ((l.bytes / totalBytes) * 100).toFixed(1);
      return `<circle cx="${lx + 6}" cy="${ly - 4}" r="5" fill="${l.color}"/>
      <text class="mono lang-lbl" x="${lx + 19}" y="${ly}">${esc(l.name)}</text>
      <text class="mono lang-pct" x="${lx + 278}" y="${ly}" text-anchor="end">${pct}%</text>`;
    })
    .join('\n    ');

  const recentRows = recentRepos
    .map((r, i) => {
      const x = 24 + i * 308;
      return `<g transform="translate(${x}, 280)">
        <rect width="296" height="54" rx="7" fill="#131922" stroke="#222d3b"/>
        <circle cx="16" cy="20" r="4" fill="${LANG_COLORS[r.language] || '#3fb950'}"/>
        <text class="mono rec-name" x="28" y="24">${esc(r.name)}</text>
        <text class="mono rec-meta" x="16" y="43">${esc(r.language || 'Repo')} · pushed ${esc(shortDate(r.pushed_at))}</text>
      </g>`;
    })
    .join('\n    ');

  const height = 354;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="${height}" viewBox="0 0 960 ${height}" role="img" aria-label="Live GitHub and npm telemetry for SreeNaresh1">
  <defs>
    <clipPath id="langBarClip">
      <rect x="24" y="164" width="${barWidth}" height="12" rx="6"/>
    </clipPath>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif; }
      .hdr { font-size: 12.5px; font-weight: 700; fill: #9fb0c3; letter-spacing: 0.7px; }
      .ts { font-size: 12px; font-weight: 600; fill: #7d8da0; }
      .k-lbl { font-size: 12px; font-weight: 700; fill: #8b9bb0; letter-spacing: 0.6px; }
      .k-val { font-size: 30px; font-weight: 800; fill: #f0f6fc; }
      .k-sub { font-size: 12px; font-weight: 600; fill: #7d8da0; }
      .lang-lbl { font-size: 13.5px; font-weight: 600; fill: #e6edf3; }
      .lang-pct { font-size: 13px; font-weight: 700; fill: #9fb0c3; }
      .rec-name { font-size: 13.5px; font-weight: 700; fill: #f0f6fc; }
      .rec-meta { font-size: 11.5px; font-weight: 600; fill: #8b9bb0; }
      .live-dot { animation: blink 2.2s ease-in-out infinite; }
      .bar-pulse { animation: barGlow 4s ease-in-out infinite; }
      @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
      @keyframes barGlow { 0%, 100% { opacity: 0.88; } 50% { opacity: 1; } }
    </style>
  </defs>

  <rect width="960" height="${height}" rx="12" fill="#0d1117" stroke="#263140" stroke-width="1"/>

  <!-- Top bar -->
  <circle class="live-dot" cx="30" cy="27" r="4.5" fill="#3fb950"/>
  <text class="mono hdr" x="44" y="31.5">LIVE PROFILE TELEMETRY · AUTO-UPDATED EVERY 6H</text>
  <text class="mono ts" x="936" y="31.5" text-anchor="end">UPDATED ${esc(updatedAt)} UTC</text>

  <!-- 4 Metric tiles -->
  <g transform="translate(24, 48)">
    <rect width="218" height="78" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="16" y="25">FOLLOWERS</text>
    <text class="sans k-val" x="16" y="60">${fmt(followers)}</text>
    <text class="mono k-sub" x="202" y="60" text-anchor="end">github</text>

    <rect x="231" width="218" height="78" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="247" y="25">PUBLIC REPOS</text>
    <text class="sans k-val" x="247" y="60">${fmt(publicRepos)}</text>
    <text class="mono k-sub" x="433" y="60" text-anchor="end">repos</text>

    <rect x="462" width="218" height="78" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="478" y="25">NPM PACKAGE</text>
    <text class="sans k-val" x="478" y="60">v${esc(npmVersion)}</text>
    <text class="mono k-sub" x="664" y="60" text-anchor="end">cli</text>

    <rect x="693" width="219" height="78" rx="8" fill="#131922" stroke="#222d3b"/>
    <text class="mono k-lbl" x="709" y="25">NPM DOWNLOADS</text>
    <text class="sans k-val" x="709" y="60">${fmt(npmDownloads)}</text>
    <text class="mono k-sub" x="896" y="60" text-anchor="end">7 days</text>
  </g>

  <!-- Language mix -->
  <text class="mono hdr" x="24" y="152">CODEBASE LANGUAGE MIX · NON-FORK REPOSITORIES</text>
  <rect x="24" y="164" width="${barWidth}" height="12" rx="6" fill="#18212c"/>
  <g class="bar-pulse" clip-path="url(#langBarClip)">
    ${segments}
  </g>
  <g>
    ${legend}
  </g>

  <!-- Recently updated repositories -->
  <line x1="24" y1="244" x2="936" y2="244" stroke="#1e2733"/>
  <text class="mono hdr" x="24" y="268">RECENTLY UPDATED · ACTIVE REPOSITORIES</text>
  <g>
    ${recentRows}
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

  const recentRepos = ownRepos
    .sort((a, b) => String(b.pushed_at || '').localeCompare(String(a.pushed_at || '')))
    .slice(0, 3)
    .map((r) => ({ name: r.name, language: r.language, pushed_at: r.pushed_at }));

  const now = new Date();
  const updatedAt = now.toISOString().slice(0, 16).replace('T', ' ');

  const svg = buildSvg({
    followers: user.followers,
    publicRepos: user.public_repos,
    npmVersion: npmPkg['dist-tags']?.latest || '1.0.1',
    npmDownloads: npmDl.downloads || 0,
    updatedAt,
    langEntries: sortedLangs,
    recentRepos,
  });

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, svg, 'utf8');
  console.log(`Updated ${OUT_PATH} — followers=${user.followers}, repos=${user.public_repos}, npm=v${npmPkg['dist-tags']?.latest} (${npmDl.downloads}/wk), recent=${recentRepos.map((r) => r.name).join(',')}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
