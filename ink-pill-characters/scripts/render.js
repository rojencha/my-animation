#!/usr/bin/env node
// Render any tools/ page to a PNG. It serves tools/ on a free local port itself (no other server needed).
//   node scripts/render.js 'cast.html?cast=japan' sheets/japan_cast.png
//   node scripts/render.js guide.html sheets/STYLE_GUIDE.png
//   node scripts/render.js 'shots.html?s=A' sheets/shot_A.png --frame   (9:16, WebGL via swiftshader; needs `three`)
// Needs: npm i playwright (and `npx playwright install chromium` once). shots.html also needs: npm i three
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [page, out = 'out.png'] = process.argv.slice(2).filter((a) => !a.startsWith('--')), frame = process.argv.includes('--frame');
const ROOT = path.resolve(__dirname, '..'), TOOLS = path.join(ROOT, 'tools');
const findThree = (d) => { for (; ; d = path.dirname(d)) { const t = path.join(d, 'node_modules', 'three'); if (fs.existsSync(path.join(t, 'build'))) return t; if (d === path.dirname(d)) return null; } };
const THREE = process.env.THREE_DIR || findThree(process.cwd()) || findThree(ROOT);
if (page.startsWith('shots') && !THREE) { console.error('shots.html needs three.js: run `npm i three` here, or set THREE_DIR'); process.exit(1); }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const file = u.startsWith('/three/') && THREE ? path.join(THREE, u.slice(7)) : u.startsWith('/sheets/') ? path.join(ROOT, u) : path.join(TOOLS, u);
  if (!file.startsWith(ROOT) && !(THREE && file.startsWith(THREE))) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (e, d) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(d); });
}).listen(0, '127.0.0.1', async () => {
  const port = server.address().port, errs = [];
  const b = await chromium.launch(frame ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } : {});
  const p = await b.newPage(frame ? { viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 } : { viewport: { width: 1600, height: 1000 } });
  p.on('pageerror', (e) => errs.push('PAGE ' + e.message)); p.on('console', (m) => m.type() === 'error' && errs.push('CONSOLE ' + m.text()));
  await p.goto(`http://127.0.0.1:${port}/${page}`);
  try { await p.waitForFunction(() => window.__done === true, null, { timeout: 240000 }); } catch (e) { console.error(errs.join('\n') || e.message); await b.close(); server.close(); process.exit(1); } await p.waitForTimeout(200);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  if (frame) await p.screenshot({ path: out }); else await p.locator('canvas').first().screenshot({ path: out });
  console.log(errs.length ? errs.slice(0, 6).join('\n') : `ok → ${out}`); await b.close(); server.close();
});
