# eigen testspel met de geheugenindeling van Pokémon FireRed (1.0); bouwt voort op pkrom.py, alles verzonnen
import runpy,struct
g=runpy.run_path("pkrom.py"); R=g["R"]; p32,leg,lz,pal,T,mon,G,VOLG=[g[k] for k in("p32","leg","lz","pal","T","mon","G","VOLG")]
import sys
R[0xAC:0xB0]=b'BPRE'; R[0xBD]=(-(0x19+sum(R[0xA0:0xBD])))&255
K=0x3F089C; tl=[bytes([c|c<<4]*32) for c in range(6)]; half=b''.join(bytes([0x11,0x11,0x22,0x22]) for _ in range(8)); gf=lz(b''.join(tl)+half); assert len(gf)<0xD00; R[K-0x1280:K-0x1280+len(gf)]=gf
R[K-0x15C0:K-0x15C0+160]=pal(([(0,0,0),(70,120,210),(110,190,110),(230,200,110),(210,80,80),(250,250,250)]+[(255,0,255)]*10)+([(0,0,0),(140,110,200),(240,140,60),(230,200,110),(210,80,80),(250,250,250)]+[(255,0,255)]*10)*4)
def lz2(d):
    o=bytearray([0x10,len(d)&255,len(d)>>8&255,len(d)>>16]); i=0
    while i<len(d):
        f=len(o); o.append(0)
        for b in range(8):
            if i>=len(d): break
            best=(0,0)
            for q in range(1,min(i,1024)+1):
                n=0
                while n<18 and i+n<len(d) and d[i+n]==d[i+n-q]: n+=1
                if n>best[0]: best=(n,q)
                if n==18: break
            n,q=best
            if n>=3: o[f]|=0x80>>b; o+=bytes([(n-3)<<4|(q-1)>>8,(q-1)&255]); i+=n
            else: o.append(d[i]); i+=1
    while len(o)%4:o.append(0)
    return bytes(o)
def tm(f): return lz2(b''.join(struct.pack('<H',f(x,y)) for y in range(20) for x in range(30)))
for k,(o,m) in enumerate(((0,0x260),(0x260,0x110),(0x370,0xE4),(0x454,0x11C))):
    land={0:lambda x,y:4<=x<26 and 4<=y<19 and (x+y)%7<4,1:lambda x,y:5<x<12 and 5<y<9,2:lambda x,y:10<x<15 and 8<y<12,3:lambda x,y:12<x<20 and 6<y<10}[k]; b=tm(lambda x,y:(2 if land(x,y) else 1)|(0x1000 if k else 0)); print(k,len(b),m); assert len(b)<=m; R[K+o:K+o+m]=b+bytes(m-len(b))
for i in range(109): p32(K+0x1410+4*i,G+leg(T('Gebied '+str(88+i),14)))
def sec(s,x,y,w,h): struct.pack_into('<HH',R,K+0x15C4+4*(s-88),x,y); struct.pack_into('<HH',R,K+0x18DC+4*(s-88),w,h)
sec(88,4,11,1,1); sec(103,5,3,4,1); sec(143,1,8,1,1)
lay=lambda w,h:leg(struct.pack('<iiIIII',w,h,0,0,0,0)); kop=lambda L,s,t:struct.pack('<IIIIHHBBBBBBBB',G+L,0,0,0,0,0,s,0,0,t,0,0,0,0)
H=[kop(lay(80,20),103,3),kop(lay(30,30),127,4),kop(lay(20,20),143,1),kop(lay(10,10),134,8)]; p=[G+leg(h) for h in H]; p32(K-0x9E1F4,G+leg(struct.pack('<4I',*p)))
def beeld(team,h,num,pos,esc,bd,vang,dex):
    e=bytearray(0x40000); e[0x24029]=len(team)
    for i,t in enumerate(team): e[0x24284+100*i:0x24284+100*i+100]=t
    e[0x36DFC:0x36DFC+28]=H[h]; s1=0x25600; s2=0x24600; struct.pack_into('<hh',e,s1,*pos); e[s1+4]=0; e[s1+5]=num; struct.pack_into('<bbbbhh',e,s1+0x24,0,esc[0],0,0,esc[1],esc[2])
    for i in bd: f=0x820+i; e[s1+0xEE0+(f>>3)]|=1<<(f&7)
    struct.pack_into('<I',e,s2+0xF20,0x1234ABCD); struct.pack_into('<I',e,s1+0x1200+44,vang^0x1234ABCD)
    for i in range(dex): e[s2+0x28+i//8]|=1<<(i%8)
    return e
A=[mon(4,'Vlammetje',9,20,28,777),mon(25,'VONK',7,11,22,4321)]
R[0x800000:0x840000]=beeld(A,0,0,(50,5),(0,0,0),[0],3,5); R[0x880000:0x8C0000]=beeld(A,1,1,(4,4),(0,70,3),[0,1],6,8); R[0x8C0000:0x900000]=beeld(A+[mon(130,'GROOT',40,99,150,99)],2,2,(5,5),(0,0,0),[0,1,2,3,4],30,44)
R[0x840000:0x848000]=bytes(0x8000); struct.pack_into('<II',R,0x840000+0x5008,0x2025600,0x2024600)
open('/tmp/w/testfr.gba','wb').write(R)
