#!/usr/bin/env node
// Builds the Burhan website from src/ into site/.
//
//   src/layouts/<lang>.html      shared page frame (header, menu, footer, UI strings)
//   src/pages/<lang>/<page>.html one file per page: a small header, then the <main> content
//   src/static/                  copied as-is (assets, manifest, root language picker)
//
// Usage: node scripts/build.mjs [--out site]
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const outArg = process.argv.indexOf('--out');
const OUT = join(ROOT, outArg > -1 ? process.argv[outArg + 1] : 'site');
const config = JSON.parse(readFileSync(join(SRC, 'config.json'), 'utf8'));
const ACTIVE_CLASSES = ['nav-link', 'menu-item', 'tab'];

const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const hash = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 10);

// Cache-busting version for CSS/JS links: changes whenever a stylesheet or script changes.
function assetVersion() {
  const h = createHash('sha256');
  for (const f of walk(join(SRC, 'static/assets')).filter((f) => /\.(css|js)$/.test(f)).sort()) h.update(readFileSync(f));
  const computed = h.digest('hex').slice(0, 10);
  // Keeps the version of the first release while its assets are unchanged, so existing caches stay valid.
  const pin = config.assetVersionPin;
  return pin && pin.forAssets === computed ? pin.version : computed;
}

function parsePage(text, file) {
  const m = text.match(/^<!--\n([\s\S]*?)\n-->\n/);
  if (!m) throw new Error(`${file}: missing header comment`);
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 0) throw new Error(`${file}: bad header line "${line}"`);
    meta[line.slice(0, i).trim()] = line.slice(i + 1).replace(/^ /, ''); // keep trailing spaces
  }
  for (const k of ['title', 'description', 'bodyClass']) if (!(k in meta)) throw new Error(`${file}: header needs "${k}"`);
  let body = text.slice(m[0].length);
  let data = '';
  const d = body.indexOf('<!-- @data -->\n');
  if (d > -1) { data = body.slice(d + 15).replace(/\n$/, ''); body = body.slice(0, d); }
  return { meta, main: body.replace(/\n$/, ''), data };
}

function render(layout, page, { meta, main, data }, v) {
  const scripts = (meta.scripts || '').split(/\s+/).filter(Boolean)
    .map((s) => `<script src="../assets/js/${s}.js?v=${v}" defer></script>\n`).join('') || '\n';
  const slots = {
    title: meta.title, description: meta.description, bodyClass: meta.bodyClass, page, v,
    data: data ? data.replaceAll('{{v}}', v) + '\n' : '\n',
    scripts,
  };
  let html = layout.replace(/\{\{(\w+)\}\}/g, (all, k) => (k === 'main' ? all : k in slots ? slots[k] : all));
  for (const c of ACTIVE_CLASSES) html = html.replaceAll(`href="${page}.html" class="${c}"`, `href="${page}.html" class="${c} active"`);
  const left = html.match(/\{\{(?!main\}\})\w+\}\}/);
  if (left) throw new Error(`${page}: unknown placeholder ${left[0]}`);
  return html.replace('{{main}}', () => main);
}

function serviceWorker(files, cacheVersion) {
  const list = ['./', ...files.map((f) => `./${f}`), ...config.languages.map((l) => `./${l}/`)];
  return readFileSync(join(SRC, 'sw.template.js'), 'utf8')
    .replace('{{cache}}', `burhan-${cacheVersion}`)
    .replace('{{files}}', JSON.stringify(list));
}

// ---- build ----
if (existsSync(OUT)) rmSync(OUT, { recursive: true });
mkdirSync(OUT, { recursive: true });
const v = assetVersion();

cpSync(join(SRC, 'static'), OUT, { recursive: true });
for (const f of walk(OUT).filter((f) => /\.(html|webmanifest)$/.test(f))) {
  writeFileSync(f, readFileSync(f, 'utf8').replaceAll('{{v}}', v));
}
// The root 404 shows the language picker, like the root index.
writeFileSync(join(OUT, '404.html'), readFileSync(join(OUT, 'index.html')));

let count = 0;
for (const lang of config.languages) {
  const layout = readFileSync(join(SRC, 'layouts', `${lang}.html`), 'utf8');
  mkdirSync(join(OUT, lang), { recursive: true });
  for (const file of readdirSync(join(SRC, 'pages', lang)).filter((f) => f.endsWith('.html')).sort()) {
    const page = file.slice(0, -5);
    const src = join(SRC, 'pages', lang, file);
    writeFileSync(join(OUT, lang, file), render(layout, page, parsePage(readFileSync(src, 'utf8'), src), v));
    count++;
  }
  if (config.notFoundPage) {
    // 404 pages reuse a normal page (default: "about") so a broken link still lands somewhere useful.
    writeFileSync(join(OUT, lang, '404.html'), readFileSync(join(OUT, lang, `${config.notFoundPage}.html`)));
  }
}

// Offline cache: every built file, versioned by the content of all of them.
const files = walk(OUT).map((f) => relative(OUT, f).split('\\').join('/')).filter((f) => f !== 'sw.js').sort();
const all = createHash('sha256');
for (const f of files) all.update(f).update(readFileSync(join(OUT, f)));
writeFileSync(join(OUT, 'sw.js'), serviceWorker(files, all.digest('hex').slice(0, 10)));

console.log(`Built ${count} pages in ${config.languages.length} languages → ${relative(ROOT, OUT)}/ (assets v=${v})`);
