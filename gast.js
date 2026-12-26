/* Kijkers spelen mee op hun eigen telefoon. In Discord staat boven de controller een QR-code naar speel.html.
   Knoppen gaan versleuteld via de doorgeefdienst (koppeling.js). Kiest iemand het speelscherm, dan komt er een directe videoverbinding.
   De sleutel in de code geeft alleen toegang tot de knoppen van het spel, nooit tot de bediening van de stream. */
"use strict";
CS.Gast={L:null,sl:'',M:new Map(),MAX:16,MAXB:4,st:'',stT:0,leegT:0,vc:null,vs:null,ad:null,gg:null,
 sleutel(nieuw){let k=localStorage.getItem('jaspertv.speel')||'';if(nieuw||!Koppeling.schoon(k)){k=Koppeling.newCode();localStorage.setItem('jaspertv.speel',k)}return k},
 /* kort genoeg om over te typen: het adres, en op die pagina de code */
 adres:()=>new URL(location.hostname==='localhost'?'speel.html':'speel',location.href).href.split(/[?#]/)[0],url:()=>CS.Gast.adres()+'#'+CS.Gast.sleutel(),code:()=>CS.Gast.sleutel().replace(/^(...)/,'$1 '),
 /* alleen bij een spelcomputer, en alleen als de chat mag meespelen */
 aan:()=>!!(self.Koppeling&&self.qrcode&&S.cs.qr&&S.cs.chat&&CS.g?.s==='kast'&&S.scene!=='end'),
 /* stream afgesloten: de controller en de QR-code gaan uit Discord en de oude link werkt niet meer. Ga je toch verder, dan komt er een nieuwe */
 eind(){const e=S.scene==='end';if(e===!!CS.klaar)return;CS.klaar=e;if(!CS.g)return;if(e){CS.Gast.dicht();CS.Gast.sleutel(true);localStorage.removeItem('jaspertv.spelnu');CS.Dc.beurt(()=>CS.Dc.haalWeg())}else CS.Dc.vanzelf()},
 beeldMag:()=>!!(self.RTCPeerConnection&&(S.cs.qrb||kTurn())),
 teken(c,z=6,fout='M',rand=4){const q=qrcode(0,fout);q.addData(CS.Gast.url());q.make();const n=q.getModuleCount(),x=c.getContext('2d');c.width=c.height=(n+2*rand)*z;x.fillStyle='#fff';x.fillRect(0,0,c.width,c.width);x.fillStyle='#000';for(let y=0;y<n;y++)for(let i=0;i<n;i++)if(q.isDark(y,i))x.fillRect((i+rand)*z,(y+rand)*z,z,z);return c},
 png:()=>new Promise((z,n)=>CS.Gast.teken(document.createElement('canvas')).toBlob(b=>b?z(b):n(Error('de QR-code lukt niet')),'image/png')),
 naam(n){n=String(n||'').replace(/[\p{C}*_`~|<>@#\\[\]()]/gu,'').replace(/\s+/g,' ').trim();n=[...n].slice(0,16).join('');return n&&CB.streep(n)===n?n:TL('Gast')},
 stand(){const g=CS.g;return g?.s==='kast'?{sys:g.sys,s:CS.SYS[g.sys].n,n:g.n,k:['A','B','C','X','Y','L','R','start','select'].filter(b=>g.kan(b)),K:g.kleur(),r:CS.SYS[g.sys].r,p:!!g.pauze,stem:S.cs.mode==='stem',b:CS.Gast.beeldMag(),w:S.naam.slice(0,30)}:null},
 /* houdt de verbinding bij; draait elke seconde en na elke verandering */
 bij(){const G=CS.Gast;if(!isBig||KIJK)return;G.eind();if(!G.aan()){/* bij het wisselen van spel is er even geen spel; dan blijft iedereen verbonden */if(G.L&&(S.scene==='end'||!S.cs.on||!S.cs.qr||!S.cs.chat||(G.leegT||=Date.now())<Date.now()-9000))G.dicht();return}
  G.leegT=0;const k=G.sleutel();if(G.L&&G.sl!==k)G.dicht();if(!G.L){if(G.bezig===k)return;G.bezig=k;Koppeling.uitCode(k).then(q=>{G.bezig='';if(!G.L&&G.aan()&&G.sleutel()===k){G.sl=k;G.st='';G.L=Koppeling.open(q,'mac',G.in,n=>{if(n)G.st=''});G.bij()}}).catch(()=>{G.bezig=''});return}
  const nu=Date.now();for(const x of G.M.values()){if(nu-x.at>20000){G.weg(x);continue}const mg=CS.mag(x.u);if(mg!==x.mg){x.mg=mg;G.L.send({naar:x.id,mag:mg})}}const j=JSON.stringify(G.stand());if(j!==G.st||(G.M.size&&nu-G.stT>5000)){G.st=j;G.stT=nu;G.L.send({st:JSON.parse(j)})}if(!G.beeldMag())for(const x of G.M.values())if(x.pc)G.pcWeg(x);if(G.tel_!==G.M.size){G.tel_=G.M.size;CS.stuur()}},
 dicht(){const G=CS.Gast,l=G.L;G.L=null;G.leegT=0;for(const x of G.M.values())G.weg(x);l?.send({st:null});setTimeout(()=>l?.close(),700);G.tel_=0},
 pcWeg(x){const p=x.pc;x.pc=x.dc=null;clearTimeout(x.pt);if(p){p.onconnectionstatechange=null;p.close()}},
 weg(x){for(const t of x.v.values())clearTimeout(t.t);x.v.clear();CS.Gast.pcWeg(x);CS.Gast.M.delete(x.id)},
 in(m){const G=CS.Gast;if(!m||typeof m!=='object'||typeof m.id!=='string'||!Koppeling.valid(m.id)||!G.L)return;const nu=Date.now();let x=G.M.get(m.id);
  if(m.hoi){if(!x){if(G.M.size>=G.MAX)return G.L.send({naar:m.id,vol:1});x={id:m.id,u:'tel:'+m.id,n:'',v:new Map(),nr:{},pc:null,tel:0,sec:0};G.M.set(m.id,x)}x.at=nu;x.n=G.naam(m.naam);G.L.send({naar:x.id,st:G.stand(),mag:CS.mag(x.u)});if(!m.b)G.pcWeg(x);else if(!x.pc||nu-x.pt0>8000)G.beeld(x);return}
  if(m.kijk)return G.L.send({naar:m.id,st:G.stand()});if(!x)return G.L.send({naar:m.id,ken:0});if((nu/1000|0)!==x.sec){x.sec=nu/1000|0;x.tel=0}if(++x.tel>60)return;x.at=nu;
  if(m.weg)return G.weg(x);if(typeof m.antwoord==='string'&&m.antwoord.length<30000){if(x.pc?.signalingState==='have-local-offer')x.pc.setRemoteDescription({type:'answer',sdp:m.antwoord}).catch(()=>G.pcWeg(x));return}
  if(Array.isArray(m.t))return G.druk(x,...m.t);if(Array.isArray(m.tik)){const[a,b,v]=m.tik;if(CS.g?.sys==='nds'&&CS.g.m&&a>=0&&a<256&&b>=0&&b<192&&G.magNu(x)){clearTimeout(G.tt);CS.g.m.tik(a,b,v);if(v){G.tt=setTimeout(()=>CS.g?.m?.tik(a,b,0),1500);if(v===1)G.speelt(x,'✎')}}}},
 magNu(x){if(CS.mag(x.u))return true;for(const t of x.v.values())clearTimeout(t.t);x.v.clear();if(Date.now()-(x.nee||0)>2000){x.nee=Date.now();CS.Gast.L.send({naar:x.id,mag:false})}return false},
 speelt(x,t){CS.spelers.set(x.u,{n:x.n,at:Date.now()});CS.noteer(x.n,t)},
 /* ingedrukt houden werkt gewoon. De telefoon herhaalt het zolang je vasthoudt; valt hij weg, dan laat de knop vanzelf los */
 druk(x,b,v,n){const G=CS.Gast,g=CS.g;if(g?.s!=='kast'||typeof b!=='string'||!(b in CS.TEKEN)||!g.kan(b)||!Number.isFinite(n)||n<=(x.nr[b]||0))return;x.nr[b]=n;if(!G.magNu(x))return;const h=x.v.get(b);
  if(S.cs.mode==='stem'){if(v&&!h)CS.spelers.set(x.u,{n:x.n,at:Date.now()}),g.zetChat({b},x.u,x.n);if(v)x.v.set(b,{stem:1,at:Date.now()});else x.v.delete(b);return}
  if(v){if(h&&!h.los){clearTimeout(h.t);h.t=setTimeout(()=>x.v.delete(b),1500);return}if(h)clearTimeout(h.t);x.v.set(b,{at:performance.now(),t:setTimeout(()=>x.v.delete(b),1500)});G.speelt(x,CS.TEKEN[b])}
  else if(h){clearTimeout(h.t);h.los=1;h.t=setTimeout(()=>{if(x.v.get(b)===h)x.v.delete(b)},Math.max(0,90-(performance.now()-h.at)))}},
 /* wat er op alle telefoons is ingedrukt komt bij wat de streamer en Discord al doen */
 mee(A,g){const G=CS.Gast,TEGEN={op:'neer',neer:'op',links:'rechts',rechts:'links'},R={};if(G.M.size){for(const x of G.M.values())for(const[b,h]of x.v){if(h.stem)continue;if(b in TEGEN)R[b]=Math.max(R[b]||0,h.at);else A[b]=2}for(const b in R)if(!A[TEGEN[b]]&&!(R[TEGEN[b]]>R[b]))A[b]=2;/* deze vier samen herstarten veel spellen; dat mag niet vanaf een telefoon */if(A.A&&A.B&&A.start&&A.select&&[A.A,A.B,A.start,A.select].includes(2))delete A.select}G.schets(g)},
 /* het beeld van alleen het spel, scherp vergroot */
 schets(g){const G=CS.Gast;if(![...G.M.values()].some(x=>x.pc))return;const b=g.m?.beeld();if(!b?.width)return;const c=G.vc??=document.createElement('canvas'),s=b.width<300?3:1;if(c.width!==b.width*s||c.height!==b.height*s){c.width=b.width*s;c.height=b.height*s}const q=c.getContext('2d');q.imageSmoothingEnabled=false;try{q.drawImage(b,0,0,c.width,c.height)}catch{}G.klank(g)},
 klank(g){const G=CS.Gast;if(G.gg===g.g)return;G.gg=g.g;try{if(G.ad?.context!==g.g.context){G.ad=g.g.context.createMediaStreamDestination();for(const x of G.M.values())x.az?.replaceTrack(G.ad.stream.getAudioTracks()[0]).catch(()=>{})}g.g.connect(G.ad)}catch(e){console.error(e)}},
 async beeld(x){const G=CS.Gast;G.pcWeg(x);if(!G.beeldMag())return;if([...G.M.values()].filter(q=>q.pc).length>=G.MAXB)return G.L.send({naar:x.id,bvol:1});const ice=kIce(),p=x.pc=new RTCPeerConnection(ice);x.pt0=Date.now();G.schets(CS.g);if(!G.vc)return G.pcWeg(x);G.vs??=G.vc.captureStream(30);const t=G.vs.getVideoTracks()[0];t.contentHint='motion';
  p.addTransceiver(t,{direction:'sendonly',sendEncodings:[{maxBitrate:1500000,maxFramerate:30}]});x.az=p.addTransceiver(G.ad?G.ad.stream.getAudioTracks()[0]:'audio',{direction:'sendonly',sendEncodings:[{maxBitrate:96000}]}).sender;
  const d=x.dc=p.createDataChannel('knop');d.onmessage=e=>{let m;try{m=JSON.parse(String(e.data).slice(0,300))}catch{return}if(m&&(m.t||m.tik||m.hier))G.in({t:m.t,tik:m.tik,id:x.id})};
  x.pt=setTimeout(()=>{if(x.pc===p&&p.connectionState!=='connected')G.pcWeg(x)},20000);p.onconnectionstatechange=()=>{if(x.pc===p&&/failed|closed/.test(p.connectionState))G.pcWeg(x)};
  try{await p.setLocalDescription(await p.createOffer());await iceKlaar(p);if(x.pc===p)G.L?.send({naar:x.id,offer:p.localDescription.sdp,...(ice===STUN?{}:{ice})})}catch{G.pcWeg(x)}},
 /* blok in het paneel */
 hulp(){const w=el('div','csdc'),v=CS.v,vink=(k,t)=>{const l=el('label','ck'),i=el('input');i.type='checkbox';i.checked=!!S.cs[k];i.onchange=()=>{CS.doe(['inst',k,i.checked]);i.blur()};l.append(i,el('span','',t));return l};w.append(el('p','csl','Meespelen op een telefoon'),csN('Boven de controller in Discord en op je stream staat een QR-code. Wie hem scant, krijgt de knoppen op zijn telefoon en speelt direct mee. Iedereen die de code ziet, kan meedoen.'),vink('qr','QR-code tonen in Discord en op de stream'));
  if(S.cs.qr){w.append(vink('qrb','Speelscherm op de telefoon toestaan'),csN(kTurn()?'Het beeld loopt via je tussenserver, dus IP-adressen blijven verborgen.':'Dan kan een kijker kiezen voor een hele spelcomputer met beeld. Het beeld gaat direct van jouw computer naar die telefoon, dus wie dat kiest kan je IP-adres zien. Met alleen de knoppen kan dat niet.'));if(v?.s==='kast'){const c=CS.Gast.teken(el('canvas','csqr'),4);c.setAttribute('role','img');c.setAttribute('aria-label','QR-code om mee te spelen');const a=el('p','csadr');a.append(el('span','',CS.Gast.adres().replace('https://','')),el('b','',CS.Gast.code()));w.append(c,a);if(v.tel)w.append(el('p','status ok',v.tel===1?'1 telefoon speelt mee.':v.tel+' telefoons spelen mee.'))}
   w.append(csR(csK('Link kopiëren',async()=>{try{await navigator.clipboard.writeText(CS.Gast.url());CS.zeg('Link gekopieerd.','ok')}catch{CS.zeg('Kopiëren lukt niet in dit venster.','bad')}}),csK('Nieuwe code',b=>csZeker(b,()=>{CS.Gast.sleutel(true);CS.uj='';CS.doe(['qrn']);CS.ui();CS.zeg('Nieuwe code gemaakt. De oude werkt niet meer.','ok')}),'','De oude code werkt dan niet meer')))}return w}
};
setInterval(()=>{try{CS.Gast.bij()}catch(e){console.error(e)}},1000);
