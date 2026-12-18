// Builds public/fonts/qwertxy-pixel.woff2 from scripts/pixel-glyphs.cjs.
// Run: node scripts/build-pixel-font.cjs   (dev only; the generated font is committed)
//
// 1 pixel = 100 font units, 1000 units per em, so the font is pixel-crisp at
// font sizes that are multiples of 10px (10, 20, 30…) and close to crisp at 15/25.

const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const { FONT, ALIAS, glyphFor } = require('./pixel-glyphs.cjs');

const U = 100; // units per pixel
const GAP = 1; // columns between letters
const ASC = 800;
const DESC = -200;

function pathFor(rows) {
  const p = new opentype.Path();
  rows.forEach((row, r) => {
    // row 0 is the top of the cap height (y = 700 units); rows 7-8 dip below the baseline
    const yTop = (7 - r) * U;
    let c = 0;
    while (c < row.length) {
      if (row[c] !== '1') { c++; continue; }
      let c1 = c;
      while (c1 + 1 < row.length && row[c1 + 1] === '1') c1++;
      const x0 = c * U, x1 = (c1 + 1) * U;
      // clockwise outer contour (y up)
      p.moveTo(x0, yTop);
      p.lineTo(x1, yTop);
      p.lineTo(x1, yTop - U);
      p.lineTo(x0, yTop - U);
      p.close();
      c = c1 + 1;
    }
  });
  return p;
}

const chars = new Set(Object.keys(FONT).filter((k) => !/7$/.test(k) || k.length === 1));
const glyphs = [new opentype.Glyph({ name: '.notdef', unicode: 0, advanceWidth: 600, path: new opentype.Path() })];

function add(ch, rows) {
  const w = rows[0].length;
  glyphs.push(new opentype.Glyph({
    name: 'u' + ch.codePointAt(0).toString(16),
    unicode: ch.codePointAt(0),
    advanceWidth: (w + GAP) * U,
    path: pathFor(rows),
  }));
}

for (const ch of chars) {
  if (ch.length !== 1) continue;
  const rows = ch === ' ' ? FONT[' '] : glyphFor(ch);
  if (rows) add(ch, rows);
}
for (const [alias, target] of Object.entries(ALIAS)) add(alias, glyphFor(target));

const font = new opentype.Font({
  familyName: 'QWERTXY Pixel',
  styleName: 'Bold',
  unitsPerEm: 1000,
  ascender: ASC,
  descender: DESC,
  glyphs,
});

const out = path.join(__dirname, '..', 'public', 'fonts');
fs.mkdirSync(out, { recursive: true });
const ttf = Buffer.from(font.toArrayBuffer());
fs.writeFileSync(path.join(out, 'qwertxy-pixel.ttf'), ttf);
console.log('glyphs:', glyphs.length - 1, 'ttf bytes:', ttf.length);

// Compress to WOFF2 (what the site loads); the TTF stays out of git.
require('wawoff2').compress(ttf).then((w) => {
  fs.writeFileSync(path.join(out, 'qwertxy-pixel.woff2'), Buffer.from(w));
  fs.unlinkSync(path.join(out, 'qwertxy-pixel.ttf'));
  console.log('woff2 bytes:', w.length);
});
