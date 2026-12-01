import json,re,sys
from PIL import Image,ImageFilter
BRAND=re.compile(r'(KTM|HIMALAYAN|INTERCEPTOR|ROYAL|ENF|READY|RACE|PAYMENT|reise|NIELD|LARLD|IYAN)',re.I)
def plate_like(t):
    t2=re.sub(r'[^A-Z0-9]','',t.upper())
    return not BRAND.search(t) and sum(c.isdigit() for c in t2)>=2
def blur(im,boxes,pad=0.45):
    im=im.copy()
    for b in boxes:
        xs=[p[0] for p in b];ys=[p[1] for p in b]
        x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys);w,h=x1-x0,y1-y0
        px,py=w*pad,h*pad*2.2
        r=(int(max(x0-px,0)),int(max(y0-py,0)),int(min(x1+px,im.width)),int(min(y1+py,im.height)))
        reg=im.crop(r);sw=max(4,reg.width//14);sh=max(2,reg.height//14)
        reg=reg.resize((sw,sh),Image.BILINEAR).resize(reg.size,Image.BILINEAR).filter(ImageFilter.GaussianBlur(max(6,reg.height//5)))
        im.paste(reg,r[:2])
    return im
