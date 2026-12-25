/* Chatspellen van Jasper.tv: de chat speelt mee. Het spel wordt op een canvas getekend dat als beeldbron op de stream komt,
   dus webcam, chat, clips en de kijklink werken er gewoon omheen. Het streamvenster rekent; het regiepaneel stuurt aan. */
"use strict";
const CS={g:null,c:null,x:null,bron:null,tik:0,log:[],v:null,wasBron:'',
 KNOP:{w:'op',a:'links',s:'neer',d:'rechts',e:'A',q:'B',r:'start',f:'select',x:'X',y:'Y',z:'L',c:'R'},TEKEN:{op:'▲',neer:'▼',links:'◀',rechts:'▶',A:'A',B:'B',C:'C',X:'X',Y:'Y',L:'L',R:'R',start:'START',select:'SELECT'},
 WOORD:{omhoog:'w',up:'w',links:'a',left:'a',omlaag:'s',down:'s',rechts:'d',right:'d',start:'r',select:'f'},
 KLEUR:['#ff8ad6','#6fe0ff','#ffd166','#8dff9a','#c9a0ff','#ff9d6b','#9fb4ff'],
 kl(n){let h=0;for(const q of n)h=(h*31+q.charCodeAt(0))>>>0;return CS.KLEUR[h%7]},
 naam:d=>(d.member?.nick||d.author.global_name||d.author.username||'?').slice(0,18),
 noteer(n,t,extra){CS.log.push({n,t,x:extra||'',at:Date.now()});CS.log=CS.log.slice(-40)},

 /* ---- starten en stoppen ---- */
 async start(s,o){if(regie)return tell({csd:['start',s,o]});if(!isBig)return CS.zeg('Klik eerst op Stream starten. Daarna kies je hier een spel.','bad');if(CS.start_)return;CS.start_=true;try{await CS.startNu(s,o)}finally{CS.start_=false}},
 async startNu(s,o){await CS.stop(true);CS.zeg('Spel wordt klaargezet…');
  try{const g=s==='bke'?new CS.Bke():s==='zee'?new CS.Zee():await CS.Kast.maak(o);CS.g=g}catch(e){CS.g=null;CS.stuur();return CS.zeg('Dit spel start niet: '+(e.message||e)+'.','bad')}
  CS.log=[];S.cs.on=true;save();const c=CS.c??=document.createElement('canvas');c.width=1920;c.height=1080;CS.x=c.getContext('2d');CS.teken();if(!CS.bron){const nu=bronnen().find(b=>b[2]);CS.wasBron=nu?nu[0]:'';try{localStorage.setItem('jaspertv.spelbron',JSON.stringify([S.dev.game||'',S.lab.game||'']))}catch{}const st=c.captureStream(30),b=CS.bron={id:uid(),s:st,n:'Chatspel'};DEEL.push(b);await kiesBron('dl:'+b.id)}
  clearInterval(CS.tik);let vorig=performance.now();CS.tik=setInterval(()=>{const n=performance.now(),d=Math.min(.25,(n-vorig)/1000);vorig=n;try{CS.g?.stap?.(d);CS.teken();if(n-(CS.miniT||0)>95&&regieEr()&&!CS.miniB){CS.miniT=n;CS.miniB=true;createImageBitmap(CS.c,{resizeWidth:960,resizeHeight:540,resizeQuality:'medium'}).then(csm=>CS.naarRegie({csm})).catch(()=>{}).finally(()=>{CS.miniB=false})}}catch(e){console.error(e)}},33);if(S.scene!=='game')scene('game');CS.Dc.haak()||!S.cs.chat?CS.zeg('Het spel staat op je stream.','ok'):CS.zeg('Het spel staat op je stream, maar er is geen controller naar Discord gestuurd. Stel die eerst in bij Controller in Discord.','bad');CS.stuur();pushState();CS.Dc.vanzelf()},
 async stop(wissel){if(regie)return tell({csd:['stop']});clearInterval(CS.tik);const g=CS.g;CS.g=null;try{await g?.weg?.()}catch(e){console.error(e)}if(!wissel&&S.cs.on){S.cs.on=false;save()}if(!wissel&&CS.bron){const b=CS.bron;CS.bron=null;const i=DEEL.indexOf(b);if(i>=0)DEEL.splice(i,1);b.s.getTracks().forEach(t=>t.stop());localStorage.removeItem('jaspertv.spelbron');const L=bronnen();if(L.some(q=>q[0]===CS.wasBron))await kiesBron(CS.wasBron);else{S.dev.game='';$('s-game').value='';await video('game')}save();hNu();CS.zeg('Spel gestopt. Je gewone beeld staat weer aan.');pushState();CS.Dc.vanzelf()}CS.stuur()},
 /* wie mag meespelen; tot 0 is oneindig */
 spelers:new Map(),mag:u=>S.cs.chat&&!S.cs.uit.some(q=>q.u===u&&(!q.tot||q.tot>Date.now()))&&CB.straf(u)?.s!=='alles',
 zetMag(u,n,min){if(regie)return tell({csd:['mag',u,n,min]});S.cs.uit=S.cs.uit.filter(q=>q.u!==u&&(!q.tot||q.tot>Date.now()));if(min!==null)S.cs.uit=[...S.cs.uit,{u,n,tot:min?Date.now()+min*6e4:0}].slice(-60);save();toast(min===null?`${n} speelt weer mee.`:`${n} speelt niet mee, ${CB.duur(min)}.`);CS.stuur()},
 /* bericht uit de chat; geeft waar terug als het een zet was. Zulke berichten komen niet in de chat en worden niet voorgelezen */
 chat(d){if(CS.g?.s==='kast')return false;/* spelcomputers bedien je met de controller, niet met typen */return CS.zet(String(d.content||'').trim(),d.author.id,CS.naam(d))},
 zet(t,u,n){const g=CS.g;if(!g)return false;const z=g.lees(t);if(z===null)return false;if(CS.mag(u)){CS.spelers.set(u,{n,at:Date.now()});g.zetChat(z,u,n)}return true},
 doe(L){if(regie)return tell({csd:L});const[a,...r]=L;if(a==='start')return CS.start(...r);if(a==='stop')return CS.stop();if(a==='mag')return CS.zetMag(...r);if(a==='pad')return CS.Dc.stuur();if(a==='inst'){S.cs[r[0]]=r[1];save();if(r[0]==='chat')CS.Dc.vanzelf();return CS.stuur()}CS.g?.doe?.(a,...r);CS.stuur()},
 naarRegie(m){try{bus.postMessage(m)}catch{}},
 stuur(){const v=CS.g?{s:CS.g.s,...CS.g.zicht()}:null;CS.v=v;CS.sp=[...CS.spelers].map(([u,q])=>({u,n:q.n}));if(isBig){CS.naarRegie({csv:v,csp:CS.sp});CS.Dc.bij()}CS.ui()},
 zeg(t,k=''){if($('cs-st'))say('cs-st',t,k)},

 /* ---- stemmen: de eerste stem start de klok, daarna wint de meeste ---- */
 Stem:class{constructor(sec){this.sec=sec;this.m=new Map();this.tot=0}zet(u,k){this.m.set(u,k);if(!this.tot)this.tot=Date.now()+this.sec()*1000}telling(){const t={};for(const k of this.m.values())t[k]=(t[k]||0)+1;return t}rest(){return this.tot?Math.max(0,this.tot-Date.now()):0}klaar(){if(!this.tot||Date.now()<this.tot)return null;const t=this.telling(),h=Math.max(...Object.values(t)),L=Object.keys(t).filter(k=>t[k]===h),r=L[Math.floor(Math.random()*L.length)];this.leeg();return[r,h]}leeg(){this.m.clear();this.tot=0}},

 /* ---- tekenen ---- */
 vlak(x,y,w,h,r,k){const c=CS.x;c.fillStyle=k;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},
 txt(t,x,y,m,k='#fff',a='left',d=600,max){const c=CS.x;c.font=`${d} ${m}px "Avenir Next",Avenir,system-ui,sans-serif`;c.textAlign=a;c.textBaseline='middle';c.fillStyle=k;max?c.fillText(t,x,y,max):c.fillText(t,x,y)},
 teken(){const c=CS.x,g=CS.g;if(!c||!g)return;c.save();c.scale(1.5,1.5);try{achTeken(c,performance.now()/1000,S.style)}catch{}c.restore();c.globalAlpha=1;c.fillStyle='#050318b8';c.fillRect(0,0,1920,1080);g.teken(c);CS.vlak(1460,330,420,700,16,'#0a0726dd');CS.txt(g.s==='kast'?(S.cs.mode==='stem'&&g.st.tot?`Stemmen, nog ${Math.ceil(g.st.rest()/1000)} sec`:'Wie drukte wat'):'Zetten',1484,366,26,S.style.c1);const L=CS.log.slice(-13).reverse();L.forEach((q,i)=>{const y=412+i*47,v=Math.max(.35,1-i*.055);c.globalAlpha=v;CS.txt(q.n,1484,y,24,q.k||CS.kl(q.n),'left',600,215);CS.vlak(1712,y-19,144,38,8,i?'#ffffff1a':S.style.c1);CS.txt(q.t,1784,y+1,22,i?'#fff':'#12052f','center',700,136)});c.globalAlpha=1;if(!L.length)CS.txt(g.s==='kast'?'Klik mee in #jasper-controller':'Nog niemand. Typ mee!',1484,412,23,'#b0abe6','left',500,372)},
 uitleg(kop,R){const y=330,h=52+R.length*32;CS.vlak(40,y,520,h,16,'#0a0726dd');CS.txt(kop,64,y+30,25,S.style.c1);R.forEach((r,i)=>CS.txt(r,64,y+66+i*32,22,'#e9e6ff','left',500,474))},
 klok(st,x,y,w){if(!st.tot)return;const f=st.rest()/(st.sec()*1000);CS.vlak(x,y,w,12,6,'#ffffff22');CS.vlak(x,y,Math.max(12,w*f),12,6,S.style.c2)}
};

