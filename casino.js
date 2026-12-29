/* Casino met nepfiches: roulette, blackjack, poker, paardenrace en raket. Iedereen speelt op de eigen telefoon, de tafel staat op de stream.
   Er is geen echt geld bij betrokken: fiches zijn nergens te koop en nergens iets waard. Wie blut is, krijgt nieuwe van de bank.
   Dit bestand bevat de regels. Het streamvenster rekent alles uit; dichte kaarten gaan alleen naar de telefoon van de speler zelf. */
"use strict";
const CAS={START:1000,STEUN:200,FI:[10,50,100,500],L:['roul','bj','poker','race','raket'],
 fi:n=>Math.round(n).toLocaleString(PY.taal()==='en'?'en-GB':'nl-NL'),
 rn:()=>[5,8,12,20].includes(+S.cs.cn)?+S.cs.cn:8,
 /* aan het begin van elke ronde: wie nieuw is krijgt fiches, wie blut is krijgt steun van de bank */
 bij(G){G.d.steun=[];for(const p of G.P.values()){if(!(p.fc>=0)){p.fc=CAS.START}else if(p.fc<CAS.FI[0]){p.fc=CAS.STEUN;G.d.steun.push(p.id)}p.p=p.fc}},
 geld(G,u,n){const p=G.P.get(u);if(p)p.p=p.fc=Math.max(0,Math.round(p.p+n))},
 /* inzetten: fiches gaan meteen van je stapel, en komen terug als je de inzet weghaalt */
 zet(G,p,plek,n){const d=G.d;if(G.a.has(p.id)||!CAS.FI.includes(n)||p.p<n)return false;const q=d.in[p.id]??={};if(!q[plek]&&Object.keys(q).length>=14)return false;q[plek]=(q[plek]||0)+n;CAS.geld(G,p.id,-n);return true},
 wis(G,p){if(G.a.has(p.id))return;CAS.geld(G,p.id,CAS.som(G.d.in[p.id]));delete G.d.in[p.id]},
 alles(G,p,plek){for(const n of[...CAS.FI].reverse())while(p.p>=n&&CAS.zet(G,p,plek,n));},
 som:q=>Object.values(q||{}).reduce((a,n)=>a+n,0),
 /* gewone inzetronde: v is ['z',plek,fiche], ['a',plek], ['w'] of ['k'] */
 inzet(G,p,v,mag){if(!Array.isArray(v))return;if(v[0]==='z'&&mag(v[1]))CAS.zet(G,p,v[1],v[2]);else if(v[0]==='a'&&mag(v[1]))CAS.alles(G,p,v[1]);else if(v[0]==='w')CAS.wis(G,p);else if(v[0]==='k')G.a.set(p.id,1)},
 betaal(G,win){const d=G.d;d.plus={};d.win={};for(const u in d.in){const w=Math.round(win(u,d.in[u])||0);if(w)CAS.geld(G,u,w);d.win[u]=w;d.plus[u]=w-CAS.som(d.in[u])}},
 uitS(G,p,x={}){const d=G.d,i=CAS.som(d.in?.[p.id]),n=d.plus?.[p.id]||0;return{k:'wacht',kop:!i?'Je deed deze ronde niet mee':n>0?'Gewonnen!':n===0?'Je krijgt je inzet terug':'Helaas, verloren',tx:i&&n<0?'-'+CAS.fi(-n):'',plus:n>0?CAS.fi(n):0,t:d.steun?.includes(p.id)?'De bank geeft je nieuwe fiches.':'',...x}},
 /* kaarten: 0 tot 51, eerst de waarde (aas is 0) en dan de soort */
 spel:n=>PY.schud(Array.from({length:52*n},(_,i)=>i%52)),w:c=>c%13,s:c=>c/13|0,
 bj(L){let t=0,a=0;for(const c of L){const w=c%13;if(!w)a++;t+=w?Math.min(10,w+1):1}const z=a&&t+10<=21;return{t:z?t+10:t,z:!!z}},
 /* pokerhand uit 5 tot 7 kaarten: hoe hoger het getal, hoe beter. r is de soort hand */
 hand(L){const W=L.map(c=>(c%13)||13),T=Array(14).fill(0),S=[[],[],[],[]];L.forEach((c,i)=>{T[W[i]]++;S[c/13|0].push(W[i])});const straat=A=>{const H=new Set(A);if(H.has(13))H.add(0);for(let h=13;h>=4;h--)if([0,1,2,3,4].every(i=>H.has(h-i)))return h;return 0},g=n=>{const R=[];for(let w=13;w>0;w--)if(T[w]===n)R.push(w);return R},kick=(n,...X)=>{const R=[];for(let w=13;w>0&&R.length<n;w--)if(T[w]&&!X.includes(w))R.push(w);return R},f=S.find(q=>q.length>4),uit=(r,...K)=>({r,s:[r,...K,0,0,0,0,0].slice(0,6).reduce((a,k)=>a*14+k,0)}),V=g(4),D=g(3),P=g(2);
  if(f){const h=straat(f);if(h)return uit(h===13?9:8,h)}if(V.length)return uit(7,V[0],...kick(1,V[0]));if(D.length&&(P.length||D.length>1))return uit(6,D[0],Math.max(D[1]||0,P[0]||0));if(f)return uit(5,...[...f].sort((a,b)=>b-a).slice(0,5));const h=straat(W);if(h)return uit(4,h);if(D.length)return uit(3,D[0],...kick(2,D[0]));if(P.length>1)return uit(2,P[0],P[1],...kick(1,P[0],P[1]));if(P.length)return uit(1,P[0],...kick(3,P[0]));return uit(0,...kick(5))},
 HN:['Hoge kaart','Paar','Twee paar','Drie gelijke','Straat','Flush','Full house','Vier gelijke','Straight flush','Royal flush'],
 ROOD:new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]),WIEL:[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26],
 /* hoeveel keer je inzet je terugkrijgt */
 roul(plek,g){if(plek==='n'+g)return 36;if(!g)return 0;const r=CAS.ROOD.has(g);return({rood:r,zwart:!r,even:g%2===0,oneven:g%2===1,laag:g<19,hoog:g>18}[plek]?2:0)||({d1:g<13,d2:g>12&&g<25,d3:g>24,k1:g%3===1,k2:g%3===2,k3:g%3===0}[plek]?3:0)},
 PLEK:new Set([...Array(37).keys()].map(i=>'n'+i).concat(['rood','zwart','even','oneven','laag','hoog','d1','d2','d3','k1','k2','k3'])),
 PAARD:['Donderhoef|Thunder Hoof','Slome Sjaak|Slow Jack','Wervelwind|Whirlwind','Hooivork|Pitchfork','Gouden Manen|Golden Mane','Pannenkoek|Pancake','Bliksemstaart|Lightning Tail','Sir Hinnik|Sir Neighs','Modderpoot|Mudfoot','Turbo Tinus|Turbo Tim','Suikerklontje|Sugar Cube','Geen Haast|No Hurry'],PK:['#ff5f7a','#4fa8ff','#ffd166','#5fd08a','#b57bff','#ff9d4d'],
 /* waar een paard is na t seconden, 0 tot 1 is de finish. Vooraf vastgelegd, dus na verversen loopt de race gelijk door */
 loop(q,t){const u=Math.max(0,t/q.T);if(u>=1)return 1+(t-q.T)*.05;return u+Math.sin(u*Math.PI*2*q.a+q.b)*.05*Math.sin(u*Math.PI)+q.c*Math.sin(u*Math.PI)*.09},
 G:.13,maal:t=>Math.exp(CAS.G*Math.max(0,t)),duur:m=>Math.log(m)/CAS.G
};
/* ---- roulette ---- */
PG.roul={n:'Roulette',cas:1,min:1,u:'Zet fiches op een getal, een kleur of een vak. Waar valt het balletje?',
 start(G){G.d={i:0,his:[]};G.rn=CAS.rn();this.volgende(G)},
 volgende(G){if(G.d.i>=G.rn)return G.eind();G.r=++G.d.i;CAS.bij(G);G.ga('inzet',35,{in:{},plus:{},g:null})},
 door(G){const d=G.d;if(G.fase==='inzet')return G.ga('draai',9,{g:Math.random()*37|0,hk:Math.random()});if(G.fase==='draai'){CAS.betaal(G,(u,q)=>Object.entries(q).reduce((a,[k,n])=>a+n*CAS.roul(k,d.g),0));d.his=[d.g,...d.his].slice(0,12);return G.ga('uit',8)}this.volgende(G)},
 wie:G=>G.fase==='inzet'?G.actief():null,in(G,p,v){if(G.fase==='inzet')CAS.inzet(G,p,v,k=>CAS.PLEK.has(k))},
 bot(G,p){const q=G.d.in[p.id];if(q&&Object.keys(q).length>1+(p.bi%2))return['k'];return['z',PB.een(['rood','zwart','even','oneven','d1','d2','d3','n'+(Math.random()*37|0),'n'+(Math.random()*37|0)]),PB.een([10,50,50,100].filter(n=>n<=p.p))||10]},
 scherm(G,p){const d=G.d;if(G.fase==='inzet')return{k:'cas',kop:'Waar zet je op in?',cs:{v:'roul',in:d.in[p.id]||{},af:G.a.has(p.id)?1:0,his:d.his}};if(G.fase==='draai')return{k:'wacht',kop:CAS.som(d.in[p.id])?'Het balletje rolt':'Je kijkt deze ronde mee',t:'Kijk op de stream'};return CAS.uitS(G,p,{cs:{v:'getal',g:d.g}})}};
