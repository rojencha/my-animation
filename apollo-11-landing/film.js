// T-58: one uncut stretch of Apollo 11. Film time t, mission time M = t - T0, T0 = "Contact light".
const T0 = 58, DUR = 100, cv = document.getElementById('c'), g = cv.getContext('2d');
const BG='#06080A',PANEL='#0B0E11',INK='#F2F5F7',DIM='#7C878D',OR='#FF5B1F',RED='#FF3B30',LINE='rgba(222,232,238,.16)';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,k)=>a+(b-a)*k;
const eio=t=>{t=clamp(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}, eo=t=>1-Math.pow(1-clamp(t),3);

// ---- layouts: id -> [x,y,w,h]; each starts on a call
const FULL=[0,0,1920,1080], CP=[24,846,560,210], TP=[600,846,1296,210];
const LAY=[
 {t:0,    c:{win:FULL,clock:CP,tx:TP},plate:1},
 {t:3.66, c:{win:[24,24,1192,814],clock:[1224,24,672,300],alt:[1224,332,672,506],tx:[24,846,1872,210]}},
 {t:14.54,c:{win:[24,24,1088,814],clock:[1120,24,776,240],room:[1120,272,776,566],alt:[24,846,560,210],tx:[592,846,1304,210]}},
 {t:17.28,c:{win:[24,24,1088,814],clock:[1120,24,776,240],room:[1120,272,776,346],fuel:[1120,626,776,212],alt:[24,846,560,210],tx:[592,846,1304,210]}},
 {t:26.0, c:{win:[24,24,1088,814],clock:[1120,24,776,240],kranz:[1120,272,384,346],room:[1512,272,384,346],fuel:[1120,626,776,212],alt:[24,846,560,210],tx:[592,846,1304,210]}},
 {t:42.56,c:{neil:[24,24,426,339],buzz:[24,371,426,339],alt:[24,718,426,338],win:[458,24,1004,686],kranz:[1470,24,426,339],room:[1470,371,426,339],fuel:[1470,718,426,338],clock:[458,718,1004,150],tx:[458,876,1004,180]}},
 {t:58,   c:{win:FULL,clock:CP,tx:TP},plate:1,d:.42,merge:1},
 {t:65.3, c:{after:[24,24,1088,814],clock:[1120,24,776,240],fuel:[1120,272,776,279],alt:[1120,559,776,279],tx:[24,846,1872,210]}},
 {t:80.78,c:{lm1:FULL,clock:CP,tx:TP},plate:1,cut:1},
 {t:87.16,c:{after:FULL,clock:CP,tx:TP},plate:1,cut:1},
 {t:91.7, c:{lm2:FULL,clock:CP,tx:TP},plate:1,cut:1},
];
const ORDER=['lm1','lm2','after','win','room','kranz','neil','buzz','alt','fuel','clock','tx'];

// ---- radio. ch 0: crew and Houston; ch 1: flight director's loop. Word times come from the tape.
const Q=(ch,who,t0,t1,s,end)=>({ch,who,t0,t1,s,end});
const CUES=[
 Q(0,'EAGLE',3.66,8.9,'100 feet, three and a half down, nine forward. Five percent.',7.6),
 Q(0,'EAGLE',9.32,11.9,'Quantity light.',9.8),
 Q(0,'EAGLE',12.94,19.6,"Okay, 75 feet. And it's looking good. Down a half, six forward.",17.4),
 Q(0,'HOUSTON',20.24,22.06,'60 seconds.',20.9),
 Q(0,'EAGLE',22.1,24.9,"Light's on.",22.6),
 Q(0,'EAGLE',25.8,29.8,'60 feet, down two and a half.',26.95),
 Q(0,'EAGLE',30.1,34.9,"Two forward. Two forward. That's good.",32.2),
 Q(0,'EAGLE',35.4,39.0,'40 feet, down two and a half. Picking up some dust.',37.8),
 Q(0,'EAGLE',39.36,43.0,'30 feet, two and a half down. [unclear] shadow.',41.9),
 Q(0,'EAGLE',43.36,47.55,'Four forward. Four forward. Drifting to the right a little.',46.4),
 Q(0,'EAGLE',47.7,49.5,'20 feet, down a half.',48.45),
 Q(0,'HOUSTON + EAGLE',49.55,54.6,"30 seconds.  /  Drifting forward just a little bit; that's good.",52.2),
 Q(0,'EAGLE',58,61.4,'Contact light.',58.6),
 Q(0,'EAGLE',61.52,65.1,'Okay. Engine stop. ACA out of detent.',63.95),
 Q(0,'EAGLE',65.3,68.6,'Mode control, both auto. Descent engine command override, off.',67.7),
 Q(0,'EAGLE',68.74,72.9,'Engine arm, off. 413 is in.',71.5),
 Q(0,'HOUSTON',75.08,77.38,'We copy you down, Eagle.',76.3),
 Q(0,'EAGLE',77.44,83.7,'Houston, Tranquility Base here. The Eagle has landed.',83.2),
 Q(0,'HOUSTON',83.82,87.0,'Roger, Tranquility. We copy you on the ground.',86.7),
 Q(0,'HOUSTON',87.16,89.04,'You got a bunch of guys about to turn blue.',88.85),
 Q(0,'HOUSTON',89.08,92.6,"We're breathing again. Thanks a lot.",90.5),
 Q(0,'EAGLE',94.32,96.14,'Thank you.',94.8),
 Q(0,'HOUSTON',96.2,100,"You're looking good here.",97.1),
 Q(1,'FLIGHT LOOP',14.54,17.2,'Stand by for 60.  Roger.',16.1),
 Q(1,'FLIGHT LOOP',17.28,21.4,'60. 60 seconds.',18.4),
 Q(1,'FLIGHT LOOP',42.56,45.6,'Stand by for 30.',43.4),
 Q(1,'FLIGHT LOOP',46.92,50.4,'30. 30 seconds.',48.1),
 Q(1,'FLIGHT LOOP',73.52,76.85,"We've had shutdown.",74.3),
 Q(1,'FLIGHT LOOP',76.94,81.6,'Okay, everybody, T1. Stand by for T1.',79.6),
];
// "Tranquility Base here" is spoken at 80.78, after a pause
const TIMED={"Houston, Tranquility Base here. The Eagle has landed.":[77.5,80.8,81.5,81.75,82.46,82.55,82.8,83.0]};
window.CUES=CUES.slice().sort((a,b)=>a.t0-b.t0);
const ALT=[[3.66,100],[12.94,75],[25.8,60],[35.4,40],[39.36,30],[47.7,20],[58,0]];
const BINGO=77.3, STOP=61.62;       // Mission Control's own count: "60" at 17.3, "30" at 47.3
const FLAGS=[['win',38.2,42.4,'DUST'],['win',58.05,61.45,'CONTACT LIGHT'],['win',61.62,65.2,'ENGINE STOP']];

window.EV=[];
for(let s=0;s<DUR;s++)EV.push({t:s,type:'tick',s:s-T0});
LAY.slice(1).forEach(l=>EV.push({t:l.t,type:l.merge?'merge':l.cut?'cut':'layout'}));
FLAGS.forEach(f=>EV.push({t:f[1],type:'flag',label:f[3]})); ALT.forEach(a=>EV.push({t:a[0],type:'alt'}));

// ---- images
const cache=new Map(), pad=n=>String(n).padStart(4,'0');
const img=s=>{if(!cache.has(s)){if(cache.size>90)for(const k of cache.keys()){if(!/crew|lm|mocr/.test(k)){cache.delete(k);break}}
 cache.set(s,new Promise(r=>{const i=new Image;i.onload=()=>i.decode().then(()=>r(i),()=>r(i));i.onerror=()=>{throw Error('missing '+s)};i.src=s}))}return cache.get(s)};
const f30=t=>Math.floor(t*30+1e-4);
function src(id,t){ const f=f30(t);
 if(id==='win'){const n=(t+.2)*6,i=Math.floor(n),k=clamp((n-i-.55)/.45);return [[`frames/win/${pad(clamp(i,0,397))}.jpg`,1],...(k>0?[[`frames/win/${pad(clamp(i+1,0,397))}.jpg`,k]]:[])]}
 if(id==='room'){return f<1179?[[`frames/room/${pad(clamp(f,435,1179))}.jpg`,1]]:[['frames/mocr.jpg',1]]}
 if(id==='kranz')return f<1404?[[`frames/kranz/${pad(clamp(f,780,1403))}.jpg`,1]]:[[`frames/men/${pad(clamp(f,1404,1745))}.jpg`,1]];
 if(id==='after')return [[`frames/after/${pad(f<2334?clamp(f,1956,2333):f<2500?clamp(f,2334,2429):clamp(f,2613,2759))}.jpg`,1]];
 if(id==='neil'||id==='buzz')return [['frames/crew.jpg',1]];
 return [[`frames/${id}.jpg`,1]]}
// focus point (0-1) and optional source window [x,y,w] (fraction of width) for each picture
function view(id,t,R){
 if(id==='neil')return {fx:.245,fy:.44,z:3.4}; if(id==='buzz')return {fx:.715,fy:.455,z:3.4};
 if(id==='win')return {fx:.62,fy:.55,z:1}; if(id==='kranz')return {fx:.42,fy:.35,z:1};
 if(id==='lm1')return {fx:.5,fy:lerp(.30,.27,clamp((t-80.78)/6.4)),z:1.0}; if(id==='lm2')return {fx:.5,fy:.40,w:1480};
 return {fx:.5,fy:.45,z:1}}

// ---- text helpers; every text is logged for readcheck
let LOG=[];
const font=(f,w,s)=>g.font=`${w} ${s}px ${f}`;
function txt(s,x,y,{f='M',w=500,z=18,c=INK,a='left',id,pass,ls=0}={}){font(f,w,z);g.fillStyle=c;g.textAlign=a;g.textBaseline='alphabetic';g.letterSpacing=ls+'px';g.fillText(s,x,y);
 const m=g.measureText(s).width,x0=a==='right'?x-m:a==='center'?x-m/2:x;g.letterSpacing='0px';if(id)LOG.push({id,text:s,x0,y0:y-z,x1:x0+m,y1:y+z*.25,...(pass?{pass:true}:{})});return m}
function chip(R,code,name,badge,sync){const x=R[0]+10,y=R[1]+10;font('M',600,19);const a=g.measureText(code).width;font('M',500,17);const b=g.measureText(name).width;
 g.fillStyle='rgba(6,8,10,.84)';g.fillRect(x,y,a+b+50,30);g.fillStyle=sync?OR:DIM;g.fillRect(x+10,y+10,10,10);
 txt(code,x+28,y+21,{w:600,z:19});txt(name,x+38+a,y+21,{z:17,c:'#B9C2C7'});
 if(badge){font('M',500,16);const m=g.measureText(badge).width+18;const by=R[1]+R[3]-36;g.fillStyle='rgba(6,8,10,.84)';g.fillRect(x,by,m,26);txt(badge,x+9,by+18,{z:16,c:sync?OR:'#9AA5AB'})}}

let DRY=false;
async function picture(id,R,t,full){if(DRY)return;const v=view(id,t,R);g.save();g.beginPath();g.rect(...R);g.clip();g.fillStyle='#000';g.fillRect(...R);
 for(const [s,a] of src(id,t)){const im=await img(s);const k=(v.w?v.w/im.width:Math.max(R[2]/im.width,R[3]/im.height)*v.z),w=im.width*k,h=im.height*k;
  let x=R[0]+R[2]/2-w*v.fx,y=R[1]+R[3]/2-h*v.fy;if(v.w)x=R[0]+R[2]-w;else x=clamp(x,R[0]+R[2]-w,R[0]);y=clamp(y,R[1]+R[3]-h,R[1]);g.globalAlpha=a;g.imageSmoothingQuality='high';g.drawImage(im,x,y,w,h)}
 g.globalAlpha=1;if(v.w){const l=g.createLinearGradient(R[2]-v.w,0,R[2]-v.w+420,0);l.addColorStop(0,'#000');l.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=l;g.fillRect(0,0,R[2],R[3])}const q=g.createRadialGradient(R[0]+R[2]/2,R[1]+R[3]/2,Math.min(R[2],R[3])*.45,R[0]+R[2]/2,R[1]+R[3]/2,Math.hypot(R[2],R[3])*.6);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.36)');g.fillStyle=q;g.fillRect(...R);g.restore()}

function drawClock(R,t,plate){const M=t-T0,post=t>=T0,inv=post;const [x,y,w,h]=R;
 g.fillStyle=inv?OR:plate?'rgba(6,8,10,.80)':PANEL;g.fillRect(...R);
 const fg=inv?'#0A0B0C':INK,sub=inv?'rgba(10,11,12,.72)':DIM;
 const wide=w/h>5,abs=post?Math.floor(M+1e-6):Math.floor(-M+1e-6),fr=Math.max(0,M-Math.floor(M+1e-6));   // fr: time since the last whole second
 const Z=wide?112:Math.min(150,h*.6),dw=Z*.46,by=wide?y+h-34:y+h-Math.max(34,h*.16);
 let cx=wide?x+300:x+26;
 if(wide){txt('APOLLO 11',x+24,y+48,{w:600,z:20,c:fg});txt(post?'SINCE CONTACT':'TO CONTACT',x+24,y+78,{z:17,c:sub})}
 else{txt(post?'SINCE CONTACT':'TO CONTACT ON THE MOON',x+26,y+36,{w:600,z:18,c:fg});if(w>600)txt('20 JULY 1969',x+w-24,y+36,{z:18,c:sub,a:'right'})}
 font('BC',600,Z*.85);g.textAlign='left';g.fillStyle=inv?fg:OR;const sg=post?'T+':'T\u2212';g.fillText(sg,cx,by);cx+=g.measureText(sg).width+14;
 const s='0:'+String(abs).padStart(2,'0');const drop=!post&&fr<1e-4?0:(1-eo(fr/.12))*-14;
 const pv='0:'+String(Math.max(0,post?abs-1:abs+1)).padStart(2,'0');[...s].forEach((ch,ci)=>{font('BC',600,Z);g.fillStyle=fg;g.textAlign='center';const cw=ch===':'?dw*.55:dw;g.fillText(ch,cx+cw/2,by+(pv[ci]===ch?0:drop));cx+=cw});
 const tenth=post?Math.floor(fr*10+1e-6):Math.floor((1-fr)*10+1e-5)%10;font('BC',500,Z*.41);g.fillStyle=sub;g.textAlign='left';g.fillText('.'+tenth,cx+4,by);
 const n=post?Math.floor(fr*10)+1:10-Math.floor(fr*10+1e-6),bx=x+(wide?300:26),bw=(w-(wide?324:50)-9*5)/10;
 for(let i=0;i<10;i++){g.fillStyle=i<n?(inv?'#0A0B0C':OR):(inv?'rgba(10,11,12,.2)':'rgba(222,232,238,.12)');g.fillRect(bx+i*(bw+5),y+h-18,bw,6)}}

const CREW=CUES.filter(c=>c.ch===0),LOOP=CUES.filter(c=>c.ch===1);
function drawTx(R,t,plate){const [x,y,w,h]=R;g.fillStyle=plate?'rgba(6,8,10,.80)':PANEL;g.fillRect(...R);
 const small=w<1100,z=small?34:44,rows=[[CREW,'CREW / HOUSTON',y+(small?66:82),INK],[LOOP,'FLIGHT DIRECTOR\u2019S LOOP',y+(small?146:172),'#C3CBD0']];
 g.fillStyle=LINE;g.fillRect(x+20,y+h/2+(small?2:4),w-40,1);
 rows.forEach(([L,lab,by,col],i)=>{const c=L.find(c=>t>=c.t0&&t<c.t1),talk=c&&t<c.end,top=by-(small?36:48);
  g.fillStyle=talk?RED:'#39424A';g.beginPath();g.arc(x+28,top-5,6,0,7);g.fill();txt(c?c.who:lab,x+44,top,{w:600,z:17,c:c?'#B9C2C7':DIM});
  if(!c)return;const zz=i?z*.8:z,W=c.s.split(' '),tm=TIMED[c.s];font('B',i?500:600,zz);let cx=x+24;const n=c.s.length;let k=0;
  W.forEach((q,j)=>{const at=tm?tm[j]:c.t0+(c.end-c.t0)*.92*k/n;k+=q.length+1;const a=clamp((t-at)/.08);font('B',i?500:600,zz);const m=g.measureText(q+' ').width;g.globalAlpha=a;g.fillStyle=col;g.textAlign='left';g.fillText(q,cx,by);g.globalAlpha=1;cx+=m});
  LOG.push({id:'tx'+i+'_'+c.t0,text:c.s,x0:x+24,y0:by-zz,x1:cx,y1:by+10,pass:true,sub:true,w:cx-x-24,max:w-48})})}
window.SUBFIT=()=>CUES.map(c=>{let ok=true,ww=0;for(let t=c.t0;t<c.t1;t+=.4){const L=LAY.filter(l=>l.t<=t).pop().c.tx,s=L[2]<1100;font('B',c.ch?500:600,(s?34:44)*(c.ch?.8:1));ww=g.measureText(c.s).width;if(ww>L[2]-48)ok=false}return {ok,t0:c.t0,ww}});

function drawAlt(R,t){const [x,y,w,h]=R;g.fillStyle=PANEL;g.fillRect(...R);const low=h<240,narrow=w<500;
 txt('HEIGHT, AS CALLED BY ALDRIN',x+20,y+32,{w:600,z:narrow?18:19,c:'#B9C2C7',id:'altT'});
 const cur=ALT.filter(a=>t>=a[0]).pop();const Z=low?92:120;
 const big=cur?String(cur[1]):'';font('BC',600,Z);const k=cur?eo((t-cur[0])/.15):1;g.fillStyle=INK;g.textAlign='left';g.fillText(big,x+18,y+(low?124:148)-(1-k)*12);const bw=g.measureText(big).width;txt('FEET',x+28+bw,y+(low?124:148),{w:600,z:20,c:DIM});
 const X0=low?x+300:x+30,X1=x+w-28,Y0=low?y+58:y+190,Y1=y+h-34,X=q=>lerp(X0,X1,q/T0),Y=f=>lerp(Y1,Y0,f/100);
 g.strokeStyle='rgba(222,232,238,.35)';g.lineWidth=1;g.beginPath();g.moveTo(X0,Y1+.5);g.lineTo(X1,Y1+.5);g.stroke();txt('SURFACE',X1,Y1+22,{z:16,c:DIM,a:'right'});
 g.strokeStyle=OR;g.lineWidth=3;g.beginPath();ALT.filter(a=>t>=a[0]).forEach((a,i)=>i?g.lineTo(X(a[0]),Y(a[1])):g.moveTo(X(a[0]),Y(a[1])));g.stroke();
 ALT.forEach(a=>{if(t<a[0])return;const on=a===cur,r=on?7+6*(1-eo((t-a[0])/.4)):4;g.fillStyle=on?OR:INK;g.fillRect(X(a[0])-r,Y(a[1])-r,2*r,2*r)})}

function drawFuel(R,t){const [x,y,w,h]=R;g.fillStyle=PANEL;g.fillRect(...R);const nar=w<500,off=t>=STOP,tt=Math.min(t,STOP),left=Math.max(0,BINGO-tt),n=Math.round(left);
 txt(off?'FUEL COUNT, STOPPED':'HOUSTON\u2019S FUEL COUNT',x+20,y+32,{w:600,z:nar?18:19,c:'#B9C2C7',id:'fuT'});
 const Z=h<240?104:128,by=y+(h<240?134:166);font('BC',600,Z);g.fillStyle=off?OR:n<=30?RED:INK;g.textAlign='left';g.fillText(String(n),x+18,by);const m=g.measureText(String(n)).width;
 const l1=off?'seconds were left':'seconds until the',l2=off?'before that call':'land-or-abort call';
 if(nar){txt(l1,x+34+m,by-34,{f:'B',w:600,z:25,id:'fu1'});txt(l2,x+34+m,by-3,{f:'B',w:600,z:25,id:'fu2'})}else{txt(l1,x+36+m,by-42,{f:'B',w:600,z:32,id:'fu1'});txt(l2,x+36+m,by-4,{f:'B',w:600,z:32,id:'fu2'})}
 const N=nar?30:60,gx=x+20,gw=(w-40-(N-1)*3)/N,k=left/60*N,yy=y+h-(h<240?44:60);for(let i=0;i<N;i++){g.fillStyle=i<k?(off?OR:n<=30?RED:INK):'rgba(222,232,238,.12)';g.fillRect(gx+i*(gw+3),yy,gw,h<240?22:32)}}

const NAME={win:['CAM 1','EAGLE\u2019S WINDOW','REAL SPEED \u00B7 SYNCED WITHIN ABOUT 2 S',1],room:['HOUSTON','MISSION CONTROL','APOLLO 11 \u00B7 NOT SYNCED',0],kranz:['FLIGHT','GENE KRANZ','APOLLO 11 \u00B7 NOT SYNCED',0],neil:['ARMSTRONG','FLYING',null,0],buzz:['ALDRIN','CALLING',null,0],after:['HOUSTON','MISSION CONTROL','APOLLO 11 \u00B7 NOT SYNCED',0],lm1:['PHOTO','TAKEN LATER, ON THE MOONWALK',null,0],lm2:['PHOTO','TAKEN LATER, ON THE MOONWALK',null,0]};
async function cell(id,R,t,lay,full){
 if(R[2]<2||R[3]<2)return;g.save();g.beginPath();g.rect(...R);g.clip();
 if(id==='clock')drawClock(R,t,lay.plate);else if(id==='tx')drawTx(R,t,lay.plate);else if(id==='alt')drawAlt(R,t);else if(id==='fuel')drawFuel(R,t);
 else{await picture(id,R,t,full);
  if(full){const q=g.createLinearGradient(0,620,0,1080);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=q;g.fillRect(0,620,1920,460)}
  let N=NAME[id];if(id==='kranz'&&f30(t)>=1404)N=['HOUSTON','CONSOLES',N[2],0];if(id==='room'&&t>=39.3)N=['PHOTO','MISSION CONTROL','TAKEN LATER, DURING THE MOONWALK',0];
  if(full&&N[2]){chip([14,14,1892,820],N[0],N[1],null,N[3]);const b=N[2];font('M',500,16);const m=g.measureText(b).width+18;g.fillStyle='rgba(6,8,10,.84)';g.fillRect(24,62,m,26);txt(b,33,80,{z:16,c:N[3]?OR:'#9AA5AB'})}
  else chip(full?[14,14,1892,820]:R,N[0],N[1],R[2]>380?N[2]:null,N[3]);
  for(const [c,a,b,s] of FLAGS)if(c===id&&t>=a&&t<b){const k=eo((t-a)/.2);font('BC',700,full?56:40);const zz=full?56:40,m=g.measureText(s).width+44,yy=full?730:R[1]+R[3]-110,xx=(full?24:R[0]+10)-(1-k)*m;g.fillStyle=OR;g.fillRect(xx,yy,m,zz*1.4);txt(s,xx+22,yy+zz*1.06,{f:'BC',w:700,z:zz,c:'#0A0B0C',id:'flag'+a})}
 }
 g.restore();if(!full&&!lay.plate){g.strokeStyle=LINE;g.lineWidth=1;g.strokeRect(R[0]+.5,R[1]+.5,R[2]-1,R[3]-1)}}

window.render=async t=>{LOG=[];g.globalAlpha=1;g.fillStyle=BG;g.fillRect(0,0,1920,1080);
 const i=LAY.findLastIndex(l=>l.t<=t+1e-6),L=LAY[i],P=LAY[i-1],D=L.d||.34,k=(!P||L.cut)?1:eio((t-L.t)/D);
 const ids=ORDER.filter(id=>L.c[id]||(k<1&&P&&P.c[id]));if(L.merge&&k<1){ids.splice(ids.indexOf('win'),1);ids.splice(ids.indexOf('clock'),0,'win')}
 for(const id of ids){const a=P&&P.c[id],b=L.c[id];let R;
  if(k>=1)R=b;else if(a&&b)R=a.map((v,j)=>lerp(v,b[j],k));
  else if(b)R=[b[0],b[1],b[2]*k,b[3]];else R=[a[0],a[1],a[2]*(1-k),a[3]];
  await cell(id,R,t,k<1&&P?(L.plate&&k>.5?L:{plate:0}):L,!!(b&&b[2]===1920&&k>=1));
  if(b&&!a&&P&&!L.cut&&!L.merge&&t-L.t<.55){g.strokeStyle=OR;g.lineWidth=3;g.strokeRect(R[0]+1.5,R[1]+1.5,R[2]-3,R[3]-3)}}
 if(L.merge){const f=.55*Math.exp(-(t-58)/.11);if(f>.004){g.fillStyle=`rgba(255,248,236,${f})`;g.fillRect(0,0,1920,1080)}}
 // what the dark is
 const fade=(a,b)=>clamp((t-a)/.3)*clamp((b-t)/.25);
 if(t>=60.2&&t<65.3){g.globalAlpha=fade(60.2,65.3);txt('The window is dark because Eagle',960,470,{f:'B',w:600,z:50,id:'d1',a:'center'});txt('has settled into its own shadow.',960,534,{f:'B',w:600,z:50,id:'d2',a:'center'});g.globalAlpha=1}
 if(t>=92.1){g.globalAlpha=clamp((t-92.1)/.3);txt('THE LAST MINUTE',70,330,{f:'BC',w:700,z:104,id:'t1'});txt('TO THE MOON',70,430,{f:'BC',w:700,z:104,id:'t2'});txt('Apollo 11, 20 July 1969, 20:17:40 GMT',74,486,{f:'B',w:500,z:28,id:'t3'});
  txt('Film, audio and photographs: NASA.',1850,60,{f:'B',w:500,z:22,c:'#C3CBD0',a:'right',id:'c1'});txt('Unofficial film, not endorsed by NASA.',1850,90,{f:'B',w:500,z:22,c:'#C3CBD0',a:'right',id:'c2'});g.globalAlpha=1}
 window._log=LOG};
// readcheck needs text synchronously: with ?check=1 the page logs every text at 0.1 s steps first (no pictures)
const TAB=[];window.TEXTS=t=>TAB[Math.round(t*10)]||[];
async function table(){DRY=true;for(let i=0;i<=DUR*10;i++){await window.render(i/10);TAB[i]=LOG.map(({w,max,sub,...o})=>o)}DRY=false}
window.DUR=DUR;
Promise.all(['600 40px BC','500 40px BC','700 40px BC','500 20px B','600 20px B','500 20px M','600 20px M'].map(f=>document.fonts.load(f))).then(async()=>{if(/check/.test(location.search))await table();await render(0);window.READY=true});
