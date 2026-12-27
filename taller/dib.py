import math,random,glob,shutil,os
R='/home/claude/biodiversidad-profefelipe/'
# src/ (aquí: dibujos/) trae los SVG de origen. El fruto del belloto es belloto-fruto.
def w(n,vb,s):open(f'src/{n}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{s}</svg>')
P=lambda d,f,**k:f'<path d="{d}" fill="{f}"'+''.join(f' {a}="{b}"' for a,b in k.items())+'/>'
S=lambda d,c,a:f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{a}" stroke-linecap="round"/>'
E=lambda x,y,a,b,f,r=0:f'<ellipse cx="{x}" cy="{y}" rx="{a}" ry="{b}" fill="{f}" transform="rotate({r} {x} {y})"/>'
# pudú
G=lambda x,y,t:f'<g transform="translate({x} {y})">{t}</g>'
w('pudu','40 30 180 180',
 P('M88 132C98 128 106 138 104 150C102 162 101 172 101 182L100 198H90L90 180C88 164 82 146 88 132Z','#5f3820')+P('M126 132C134 128 142 136 141 148C140 160 139 172 138 184L137 198H128L128 182C127 166 122 146 126 132Z','#5f3820')
 +P('M90 196H101L102 206H88Z','#2a1c14')+P('M127 196H138L139 206H126Z','#2a1c14')
 +G(0,17,E(51,116,7,11,'#7d4627',20)
 +P('M50 120C48 96 72 84 102 84C126 84 142 88 154 94C168 102 168 120 160 136C152 150 134 157 110 157C80 158 54 148 50 120Z','#a2623a')
 +P('M78 150C100 158 130 156 150 142C146 154 130 160 110 160C96 160 84 157 78 150Z','#c99467'))
 +P('M51 136C49 118 70 108 90 118C106 128 102 150 92 162C86 170 84 178 83 186L82 200H69L69 186C66 176 54 160 51 136Z','#985a34')
 +P('M140 138C149 129 165 134 166 148C166 162 162 174 161 186L160 200H147L146 186C144 172 137 156 140 138Z','#985a34')
 +P('M68 196H82L83 206H66Z','#2f2017')+P('M147 196H160L161 206H145Z','#2f2017')
 +G(0,14,P('M130 104C138 90 148 74 160 62C176 62 186 78 184 90C181 110 174 130 158 140C142 140 126 124 130 104Z','#a2623a')
 +P('M168 92C178 96 182 94 184 90C181 108 175 124 166 134C164 120 164 104 168 92Z','#d0a076')
 +P('M170 50L166 30L175 47Z','#6d5240')+P('M180 48L184 28L187 49Z','#6d5240')
 +P('M157 62C156 48 170 43 184 49C196 55 206 66 213 76C217 83 212 89 204 90C192 92 180 95 170 91C160 86 157 74 157 62Z','#a9683f')
 +P('M186 84C194 80 206 80 213 80C215 86 210 90 204 90C197 92 191 92 186 84Z','#d6a983')
 +E(191,67,8.5,7.5,'#c48b5f',20)
 +P('M162 62C148 60 138 46 140 32C156 32 170 44 172 58Z','#8a5130')+P('M161 57C152 54 145 45 145 37C155 39 164 47 166 55Z','#dcb196')
 +E(191,67,5,5.4,'#140d0a')+'<circle cx="193" cy="65" r="1.6" fill="#fff"/>'
 +E(211.5,78,4.6,4,'#1d1412',25)+S('M209 86C203 88 197 87 193 85','#5a3520',1.3)))
