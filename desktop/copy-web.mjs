// Copies the built website (../site) into desktop/web for packaging.
import { cpSync, existsSync, rmSync } from 'node:fs';
const src = new URL('../site', import.meta.url);
const dst = new URL('./web', import.meta.url);
if (!existsSync(src)) throw new Error('Run "npm run build" in the repository root first.');
rmSync(dst, { recursive: true, force: true });
cpSync(src, dst, { recursive: true });
console.log('Copied site/ into desktop/web/');
