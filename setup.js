/* Eerste keer: setup in zes stappen, daarna een rondleiding van vijf tips en één tip per onderdeel dat je voor het eerst opent.
   Alleen voor wie Jasper.tv nog nooit heeft geopend in deze browser. De voortgang staat in jaspertv.setup en gaat nergens heen. */
"use strict";
const SU={K:'jaspertv.setup',d:null,t:null,act:'',shot:'',
 lees(){try{return JSON.parse(localStorage.getItem(SU.K))}catch{return null}},
 zet(o){try{localStorage.setItem(SU.K,JSON.stringify({...SU.lees(),...o}))}catch{}},
 /* bezig: begonnen en nog niet klaar */
 bezig(){const q=SU.lees();return!!q&&!q.klaar},
 T:['Welkom','Wat ga je doen?','Beeld en geluid','Kies je stijl','Discord','Proefstream'],
 ACT:[['console','Game op een console','Met een capture card','game'],['pc','Game op je computer','Je deelt je scherm of je game','beeld'],['cam','Alleen webcam','Praten, muziek of koken','cam'],['kijk','Samen kijken','Een video of tabblad met jou ernaast','muz']],
 TH:['golf','neonzon','gloed','diepzee','papier','kaal'],
 kn(t,f,k=''){const b=el('button',k,t);b.type='button';b.onclick=()=>{b.blur();f(b)};return b},
 /* ---- openen en sluiten ---- */
 open(n){if(KIJK||isBig||SU.d)return;SU.tourUit();menuDicht();popDicht();const q=SU.lees()||{};SU.act=q.act||'';if(q.klaar||n!=null)SU.zet({klaar:0,stap:n??0});SU.zet({dicht:0});const d=el('div'),w=el('div','suw');d.id='setup';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-label','Setup');d.append(w);document.body.append(d);SU.d=d;SU.dood(true);SU.naar(Math.min(6,Math.max(0,SU.lees().stap|0)))},
 dood(v){for(const e of document.body.children)if(!['setup','toast','laad','macvraag'].includes(e.id)&&!/^(SCRIPT|STYLE)$/.test(e.tagName))e.inert=v},
 later(){SU.zet({dicht:1});SU.weg();SU.knop()},
 weg(){SU.d?.remove();SU.d=null;SU.dood(false)},
 klaar(tour){SU.zet({klaar:1,tour:tour?0:null});SU.weg();SU.knop();if(tour)SU.tour(0)},
 /* na Google of een bestand staat alles goed, op de apparaten van deze computer na */
 hersteld(){if(SU.bezig())SU.zet({stap:2,dicht:0})},
 naar(n){SU.zet({stap:n});SU.stap=n;SU.shot='';const w=SU.d.firstChild,k=el('div','suk'),b=el('div','sub'),l=el('div','sul'),r=el('div','sur'),v=el('div','suv');
  const p=el('ol','sup');SU.T.forEach((t,i)=>{const s=el('li',i<n?'af':i===n?'nu':'');s.title=t;if(i===n)s.setAttribute('aria-current','step');p.append(s)});const x=SU.kn('✕',SU.later,'sux');x.setAttribute('aria-label','Sluiten');x.title='Later afmaken';k.append(p,el('span','sun',n<6?`Stap ${n+1} van 6`:'Klaar'),x);
  const h=el('h2','',n<6?SU.T[n]:'Alles staat klaar');h.tabIndex=-1;l.append(h,...SU['s'+n]());r.append(n===5?SU.deel():SU.beeld());b.append(l,r);
  if(n<6){if(n)v.append(SU.kn('Terug',()=>SU.naar(n-1)));v.append(el('i'));if(n)v.append(SU.kn(n===4?'Doe ik later':'Overslaan',()=>SU.naar(n+1),'sus'));v.append(SU.kn(n===5?'Afronden':'Verder',()=>{SU['v'+n]?.();SU.naar(n+1)},'suga'))}
  w.replaceChildren(k,b,...(n<6?[v]:[]));w.classList.toggle('eind',n===6);h.focus({preventScroll:true});SU.tik()},
 veld(t,x,u){const l=el('label','suf');l.append(el('span','',t),x);if(u)l.append(el('small','',u));return l},
 /* ---- 1 welkom ---- */
 s0(){const i=el('input'),a=el('div','sua'),p=el('i'),s=el('select'),g=el('div','sug'),gb=el('div','gbplek');i.type='text';i.maxLength=24;i.value=S.naam;i.placeholder='Je streamnaam';i.autocomplete='off';i.id='su-n';p.innerHTML=PR.teken();
  const naam=()=>{const n=i.value.replace(/\s+/g,' ').trim().slice(0,24);if(n===S.naam)return;S.naam=n;save();naamUi();krant();homeUi(true)};i.oninput=naam;i.onkeydown=e=>{if(e.key==='Enter'){naam();SU.naar(1)}};
  a.append(p,SU.kn('Ander poppetje',()=>{const q={};for(const k in PR.K)q[k]=Math.random()*PR.K[k].length|0;S.prof=q;save();naamUi();p.innerHTML=PR.teken()}));
  opties(s,[['nl','Nederlands'],['en','English']],S.taal);s.dataset.eigen='';s.onchange=()=>{const t=$('taal');t.value=s.value;t.onchange({target:t})};
  g.append(el('b','','Eerder gebruikt?'),gb);setTimeout(()=>GB.ui());
  return[el('p','sut','In een paar minuten staat je stream klaar. Elke stap kun je overslaan en later aanpassen.'),SU.veld('Naam op je stream',i),a,SU.veld('Taal',s),g]},
 /* ---- 2 activiteit: zet scènes klaar ---- */
 s1(){const g=el('div','suo');for(const[k,t,u,ic]of SU.ACT){const b=SU.kn('',()=>{SU.act=k;SU.zet({act:k});SU.pas(k);SU.naar(1)});b.append(ico(ic),el('b','',t),el('small','',u));b.setAttribute('aria-pressed',SU.act===k);g.append(b)}
  const uit=[el('p','sut','Dan zetten we de juiste scènes klaar.'),g];if(/^(console|pc)$/.test(SU.act)){const s=el('select');opties(s,[...$('game').options].map(o=>[o.value,o.text]),S.game);s.onchange=()=>{$('game').value=s.value;$('game').onchange({target:$('game')});save()};uit.push(SU.veld('Welk spel?',s,'Staat je spel er niet bij? Voeg het later toe bij Spel.'))}
  if(SU.act)uit.push(el('p','sunoot','Klaargezet: een intro, je hoofdscène, camera, pauze en einde. Je wisselt straks met één klik.'));return uit},
 scene(gr,naam){let r=S.scs.find(x=>x.su===naam);if(!r){const q=SC.KLAAR[gr].find(x=>x[0]===naam);r=SC.erbij(gr,q[0],q[3],q[4],q[5],true);if(r){r.su=naam;save()}}return r},
 pas(k){SU.scene('intro','Zo beginnen we');const r=k==='kijk'?SU.scene('cam','Webcam naast beeld'):null,id=r?.id||(k==='cam'?'cam':'game');if(S.scn!==id)SC.wissel(id);save()},
 /* ---- 3 beeld en geluid ---- */
 kies(k,t,u){const s=el('select'),bron=$('s-'+k),vul=()=>{const L=[...bron.options].filter(o=>o.value!==SCR).map(o=>[o.value,o.text]);const j=JSON.stringify([L,bron.value]);if(s.dataset.j===j||document.activeElement===s)return;s.dataset.j=j;opties(s,L,bron.value===SCR?'':bron.value)};vul();s.onchange=()=>{bron.value=s.value;bron.onchange({target:bron});s.blur()};s._vul=vul;s.className='suks';return SU.veld(t,s,u)},
 meter(k){const m=el('div','meter');m.dataset.m=k;m.append(el('i'));return m},
 s2(){const a=SU.act||'console',p=SU.kn('Camera en microfoon toestaan',async b=>{b.disabled=true;await $('perm').onclick();b.disabled=false;SU.zoek();if(SU.stap===2&&SU.d)SU.naar(2)},'suga'),mag=[...$('s-cam').options,...$('s-mi').options].some(o=>o.value&&!/^Apparaat \d+$/.test(o.text)),st=el('p','sust'),uit=[];st.setAttribute('role','status');
  if(mag)SU.zoek();
  if(regie)return[el('p','sut','Je stream loopt al. Beeld en geluid pas je aan bij Beeld en geluid in het menu.')];
  if(a==='pc'||a==='kijk')uit.push(SU.veld(a==='pc'?'Je game':'Wat je kijkt',SU.kn('Scherm of app kiezen',()=>share()),'Zet het vinkje voor geluid aan als Chrome dat aanbiedt.'));
  if(!mag)uit.push(el('p','sut','Je browser vraagt één keer toestemming. Daarna kies je je apparaten.'),p);
  else{if(a==='console'){uit.push(SU.kies('game','Je console (capture card)'),SU.kies('a1','Geluid van je console'),SU.meter('a1'))}uit.push(SU.kies('cam','Je webcam'),SU.kies('mi','Je microfoon','Praat je gewoon via Discord? Kies dan Geen, anders hoort iedereen je dubbel.'),SU.meter('mi'))}
  uit.push(st);return uit},
 /* vul in wat duidelijk is; een capture card is geen webcam */
 zoek(){if(regie)return;const L=[...$('s-cam').options].filter(o=>o.value),kaart=o=>/capture|cam link|elgato|hdmi|usb video|avermedia|game/i.test(o.text),z=(k,o)=>{if(!o||S.dev[k])return;$('s-'+k).value=o.value;$('s-'+k).onchange({target:$('s-'+k)})};z('cam',L.find(o=>!kaart(o)));if(SU.act==='console'){z('game',L.find(kaart));z('a1',[...$('s-a1').options].find(o=>o.value&&kaart(o)))}},
 /* ---- 4 stijl ---- */
 s3(){const g=el('div','suth');for(const id of SU.TH){const q=thema(id);if(!q)continue;const b=SU.kn('',()=>{SU.stijl(id);for(const x of g.children)x.setAttribute('aria-pressed',x===b);SU.shot='';SU.tik()}),c=el('canvas');b.append(c,el('span','',q.n));thBeeld(c,q);b.setAttribute('aria-pressed',S.style.id===id);g.append(b)}return[el('p','sut','Meer thema\'s en je eigen achtergrond vind je later bij Uiterlijk.'),g]},
 stijl(id){setTheme(id);S.gebruik.alles=id;for(const r of S.scs)if(!SC.vast(r))r.th=id;const g=S.games[S.game];if(g?.th)g.th=id;style();save()},
 /* ---- 5 discord ---- */
 s4(){const h=el('div','sudc'),i=KOP.veld('Plak je privélink'),z=el('p','sust bad');z.hidden=true;h.id='su-dc';i.onchange=()=>{const m=/#((?:bot|live|hook|pad)=\S+)$/.exec(i.value.trim());i.value='';if(!m){z.textContent='Dit is geen privélink van Jasper.tv.';z.hidden=false;return}location.hash=m[1]};
  SU.dcj='';setTimeout(SU.dcUi);return[el('p','sut','Zo komt de chat uit je Discord-server op je stream. Heb je een privélink gekregen, dan is plakken genoeg.'),SU.veld('Privélink',i),z,h]},
 dcUi(){const h=$('su-dc');if(!h||h.contains(document.activeElement)&&document.activeElement.value)return;const j=KOP.stand()+chans.size+S.chan+$('chan').options.length;if(j===SU.dcj)return;SU.dcj=j;const uit=[KOP.bot()];if([...$('chan').options].some(o=>o.value)){const s=el('select');opties(s,[...$('chan').options].map(o=>[o.value,o.text]),S.chan);s.onchange=()=>{$('chan').value=s.value;$('chan').onchange({target:$('chan')});s.blur()};uit.push(SU.veld('Kanaal',s))}uit.push(PRA.kaart());h.replaceChildren(...uit)},
 /* ---- 6 proefstream ---- */
 s5(){const o=el('ol','sust6'),b=SU.kn('Streamvenster openen',()=>$('big').click(),'suga'),c=el('div','suc');b.id='su-big';c.id='su-c';for(const t of['Open het streamvenster en kom daarna terug in dit venster.','Klik in Discord in je spraakkanaal op het schermpje om te delen.','Kies "Jasper.tv live" en laat het geluid aanstaan.'])o.append(el('li','',t));return[o,b,c]},
 stand(){const h=regie?hLaatst:null,op=regie&&!!h&&Date.now()-hGezien<9000,dc=/^Verbonden met/.test($('dstat').textContent);return[['Streamvenster',op,op?'Open':'Nog niet open'],['Beeld',op&&(h.beeld==='ok'||h.cam==='ok')&&h.beeld!=='kies'&&h.beeld!=='fout'&&h.cam!=='fout',!op?'':h.beeld==='kies'?'Kies je scherm opnieuw in het paneel':h.beeld==='fout'||h.cam==='fout'?'Geeft geen beeld':h.beeld||h.cam?'Werkt':'Nog niets gekozen'],['Geluid',op&&h.geluid==='ok',!op?'':h.geluid==='klik'?'Klik één keer in het streamvenster':h.geluid?'Werkt':'Nog niets gekozen'],['Chat',dc,dc?'Verbonden':'Later instellen kan']]},
 deel(){const d=el('div','sudl');d.innerHTML=`<svg viewBox="0 0 320 236" role="img"><rect width="320" height="236" rx="14" fill="#23243d"/><rect x="18" y="50" width="136" height="78" rx="8" fill="#34365a"/><rect x="166" y="50" width="136" height="78" rx="8" fill="#15123f" stroke="#ff62d2" stroke-width="3"/><path d="M168 104q17-14 34 0t34 0 34 0 30 0" fill="none" stroke="#8b5cff" stroke-width="2.5"/><path d="M168 112q17-14 34 0t34 0 34 0 30 0" fill="none" stroke="#4fe3ff" stroke-width="2.5"/><path d="M226 68l20 11-20 11z" fill="#fff"/><rect x="18" y="140" width="70" height="7" rx="3.5" fill="#4a4d78"/><rect x="18" y="172" width="284" height="46" rx="9" fill="#1b1c31"/><rect x="252" y="184" width="38" height="22" rx="11" fill="#3fbf7a"/><circle cx="279" cy="195" r="8" fill="#fff"/><path d="M252 160l-9-20 21 8-9 3z" fill="#fff" stroke="#15123f" stroke-width="1.5"/></svg><span style="left:5.6%;top:8%;font-weight:600">Deel je scherm</span><span style="left:52%;top:57.5%">Jasper.tv live</span><span style="left:9.5%;top:79%">Geluid meesturen</span>`;const w=el('div');w.append(d,el('p','sucap','Zo ongeveer ziet het eruit in Discord.'));return w},
 /* ---- klaar ---- */
 s6(){const r=el('div','suv');r.append(SU.kn('Geen rondleiding',()=>SU.klaar(false)),el('i'),SU.kn('Rondleiding starten',()=>SU.klaar(true),'suga'));return[el('p','sut','Wil je in vijf korte tips zien waar de belangrijkste knoppen zitten? Dat duurt een halve minuut.'),r,el('p','sunoot','De setup en de rondleiding vind je terug bij Instellingen.')]},
 /* ---- voorbeeld van de stream, met de echte indeling ---- */
 beeld(){const w=el('div'),b=el('div','subg'),c=el('canvas');b.id='su-b';b.append(c);w.append(b,el('p','sucap','Voorbeeld van je stream'));return w},
 beeldUi(){const b=$('su-b');if(!b)return;const c=b.firstChild,q=thema(S.style.id),j=JSON.stringify([S.style.id,S.scn,S.naam,S.taal,S.mirror,S.game]);if(j!==SU.shot){SU.shot=j;if(q)thBeeld(c,q);[...b.children].slice(1).forEach(x=>x.remove());
   for(const[id,t,ic]of[['game','Je game of scherm','game'],['cam','Je webcam','cam'],['chat','','']]){const i=P(item(id));if(!i||i.off||(id==='game'&&S.scene!=='game'&&!i.w))continue;const e=el('div','sui '+id);e.dataset.id=id;e.style.cssText=`left:${i.x/19.2}%;top:${i.y/10.8}%;width:${i.w/19.2}%;height:${i.h/10.8}%;z-index:${id==='game'?1:id==='cam'?3:2}`;
    if(id==='chat'){for(const[n,x]of[['Kijker',`Hoi ${wieK()}!`],['Nog een kijker','Lekker bezig!']]){const p=el('p');p.append(el('b','',n),el('span','',x));e.append(p)}}else{const v=el('video');v.muted=true;v.playsInline=true;if(id==='cam'&&S.mirror)v.style.transform='scaleX(-1)';e.append(ico(ic),el('span','',t),v)}b.append(e)}}
  for(const e of b.querySelectorAll('.game,.cam')){const v=e.lastChild,s=streams[e.dataset.id]||null;if(v.srcObject!==s){v.srcObject=s;if(s)v.play().catch(()=>{})}e.classList.toggle('aan',!!s)}},
 tik(){if(!SU.d)return;SU.beeldUi();const w=SU.d;for(const s of w.querySelectorAll('.suks'))s._vul();for(const m of w.querySelectorAll('.meter'))m.firstChild.style.transform=$('m-'+m.dataset.m).style.transform||'scaleX(0)';
  if(SU.stap===2){const s=w.querySelector('.sust'),v=$('vstat'),a=$('astat'),x=/\bbad\b/.test(a.className)?a:v;if(s&&/\b(ok|bad)\b/.test(x.className)&&s.textContent!==x.textContent){s.textContent=x.textContent}if(s)s.classList.toggle('bad',/\bbad\b/.test(x.className))}
  if(SU.stap===4)SU.dcUi();if(SU.stap===5){const c=$('su-c'),L=SU.stand(),j=JSON.stringify(L);$('su-big').hidden=regie;if(c.dataset.j!==j){c.dataset.j=j;c.replaceChildren(...L.map(([n,ok,t])=>{const p=el('p',ok?'ok':'');p.append(el('i'),el('b','',n),el('span','',t));return p}))}}},
 /* ---- niet afgemaakt: een knop in de lege balk bovenin ---- */
 knop(){let b=$('su-k');const q=SU.lees(),n=q&&!q.klaar&&!regie&&!SU.d;if(!n)return b?.remove();if(!b){b=SU.kn('',()=>SU.open());b.id='su-k';$('rij2')?.append(b)}const t=`Setup afmaken (stap ${Math.min(6,(q.stap|0)+1)} van 6)`;if(b.dataset.t!==t){b.dataset.t=t;b.textContent=t}},
 /* ---- rondleiding ---- */
 R:[[()=>regie?['#gezond']:['#big'],'Stream starten en stoppen','Hiermee start je je stream. De klok ernaast loopt mee, en je stopt door het streamvenster te sluiten.'],[()=>['#rth'],'Wisselen van scène','Klik op een scène en je beeld, indeling en stijl wisselen in één keer. Bovenin kies je de groep, zoals Intro of Pauze.'],[()=>['.rsl'],'Soundboard','Eén klik en iedereen hoort het. De cijfers op je toetsenbord werken ook.'],[()=>['#camoff','#micuit','#mute'],'Snel uitzetten','Camera, microfoon en geluid zet je hier direct uit. Handig als er iemand binnenkomt.'],[()=>['#t-bew'],'Scherm bewerken','Sleep je webcam, chat en andere blokken waar je ze wilt. Met Klaar bewaar je het.']],
 tour(n){if(KIJK||isBig)return;menuDicht();popDicht();SU.zet({tour:n});let d=SU.t;if(!d){d=SU.t=el('div');d.id='tour';d.append(el('div','tul'),el('div','tut'));document.body.append(d)}const[,h,u]=SU.R[n],t=d.lastChild,r=el('div','suv'),k=el('h2','',h);k.tabIndex=-1;t.setAttribute('role','dialog');t.setAttribute('aria-label','Rondleiding');r.append(el('span','sun',`${n+1} van ${SU.R.length}`),el('i'),...(n?[SU.kn('Vorige',()=>SU.tour(n-1))]:[SU.kn('Overslaan',SU.tourUit)]),n<SU.R.length-1?SU.kn('Volgende',()=>SU.tour(n+1),'suga'):SU.kn('Klaar',SU.tourUit,'suga'));t.replaceChildren(k,el('p','',u),r);SU.tn=n;SU.plek();k.focus({preventScroll:true})},
 tourUit(){SU.t?.remove();SU.t=null;if(SU.lees()?.tour!=null)SU.zet({tour:null})},
 plek(){if(!SU.t)return;const L=SU.R[SU.tn][0]().flatMap(q=>[...document.querySelectorAll(q)]).map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight),l=SU.t.firstChild,t=SU.t.lastChild,W=t.offsetWidth,H=t.offsetHeight;if(!L.length){l.style.cssText='left:50%;top:0;width:0;height:0';t.style.cssText=`left:${(innerWidth-W)/2}px;top:${(innerHeight-H)/2}px`;return}
  const a=Math.min(...L.map(r=>r.left))-7,b=Math.max(0,Math.min(...L.map(r=>r.top))-7),c=Math.max(...L.map(r=>r.right))+7,e=Math.min(innerHeight,Math.max(...L.map(r=>r.bottom))+7);l.style.cssText=`left:${a}px;top:${b}px;width:${c-a}px;height:${e-b}px`;
  const g=16,past=y=>Math.max(g,Math.min(innerHeight-H-g,y)),px=x=>Math.max(g,Math.min(innerWidth-W-g,x)),[x,y]=e+H+g*2<innerHeight?[px((a+c-W)/2),e+g]:b-H-g*2>0?[px((a+c-W)/2),b-H-g]:a-W-g*2>0?[a-W-g,past((b+e-H)/2)]:[px(c+g),past((b+e-H)/2)];t.style.left=x+'px';t.style.top=y+'px'},
 /* ---- één tip bij iets nieuws ---- */
 TIP:{Bingo:'Zet de kaart op je stream en streep zelf vakjes af als er iets gebeurt.',Poll:'Stel een vraag. Kijkers stemmen door in de chat een cijfer te typen.',Chatspellen:'Kies een spel en de chat speelt mee. Beginnen met Boter-kaas-en-eieren is het makkelijkst.',Clips:'Zet clips één keer aan. Daarna bewaar je met X de laatste 30 seconden.',Historie:'Elke stream komt hier vanzelf te staan, met hoe lang je live was en wat er gebeurde.'},
 tip(n){const q=SU.lees();if(!q?.klaar||!SU.TIP[n]||(q.tips||[]).includes(n))return;const s=secs.get(n);if(!s)return;SU.zet({tips:[...(q.tips||[]),n]});const d=el('div','sutip');d.append(el('span','',SU.TIP[n]),SU.kn('Begrepen',()=>d.remove()));(s.querySelector(':scope>h2')||s.firstChild).after(d)},
 begin(){if(KIJK||isBig)return;if(SU.nieuw&&!SU.lees())SU.zet({stap:0,klaar:0});
  const s=secs.get('Setup en rondleiding');if(s){const r=el('div','row');r.append(SU.kn('Setup openen',()=>{SU.open(0)}),SU.kn('Rondleiding starten',()=>SU.tour(0)));s.append(r)}
  setInterval(()=>{if(asleep||document.hidden)return;SU.knop();SU.plek()},400);setInterval(()=>{if(!asleep&&SU.d&&!document.hidden)SU.tik()},120);addEventListener('resize',()=>SU.plek());
  if(SC.open())SU.launch()},
 /* na Launch, en na verversen waar je was */
 launch(){const q=SU.lees();if(!q)return;if(!q.klaar&&!q.dicht)SU.open();else if(q.klaar&&q.tour!=null)setTimeout(()=>SU.tour(Math.min(SU.R.length-1,q.tour|0)),400)}};
/* alleen wie hier nog nooit was: dit bestand wordt gelezen voordat de stand voor het eerst wordt bewaard */
try{SU.nieuw=!localStorage.getItem('jaspertv.state')}catch{}
/* zolang de setup of rondleiding open is, doen de sneltoetsen van de stream niets */
addEventListener('keydown',e=>{if(!SU.d&&!SU.t)return;if(SU.t&&e.key==='Escape'){SU.tourUit();e.stopImmediatePropagation();return}if(/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')){if(e.key==='Escape')e.stopImmediatePropagation();return}if(e.metaKey||e.ctrlKey||e.altKey)return;e.stopImmediatePropagation()},true);
