// Dev helper: screenshots the running dev site at desktop and phone sizes.
// Usage (PowerShell): node scripts/screenshot.cjs <outDir> <name> [selector] [url]
//   selector: CSS selector to capture (default: whole first screen)
// The boot screen is skipped via sessionStorage so shots show the page itself.

const BROWSER = process.env.CHROME_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const [outDir = '.', name = 'shot', sel = '', url = 'http://localhost:5184/', boot = ''] = process.argv.slice(2);
const selector = sel === '-' ? '' : sel; // '-' = whole first screen (PowerShell drops empty args)

(async () => {
  const { default: puppeteer } = await import('puppeteer-core');
  const browser = await puppeteer.launch({ executablePath: BROWSER, headless: true });
  for (const [tag, w, h, mobile] of [['desktop', 1440, 900, false], ['phone', 390, 844, true]]) {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, isMobile: mobile, hasTouch: mobile });
    if (!boot) await page.evaluateOnNewDocument(() => sessionStorage.setItem('qx-booted', '1'));
    if (process.env.AMP) await page.evaluateOnNewDocument(() => localStorage.setItem('qx-amp-open', '1'));
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-in')));
    await new Promise((r) => setTimeout(r, 900));
    const file = `${outDir}/${name}-${tag}.png`;
    if (selector) {
      // hide fixed overlays so section shots show only the section
      const hide = ['.nav-wrap', '.amp', '.amp-mini'].filter((s) => s !== selector).join(', ');
      await page.addStyleTag({ content: `${hide} { visibility: hidden !important; }` });
      const el = await page.$(selector);
      if (!el) {
        console.log(`skip ${tag}: no element ${selector}`);
        await page.close();
        continue;
      }
      await el.scrollIntoView();
      await new Promise((r) => setTimeout(r, 400));
      await el.screenshot({ path: file });
    } else {
      await page.screenshot({ path: file });
    }
    console.log('saved', file);
    await page.close();
  }
  await browser.close();
})();
