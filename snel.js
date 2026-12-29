/* Snel doen: het blok naast het soundboard. Dingen die je tijdens het streamen vaak nodig hebt, zonder een venster te openen. */
"use strict";
const SD={el:null,j:'',
 knop:(t,f,k='')=>{const b=el('button',k,t);b.type='button';b.onclick=()=>{b.blur();f();SD.ui();setTimeout(SD.ui,200)};return b},
 rij:(...x)=>{const d=el('div','sdr');d.append(...x);return d},
 veld(ph,t,f,max){const d=el('form','sdr'),i=el('input'),b=el('button','',t);i.type='text';i.maxLength=max;i.placeholder=ph;i.setAttribute('aria-label',ph);d.onsubmit=e=>{e.preventDefault();const v=i.value.trim();if(!v)return i.focus();i.value='';i.blur();f(v);SD.j='';SD.ui()};d.append(i,b);return d},
 deel(t,...x){const d=el('div','sdd');d.append(el('h4','',t),...x);return d},
 poll(q){$('p-q').value=q;$('p-o').value=[TL('Ja'),TL('Nee')].join('\n');$('p-go').onclick()},
 krant(t){const L=(S.x.tk||'').split('\n').map(x=>x.trim()).filter(Boolean);KR.zet([t,...L.filter(x=>x!==t)].slice(0,30));if(P(item('ticker')).off)flip('ticker')()},
 ui(){const E=SD.el;if(!E||KIJK||!document.body.classList.contains('pan')||document.hidden)return;
  const p=S.poll,c=p&&(p.uit||telPoll()),V=S.vz.L.filter(x=>!x.s).slice(0,3),aan=!P(item('ticker')).off,clip=regie?!/aanzetten/.test($('t-clip').getAttribute('aria-label')||$('t-clip').textContent):clipKan(),j=JSON.stringify([S.taal,p&&[p.id,p.q,p.o,c,!!p.klaar],S.af.aan,S.af.op,V.map(x=>x.id),aan,clip,BIN.aan()&&[S.bin.k,S.bin.n],S.mkr]);
  if(j!==SD.j&&!(E.contains(document.activeElement)&&document.activeElement.value)){SD.j=j;const tot=c?c.reduce((a,x)=>a+x,0):0,L=[el('h3','','Snel doen')];
   L.push(SD.deel('Clip',SD.knop(clip?'Laatste 30 seconden bewaren':'Clips aanzetten',()=>$('t-clip').click(),'vol')));
   if(BIN.aan()&&S.bin.k.length)L.push(SD.deel('Bingo',S.bin.n===3?BIN.rooster():SD.knop('Bingokaart openen',()=>popSec('Bingo'),'vol')));
   if(S.mkr.some(m=>m.st.length))L.push(SD.deel("Macro's",SD.rij(...MKR.snel())));
   if(p){const u=el('div','sdp'),t=el('p','',p.q);t.dataset.eigen='';u.append(t,...p.o.map((o,k)=>{const d=el('div'),a=el('span','',o),n=el('b','',c[k]),i=el('i');a.dataset.eigen='';i.style.width=(tot?100*c[k]/tot:0)+'%';d.append(a,n,i);return d}));L.push(SD.deel('Poll',u,SD.rij(p.klaar?SD.knop('Weghalen',()=>$('p-go').onclick()):SD.knop('Stemmen sluiten',()=>$('p-nu').click()))))}
   else L.push(SD.deel('Poll',SD.veld('Ja/nee-vraag','Start',SD.poll,100)));
   L.push(SD.deel('Timer',S.af.aan?SD.rij(el('b','sdt'),SD.knop('Stoppen',afUit)):SD.rij(...[2,5,10,15].map(m=>SD.knop(m+' min',()=>{S.af.op=false;afStart(m)})))));
   L.push(SD.deel('Lichtkrant',SD.veld('Nieuw bericht','Toon',SD.krant,200),SD.rij(SD.knop(aan?'Lichtkrant weghalen':'Lichtkrant tonen',()=>flip('ticker')()))));
   if(V.length)L.push(SD.deel('Verzoeknummers',...V.map(x=>{const d=el('div','sdv'),a=el('span','',x.t),y=SD.knop('✓',()=>{x.s=1;save();vzUi()}),n=SD.knop('✕',()=>vzWeg(x.id,true));a.dataset.eigen='';a.title=x.t;y.setAttribute('aria-label','Goedkeuren');n.setAttribute('aria-label','Afwijzen');d.append(a,y,n);return d})));
   const y=E.scrollTop;E.replaceChildren(...L);E.scrollTop=y}
  const t=E.querySelector('.sdt');if(t)t.textContent=hms(afMs()+(S.af.op?0:999))},
 /* adresbalk boven de stream: alleen als het streamvenster een los Chrome-venster is */
 adres(){let d=$('appk');const weg=(()=>{try{return localStorage.getItem('jaspertv.appk')}catch{}})(),nodig=regie&&!weg&&hLaatst?.pop&&Date.now()-hGezien<9000&&window.name!=='jtvpaneel';if(!nodig){d?.remove();return}if(d)return;
  const mac=/mac/i.test(navigator.platform),t=el('div'),u=el('span','',mac?'Maak van Jasper.tv een app, dan is die balk weg. Open de app daarna via Launchpad en deel dat venster in Discord. Gebruik geen volledig scherm van je Mac: dan valt de stream weg als je ergens anders klikt.':'Maak van Jasper.tv een app, dan is die balk weg. Open de app daarna via het startmenu en deel dat venster in Discord.');d=el('div');d.id='appk';t.append(el('b','','Zie je de adresbalk boven je stream?'),u);
  const a=el('button','go','Installeren als app'),b=el('button','','Niet meer tonen');a.type=b.type='button';a.onclick=()=>{a.blur();const p=!!prompt0;$('inst').onclick();if(!p)u.textContent=TL($('instn').textContent)};b.onclick=()=>{try{localStorage.setItem('jaspertv.appk','1')}catch{}d.remove()};d.append(t,a,b);$('rtop').append(d)},
 /* het blok rechts: chat boven, muziek eronder */
 splits(){const R=$('regie'),c=el('div'),m=el('div');c.id='chatk';m.id='muziek';const z=['vzwrap','rad-k','rspot'].map($).filter(Boolean);m.append(el('h2','','Muziek'),...z);c.append(...R.childNodes);R.append(c,m)},
 /* schuiven kleuren tot de knop; een geluid dat je start blijft even in neon staan */
 glans(){const L=()=>[...document.querySelectorAll('input[type=range]')],zet=e=>{const a=+e.min||0,b=+e.max||100,p=b>a?Math.round((e.value-a)/(b-a)*1000)/10+'%':'0%';if(e.dp!==p){e.dp=p;(e.closest('.mxv')||e).style.setProperty('--p',p)}};addEventListener('input',e=>{if(e.target.type==='range')zet(e.target)},true);setInterval(()=>{if(!document.hidden&&!isBig)L().forEach(e=>{if(e.offsetParent)zet(e)})},400);
  addEventListener('click',e=>{const b=e.target.closest?.('#rsnd .hg3 button,#snds button');if(!b)return;b.classList.add('klinkt');clearTimeout(b.kt);b.kt=setTimeout(()=>b.classList.remove('klinkt'),1400)},true)},
 begin(){SD.glans();if(KIJK)return;SD.splits();if(isBig)return;setTimeout(achRuim,20000);const E=SD.el=el('div');E.id='snel';$('rsnd').append(E);SD.ui();setInterval(()=>{if(!asleep){SD.ui();SD.adres()}},500)}};
