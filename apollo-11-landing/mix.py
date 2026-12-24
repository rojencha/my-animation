# Soundtrack: mission audio (untouched timing) + clock + foley + an original synthesized score at 60 BPM.
import sys,os,json,numpy as np,soundfile as sf
from pathlib import Path
from scipy.signal import resample_poly
LIB=os.environ['LIB']; sys.path.insert(0,LIB+'/core/audio'); from sfx import *
H=Path(__file__).parent; ev=json.load(open(H/'events.json')); DUR=ev['dur']; N=int(DUR*SR); T0=58
B=lambda:np.zeros((N,2)); nat,clk,fol,mus=B(),B(),B(),B(); tt=np.arange(N)/SR
midi=lambda m:440*2**((m-69)/12)
# --- mission audio: tape 550-AAG; "Contact light" starts at 185.22 s of raw/land550.wav
a,r=sf.read(H/'raw/land550.wav'); s0=int((185.22-T0)*r); a=a[s0:s0+int((DUR+1)*r)]
for ch,g,pan in ((0,1.0,-.12),(1,.62,.34)):
    x=resample_poly(a[:,ch],160,147)[:N]; x=lp(hp(x,120),3800); x=x/np.percentile(np.abs(x),99.5)*.5
    x=compress(x,.16,3.2)
    e=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same')); f=np.percentile(e,20)          # soften hiss between calls
    gate=np.clip((e-f*1.4)/(f*1.6),0,1); gate=np.convolve(gate,np.ones(4800)/4800,'same'); x=x*(.42+.58*gate)
    add(nat,x*g,0,1,pan)
nat[:int(.4*SR)]*=np.linspace(0,1,int(.4*SR))[:,None]; nat[-int(1.2*SR):]*=np.linspace(1,0,int(1.2*SR))[:,None]
# --- clock and foley, from the page's events
def tick(f,v): d=.045; return np.sin(2*np.pi*f*t_(d))*env_exp(d,.007)*v+hp(noise(d),3000)*env_exp(d,.002)*v*.25
for e in ev['ev']:
    t=e['t']; k=e['type']
    if k=='tick':
        m=e['s']
        if m<0: add(clk,tick(1850 if m%2 else 1520,1),t,.13 if m<-10 else .24,.15 if m%2 else -.15)
        elif m>0 and t<91: add(clk,tick(1150,1),t,.045)
    if k=='layout': add(fol,whoosh(.34),t-.02,.13); add(fol,click(.7),t+.3,.16)
    if k=='cut': add(fol,thump(1,62),t,.42)
    if k=='flag' and t<57: add(fol,whoosh(.2),t,.1)
    if k=='alt' and t<57: add(fol,pop(),t,.07)
    if k=='merge': add(fol,thump(1,46),t,.75); add(fol,whoosh(.5),t-.02,.2)
# --- score
def tone(m,d,harm,att,rel,det=.0):
    x=t_(d); f=midi(m); y=sum(h*np.sin(2*np.pi*f*(n+1)*x*(1+det*(n%2))+n) for n,h in enumerate(harm)); en=np.minimum(1,x/att)*np.minimum(1,(d-x)/rel); return y*np.clip(en,0,1)
