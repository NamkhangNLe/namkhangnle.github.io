import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const dist = path.resolve('dist');
const fail = [];
const ok = (cond, msg) => { if (!cond) fail.push(msg); };
const exists = (p) => fs.existsSync(path.join(dist, p));
const read = (p) => fs.readFileSync(path.join(dist, p), 'utf8');

for (const p of [
  'index.html', 'CNAME', 'google119009b0dabfda5c.html', 'Namkhang_Le_Resume.pdf',
  'rss.xml', 'sitemap-index.xml', 'robots.txt', 'favicon.svg', 'apple-touch-icon.png',
  'notes/index.html', 'archive/index.html',
  'archive/obsession/index.html', 'archive/resume-formula/index.html',
  'archive/linkedin-beacon/index.html', 'archive/pura-battery-note/index.html',
]) ok(exists(p), `missing dist/${p}`);

ok(read('CNAME').trim() === 'namkhangnle.com', 'CNAME mismatch');
for (const p of ['postcard', 'bobalabs', 'karen-nyc', 'zamarod-dinner']) {
  ok(!exists(p), `dist/${p} must not exist`);
}

const redirects = {
  'blog/obsession/index.html': '/archive/obsession/',
  'blog/resume-formula/index.html': '/archive/resume-formula/',
  'blog/linkedin-beacon/index.html': '/archive/linkedin-beacon/',
  'research/pura-battery-note/index.html': '/archive/pura-battery-note/',
};
for (const [file, target] of Object.entries(redirects)) {
  ok(exists(file), `missing redirect ${file}`);
  if (exists(file)) {
    const html = read(file);
    ok(html.includes(`url=${target}`), `${file} does not refresh to ${target}`);
    ok(html.includes(`href="https://namkhangnle.com${target}"`), `${file} canonical mismatch`);
    ok(html.includes('noindex'), `${file} missing noindex`);
  }
}

const home = read('index.html');
ok(home.includes('<link rel="canonical" href="https://namkhangnle.com/">'), 'home canonical mismatch');
ok(home.includes('Software Engineer II at Meta'), 'home positioning missing');
for (const forbidden of [
  'working toward frontier AI research', 'Research notes on LLM agents',
  'instagram.com', 'devpost.com', 'leetcode.com/u/', 'DiagnoseMe', 'ScribbleTex',
  'MorseTorch', 'Boba Labs', 'karen-nyc', 'zamarod-dinner', 'rl-env-factory',
]) ok(!home.toLowerCase().includes(forbidden.toLowerCase()), `home contains forbidden: ${forbidden}`);
ok(!/(?:\+?1[-. ]?)?\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}/.test(home), 'home contains a phone-number pattern');

const robots = read('robots.txt');
ok(robots.includes('Sitemap: https://namkhangnle.com/sitemap-index.xml'), 'robots sitemap mismatch');
const rss = read('rss.xml');
ok(rss.includes('<rss') && rss.includes('Namkhang Le'), 'RSS invalid');
const sitemapIndex = read('sitemap-index.xml');
ok(sitemapIndex.includes('<sitemapindex'), 'sitemap index invalid');
const sitemapFiles = fs.readdirSync(dist).filter((f) => /^sitemap-\d+\.xml$/.test(f));
ok(sitemapFiles.length > 0, 'generated sitemap missing');
const sitemap = sitemapFiles.map(read).join('\n');
for (const url of [
  'https://namkhangnle.com/', 'https://namkhangnle.com/notes/',
  'https://namkhangnle.com/archive/', 'https://namkhangnle.com/archive/obsession/',
]) ok(sitemap.includes(`<loc>${url}</loc>`), `sitemap missing ${url}`);
for (const bad of ['/blog/', '/research/', '/karen-nyc/', '/zamarod-dinner/', '/postcard/', '/bobalabs/']) {
  ok(!sitemap.includes(bad), `sitemap contains ${bad}`);
}

// Internal link check across generated HTML.
const htmlFiles = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
};
walk(dist);
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/(?:href|src)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    const url = match[1];
    if (url.startsWith('//') || url === '/postcard/' || url === '/bobalabs/') continue;
    const rel = decodeURIComponent(url.slice(1));
    const candidates = rel === ''
      ? ['index.html']
      : [rel, path.join(rel, 'index.html')];
    ok(candidates.some((c) => exists(c)), `${path.relative(dist, file)} broken internal link ${url}`);
  }
}

const jsFiles = [];
const walkJs = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkJs(full);
    else if (entry.name.endsWith('.js')) jsFiles.push(full);
  }
};
walkJs(dist);
ok(jsFiles.length === 0, `external JS files found: ${jsFiles.map((f) => path.relative(dist, f)).join(', ')}`);

const cssFiles = [...home.matchAll(/href="(\/_astro\/[^"]+\.css)"/g)].map((m) => m[1].slice(1));
const homeBytes = Buffer.byteLength(home) + cssFiles.reduce((sum, f) => sum + fs.statSync(path.join(dist, f)).size, 0);
const homeGzip = zlib.gzipSync(Buffer.concat([
  Buffer.from(home),
  ...cssFiles.map((f) => fs.readFileSync(path.join(dist, f))),
])).length;
ok(homeGzip < 25 * 1024, `home gzip ${homeGzip} exceeds 25 KB`);

if (fail.length) {
  console.error('VERIFY FAILED');
  for (const msg of fail) console.error(`- ${msg}`);
  process.exit(1);
}
console.log(`VERIFY OK: ${htmlFiles.length} HTML files, 0 external JS, home ${homeBytes} bytes (${homeGzip} gzip)`);
console.log('NOTE: resume PDF preserved unchanged; redacted-vs-keep contact-details choice remains a merge decision.');
