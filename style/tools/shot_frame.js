const { chromium } = require('playwright');
const [page, out] = [process.argv[2], process.argv[3]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto(`http://127.0.0.1:8765/${page}`);
  await p.waitForFunction(() => window.__done === true, null, { timeout: 240000 });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${__dirname}/${out}` });
  console.log(errs.length ? errs.slice(0, 6).join('\n') : 'ok'); await b.close();
})();