# cóndor volando: plumas una a una
random.seed(4)
def ala():
    o=''
    def pl(x,y,a,L,an,c):
        dx,dy=math.cos(a),math.sin(a);nx,ny=-dy,dx
        p=lambda t,s:f'{x+dx*L*t+nx*an*s:.1f} {y+dy*L*t+ny*an*s:.1f}'
        return P(f'M{p(0,-.5)}C{p(.4,-1)} {p(.8,-1)} {p(1,-.1)}C{p(.96,.6)} {p(.5,1)} {p(0,.6)}Z',c)
    for i in range(9): # secundarias
        x=136-i*10.5;o+=pl(x,60-i*.9,math.pi/2+.06+i*.045,37+math.sin(i/8*3.1)*3,6.8,['#1c1f25','#23262d'][i%2])
    for i in range(8): # primarias
        k=i/7;o+=pl(48-3*k,55-6*k,math.pi*(.66+.40*k),(36+14*math.sin(k*2.6)),5.2,['#17191f','#22252c'][i%2])
    for i in range(10):
        x=140-i*9.6;o+=pl(x,57-i*.9,math.pi/2+.05+i*.05,23,6.4,['#eef1f4','#d9dfe5'][i%2])
    o+=P('M150 50C122 40 84 38 52 44C42 46 38 52 44 57C60 60 100 62 150 72Z','#1f2229')
    return o
A=ala()
t=''.join(P(f'M{146+i*1.6:.1f} 96C{143+i*5} 108 {141+i*7} 124 {142+i*8} 134C{147+i*8} 138 {153+i*8} 137 {156+i*8} 133C{157+i*6} 118 {154+i*3} 106 {153+i*1.4:.1f} 96Z',['#1a1c22','#24272e'][i%2]) for i in(-2,2,-1,1,0))
w('condor-volando','0 0 300 150',A+f'<g transform="matrix(-1 0 0 1 300 0)">{A}</g>'+t+P('M133 60C136 46 164 46 167 60C172 78 168 98 160 108C154 112 146 112 140 108C132 98 128 78 133 60Z','#1d2026')
 +E(150,48,17,8.5,'#fbfbf8')+E(143,46,7,5,'#fff')+E(157,46,7,5,'#fff')
 +P('M141 44C140 30 145 22 150 22C155 22 160 30 159 44C156 48 144 48 141 44Z','#b0695f')+P('M146 26C147 17 149 12 150 10C151 12 153 17 154 26C152 28 148 28 146 26Z','#efe3c8')+E(150,33,3,6,'#7c423e')+E(144.6,33,1.3,1.6,'#120d0c')+E(155.4,33,1.3,1.6,'#120d0c'))
# copihue
L='M112 46C84 50 66 88 60 134C57 156 48 172 38 184C62 190 88 176 102 146C112 120 116 80 112 46Z'
m='<g transform="matrix(-1 0 0 1 224 0)">'
dots=lambda:''.join(E(round(112+random.uniform(-13,13),1),round(random.uniform(120,182),1),1.5,1.9,'#f2a3b8') for _ in range(26))
w('copihue','0 0 204 206',S('M12 28C62 6 122 10 160 34','#4a6b3a',5.5)+P('M26 20C36 52 76 68 106 48C96 22 60 8 26 20Z','#3f8c55')+S('M28 22C52 34 78 42 102 47','#9ccf9a',1.8)+P('M150 32C188 18 206 48 198 82C168 84 148 62 150 32Z','#2f7446')+S('M152 34C168 48 184 64 196 80','#86bd88',1.8)
 +S('M118 16C120 28 116 38 112 48','#4a7a42',6.5)+''.join(S(f'M112 150C{112+d*.5} 172 {112+d} 184 {112+d} 196','#f3e3c0',2.2)+E(112+d,198,2.4,4,'#e9b53a') for d in(-13,13,-5,5))
 +P(L,'#9c1740')+m+P(L,'#a81a47')+'</g>'+P('M112 44C88 58 78 112 88 156C93 176 104 190 112 200C120 190 131 176 136 156C146 112 136 58 112 44Z','#d32c5b')+dots()+S('M112 60C109 100 109 140 112 178','#f08aa5',2.2)+E(112,46,9,6,'#5a8a4a'))
