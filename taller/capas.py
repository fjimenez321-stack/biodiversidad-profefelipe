from escul import *
import math,random
random.seed(11);W,H=1600,560
sp={n:cv2.imread(f'out/{n}.png',-1) for n in('araucaria','quillay','belloto','peumo','helecho')}
def pega(C,i,x,y,h,bruma,k): # x centro, y base
    s=h/i.shape[0];j=cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA).astype(np.float32);a=j[...,3:]/255;c=j[...,:3]*(1-k)+np.array(bruma[::-1],np.float32)*k
    x0=int(x-j.shape[1]/2);y0=int(y-j.shape[0]);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+j.shape[1]),min(H,y0+j.shape[0])
    if X1<=X0 or Y1<=Y0:return
    # sombra en el suelo
    sh=np.zeros((H,W),np.float32);cv2.ellipse(sh,(int(x+h*.10),int(y-2)),(int(j.shape[1]*.36),max(2,int(h*.04))),0,0,360,1,-1);sh=cv2.GaussianBlur(sh,(0,0),max(1.5,h*.022))*.4*(C[...,3]/255);C[...,:3]*=1-sh[...,None]
    a=a[Y0-y0:Y1-y0,X0-x0:X1-x0];c=c[Y0-y0:Y1-y0,X0-x0:X1-x0];d=C[Y0:Y1,X0:X1];al=d[...,3:]/255;na=a+al*(1-a);d[...,:3]=(c*a+d[...,:3]*al*(1-a))/np.maximum(na,1e-4);d[...,3:]=na*255
f1=lambda x:150+40*math.sin(x/190+.4)+24*math.sin(x/83)
f2=lambda x:170-55*math.sin(x/250+.2)-18*math.sin(x/97+1)
f3=lambda x:190+50*math.sin(x/270+1.3)+14*math.sin(x/110)
f4=lambda x:210-34*math.sin(x/300+.6)+10*math.sin(x/90)
pt=lambda f:'M-40 700L'+'L'.join(f'{x} {f(x):.0f}' for x in range(-40,1660,10))+'L1640 700Z'
def capa(pg,t):
    return esculpe(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{t}</svg>','fondo',W,pg,True)[...,[2,1,0,3]].astype(np.float32)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page()
    # 1 cordillera
    t='';nv=''
    for x,y,a in[(180,210,260),(1480,190,280),(520,150,270),(1180,140,300),(850,60,330),(330,250,200),(1020,240,190),(700,240,170)]:
        t+=f'<path d="M{x-a*1.5:.0f} 640Q{x-a*.55:.0f} {y+a*.62:.0f} {x} {y}Q{x+a*.5:.0f} {y+a*.5:.0f} {x+a*1.5:.0f} 640Z" fill="#8dbd96"/>'
        s=a*.23;t+=f'<path d="M{x} {y-1}Q{x+s*.42} {y+s*.95} {x+s*.72} {y+s*1.35}L{x+s*.3} {y+s*1.12}L{x+s*.08} {y+s*1.62}L{x-s*.22} {y+s*1.15}L{x-s*.66} {y+s*1.5}Q{x-s*.4} {y+s*.85} {x} {y-1}Z" fill="#f1f7ea"/>'
    C=capa(pg,t);C[...,:3]=C[...,:3]*.62+np.array([190,224,200])*.38;cv2.imwrite('c1.png',C)
    def bosque(f,col,n,hs,br,k,esp,sal):
        C=capa(pg,f'<path d="{pt(f)}" fill="{col}"/>');T=[]
        for i in range(n):
            x=(i+random.random()*.9)*W/n;d=random.random()**1.2;T.append((f(x)+6+d*sal,x,random.choice(esp),(hs[0]+(hs[1]-hs[0])*random.random())*(1+d*.5)))
        for y,x,n_,h in sorted(T):pega(C,sp[n_],x,y,h,br,k)
        return C
    C=bosque(f2,'#69a86f',46,(48,84),(150,196,140),.42,['araucaria','araucaria','quillay','belloto'],150);cv2.imwrite('c2.png',C)
    C=bosque(f3,'#357a4d',26,(105,185),(70,132,88),.22,['araucaria','araucaria','belloto','peumo'],110);cv2.imwrite('c3.png',C)
    t=f'<path d="{pt(f4)}" fill="#1c4a30"/>'
    for i in range(26):
        x=random.uniform(0,W);y=f4(x)+random.uniform(6,60);r=random.uniform(12,38);t+=f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{r:.0f}" ry="{r*.62:.0f}" fill="{random.choice(["#5d6b58","#4c5a4b","#6c7763","#3c6b3e"])}"/>'
    C=capa(pg,t)
    for i in range(17):
        x=random.uniform(0,W);pega(C,sp['helecho'],x,f4(x)+random.uniform(18,70),random.uniform(70,130),(20,60,38),.12)
    v=np.clip((np.arange(H)-270)/170,0,1)[:,None,None];C[...,:3]=C[...,:3]*(1-v)+np.array([30,43,14])*v;cv2.imwrite('c4.png',C[:470])
    b.close()
