// Renders the walnut desk into a seamless tile (public/textures/walnut.webp) and a beige
// plastic grain tile (public/textures/grain.webp) with headless Edge/Chrome.
// Run from PowerShell: node scripts/build-walnut.cjs   (dev only; outputs are committed)
//
// The wood recipe (turbulence frequencies, colour matrices, layer opacities) is copied from
// qwertxy-logo/cards/front-1/build.cjs (walnutDefs / walnutLayers), read-only. Changes for the
// web: every feTurbulence gets stitchTiles="stitch" so the tile repeats without seams, and the
// diagonal base gradient becomes a flat mid-walnut (the spotlight + vignette are CSS instead).

const path = require('path');
const fs = require('fs');

const BROWSER = process.env.CHROME_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const W = 1200;
const H = 900;

const walnut = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <filter id="wFigure" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.022" numOctaves="3" seed="21" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.62  0 0 0 0 0.33  0 0 0 0 0.12  2.4 0 0 0 -1.05"/>
  </filter>
  <filter id="wRings" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.0011 0.0105" numOctaves="4" seed="8" stitchTiles="stitch" result="n"/>
    <feComponentTransfer in="n" result="b"><feFuncR type="table" tableValues="0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0 1 0"/></feComponentTransfer>
    <feColorMatrix in="b" type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.04  0 0 0 0 0.015  1.6 0 0 0 -0.75"/>
  </filter>
  <filter id="wFibre" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.006 0.55" numOctaves="2" seed="5" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.10  0 0 0 0 0.05  0 0 0 0 0.02  2.2 0 0 0 -1.0"/>
  </filter>
  <filter id="wSheen" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="fractalNoise" baseFrequency="0.004 0.12" numOctaves="2" seed="13" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 0.78  0 0 0 0 0.52  2.0 0 0 0 -1.05"/>
  </filter>
  <filter id="wNoise" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0 0.03  0 0 0 0.9 -0.38"/>
  </filter>
</defs>
<rect width="${W}" height="${H}" fill="#4a2a17"/>
<rect width="${W}" height="${H}" filter="url(#wFigure)" opacity=".4"/>
<rect width="${W}" height="${H}" filter="url(#wRings)" opacity=".55"/>
<rect width="${W}" height="${H}" filter="url(#wFibre)" opacity=".45"/>
<rect width="${W}" height="${H}" filter="url(#wSheen)" opacity=".06"/>
<rect width="${W}" height="${H}" filter="url(#wNoise)" opacity=".35"/>
</svg>`;

// Beige plastic grain: brown speckle on transparent (the card desk's "grain" filter).
const G = 160;
const grain = `<svg xmlns="http://www.w3.org/2000/svg" width="${G}" height="${G}" viewBox="0 0 ${G} ${G}">
<filter id="g" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" stitchTiles="stitch" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.47  0 0 0 0 0.30  0 0 0 0 0.16  0 0 0 0.9 -0.38"/>
</filter>
<rect width="${G}" height="${G}" filter="url(#g)"/>
</svg>`;

(async () => {
  const { default: puppeteer } = await import('puppeteer-core');
  const out = path.join(__dirname, '..', 'public', 'textures');
  fs.mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true });
  const page = await browser.newPage();

  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0">${walnut}</body></html>`);
  await page.screenshot({ path: path.join(out, 'walnut.webp'), type: 'webp', quality: 80, clip: { x: 0, y: 0, width: W, height: H } });

  await page.setViewport({ width: G, height: G, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;background:transparent">${grain}</body></html>`);
  await page.screenshot({ path: path.join(out, 'grain.webp'), type: 'webp', quality: 60, omitBackground: true, clip: { x: 0, y: 0, width: G, height: G } });

  await browser.close();
  for (const f of fs.readdirSync(out)) console.log(f, fs.statSync(path.join(out, f)).size, 'bytes');
})();
