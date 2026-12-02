"""v5: tight cinematic push-ins on every shot except the wide RC 200 finale (crops from Real-ESRGAN x2 masters).
v4: restored flow + 3 more client bikes (R15, Duke, MT-15) before the RC 200 finale; std + hi-res tiers.
Cinematic scroll-film frames from Chozhanadu Bikes' own Instagram photos.
Low-key night grade + moving light sweep + procedural smoke + crossfade dips.
Outputs portrait (720x1280) and landscape (1440x810) WebP sequences."""
import json,math,os,sys,glob
import numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor
OUT=sys.argv[1] if len(sys.argv)>1 else 'film/out'
# Real-ESRGAN x2 upscales (upscale_src.py) when present, originals otherwise
SRC={k:(glob.glob(f'film/src_up/{k}.png') or glob.glob(f'film/src/{k}.*'))[0] for k in ['s1','s2','s3','s4','s5']};SRC.update({k:f'film/src_up/{k}.png' for k in ('r15','duke','mt15')});  # prep_v5.py: plates blurred, caption band masked
SRC['s6']='film/src/s6_studio_v3_p.png';SRC['s6l']='film/src/s6_studio_v3_l.png'  # clean BiRefNet RC 200 still (v2/studio_v3.py)
# shot: src, frames, zoom a->b (1 = fit height portrait), focus a->b, exposure ramp, sweep, smoke amount
SHOTS=[  # z = zoom (1 = frame filled by the photo); every shot pushes in slowly; f = focal point (fraction of the photo)
 dict(s='s1',n=18,z=(1.16,1.46),f=((0.50,0.66),(0.50,0.64)),ex=(0.12,1.0),sweep=(-0.3,0.9),smoke=1.0,ang=0.5),
 dict(s='s2',n=14,z=(1.18,1.44),f=((0.45,0.53),(0.40,0.49)),ex=(1,1),sweep=(0.2,1.2),smoke=0.45,ang=0.9),
 dict(s='s3',n=13,z=(1.14,1.38),f=((0.44,0.52),(0.52,0.50)),ex=(1,1),sweep=(-0.2,1.1),smoke=0.35,ang=1.1),
 dict(s='s4',n=12,z=(1.12,1.36),f=((0.58,0.56),(0.53,0.56)),ex=(1,1),sweep=(1.2,-0.1),smoke=0.3,ang=0.7),
 dict(s='s5',n=12,dark=0.55,z=(1.10,1.34),f=((0.55,0.64),(0.58,0.72)),ex=(1,1),sweep=(-0.2,1.0),smoke=0.5,ang=1.3),
 dict(s='r15',n=12,z=(1.55,1.85),f=((0.60,0.70),(0.66,0.69)),ex=(1,1),sweep=(-0.3,1.2),smoke=0.3,ang=0.6),
 dict(s='duke',n=12,z=(2.05,2.40),f=((0.66,0.76),(0.70,0.75)),ex=(1,1),sweep=(1.2,-0.3),smoke=0.3,ang=0.8),
 dict(s='mt15',n=12,z=(1.50,1.80),f=((0.62,0.66),(0.68,0.65)),ex=(1,1),sweep=(-0.3,1.2),smoke=0.3,ang=0.6),
 dict(s='s6',n=26,z=(1.9,1.0),f=((0.70,0.62),(0.5,0.58)),ex=(1,1),sweep=(-0.4,1.3),smoke=1.0,ang=0.4,nograde=True),
]
XF=5
# region of each frame that always holds the whole finale bike (site never crops it)
SAFE={'p':{'x0':0.15,'x1':0.85,'y0':0.46,'y1':0.88},'l':{'x0':0.22,'x1':0.78,'y0':0.30,'y1':0.96}}  # crossfade frames between shots
def ease(t): return t*t*(3-2*t)
_cache={}
def load(k,ng=False,kind='p'):
    if kind=='l' and k+'l' in SRC: k=k+'l'
    if k not in _cache:
        im=cv2.imread(SRC[k],cv2.IMREAD_COLOR)[:,:,::-1].astype(np.float32)/255.
        _cache[k]=im if ng else grade(im)
    return _cache[k]
