# Maakt geovormen.js en geofeiten.js uit de databestanden van Wegwijs geografie (map D). Alleen nodig als die gegevens veranderen.
import json,math
D='/tmp/geo/';J=lambda f:json.load(open(D+f+'.json'))
def dp(P,t):
    n=len(P)
    if n<4:return P
    k=[0]*n;k[0]=k[-1]=1;S=[(0,n-1)]
    while S:
        a,b=S.pop();ax,ay=P[a];bx,by=P[b];dx,dy=bx-ax,by-ay;l=dx*dx+dy*dy;m=0;im=-1
        for i in range(a+1,b):
            x,y=P[i]
            u=max(0,min(1,((x-ax)*dx+(y-ay)*dy)/l)) if l else 0
            d=(ax+u*dx-x)**2+(ay+u*dy-y)**2
            if d>m:m=d;im=i
        if m>t*t:k[im]=1;S+= [(a,im),(im,b)]
    return [p for p,z in zip(P,k) if z]
def ring(r,q,t,Q,gesl,klein=0):
    x=y=0;P=[]
    for i in range(0,len(r),2):
        x+=r[i];y+=r[i+1];P.append((x/q,y/q))
    if gesl:
        # begin en verste punt vasthouden, zodat een gesloten rand niet instort
        w=max(p[0] for p in P)-min(p[0] for p in P);h=max(p[1] for p in P)-min(p[1] for p in P)
        if max(w,h)<klein:return None
        j=max(range(len(P)),key=lambda i:(P[i][0]-P[0][0])**2+(P[i][1]-P[0][1])**2)
        P=dp(P[:j+1],t)[:-1]+dp(P[j:]+[P[0]],t)[:-1]
        if len(P)<3:return None
    else:P=dp(P,t)
    o=[];px=py=0
    for a,b in P:
        X,Y=round(a*Q),round(b*Q)
        if o and X==px and Y==py:continue
        o+=[X-px,Y-py];px,py=X,Y
    return o
def vorm(row,q,Q,fr,mi,ma):
    b=row['b'];s=max(b[2]-b[0],b[3]-b[1]);t=max(mi,min(ma,s/fr));open_='l' in row
    R=row['l'] if open_ else [r for p in row['g'] for r in p]
    A=[ring(r,q,t,Q,not open_,min(s/60,.35)) for r in R];A=[a for a in A if a]
    if not A:A=[a for a in (ring(r,q,t/4,Q,not open_) for r in R) if a]
    return [row['b'],row['c'],A]
C=J('countries');W=J('world');N=J('nature');T={x['i']:x for x in J('subs')};Ci=J('cities')
land={r['i']:vorm(r,500,100,170,.012,.1) for r in W}
nat={r['i']:[r['t'],r['n'],r['e'],r.get('h',0)]+vorm(r,500,50,90,.04,.2) if (r.get('g') or r.get('l')) else [r['t'],r['n'],r['e'],r.get('h',0),r['b'],r['c'],[]] for r in N}
SL='NL BE DE FR IT ES US CA AU'.split();sub={}
for f in('EU','NA','OC'):
    for i,rows in J('sub-'+f):
        if i in SL:
            sub[i]={}
            for r in rows:
                u=next(u for u in T[i]['u'] if u[0]==r['i'])
                sub[i][r['i']]=[u[1],u[2],u[6] if len(u)>6 else '',u[7] if len(u)>7 else '']+vorm(r,2000,200,170,.005,.07)
dump=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
V=dump({'land':land,'nat':nat,'sub':sub})
open('/home/user/jasper-tv/geovormen.js','w').write('/* Vormen voor de geografiequiz, vereenvoudigd uit Natural Earth (publiek domein). Gemaakt uit de gegevens van Wegwijs geografie. Zie HERKOMST.md. */\n"use strict";const GEOV='+V+';\n')
F={}
for c in C:
    if not c['s']:continue
    r={'n':c['n'],'e':c['e'],'r':c['r'],'p':c['pop'],'o':c['opp']}
    if c.get('cap'):r['c']=c['cap'][:4]
    if c.get('cn'):r['cn']=1
    for a,b in(('cur','m'),('l','l'),('ex','x'),('buur','b')):
        if c.get(a):r[a if 0 else b]=c[a][:4]if a!='buur'else c[a]
    r['d']=c['tld'];r['t']=c['tel'];r['w']=1 if c['rij']=='L'else 0
    if c.get('jaar'):r['j']=c['jaar'];r['jt']=c.get('jt') or ''
    if c.get('top'):r['h']=c['top']
    s=[x for x in (c.get('nat')or[]) if x not in(c['n'],c['e'])][:2]
    if s:r['z']=s
    if c.get('hint'):r['i']=c['hint']
    F[c['i']]=r
# per land genoeg steden: de grootste acht, en alles boven 1,5 miljoen
import re
BEK=set(re.search(r'stad:new Set\("(.*?)"',open('/home/user/jasper-tv/geovragen.js').read())[1].split(';'))
S=[];tel={}
for x in sorted(Ci,key=lambda x:-x[5]):
    if x[0] not in F:continue
    tel[x[0]]=tel.get(x[0],0)+1
    if tel[x[0]]<=8 and x[5]>=20000 or x[5]>=1500000 or x[2] in BEK:S.append([x[0],x[1],x[2],round(x[3],2),round(x[4],2),round(x[5]/1000)])
open('/home/user/jasper-tv/geofeiten.js','w').write('/* Landen en steden voor de geografiequiz, uit de gegevens van Wegwijs geografie. Bronnen en licentie: HERKOMST.md. */\n"use strict";const GEOF={land:'+dump(F)+',\nstad:'+dump(S)+'};\n')
print(len(V),len(dump(land)),len(dump(nat)),len(dump(sub)),len(dump(F)),len(S),sum(len(a)//2 for l in land.values() for a in l[2]))
print([(k,len(v)) for k,v in sub.items()]);print(sorted(set(x['b'][0]for x in W))[-3:],[ (x['i'],x['b']) for x in W if x['i'] in('FR','US','RU','NZ','FJ','NL','ES','NO')])
