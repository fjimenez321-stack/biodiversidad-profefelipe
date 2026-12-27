import sys,os,json,base64,io,glob
import numpy as np,cv2
from playwright.sync_api import sync_playwright
MAT=dict(piel=['pudu','degu','monito','perro','abeja'],pluma=['condor-volando','condor-posado','loica','macho','hembra','picada'],
 cera=['copihue','patagua','chequen','flor','fruto','belloto-fruto','casa','sol','frutos','pez','ranita','semilla'])
def mat(n):
    for k,v in MAT.items():
        if n in v:return k
    return 'hoja'
JS='''async([txt,M])=>{const d=document.createElement('div');d.innerHTML=txt;document.body.replaceChildren(d);const s=d.querySelector('svg');const vb=s.viewBox.baseVal;const k=M/Math.max(vb.width,vb.height);
const W=Math.round(vb.width*k),H=Math.round(vb.height*k);s.setAttribute('width',W);s.setAttribute('height',H);const out=[];
const els=[...s.querySelectorAll('path,circle,ellipse,rect,line,polygon')].filter(e=>!e.closest('defs,clipPath'));const c=document.createElement('canvas');const P=6;
for(const e of els){const cs=getComputedStyle(e);const m=s.getScreenCTM().inverse().multiply(e.getScreenCTM());
let p=new Path2D();const t=e.tagName,g=a=>+e.getAttribute(a)||0;if(t=='path')p=new Path2D(e.getAttribute('d'));else if(t=='circle')p.arc(g('cx'),g('cy'),g('r'),0,7);else if(t=='ellipse')p.ellipse(g('cx'),g('cy'),g('rx'),g('ry'),0,0,7);else if(t=='rect')p.rect(g('x'),g('y'),g('width'),g('height'));
const b=e.getBBox(),sw=cs.stroke!='none'?parseFloat(cs.strokeWidth):0;const pts=[[b.x-sw,b.y-sw],[b.x+b.width+sw,b.y-sw],[b.x-sw,b.y+b.height+sw],[b.x+b.width+sw,b.y+b.height+sw]].map(([x,y])=>[(m.a*x+m.c*y+m.e-vb.x)*k,(m.b*x+m.d*y+m.f-vb.y)*k]);
const x0=Math.floor(Math.min(...pts.map(q=>q[0])))-P,y0=Math.floor(Math.min(...pts.map(q=>q[1])))-P,x1=Math.ceil(Math.max(...pts.map(q=>q[0])))+P,y1=Math.ceil(Math.max(...pts.map(q=>q[1])))+P;
let op=1;for(let q=e;q&&q!==s;q=q.parentElement)op*=+getComputedStyle(q).opacity;
for(const modo of['fill','stroke']){const col=cs[modo];if(col=='none'||(modo=='stroke'&&!sw))continue;c.width=x1-x0;c.height=y1-y0;const x=c.getContext('2d');x.setTransform(k*m.a,k*m.b,k*m.c,k*m.d,k*(m.e-vb.x)-x0,k*(m.f-vb.y)-y0);x[modo+'Style']='#000';x.lineWidth=sw;x.lineCap=cs.strokeLinecap;x.lineJoin='round';x[modo](p);
out.push({x:x0,y:y0,c:col,o:op,s:modo=='stroke'?sw*k:0,png:c.toDataURL().slice(22)})}}
return {W,H,out}}'''
rng=np.random.default_rng(7);RU=rng.random((1400,1400)).astype(np.float32)
def infla(a):
    h,w=a.shape;k=min(1,260/max(h,w));s=cv2.resize(a,None,fx=k,fy=k,interpolation=cv2.INTER_AREA) if k<1 else a
    s=cv2.copyMakeBorder(s,2,2,2,2,cv2.BORDER_CONSTANT);m=(s>.5).astype(np.float32)
    # Poisson por pirámide
    lv=[m]
    while min(lv[-1].shape)>10:lv.append((cv2.resize(lv[-1],None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)>.5).astype(np.float32))
    u=np.zeros_like(lv[-1]);K=np.array([[0,.25,0],[.25,0,.25],[0,.25,0]],np.float32)
    for i,mm in enumerate(lv[::-1]):
        if u.shape!=mm.shape:u=cv2.resize(u,mm.shape[::-1])*4
        for _ in range(140 if i<2 else 70):u=(cv2.filter2D(u,-1,K,borderType=cv2.BORDER_CONSTANT)+1)*mm
    z=np.sqrt(u);z=z[2:-2,2:-2];z=cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)/k
    return cv2.GaussianBlur(np.maximum(z,0),(0,0),max(1.1,1.25/k))
