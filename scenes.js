/* Scènes: een scène onthoudt samen de indeling, het thema en de beeldbron. Eén klik wisselt alles.
   De vijf vaste (game, camera, pauze, einde, muziek) horen bij de sneltoetsen en de telefoon; eigen scènes komen erbij.
   S.scs = de lijst, S.scn = de scène in beeld, S.scl = de scène waarvan de indeling in S.items staat, S.scv = waar je na de pauze heen gaat. */
"use strict";
const scBlok=document.createElement('div');scBlok.id='rth';
const SC={VAST:['game','cam','break','end','muz'],MAX:24,mix:null,bij:null,sig:'',tab:'blok',
 std:()=>SC.VAST.map(id=>({id,n:'',sc:id})),
 heel(L){const A=(Array.isArray(L)?L:[]).filter(x=>x&&typeof x.id==='string'&&SC.VAST.includes(x.sc));SC.VAST.forEach((id,i)=>{if(!A.some(x=>x.id===id))A.splice(i,0,{id,n:'',sc:id})});return A},
 vast:r=>SC.VAST.includes(r.id),naam:r=>r.n||SCN[r.sc],kloon:x=>JSON.parse(JSON.stringify(x)),
 nu(){const r=S.scs?.find(x=>x.id===S.scn);return r&&r.sc===S.scene?r:S.scs?.find(x=>x.id===S.scene)},
 th(){const r=SC.nu();return r&&!SC.vast(r)&&thema(r.th)?r.th:''},
 thVan(r){return thema(!SC.vast(r)&&r.th)||thema(S.gebruik[r.sc])||thema(S.games[r.g||S.game]?.th)||thema(S.gebruik.alles)||presetTh('golf')},
 /* staat er een indeling van een eigen scène in S.items, dan blijft die van het spel zelf ongemoeid */
 eigen:()=>S.scl!=='game',game:()=>S.scs.find(x=>x.id==='game'),
 spelLay(){if(!SC.eigen())return layNu();const g=SC.game();return SC.kloon(((!g.g||g.g===S.game)&&g.lay)||S.games[S.game]?.lay||layNu())},
 naSpel(k,lay){if(SC.bezig||(S.scene==='game'&&!SC.eigen()))return;const g=SC.game();g.g=k;if(lay)g.lay=SC.kloon(lay)},
 /* kijkers krijgen alleen het thema van de scène die in beeld is */
 kijk(){const r=SC.nu();return r&&!SC.vast(r)?[{id:r.id,n:'',sc:r.sc,th:r.th,...(r.pt?{pt:r.pt,ps:r.ps}:{})}]:[]},
 leg(r){if(S.scene==='game'){r.lay=layNu();r.g=S.game;if(!r.bron)r.bron=SC.actief()||SC.stil()}else{r.lay=SC.kloon(S.over[S.scene]||{});for(const i of S.items)if(['image','text','bingo'].includes(i.type))r.lay[i.id]??={}}},
 wissel(id){const r=S.scs.find(x=>x.id===id),o=SC.nu();if(!r)return;if(o&&o!==r){SC.leg(o);if(r.sc==='break'){if(o.sc!=='break')S.scv=o.id;else if(S.brk.m>0)S.brk.end=Date.now()+S.brk.m*6e4}
   if(r.sc==='game'){if(r.g&&r.g!==S.game&&S.games[r.g]){SC.bezig=true;try{setGame(r.g)}finally{SC.bezig=false}}const l=r.lay||S.games[S.game]?.lay;if(l)layZet(SC.kloon(l));S.scl=r.id}
   else if(r.lay){const l=SC.kloon(r.lay);if(r.sc==='cam'||r.sc==='muz')l.cam={off:false,...l.cam};for(const i of S.items)if((['image','text','bingo'].includes(i.type))&&!l[i.id])l[i.id]={off:true};S.over[r.sc]=l}}
  S.scn=r.id;scene2(r.sc);S.items.forEach(place);if(r.bron){syncNow(true);const m=SC.vind(r.bron),k=r.bron.k==='geen:'?'geen:':m?m[0]:'leeg:';regie?tell({snb:k}):SC.zetBron(k)}SC.teken(true);SC.bijUi()},
 terug:()=>S.scs.some(x=>x.id===S.scv)?S.scv:'game',
 /* beeldbronnen: apparaten herkennen we ook aan hun naam, een gedeeld scherm alleen zolang het gedeeld wordt */
 L(){if(!regie)return bronnen();const L=[...(hLaatst?.bl||[])];for(const x of alleDl())if(!L.some(y=>y[0]==='dl:'+x.id))L.push(['dl:'+x.id,x.n,false]);return L},
 vind(b,L=SC.L()){return L.find(x=>x[0]===b.k)||(b.k.startsWith('dev:')?L.find(x=>x[0].startsWith('dev:')&&x[1]===b.n):undefined)},
 /* er loopt geen beeld: onthoud wat er had moeten staan, zodat een ander scherm nooit per ongeluk blijft staan */
 stil:()=>S.dev.game===SCR?{k:'dl:?',n:'Scherm of app'}:S.dev.game?{k:'dev:'+S.dev.game,n:S.lab.game||''}:{k:'geen:',n:''},
 actief(){const x=SC.L().find(x=>x[2]);return x?{k:x[0],n:x[1]}:undefined},
 onthoud(k){const r=SC.nu();if(!r||!(r.sc==='game'||r.bron))return;const x=SC.L().find(y=>y[0]===k);if(!x&&k!=='geen:')return;r.bron={k,n:x?x[1]:''}},
 async zetBron(k){if(k==='geen:'||k==='leeg:'){const v=k==='leeg:'?SCR:'';if(S.dev.game===v&&!streams.game)return;S.dev.game=v;S.lab.game='';$('s-game').value=v;save();await video('game');return hNu()}if(bronnen().some(x=>x[0]===k&&x[2]))return;await kiesBron(k)},
 mist(r){return!!r.bron&&r.bron.k!=='geen:'&&!SC.vind(r.bron)},
 klik(r){if(r!==SC.nu()&&SC.mist(r)||r===SC.nu()&&SC.mist(r)){if(r.bron.k.startsWith('dl:'))return share('sn:'+r.id);toast(`${r.bron.n||'Het apparaat'} is niet aangesloten. Sluit het aan, of kies een ander beeld bij deze scène.`)}scene(r.id)},
 /* er is een scherm of app gekozen voor een scène; andere scènes met hetzelfde scherm gaan mee */
 koppel(id,x){const b={k:'dl:'+x.id,n:x.n};if(id==='nieuw'){const r=SC.maak(x.n,'game',{g:S.game,bron:b,lay:SC.schermLay()});if(r)id=r.id;else return}else{const r=S.scs.find(q=>q.id===id);if(!r)return;const oud=r.bron?.k;for(const q of S.scs)if(q===r||(oud?.startsWith('dl:')&&q.bron?.k===oud))q.bron={...b}}
  if(SC.nu()?.id===id){save();syncNow(true);regie?tell({snb:b.k}):SC.zetBron(b.k)}else scene(id);SC.teken(true)},
 schermLay(){const l={};for(const i of S.items)l[i.id]=i.id==='game'?{x:0,y:0,w:1920,h:1080,off:false,z:0}:i.id==='cam'?{x:1460,y:780,w:420,h:260,off:false,z:40}:{x:i.x,y:i.y,w:i.w,h:i.h,off:true};return l},
 maak(n,sc,o){if(S.scs.length>=SC.MAX){toast('Je hebt al 24 scènes. Verwijder er eerst een.');return}let m=String(n||'Scène').slice(0,36),k=2;const b=m;while(S.scs.some(x=>SC.naam(x)===m))m=b+' '+k++;const r={id:uid(),n:m,sc,th:S.style.id,...o};S.scs.push(r);save();return r},
 vanNu(){const o=SC.nu(),b=S.scene==='game'||S.scene==='cam'||S.scene==='muz'?SC.actief()||SC.stil():undefined,r=SC.maak(S.scene==='game'?S.gname:SC.naam(o),S.scene,{...(b?{bron:b}:{}),...(o.gr?{gr:o.gr}:{}),...(S.scene==='break'?{pt:pzTxt('t','pt'),ps:pzTxt('s','ps')}:{})});if(!r)return;SC.leg(o);SC.leg(r);S.scn=r.id;if(r.sc==='game')S.scl=r.id;save();SC.teken(true);SC.tab='sc';if(vbKan.matches)editAan()},
 weg(r){if(SC.vast(r))return;const w=()=>{S.scs=S.scs.filter(x=>x!==r);if(S.scl===r.id){S.scl='game';const l=SC.game().lay;if(l&&S.scene!=='game')layZet(SC.kloon(l))}if(S.scv===r.id)S.scv='';save();SC.teken(true)};if(SC.nu()===r){SC.wissel(r.sc);setTimeout(w,60)}else w()},
 /* de bibliotheek ontwerpt altijd de vaste schermen, ook als er een eigen scène in beeld is */
 eigenVan(n,k){const r=n.scs.find(x=>x.id===n.scn);return!!r&&!SC.VAST.includes(r.id)&&r.sc===k&&n.scene===k},
 ontwStart(k){if(SC.eigenVan(S,k)){const l=S.scs.find(x=>x.id===k)?.lay;if(l)S.over[k]=SC.kloon(l)}},
 ontwKlaar(n,o,uit){const r=n.scs.find(x=>x.id===(o.soort==='game'?'game':o.k));if(r&&(o.soort!=='game'||!r.g||r.g===o.k))r.lay=SC.kloon(uit)},

 /* groepen: elke scène hoort bij een deel van de stream. r.gr is de keuze van de streamer, anders volgt het uit de soort */
 GR:[['intro','Intro'],['main','Hoofdactiviteit'],['cam','Camera'],['break','Pauze'],['end','Einde']],gr:'main',grn:'',vers:'',
 groep:r=>SC.GR.some(g=>g[0]===r.gr)?r.gr:{cam:'cam',break:'break',end:'end'}[r.sc]||'main',
 uitB:(...L)=>Object.fromEntries(L.map(k=>[k,{off:true}])),
 /* makkelijk toevoegen: titel, uitleg, eigen actie, soort, indeling bovenop de standaard, teksten */
 KLAAR:{intro:[['Zo beginnen we','Aftellen tot je begint',0,'break',()=>({}),['Zo beginnen we','Pak vast wat te drinken']],['Webcam vooraf','Jij groot in beeld met de chat',0,'cam',()=>({...SC.uitB('game','deaths','goals','music','radio'),chat:{x:40,y:560,w:520,h:450}})],['Muziek vooraf','Webcam, muziek en chat',0,'muz',()=>({})]],
  main:[['Scène van nu','Bewaart wat nu in beeld is',()=>SC.vanNu()],['Scherm of app','Nieuwe scène met een ander beeld',()=>share('sn:nieuw')],['Zonder webcam','Je spel, zonder jezelf in beeld',0,'game',()=>({cam:{off:true}})]],
  cam:[['Alleen webcam','Verder niets in beeld',0,'cam',()=>SC.uitB('game','deaths','chat','goals','music','radio','timer','aftel','ticker')],['Webcam en chat','Chat groot naast je webcam',0,'cam',()=>({...SC.uitB('game','deaths','goals','music','radio'),cam:{x:40,y:40,w:1300,h:1000,z:5},chat:{x:1380,y:40,w:500,h:1000}})],['Webcam naast beeld','Voor samen kijken of reageren',0,'cam',()=>({...SC.uitB('deaths','goals','music','radio','chat'),game:{x:40,y:200,w:1210,h:680,z:5},cam:{x:1290,y:200,w:590,h:680,z:25}})]],
  break:[['Even eten','Pauze met een eigen tekst',0,'break',()=>({}),['Even eten','Eet smakelijk, zo terug']],['Even bijvullen','Pauze met een eigen tekst',0,'break',()=>({}),['Even wat te drinken halen','Zo terug']],['Muziek in de pauze','Webcam, muziek en chat',0,'muz',()=>({})]],
  end:[['Afscheid met webcam','Jij groot in beeld met de chat',0,'cam',()=>({...SC.uitB('game','deaths','goals','music','radio'),chat:{x:40,y:560,w:520,h:450}})],['Tweede eindscherm','Met een eigen indeling',0,'end',()=>({})]]},
 erbij(gr,n,sc,lay,tk,stil){const d=lay();for(const k in d)if(!('off'in d[k]))d[k].off=false;const l=sc==='game'?Object.assign(SC.kloon(SC.spelLay())):fresh().over[sc];for(const k in d)l[k]={...l[k],...d[k]};const r=SC.maak(TL(n),sc,{gr,lay:l,...(sc==='game'?{g:S.game,bron:SC.actief()||SC.stil()}:{}),...(tk?{pt:TL(tk[0]),ps:TL(tk[1])}:{})});if(!r||stil)return r;SC.teken(true);if(pan()&&vbKan.matches){SC.vers=r.id;SC.wijzig(r.id)}else toast('De scène staat erbij.')},

 /* ---- het blok op het dashboard ---- */
 kaart(r,kijkNu){const nu=r===SC.nu(),mist=SC.mist(r),d=el('div','scd'+(nu?' nu':'')),b=el('button','sck'),c=el('canvas'),t=el('span','sct'),s=el('small'),m=el('div');b.type='button';
  bibBeeld(c,r.pt?{...SC.thVan(r),pt:r.pt}:SC.thVan(r),r.sc,r.sc==='game'?(nu?layNu():r.lay||SC.spelLay()):null,r.sc==='game'||nu?undefined:r.lay);
  const nm=el('b','',SC.naam(r));if(r.n)nm.dataset.eigen='';s.append(el('i',mist?'mist':r.bron&&r.bron.k!=='geen:'?'ok':''),el('span','',mist?(r.bron.k.startsWith('dl:')?'Opnieuw koppelen':'Niet aangesloten'):r.bron&&r.bron.k!=='geen:'?r.bron.n:{break:'Aftellen',end:'Eindscherm',cam:'Webcam groot',muz:'Muziek en chat'}[r.sc]||'Zonder beeld'));
  t.append(nm,s);b.append(c,t);if(nu)b.append(el('em','','In beeld'));b.setAttribute('aria-pressed',nu);b.title='Aanzetten of wijzigen';b.onclick=()=>{b.blur();SC.kz=SC.kz===r.id?'':r.id;SC.teken(true)};
  if(SC.kz===r.id)d.classList.add('open');m.className='sckz';const kn=(t,f,k)=>{const q=el('button',k,t);q.type='button';q.setAttribute('aria-label',TL(t)+': '+TL(SC.naam(r)));q.onclick=()=>{q.blur();SC.kz='';f();SC.teken(true)};return q};
  m.append(nu?el('span','','Staat aan'):kn('Aanzetten',()=>SC.klik(r),'aan'),kn('Wijzigen',()=>SC.menu(r.id),''));d.append(b,m);
  d.draggable=true;d.ondragstart=e=>{SC.sleep=r.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',SC.naam(r))};d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');d.ondrop=e=>{e.preventDefault();e.stopPropagation();const a=S.scs.findIndex(x=>x.id===SC.sleep),z=S.scs.indexOf(r);SC.sleep='';if(a<0||a===z)return;S.scs.splice(z,0,S.scs.splice(a,1)[0]);save();SC.teken(true)};return d},
 teken(nu){if(KIJK||isBig||(typeof ontw!=='undefined'&&ontw)||!scBlok.isConnected||!document.body.classList.contains('pan')||document.hidden)return;const L=SC.L(),air=SC.nu();if(SC.grn!==air.id){SC.grn=air.id;SC.gr=SC.groep(air)}const j=JSON.stringify([SC.gr,SC.kz,S.scs,S.scn,S.scene,S.taal,S.game,S.themas,S.gebruik,Object.values(S.games).map(g=>g.th),S.scs.map(r=>SC.mist(r)),S.scene==='game'?layNu():S.over[S.scene]]);if(j===SC.sig||(!nu&&SC.sleep))return;SC.sig=j;
  const kop=el('div','skop'),g=el('div','scg'),pl=(t,u,f)=>{const b=el('button','scp');b.type='button';b.append(ico('plus'),el('b','',t),el('small','',u));b.onclick=()=>{b.blur();f()};return b},y=scBlok.scrollTop;const tb=el('div','scgr'),ov=el('button','scov','Overgang');ov.type='button';ov.title='Overgang tussen scènes aanpassen';ov.onclick=()=>{ov.blur();popSec('Overgang');setTimeout(OVG.toon,250)};tb.setAttribute('role','tablist');for(const[k,t]of SC.GR){const b=el('button',SC.groep(air)===k?'live':'',t);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',SC.gr===k);b.setAttribute('aria-pressed',SC.gr===k);if(SC.groep(air)===k)b.title='Nu in beeld';b.onclick=()=>{b.blur();SC.gr=k;SC.kz='';SC.teken(true);scBlok.scrollTop=0};tb.append(b)}kop.append(el('b','','Scènes'),ov,tb);
  g.append(...S.scs.filter(r=>SC.groep(r)===SC.gr).map(r=>SC.kaart(r)),...SC.KLAAR[SC.gr].map(q=>pl(q[0],q[1],q[2]||(()=>SC.erbij(SC.gr,q[0],...q.slice(3))))));scBlok.replaceChildren(kop,g);scBlok.scrollTop=y;SC.spiegel(L)},
 /* het voorbeeld in het paneel volgt de bron die het streamvenster toont */
 spiegel(L=SC.L()){if(!regie||!menu.vb||!vbKan.matches)return;const k=L.find(x=>x[2])?.[0];if(!k?.startsWith('dl:'))return;let x=alleDl().find(q=>'dl:'+q.id===k);if(!x)try{x=bigWin?.jtv?.delen.find(q=>'dl:'+q.id===k)}catch{}if(x?.s.active&&streams.game!==x.s&&S.dev.game===SCR)useShare(x.s)},
 /* wijzigen: eerst kiezen of kijkers het mogen zien */
 menu(id){$('scmenu')?.remove();const r=S.scs.find(x=>x.id===id);if(!r)return;const w=el('div'),d=el('div'),dicht=()=>{w.remove();SC.teken(true)},kn=(t,f,k='')=>{const b=el('button',k,t);b.type='button';b.onclick=()=>f(b);return b},nu=r===SC.nu();w.id='scmenu';w.onpointerdown=e=>{if(e.target===w)dicht()};d.setAttribute('role','dialog');d.setAttribute('aria-label','Scène wijzigen');w.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dicht()}};
  const kop=el('div','sckop'),x=kn('✕',dicht,'popx'),nm=el('b','scnm',SC.naam(r));if(r.n)nm.dataset.eigen='';x.setAttribute('aria-label','Sluiten');kop.append(el('h2','','Scène wijzigen'),x);
  const opt=(ic,t,u,f)=>{const b=kn('',()=>{dicht();f()},'sckeus'),z=el('span');z.append(el('b','',t),el('small','',u));b.append(ico(ic),z);return b},K=el('div','sckk');
  K.append(opt('dicht','Buiten de stream','Kijkers zien niets tot je op Bewaren klikt.',()=>SC.wijzig(id)),opt('oog','Op de stream',nu?'Kijkers zien elke verandering meteen.':'De scène gaat eerst in beeld. Kijkers zien elke verandering meteen.',()=>{if(!nu)SC.klik(r);setTimeout(()=>{if(SC.nu()?.id===id){SC.tab='sc';editAan()}},nu||!S.tr?0:OVG.mid()+160)}));
  const rij=el('div','row'),z=q=>{const a=S.scs.indexOf(r);let b=a+q;while(S.scs[b]&&SC.groep(S.scs[b])!==SC.groep(r))b+=q;if(b<0||b>=S.scs.length)return;S.scs.splice(b,0,S.scs.splice(a,1)[0]);save();SC.teken(true)};let zk=0;rij.append(kn('Naar voren',()=>z(-1)),kn('Naar achteren',()=>z(1)));
  if(!SC.vast(r))rij.append(kn('Verwijderen',b=>{if(!zk){zk=1;b.textContent='Zeker? Klik nog een keer';setTimeout(()=>{zk=0;b.textContent='Verwijderen'},3000);return}dicht();SC.weg(r)},'ruim'));
  const gl=el('label','','Hoort bij'),gs=el('select');opties(gs,SC.GR,SC.groep(r));gs.onchange=()=>{r.gr=gs.value;SC.gr=r.gr;save();SC.teken(true)};gl.append(gs);d.append(kop,nm,K,...(SC.vast(r)?[]:[gl]),rij);w.append(d);document.body.append(w);K.firstChild.focus()},
 /* buiten de stream: op een kopie in dit venster, net als bij de bibliotheek */
 wijzig(id){if(!pan()||!vbKan.matches){toast('Wijzigen kan alleen in een groter venster.');return}ontwStart('scene',id)},
 scStart(id){const r=S.scs.find(x=>x.id===id),nu=SC.nu();ontw.sc=r.sc;ontw.bron0=SC.L().find(x=>x[2])?.[0]||'';
  if(r!==nu){if(r.sc==='game'){const k=S.games[r.g]?r.g:S.game,v=SC.kloon(S.games[k]);if(k!==S.game)Object.assign(S,{game:k,gname:v.n,mode:v.mode,bosses:v.bosses,cur:v.cur||0,ses:v.ses||{base:v.bosses.map(b=>b.d)},soort:v.soort||'',vel:v.vel||[],tt:v.tt});const l=r.lay||v.lay;if(l)layZet(SC.kloon(l));S.scl=r.id}
   else if(r.lay){const l=SC.kloon(r.lay);if(r.sc==='cam'||r.sc==='muz')l.cam={off:false,...l.cam};for(const i of S.items)if((['image','text','bingo'].includes(i.type))&&!l[i.id])l[i.id]={off:true};S.over[r.sc]=l}
   S.scn=r.id;S.scene=r.sc}SC.tab='sc';SC.voorb()},
 /* laat in het voorbeeld het beeld van deze scène zien, zonder de stream aan te raken */
 voorb(){const r=SC.nu(),n=nodes.game,v=n.querySelector('video'),b=r?.bron,k=b&&(SC.vind(b)||[b.k])[0];if(!b||k===ontw.bron0){v.srcObject=streams.game||null;n.classList.toggle('on',!!streams.game);n.querySelector('.tag').textContent='Kies je beeld of scherm bij Beeld';return}
  let x=k.startsWith('dl:')&&alleDl().find(q=>'dl:'+q.id===k);if(!x)try{x=k.startsWith('dl:')&&bigWin?.jtv?.delen.find(q=>'dl:'+q.id===k)}catch{}v.srcObject=x?x.s:null;if(x)v.play().catch(()=>{});n.classList.toggle('on',!!x);n.querySelector('.tag').textContent=k==='geen:'?'Geen beeld':b.n||'Beeld'},
 scKlaar(n,o,uit,L){const r=n.scs.find(x=>x.id===o.k),q=L.scs.find(x=>x.id===o.k),v=nodes.game.querySelector('video');v.srcObject=streams.game||null;nodes.game.classList.toggle('on',!!streams.game);nodes.game.querySelector('.tag').textContent='Kies je beeld of scherm bij Beeld';if(!r||!q)return;
  if(r.sc!=='game')for(const i of n.items)if(['image','text','bingo'].includes(i.type))uit[i.id]??={};r.lay=uit;r.n=q.n;for(const k of['pt','ps'])if(q[k])r[k]=q[k];const oud=JSON.parse(o.S0),mee=(a,b,k,v)=>{if(JSON.stringify(b[k])!==JSON.stringify(v[k]))a[k]=b[k]};mee(n,L,'endT',oud);mee(n,L,'lbl',oud);mee(n,L,'themas',oud);mee(n.brk,L.brk,'t',oud.brk);mee(n.brk,L.brk,'s',oud.brk);mee(n.af,L.af,'t',oud.af);if(L.bin.k.length&&(L.bin.k.length!==n.bin.k.length))n.bin=L.bin;else L.bin.k.forEach((q,i)=>{if(q.t!==oud.bin.k[i]?.t)n.bin.k[i].t=q.t});const b=JSON.stringify(r.bron)!==JSON.stringify(q.bron);if(q.bron)r.bron=q.bron;else delete r.bron;
  const nu=n.scn===r.id&&n.scene===r.sc;if(SC.vast(r)){n.gebruik=L.gebruik;if(r.sc==='game'){r.g=L.game;if(n.games[r.g]){n.games[r.g].lay=SC.kloon(uit);n.games[r.g].th=L.games[L.game]?.th}}}else{r.th=q.th;if(r.sc==='game')r.g=L.game}
  if(r.sc==='game'){if(n.scl===r.id)layZet(SC.kloon(uit),n.items)}else if(nu||(SC.vast(r)&&!SC.eigenVan(n,r.sc)))n.over[r.sc]=SC.kloon(uit);
  if(nu&&b&&r.bron)setTimeout(()=>{const m=SC.vind(r.bron),k=r.bron.k==='geen:'?'geen:':m?m[0]:'leeg:';regie?tell({snb:k}):SC.zetBron(k)},80)},

 /* ---- linksonder: mixer en knoppen bij de scène ---- */
 kz:'',mixUi(){MX.ui()},
 bjj:'',bijUi(){const B=SC.bij;if(!B||KIJK||!document.body.classList.contains('pan'))return;const r=SC.nu();if(!r)return;const t=r.sc==='break'?['pauze']:r.sc==='end'?[]:r.sc==='cam'?['doel']:r.sc==='muz'?['teller','muziek']:['teller','doel'],T=t.filter(k=>k!=='doel'||S.goals.length),j=JSON.stringify([r.id,r.n,r.sc,S.taal,S.mode,S.camOff,S.mirror,S.game,Object.entries(S.games).map(([k,v])=>[k,v.n]),T.map(k=>TEGEL[k][0]())]);
  if(j!==SC.bjj&&!(B.contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)&&SC.bjj)){SC.bjj=j;const L=[el('h3','','Bij deze scène')];
   if(r.sc==='game'||r.sc==='muz'){const l=el('label','','Spel of activiteit'),e=el('select');gameOpt(e);e.onchange=()=>{setGame(e.value);e.blur();SC.bijUi()};l.append(e);L.push(l)}
   if(r.sc==='cam')L.push(hr(knp(S.camOff?'Camera aan':'Camera uit',camToggle),knp(S.mirror?'Niet spiegelen':'Spiegelen',()=>$('mirror').click())));
   if(r.sc==='end')L.push(el('p','note','Je kijkers zien het overzicht van je stream.'),hr(knp('Eindscherm instellen',()=>naar('Overzicht'))));
   for(const k of T)L.push(...TEGEL[k][1]());if(S.mode==='boss'&&r.sc==='game')L.push(hr(knp('Bonfire aangestoken',()=>speel('vuur'))));B.replaceChildren(...L)}
  const kl=B.querySelector('.hkl');if(kl)kl.textContent=S.brk.end>Date.now()?hms(S.brk.end-Date.now()+999):'--:--'},

 /* ---- bewerken: vaste balk met Klaar, en tabbladen ---- */
 balk(k){$('ebalk')?.remove();const b=el('div'),t=el('b','',ontw&&ontw.soort!=='scene'?'Je ontwerpt: ':k==='teken'?'Je tekent op: ':'Je wijzigt: '),s=el('b'),x=el('button','klaar',ontw?ontw.soort==='scene'?'Bewaren':'Indeling bewaren':'Klaar');b.id='ebalk';const r=SC.nu();s.textContent=ontw&&ontw.soort!=='scene'?(ontw.soort==='game'?S.gname:TL(SCN[ontw.k])):r.n||TL(SCN[r.sc]);s.dataset.eigen='';x.type='button';x.onclick=()=>editUit();b.append(t,s,el('span','ebs'+(ontw?'':' live'),ontw?'Buiten de stream, kijkers zien dit nog niet':'Op de stream, kijkers zien dit meteen'));const a=el('button','','Annuleren');a.type='button';a.onclick=()=>ED.annuleer();b.append(...ED.knoppen(),a,x);document.body.append(b);ED.ui()},
 tabs(){const d=el('div','etabs');d.setAttribute('role','tablist');for(const[k,t]of[['sc','Scène'],['blok','Blokken'],['th','Thema']]){const b=el('button','',t);b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-pressed',SC.tab===k);b.onclick=()=>{select(null);SC.tab=k;editVul(edit)};d.append(b)}return d},
 edTab(E){if((ontw&&ontw.soort!=='scene')||SC.tab==='blok')return false;E.replaceChildren(SC.tabs(),...(SC.tab==='th'?thTab():SC.scTab()));E.scrollTop=0;return true},
 scTab(){const r=SC.nu(),n=el('input'),bs=el('select'),lb=(t,e)=>{const l=el('label','',t);l.append(e);return l};n.type='text';n.maxLength=40;n.value=r.n;n.placeholder=SCN[r.sc];n.oninput=()=>{r.n=n.value.trim().slice(0,40);const t=document.querySelector('#ebalk b+b');if(t)t.textContent=r.n||TL(SCN[r.sc]);save()};
  opties(bs,[...(r.sc==='game'?[]:[['','Laat het beeld zoals het is']]),['geen:','Geen beeld'],...SC.L().map(q=>[q[0],q[1]]),...(SC.mist(r)?[[r.bron.k,(r.bron.n||'Beeld')+' (niet gekoppeld)']]:[]),...(ontw?[]:[['+','Scherm of app kiezen...']])],r.bron?(SC.vind(r.bron)||[r.bron.k])[0]:r.sc==='game'?(SC.L().find(x=>x[2])||['geen:'])[0]:'');
  bs.onchange=()=>{const v=bs.value;bs.blur();if(v==='+')return share('sn:'+r.id);if(!v)delete r.bron;else r.bron={k:v,n:SC.L().find(q=>q[0]===v)?.[1]||r.bron?.n||''};save();if(ontw)return SC.voorb();if(v&&!SC.mist(r)){syncNow(true);regie?tell({snb:v}):SC.zetBron(v)}};
  const g=(t,u,k)=>{const b=el('button','ebk',t);b.type='button';b.append(el('small','',u));b.onclick=()=>{SC.tab=k;editVul(edit)};return b};
  return[lb('Naam',n),lb('Beeld',bs),el('p','note',ontw?'Staat je scherm of app er niet bij? Maak er dan een nieuwe scène van met Scherm of app.':'Een scherm of app moet je na het opnieuw openen van Jasper.tv één keer opnieuw kiezen. Dat vraagt de browser voor je veiligheid.'),g('Blokken','Webcam, chat, teller, tekst en plaatjes verplaatsen','blok'),g('Thema','Kleuren en achtergrond','th')]},

 /* ---- startscherm: eerst openen, dan pas het regiepaneel ---- */
 /* na Launch blijft dit tabblad het regiepaneel, ook na verversen of als het streamvenster dichtgaat */
 open(zet){try{if(zet)sessionStorage.setItem('jaspertv.open','1');return sessionStorage.getItem('jaspertv.open')==='1'}catch{return false}},
 start(){if(KIJK||isBig||window.name==='jtvpaneel'||SC.open())return;const d=el('div'),go=el('button','sgo','Launch Jasper.tv'),rij=el('div','srij'),kn=(t,f)=>{const b=el('button','',t);b.type='button';b.onclick=()=>{b.blur();f()};return b},im=el('img','lg'),nm=el('img','lgn');d.id='start';im.src='logo.svg';im.alt='';nm.src='logo-naam.svg';nm.alt='Jasper.tv';go.type='button';go.onclick=()=>{go.blur();SC.open(true);SC.startWeg();naar('Home');menuDicht();SC.teken(true);SC.bijUi();SU.launch()};const h=el('h1','',S.naam?`Welkom terug, ${S.naam}`:'Welkom bij Jasper.tv'),g=el('div');g.className='gbplek';
  const nl=el('button','',S.taal==='nl'?'English':'Nederlands');nl.type='button';nl.dataset.eigen='';nl.onclick=()=>{const t=$('taal');t.value=S.taal==='nl'?'en':'nl';t.onchange({target:t});nl.textContent=S.taal==='nl'?'English':'Nederlands'};rij.append(kn('Bestand openen',()=>$('impf').click()),kn('Uitleg',()=>open(S.taal==='nl'?'uitleg.html':'uitleg-en.html','_blank','noopener')),nl);
  d.append(im,nm,el('small','','Live streaming'),h,go,el('p','','Je komt eerst in je regiepaneel. Daar zet je alles klaar en start je de stream wanneer jij wilt.'),g,rij);document.body.append(d);document.body.classList.add('start');GB.ui()},
 startWeg(){document.body.classList.remove('start');$('start')?.remove()},
 begin(){SC.start();setInterval(()=>{if(asleep||isBig)return;if(document.body.classList.contains('pan')&&!document.body.classList.contains('start')){SC.teken();SC.bijUi()}},500);setInterval(()=>{if(!document.hidden&&!isBig&&!document.body.classList.contains('start'))SC.mixUi()},100)}};
/* op het startscherm werken de sneltoetsen nog niet */
addEventListener('keydown',e=>{if(!document.body.classList.contains('start')||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||''))return;if([e.key.toLowerCase()].some(k=>k==='tab'||k==='enter'||k===' '||k==='escape')||e.metaKey||e.ctrlKey||e.altKey)return;e.stopImmediatePropagation()},true);
