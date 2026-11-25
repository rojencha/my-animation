import sys,glob
from PIL import Image,ImageDraw
d,step,start,end,cols,w,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),sys.argv[7]
idx=list(range(start,end,step)); h=int(w*16/9); rows=(len(idx)+cols-1)//cols
sh=Image.new('RGB',(cols*w,rows*h),'white'); dr=ImageDraw.Draw(sh)
for k,i in enumerate(idx):
    im=Image.open(f'{d}/f/{i+1:04d}.jpg').resize((w,h)); x,y=(k%cols)*w,(k//cols)*h
    sh.paste(im,(x,y)); dr.rectangle([x,y,x+38,y+14],fill='black'); dr.text((x+2,y+2),str(i),fill='yellow')
sh.save(out,quality=85)
