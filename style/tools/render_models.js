// Renders a model sheet (model.html) for every character in every cast (roster.js) to ../sheets/model/<cast>_<name>.png
// Usage: serve this folder on :8765, then: node render_models.js [cast ...]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/guide.html');
  const want = process.argv.slice(2);
  const all = await p.evaluate(async (want) => { const r = await import('/roster.js'); const out = []; for (const k of (want.length ? want : r.CASTS)) for (const c of await r.characters(k)) out.push([k, c.base]); return out; }, want);
  for (const [k, n] of all) {
    errs.length = 0;
    await p.goto(`http://127.0.0.1:8765/model.html?cast=${k}&name=${encodeURIComponent(n)}`);
    await p.waitForFunction(() => window.__done === true, null, { timeout: 60000 });
    const f = `../sheets/model/${k}_${n.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}.png`;
    await p.screenshot({ path: f, fullPage: true }); console.log(f, errs.join(' ') || 'ok');
  }
  await b.close();
})();
