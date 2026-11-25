import sys,glob,numpy as np
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'/f/*.jpg'))
def g(f): return np.asarray(Image.open(f).convert('L').resize((180,320)),dtype=np.float32)
win=np.outer(np.hanning(320),np.hanning(180))
prev=None; sp=[]
for f in fs:
    a=g(f)*win
    if prev is not None:
        R=np.fft.fft2(prev)*np.conj(np.fft.fft2(a)); R/=np.abs(R)+1e-6
        r=np.abs(np.fft.ifft2(R)); y,x=np.unravel_index(r.argmax(),r.shape)
        if y>160:y-=320
        if x>90:x-=180
        sp.append(np.hypot(x,y)*4)  # 720p px
    prev=a
sp=np.array(sp)
print('pan speed 720p px/f: median %.1f p75 %.1f p90 %.1f p99 %.1f; frames <0.5px: %.0f%%'%(np.median(sp),np.percentile(sp,75),np.percentile(sp,90),np.percentile(sp,99),100*(sp<0.5).mean()))
