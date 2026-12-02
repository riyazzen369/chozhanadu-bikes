import sys,glob,os
from rembg import new_session, remove
from PIL import Image
model=sys.argv[1]
s=new_session(model)
for f in sorted(glob.glob("src/*.jpg")):
    n=os.path.basename(f)[:-4]
    out=f"masks/{n}.{model}.png"
    if os.path.exists(out): continue
    im=Image.open(f).convert("RGB")
    m=remove(im,session=s,only_mask=True)
    m.save(out); print(n,flush=True)