# araucaria: ramas en pisos, cada una como cuerda escamosa
o=P('M93 213C95 150 96 90 97 24H103C104 90 106 150 109 213Z','#75523b')
for y in range(60,212,7):o+=S(f'M{94.5-(y-60)*.012:.1f} {y}Q101 {y+4} {106+(y-60)*.012:.1f} {y-1}','#523626',1.5)
random.seed(3)
def rama(y,a,r,sube,g):
    t='';x=100+a*r;cx=100+a*r*.62;cy=y+15;ye=y-sube
    c=random.choice(['#1f5a3a','#266544','#2f7549']);t+=S(f'M100 {y}Q{cx:.0f} {cy:.0f} {x:.0f} {ye:.0f}',c,g)
    n=max(4,int(abs(a)*r/6))
    for i in range(1,n+1):
        u=.18+.82*i/n;qx=(1-u)**2*100+2*u*(1-u)*cx+u*u*x;qy=(1-u)**2*y+2*u*(1-u)*cy+u*u*ye
        for q in(1,-1):t+=P(f'M{qx-3:.1f} {qy:.1f}L{qx+math.copysign(3.4,a):.1f} {qy+q*(g*.5+3.2):.1f}L{qx+3:.1f} {qy:.1f}Z','#2b6b43' if q>0 else '#5aa86c')
    return t
for y,r,sb in [(92,86,13),(72,84,16),(52,74,17),(35,56,16),(21,34,12)]:
    for a in(-.45,.45,-.75,.75,-1,1):o+=rama(y+(1-abs(a))*5,a,r,sb*(.55+.45*abs(a)),7.5)
o+=rama(14,-.4,24,8,6)+rama(14,.4,24,8,6)+E(100,12,5,7,'#4d9a60')
w('araucaria','10 0 180 214',o)
def mezcla(a,b,k):
    a=[int(a[i:i+2],16) for i in(1,3,5)];b=[int(b[i:i+2],16) for i in(1,3,5)];return '#'+''.join(f'{int(p+(q-p)*max(0,min(1,k))):02x}' for p,q in zip(a,b))
RF=random.Random(8)
def arbol(n,tr,osc,med,cla,fr=None,alto=0,hl=(9,4),sem=1,base=250):
    random.seed(sem);t2=mezcla(tr,'#000000',.3)
    o=P('M80 250C92 238 91 190 92 128H110C111 190 112 236 126 250C116 247 110 250 103 249C96 251 88 246 80 250Z',tr)
    o+=S('M99 170C88 152 72 140 58 126',tr,8)+S('M103 164C114 148 128 138 144 124',tr,7.5)+S('M101 150C100 130 98 110 96 90',tr,9)
    for i in range(16):
        y=random.uniform(150,240);x=random.uniform(93,108);o+=S(f'M{x:.1f} {y:.1f}q{random.uniform(-2,2):.1f} 9 {random.uniform(-1,1):.1f} 18',t2,1.3)
    B=[(100,62-alto,44),(62,84,36),(140,84,36),(40,112,27),(160,112,27),(100,104,40),(74,126,27),(128,126,27),(78,48,30),(124,48,30)]
    ch=[]
    for x,y,r in B:
        for _ in range(9):
            a=random.uniform(0,6.28);q=math.sqrt(random.uniform(.05,.85))*r;ch.append((x+math.cos(a)*q,y+math.sin(a)*q*.9,r*random.uniform(.36,.5)))
    for x,y,r in B:o+=f'<circle cx="{x}" cy="{y}" r="{r*.6:.1f}" fill="{osc}"/>'
    ch.sort(key=lambda c:-c[1]+random.uniform(-14,14))
    for x,y,r in ch:
        prof=(y-20)/130
        for i in range(24):
            a=random.uniform(0,6.28);q=math.sqrt(i/24)*r*1.12;lx=x+math.cos(a)*q;ly=y+math.sin(a)*q
            luz=.5-.42*(math.sin(a)*q/r)-.3*(math.cos(a)*q/r)-.34*(prof-.5)+random.uniform(-.13,.13)
            c=mezcla(osc,med,luz*2) if luz<.5 else mezcla(med,cla,luz*2-1)
            g=random.uniform(-60,60);L,h=hl;s=random.uniform(.8,1.15);L*=s;h*=s
            o+=f'<path d="M{-L:.1f} 0Q0 {-h*1.5:.1f} {L:.1f} 0Q0 {h*1.5:.1f} {-L:.1f} 0Z" transform="translate({lx:.1f} {ly:.1f}) rotate({g:.0f})" fill="{c}"/>'
        if fr and RF.random()<fr[1]*.45:
            for _ in range(2):o+=E(round(x+RF.uniform(-r,r)*.6,1),round(y+RF.uniform(-r,r)*.6,1),fr[2],fr[2]*1.25,fr[0])
    w(n,'0 0 200 250',o)
