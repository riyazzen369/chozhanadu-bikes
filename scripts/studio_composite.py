"""Builds film/src/s6_studio.png from the rembg cutout s6_cut.png: cleaned alpha, dark studio, orange floor glow, reflection."""
import numpy as np, cv2
from PIL import Image
cut=np.array(Image.open("film/src/s6_cut.png").convert("RGBA")).astype(np.float32)
a=cut[...,3]
a[a<48]=0
m=(a>128).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(m,8)
big=1+np.argmax(st[1:,cv2.CC_STAT_AREA])
keep=cv2.dilate((lab==big).astype(np.uint8),np.ones((9,9),np.uint8))
a=a*keep
# rembg squared off the smoked windscreen (straight vertical edge ~x=1157, y=960-1165): fade it softly
yy0,xx0=np.mgrid[0:a.shape[0],0:a.shape[1]]
ramp=np.clip((1160-xx0)/55,0,1)**1.3
vy=np.clip((yy0-930)/40,0,1)*np.clip((1168-yy0)/6,0,1)
a=a*(1-vy*(1-ramp))
a=np.clip((a-48)/(230-48),0,1)
a=cv2.GaussianBlur(a,(3,3),0)
ys,xs=np.where(a>0.5); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
rgb=cut[...,:3][y0:y1+1,x0:x1+1]; al=a[y0:y1+1,x0:x1+1]
import sys
LAND=len(sys.argv)>1 and sys.argv[1]=='l'
W,H=(2560,1440) if LAND else (1440,2160)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
bg=np.zeros((H,W,3),np.float32)
r=np.sqrt(((xx-W*0.5)/W)**2+((yy-H*0.42)/H*1.2)**2)
bg+= (34*np.clip(1-r*1.6,0,1))[...,None]*np.array([1,1,1.08])
floor=H*(0.86 if LAND else 0.765)
glow=np.exp(-((yy-floor)/(H*0.05))**2)*np.exp(-((xx-W*0.5)/(W*0.42))**2)
bg+= glow[...,None]*np.array([150,62,18])*0.55
bg+=6
# place bike
bw=int(W*(0.52 if LAND else 0.86)); s=bw/rgb.shape[1]; bh=int(rgb.shape[0]*s)
rgb_s=cv2.resize(rgb,(bw,bh),interpolation=cv2.INTER_AREA); al_s=cv2.resize(al,(bw,bh),interpolation=cv2.INTER_AREA)
px=(W-bw)//2; py=int(floor-bh)
# reflection
ref=rgb_s[::-1]*0.35; ra=al_s[::-1]*np.linspace(0.55,0,bh)[:,None]
ry=int(floor); h2=min(bh,H-ry)
out=bg.copy()
seg=out[ry:ry+h2,px:px+bw]; seg[:]=seg*(1-ra[:h2,None] if False else 1-ra[:h2][...,None])+ref[:h2]*ra[:h2][...,None]
out[ry:ry+h2,px:px+bw]=cv2.GaussianBlur(out[ry:ry+h2,px:px+bw],(0,0),3)
# contact shadow
sh=np.exp(-((yy-floor)/(H*0.008))**2)*np.exp(-((xx-W*0.5)/(W*0.36))**4)
out*= (1-0.7*sh)[...,None]
seg=out[py:py+bh,px:px+bw]; seg[:]=seg*(1-al_s[...,None])+rgb_s*al_s[...,None]
yd=np.arange(H)[:,None]/H
out*=(1-0.35*np.clip((yd-0.85)/0.15,0,1))[...,None]
Image.fromarray(np.clip(out,0,255).astype(np.uint8)).save("film/src/s6_studio_l.png" if LAND else "film/src/s6_studio.png")
print("ok",bw,bh,px,py)
