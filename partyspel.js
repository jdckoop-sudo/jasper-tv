/* Partygames: iedereen speelt op zijn eigen telefoon (party.html), ook de streamer. De stream laat alleen zien wat iedereen mag zien.
   Het streamvenster rekent alles uit. Elke telefoon krijgt een eigen scherm toegestuurd en stuurt alleen zijn antwoord terug,
   versleuteld via de doorgeefdienst (koppeling.js). De code op de stream geeft alleen toegang tot dit spel. */
"use strict";
const PY={MAX:16,KL:['#ff62d2','#4fe3ff','#ffd166','#8dff9a','#c9a0ff','#ff9d6b','#7fa8ff','#ff7b88','#5ef0c0','#f3dc8f','#e07bff','#9fd0ff','#ffb3d9','#b6e36a','#ff8a3d','#d9d4ff'],
 INKT:['#17132e','#ff4d5e','#ff8a3d','#ffd166','#3fbf7a','#2f7bff','#8b5cff','#8f5a2b','#ffffff'],DIK:[6,14,34],
 t:v=>PY.taal()==='en'?v.split('|')[1]:v.split('|')[0],
 schud(L){L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},
 plat:s=>String(s).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/^(de|het|een|the|a|an)\s+/,'').replace(/[^\p{L}\d]/gu,''),
 /* pakt n dingen die nog niet aan de beurt zijn geweest; is alles geweest, dan begint de lijst opnieuw */
 pak(k,L,n){let o={};try{o=JSON.parse(localStorage.getItem('jaspertv.partyop')||'{}')}catch{}let op=Array.isArray(o[k])?o[k].filter(i=>i<L.length):[],vrij=L.map((_,i)=>i).filter(i=>!op.includes(i));if(vrij.length<n){op=[];vrij=L.map((_,i)=>i)}const uit=PY.schud(vrij).slice(0,n);o[k]=[...op,...uit];try{localStorage.setItem('jaspertv.partyop',JSON.stringify(o))}catch{}return uit.map(i=>L[i])},
 ver(a,b){if(Math.abs(a.length-b.length)>1)return 9;const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let v=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const w=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,v+(a[i-1]===b[j-1]?0:1));v=w}}return m[b.length]},
 net(s,n){s=String(s??'').replace(/[\p{C}<>]/gu,'').replace(/\s+/g,' ').trim();return CB.streep([...s].slice(0,n).join(''))},
 sleutel(nieuw){let k=localStorage.getItem('jaspertv.party')||'';if(nieuw||!Koppeling.schoon(k)){k=Koppeling.newCode();localStorage.setItem('jaspertv.party',k)}return k},
 adres:()=>new URL(location.hostname==='localhost'?'party.html':'party',location.href).href.split(/[?#]/)[0],url:()=>PY.adres()+'#'+PY.sleutel(),
 qr(c,z=6,rand=4){const q=qrcode(0,'L');q.addData(PY.url());q.make();const n=q.getModuleCount(),x=c.getContext('2d');c.width=c.height=(n+2*rand)*z;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.width);x.fillStyle='#000';for(let y=0;y<n;y++)for(let i=0;i<n;i++)if(q.isDark(y,i))x.fillRect((i+rand)*z,(y+rand)*z,z,z);return c},
 /* ---- tekenen op de stream ---- */
 B:{x:590,y:120,w:840,h:850},
 /* tekst van spelers en vragen gaat nooit door de vertaling */
 /* het spel kan een andere taal hebben dan het paneel */
 taal:()=>S.cs.pt==='nl'||S.cs.pt==='en'?S.cs.pt:S.taal==='nl'?'nl':'en',
 in(t,f){const o=TAAL.nu;TAAL.nu=t;try{return f()}finally{TAAL.nu=o}},rauw:f=>PY.in('nl',f),
 tx:(...a)=>PY.rauw(()=>CS.txt(...a)),
 regels(t,w,m,d){const c=CS.x;return PY.rauw(()=>{c.font=CS.font(d,m);const R=[];let r='';for(let q of String(t).split(' ')){while(c.measureText(q).width>w&&q.length>1){let i=q.length-1;while(i>1&&c.measureText(q.slice(0,i)).width>w)i--;if(r)R.push(r),r='';R.push(q.slice(0,i));q=q.slice(i)}const p=r?r+' '+q:q;if(c.measureText(p).width>w){R.push(r);r=q}else r=p}R.push(r);return R})},
 /* tekst die altijd in het vak past, gecentreerd */
 blok(t,x,y,w,h,m,k='#fff',d=700){let R;for(;m>15;m-=2){R=PY.regels(t,w,m,d);CS.x.font=CS.font(d,m);/* liever iets kleiner dan een woord doormidden */if(R.length*m*1.22<=h&&(m<=20||!String(t).split(/\s+/).some(q=>CS.x.measureText(q).width>w)))break}const l=m*1.22,y0=y+h/2-(R.length-1)*l/2;R.forEach((r,i)=>PY.tx(r,x+w/2,y0+i*l,m,k,'center',d));return R.length},
 /* een tekening: strepen van [kleur, dikte, x, y, x, y, ...] op een vel van 1000 bij 750 */
 /* het vel wordt bewaard: alleen nieuwe strepen komen erbij, zodat ook een volle tekening soepel blijft */
 vel(L){const M=PY.VM??=new WeakMap();let v=M.get(L);if(!v){v={k:document.createElement('canvas'),n:0,l:0,s:0,m:0};v.k.width=1000;v.k.height=750;M.set(L,v)}const c=v.k.getContext('2d'),n=L.length,i=v.n-1,q=L[i],kop=(q,l)=>{let a=0;for(let j=0;j<l;j++)a=(a*31+q[j])%1000003;return a},som=k=>{let a=0;for(let j=0;j<k;j++)a+=L[j].length;return a};
  if(v.n&&n>=v.n&&q.length>=v.l&&som(i)===v.m&&kop(q,v.l)===v.s){if(q.length>v.l)PY.strepen(c,[[q[0],q[1],...q.slice(v.l-2)]]);if(n>v.n)PY.strepen(c,L.slice(v.n))}else{c.fillStyle='#fff';c.fillRect(0,0,1000,750);PY.strepen(c,L)}
  v.n=n;if(n){v.m=som(n-1);v.l=L[n-1].length;v.s=kop(L[n-1],v.l)}return v.k},
 plaat(L,x,y,w){const c=CS.x;c.save();c.beginPath();c.roundRect(x,y,w,w*.75,18);c.fillStyle='#fff';c.fill();c.clip();if(L)c.drawImage(PY.vel(L),x,y,w,w*.75);c.restore()},
 strepen(c,L){c.lineCap=c.lineJoin='round';for(const q of L||[]){if(!q||q.length<4)continue;c.strokeStyle=c.fillStyle=PY.INKT[q[0]]||'#17132e';c.lineWidth=PY.DIK[q[1]]||6;c.beginPath();if(q.length<6){c.arc(q[2],q[3],c.lineWidth/2,0,7);c.fill();continue}c.moveTo(q[2],q[3]);for(let i=4;i<q.length-1;i+=2)c.lineTo(q[i],q[i+1]);c.stroke()}},
};