def drum(f=52,d=.34): x=t_(d); return np.sin(2*np.pi*(f*x+18*(1-np.exp(-x*28))/28*2))*env_exp(d,.1)
def tom(m): d=.5; x=t_(d); f=midi(m); return np.sin(2*np.pi*(f*x+f*.25*(1-np.exp(-x*30))/30))*env_exp(d,.15)
hat=lambda: hp(noise(.05),7000)*env_exp(.05,.012)
def pluck(m): d=1.1; return tone(m,d,[1,.55,.3,.16,.08],.004,.2)*env_exp(d,.26)
def bell(m,d=6): x=t_(d); f=midi(m); return sum(h*np.sin(2*np.pi*f*q*x)*env_exp(d,tau) for q,h,tau in ((.5,.5,2.6),(1,1,2.0),(1.19,.4,1.5),(1.5,.35,1.2),(2,.5,1.1),(2.74,.25,.6)))
E1=57.75; x=np.arange(int(E1*SR))/SR            # drone: D + A, its filter opens toward zero
dr=sum(h*(2*((midi(m)*x*(1+dt))%1)-1) for m,h,dt in ((38,1,0),(38,.8,.004),(45,.6,-.003),(50,.4,.003)))
out=np.zeros_like(dr); L=[(180,0),(320,18),(620,36),(1300,54)]; bands=[lp(dr,f) for f,_ in L]
pos=np.interp(x,[c for _,c in L],range(4))
for i,b in enumerate(bands): out+=b*np.clip(1-np.abs(pos-i),0,1)
out*=np.interp(x,[0,2,14,42,57,57.75],[0,.05,.07,.095,.13,.13]); out[-600:]*=np.linspace(1,0,600); add(mus,out,0)
for s in range(4,58):
    lvl=.14 if s<14 else .22 if s<42 else .3
    add(mus,drum(),s,lvl)
    if s>=18: add(mus,hat(),s+.5,.05 if s<42 else .08,.25)
    if s>=42: add(mus,hat(),s+.25,.04,-.2); add(mus,hat(),s+.75,.04,.3)
    if s in(17,26,35,43,47): [add(mus,tom(q),s+j*.25,.2,p) for j,(q,p) in enumerate(((50,-.3),(47,0),(43,.3)))]
    if s>=26 and s%4==2: add(mus,tone(38 if s<42 else 41,1.8,[1,.8,.6,.4,.25,.15],.12,.9),s,.055)
rl=int(5.75*SR); xr=np.arange(rl)/SR; roll=np.zeros(rl)                         # timpani roll into the silence
for i in np.arange(0,5.7,.085):
    q=tom(38)[:int(.4*SR)]; p=int(i*SR); e=min(rl,p+len(q)); roll[p:e]+=q[:e-p]*(.15+.85*(i/5.7)**2)
add(mus,roll*np.minimum(1,(5.75-xr)/.02),52,.17)
add(mus,bell(50,7),59.0,.12)                                                      # one bell in the dark
for i,s in enumerate(np.arange(66,80.5,1)):                                       # Houston waits
    add(mus,pluck([50,57,53,57,48,55,52,55][i%8]-12),s,.15,-.1)
    if i%2: add(mus,pluck([62,60,59,57][i//2%4]),s+.5,.05,.3)
def brass(ms,t,d,g): [add(mus,lp(tone(m,d,[1,.9,.75,.55,.4,.28,.18,.1],.09,1.2,.0015),1500),t,g/len(ms)**.5,p) for m,p in zip(ms,np.linspace(-.35,.35,len(ms)))]
brass([38,45,50,54,57],80.78,6.6,.085); add(mus,bell(62,6),80.78,.10); add(mus,drum(44,.6),80.78,.4)
brass([43,50,55,59,62],87.16,5.0,.07); brass([38,45,50,57,62,66],91.7,8.3,.085); add(mus,bell(62,8),91.7,.11); add(mus,bell(69,8),94,.05)
# --- duck under speech, measure, pre-limit
env=np.abs(nat).max(1); env=np.convolve(env,np.ones(7200)/7200,'same'); duck=1-.45*np.clip(env/.09,0,1)
mus*=duck[:,None]*np.interp(tt,[0,14,20,57,59,80,81,100],[.75,.62,.55,.55,1,1,.66,.66])[:,None]; M=nat*1.0+clk+fol+mus
rms=lambda q,c,d:20*np.log10(np.sqrt((q[int(c*SR):int(d*SR)]**2).mean())+1e-9)
for n,c,d in(('0-14',0,14),('14-42',14,42),('42-57.7',42,57.7),('57.75-58',57.76,57.98),('58-65',58.6,65),('65-80',65,80),('80-100',81,99)): print(f'{n:9s} native {rms(nat,c,d):6.1f}  music {rms(mus,c,d):6.1f}  all {rms(M,c,d):6.1f} dB')
F=np.abs(np.fft.rfft(M.mean(1)))**2; q=np.fft.rfftfreq(N,1/SR); print('20-120 Hz vs rest: %.1f dB'%(10*np.log10(F[(q>20)&(q<120)].sum()/F[q>=120].sum())))
M=np.stack([limit(M[:,i]/np.abs(M).max()*1.7,.62) for i in(0,1)],1); (H/'out').mkdir(exist_ok=True); sf.write(H/'out/mix.wav',M.astype(np.float32),SR)