/* ---- blackjack: iedereen speelt tegelijk tegen de bank ---- */
PG.bj={n:'Blackjack',cas:1,min:1,u:'Kom zo dicht mogelijk bij 21, en dichter dan de bank. Iedereen speelt tegelijk.',
 start(G){G.d={i:0,sch:[]};G.rn=CAS.rn();this.volgende(G)},
 volgende(G){if(G.d.i>=G.rn)return G.eind();G.r=++G.d.i;CAS.bij(G);if(G.d.sch.length<140)G.d.sch=CAS.spel(6);G.ga('inzet',25,{in:{},plus:{},h:{},bk:[]})},
 door(G){const d=G.d,k=()=>d.sch.pop();if(G.fase==='inzet'){for(const u in d.in)if(CAS.som(d.in[u]))d.h[u]={k:[k(),k()],s:''};if(!Object.keys(d.h).length)return this.volgende(G);d.bk=[k(),k()];G.ga('speel',35);for(const u in d.h)if(CAS.bj(d.h[u].k).t===21){d.h[u].s='bj';G.a.set(u,1)}return}
  if(G.fase==='speel'){if(Object.values(d.h).some(h=>h.s!=='kapot'&&h.s!=='bj'))while(CAS.bj(d.bk).t<17)d.bk.push(k());return G.ga('bank',2.4+(d.bk.length-1)*1.1)}
  if(G.fase==='bank'){const b=CAS.bj(d.bk).t,bb=b===21&&d.bk.length===2;CAS.betaal(G,(u,q)=>{const h=d.h[u],n=CAS.som(q),t=CAS.bj(h.k).t;if(h.s==='kapot')return 0;if(h.s==='bj')return bb?n:n*2.5;return bb?0:b>21||t>b?n*2:t===b?n:0});return G.ga('uit',8)}this.volgende(G)},
 wie:G=>G.fase==='inzet'?G.actief():G.fase==='speel'?G.actief().filter(p=>G.d.h[p.id]):null,
 in(G,p,v){const d=G.d,h=d.h[p.id];if(G.fase==='inzet')return CAS.inzet(G,p,v,k=>k==='i');if(G.fase!=='speel'||!h||G.a.has(p.id))return;const klaar=s=>{h.s=s;G.a.set(p.id,1)};if(v==='pas')return klaar('pas');const n=CAS.som(d.in[p.id]);if(v==='dub'){if(h.k.length!==2||p.p<n)return;CAS.geld(G,p.id,-n);d.in[p.id].i=2*n;h.d=1}else if(v!=='kaart')return;h.k=[...h.k,d.sch.pop()];const t=CAS.bj(h.k).t;if(t>21)klaar('kapot');else if(t===21||v==='dub')klaar('pas')},
 bot(G,p){if(G.fase==='inzet')return G.d.in[p.id]?['k']:['z','i',PB.een([10,50,100].filter(n=>n<=p.p))||10];return CAS.bj(G.d.h[p.id].k).t<16?'kaart':'pas'},
 scherm(G,p){const d=G.d,h=d.h?.[p.id];if(G.fase==='inzet')return{k:'cas',kop:'Hoeveel zet je in?',cs:{v:'inzet',in:d.in[p.id]||{},af:G.a.has(p.id)?1:0}};if(!h&&G.fase!=='uit')return{k:'wacht',kop:'Je kijkt deze ronde mee',t:'Zet de volgende ronde weer in.'};const cs=h&&{v:'bj',k:h.k,t:CAS.bj(h.k).t,b:G.fase==='speel'?[d.bk[0]]:G.fase==='uit'?d.bk:[d.bk[0]],s:h.s,i:CAS.som(d.in[p.id]),dub:h.k.length===2&&p.p>=CAS.som(d.in[p.id])?1:0,af:G.a.has(p.id)||G.fase!=='speel'?1:0};if(G.fase==='uit')return CAS.uitS(G,p,{cs});return{k:'cas',kop:G.fase==='bank'?'De bank is aan de beurt':h.s==='bj'?'Blackjack!':h.s==='kapot'?'Meer dan 21, helaas':h.s?'Wacht op de rest':'Kaart of passen?',cs}}};
