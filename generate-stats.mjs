// Writes assets/stats-l.svg and assets/stats-d.svg from your real public GitHub data.
// No dependencies, no secrets: uses the GITHUB_TOKEN the workflow already has.
import { writeFileSync, mkdirSync } from 'node:fs';

const USER = process.env.PROFILE_USER || process.env.GITHUB_REPOSITORY_OWNER || 'Faisla123';
const TOKEN = process.env.GITHUB_TOKEN || '';
const OUT = process.env.OUT_DIR || 'assets';
const H = { 'User-Agent': 'profile-stats', Accept: 'application/vnd.github+json', ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) };

const rest = async (p) => { const r = await fetch('https://api.github.com' + p, { headers: H }); if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); };

async function calendar() {
  if (TOKEN) {
    try {
      const q = `query($u:String!){user(login:$u){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
      const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: H, body: JSON.stringify({ query: q, variables: { u: USER } }) });
      const j = await r.json();
      const weeks = j.data.user.contributionsCollection.contributionCalendar.weeks;
      return weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, n: d.contributionCount })));
    } catch (e) { console.error('graphql failed, using profile page fallback:', e.message); }
  }
  const html = await (await fetch(`https://github.com/users/${USER}/contributions`, { headers: { 'User-Agent': 'profile-stats' } })).text();
  const cells = [...html.matchAll(/<td[^>]*data-date="(\d{4}-\d\d-\d\d)"[^>]*id="([^"]+)"/g)].map((m) => ({ date: m[1], id: m[2] }));
  const tips = new Map([...html.matchAll(/for="([^"]+)"[^>]*>\s*([^<]*)</g)].map((m) => [m[1], m[2].trim()]));
  const days = cells.map((c) => { const m = /^(\d+) contribution/.exec(tips.get(c.id) || ''); return { date: c.date, n: m ? +m[1] : 0 }; })
    .sort((a, b) => a.date.localeCompare(b.date));
  const weeks = []; let cur = [];
  for (const d of days) { if (cur.length && new Date(d.date).getUTCDay() === 0) { weeks.push(cur); cur = []; } cur.push(d); }
  if (cur.length) weeks.push(cur);
  return weeks;
}

const lvl = (n) => (n === 0 ? 0 : n <= 2 ? 1 : n <= 5 ? 2 : n <= 9 ? 3 : 4);
const T = {
  l: { bg: '#ffffff', bd: '#d0d7de', ink: '#1f2328', mu: '#656d76', ac: '#0969da', ramp: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] },
  d: { bg: '#0d1117', bd: '#30363d', ink: '#e6edf3', mu: '#8b949e', ac: '#58a6ff', ramp: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353'] },
};
const MONO = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif", SERIF = MONO;

const [repos, commits, prs, weeks] = await Promise.all([
  rest(`/users/${USER}/repos?per_page=100&type=owner`),
  rest(`/search/commits?q=author:${USER}&per_page=1`),
  rest(`/search/issues?q=author:${USER}+type:pr&per_page=1`),
  calendar(),
]);
const flat = weeks.flat();
const total = flat.reduce((a, d) => a + d.n, 0);
const active = flat.filter((d) => d.n > 0).length;
const own = repos.filter((r) => !r.fork);
const langs = {}; own.forEach((r) => { if (r.language) langs[r.language] = (langs[r.language] || 0) + 1; });
const langLine = Object.entries(langs).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, v]) => `${k} ${v}`).join('  ·  ');
const tiles = [
  [total, 'contributions', 'last 12 months'], [commits.total_count, 'commits', 'public, all time'],
  [repos.length, 'public repos', `${own.length} mine, ${repos.length - own.length} forked`], [prs.total_count, 'pull requests', 'opened'],
  [repos.length - own.length, 'repos forked', 'from other people'], [active, 'active days', 'last 12 months'],
];
const today = new Date().toISOString().slice(0, 10);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

for (const [k, c] of Object.entries(T)) {
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="330" viewBox="0 0 900 330" role="img" aria-label="GitHub activity for ${USER}: ${total} contributions in the last 12 months, ${commits.total_count} public commits, ${repos.length} public repositories, ${prs.total_count} pull requests, ${repos.length - own.length} forked repositories. Updated ${today}.">`;
  s += `<rect width="900" height="330" fill="${c.bg}"/><rect x=".5" y=".5" width="899" height="329" fill="none" stroke="${c.bd}"/>`;
  tiles.forEach(([n, a, b], i) => {
    const x = 24 + i * 144;
    s += `<g class="tile"><text x="${x}" y="58" font-family="${SERIF}" font-size="30" font-weight="600" fill="${c.ink}">${n}</text><text x="${x}" y="80" font-family="${MONO}" font-size="12" fill="${c.ink}">${a}</text><text x="${x}" y="96" font-family="${MONO}" font-size="10.5" fill="${c.mu}">${b}</text></g>`;
  });
  weeks.forEach((w, wi) => {
    const x = 24 + wi * 16;
    const m = new Date(w[0].date + 'T00:00:00Z');
    if ((wi === 0 && m.getUTCDate() <= 20) || (wi > 0 && m.getUTCDate() <= 7)) s += `<text x="${x}" y="140" font-family="${MONO}" font-size="10" fill="${c.mu}">${months[m.getUTCMonth()]}</text>`;
    w.forEach((d) => {
      const dow = new Date(d.date + 'T00:00:00Z').getUTCDay();
      s += `<rect x="${x}" y="${150 + dow * 16}" width="13" height="13" rx="2" fill="${c.ramp[lvl(d.n)]}"><title>${d.n} contributions on ${d.date}</title></rect>`;
    });
  });
  s += `<text x="24" y="282" font-family="${MONO}" font-size="11" fill="${c.mu}">less</text>` + c.ramp.map((r, i) => `<rect x="${52 + i * 16}" y="272" width="13" height="13" rx="2" fill="${r}"/>`).join('') + `<text x="140" y="282" font-family="${MONO}" font-size="11" fill="${c.mu}">more</text>`;
  s += `<text x="24" y="314" font-family="${MONO}" font-size="12" fill="${c.ink}">Languages, by repo: ${langLine}</text><text x="876" y="314" text-anchor="end" font-family="${MONO}" font-size="11" fill="${c.mu}">Updated ${today}. Updates about every 6 hours.</text></svg>`;
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/stats-${k}.svg`, s);
}
console.log({ total, active, commits: commits.total_count, repos: repos.length, own: own.length, prs: prs.total_count, langLine, weeks: weeks.length });
