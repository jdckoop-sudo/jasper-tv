/* Bingokaart van de streamer: een blok op de stream. De streamer streept zelf af, in het voorbeeld, in het paneel of op de telefoon. */
"use strict";
const BIN={
 std:()=>({t:'',n:3,vrij:true,fx:true,pool:'',k:[]}),
 VB:['Valt van een klif','"Nog één keer dan"','Vergeet te healen','Geeft de controller de schuld','Boss bijna dood, toch verloren','Drie keer dood in één minuut','Mic staat nog uit','Chat geeft een slechte tip','Loopt de verkeerde kant op','Lacht om een eigen grap','Huisdier in beeld','Praat tegen een vijand','"Dit is echt de laatste"','Schrikt hardop','Zoekt iets op','Pakt wat te eten','Zingt mee','Telefoon gaat af','Klaagt over de camera','Vindt een geheime plek','Menu open op het slechtste moment','Valt stil van de spanning','Iemand komt binnen','"Dat was lag"','Juicht te vroeg','Leest een bericht verkeerd voor','Verslaat iets in één keer','Drinken bijna om','Vergeet op te slaan','Doet een stemmetje'],
 i:()=>item('bingo'),aan:()=>!P(BIN.i()).off,
 /* het middelste vakje is vrij bij 3 bij 3 en 5 bij 5 */
 mid:()=>S.bin.vrij&&S.bin.n%2?(S.bin.n*S.bin.n-1)/2:-1,
 regels:()=>[...new Set((S.bin.pool||'').split('\n').map(x=>x.trim().slice(0,60)).filter(Boolean))],
 schud(L){L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}return L},
 /* nieuwe kaart: eigen vakjes eerst, wat ontbreekt wordt aangevuld met voorbeelden */
 nieuw(){const B=S.bin,m=B.n*B.n,vrij=BIN.mid(),nodig=m-(vrij>=0),E=BIN.schud(BIN.regels()).slice(0,nodig),V=BIN.schud(BIN.VB.map(x=>TL(x)).filter(x=>!E.includes(x))),L=BIN.schud([...E,...V.slice(0,nodig-E.length)]);B.k=Array.from({length:m},(_,i)=>i===vrij?{t:'',x:1}:{t:L.shift()||'',x:0});BIN.klaar()},
 zorg(){if(!KIJK&&!asleep&&S.bin.k.length!==S.bin.n*S.bin.n)BIN.nieuw()},
 lijnen(){const n=S.bin.n,L=[],r=[...Array(n).keys()];for(const a of r){L.push(r.map(b=>a*n+b),r.map(b=>b*n+a))}L.push(r.map(a=>a*n+a),r.map(a=>a*n+n-1-a));return L.filter(l=>l.every(i=>S.bin.k[i]?.x))},
 klaar(){BIN.teken();BIN.ui();save()},
 tik(i){const c=S.bin.k[i];if(!c||i===BIN.mid())return;const v=BIN.lijnen().length;c.x=c.x?0:1;const nu=BIN.lijnen().length;BIN.klaar();if(c.x&&nu>v){HIS.tel('bin');const vol=S.bin.k.every(q=>q.x);banner(vol?'VOLLE KAART!':'BINGO!','var(--ember)');if(S.bin.fx)speel('vuurwerk')}},
 wis(){const m=BIN.mid();S.bin.k.forEach((c,i)=>{c.x=i===m?1:0});BIN.klaar()},
 zet(aan){const i=BIN.i();W(i).off=!aan;if(aan)BIN.zorg();S.items.forEach(place);layers();extras();BIN.klaar()},
 cel(c,i,knop){const w=BIN.w.has(i),d=el(knop?'button':'div','bcel'+(c.x?' x':'')+(w?' win':'')),s=el('span','',i===BIN.mid()?'':c.t);d.dataset.bi=i;if(i===BIN.mid()){d.classList.add('vrij');s.textContent='VRIJ'}else s.dataset.eigen='';d.append(s);if(knop){d.type='button';d.setAttribute('aria-pressed',!!c.x);d.title=c.t;d.onclick=()=>{d.blur();BIN.tik(i)}}return d},
 w:new Set(),
 teken(){const n=nodes.bingo;if(!n)return;const B=S.bin,b=n.firstChild;n.classList.toggle('none',!B.k.length);BIN.w=new Set(BIN.lijnen().flat());const h=el('h3','',B.t||'Bingo'),g=el('div','bing');if(B.t)h.dataset.eigen='';g.style.setProperty('--n',B.n);g.append(...B.k.map((c,i)=>BIN.cel(c,i)));b.replaceChildren(h,g);BIN.pas()},
 /* letters zo groot als het vakje toelaat, maar in de hele kaart ongeveer gelijk */
 pas(){const g=nodes.bingo?.querySelector('.bing');if(!g||!g.offsetWidth)return;const n=S.bin.n,w=g.offsetWidth/n-16,h=g.offsetHeight/n-14,top=Math.min(h*.34,w*.2);for(const c of g.children){const s=c.firstChild,t=s.textContent,lang=Math.max(1,...t.split(/\s+/).map(x=>x.length));let f=Math.min(top,w/(lang*.56),Math.sqrt(w*h/(Math.max(1,t.length)*.72)));s.style.fontSize=f+'px';for(let k=0;k<8&&(s.offsetHeight>h||s.scrollWidth>w+2);k++)s.style.fontSize=(f*=.92)+'px'}},
 rooster(){const g=el('div','bgr');g.style.setProperty('--n',S.bin.n);g.append(...S.bin.k.map((c,i)=>BIN.cel(c,i,true)));return g},
 /* paneel: afstrepen boven, inrichten eronder */
 ui(){const H=$('bi-in');if(!H||KIJK)return;const B=S.bin,j=JSON.stringify([B,BIN.aan(),S.taal]);if(j===BIN.j)return;const a=document.activeElement;if(H.contains(a)&&/^(TEXTAREA|INPUT)$/.test(a.tagName)&&a.type!=='checkbox'){const g=H.querySelector('.bgr');if(g)g.replaceWith(BIN.rooster());return}BIN.j=j;
  const kn=(t,f,k='')=>{const b=el('button',k,t);b.type='button';b.onclick=()=>{b.blur();f(b)};return b},zeker=(t,f)=>{let z=0;return kn(t,b=>{const m=BIN.mid();if(!z&&B.k.some((c,i)=>c.x&&i!==m)){z=1;b.textContent='Zeker? Klik nog een keer';setTimeout(()=>{z=0;b.textContent=t},3000);return}f()})},rij=(...x)=>{const d=el('div','row');d.append(...x);return d},lb=(t,e)=>{const l=el('label','',t);l.append(e);return l},ck=(t,k,f)=>{const l=el('label','ck'),i=el('input');i.type='checkbox';i.checked=B[k];i.onchange=()=>{S.bin[k]=i.checked;i.blur();f?.();BIN.klaar()};l.append(i,el('span','',t));return l};
  const uit=[rij(kn(BIN.aan()?'Kaart weghalen':'Kaart op je stream zetten',()=>BIN.zet(!BIN.aan()),'go'))];
  if(B.k.length)uit.push(el('p','note','Klik op een vakje als het is gebeurd. Nog een klik haalt de streep weer weg.'),BIN.rooster(),rij(zeker('Nieuwe kaart husselen',BIN.nieuw),zeker('Strepen wissen',BIN.wis)));
  const t=el('input'),p=el('textarea'),s=el('select');t.type='text';t.maxLength=30;t.value=B.t;t.placeholder='Bingo';t.oninput=()=>{S.bin.t=t.value.trim();BIN.teken();save()};t.onblur=()=>BIN.ui();
  opties(s,[['3','3 bij 3'],['4','4 bij 4'],['5','5 bij 5']],String(B.n));s.onchange=()=>{S.bin.n=+s.value;s.blur();BIN.nieuw()};
  p.rows=7;p.value=B.pool;p.maxLength=4000;p.placeholder=TL('Valt van een klif')+'\n'+TL('Mic staat nog uit');const st=el('p','note'),tel=()=>{const m=S.bin.n**2-(BIN.mid()>=0),a=BIN.regels().length;st.textContent=a>=m?`${a} vakjes. Bij husselen worden er ${m} gekozen.`:`${a} van de ${m} vakjes. De rest wordt aangevuld met voorbeelden.`};p.oninput=()=>{S.bin.pool=p.value;tel();save()};p.onblur=()=>BIN.ui();tel();
  uit.push(lb('Titel',t),lb('Grootte',s),ck('Middelste vakje is vrij','vrij',()=>{if(S.bin.n%2)BIN.nieuw()}),ck('Geluid en vuurwerk bij bingo','fx'),lb('Je eigen vakjes, elk op een eigen regel',p),st,rij(zeker('Kaart maken met deze vakjes',BIN.nieuw)));H.replaceChildren(...uit)},
 begin(){if(nodes.bingo)new ResizeObserver(()=>BIN.pas()).observe(nodes.bingo);BIN.teken();BIN.ui()}};
