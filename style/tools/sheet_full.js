// Full-page screenshot of a tools page: node sheet_full.js '<page?query>' <out.png>  (VW = viewport width, default 1600)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +(process.env.VW || 1600), height: 1000 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:8765/${process.argv[2]}`); await p.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
  await p.screenshot({ path: process.argv[3], fullPage: true }); console.log(errs.join('\n') || 'ok'); await b.close(); })();