/* ---- poker: Texas hold'em ---- */
PG.poker={n:'Poker',cas:1,min:2,u:"Texas hold'em. Je twee kaarten staan alleen op je eigen telefoon. Bluf, ga mee of pas.",
 start(G){G.d={i:0,dl:-1};G.rn=CAS.rn();this.volgende(G)},
 volgende(G){const d=G.d;if(d.i>=G.rn)return G.eind();CAS.bij(G);const O=G.actief().filter(p=>p.p>0).map(p=>p.id);if(O.length<2)return G.eind();G.r=++d.i;const dl=(d.dl+1)%O.length,sch=CAS.spel(1),bb=20*2**Math.min(5,(d.i-1)/3|0),k={};for(const u of O)k[u]=[sch.pop(),sch.pop()];Object.assign(d,{O,dl,sch,bb,k,brd:[],in:{},st:{},pas:{},al:{},ged:{},hoog:bb,stap:bb,plus:{},win:{},wat:{},toon:0,pot:0});const n=O.length,sb=O[n===2?dl:(dl+1)%n],b2=O[n===2?(dl+1)%2:(dl+2)%n];this.leg(G,sb,bb/2);this.leg(G,b2,bb);d.wat[sb]='kleine blind';d.wat[b2]='grote blind';d.na=O.indexOf(b2);G.ga('deel',3,{aan:null})},
 /* fiches in het midden leggen; heb je niet genoeg, dan ben je all-in */
 leg(G,u,n){const d=G.d,p=G.P.get(u),x=Math.min(n,p?.p||0);CAS.geld(G,u,-x);d.st[u]=(d.st[u]||0)+x;d.in[u]=(d.in[u]||0)+x;d.pot+=x;if(p&&!p.p)d.al[u]=1},
 over:G=>G.d.O.filter(u=>!G.d.pas[u]),
 verder(G){const d=G.d,L=this.over(G);if(L.length<2)return this.klaar(G);const kan=L.filter(u=>!d.al[u]),open=kan.filter(u=>!d.ged[u]||(d.st[u]||0)<d.hoog);if(open.length&&!(kan.length===1&&(d.st[kan[0]]||0)>=d.hoog)){const n=d.O.length;for(let i=1;i<=n;i++){const u=d.O[(d.na+i)%n];if(open.includes(u)){d.na=d.O.indexOf(u);d.wat[u]='';return G.ga('bied',30,{aan:u})}}}
  if(d.brd.length===5)return this.klaar(G);const m=d.brd.length?1:3;for(let i=0;i<m;i++)d.brd=[...d.brd,d.sch.pop()];Object.assign(d,{st:{},ged:{},hoog:0,stap:d.bb,na:d.dl,wat:Object.fromEntries(Object.entries(d.wat).filter(([u])=>d.pas[u]||d.al[u]))});G.ga('deel',m===3?3:2.2,{aan:null,nieuw:m})},
 door(G){const d=G.d;if(G.fase==='deel')return this.verder(G);if(G.fase==='bied'){const u=d.aan,p=G.P.get(u),v=G.a.get(u),nodig=d.hoog-(d.st[u]||0);d.ged[u]=1;if(Array.isArray(v)&&p){const naar=v[1],was=d.hoog;this.leg(G,u,naar-(d.st[u]||0));if(d.st[u]>was){d.stap=Math.max(d.stap,d.st[u]-was);d.hoog=d.st[u];for(const w of d.O)if(w!==u)delete d.ged[w]}d.wat[u]=d.al[u]?'all-in':'verhoogt'}else if(p&&(v==='mee'||!nodig&&v!=='pas')){this.leg(G,u,nodig);d.wat[u]=d.al[u]?'all-in':nodig?'gaat mee':'checkt'}else{d.pas[u]=1;d.wat[u]='past'}return this.verder(G)}this.volgende(G)},
 /* potten verdelen, ook als iemand met minder fiches all-in ging */
 klaar(G){const d=G.d,L=this.over(G),H={},win={};if(L.length>1){while(d.brd.length<5)d.brd=[...d.brd,d.sch.pop()];for(const u of L)H[u]=CAS.hand([...d.k[u],...d.brd]);d.toon=1}const rest={...d.in};for(let i=0;i<20;i++){const M=Object.keys(rest).filter(u=>rest[u]>0);if(!M.length)break;const n=Math.min(...M.map(u=>rest[u])),pot=n*M.length;for(const u of M)rest[u]-=n;const K=L.filter(u=>M.includes(u)),R=K.length?K:L;const m=Math.max(...R.map(u=>H[u]?.s??1)),W=R.filter(u=>(H[u]?.s??1)===m);W.forEach((u,j)=>{win[u]=(win[u]||0)+Math.floor(pot/W.length)+(j<pot%W.length?1:0)})}
  for(const u in win)CAS.geld(G,u,win[u]);d.win=win;d.plus=Object.fromEntries(d.O.map(u=>[u,(win[u]||0)-(d.in[u]||0)]));d.hn=Object.fromEntries(Object.entries(H).map(([u,h])=>[u,h.r]));G.ga('uit',d.toon?12:6,{aan:null})},
 wie(G){if(G.fase!=='bied')return null;const u=G.d.aan;if(!G.leeft(u)&&G.tot-Date.now()>1500)G.tot=Date.now()+1500;return G.P.has(u)?[G.P.get(u)]:null},
 in(G,p,v){const d=G.d;if(G.fase!=='bied'||p.id!==d.aan||G.a.has(p.id))return;if(v==='pas'||v==='mee')return void G.a.set(p.id,v);if(Array.isArray(v)&&v[0]==='op'&&Number.isInteger(v[1])){const st=d.st[p.id]||0,max=st+p.p;if(v[1]>max||v[1]<=d.hoog||v[1]<Math.min(max,d.hoog+d.stap))return;G.a.set(p.id,['op',v[1]])}},
 bot(G,p){const d=G.d,st=d.st[p.id]||0,nodig=d.hoog-st,h=CAS.hand([...d.k[p.id],...d.brd]),hoogte=Math.max(...d.k[p.id].map(c=>(c%13)||13)),kr=h.r*2+(hoogte>9?1:0)+Math.random()*2;if(kr>4.2&&p.p>nodig+d.stap&&Math.random()<.5)return['op',Math.min(st+p.p,d.hoog+d.stap)];return!nodig||kr>1.6||nodig<=d.bb&&Math.random()<.7?'mee':'pas'},
 scherm(G,p){const d=G.d,u=p.id,k=d.k?.[u];if(!k)return{k:'wacht',kop:'Je doet mee vanaf de volgende hand'};const st=d.st[u]||0,ik=G.fase==='bied'&&d.aan===u&&!G.a.has(u),cs={v:'poker',k,brd:d.brd,pot:d.pot,ik:ik?1:0,nodig:Math.min(p.p,d.hoog-st),st,min:Math.min(st+p.p,d.hoog+d.stap),max:st+p.p,mag:p.p>d.hoog-st?1:0,pas:d.pas[u]?1:0,bb:d.bb,h:d.brd.length?CAS.hand([...k,...d.brd]).r:-1};if(G.fase==='uit')return{...CAS.uitS(G,p),kop:d.win[u]?'Jij wint de pot!':d.pas[u]?'Je had gepast':'Helaas, verloren',cs};return{k:'cas',kop:d.pas[u]?'Je hebt gepast':ik?'Jij bent aan de beurt!':d.al[u]?'Je bent all-in':d.aan?'Even wachten':'De kaarten worden gedeeld',tx:!ik&&d.aan&&d.aan!==u?G.naam(d.aan):'',cs}}};