/* ---- spelvormen voor de vraagspellen: ieder voor zich, battle royale (drie levens) en team battle (twee teams met een eigen chat) ---- */
const PM={LV:3,N:{'':'Ieder voor zich',br:'Battle royale',tm:'Team battle'},U:{'':'Wie de meeste punten haalt, wint.',br:'Drie levens. Fout is een leven kwijt, en de tijd wordt steeds korter. De laatste die overblijft, wint.',tm:'Twee teams tegen elkaar. Overleg in de teamchat op je telefoon.'},T:['Team Roze','Team Blauw'],K:['#ff62d2','#4fe3ff'],
 hart(x,y,r,k){const c=CS.x;c.save();c.translate(x,y);c.scale(r/10,r/10);c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-14,-2,-8,-12,0,-5);c.bezierCurveTo(8,-12,14,-2,0,8);c.fillStyle=k;c.fill();c.restore()}};
/* ---- de spellen: start, door (volgende stap), wie (op wie we wachten), in (antwoord), scherm (telefoon) en teken (stream) ---- */
const PG={
 teken:{n:'Teken en raad',min:2,u:'Eén speler tekent, de rest raadt op de telefoon. Snel raden geeft meer punten.',
  start(G){const L=G.actief().map(p=>p.id);G.d={volg:[...PY.schud(L),...(L.length<4?PY.schud(L):[])],i:-1};G.rn=G.d.volg.length;this.volgende(G)},
  volgende(G){const d=G.d;do d.i++;while(d.i<d.volg.length&&!G.leeft(d.volg[d.i]));if(d.i>=d.volg.length)return G.eind();G.r=d.i+1;G.ga('kies',15,{wie:d.volg[d.i],w:PY.pak('woord',PV.woord.split(';'),3).map(PY.t),woord:'',l:[],goed:[],fout:[],plus:{}})},
  door(G){const d=G.d;if(G.fase==='kies'){d.woord=d.w[G.a.get(d.wie)??0];d.hint=PY.schud([...d.woord].map((c,i)=>/[\p{L}\d]/u.test(c)?i:-1).filter(i=>i>=0));return G.ga('teken',80)}if(G.fase==='teken')return G.ga('uit',7);this.volgende(G)},
  wie(G){return G.fase==='kies'?G.P.has(G.d.wie)?[G.P.get(G.d.wie)]:null:G.fase==='teken'?G.actief().filter(p=>p.id!==G.d.wie):null},
  in(G,p,v){const d=G.d;if(G.fase==='kies'){if(p.id===d.wie&&d.w[v]!==undefined)G.a.set(p.id,v);return}if(G.fase!=='teken'||p.id===d.wie||G.a.has(p.id)||typeof v!=='string')return;const t=PY.net(v,30),a=PY.plat(v),b=PY.plat(d.woord);if(!a)return;
   if(a===b){const q=50+Math.round(5*G.rest()/G.duur)*10;G.a.set(p.id,1);d.goed.push(p.id);G.punt(p.id,q);G.punt(d.wie,25);return}const bij=b.length>3&&PY.ver(a,b)===1;if(!bij&&!a.includes(b))d.fout=[...d.fout,{n:p.n,k:p.k,t}].slice(-5);p.m=bij?'Bijna goed!':'Nog niet goed'},
  lijn:(G,p)=>G.fase==='teken'&&p.id===G.d.wie?G.d.l:null,
  scherm(G,p){const d=G.d,ik=p.id===d.wie;if(G.fase==='kies')return ik?{k:'keuze',kop:'Wat ga je tekenen?',o:d.w.map((t,i)=>({i,t}))}:{k:'wacht',kop:'Zo mag je raden',tx:G.naam(d.wie),t:'kiest een woord'};if(G.fase==='teken')return ik?{k:'teken',kop:'Teken dit',tx:d.woord}:G.a.has(p.id)?{k:'wacht',kop:'Goed geraden!',plus:d.plus[p.id]}:{k:'tekst',kop:'Wat is het?',hint:'Typ je antwoord',max:30,vaak:1,m:p.m||''};return{k:'wacht',kop:'Het woord was',tx:d.woord,plus:d.plus[p.id]||0}}},

 leugen:{n:'Zoek de leugen',min:3,u:'Verzin een nepantwoord en laat de rest erin trappen. Wie vindt het echte antwoord?',
  start(G){G.d={L:PY.pak('leugen',PV.leugen,5),i:-1};G.rn=5;this.volgende(G)},
  volgende(G){const d=G.d;if(++d.i>=d.L.length)return G.eind();const q=d.L[d.i],e=PY.taal()==='en'?2:0;G.r=d.i+1;G.ga('verzin',60,{q:q[e],goed:q[e+1],plus:{}})},
  door(G){const d=G.d;if(G.fase==='verzin'){const M=new Map();for(const[u,t]of G.a){const k=PY.plat(t);M.has(k)?M.get(k).van.push(u):M.set(k,{t,van:[u]})}d.o=PY.schud([{t:d.goed,van:null},...M.values()]);if(d.o.length<3){const extra=PY.schud(PV.leugen.map(q=>q[PY.taal()==='en'?3:1]).filter(t=>t!==d.goed)).slice(0,3-d.o.length);d.o=PY.schud([...d.o,...extra.map(t=>({t,van:[]}))])}return G.ga('kies',35)}
   if(G.fase==='kies'){d.k=[...G.a];for(const[u,i]of G.a){const o=d.o[i];if(!o.van)G.punt(u,100);else for(const v of o.van)G.punt(v,50)}return G.ga('uit',12)}this.volgende(G)},
  wie:G=>/verzin|kies/.test(G.fase)?G.actief():null,
  in(G,p,v){const d=G.d;if(G.fase==='verzin'&&typeof v==='string'){const t=PY.net(v,40);if(!PY.plat(t))return;if(PY.plat(t)===PY.plat(d.goed)){p.m='Dat is het echte antwoord! Verzin iets anders.';return}p.m='';G.a.set(p.id,t)}else if(G.fase==='kies'&&d.o[v]&&!d.o[v].van?.includes(p.id))G.a.set(p.id,v)},
  scherm(G,p){const d=G.d;if(G.fase==='verzin')return G.a.has(p.id)?G.klaarS():{k:'tekst',kop:'Verzin een nepantwoord',tx:d.q,hint:'Jouw leugen',max:40,m:p.m||''};if(G.fase==='kies')return G.a.has(p.id)?G.klaarS():{k:'keuze',kop:'Welke is echt?',tx:d.q,o:d.o.map((o,i)=>({i,t:o.t,uit:o.van?.includes(p.id)?1:0}))};return{k:'wacht',kop:'Het echte antwoord',tx:d.goed,plus:d.plus[p.id]||0}}},

 beste:{n:'Beste antwoord',min:3,u:'Maak de zin zo grappig mogelijk af. Daarna stemt iedereen op de leukste.',
  start(G){G.d={L:PY.pak('beste',PV.beste.split('\n'),5).map(PY.t),i:-1};G.rn=5;this.volgende(G)},
  volgende(G){const d=G.d;if(++d.i>=d.L.length)return G.eind();G.r=d.i+1;G.ga('schrijf',60,{q:d.L[d.i],plus:{}})},
  door(G){const d=G.d;if(G.fase==='schrijf'){d.o=PY.schud([...G.a].map(([u,t])=>({u,t,s:0})));return d.o.length>1?G.ga('stem',35):this.volgende(G)}if(G.fase==='stem'){for(const i of G.a.values())d.o[i].s++;const m=Math.max(...d.o.map(o=>o.s));for(const o of d.o)G.punt(o.u,o.s*50+(m&&o.s===m?50:0));d.m=m;return G.ga('uit',10)}this.volgende(G)},
  wie:G=>G.fase==='schrijf'?G.actief():G.fase==='stem'?G.actief().filter(p=>G.d.o.some(o=>o.u!==p.id)):null,
  in(G,p,v){const d=G.d;if(G.fase==='schrijf'&&typeof v==='string'){const t=PY.net(v,60);if(PY.plat(t))G.a.set(p.id,t)}else if(G.fase==='stem'&&d.o[v]&&d.o[v].u!==p.id)G.a.set(p.id,v)},
  scherm(G,p){const d=G.d;if(G.fase==='schrijf')return G.a.has(p.id)?G.klaarS():{k:'tekst',kop:'Maak af',tx:d.q,hint:'Jouw antwoord',max:60};if(G.fase==='stem')return G.a.has(p.id)?G.klaarS():{k:'keuze',kop:'Welke is het leukst?',tx:d.q,o:d.o.map((o,i)=>({i,t:o.t,uit:o.u===p.id?1:0}))};return{k:'wacht',kop:'De uitslag staat op de stream',plus:d.plus[p.id]||0}}},

 wie:{n:'Wie van ons?',min:3,u:'"Wie komt altijd te laat?" Stem op elkaar en scoor als je het met de meesten eens bent.',
  start(G){G.d={L:PY.pak('wie',PV.wie.split('\n'),8).map(PY.t),i:-1};G.rn=8;this.volgende(G)},
  volgende(G){const d=G.d;if(++d.i>=d.L.length)return G.eind();G.r=d.i+1;G.ga('stem',25,{q:d.L[d.i],o:G.actief().map(p=>p.id),plus:{}})},
  door(G){const d=G.d;if(G.fase==='stem'){d.s=d.o.map((u,i)=>({u,s:[...G.a.values()].filter(v=>v===i).length}));const m=Math.max(0,...d.s.map(q=>q.s));for(const[u,i]of G.a)if(m&&d.s[i].s===m)G.punt(u,50);d.m=m;return G.ga('uit',8)}this.volgende(G)},
  wie:G=>G.fase==='stem'?G.actief():null,in(G,p,v){if(G.fase==='stem'&&G.d.o[v]!==undefined)G.a.set(p.id,v)},
  scherm(G,p){const d=G.d;if(G.fase==='stem')return G.a.has(p.id)?G.klaarS():{k:'keuze',kop:'Stem op een speler',tx:d.q,wk:1,o:d.o.map((u,i)=>({i,t:G.naam(u),k:G.kleur(u),hd:G.P.get(u)?.hd||0}))};return{k:'wacht',kop:'De uitslag staat op de stream',plus:d.plus[p.id]||0}}},

 bedrieger:{n:'De bedrieger',min:3,u:'Iedereen kent het geheime woord, behalve één speler. Geef een hint en ontmasker de bedrieger.',
  start(G){G.d={i:-1};G.rn=3;this.volgende(G)},
  volgende(G){const d=G.d;if(++d.i>=G.rn)return G.eind();G.r=d.i+1;const L=PY.schud(G.actief().map(p=>p.id));if(L.length<2)return G.eind();const[c,w]=PY.pak('bedrieger',PV.bedrieger,1)[0],W=PY.schud(w.split(';').map(PY.t));G.ga('woord',12,{cat:PY.t(c),W:W.slice(0,6),woord:W[Math.random()*6|0],dief:L[Math.random()*L.length|0],volg:L.length<5?[...L,...L]:L,h:-1,hint:[],o:[...L],plus:{},pak:0,raak:0})},
  beurt(G){const d=G.d;do d.h++;while(d.h<d.volg.length&&!G.leeft(d.volg[d.h]));d.h<d.volg.length?G.ga('hint',35):G.ga('stem',40)},
  door(G){const d=G.d;if(G.fase==='woord')return this.beurt(G);if(G.fase==='hint'){const u=d.volg[d.h];d.hint.push({h:d.h,u,t:G.a.get(u)||'...'});return this.beurt(G)}
   if(G.fase==='stem'){d.s=d.o.map((u,i)=>({u,s:[...G.a.values()].filter(v=>v===i).length}));const m=Math.max(0,...d.s.map(q=>q.s)),T=d.s.filter(q=>q.s===m);d.pak=m&&T.length===1&&T[0].u===d.dief?1:0;for(const[u,i]of G.a)if(d.o[i]===d.dief&&u!==d.dief)G.punt(u,50);if(d.pak){for(const u of d.o)if(u!==d.dief)G.punt(u,50);return G.ga('gok',20)}G.punt(d.dief,150);return G.ga('uit',10)}
   if(G.fase==='gok'){const v=G.a.get(d.dief);d.raak=v!==undefined&&d.W[v]===d.woord?1:0;if(d.raak)G.punt(d.dief,100);return G.ga('uit',10)}this.volgende(G)},
  wie(G){const d=G.d,u=G.fase==='hint'?d.volg[d.h]:G.fase==='gok'?d.dief:'';return u?G.P.has(u)?[G.P.get(u)]:null:G.fase==='stem'?G.actief().filter(p=>d.o.includes(p.id)):null},
  in(G,p,v){const d=G.d;if(G.fase==='hint'&&p.id===d.volg[d.h]&&typeof v==='string'){const t=PY.net(v,24);if(!PY.plat(t))return;if(PY.plat(t)===PY.plat(d.woord)&&p.id!==d.dief){p.m='Dat is het woord zelf! Geef een andere hint.';return}p.m='';G.a.set(p.id,t)}else if(G.fase==='stem'&&d.o[v]&&d.o[v]!==p.id&&d.o.includes(p.id))G.a.set(p.id,v);else if(G.fase==='gok'&&p.id===d.dief&&d.W[v])G.a.set(p.id,v)},
  scherm(G,p){const d=G.d,dief=p.id===d.dief,mee=d.o.includes(p.id);if(!mee)return{k:'wacht',kop:'Je doet mee vanaf de volgende ronde'};const rol=dief?{gh:1,kop:'Jij bent de bedrieger!',tx:d.cat,t:'Je kent alleen het onderwerp. Doe alsof je het woord weet.'}:{gh:1,kop:'Het geheime woord',tx:d.woord,t:'Eén speler kent dit woord niet.'};
   if(G.fase==='woord')return{k:'wacht',...rol};if(G.fase==='hint')return p.id===d.volg[d.h]&&!G.a.has(p.id)?{k:'tekst',...rol,hint:'Jouw hint, liefst één woord',max:24,m:p.m||''}:{k:'wacht',...rol};if(G.fase==='stem')return G.a.has(p.id)?G.klaarS():{k:'keuze',kop:'Wie is de bedrieger?',wk:1,o:d.o.map((u,i)=>({i,t:G.naam(u),k:G.kleur(u),hd:G.P.get(u)?.hd||0,h:d.hint.find(q=>q.u===u)?.t||'',uit:u===p.id?1:0}))};if(G.fase==='gok')return dief?{k:'keuze',kop:'Betrapt! Welk woord was het?',o:d.W.map((t,i)=>({i,t}))}:{k:'wacht',kop:'Bedrieger gepakt!',t:'Raadt de bedrieger het woord, dan levert dat nog punten op.'};return{k:'wacht',kop:'Het woord was',tx:d.woord,plus:d.plus[p.id]||0}}},

 door:{n:'Doorgeeftekening',min:3,u:'Schrijf een zin, de volgende tekent hem en de volgende raadt wat het is. Zie hoe het misgaat.',
  start(G){const O=PY.schud(G.actief().map(p=>p.id));G.d={O,s:0,n:Math.min(O.length,6),k:O.map(()=>[]),vb:PY.pak('door',PV.door.split(';'),Math.min(O.length,16)).map(PY.t)};G.rn=G.d.n;G.r=1;G.ga('schrijf',50)},
  /* wie nu aan welke rij werkt */
  rij:(G,u)=>{const d=G.d,i=d.O.indexOf(u);return i<0?-1:(i-d.s+d.O.length*9)%d.O.length},
  door(G){const d=G.d;if(G.fase==='toon'){if(d.b<d.k[d.a].length-1)d.b++;else if(d.a<d.k.length-1){d.a++;d.b=0}else return G.eind(true);G.r=d.a+1;return G.ga('toon',d.k[d.a][d.b].l?7:5)}
   for(const u of d.O){const c=this.rij(G,u),v=d.k[c][d.s]??={u};if(G.fase==='teken')v.l??=[];else v.t=G.a.get(u)||v.t||(d.s?'?':d.vb[c%d.vb.length])}
   if(++d.s<d.n){G.r=d.s+1;return d.s%2?G.ga('teken',75):G.ga('raad',45)}G.rn=d.k.length;G.r=1;G.ga('toon',5,{a:0,b:0})},
  wie:G=>/schrijf|teken|raad/.test(G.fase)?G.actief().filter(p=>G.d.O.includes(p.id)):null,
  lijn(G,p){if(G.fase!=='teken'||G.a.has(p.id))return null;const c=this.rij(G,p.id);if(c<0)return null;const v=G.d.k[c][G.d.s]??={u:p.id,l:[]};return v.l},
  in(G,p,v){if(!G.d.O.includes(p.id))return;if(G.fase==='teken'){if(v===1)G.a.set(p.id,1);return}if(/schrijf|raad/.test(G.fase)&&typeof v==='string'){const t=PY.net(v,60);if(PY.plat(t))G.a.set(p.id,t)}},
  scherm(G,p){const d=G.d,c=this.rij(G,p.id);if(G.fase==='toon')return{k:'wacht',kop:'Kijk op de stream'};if(c<0)return{k:'wacht',kop:'Je doet mee met het volgende spel'};if(G.a.has(p.id))return G.klaarS();const v=d.k[c][d.s-1];if(G.fase==='schrijf')return{k:'tekst',kop:'Schrijf een gekke zin',t:'De volgende speler gaat hem tekenen.',hint:d.vb[c%d.vb.length],rauw:1,max:60};if(G.fase==='teken')return{k:'teken',kop:'Teken dit',tx:v?.t||'?',klaar:1};return{k:'tekst',kop:'Wat zie je hier?',l:v?.l||[],hint:'Beschrijf de tekening',max:60}}},

 quiz:{n:'Snelle quiz',min:1,mod:1,meer:()=>PY.pak('quiz',PV.quiz.split('\n'),5).map(r=>r.split('||')[PY.taal()==='en'?1:0].split('|')),veilig:G=>G.d.k.filter(q=>G.d.o[q[1]]===G.d.goed).map(q=>q[0]),u:'Vier antwoorden op je telefoon. Hoe sneller je goed zit, hoe meer punten.',
  start(G){const e=String(S.cs.qv||'').split('\n').map(r=>r.split('|').map(x=>x.trim()).filter(Boolean)).filter(r=>r.length>=3).map(r=>r.slice(0,5)),R=PY.schud(e).slice(0,10),L=[...R,...PY.pak('quiz',PV.quiz.split('\n'),10-R.length).map(r=>r.split('||')[PY.taal()==='en'?1:0].split('|'))];G.d={L,i:-1};G.rn=L.length;this.volgende(G)},
  volgende(G){const d=G.d;if(++d.i>=d.L.length)return G.eind();G.r=d.i+1;const[q,g,...f]=d.L[d.i];G.ga('vraag',G.tijd(20),{q,goed:g,o:PY.schud([g,...f]),plus:{},tt:{}})},
  door(G){const d=G.d;if(G.fase==='vraag'){for(const[u,i]of G.a)if(d.o[i]===d.goed)G.punt(u,50+Math.round(5*(d.tt[u]||0))*10);d.k=[...G.a];return G.ga('uit',7)}this.volgende(G)},
  wie:G=>G.fase==='vraag'?G.actief():null,in(G,p,v){if(G.fase==='vraag'&&!G.a.has(p.id)&&G.d.o[v]!==undefined){G.d.tt[p.id]=G.rest()/G.duur;G.a.set(p.id,v)}},
  scherm(G,p){const d=G.d;if(G.fase==='vraag')return G.a.has(p.id)?G.klaarS():{k:'keuze',kl:1,kop:'Kies snel',tx:d.q,o:d.o.map((t,i)=>({i,t}))};const g=d.k.some(([u,i])=>u===p.id&&d.o[i]===d.goed);return{k:'wacht',kop:g?'Goed!':'Helaas, het was',tx:g?'':d.goed,plus:d.plus[p.id]||0}}},

 schat:{n:'Schatting',min:2,mod:1,meer:()=>PY.pak('schat',PV.schat,4),veilig:G=>G.d.k.filter((q,i,L)=>i<Math.ceil(L.length/2)||q[1]===G.d.goed).map(q=>q[0]),u:'Hoe hoog, hoeveel, in welk jaar? Wie het dichtst bij zit, wint de ronde.',
  start(G){G.d={L:PY.pak('schat',PV.schat,6),i:-1};G.rn=6;this.volgende(G)},
  volgende(G){const d=G.d;if(++d.i>=d.L.length)return G.eind();const q=d.L[d.i];G.r=d.i+1;G.ga('gok',G.tijd(35),{q:q[PY.taal()==='en'?1:0],goed:q[2],plus:{}})},
  door(G){const d=G.d;if(G.fase==='gok'){d.k=[...G.a].sort((a,b)=>Math.abs(a[1]-d.goed)-Math.abs(b[1]-d.goed));let vor=null,pl=-1;d.k.forEach(([u,v],i)=>{const a=Math.abs(v-d.goed);if(a!==vor)pl=i;vor=a;G.punt(u,(a===0?50:0)+([100,60,30][pl]||0))});return G.ga('uit',10)}this.volgende(G)},
  wie:G=>G.fase==='gok'?G.actief():null,in(G,p,v){const n=Number(String(v).replace(',','.'));if(G.fase==='gok'&&Number.isFinite(n)&&Math.abs(n)<1e12)G.a.set(p.id,Math.round(n))},
  scherm(G,p){const d=G.d;if(G.fase==='gok')return G.a.has(p.id)?G.klaarS():{k:'getal',kop:'Wat denk jij?',tx:d.q,hint:'Vul een getal in',max:12};return{k:'wacht',kop:'Het antwoord',tx:String(d.goed),plus:d.plus[p.id]||0}}}
};

