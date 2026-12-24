// clock value, subtitle width and duration checks; writes audio/cues.json.  node tools/check.mjs  (LIB set)
import fs from 'fs';import path from 'path';const LIB=process.env.LIB;const {openDemo,closeServer}=await import(LIB+'/core/render/page.mjs');
const dir=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..');const {browser,page}=await openDemo(dir);
const o=await page.evaluate(async()=>{const cap=[],p=CanvasRenderingContext2D.prototype,F=p.fillText;p.fillText=function(s,...a){cap.push(s);return F.call(this,s,...a)};const bad=[];
 for(let k=0;k<DUR*30;k+=7){const t=k/30;cap.length=0;await render(t);const i=cap.findIndex(s=>s==='T+'||s==='T\u2212');const j=cap.slice(i+1).findIndex(s=>/^\.\d$/.test(s))+i+1;
  const v=cap.slice(i+1,j).join('')+cap[j],x=Math.abs(t-T0),w='0:'+String(Math.floor(x+1e-6)).padStart(2,'0')+'.'+(Math.floor(x*10+1e-5)%10);if(v!==w||(cap[i]==='T+')!==(t>=T0))bad.push([t,v,w])}
 p.fillText=F;return {bad,fit:SUBFIT(),cues:CUES}});await browser.close();closeServer();
const f=o.fit.filter(x=>!x.ok),s=o.cues.filter(c=>c.t1-c.t0<1.79);console.log('clock errors',o.bad.length,o.bad.slice(0,5),'| too wide',f,'| too short',s.length);
fs.writeFileSync(dir+'/audio/cues.json',JSON.stringify(o.cues.map(c=>({t0:c.t0,t1:c.t1,text:(c.ch?'[FLIGHT LOOP] ':'['+c.who+'] ')+c.s}))));process.exit(o.bad.length||f.length||s.length?1:0);
