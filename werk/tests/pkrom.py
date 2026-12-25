# eigen testspel met de geheugenindeling van Pokémon Emerald; alle namen en plaatjes zijn verzonnen
import struct,random,json,os
os.makedirs('/tmp/w',exist_ok=True)
N=0x1000000; R=bytearray(N); p32=lambda a,v:struct.pack_into('<I',R,a,v&0xffffffff); G=0x8000000
def lz(d):
    o=bytearray([0x10,len(d)&255,len(d)>>8&255,len(d)>>16]); i=0
    while i<len(d):
        f=len(o); o.append(0)
        for b in range(8):
            if i>=len(d): break
            n=0
            if i>=1:
                while n<18 and i+n<len(d) and d[i+n]==d[i+n-1]: n+=1
            if n>=3: o[f]|=0x80>>b; o+=bytes([(n-3)<<4,0]); i+=n
            else: o.append(d[i]); i+=1
    while len(o)%4:o.append(0)
    return bytes(o)
CH={' ':0}; CH.update({chr(65+i):0xBB+i for i in range(26)}); CH.update({chr(97+i):0xD5+i for i in range(26)}); CH.update({str(i):0xA1+i for i in range(10)})
T=lambda s,n:bytes([CH[c] for c in s]+[0xFF]*(n-len(s)))
R[0xA0:0xAC]=b'TESTSPEL\0\0\0\0'; R[0xAC:0xB0]=b'BPEE'; R[0xB2]=0x96
R[0xBD]=(-(0x19+sum(R[0xA0:0xBD])))&255
# programma: kopieer geheugenbeeld; A drukken zet het tweede beeld klaar, B het derde
code=[]; lit=[]
def ldr(rd,v): code.append(('l',rd,v))
def lus(src,dst,n):
    ldr(0,src);ldr(1,dst);ldr(2,n); code.extend([0xE4903004,0xE4813004,0xE2522001,0x1AFFFFFB])
START=0x200; p32(0,0xEA000000|((START-8)>>2))
lus(G+0x800000,0x2000000,0x10000); lus(G+0x840000,0x3000000,0x1F00)
main=len(code); ldr(4,0x4000130); code.append(0xE1D450B0); code.append(0xE3150001); a_=len(code); code.append(None)
lus(G+0x880000,0x2000000,0x10000); a2=len(code); code[a_]=0x1A000000|(a2-a_-2); code.append(0xE3150002); b_=len(code); code.append(None); lus(G+0x8C0000,0x2000000,0x10000); b2=len(code); code[b_]=0x1A000000|(b2-b_-2)
code.append(0xEA000000|((main-len(code)-2)&0xFFFFFF)); L0=len(code); k=0
for i,c in enumerate(code):
    if isinstance(c,tuple): p32(START+4*(L0+k),c[2]); c=0xE59F0000|c[1]<<12|(4*(L0+k-i)-8); k+=1
    p32(START+4*i,c)
# tabellen
FR,PA,SH=0x30A18C,0x303678,0x304438; p32(0x128,G+FR);p32(0x130,G+PA);p32(0x134,G+SH); vrij=0x900000
def leg(b):
    global vrij; a=vrij; R[a:a+len(b)]=b; vrij+=(len(b)+3)&~3; return a
