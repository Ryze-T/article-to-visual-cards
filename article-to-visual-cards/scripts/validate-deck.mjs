#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const positional = args.filter((a) => !a.startsWith('--'));
const deckDir = positional[0];
if (!deckDir) {
  console.error('Usage: node validate-deck.mjs <deck-dir> [options]');
  console.error('Options: --width N --height N --any-size --no-pageno --no-kicker --no-figures --allow-missing-png --config FILE');
  process.exit(2);
}

const defaults = {
  width: 1080,
  height: 1440,
  checkSize: true,
  requirePageNumber: true,
  requireKicker: true,
  requireFigures: true,
  requirePng: true,
  pageNumberClass: 'pageno',
  kickerClass: 'kicker',
  figurePattern: '(?:图|Figure|Fig\\.?)\\s*(\\d+\\.\\d+)',
};

function readConfig(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { console.error('Cannot read config: ' + file + ': ' + e.message); process.exit(2); }
}

let opts = { ...defaults };
const localConfig = path.join(deckDir, 'deck.json');
if (fs.existsSync(localConfig)) opts = { ...opts, ...readConfig(localConfig) };

for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--width') opts.width = Number(args[++i]);
  else if (a === '--height') opts.height = Number(args[++i]);
  else if (a === '--any-size') opts.checkSize = false;
  else if (a === '--no-pageno') opts.requirePageNumber = false;
  else if (a === '--no-kicker') opts.requireKicker = false;
  else if (a === '--no-figures') opts.requireFigures = false;
  else if (a === '--allow-missing-png') opts.requirePng = false;
  else if (a === '--config') opts = { ...opts, ...readConfig(args[++i]) };
}
if (!Number.isFinite(opts.width) || !Number.isFinite(opts.height) || opts.width <= 0 || opts.height <= 0) {
  console.error('width/height must be positive');
  process.exit(2);
}

const pagesDir = path.join(deckDir, 'pages');
const pngDir = path.join(deckDir, 'png');
const errors = [];
const warnings = [];
const files = fs.existsSync(pagesDir) ? fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort() : [];
const pngs = fs.existsSync(pngDir) ? fs.readdirSync(pngDir).filter((f) => f.endsWith('.png')).sort() : [];
const total = files.length;
if (!total) errors.push('No HTML pages found in pages/');
if (opts.requirePng && pngs.length !== total) errors.push(`PNG count ${pngs.length} != HTML page count ${total}`);

const figIds = new Map();
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const classRe = (cls) => new RegExp('class="[^"]*\\b' + esc(cls) + '\\b[^"]*"[^>]*>\\s*([^<]+?)\\s*</');
const pageNumberRe = classRe(opts.pageNumberClass);
const kickerRe = classRe(opts.kickerClass);
const figureRe = new RegExp(opts.figurePattern, 'gi');

for (let i = 0; i < files.length; i++) {
  const file = files[i];
  const html = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  const pageNo = i + 1;

  if (opts.requirePageNumber) {
    const expectedPage = String(pageNo).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
    const pageMatch = html.match(pageNumberRe);
    if (!pageMatch) errors.push(`${file}: missing .${opts.pageNumberClass}`);
    else if (pageMatch[1].trim() !== expectedPage) errors.push(`${file}: pageno "${pageMatch[1].trim()}" != "${expectedPage}"`);
  }

  if (opts.requireKicker) {
    const kicker = html.match(kickerRe);
    if (i === 0) {
      if (kicker && /^\\d/.test(kicker[1].trim())) warnings.push(`${file}: cover has numeric kicker`);
    } else {
      const expectedSection = String(i).padStart(2, '0');
      if (!kicker) errors.push(`${file}: missing .${opts.kickerClass}`);
      else if (!kicker[1].trim().startsWith(expectedSection + ' ·')) errors.push(`${file}: kicker "${kicker[1].trim()}" should start with "${expectedSection} ·"`);
    }
  }

  if (opts.requireFigures) {
    const figMatches = [...html.matchAll(figureRe)].map((m) => m[1]).filter(Boolean);
    const uniqueFigs = [...new Set(figMatches)];
    if (i > 0 && !uniqueFigs.length) errors.push(`${file}: missing figure caption matching /^${opts.figurePattern}$/`);
    for (const fig of uniqueFigs) {
      if (figIds.has(fig)) errors.push(`${file}: duplicate figure number ${fig} (also ${figIds.get(fig)})`);
      else figIds.set(fig, file);
    }
  }

  if (opts.requirePng) {
    const pngPath = path.join(pngDir, file.replace(/\.html$/, '.png'));
    if (!fs.existsSync(pngPath)) errors.push(`${file}: missing PNG ${path.basename(pngPath)}`);
    else if (opts.checkSize) {
      const buf = fs.readFileSync(pngPath);
      const sig = buf.subarray(0, 8).toString('hex');
      if (sig !== '89504e470d0a1a0a') errors.push(`${pngPath}: not a PNG`);
      else {
        const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
        if (w !== opts.width || h !== opts.height) errors.push(`${pngPath}: ${w}x${h}, expected ${opts.width}x${opts.height}`);
      }
    }
  }
}

if (opts.requirePng) {
  const extraPngs = pngs.filter((p) => !files.some((f) => f.replace(/\.html$/, '.png') === p));
  for (const p of extraPngs) warnings.push(`extra PNG without HTML page: ${p}`);
}

console.log(`Deck: ${deckDir}`);
console.log(`Pages: ${total}; PNG: ${pngs.length}; Figures: ${figIds.size}`);
console.log(`Config: ${opts.width}x${opts.height}, pageno=${opts.requirePageNumber}, kicker=${opts.requireKicker}, figures=${opts.requireFigures}, png=${opts.requirePng}, size=${opts.checkSize}`);
for (const w of warnings) console.log('WARN:', w);
if (errors.length) {
  for (const e of errors) console.error('ERROR:', e);
  process.exit(1);
}
console.log('OK: checks passed for the selected template rules.');
