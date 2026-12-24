# Align NASA's 720p clip to the DV transfer: temporal match of regional brightness + spatial check. hd = a*dv + b
import subprocess,numpy as np
def fr(f,ss,d,vf):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',f,'-vf',vf+',format=gray','-f','rawvideo','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,90,120).astype(float)
D=fr('raw/landing.mp4',180,16,'fps=30000/1001,scale=120:90'); H=fr('raw/mcc.mp4',198.8,9.8,'crop=970:720:155:0,scale=120:90')
def sig(x): return np.stack([x[a:b if 0 else None] if 0 else x[:,y:y+22,xx:xx+18].mean((1,2)) for y in(5,30,55) for xx in(48,68)],1)
ds,hs=sig(D),sig(H); td=180+np.arange(len(D))/29.97; th=198.8+np.arange(len(H))/59.94
best=[]
for a in np.arange(.7,1.45,.005):
    for t0 in np.arange(206.6,208.2,.033):      # hd time of the darkening ↔ dv 192.85
        q=(td-192.85)*a+t0; k=(q>199)&(q<208.4)
        if k.sum()<150: continue
        c=np.mean([np.corrcoef(ds[k,i],np.interp(q[k],th,hs[:,i]))[0,1] for i in range(ds.shape[1])]); best.append((c,a,t0,k.sum()))
best.sort(reverse=True); print([tuple(round(float(v),4) for v in b) for b in best[:6]])
