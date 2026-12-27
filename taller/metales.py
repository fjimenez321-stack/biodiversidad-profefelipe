import re
from escul import *
from PIL import Image
R='/home/claude/biodiversidad-profefelipe/';s=open(R+'metales/index.html').read();sv=[m for m in re.finditer(r'<svg.*?</svg>',s,re.S)]
G=[m for m in sv if 'viewBox="0 0 120 110"' in m[0]];C=[m for m in sv if 'class="corte"' in m[0]][0]
os.makedirs(R+'metales/arte',exist_ok=True);rep=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page()
    for m,n in zip(G,('lechuga','zanahoria','tomate')):
        i=esculpe(m[0],n if n!='tomate' else 'fruto',420,pg);im=Image.fromarray(i);im.thumbnail((300,300),Image.LANCZOS);im.save(R+f'metales/arte/{n}.webp',quality=82,method=6);rep.append((m[0],f'<img src="arte/{n}.webp" alt="" width="{im.width}" height="{im.height}">'))
    t=C[0];mot=re.search(r'<g class="motas".*?</g>',t,re.S)[0];num=t[t.index('<g font-family'):t.rindex('</svg>')]
    base=t.replace(mot,'').replace(num,'').replace(' rx="6"','')
    # animales sobre fondo: fondo en modo paisaje, animales aparte
    k=base.index('<g transform="translate(352');vb='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 400">'
    f=esculpe(base[:k]+'</svg>','fondo',1200,pg,True).astype(np.float32);an=esculpe(vb+base[k:base.rindex('</svg>')]+'</svg>','ranita',1200,pg).astype(np.float32)
    a=an[...,3:]/255;sh=cv2.GaussianBlur(np.roll(an[...,3],(9,5),(0,1)),(0,0),7)[...,None]/255*.35;o=f[...,:3]*(1-sh)*(1-a)+an[...,:3]*a
    Image.fromarray(o.clip(0,255).astype(np.uint8)).save(R+'metales/arte/rio.webp',quality=78,method=6)
    ini=t[:t.index('>')+1];rep.append((t,ini+'<image href="arte/rio.webp" width="720" height="400"/>'+mot+num+'</svg>'))
    b.close()
for a,c in rep:assert s.count(a)==1;s=s.replace(a,c)
open(R+'metales/index.html','w').write(s)