/* ==== boter-kaas-en-eieren ==== */
CS.Bke=class{constructor(){this.s='bke';this.st=new CS.Stem(()=>S.cs.sec);this.punt={chat:0,jasper:0};this.begin='chat';this.nieuw()}
 nieuw(){this.b=Array(9).fill('');this.beurt=this.begin;this.begin=this.begin==='chat'?'jasper':'chat';this.eind='';this.lijn=null;this.st.leeg()}
 static L=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 zet(i,wie){if(this.eind||this.beurt!==wie||this.b[i])return false;this.b[i]=wie;const l=CS.Bke.L.find(q=>q.every(j=>this.b[j]===wie));if(l){this.eind=wie;this.lijn=l;this.punt[wie]++}else if(this.b.every(Boolean))this.eind='gelijk';this.beurt=wie==='chat'?'jasper':'chat';this.st.leeg();if(this.eind)banner(this.eind==='gelijk'?'Gelijkspel!':this.eind==='chat'?'De chat wint!':'Jasper wint!','var(--gold)');CS.stuur();return true}
 lees(t){return/^[1-9]$/.test(t)?t-1:null}
 zetChat(i,u,n){if(this.beurt!=='chat'||this.eind||this.b[i])return;this.st.zet(u,i);CS.noteer(n,'vak '+(i+1))}
 doe(a,i){if(a==='zet'&&this.zet(i,'jasper'))CS.noteer('Jasper','vak '+(i+1));if(a==='nieuw')this.nieuw()}
 stap(){if(this.beurt==='chat'&&!this.eind){const r=this.st.klaar();if(r)this.zet(+r[0],'chat')}}
 zicht(){return{b:this.b,beurt:this.beurt,eind:this.eind,punt:this.punt}}
 teken(c){const X=640,Y=250,Z=213,t=this.st.telling();CS.vlak(X-30,Y-190,Z*3+60,Z*3+260,26,'#0a0726dd');CS.txt('Chat',X,Y-140,40,S.style.c2);CS.txt('Jasper',X+Z*3,Y-140,40,S.style.c1,'right');CS.txt(`${this.punt.chat} – ${this.punt.jasper}`,X+Z*1.5,Y-138,56,'#fff','center',700);CS.txt(this.eind?(this.eind==='gelijk'?'Gelijkspel':this.eind==='chat'?'De chat wint':'Jasper wint'):this.beurt==='chat'?(this.st.tot?`Chat kiest, nog ${Math.ceil(this.st.rest()/1000)} sec`:'Chat is aan de beurt, typ een cijfer'):'Jasper is aan de beurt',X+Z*1.5,Y-70,30,'#e9e6ff','center',500);if(!this.eind&&this.beurt==='chat')CS.klok(this.st,X,Y-40,Z*3);
  for(let i=0;i<9;i++){const x=X+i%3*Z,y=Y+(i/3|0)*Z,w=this.lijn?.includes(i);CS.vlak(x+6,y+6,Z-12,Z-12,16,w?'#ffffff33':'#ffffff12');const v=this.b[i];c.lineWidth=20;c.lineCap='round';if(v==='chat'){c.strokeStyle=S.style.c2;c.beginPath();c.arc(x+Z/2,y+Z/2,56,0,7);c.stroke()}else if(v){c.strokeStyle=S.style.c1;c.beginPath();c.moveTo(x+58,y+58);c.lineTo(x+Z-58,y+Z-58);c.moveTo(x+Z-58,y+58);c.lineTo(x+58,y+Z-58);c.stroke()}else{CS.txt(i+1,x+Z/2,y+Z/2,80,'#ffffff40','center',700);if(t[i]){CS.vlak(x+Z-72,y+18,54,42,21,S.style.c2);CS.txt(t[i],x+Z-45,y+40,26,'#07052e','center',700)}}}c.lineCap='butt';
  CS.uitleg('Zo speel je mee',['Typ het cijfer van een vak, 1 tot en met 9.','De meeste stemmen winnen.','Chat is het rondje, Jasper het kruis.'])}};

