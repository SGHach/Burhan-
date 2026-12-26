#!/usr/bin/env node
// Renders every app icon size from src/static/assets/img/icon.svg with headless Chrome,
// plus favicon.ico (needs ImageMagick's `convert`). Existing files are kept unless --force.
// Usage: node scripts/make-icons.mjs [--force]
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const IMG = join(ROOT, 'src/static/assets/img');
const force = process.argv.includes('--force');
const chrome = process.env.CHROME || ['google-chrome', 'chromium', 'chromium-browser'].find((c) => {
  try { execFileSync('which', [c], { stdio: 'ignore' }); return true; } catch { return false; }
});
if (!chrome) throw new Error('Chrome or Chromium is needed (or set CHROME=/path/to/chrome).');

const icon = readFileSync(join(IMG, 'icon.svg'), 'utf8');
// Full-bleed variants: square corners, symbol shrunk into the safe zone (maskable) or kept full size (store).
const fullBleed = (scale) => icon.replace('rx="112"', 'rx="0"').replace('scale(1)', `scale(${scale})`);
const maskableSvg = join(IMG, 'icon-maskable.svg');
if (force || !existsSync(maskableSvg)) writeFileSync(maskableSvg, fullBleed(0.74));

// Sources for native Android/iOS icons and splash screens (used by `npm run mobile:assets`).
const RES = join(ROOT, 'resources');
const symbolOnly = (scale) => fullBleed(scale).replace(/<rect width="512" height="512"[^>]*\/>/, '')
  .replace(/<circle cx="\d+" cy="\d+" r="[\d.]+" fill="#fff" opacity="[\d.]+"\/>/g, '');
const backgroundOnly = fullBleed(1).replace(/<g transform=[\s\S]*<\/g>\s*<\/svg>/, '</svg>');
const splash = fullBleed(0.32);

const jobs = [
  [join(RES, 'icon-only.png'), fullBleed(0.9), 1024, false],
  [join(RES, 'icon-foreground.png'), symbolOnly(0.62), 1024, true],
  [join(RES, 'icon-background.png'), backgroundOnly, 1024, false],
  [join(RES, 'splash.png'), splash, 2732, false],
  ...[16, 32, 48, 64, 96, 128, 144, 152, 167, 180, 192, 256, 384, 512, 1024].map((s) => [`icon-${s}.png`, icon, s, true]),
  ['icon-maskable-192.png', fullBleed(0.74), 192, false],
  ['icon-maskable-512.png', fullBleed(0.74), 512, false],
  ['icon-1024-store.png', fullBleed(0.9), 1024, false], // app stores want an opaque square
];

mkdirSync(RES, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'burhan-icons-'));
try {
  for (const [name, svg, size, transparent] of jobs) {
    const out = name.startsWith('/') ? name : join(IMG, name);
    if (!force && existsSync(out)) continue;
    const page = join(tmp, 'icon.html');
    writeFileSync(page, `<!doctype html><style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', `--window-size=${size},${size}`,
      ...(transparent ? ['--default-background-color=00000000'] : []), `--screenshot=${out}`, `file://${page}`], { stdio: 'ignore' });
    console.log('wrote', out.slice(ROOT.length + 1));
  }
  const ico = join(IMG, 'favicon.ico');
  if (force || !existsSync(ico)) {
    execFileSync('convert', [16, 32, 48].map((s) => join(IMG, `icon-${s}.png`)).concat(ico));
    console.log('wrote favicon.ico');
  }
} finally {
  rmSync(tmp, { recursive: true });
}