/* ---- paardenrace ---- */
PG.race={n:'Paardenrace',cas:1,min:1,u:'Kies je paard. Hoe kleiner de kans, hoe meer je wint.',
 start(G){G.d={i:0};G.rn=CAS.rn();this.volgende(G)},
 volgende(G){if(G.d.i>=G.rn)return G.eind();G.r=++G.d.i;CAS.bij(G);const N=PY.schud(CAS.PAARD).slice(0,6),W=N.map(()=>.35+Math.random()**2*2.2),s=W.reduce((a,b)=>a+b);G.ga('inzet',30,{in:{},plus:{},w:null,Q:N.map((n,i)=>({n:PY.t(n),kans:W[i]/s,x:Math.max(1.5,Math.round(.96*s/W[i]*2)/2)}))})},
 door(G){const d=G.d;if(G.fase==='inzet'){let r=Math.random(),w=0;while(w<5&&(r-=d.Q[w].kans)>0)w++;const T=PY.schud([.5,1,1.5,2.1,2.8]);d.Q=d.Q.map((q,i)=>({...q,T:12.6+(i===w?0:T.pop()+Math.random()*.3),a:1+Math.random()*1.6,b:Math.random()*6,c:Math.random()*2-1}));return G.ga('ren',16.4,{t0:Date.now(),w})}
  if(G.fase==='ren'){CAS.betaal(G,(u,q)=>(q['p'+d.w]||0)*d.Q[d.w].x);return G.ga('uit',8)}this.volgende(G)},
 wie:G=>G.fase==='inzet'?G.actief():null,in(G,p,v){if(G.fase==='inzet')CAS.inzet(G,p,v,k=>/^p[0-5]$/.test(k))},
 bot(G,p){return G.d.in[p.id]&&Math.random()<.7?['k']:['z','p'+(Math.random()*6|0),PB.een([10,50,100].filter(n=>n<=p.p))||10]},
 scherm(G,p){const d=G.d;if(G.fase==='inzet')return{k:'cas',kop:'Kies je paard',cs:{v:'race',in:d.in[p.id]||{},af:G.a.has(p.id)?1:0,Q:d.Q.map(q=>[q.n,q.x])}};if(G.fase==='ren'){const M=Object.keys(d.in[p.id]||{}).map(k=>d.Q[+k[1]].n);return{k:'wacht',kop:M.length?'Juich voor je paard!':'De race is begonnen',tx:M.join(', '),t:'Kijk op de stream'}}return CAS.uitS(G,p)}};