/* ---- de lobby gaat mee: na een spel blijven de telefoons wachten. Start er een spelcomputer, dan gaan ze vanzelf naar de knoppen en daarna weer terug ---- */
CS.Lob={l:null,bezig:0,
 mee(){try{const q=JSON.parse(localStorage.getItem('jaspertv.partymee')||'null');return q&&Date.now()-q.t<108e5?q:null}catch{return null}},
 neem(g){const l=g.l;if(S.scene==='end'||!l)return CS.Lob.stop(l);CS.Lob.dicht();localStorage.setItem('jaspertv.partymee',JSON.stringify({t:Date.now(),uit:g.uit,P:[...g.P.values()].filter(p=>g.leeft(p.id)).map(({id,n,k,m,bot,tm,hd,fc})=>({id,n,k,m,bot,tm,hd,fc}))}));CS.Lob.l=l;l.send({pauze:1})},
 in(m){const l=CS.Lob.l;if(!l||!m||!m.hoi||!Koppeling.valid(m.id)||CS.Lob.mee()?.uit?.includes(m.id))return;l.send({naar:m.id,...(CS.Gast.aan()?{ga:'speel',c:CS.Gast.sleutel()}:{pauze:1})})},
 dicht(){const l=CS.Lob.l;CS.Lob.l=null;l?.close()},
 stop(l=CS.Lob.l){CS.Lob.l=null;localStorage.removeItem('jaspertv.partymee');l?.send({stop:1});setTimeout(()=>l?.close(),700)},
 /* wie nog op de knoppenpagina zit, gaat mee naar de lobby */
 async haal(){if(!localStorage.getItem('jaspertv.speel')||!self.Koppeling)return;const c=PY.sleutel(),s=await Koppeling.uitCode(CS.Gast.sleutel()),l=Koppeling.open(s,'mac',()=>{},n=>{if(n)l.send({ga:'party',c})}),t=setInterval(()=>l.send({ga:'party',c}),3000);setTimeout(()=>{clearInterval(t);l.close()},16000)},
 /* na verversen van het streamvenster de lijn weer oppakken, en opruimen als de stream klaar is */
 async bij(){if(!isBig||KIJK||CS.g?.s==='party')return;const q=CS.Lob.mee();if(S.scene==='end'){if(q||CS.Lob.l)CS.Lob.stop();return}if(!q)return CS.Lob.dicht();if(CS.Lob.l||CS.Lob.bezig||CS.start_)return;CS.Lob.bezig=1;try{const s=await Koppeling.uitCode(PY.sleutel());if(!CS.Lob.l&&CS.g?.s!=='party')CS.Lob.l=Koppeling.open(s,'mac',m=>CS.Lob.in(m))}finally{CS.Lob.bezig=0}}};
