import re,cv2,os
from escul import *
R='/home/claude/biodiversidad-profefelipe/'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);pg=b.new_page()
    for f in ['belloto','quillay','peumo','peumo2','martin-pescador','pudu','condor','ranita']:
        s=open('esc/'+f.replace('2','')+'.html').read();i=s.index('id="escena"');i=s.rindex('<svg',0,i);j=s.index('</svg>',i);S=s[i:j];vb=re.search('viewBox="([^"]+)"',S).group(1)
        body=S[S.index('>')+1:]
        k=min(m.start() for m in re.finditer(r'<g class="|<g transform|<path class',body))
        t=body[:k]
        if f=='condor':t+='<path d="M0 250V140L40 132 92 150 104 190 128 250Z" fill="#5e5245"/><path d="M0 250V170L30 160 70 178 84 250Z" fill="#6d6052"/>'
        if f=='peumo2':t=re.search(r'<g class="suelo-seco">(.*?)</g>',S,re.S).group(1)
        t=t.replace('#8fc3e6','#8fc6d8').replace('#7189a3','#6f8f8c')
        img=esculpe(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{t}</svg>','fondo',960,pg,True);cv2.imwrite(f'fon/{f}.png',img[...,[2,1,0]])
    b.close()
