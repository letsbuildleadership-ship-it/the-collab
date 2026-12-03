// Packs the Website Starter Kit (content/creator-build/kits/website-starter/) into
// content/creator-build/kits/website-starter-kit.zip, which owners of The Website
// Build Lab download from netlify/functions/creator-build.js (?kit=website-starter).
// Run after any change to the kit: node scripts/build-website-starter-kit.mjs
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const kits = path.resolve('content/creator-build/kits');
const out = path.join(kits, 'website-starter-kit.zip');
fs.rmSync(out, { force: true });
execFileSync('zip', ['-r', '-X', '-q', out, 'website-starter', '-x', '*.DS_Store', 'website-starter/public/site.json'], { cwd: kits });
console.log(`${path.relative(process.cwd(), out)}: ${Math.round(fs.statSync(out).size / 1024)} KB`);
