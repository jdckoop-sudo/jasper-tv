/* Proefspelers voor de partygames: zo kan de streamer elk spel uitproberen zonder iemand anders. Ze bestaan alleen in het streamvenster,
   gebruiken dezelfde regels als echte spelers en gaan weg met één klik. */
"use strict";
const PB={
 N:['Pixel','Bliep','Robo'],
 /* grappen die bij bijna elke zin passen */
 beste:`Oma op een skateboard|Grandma on a skateboard;Een halve komkommer|Half a cucumber;Drie eenden in een regenjas|Three ducks in a raincoat;Mijn huiswerk|My homework;Iets met heel veel kaas|Something with a lot of cheese;Een boze gans|An angry goose;Dat vertel ik alleen aan mijn kat|I only tell my cat;Een sok zonder vriend|A sock without a friend;Pindakaas, altijd pindakaas|Peanut butter, always peanut butter`,
 hint:`Dat ken ik van vroeger|I know it from long ago;Best populair|Pretty popular;Heb ik vaak gezien|Seen it often;Vooral in de zomer|Mostly in summer;Niet te groot|Not too big;Leuk met vrienden|Fun with friends;Ruikt apart|Smells odd;Van tv|From TV`,
 /* tekeningen als strepen: [kleur, dikte, punten]; c is een cirkel */
 c:(k,d,x,y,r,a=0,b=6.4)=>{const L=[k,d];for(let i=0;i<=28;i++){const h=a+(b-a)*i/28;L.push(Math.round(x+Math.cos(h)*r),Math.round(y+Math.sin(h)*r))}return L},
 plaat:{
  'huis|house':()=>[[0,1,300,620,300,360,700,360,700,620,300,620],[1,1,270,370,500,180,730,370],[7,1,460,620,460,480,550,480,550,620],[5,1,345,420,425,420,425,500,345,500,345,420],[5,1,590,420,665,420,665,500,590,500,590,420],[0,1,620,270,620,200,665,200,665,310],[4,2,80,640,920,640]],
  'zon|sun':()=>[PB.c(3,2,500,370,130),PB.c(3,2,500,370,85),PB.c(3,2,500,370,40),...[0,1,2,3,4,5,6,7].map(i=>{const h=i*.785;return[2,1,...[180,280].flatMap(r=>[Math.round(500+Math.cos(h)*r),Math.round(370+Math.sin(h)*r)])]}),PB.c(0,0,460,345,8),PB.c(0,0,540,345,8),PB.c(0,0,500,375,50,.4,2.7)],
  'boom|tree':()=>[[7,2,480,650,480,430],[7,2,520,650,520,430],PB.c(4,2,500,280,120),PB.c(4,2,390,340,90),PB.c(4,2,610,340,90),PB.c(4,2,500,300,60),PB.c(1,1,430,300,10),PB.c(1,1,560,260,10),PB.c(1,1,600,370,10),[4,2,150,670,850,670]],
  'sneeuwpop|snowman':()=>[PB.c(0,1,500,540,130),PB.c(0,1,500,330,90),PB.c(0,1,470,310,6),PB.c(0,1,530,310,6),[2,1,500,335,585,350,500,355],[0,1,410,245,590,245],[0,2,450,235,450,150,550,150,550,235],[7,1,375,500,250,410],[7,1,625,500,750,410],PB.c(0,1,500,500,6),PB.c(0,1,500,560,6)],
  'kat|cat':()=>[PB.c(2,1,500,320,120),[2,1,405,245,400,140,470,205],[2,1,530,205,600,140,595,245],PB.c(4,1,455,305,12),PB.c(4,1,545,305,12),[1,1,490,345,510,345,500,358,490,345],PB.c(0,0,480,360,20,0,3.1),PB.c(0,0,520,360,20,0,3.1),[0,0,400,340,290,320],[0,0,400,360,290,375],[0,0,600,340,710,320],[0,0,600,360,710,375],PB.c(2,1,500,560,125),PB.c(2,1,690,520,80,-1.5,1.6)],
  'ballon|balloon':()=>[PB.c(1,2,500,290,150),PB.c(1,2,500,290,100),PB.c(1,2,500,290,50),[1,1,480,445,520,445,500,430],[0,0,500,445,485,500,515,560,490,620,505,690],PB.c(8,1,450,235,30,3.2,4.6)],
  'raket|rocket':()=>[[0,1,420,520,420,280,500,130,580,280,580,520,420,520],PB.c(5,1,500,320,42),[1,1,420,420,340,540,420,520],[1,1,580,420,660,540,580,520],[2,2,460,545,480,630,500,560,525,640,545,545],[3,1,480,545,500,610,520,545]],
  'ijsje|ice cream':()=>[[7,1,400,360,500,660,600,360,400,360],[7,0,440,470,570,440],[7,0,470,570,540,540],PB.c(6,2,440,300,60),PB.c(3,2,560,300,60),PB.c(0,2,500,210,60),PB.c(1,1,500,130,16)]
 },
 /* laat van een tekening zien wat er na zoveel tijd op papier staat */
 deel(P,f){let n=Math.floor(P.reduce((a,q)=>a+q.length-2,0)*Math.min(1,f)/2)*2;const L=[];for(const q of P){if(n<=0)break;L.push(q.slice(0,2+Math.min(n,q.length-2)));n-=q.length-2}return L},
 een:L=>L[Math.random()*L.length|0],
 zet(G,aan){for(const p of[...G.P.values()])if(p.bot)G.P.delete(p.id);if(aan)for(const n of PB.N){if(G.P.size>=PY.MAX)break;const id=Koppeling.newKey();G.P.set(id,{id,n,k:PY.KL.find(k=>![...G.P.values()].some(q=>q.k===k))||PY.KL[0],p:0,v:0,j:'',m:'',bot:1,hd:1+Math.random()*7|0,at:Date.now()})}},
 tekst(G,p){const d=G.d,k=(s,x=';')=>PY.t(PB.een(s.split(x)));if(G.g==='teken')return p.bi>1&&Math.random()<.7?d.woord:k(PV.woord);if(G.g==='leugen')return PB.een(PV.leugen)[PY.taal()==='en'?3:1];if(G.g==='beste')return k(PB.beste);if(G.g==='bedrieger')return k(PB.hint);
  if(G.fase==='schrijf')return k(PV.door);const v=d.k[PG.door.rij(G,p.id)]?.[d.s-1];return v?.w||k(PV.door)},
 stap(G){const nu=Date.now();if(G.fase==='lobby')for(const p of G.P.values())if(p.bot&&nu>(p.lt||0)){if(p.lt){p.act={a:PB.een(Object.keys(PP.ACT)),t:performance.now()};if(!G.kz&&!p.st&&Math.random()<.5){p.st=PB.een(Object.keys(PG).filter(k=>k!=='geo'));CS.stuur()}}p.lt=nu+2500+Math.random()*5000}if(/lobby|eind/.test(G.fase))return;for(const p of G.P.values()){if(!p.bot||G.md==='br'&&!(p.lv>0))continue;if(p.bn!==G.n){p.bn=G.n;p.bi=0;p.b0=nu;p.bt=nu+(G.g==='teken'&&G.fase==='teken'?9000+Math.random()*9000:1800+Math.random()*4500);p.pl=null;if(G.g==='teken'&&G.fase==='kies'&&G.d.wie===p.id)G.d.w=PY.schud(Object.keys(PB.plaat)).slice(0,3).map(PY.t)}
   if(G.a.has(p.id))continue;const s=PG[G.g].scherm(G,p);if(!s||s.k==='wacht')continue;
   if(s.k==='teken'){if(!p.pl){const K=Object.keys(PB.plaat),k=K.find(x=>x.split('|').includes(s.tx))||PB.een(K);p.pl=PB.plaat[k]();p.pn=PY.t(k)}const L=PG[G.g].lijn(G,p),f=(nu-p.b0)/14000;if(L&&f<1.1){const N=PB.deel(p.pl,f);L.length=0;L.push(...N)}if(s.klaar&&f>1.1){const v=G.d.k[PG.door.rij(G,p.id)][G.d.s];if(v)v.w=p.pn;PG[G.g].in(G,p,1)}continue}
   if(nu<p.bt)continue;p.bi++;p.bt=nu+(s.vaak?5000+Math.random()*9000:2500);let a;if(s.k==='kaart'){const c=GK.uitsnede(G.d.q.doel),f=Math.random()<.4?0:.35,d=G.d.q.doel.startsWith('punt:')?G.d.q.doel.slice(5).split(',').map(Number):GK.vorm(G.d.q.doel)?.c||[0,0];a=[d[0]+(Math.random()-.5)*(c[2]-c[0])*f,d[1]+(Math.random()-.5)*(c[3]-c[1])*f].map((x,i)=>Math.max(-[180,80][i],Math.min([180,80][i],x)))}else if(s.k==='keuze'){const O=s.o.filter(o=>!o.uit);if(!O.length)continue;const w=G.g==='quiz'?G.d.goed:G.g==='geo'?G.d.q.goed:null,goed=w!==null&&Math.random()<.55?O.find(o=>o.t===w):null;const x=goed||PB.een(O);a=x.i;if(G.md==='tm'&&Math.random()<.5)G.praat(p,PY.t(PB.een(['Volgens mij {0}|I think it is {0}','Ik ga voor {0}|I am going for {0}','{0}, toch?|{0}, right?'])).replace('{0}',s.vl?'ABCD'[x.i]:x.t))}else if(s.k==='getal')a=Math.round(G.d.goed*(.7+Math.random()*.6));else a=PB.tekst(G,p);
   PG[G.g].in(G,p,a)}}
};
