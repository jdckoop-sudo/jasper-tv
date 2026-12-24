/* Chatterbox: leest chatberichten voor zodra ze op de stream verschijnen. Elke kijker krijgt een eigen stem.
   De stem klinkt in het streamvenster zelf, dus hij zit ook in Discord, clips en de kijklink. */
"use strict";
const CB={W:null,n:0,wacht:new Map(),rij:[],bezig:false,wie:new Map(),g:null,nu:null,beurt:0,
 /* model, spreker, toonhoogte */
 ST:[['nathalie',0,1],['pim',0,1],['nathalie',0,1.22],['rdh',0,1],['pim',0,1.38],['ronnie',0,1],['nathalie',0,.86]],MAXRIJ:6,MAXTEKST:180,
 vraag(o){if(!CB.W){CB.W=new Worker('stem/lees.js?v='+VERSIE,{type:'module'});CB.W.onmessage=e=>{const f=CB.wacht.get(e.data.id);CB.wacht.delete(e.data.id);f?.(e.data)};CB.W.onerror=()=>{for(const f of CB.wacht.values())f({fout:'laadt niet'});CB.wacht.clear();CB.W=null}}return new Promise(z=>{const id=++CB.n;CB.wacht.set(id,z);CB.W.postMessage({id,...o})})},
 /* wie nog geen stem heeft krijgt de volgende; zijn alle zeven op, dan de stem die het langst stil was */
 stem(u){const nu=++CB.beurt;let x=CB.wie.get(u);if(!x){const vol=new Set([...CB.wie.values()].map(y=>y.i));let i=CB.ST.findIndex((_,j)=>!vol.has(j));if(i<0){const[o,y]=[...CB.wie].sort((a,b)=>a[1].t-b[1].t)[0];i=y.i;CB.wie.delete(o)}CB.wie.set(u,x={i,t:nu})}x.t=nu;return x.i},
 tekst(m){let t=clean(m.content||'',m);if(/^\s*[!/]/.test(t))return'';t=t.replace(/<a?:\w+:\d+>/g,' ').replace(/https?:\/\/\S+/gi,' een link ').replace(/[*_~`|>#]+/g,' ').replace(/\p{Extended_Pictographic}|\p{Regional_Indicator}|[\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]/gu,' ').replace(/(.)\1{3,}/gu,'$1$1$1').replace(/\p{Lu}{4,}/gu,w=>w.toLowerCase()).replace(/\s+/g,' ').trim();
  t=t.replace(/(^|[^\p{L}])(gg|wp|lol|omg|wtf|afk|brb|idd|ff|wss|mss|iig)(?=$|[^\p{L}])/giu,(_,a,w)=>a+({gg:'gee gee',wp:'wel gespeeld',lol:'lol',omg:'oh mijn god',wtf:'wat de fak',afk:'even weg',brb:'zo terug',idd:'inderdaad',ff:'effe',wss:'waarschijnlijk',mss:'misschien',iig:'in ieder geval'})[w.toLowerCase()]);
  if(t.length>CB.MAXTEKST)t=t.slice(0,CB.MAXTEKST).replace(/\s+\S*$/,'')+'.';return/[\p{L}\d]/u.test(t)?t:''},
 /* alleen in het streamvenster, en alleen als het bericht daar ook echt te zien is */
 bericht(m){if(!S.cb.aan||!isBig||asleep||KIJK||!nodes.chat?.offsetWidth)return;const t=CB.tekst(m);if(!t)return;CB.zet({id:m.id,t,i:CB.stem(m.author.id)})},
 zet(x){x.at=Date.now();CB.rij.push(x);while(CB.rij.length>CB.MAXRIJ)CB.rij.shift();CB.maak(CB.rij[0]);CB.volgende()},
 maak(x){if(!x||x.p)return x?.p;const[k,wie,toon]=CB.ST[x.i];return x.p=CB.vraag({k,wie,tekst:x.t,tempo:toon})},
 vol(){if(CB.g)CB.g.gain.value=S.muted||!S.cb.aan?0:S.cb.v},
 async volgende(){if(CB.bezig)return;CB.bezig=true;try{while(CB.rij.length){const x=CB.dit=CB.rij.shift();if(Date.now()-x.at>45000)continue;const r=await CB.maak(x);CB.maak(CB.rij[0]);if(x.weg||(!S.cb.aan&&!x.proef))continue;if(r.fout){CB.zeg('Chatterbox kan dit niet voorlezen: '+r.fout+'.','bad');continue}await CB.speel(r,CB.ST[x.i][2],x)}}finally{CB.bezig=false}},
 async speel(r,toon,x){ac??=new AudioContext({latencyHint:'interactive'});const A=ac;if(A.state!=='running'){await Promise.race([A.resume(),new Promise(z=>setTimeout(z,400))]);if(A.state!=='running')return CB.zeg('Klik één keer in het streamvenster, dan hoor je Chatterbox.','bad')}
  if(CB.g?.context!==A){CB.g=A.createGain();CB.g.connect(uit(A))}CB.vol();if(x.proef&&!S.muted)CB.g.gain.value=S.cb.v;let s=0,p=0,n=0;for(let i=0;i<r.d.length;i++){const v=Math.abs(r.d[i]);if(v>p)p=v;if(v>.01){s+=v*v;n++}}const h=Math.min(.13/(Math.sqrt(s/(n||1))||1),.95/(p||1)),b=A.createBuffer(1,r.d.length,r.sr),q=A.createBufferSource(),g=A.createGain();b.copyToChannel(r.d,0);q.buffer=b;q.playbackRate.value=toon;g.gain.value=h;q.connect(g);g.connect(CB.g);
  await new Promise(z=>{q.onended=z;CB.nu={q,id:x.id};q.start();setTimeout(z,(b.duration/toon+2)*1000)});CB.nu=null;await new Promise(z=>setTimeout(z,180));CB.vol()},
 stil(){if(CB.dit)CB.dit.weg=true;for(const x of CB.rij)x.weg=true;CB.rij=[];try{CB.nu?.q.stop()}catch{}},
 weg(id){if(CB.dit?.id===id)CB.dit.weg=true;for(const x of CB.rij)if(x.id===id)x.weg=true;CB.rij=CB.rij.filter(x=>!x.weg);if(CB.nu?.id===id)try{CB.nu.q.stop()}catch{}},
 zeg(t,k=''){if($('cb-st'))say('cb-st',t,k)},
 async klaarzetten(){if(!S.cb.aan||CB.klaar)return;CB.klaar=true;CB.zeg('Stemmen worden geladen…');for(const k of['nathalie','pim','rdh','ronnie']){const r=await CB.vraag({k,laad:1});if(r.fout){CB.klaar=false;return CB.zeg('Stemmen laden lukt niet: '+r.fout+'.','bad')}}CB.zeg('Klaar. Nieuwe chatberichten worden voorgelezen.','ok')},
 proef(){if(regie)return tell({cbproef:1});const Z=['Hoi, ik ben Chatterbox.','En ik lees ook berichten voor.','Elke kijker krijgt een eigen stem.'];CB.zeg('Test wordt voorgelezen…');Z.forEach((t,j)=>CB.zet({id:'proef'+j,t,i:j,proef:true}))},
 zetAan(v){S.cb.aan=v;save();CB.ui();CB.naZet();pushState()},
 naZet(){CB.vol();if(!S.cb.aan)CB.stil();else if(isBig)CB.klaarzetten()},
 ui(){if(!$('cb-aan'))return;$('cb-aan').checked=S.cb.aan;if(document.activeElement!==$('cb-v'))$('cb-v').value=S.cb.v;const b=$('cb-knop');if(b){b.textContent=S.cb.aan?'Chatterbox aan':'Chatterbox uit';b.setAttribute('aria-pressed',S.cb.aan)}},
 /* elke stream een andere volgorde, dus ook een andere verdeling over de kijkers */
 schud(){const L=CB.ST;for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}},
 begin(){CB.schud();$('cb-aan').onchange=e=>CB.zetAan(e.target.checked);$('cb-v').oninput=e=>{S.cb.v=+e.target.value;CB.vol();save()};$('cb-t').onclick=()=>{$('cb-t').blur();CB.proef()};const h=$('regie')?.querySelector('h2');if(h){const b=el('button','tog');b.id='cb-knop';b.type='button';b.title='Chatberichten voorlezen op je stream';b.onclick=()=>{b.blur();CB.zetAan(!S.cb.aan)};h.after(b)}CB.ui();if(isBig)setTimeout(()=>CB.klaarzetten(),4000)}};
