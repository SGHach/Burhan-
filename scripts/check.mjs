#!/usr/bin/env node
// Checks a built site: every local link and asset exists, and every language has the same pages.
// Usage: node scripts/check.mjs [site]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = join(ROOT, process.argv[2] || 'site');
const config = JSON.parse(readFileSync(join(ROOT, 'src/config.json'), 'utf8'));
const walk = (dir) => readdirSync(dir).flatMap((f) => {
  const p = join(dir, f);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const errors = [];
let links = 0;
for (const file of walk(SITE).filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(url) || url.includes('{')) continue;
    const path = url.split(/[?#]/)[0];
    if (!path) continue;
    links++;
    const target = normalize(join(dirname(file), path));
    if (!existsSync(target)) errors.push(`${relative(SITE, file)}: broken link ${url}`);
  }
}

const pagesOf = (l) => readdirSync(join(SITE, l)).filter((f) => f.endsWith('.html')).sort().join(',');
const ref = pagesOf(config.languages[0]);
for (const l of config.languages.slice(1)) {
  if (pagesOf(l) !== ref) errors.push(`${l}/ does not have the same pages as ${config.languages[0]}/`);
}

const sw = readFileSync(join(SITE, 'sw.js'), 'utf8');
const files = JSON.parse(sw.match(/const FILES = (\[.*?\]);/s)[1]);
for (const f of files) if (!existsSync(join(SITE, f))) errors.push(`sw.js caches a missing file: ${f}`);

const manifest = JSON.parse(readFileSync(join(SITE, 'manifest.webmanifest'), 'utf8'));
for (const i of [...manifest.icons, ...manifest.shortcuts.flatMap((s) => s.icons || [])]) {
  if (!existsSync(join(SITE, i.src))) errors.push(`manifest icon missing: ${i.src}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`OK: ${links} local links, ${config.languages.length} languages with matching pages, ${files.length} offline files.`);