/* ==== zeeslag, 8 bij 8 ==== */
CS.Zee=class{constructor(){this.s='zee';this.N=8;this.S=[4,3,3,2];this.st=new CS.Stem(()=>S.cs.sec);this.punt={chat:0,jasper:0};this.nieuw()}
 vloot(){const N=this.N;for(;;){const V=[];let ok=true;for(const l of this.S){let k=0;for(;k<300;k++){const h=Math.random()<.5,x=Math.floor(Math.random()*(h?N-l+1:N)),y=Math.floor(Math.random()*(h?N:N-l+1)),q=[...Array(l)].map((_,i)=>h?y*N+x+i:(y+i)*N+x);if(q.some(p=>V.some(s=>s.some(r=>Math.abs(r%N-p%N)<=1&&Math.abs((r/N|0)-(p/N|0))<=1))))continue;V.push(q);break}if(k===300){ok=false;break}}if(ok)return V}}
 nieuw(){this.V={jasper:this.vloot(),chat:this.vloot()};this.schot={chat:new Set(),jasper:new Set()};this.beurt='chat';this.eind='';this.laatst=null;this.st.leeg()}
 naam(i){return'ABCDEFGH'[i%8]+((i/8|0)+1)}
 raak(wie,i){return this.V[wie==='chat'?'jasper':'chat'].find(s=>s.includes(i))}
 schiet(wie,i){if(this.eind||this.beurt!==wie||this.schot[wie].has(i))return null;const s=this.schot[wie];s.add(i);this.laatst={wie,i,at:Date.now()};const r=this.raak(wie,i),z=r&&r.every(q=>s.has(q));if(z&&this.V[wie==='chat'?'jasper':'chat'].every(b=>b.every(q=>s.has(q)))){this.eind=wie;this.punt[wie]++;banner(wie==='chat'?'De chat wint de zeeslag!':'Jasper wint de zeeslag!','var(--gold)')}else if(z)banner(`Schip van ${wie==='chat'?'Jasper':'de chat'} gezonken!`,'var(--ember)');if(!r)this.beurt=wie==='chat'?'jasper':'chat';this.st.leeg();return z?'gezonken':r?'raak':'mis'}
 lees(t){const m=/^([a-h])\s*([1-8])$/i.exec(t);return m?'abcdefgh'.indexOf(m[1].toLowerCase())+(m[2]-1)*8:null}
 zetChat(i,u,n){if(this.beurt!=='chat'||this.eind||this.schot.chat.has(i))return;this.st.zet(u,i);CS.noteer(n,this.naam(i))}
 doe(a,i){if(a==='zet'){const r=this.schiet('jasper',i);if(r)CS.noteer('Jasper',this.naam(i)+' '+r)}if(a==='nieuw')this.nieuw();if(a==='schud'&&!this.schot.chat.size&&!this.schot.jasper.size)this.V.jasper=this.vloot()}
 stap(){if(this.beurt==='chat'&&!this.eind){const r=this.st.klaar();if(r){const q=this.schiet('chat',+r[0]);CS.noteer('De chat',this.naam(+r[0])+' '+q);CS.stuur()}}}
 /* alleen naar het regiepaneel: daar ziet Jasper zijn eigen vloot */
 zicht(){const v=(wie)=>[...this.schot[wie]].map(i=>[i,this.raak(wie,i)?1:0]);return{beurt:this.beurt,eind:this.eind,punt:this.punt,vloot:this.V.jasper.flat(),opmij:v('chat'),mijn:v('jasper'),mag:!this.schot.chat.size&&!this.schot.jasper.size}}
 bord(c,X,Y,wie,kop,kl){const Z=46,N=8,s=this.schot[wie],ander=wie==='chat'?'jasper':'chat',t=wie==='chat'?this.st.telling():{};CS.txt(kop,X+34+Z*4,Y-62,28,kl,'center',600,400);for(let i=0;i<N;i++){CS.txt('ABCDEFGH'[i],X+34+Z*i+Z/2,Y-20,24,'#b0abe6','center');CS.txt(i+1,X+14,Y+Z*i+Z/2,24,'#b0abe6','center')}
  for(let i=0;i<64;i++){const x=X+34+i%8*Z,y=Y+(i/8|0)*Z,r=s.has(i)&&this.raak(wie,i),z=r&&r.every(q=>s.has(q)),bloot=this.eind&&this.V[ander].some(q=>q.includes(i));CS.vlak(x+2,y+2,Z-4,Z-4,7,z?'#a3262f':r?'#ff6a4a':bloot?'#8a8fb8':s.has(i)?'#2a4f8a':'#173a75');if(s.has(i)&&!r){c.fillStyle='#bfe0ff';c.beginPath();c.arc(x+Z/2,y+Z/2,6,0,7);c.fill()}if(r){c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.moveTo(x+14,y+14);c.lineTo(x+Z-14,y+Z-14);c.moveTo(x+Z-14,y+14);c.lineTo(x+14,y+Z-14);c.stroke()}if(t[i]){CS.vlak(x+5,y+7,Z-10,Z-14,10,S.style.c2);CS.txt(t[i],x+Z/2,y+Z/2+1,24,'#07052e','center',700)}const l=this.laatst;if(l&&l.wie===wie&&l.i===i&&Date.now()-l.at<2600){c.strokeStyle='#fff';c.lineWidth=4;c.globalAlpha=.4+.6*Math.abs(Math.sin((Date.now()-l.at)/160));c.strokeRect(x,y,Z,Z);c.globalAlpha=1}}
  const over=this.V[ander].filter(q=>!q.every(p=>s.has(p))).length;CS.txt(over===1?'Nog 1 schip':'Nog '+over+' schepen',X+34+Z*4,Y+Z*8+34,24,'#e9e6ff','center',500)}
 teken(c){CS.vlak(582,150,856,730,26,'#0a0726dd');CS.txt(`Chat ${this.punt.chat} – ${this.punt.jasper} Jasper`,1010,200,38,'#fff','center',700);CS.txt(this.eind?(this.eind==='chat'?'De chat wint!':'Jasper wint!'):this.beurt==='chat'?(this.st.tot?`Chat kiest, nog ${Math.ceil(this.st.rest()/1000)} sec`:'Chat mag schieten, typ bijvoorbeeld B5'):'Jasper mag schieten',1010,254,30,S.style.c2,'center',500);if(this.beurt==='chat'&&!this.eind)CS.klok(this.st,710,284,600);this.bord(c,594,390,'chat','Zee van Jasper',S.style.c1);this.bord(c,1008,390,'jasper','Zee van de chat',S.style.c2);CS.uitleg('Zo speel je mee',['Typ een vak, zoals B5 of G2.','De meeste stemmen winnen.','Raak? Dan mag je nog een keer.'])}};

