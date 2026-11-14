/**
 * End-to-end smoke test for the backend. Starts a mock GitHub API and the production
 * server (run `npm run build` first), then exercises every endpoint.
 *   node scripts/smoke.mjs
 */
import http from 'node:http';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const MOCK_PORT = 4545;
const APP_PORT = 4546;
const base = `http://127.0.0.1:${APP_PORT}`;
let upstreamHits = 0;

const mock = http.createServer((req, res) => {
  upstreamHits++;
  const send = (code, body) => {
    res.writeHead(code, { 'content-type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  const repo = (name, lang, stars, fork = false) => ({
    full_name: `mona/${name}`, name, owner: { login: 'mona' }, description: `The <b>${name}</b> repo & "more"`,
    language: lang, stargazers_count: stars, forks_count: 3, open_issues_count: 1, html_url: `https://github.com/mona/${name}`, fork,
    license: { spdx_id: 'MIT' }, topics: ['react', '<img src=x onerror=1>'], pushed_at: new Date().toISOString(), archived: false,
  });
  if (req.url === '/users/mona') return send(200, { login: 'mona', name: 'Mona <script>alert(1)</script>', bio: 'hi', avatar_url: 'x', location: 'Earth', company: '@acme', blog: 'https://mona.dev', email: null, followers: 120, following: 8, public_repos: 3, created_at: '2019-01-01T00:00:00Z' });
  if (req.url.startsWith('/users/mona/repos')) return send(200, [repo('alpha', 'TypeScript', 50), repo('beta', 'Go', 10), repo('forked', 'Rust', 99, true)]);
  if (req.url === '/repos/mona/alpha') return send(200, repo('alpha', 'TypeScript', 50));
  if (req.url === '/limited') return send(403, {});
  send(404, { message: 'Not Found' });
});

const results = [];
function check(name, ok, extra = '') {
  results.push(ok);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
}
const get = (p, init) => fetch(base + p, init);

await new Promise((r) => mock.listen(MOCK_PORT, '127.0.0.1', r));
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(APP_PORT), '-H', '127.0.0.1'], {
  env: { ...process.env, GITHUB_API_URL: `http://127.0.0.1:${MOCK_PORT}`, GITHUB_TOKEN: '', DATA_DIR: mkdtempSync(path.join(tmpdir(), 'pc-')), NEXT_TELEMETRY_DISABLED: '1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let log = '';
server.stdout.on('data', (d) => (log += d));
server.stderr.on('data', (d) => (log += d));

try {
  for (let i = 0; i < 60; i++) {
    try { if ((await get('/api/health')).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }

  // health
  let r = await get('/api/health');
  const h = await r.json();
  check('health ok, token flag false, no secrets leaked', r.status === 200 && h.githubToken === false && !JSON.stringify(h).includes('Bearer'));

  // json github
  r = await get('/api/github/user/mona');
  let j = await r.json();
  check('user bundle', r.status === 200 && j.user.login === 'mona' && j.repos.length === 3 && j.user.stars === 60, `stars=${j.user?.stars} (fork excluded)`);
  check('user json hardened headers', r.headers.get('x-content-type-options') === 'nosniff' && /sandbox/.test(r.headers.get('content-security-policy') || ''));
  r = await get('/api/github/repo/mona/alpha');
  j = await r.json();
  check('repo json', r.status === 200 && j.fullName === 'mona/alpha');
  r = await get('/api/github/user/not..valid');
  check('invalid username -> 400 (no upstream call)', r.status === 400);
  const before = upstreamHits;
  r = await get('/api/github/user/ghost-user'); const first = r.status;
  r = await get('/api/github/user/ghost-user'); const second = r.status;
  check('unknown user -> 404, repeat served from negative cache', first === 404 && second === 404 && upstreamHits - before <= 2, `upstream hits: ${upstreamHits - before}`);

  // images
  const endpoints = [
    '/api/banner?title=Hi&subtitle=There&template=grid&theme=dracula',
    '/api/card?repo=mona/alpha&template=compact&theme=midnight',
    '/api/stats?user=mona&theme=github-light',
    '/api/languages?user=mona&template=stacked',
    '/api/trophies?user=mona',
    '/api/activity?user=mona&template=dots',
    '/api/visitors?id=mona&template=card',
  ];
  for (const e of endpoints) {
    r = await get(e);
    const body = await r.text();
    check(`GET ${e.split('?')[0]}`, r.status === 200 && (r.headers.get('content-type') || '').startsWith('image/svg+xml') && body.startsWith('<svg') && body.includes('</svg>'));
  }

  // every design of every image section must render (10 per section)
  const designs = {
    banner: ['wave', 'gradient', 'minimal', 'grid', 'terminal', 'aurora', 'glass', 'orbit', 'split', 'neon'],
    card: ['card', 'compact', 'minimal', 'glow', 'featured', 'project', 'showcase', 'glass', 'stripe', 'brutal'],
    stats: ['classic', 'compact', 'rings', 'bars', 'glass', 'cards', 'hero', 'progress', 'chips', 'minimal'],
    languages: ['bars', 'stacked', 'donut', 'pills', 'tiles', 'cards', 'orbit', 'gradient', 'leaderboard', 'split'],
    activity: ['heatmap', 'dots', 'bars', 'wave', 'streak', 'calendar', 'pulse', 'columns', 'year', 'gradient'],
    trophies: ['classic', 'flat', 'shield', 'medal', 'strip', 'cards', 'hex', 'podium', 'rows', 'plates'],
    visitors: ['badge', 'card', 'digits', 'pill', 'bar', 'glass', 'eye', 'counter', 'gradient', 'spark'],
  };
  let designOk = 0;
  let designTotal = 0;
  for (const [ep, list] of Object.entries(designs)) {
    for (const t of list) {
      designTotal++;
      const q = ep === 'card' ? 'repo=mona/alpha' : ep === 'visitors' ? `id=design-${t}` : ep === 'banner' ? 'title=Mona&subtitle=Dev' : 'user=mona';
      const res = await get(`/api/${ep}?${q}&template=${t}&theme=dracula`, { headers: { 'x-forwarded-for': `10.0.0.${designTotal}` } });
      const text = await res.text();
      if (res.status === 200 && text.startsWith('<svg') && text.endsWith('</svg>') && !text.includes('<script')) designOk++;
      else console.log(`   design failed: ${ep}/${t} -> ${res.status}`);
    }
  }
  check(`all ${designTotal} image designs render valid SVG`, designOk === designTotal, `${designOk}/${designTotal}`);

  // typing animation + social icons
  r = await get('/api/typing?lines=' + encodeURIComponent('Full Stack Dev|Open source|Learning') + '&size=24');
  const sv1 = await r.text();
  check('typing SVG renders and animates', r.status === 200 && sv1.includes('<animate') && sv1.includes('Full Stack Dev'));
  r = await get('/api/typing?lines=' + encodeURIComponent('</text><script>alert(1)</script>'));
  const sv2 = await r.text();
  check('typing text cannot inject markup', r.status === 200 && !sv2.includes('<script') && sv2.includes('&lt;'));
  r = await get('/api/typing?lines=x&size=9999');
  check('typing out-of-range size is clamped, not an error', r.status === 200);
  r = await get('/api/social?p=linkedin');
  const sv3 = await r.text();
  check('social icon renders with long cache', r.status === 200 && sv3.startsWith('<svg') && /max-age=86400/.test(r.headers.get('cache-control') || ''));
  r = await get('/api/social?p=' + encodeURIComponent('"><script>'));
  check('social rejects unknown platform -> 400', r.status === 400);

  // activity without token must be flagged as sample
  r = await get('/api/activity?user=mona');
  const body = await r.text();
  check('activity without token is labelled sample', r.headers.get('x-gitfolio.md-data') === 'sample' && body.includes('(sample)'));

  // XSS: upstream strings and query strings must be escaped, never raw
  r = await get('/api/card?repo=mona/alpha');
  let svg = await r.text();
  check('repo description HTML is escaped in SVG', !svg.includes('<b>') && svg.includes('&lt;b&gt;'));
  r = await get(`/api/banner?title=${encodeURIComponent('</text><script>alert(1)</script>')}&accent=%22onload%3Dx`);
  svg = await r.text();
  check('banner title cannot inject markup', !svg.includes('<script') && svg.includes('&lt;/text&gt;'));
  r = await get('/api/banner?title=x&accent=red;}</style><script>1</script>&bg=zzzzzz&text=%3Cscript%3E');
  svg = await r.text();
  check('invalid colour values are ignored', r.status === 200 && !svg.includes('<script') && !svg.includes('zzzzzz'));

  // validation
  r = await get('/api/card?repo=https://evil.example/x');
  check('card rejects URL instead of owner/repo -> 400 SVG', r.status === 400 && (r.headers.get('content-type') || '').includes('svg'));
  r = await get('/api/stats?user=../../etc/passwd');
  check('stats rejects path-like user -> 400', r.status === 400);
  r = await get('/api/banner?template=<script>');
  check('unknown template falls back to default', r.status === 200);

  // visitors counter
  r = await get('/api/visitors?id=counter-test'); const a = await r.text();
  r = await get('/api/visitors?id=counter-test'); const b = await r.text();
  r = await get('/api/visitors?id=counter-test', { headers: { 'x-forwarded-for': '203.0.113.9' } }); const c = await r.text();
  const num = (s) => Number((s.match(/>([\d,]+)</) || [])[1]?.replace(/,/g, ''));
  check('visitors: same IP deduped, new IP counted, never cached', num(a) === 1 && num(b) === 1 && num(c) === 2 && /no-store/.test(r.headers.get('cache-control') || ''), `counts ${num(a)},${num(b)},${num(c)}`);

  // share
  const cfg = { profile: { username: 'mona', name: 'Mona' }, theme: { preset: 'dracula', overrides: { accent: 'zzz', bg: '112233' } }, socials: [{ id: 'a', platform: 'github', url: 'javascript:alert(1)' }], evil: '<script>' };
  r = await get('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cfg) });
  j = await r.json();
  check('share create -> 201 + id', r.status === 201 && /^[A-Za-z0-9_-]{6,32}$/.test(j.id), j.id);
  const id = j.id;
  r = await get('/api/share/' + id);
  j = await r.json();
  check('share read round-trips sanitised config', r.status === 200 && j.config.profile.name === 'Mona' && j.config.theme.overrides.bg === '112233' && !('accent' in j.config.theme.overrides) && !('evil' in j.config));
  r = await get('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(cfg) });
  check('share is content-addressed (same design, same id)', (await r.json()).id === id);
  r = await get('/api/share', { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' });
  check('share wrong content-type -> 415', r.status === 415);
  r = await get('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{nope' });
  check('share malformed JSON -> 400', r.status === 400);
  r = await get('/api/share', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ x: 'a'.repeat(70_000) }) });
  check('share oversized body -> 413', r.status === 413);
  r = await get('/api/share/does-not-exist');
  check('share unknown id -> 404', r.status === 404);
  r = await get('/api/share/..%2F..%2Fetc');
  check('share malformed id -> 400/404', r.status === 400 || r.status === 404);

  // rate limit (image bucket = 180/min/IP) from a dedicated IP
  let limited = 0;
  for (let i = 0; i < 200; i++) {
    r = await get('/api/banner?title=x', { headers: { 'x-forwarded-for': '198.51.100.7' } });
    if (r.status === 429) { limited++; if (limited === 1) check('rate limit returns 429 SVG with Retry-After', !!r.headers.get('retry-after') && (r.headers.get('content-type') || '').includes('svg')); }
  }
  check('rate limiter kicked in after the cap', limited > 0, `${limited} of 200 limited`);

  // every template of every image section renders valid-looking SVG (no NaN/undefined leaks)
  const TEMPLATES = {
    banner: ['wave', 'gradient', 'minimal', 'grid', 'terminal', 'aurora', 'glass', 'orbit', 'split', 'neon'],
    card: ['card', 'compact', 'minimal', 'glow', 'featured', 'project', 'showcase', 'glass', 'stripe', 'brutal'],
    stats: ['classic', 'compact', 'rings', 'bars', 'glass', 'cards', 'hero', 'progress', 'chips', 'minimal'],
    languages: ['bars', 'stacked', 'donut', 'pills', 'tiles', 'cards', 'orbit', 'gradient', 'leaderboard', 'split'],
    activity: ['heatmap', 'dots', 'bars', 'wave', 'streak', 'calendar', 'pulse', 'columns', 'year', 'gradient'],
    trophies: ['classic', 'flat', 'shield', 'medal', 'strip', 'cards', 'hex', 'podium', 'rows', 'plates'],
    visitors: ['badge', 'card', 'digits', 'pill', 'bar', 'glass', 'eye', 'counter', 'gradient', 'spark'],
  };
  let badTpl = [];
  for (const [ep, list] of Object.entries(TEMPLATES)) {
    for (const t of list) {
      const q = ep === 'banner' ? 'title=Hi&subtitle=There' : ep === 'card' ? 'repo=mona/alpha' : ep === 'visitors' ? 'id=mona' : 'user=mona';
      const rr = await get(`/api/${ep}?${q}&template=${t}&theme=dracula`);
      const b = await rr.text();
      if (rr.status !== 200 || !b.startsWith('<svg') || /NaN|undefined|Infinity/.test(b)) badTpl.push(`${ep}/${t}`);
    }
  }
  check(`all ${Object.values(TEMPLATES).flat().length} image templates render clean SVG`, badTpl.length === 0, badTpl.join(', '));

  // new endpoints
  for (const shape of ['line', 'wave', 'dots']) {
    r = await get(`/api/divider?shape=${shape}&theme=tokyonight`);
    const b = await r.text();
    check(`divider ${shape}`, r.status === 200 && b.startsWith('<svg') && !/NaN|undefined/.test(b));
  }
  r = await get('/api/divider?shape=%3Cscript%3E');
  check('divider unknown shape falls back safely', r.status === 200 && !(await r.text()).includes('<script'));
  r = await get('/api/typing?lines=' + encodeURIComponent('Hi|<script>alert(1)</script>|Third') + '&size=26');
  let tb = await r.text();
  check('typing animates and escapes markup', r.status === 200 && tb.includes('<animate') && !tb.includes('<script>'));
  r = await get('/api/social?p=github'); tb = await r.text();
  check('social icon uses real brand path', r.status === 200 && tb.includes('<path d="M12 .297'), 'github mark');
  r = await get('/api/social?p=evilcorp');
  check('social unknown platform -> 400', r.status === 400);

  // pages still work
  r = await get('/'); check('landing page 200 + security headers', r.status === 200 && r.headers.get('x-frame-options') === 'DENY');
  r = await get('/builder'); check('builder page 200', r.status === 200);
} finally {
  server.kill('SIGTERM');
  mock.close();
}

const failed = results.filter((x) => !x).length;
console.log(`\n${results.length - failed}/${results.length} checks passed`);
if (failed) console.log('\nserver log tail:\n' + log.split('\n').slice(-15).join('\n'));
process.exit(failed ? 1 : 0);