setInterval(()=>CS.Lob.bij(),2500);
CS.Party=class{constructor(o){this.s='party';this.g=o==='casino'?'roul':PG[o]?o:'teken';this.kz=PG[o]?1:0;this.md='';this.ts=[0,0];this.tc=[];this.P=new Map();this.uit=[];this.fase='lobby';this.n=0;this.a=new Map();this.d={};this.tot=this.duur=this.r=this.rn=0;this.l=null;this.van=Date.now();const q=CS.Lob.mee();if(!CS.weer){if(q){this.uit=q.uit||[];this.P=new Map(q.P.map(p=>[p.id,{...p,p:0,at:Date.now()-13000,v:Date.now()/100|0,j:'',her:1}]))}else PY.sleutel(true)}CS.Lob.dicht();CS.Lob.haal();if(this.g==='geo')GQ.laad().catch(()=>{});this.open()}
 /* ---- bewaren en verdergaan na verversen ---- */
 eruit(){const{md,ts,tc,g,kz,uit,fase,n,d,tot,duur,r,rn,laat}=this;return{md,ts,tc,g,kz,uit,fase,n,d,tot,duur,r,rn,laat,a:[...this.a],P:[...this.P.values()].map(({id,n,k,p,m,bot,lv,tm,af,hd,st,fc})=>({id,n,k,p,m,bot,lv,tm,af,hd,st,fc}))}}
 erin({a,P,...d}){if(!PG[d.g])return;Object.assign(this,d);this.kz=d.kz??1;this.md??='';this.ts??=[0,0];this.tc??=[];this.a=new Map(a);this.P=new Map(P.map(p=>[p.id,{...p,at:Date.now()+8000,v:Date.now()/100|0,j:''}]));if(this.tot)this.tot=Math.max(this.tot,Date.now()+9000)}
 async open(){const k=PY.sleutel(),s=await Koppeling.uitCode(k);if(this.dicht)return;this.l=Koppeling.open(s,'mac',m=>{try{this.dicht?CS.Lob.in(m):this.in(m)}catch(e){console.error(e)}},n=>{if((this.lijn=n)&&this.d)this.stT=0})}
 weg(){this.dicht=true;CS.Lob.neem(this)}
 /* ---- spelers ---- */
 leeft(u){const p=this.P.get(u);return!!p&&(!!p.bot||Date.now()-p.at<25000)}actief(){const br=this.md==='br'&&!/lobby|eind/.test(this.fase);return[...this.P.values()].filter(p=>this.leeft(p.id)&&(!br||p.lv>0))}
 /* ---- spelvormen ---- */
 vorm(){return this.fase==='lobby'?PG[this.g].mod&&this.kz&&PM.N[S.cs.gm]?S.cs.gm:'':this.md}
 min(){return this.vorm()==='tm'?2:PG[this.g].min}
 tijd(s){return this.md==='tm'?Math.round(s*1.5):this.md==='br'?Math.max(Math.round(s*.45),Math.round(s*(1-.04*(this.r-1)))):s}
 /* iedereen zonder team gaat naar het kleinste team */
 deel(){if(this.vorm()!=='tm')return;for(const p of this.P.values())if(p.tm!==0&&p.tm!==1){const n=[0,1].map(t=>[...this.P.values()].filter(q=>q.tm===t&&this.leeft(q.id)).length);p.tm=n[0]<=n[1]?0:1;p.tv=0}}
 leven(){return[...this.P.values()].filter(p=>p.lv>0)}
 /* na elke vraag: levens eraf of punten voor het team. Zijn alle spelers fout, dan verliest niemand een leven */
 na(){const G=PG[this.g],d=this.d;if(this.md==='br'){const V=new Set(G.veilig(this)),L=this.leven(),X=L.filter(p=>!V.has(p.id));d.af=X.length===L.length&&!this.solo?[]:X.map(p=>p.id);for(const p of L)if(d.af.includes(p.id)&&!--p.lv)p.af=this.r}
  if(this.md==='tm')d.tp=[0,1].map(t=>{const L=[...this.P.values()].filter(p=>p.tm===t&&(this.leeft(p.id)||d.plus?.[p.id])),q=L.length?Math.round(L.reduce((a,p)=>a+(d.plus?.[p.id]||0),0)/L.length):0;this.ts[t]+=q;return q})}
 volg(){const G=PG[this.g],d=this.d;if(this.md==='br'&&this.fase==='uit'){if(this.leven().length<(this.solo?1:2)||this.r>=40)return this.eind();if(d.i+1>=d.L.length)d.L.push(...G.meer(this))}G.door(this)}
 /* eindstand: bij battle royale telt wie het langst overbleef */
 rang(){const w=p=>this.md==='br'?(p.lv>0?1e9+p.lv*1e7:(p.af||0)*1e5)+p.p:p.p;return[...this.P.values()].sort((a,b)=>w(b)-w(a))}
 praat(p,t){t=PY.net(t,90);if(!t||this.vorm()!=='tm'||Date.now()-(p.ct||0)<600)return;p.ct=Date.now();this.tn=Math.max(Date.now(),(this.tn||0)+1);this.tc=[...this.tc,{i:this.tn,u:p.id,n:p.n,m:p.tm,t}].slice(-60);for(const q of this.P.values())if(q.tm===p.tm)this.chat(q);CS.stuur()}
 chat(q){if(q.bot||!this.l||!this.leeft(q.id))return;const L=this.tc.filter(c=>c.m===q.tm).slice(-20);this.l.send({naar:q.id,tc:L.map(c=>({n:c.n,t:c.t,ik:c.u===q.id?1:0})),tv:L.at(-1)?.i||0})}
 naam(u){return this.P.get(u)?.n||'?'}kleur(u){const p=this.P.get(u);return p&&this.vorm()==='tm'?PM.K[p.tm]||p.k:p?.k||'#d9d4ff'}
 punt(u,n){const p=this.P.get(u);if(!p||!n)return;p.p+=n;(this.d.plus??={})[u]=(this.d.plus[u]||0)+n}
 klaarS(){return{k:'wacht',kop:'Binnen! Wacht op de rest'}}
 rest(){return this.tot?Math.max(0,this.tot-Date.now()):0}
 /* ---- verloop ---- */
 ga(f,sec,x){this.fase=f;this.n++;this.a=new Map();this.duur=sec*1000;this.tot=sec?Date.now()+sec*1000:0;for(const p of this.P.values())p.m='';if(x)Object.assign(this.d,x);if(f==='uit'&&this.md)this.na();if(this.md==='br')this.rn=0;CS.stuur()}
 eind(leeg){this.laat=!!leeg;this.d={};this.ga('eind',0);}
 stap(){const G=PG[this.g],nu=Date.now();this.deel();for(const p of this.P.values())if(p.her&&!this.leeft(p.id)&&/lobby|eind/.test(this.fase))this.P.delete(p.id);PB.stap(this);if(!/lobby|eind/.test(this.fase)){const W=G.wie?.(this),af=W?.length&&W.every(p=>this.a.has(p.id));if(af&&this.tot-nu>900)this.tot=nu+900;if(this.tot&&nu>=this.tot||this.g==='teken'&&this.fase==='teken'&&!this.leeft(this.d.wie))this.volg()}
  if(nu-(this.stT||0)>220){this.stT=nu;for(const p of this.P.values())this.zend(p)}if(nu-(this.uiT||0)>1000){this.uiT=nu;const j=[...this.P.values()].map(p=>p.id+this.leeft(p.id)+this.a.has(p.id)+p.p).join();if(j!==this.uiJ){this.uiJ=j;CS.stuur()}}}
 doe(a,v){const G=PG[this.g],k=/lobby|eind/.test(this.fase);if(a==='veld'){a='spel';v=String(v).slice(2)}if(a==='spel'&&(!v||v==='casino')&&k){this.g=v?'roul':'teken';this.kz=0;this.lobby()}if(a==='spel'&&PG[v]&&k){this.g=v;this.kz=1;if(v==='geo')GQ.laad().catch(()=>{});this.lobby()}if(a==='go'&&k&&this.kz){if(this.fase==='eind')this.lobby();if(this.actief().length<this.min())return;this.md=this.vorm();this.solo=this.actief().length===1;this.deel();if(this.md==='tm'&&[0,1].some(t=>!this.actief().some(p=>p.tm===t)))return CS.zeg('Beide teams hebben minstens één speler nodig.','bad');this.ts=[0,0];this.tc=[];for(const p of this.P.values()){p.p=0;p.af=0;p.lv=this.md==='br'?this.leeft(p.id)?PM.LV:0:undefined;this.md==='tm'&&this.chat(p)}this.r=0;G.start(this)}if(a==='verder'&&!k){this.volg()}if(a==='team'){const p=this.P.get(v);if(p&&this.fase==='lobby'&&this.vorm()==='tm'){p.tm=1-p.tm;p.j='';this.chat(p)}}if(a==='lobby')this.lobby();if(a==='proef'&&k)PB.zet(this,!!v);if(a==='uit'){const p=this.P.get(v);if(p){if(!p.bot){this.uit.push(v);this.l?.send({naar:v,uit:1})}this.P.delete(v)}}if(a==='wis'&&this.fase==='teken'){const D=this.d;if(this.g==='teken')D.l=[]}}
 lobby(){this.d={};this.md='';this.ts=[0,0];this.r=this.rn=0;for(const p of this.P.values()){p.p=0;p.st=''}this.ga('lobby',0)}
 lees(){return null}zetChat(){}
 zicht(){const G=PG[this.g],W=/lobby|eind/.test(this.fase)?null:G.wie?.(this);return{Pk:[],st:this.fase==='lobby'?[...this.P.values()].reduce((a,p)=>{if(p.st&&this.leeft(p.id))a[p.st]=(a[p.st]||0)+1;return a},{}):{},md:this.vorm(),ts:this.ts,g:this.g,kz:this.kz,fase:this.fase,r:this.r,rn:this.rn,min:this.min(),code:PY.sleutel(),lijn:!!this.lijn,over:this.g==='teken'&&this.fase==='teken',wacht:W?[W.filter(p=>this.a.has(p.id)).length,W.length]:null,P:[...this.P.values()].map(p=>({id:p.id,n:p.n,k:this.kleur(p.id),p:p.p,lv:p.lv,tm:p.tm,weg:!this.leeft(p.id),bot:p.bot?1:0}))}}
 /* ---- berichten ---- */
 in(m){if(!m||typeof m!=='object'||!Koppeling.valid(m.id)||!this.l)return;const nu=Date.now(),id=m.id;if(this.uit.includes(id))return this.l.send({naar:id,uit:1});let p=this.P.get(id);
  if(m.hoi){if(!p){const oud=[...this.P.values()].filter(q=>!this.leeft(q.id));if(this.P.size>=PY.MAX){const bot=[...this.P.values()].find(q=>q.bot);if(oud[0]||bot)this.P.delete((oud[0]||bot).id);else return this.l.send({naar:id,vol:1})}const vrij=PY.KL.filter(k=>![...this.P.values()].some(q=>q.k===k));p={id,n:'',k:vrij[0]||PY.KL[0],p:0,v:nu/100|0,j:'',m:''};this.P.set(id,p)}
   const n=CS.Gast.naam(m.naam),z=[...this.P.values()].filter(q=>q!==p).map(q=>q.n);let u=n,i=2;while(z.includes(u))u=[...n].slice(0,14).join('')+' '+i++;p.n=u;p.at=nu;p.her=0;if(this.vorm()==='tm'&&m.tv!==(this.tc.filter(c=>c.m===p.tm).at(-1)?.i||0))this.chat(p);if(m.v!==p.v||m.haal)p.j='',m.haal&&this.l.send({naar:id,lijn:PG[this.g].lijn?.(this,p)||[],n:this.n});return this.zend(p)}
  if(!p)return this.l.send({naar:id,ken:0});if((nu/1000|0)!==p.sec){p.sec=nu/1000|0;p.tel=0}if(++p.tel>40)return;p.at=nu;if(m.weg){p.at=0;return}if(typeof m.c==='string')return this.praat(p,m.c);if(m.tw&&this.fase==='lobby'&&this.vorm()==='tm'){if(nu-(p.wt||0)>700){p.wt=nu;p.tm=1-p.tm;this.chat(p);this.zend(p);CS.stuur()}return}if(m.act&&Object.hasOwn(PP.ACT,m.act)){if(nu-(p.wt||0)>350){p.wt=nu;p.act={a:m.act,t:performance.now()}}return}if(Number.isInteger(m.hd)&&m.hd>=0&&m.hd<PP.HD.length){p.hd=m.hd;p.act={a:'spring',t:performance.now()};return this.zend(p)}if(typeof m.st==='string'&&this.fase==='lobby'){p.st=Object.hasOwn(PG,m.st)&&m.st!=='geo'&&m.st!==p.st?m.st:'';this.zend(p);return CS.stuur()}if(m.n!==this.n||this.md==='br'&&!(p.lv>0)&&this.fase!=='eind')return;
  if(m.s)return this.streep(p,m.s);if('a'in m){PG[this.g].in?.(this,p,m.a);this.zend(p)}}
 /* een stuk streep: nummer, kleur, dikte, vanaf welk getal, punten. Kleur -1 is terug tot en met dit nummer */
 streep(p,s){const L=PG[this.g].lijn?.(this,p);if(!L||!Array.isArray(s)||s.length>1300||!s.every(Number.isFinite))return;const[i,k,d,o,...q]=s.map(x=>Math.round(x));if(i<0||i>400||i>L.length+40)return;if(k===-1){L.length=Math.min(L.length,i);return}if(o<0||o>1200||o%2||!(k in PY.INKT)||!(d in PY.DIK))return;while(L.length<=i)L.push([]);const r=L[i];r[0]=k;r[1]=d;q.forEach((v,j)=>{r[2+o+j]=Math.max(0,Math.min(1000,v))});for(let j=2;j<r.length;j++)r[j]??=r[j-2]??q[j%2]}
 zend(p){if(p.bot||!this.l||!this.leeft(p.id))return;const G=PG[this.g];let s;if(this.fase==='lobby')s={k:'lobby',hd:p.hd||0,st:p.st||'',L:this.g==='geo'&&this.kz?[]:Object.entries(PG).filter(q=>q[0]!=='geo'&&!q[1].cas===!G.cas).map(([k,g])=>[k,TL(g.n)]),kop:'Je doet mee!',tx:this.kz?TL(G.n):'',rl:this.g==='weerwolf'&&this.kz?Object.entries(WRS.deck(Math.max(this.actief().length,this.min()),S.cs.wr)):0,sv:this.g==='geo'&&this.kz?[this.geoTekst(),(c=>c.length?c.map(k=>TL(GQ.CAT[k])).join(', '):TL('Alle onderwerpen'))(GQ.inst().cat)]:G.cas?[TL('Jouw fiches'),CAS.fi(p.fc??CAS.START)]:'',t:this.kz?'Zodra de streamer op Starten klikt, begint het spel.':'De streamer kiest nu een spel.'};else if(this.fase==='eind'){const L=this.rang(),i=this.md==='br'?L.indexOf(p)+1:this.md==='tm'?this.ts[p.tm]>=this.ts[1-p.tm]?1:2:L.findIndex(q=>q.p===p.p)+1;s=this.laat?{k:'wacht',kop:'Dat was het!',t:'Blijf hier, dan doe je vanzelf mee met het volgende spel.'}:{k:'wacht',kop:i===1&&(p.p||this.md==='br')?this.md==='tm'?this.ts[0]===this.ts[1]?'Gelijkspel!':'Je team heeft gewonnen!':'Je hebt gewonnen!':'Einde van het spel',tx:p.p+'',t:'Blijf hier, dan doe je vanzelf mee met het volgende spel.',pt:1}}else if(this.md==='br'&&!(p.lv>0))s={k:'wacht',kop:p.af?'Je ligt eruit!':'Je doet mee met het volgende spel',t:'Kijk op de stream wie er wint.'};else{s=G.scherm(this,p);if(this.fase==='uit'&&this.d.af?.includes(p.id))s={...s,t:'Je bent een leven kwijt.'}}
  s={...s,gk:this.kz?this.g:'',gn:this.kz?TL(G.n):'',md:this.vorm()};if(G.cas){s.cas=1;s.fc=p.fc??CAS.START}if(this.vorm()==='tm'){s={...s,tm:p.tm};if(this.fase==='lobby')s.tw=1}if(this.vorm()==='br'&&this.fase!=='lobby')s={...s,lv:p.lv||0};
  const o={...s,hd:p.hd||0,g:G.n,p:p.p,kl:s.kl||0,c:p.k,n:this.n,tl:PY.taal()},j=JSON.stringify(o)+this.tot;if(j===p.j)return;p.j=j;p.v++;this.l.send({naar:p.id,v:p.v,sc:o,rest:this.rest(),...(this.g==='raket'&&this.d.t0?{s0:Date.now()-this.d.t0}:{})})}
 /* ---- op de stream ---- */
 stand(){const L=this.md==='br'?this.rang():[...this.P.values()].sort((a,b)=>b.p-a.p);if(this.md==='tm')return this.standTeams(L);CS.inVak('zet',1460,330,420,(b,hg)=>{CS.vlak(1460,330,420,hg,16,'#0a0726dd');CS.txt(this.fase==='lobby'||this.g==='door'?'Spelers':this.md==='br'?'Levens':PG[this.g].cas?'Fiches':'Punten',1484,366,26,S.style.c1);L.slice(0,Math.max(1,Math.floor((hg-84)/46))).forEach((p,i)=>{const y=414+i*46;CS.x.globalAlpha=this.leeft(p.id)?1:.4;CS.vlak(1484,y-14,28,28,14,p.k);PY.tx(p.n,1526,y+1,25,'#fff','left',600,220);if(this.md==='br'){if(p.lv>0)for(let h=0;h<PM.LV;h++)PM.hart(1850-h*30,y+1,11,h<p.lv?'#ff62d2':'#ffffff26');else CS.txt(p.af?'Eruit':'Kijkt mee',1862,y+1,20,'#b0abe6','right',600);if(this.fase==='uit'&&this.d.af?.includes(p.id)&&p.lv>0)PY.tx('-1',1762,y+1,22,'#ff7b88','right',800)}else if(this.fase!=='lobby'&&!this.laat&&this.g!=='door')PY.tx(p.p,1856,y+1,26,'#fff','right',800);CS.x.globalAlpha=1});if(!L.length)CS.txt('Nog niemand',1484,414,23,'#b0abe6','left',500)})}
 standTeams(L){CS.inVak('zet',1460,330,420,(b,hg)=>{CS.vlak(1460,330,420,hg,16,'#0a0726dd');const n=Math.max(1,Math.floor((hg/2-86)/36));[0,1].forEach(t=>{const y=344+t*(hg/2-4),Q=L.filter(p=>p.tm===t);CS.vlak(1474,y,392,58,14,PM.K[t]);CS.txt(PM.T[t],1492,y+30,25,'#12052f','left',800,220);PY.tx(this.ts[t],1850,y+31,36,'#12052f','right',800);if(this.fase==='uit'&&this.d.tp?.[t])PY.tx('+'+this.d.tp[t],1750,y+31,22,'#12052f','right',700);Q.slice(0,n).forEach((p,i)=>{CS.x.globalAlpha=this.leeft(p.id)?1:.4;PY.tx(p.n,1492,y+84+i*36,22,'#fff','left',600,240);PY.tx(p.p,1850,y+84+i*36,22,'#d9d4ff','right',700);CS.x.globalAlpha=1})})})}
 static mee(G){CS.meet(330,196);CS.inVak('mee',40,330,520,()=>{CS.vlak(40,330,520,196,16,'#0a0726e6');CS.vlak(56,346,164,164,10,'#fff');if(G.qrK!==PY.sleutel()){G.qrK=PY.sleutel();G.qrC=PY.qr(document.createElement('canvas'),8,2)}const c=CS.x;c.imageSmoothingEnabled=false;c.drawImage(G.qrC,58,348,160,160);c.imageSmoothingEnabled=true;CS.txt('Ook meedoen?',242,376,28,S.style.c1,'left',700,300);CS.txt('Scan de code met je telefoon',242,414,20,'#e9e6ff','left',500,300);PY.tx(PY.sleutel().replace(/^(...)/,'$1 '),242,470,42,'#fff','left',800,300)})}
};
for(const k of['teken','stap','doe','in','zend']){const f=CS.Party.prototype[k];CS.Party.prototype[k]=function(...a){return PY.in(PY.taal(),()=>f.apply(this,a))}}
