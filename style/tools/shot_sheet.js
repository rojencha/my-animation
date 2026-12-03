const { chromium } = require('playwright');
const [page, out] = [process.argv[2], process.argv[3]];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = []; p.on('pageerror', (e) => errs.push('PAGE ' + e.message));
  await p.goto(`http://127.0.0.1:8765/${page}`);
  await p.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
  await p.screenshot({ path: `${__dirname}/${out}` });
  console.log(errs.length ? errs.join('\n') : 'ok'); await b.close();
})();