/* ---- raket: stap uit voordat hij ontploft ---- */
PG.raket={n:'Raket',cas:1,min:1,u:'De raket stijgt en je winst groeit mee. Stap op tijd uit, want hij kan elk moment ontploffen.',
 start(G){G.d={i:0,his:[]};G.rn=CAS.rn();this.volgende(G)},
 volgende(G){if(G.d.i>=G.rn)return G.eind();G.r=++G.d.i;CAS.bij(G);G.ga('inzet',20,{in:{},plus:{},stop:{},bom:0,t0:0})},
 /* tijdens de vlucht loopt er geen klok mee, anders verraadt die het moment */
 door(G){const d=G.d;if(G.fase==='inzet'){if(!Object.keys(d.in).some(u=>CAS.som(d.in[u])))return this.volgende(G);return G.ga('vlieg',0,{bom:Math.min(25,Math.max(1,.96/(1-Math.random()))),t0:Date.now()+3000})}if(G.fase==='vlieg'){CAS.betaal(G,(u,q)=>CAS.som(q)*(d.stop[u]||0));d.his=[d.bom,...d.his].slice(0,8);return G.ga('uit',7)}this.volgende(G)},
 wie(G){const d=G.d;if(G.fase==='inzet')return G.actief();if(G.fase==='vlieg'){const L=Object.keys(d.in).filter(u=>CAS.som(d.in[u])),al=L.every(u=>d.stop[u]);if(!G.tot&&Date.now()>=d.t0+CAS.duur(d.bom)*1000)G.tot=Date.now()+1;else if(!G.tot&&al)G.tot=Date.now()+2500;return null}return null},
 in(G,p,v){const d=G.d;if(G.fase==='inzet')return CAS.inzet(G,p,v,k=>k==='i');if(G.fase!=='vlieg'||v!=='uit'||d.stop[p.id]||!CAS.som(d.in[p.id]))return;const m=CAS.maal((Date.now()-d.t0)/1000);if(Date.now()<d.t0||m>=d.bom)return;d.stop[p.id]=Math.floor(m*100)/100;G.a.set(p.id,1);CS.stuur()},
 bot(G,p){if(G.fase==='inzet')return G.d.in[p.id]?['k']:['z','i',PB.een([10,50,100].filter(n=>n<=p.p))||10];return Math.random()<.35?'uit':null},
 scherm(G,p){const d=G.d,i=CAS.som(d.in?.[p.id]);if(G.fase==='inzet')return{k:'cas',kop:'Hoeveel gaat er mee?',cs:{v:'inzet',in:d.in[p.id]||{},af:G.a.has(p.id)?1:0}};if(G.fase==='vlieg')return i?{k:'cas',kop:d.stop[p.id]?'Veilig geland!':'Stap op tijd uit',cs:{v:'raket',i,stop:d.stop[p.id]||0}}:{k:'wacht',kop:'Je kijkt deze ronde mee',t:'Kijk op de stream'};return CAS.uitS(G,p,{t:''})}};