def grade(im):
    # night/low-key cinematic grade that keeps chrome highlights
    lum=im@np.array([0.2126,0.7152,0.0722],np.float32)
    sat=0.72; im=lum[...,None]+(im-lum[...,None])*sat
    im=np.clip(im,0,1)**1.55*1.05          # crush mids/shadows
    shadow=np.clip(1-lum*1.6,0,1)[...,None]; hi=np.clip((lum-0.55)*2.2,0,1)[...,None]
    im=im*(1-0.25*shadow)+shadow*np.array([0.0,0.012,0.03],np.float32)   # cool shadows
    im=im+hi*np.array([0.05,0.022,-0.01],np.float32)                      # warm (orange) highlights
    return np.clip(im,0,1)
def view(im,z,fx,fy,W,H):
    h,w=im.shape[:2]
    # base: crop height that fits target aspect inside the source at zoom 1 (cover)
    sa=w/h; ta=W/H
    ch=h if sa>ta else w/ta
    ch/=z; cw=ch*ta
    cx=fx*w; cy=fy*h
    if cw<=w: cx=min(max(cx,cw/2),w-cw/2)
    if ch<=h: cy=min(max(cy,ch/2),h-ch/2)
    s=W/cw
    M=np.array([[s,0,W/2-cx*s],[0,s,H/2-cy*s]],np.float32)
    out=cv2.warpAffine(im,M,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0))
    if cw>w or ch>h:  # feather the pasted edges into black
        mask=np.zeros((h,w),np.float32);e=int(min(h,w)*0.08)
        mask[e:-e,e:-e]=1;mask=cv2.GaussianBlur(mask,(0,0),e/2)
        m=cv2.warpAffine(mask,M,(W,H),borderValue=0)[...,None];out=out*m
    return out
_noise={}
def noise_field(W,H,seed):
    key=(W,H,seed)
    if key not in _noise:
        rng=np.random.default_rng(seed);acc=np.zeros((H*2,W),np.float32);amp=1;tot=0
        for o,(gw,gh) in enumerate([(5,16),(10,32),(20,64),(40,128)]):
            g=rng.random((gh,gw)).astype(np.float32)
            acc+=cv2.resize(g,(W,H*2),interpolation=cv2.INTER_CUBIC)*amp;tot+=amp;amp*=0.5
        acc/=tot;_noise[key]=cv2.GaussianBlur(acc,(0,0),W/90)
    return _noise[key]
def smoke(W,H,t,amount,gt):
    n1=noise_field(W,H,7);n2=noise_field(W,H,11)
    off1=int((gt*0.9*H)%H);off2=int((gt*0.55*H+H/3)%H)
    a=np.roll(n1,-off1,0)[:H];b=np.roll(n2,-off2,0)[:H]
    s=np.clip((a*0.6+b*0.4-0.36)*2.6,0,1)
    yy=np.linspace(0,1,H,dtype=np.float32)[:,None]
    s*=np.clip((yy-0.25)/0.75,0,1)**1.4   # rises from the floor
    return s*amount
def sweep(W,H,pos,ang):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx/=W;yy/=H
    d=xx*math.cos(ang)+yy*math.sin(ang)-pos
    return np.exp(-(d/0.085)**2)
def vignette(W,H):
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32);xx=(xx/W-0.5)*2;yy=(yy/H-0.5)*2
    return np.clip(1-0.42*(xx**2*0.8+yy**2)**1.1,0,1)[...,None]
