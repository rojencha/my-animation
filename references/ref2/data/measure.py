import sys,glob,json,numpy as np
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(d+'/f/*.jpg'))
prev=None; rows=[]
for i,f in enumerate(fs):
    im=np.asarray(Image.open(f).convert('RGB'),dtype=np.float32)/255
    sm=im[::4,::4]
    l=0.2126*sm[...,0]+0.7152*sm[...,1]+0.0722*sm[...,2]
    mx=sm.max(-1); mn=sm.min(-1); sat=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0)
    dark=(l<0.08).mean()
    g=np.asarray(Image.open(f).convert('L').resize((90,160)),dtype=np.float32)
    diff=float(np.abs(g-prev).mean()) if prev is not None else 0; prev=g
    rows.append(dict(i=i,luma=float(np.median(l)),p5=float(np.percentile(l,5)),p95=float(np.percentile(l,95)),sat=float(sat.mean()),dark=float(dark),diff=diff))
json.dump(rows,open(d+'/frames.json','w'))
D=np.array([r['diff'] for r in rows])
med=np.array([np.median(D[max(0,i-8):i+8]) for i in range(len(D))])
cuts=[i for i in range(1,len(D)) if D[i]>max(12,4*med[i])]
print('cuts',cuts)
print('n shots',len(cuts)+1,'mean len s',len(D)/30/(len(cuts)+1))
for k in ['luma','p5','p95','sat','dark','diff']:
    a=np.array([r[k] for r in rows]); print(k,'median %.3f p10 %.3f p90 %.3f'%(np.median(a),np.percentile(a,10),np.percentile(a,90)))
print('held frames diff<0.3:',int((D<0.3).sum()))