arbol('quillay','#5b4a3d','#3d6a2a','#74a544','#b9d874',sem=2)
arbol('peumo','#8a6a4c','#133d25','#2b6d3d','#63a457',('#d63a35',.6,3),0,sem=5)
arbol('peumo-seco','#8a6a4c','#5a3517','#9a6632','#d3a25c',None,0,sem=5)
arbol('belloto','#93958c','#1c4a27','#3b7d3f','#7fb75a',None,4,(11,5.6),sem=9)

def fronda(x0,y0,an,L,curv,c1,c2,N=22,an0=.30):
    t='';pts=[]
    for i in range(41):
        u=i/40;th=an+curv*u;pts.append((x0,y0,th));x0+=math.cos(th)*L/40;y0+=math.sin(th)*L/40
    for i in range(3,N+1):
        u=i/N;x,y,th=pts[int(u*40)];l=L*an0*math.sin(math.pi*min(1,.14+u*.84))**.8+2
        for d in(-1,1):
            f=th+d*(1.25-.35*u);ex,ey=x+math.cos(f)*l,y+math.sin(f)*l;nx,ny=-math.sin(f)*l*.15,math.cos(f)*l*.15
            t+=P(f'M{x:.1f} {y:.1f}Q{(x+ex)/2+nx:.1f} {(y+ey)/2+ny:.1f} {ex:.1f} {ey:.1f}Q{(x+ex)/2-nx:.1f} {(y+ey)/2-ny:.1f} {x:.1f} {y:.1f}Z',c1 if d<0 else c2)
    return t+S('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b,_ in pts),'#7a8a45',max(1.6,L*.014))
import re
vb=re.search('viewBox="([^"]+)"',open('src/helecho.svg').read()).group(1);X,Y,Wd,Hg=map(float,vb.split());bx,by=X+Wd/2,Y+Hg
t=''
for a,l,cv in[(-2.6,.5,.4),(-.54,.5,-.4),(-2.2,.68,.35),(-.94,.68,-.35),(-1.95,.9,.25),(-1.2,.9,-.25),(-1.57,.93,.12)]:t+=fronda(bx,by,a,Hg*l*.86,-cv,'#2f7d45','#4f9f55',18,.17)
w('helecho',vb,t)
w('fronda','-60 -20 400 540',fronda(120,518,-1.85,530,.75,'#2c7844','#4c9d54',26,.25))

w('casa','320 176 70 54','<path d="M330 228v-28h48v28Z" fill="#f1ede0"/><path d="M322 203L354 179 386 203Z" fill="#b23a3f"/><path d="M348 228v-16h12v16Z" fill="#6b4a35"/><path d="M365 208h8v8h-8Z" fill="#7fb0c4"/>')
w('sol','0 0 100 100','<circle cx="50" cy="50" r="46" fill="#eda321"/>')