def flujo(z,x,y,L):
    g=cv2.GaussianBlur(z,(0,0),max(2,.04*max(z.shape)));gx=cv2.Sobel(g,cv2.CV_32F,1,0);gy=cv2.Sobel(g,cv2.CV_32F,0,1)
    tx,ty=-gy,gx;s=np.where(tx*.94+ty*.34<0,-1,1);tx=tx*s+.0008;ty=ty*s+.0003;n=np.hypot(tx,ty)+1e-6;tx/=n;ty/=n
    h,w=z.shape;yy,xx=np.mgrid[0:h,0:w].astype(np.float32);ac=np.zeros_like(z)
    for d in(-1,1):
        px,py=xx.copy(),yy.copy()
        for i in range(L):
            ac+=cv2.remap(RU,(px+x+200)%1398,(py+y+200)%1398,cv2.INTER_LINEAR);px+=d*cv2.remap(tx,px,py,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);py+=d*cv2.remap(ty,px,py,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    ac/=2*L;return (ac-ac.mean())/(ac.std()+1e-6)
LUZ=np.array([-.46,-.62,.64]);LUZ/=np.linalg.norm(LUZ);HV=LUZ+[0,0,1];HV/=np.linalg.norm(HV)
def esculpe(txt,n,M,pg,fondo=False):
    d=pg.evaluate(JS,[txt,M]);H,W=d['H'],d['W'];C=np.zeros((H,W,3),np.float32);A=np.zeros((H,W),np.float32);m=mat(n)
    for e in d['out']:
        a=cv2.imdecode(np.frombuffer(base64.b64decode(e['png']),np.uint8),-1)[...,3].astype(np.float32)/255
        if a.max()<.05:continue
        col=np.array([float(v) for v in e['c'][e['c'].index('(')+1:-1].split(',')][:3],np.float32)/255;col=np.power(col,2.2)
        x,y=e['x'],e['y']
        if fondo:
            X0,Y0,X1,Y1=max(x,0),max(y,0),min(x+a.shape[1],W),min(y+a.shape[0],H);a=a[Y0-y:Y1-y,X0-x:X1-x]
            if a.shape[0]*a.shape[1]>.9*W*H and a.mean()>.97: # cielo: degradado
                v=np.linspace(1.12,.92,H)[:,None,None]*np.ones((1,W,1))+.10*np.exp(-((np.mgrid[0:H,0:W][1]-W*.25)**2+(np.mgrid[0:H,0:W][0])**2)/(W*.35)**2)[...,None];C=(col*v).astype(np.float32);A[:]=1;continue
            pi=int(M*.3);bd=[pi if Y0==0 else 0,pi if Y1==H else 0,pi if X0==0 else 0,pi if X1==W else 0]
            z=infla(cv2.copyMakeBorder(a,*bd,cv2.BORDER_REPLICATE));z=z[bd[0]:z.shape[0]-bd[1],bd[2]:z.shape[1]-bd[3]].copy();x,y=X0,Y0
        else:z=infla(a)
        g=max(a.shape);zm=z.max()+1e-6;chico=np.sqrt((a>.5).sum())<M*.03;lumin=col.mean()
        gx=cv2.Sobel(z,cv2.CV_32F,1,0)/8;gy=cv2.Sobel(z,cv2.CV_32F,0,1)/8
        tex=0
        if not chico:
            tex=flujo(z,x,y,9 if m!='cera' else 5)
            if m in('piel','pluma'):
                gx+=cv2.Sobel(tex,cv2.CV_32F,1,0)*.05;gy+=cv2.Sobel(tex,cv2.CV_32F,0,1)*.05
                if m=='piel' and not e['s']: # borde peludo
                    a=np.clip(cv2.GaussianBlur(a,(0,0),1.3)+tex*.13*(z<zm*.35)*(cv2.GaussianBlur(a,(0,0),1.3)>.12),0,1);a=np.clip((a-.38)*4.2,0,1)
        q=1.15 if not chico else .9;N=np.dstack([-gx*q,-gy*q,np.ones_like(z)]);N/=np.linalg.norm(N,axis=2,keepdims=True)
        dl=N@LUZ;key=np.clip(dl*.8+.2,0,1)**1.25;cie=.5-.5*N[...,1];reb=np.clip(N[...,1],0,1)*np.clip(N[...,0]*.5+.6,0,1)
        t=(1+ {'piel':.16,'pluma':.1,'cera':.035,'hoja':.07}[m]*np.asarray(tex))
        c=col*(key[...,None]*np.array([1.34,1.25,1.08])+cie[...,None]*np.array([.20,.27,.34])*1.0+reb[...,None]*np.array([.16,.2,.08])+.10)*np.asarray(t)[...,None] if np.ndim(t) else col*(key[...,None]*np.array([1.34,1.25,1.08])+cie[...,None]*np.array([.20,.27,.34])+reb[...,None]*np.array([.16,.2,.08])+.10)
        br={'piel':(18,.05),'pluma':(24,.07),'cera':(46,.24),'hoja':(26,.09)}[m]
        if chico and lumin<.05:br=(60,.7)
        sp=np.clip(N@HV,0,1)**br[0]*br[1];c=c+sp[...,None]
        fr=np.clip(1-N[...,2],0,1)**2.2*np.clip(-N[...,1]*.6-N[...,0]*.4+.25,0,1)*.28;c=c+fr[...,None]*np.array([.8,1,.8])*(.25+col)
        # pegar con sombra sobre lo que hay debajo
        X0,Y0,X1,Y1=max(x,0),max(y,0),min(x+a.shape[1],W),min(y+a.shape[0],H)
        if X1<=X0 or Y1<=Y0:continue
        off=min(M*.012,2+zm*.16);sg=max(1.2,off*.8);P=int(off*4+4)
        sx0,sy0,sx1,sy1=max(x-P,0),max(y-P,0),min(x+a.shape[1]+P,W),min(y+a.shape[0]+P,H)
        big=cv2.copyMakeBorder(a,P,P,P,P,cv2.BORDER_CONSTANT);big=cv2.GaussianBlur(cv2.warpAffine(big,np.float32([[1,0,off*.55],[0,1,off]]),big.shape[::-1]),(0,0),sg)
        sh=big[sy0-y+P:sy1-y+P,sx0-x+P:sx1-x+P]*(.52 if not e['s'] or e['s']>5 else .25)*e['o'];C[sy0:sy1,sx0:sx1]*=(1-sh[...,None]*np.array([.95,.88,.8]))
        aa=(a*e['o'])[Y0-y:Y1-y,X0-x:X1-x][...,None];cc=c[Y0-y:Y1-y,X0-x:X1-x]
        C[Y0:Y1,X0:X1]=C[Y0:Y1,X0:X1]*(1-aa)+cc*aa;A[Y0:Y1,X0:X1]=A[Y0:Y1,X0:X1]*(1-aa[...,0])+aa[...,0]
    al=np.maximum(A,1e-4)[...,None];C=C/al;C=C/(1+np.maximum(C-.75,0)*.6)
    return (np.dstack([np.clip(C,0,1)**(1/2.2),A])*255+.5).astype(np.uint8)
if __name__=='__main__':
    os.makedirs('out',exist_ok=True);sel=sys.argv[1:]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page()
        for f in sorted(glob.glob('src/*.svg')):
            n=os.path.basename(f)[:-4]
            if n=='logo' or(sel and n not in sel):continue
            i=esculpe(open(f).read(),n,680,pg);cv2.imwrite(f'out/{n}.png',i[...,[2,1,0,3]])
        b.close()