def pal(kl): return b''.join(struct.pack('<H',(r>>3)|(g>>3)<<5|(b>>3)<<10) for r,g,b in kl)
KL={1:(90,200,120),4:(240,130,60),25:(240,210,60),130:(80,130,240),255:(230,90,150),300:(170,120,230),412:(235,230,210)}
for s,(r,g,b) in KL.items():
    px=[[0]*64 for _ in range(64)]; q=14+s%12
    for y in range(64):
        for x in range(64):
            d=((x-32)/(q+6))**2+((y-36)/q)**2
            if d<1: px[y][x]=2 if d>.82 else 1
            if (x-24)**2+(y-30)**2<9 or (x-40)**2+(y-30)**2<9: px[y][x]=3
    t=bytearray()
    for ty in range(8):
        for tx in range(8):
            for y in range(8):
                for x in range(0,8,2): t.append(px[ty*8+y][tx*8+x]|px[ty*8+y][tx*8+x+1]<<4)
    p32(FR+8*s,G+leg(lz(bytes(t)))); z=[(0,0,0)]*12; p32(PA+8*s,G+leg(lz(pal([(0,0,0),(r,g,b),(r//2,g//2,b//2),(20,20,30)]+z)))); p32(SH+8*s,G+leg(lz(pal([(0,0,0),(b,r,g),(b//2,r//2,g//2),(20,20,30)]+z))))
# kaart: vakken in schaakbord met een zee; index 0x70 en hoger
SEC=json.load(open('pkplek.json')); E=0x5A147C
for i,q in enumerate(SEC):
    R[E+8*i:E+8*i+4]=bytes([q.get('x',0),q.get('y',0),q.get('width',0),q.get('height',0)]); p32(E+8*i+4,G+leg(T('PLEK '+str(i),12)))
land=set()
for q in SEC[:50]:
    for x in range(q['x'],q['x']+q['width']):
        for y in range(q['y'],q['y']+q['height']): land.add((x+1,y+2))
tiles=bytearray(233*64)
for t,c in((1,0x71),(2,0x72),(3,0x73)): tiles[t*64:t*64+64]=bytes([c]*64)
m=bytearray(4096)
for y in range(64):
    for x in range(64): m[y*64+x]=2 if (x,y) in land else 1
g_=lz(bytes(tiles)); m_=lz(bytes(m)); assert len(g_)<0xD64 and len(m_)<0xF00
TM=0x5A04E0; R[TM:TM+len(m_)]=m_; R[TM-0xD64:TM-0xD64+len(g_)]=g_; R[TM-0xDA4:TM-0xDA4+64]=pal([(0,0,0),(60,110,200),(90,170,90),(200,180,90)]+[(255,0,255)]*28)
# landkaarten: buiten (route 10 van 40x20) en binnen, met uitgang op die route
def lay(w,h): return leg(struct.pack('<iiIIII',w,h,0,0,0,0))
def kop(L,sec,typ,esc=0): return struct.pack('<IIIIHHBBBBBBBB',G+L,0,0,0,0,0,sec,0,0,typ,0,0,esc,0)
buiten=leg(kop(lay(40,20),36,3)); grot=leg(kop(lay(30,30),60,4,2)); arr=leg(struct.pack('<II',G+buiten,G+grot)); p32(0x486578,G+arr)
VOLG=[0,0,0,0,0,0,1,1,2,3,2,3,1,1,2,3,2,3,1,1,2,3,2,3]
def mon(s,naam,lv,hp,mx,pid,ot=0x12345678,ei=0):
    b=bytearray(100); struct.pack_into('<II',b,0,pid,ot); b[8:18]=T(naam,10); b[19]=2|(4 if ei else 0); raw=bytearray(random.randbytes(48)); struct.pack_into('<H',raw,12*VOLG[pid%24],s); struct.pack_into('<H',b,28,sum(struct.unpack('<24H',raw))&0xFFFF); x=pid^ot
    for i in range(12): struct.pack_into('<I',b,32+4*i,struct.unpack_from('<I',raw,4*i)[0]^x)
    b[84]=lv; struct.pack_into('<HH',b,86,hp,mx); return bytes(b)
def beeld(team,kopb,pos,loc,esc,badges,vang,dex):
    e=bytearray(0x40000); e[0x244E9]=len(team)
    for i,t in enumerate(team): e[0x244EC+100*i:0x244EC+100*i+100]=t
    e[0x37318:0x37318+28]=kopb; s1=0x25A00+0x20; s2=0x24A54+0x20; struct.pack_into('<hh',e,s1,*pos); e[s1+4]=loc[0];e[s1+5]=loc[1]; struct.pack_into('<bbbbhh',e,s1+0x24,*esc)
    for i in badges: f=0x867+i; e[s1+0x1270+(f>>3)]|=1<<(f&7)
    struct.pack_into('<I',e,s2+0xAC,0xCAFEBABE); struct.pack_into('<I',e,s1+0x159C+44,vang^0xCAFEBABE)
    for i in range(dex): e[s2+0x28+i//8]|=1<<(i%8)
    return e
glans=(0x1234^0x5678)<<16|3
A=[mon(1,'BLADO',21,40,60,100007),mon(25,'Mike Nigel',18,12,45,99),mon(130,'Golfje',30,3,99,123456789),mon(255,'KUIF',14,0,38,55555),mon(300,'PAARS',9,25,25,glans)]
hB=bytes(R[buiten:buiten+28]); hG=bytes(R[grot:grot+28])
R[0x800000:0x840000]=beeld(A,hB,(30,5),(0,0),(0,0,0,0,3,3),[0,1,2],17,23)
R[0x880000:0x8C0000]=beeld([mon(1,'BLADO',21,0,60,100007),mon(25,'VONK',18,0,45,99),mon(412,'',5,0,0,77,ei=1)],hG,(4,4),(0,1),(0,0,0,0,16,3),[0,1,2],17,23)
R[0x8C0000:0x900000]=beeld(A[:2]+[mon(4,'VUURTJE',22,60,60,4242)],hB,(1,5),(0,0),(0,0,0,0,3,3),[0,1,2,3],18,24)
struct.pack_into('<II',R,0x840000+0x5D8C,0x2025A20,0x2024A74)
open('/tmp/w/test.gba','wb').write(R); print('ok',hex(vrij))
