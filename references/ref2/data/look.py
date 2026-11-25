import sys,glob,numpy as np
from PIL import Image,ImageFilter
d=sys.argv[1]; fs=sorted(glob.glob(d+'/f/*.jpg'))[::5]
V=[];T=[];Bsh=[];C=[];W=[];H=[];SAT=[];CH=[]
for f in fs:
    im=Image.open(f).convert('RGB'); a=np.asarray(im,dtype=np.float32)/255
    L=0.2126*a[...,0]+0.7152*a[...,1]+0.0722*a[...,2]
    h,w=L.shape
    corners=np.concatenate([L[:h//8,:w//6].ravel(),L[:h//8,-w//6:].ravel(),L[-h//8:,:w//6].ravel(),L[-h//8:,-w//6:].ravel()])
    centre=L[h*3//8:h*5//8,w//3:2*w//3]
    V.append(corners.mean()/max(centre.mean(),1e-3))
    g=np.asarray(im.convert('L').filter(ImageFilter.FIND_EDGES),dtype=np.float32)
    T.append(g[:h//4].mean()); Bsh.append(g[h//4:3*h//4].mean())
    mx=a.max(-1);mn=a.min(-1); SAT.append(((mx-mn)/np.maximum(mx,1e-3)).mean())
    # chroma of lit pixels
    lab_c=np.sqrt((a[...,0]-a[...,1])**2+(a[...,1]-a[...,2])**2)
    CH.append(np.percentile(lab_c,90))
    # warm/cool: shadows (L<.3) b-r balance, highlights (L>.7)
    sh=a[L<0.3]; hi=a[L>0.7]
    if len(sh)>100: C.append(sh[:,2].mean()-sh[:,0].mean())
    if len(hi)>100: W.append(hi[:,0].mean()-hi[:,2].mean())
    H.append(L.std())
p=lambda x:'%.3f (p10 %.3f p90 %.3f)'%(np.median(x),np.percentile(x,10),np.percentile(x,90))
print('vignette corner/centre luma',p(V))
print('edge energy top quarter (bg sharpness)',p(T),' middle',p(Bsh),' ratio top/mid %.2f'%(np.median(np.array(T)/np.array(Bsh))))
print('saturation',p(SAT)); print('chroma p90',p(CH)); print('luma std',p(H))
print('shadow blue-red (cool shadows >0)',p(C)); print('highlight red-blue (warm highlights >0)',p(W))