def shot_frame(sh,t,W,H,gt):
    im=load(sh['s'],sh.get('nograde',False),'l' if W>H else 'p');te=ease(t)
    z=sh['z'][0]+(sh['z'][1]-sh['z'][0])*te
    fx=sh['f'][0][0]+(sh['f'][1][0]-sh['f'][0][0])*te;fy=sh['f'][0][1]+(sh['f'][1][1]-sh['f'][0][1])*te
    v=view(im,z,fx,fy,W,H)
    ex=sh['ex'][0]+(sh['ex'][1]-sh['ex'][0])*ease(min(1,t*1.9))
    v=v*(ex**1.6)
    if sh.get('dark'):
        yy=np.linspace(0,1,H,dtype=np.float32)[:,None,None]
        v=v*(sh['dark']+(1-sh['dark'])*np.clip(yy*1.6-0.2,0,1))*0.85
    lum=np.clip(v@np.array([0.2126,0.7152,0.0722],np.float32),0,1)[...,None]
    sp=sh['sweep'][0]+(sh['sweep'][1]-sh['sweep'][0])*t
    L=sweep(W,H,sp,sh['ang'])[...,None]
    v=v+L*(0.55*lum**1.3+0.035)*np.array([1.0,0.93,0.85],np.float32)*ex  # specular light sweep
    s=smoke(W,H,t,sh['smoke'],gt)[...,None]
    tint=np.array([0.62,0.64,0.68],np.float32)
    v=v*(1-s*0.6)+s*tint*0.62*(0.4+0.6*ex)
    return v
def frames_plan():
    plan=[];start=0
    for i,sh in enumerate(SHOTS):
        sh['start']=start;start+=sh['n']-(XF if i<len(SHOTS)-1 else 0)
    total=start;return total
TOTAL=frames_plan()
def render(idx,W,H):
    gt=idx/TOTAL
    acts=[(sh,(idx-sh['start'])/(sh['n']-1)) for sh in SHOTS if sh['start']<=idx<sh['start']+sh['n']]
    if len(acts)==1: v=shot_frame(acts[0][0],acts[0][1],W,H,gt)
    else:
        (a,ta),(b,tb)=acts;k=(idx-b['start']+1)/(XF+1);k=ease(k)
        va=shot_frame(a,ta,W,H,gt);vb=shot_frame(b,tb,W,H,gt)
        dip=1-0.45*math.sin(math.pi*k)
        v=(va*(1-k)+vb*k)*dip
    v=v*vignette(W,H)
    v=np.clip(v,0,1)
    return (v*255+0.5).astype(np.uint8)
def job(args):
    idx,kind=args
    W,H={'p':(720,1280),'l':(1440,810),'P':(1080,1920),'L':(1920,1080)}[kind]
    hi=kind in 'PL';kind={'P':'ph','L':'lh'}.get(kind,kind)
    img=render(idx,W,H)
    d=f'{OUT}/{kind}';os.makedirs(d,exist_ok=True)
    cv2.imwrite(f'{d}/{idx:03d}.webp',img[:,:,::-1],[cv2.IMWRITE_WEBP_QUALITY,(74 if hi else 76) if kind[0]=='p' else (70 if hi else 72)])
    from PIL import Image
    Image.fromarray(img).save(f'{d}/{idx:03d}.avif',quality=(50 if hi else 52) if kind[0]=='p' else (46 if hi else 48),speed=6)
    return idx
if __name__=='__main__':
    only=sys.argv[2] if len(sys.argv)>2 else 'plPL'
    jobs=[(i,k) for k in only for i in range(TOTAL)]
    with ProcessPoolExecutor(int(os.environ.get('JOBS','6'))) as ex: list(ex.map(job,jobs,chunksize=4))
    json.dump({'count':TOTAL,'p':{'w':720,'h':1280},'l':{'w':1440,'h':810},'ph':{'w':1080,'h':1920},'lh':{'w':1920,'h':1080},'safe':SAFE,'formats':['avif','webp'],'shots':[{k:s[k] for k in ('s','n','start')} for s in SHOTS]},open(f'{OUT}/manifest.json','w'))
    print('frames',TOTAL)
