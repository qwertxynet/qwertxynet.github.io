// Writes the pixel-art cursors (public/cursors/arrow.svg, hand.svg).
// Run: node scripts/build-cursors.cjs   (dev only; outputs are committed)
// 1 = warm charcoal outline, 2 = beige fill. Each grid pixel becomes 2 CSS px.

const fs = require('fs');
const path = require('path');

const ARROW = [
  '1...........',
  '11..........',
  '121.........',
  '1221........',
  '12221.......',
  '122221......',
  '1222221.....',
  '12222221....',
  '122222221...',
  '1222222221..',
  '12222211111.',
  '1221221.....',
  '121.1221....',
  '11..1221....',
  '1....1221...',
  '.....1221...',
  '......1221..',
  '......1221..',
  '.......11...',
];

const HAND = [
  '....11..........',
  '...1221.........',
  '...1221.........',
  '...1221.........',
  '...1221111......',
  '...12212211111..',
  '...122122122121.',
  '11.122122122121.',
  '12112222222221 1'.replace(' ', '2'),
  '1221222222222221',
  '.122222222222221',
  '.122222222222221',
  '..12222222222221',
  '..1222222222221.',
  '...122222222221.',
  '...122222222221.',
  '....1111111111..',
];

const COLORS = { 1: '#3a2f27', 2: '#efe6d2' };

function svg(grid, scale = 2) {
  const h = grid.length, w = Math.max(...grid.map((r) => r.length));
  let rects = '';
  grid.forEach((row, y) => [...row].forEach((c, x) => {
    if (COLORS[c]) rects += `<rect x="${x * scale}" y="${y * scale}" width="${scale}" height="${scale}" fill="${COLORS[c]}"/>`;
  }));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" shape-rendering="crispEdges">${rects}</svg>`;
}

const out = path.join(__dirname, '..', 'public', 'cursors');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'arrow.svg'), svg(ARROW));
fs.writeFileSync(path.join(out, 'hand.svg'), svg(HAND));
console.log('cursors written');
