/* Overgang tussen scènes: lagen die het beeld even helemaal bedekken. Halverwege, als alles dicht is, wisselt de scène.
   S.tr = de vorm, S.ov = wat er in het midden staat (l, t), de kleuren (k, c) en het tempo (d). */
"use strict";
const OVG={VORM:{golf:'Golven',veeg:'Schuine strepen',cirkel:'Cirkel',blokken:'Blokjes',fade:'Vervagen','':'Geen overgang'},
 std:()=>({l:'logo',t:'',k:'jtv',c:['#ff62d2','#8b5cff','#4fe3ff','#090546'],d:1}),
 /* wie nooit iets koos, krijgt de nieuwe standaard; wie Vervagen koos, houdt een rustig beeld */
 over(n,o){if(!o.ov){if(o.tr==='veeg'||o.tr===undefined)n.tr='golf';else if(o.tr==='fade')n.ov.l=''}if(!(n.tr in OVG.VORM))n.tr='golf';if(!Array.isArray(n.ov.c)||n.ov.c.length!==4)n.ov.c=OVG.std().c},
 duur:()=>1300*Math.min(2,Math.max(.6,+S.ov.d||1)),mid:()=>OVG.duur()*.5,
 kleur(){const O=S.ov;if(O.k==='eigen')return O.c;if(O.k==='th'){const q=S.style;let b='';try{b=kleur4(q)[0]}catch{}return[q.c1,'#8b5cff',q.c2,b||'#090546']}return OVG.std().c},
 midden(){const O=S.ov,m=el('div','ovm');if(O.l==='logo'){const a=el('img'),b=el('img');a.src='logo.svg';b.src='logo-naam.svg';a.alt=b.alt='';m.append(a,b);return m}const t=O.l==='naam'?S.naam:O.l==='tekst'?O.t:'';if(!t)return null;const s=el('b','',t);s.dataset.eigen='';s.style.fontSize=Math.min(9,120/Math.max(4,t.length))+'cqw';m.append(s);return m},
 speel(t,h){h.getAnimations({subtree:true}).forEach(a=>a.cancel());h.className=h.id==='trans'?'':'ovl';h.replaceChildren();clearTimeout(h.ovt);if(!t)return;const D=OVG.duur(),K=OVG.kleur(),rust=calm.matches,an=(e,k)=>e.animate(k,{duration:D,fill:'both'}),E='cubic-bezier(.45,0,.2,1)',V=rust?'fade':t;
  /* laag i komt op en gaat in omgekeerde volgorde weer weg, zodat de kleuren aan beide kanten te zien zijn */
  const gaan=(e,i,uit,dicht,weg)=>an(e,[{transform:uit,offset:0},{transform:uit,offset:i*.032,easing:E},{transform:dicht,offset:.31+i*.032},{transform:dicht,offset:.58+(3-i)*.032,easing:E},{transform:weg,offset:.89+(3-i)*.032},{transform:weg,offset:1}]);
  if(V==='golf'){const NS='http://www.w3.org/2000/svg',mk=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e},ver=(id,L,o)=>{const g=mk('linearGradient',{id,...o});L.forEach((c,i)=>g.append(mk('stop',{offset:i/(L.length-1),'stop-color':c})));return g},uid=h.id==='trans'?'ovt':'ovl';
   K.forEach((kl,i)=>{const s=mk('svg',{viewBox:'0 0 100 100',preserveAspectRatio:'none',class:'ovg'}),a=i%2?1:-1,x=6-a*3,y=6+a*3;s.append(ver(uid+i,i<3?[kl,K[(i+1)%3]]:[kl,BGH.mix(kl,K[1],.22),kl],{x1:0,y1:0,x2:i<3?0:1,y2:1}),mk('path',{d:`M6 0C${x} 12 ${x} 22 6 33S${y} 55 6 66 ${x} 88 6 100H94C${100-x} 88 ${100-x} 78 94 66S${100-y} 45 94 33 ${100-x} 12 94 0Z`,fill:`url(#${uid+i})`}));
    /* golflijnen zoals op de achtergrond van Jasper.tv */
    if(i===3){s.append(ver(uid+'l',K.slice(0,3),{x1:15,y1:0,x2:85,y2:0,gradientUnits:'userSpaceOnUse'}));for(let n=0;n<16;n++){const y=60+n*1.9,q=9-n*.75;s.append(mk('path',{d:`M10 ${y}C24 ${y-q*2} 34 ${y+q} 50 ${y}S74 ${y-q*1.6} 90 ${y+q*.4}`,fill:'none',stroke:`url(#${uid}l)`,'stroke-width':1.6,'vector-effect':'non-scaling-stroke',opacity:.18+n*.035}))}}
    h.append(s);const q=a*9;gaan(s,i,`translate(-88%,${-q}%)`,'translate(0,0)',`translate(88%,${q}%)`)})}
  else if(V==='veeg')K.forEach((kl,i)=>{const e=el('i','ovg');e.style.background=kl;h.append(e);gaan(e,i,'translateX(-92%) skewX(-12deg)','translateX(0) skewX(-12deg)','translateX(92%) skewX(-12deg)')});
  else if(V==='cirkel')K.forEach((kl,i)=>{const e=el('i','ovr');e.style.background=kl;h.append(e);gaan(e,i,'translate(-50%,-50%) scale(0)','translate(-50%,-50%) scale(1)','translate(-50%,-50%) scale(0)')});
  else if(V==='blokken'){const g=el('div','ovb');for(let y=0;y<6;y++)for(let x=0;x<10;x++){const e=el('i'),w=(x+y)/14,r=(x*7+y*13+x*y)%6;e.style.background=r<3&&(x+y)%2?K[r]:K[3];g.append(e);an(e,[{transform:'scale(0)',offset:0},{transform:'scale(0)',offset:w*.26,easing:E},{transform:'scale(1.03)',offset:w*.26+.16},{transform:'scale(1.03)',offset:.56+w*.26,easing:E},{transform:'scale(0)',offset:.72+w*.26},{transform:'scale(0)',offset:1}])}h.append(g)}
  else{const e=el('i','ovf');e.style.background=K[3];h.append(e);an(e,[{opacity:0},{opacity:1,offset:.38},{opacity:1,offset:.6},{opacity:0}])}
  const m=OVG.midden();if(m){h.append(m);const z=x=>rust?'none':`scale(${x})`;an(m,[{opacity:0,transform:z(.7),offset:0},{opacity:0,transform:z(.7),offset:.3,easing:'cubic-bezier(.2,1.4,.4,1)'},{opacity:1,transform:z(1),offset:.44},{opacity:1,transform:z(1.03),offset:.58},{opacity:0,transform:z(1.12),offset:.67},{opacity:0,transform:z(1.12),offset:1}])}
  h.ovt=setTimeout(()=>h.replaceChildren(),D+40)},

 /* ---- instellen: met een klein voorbeeld dat niet op de stream komt ---- */
 j:'',ui(){const H=$('ov-in');if(!H||KIJK)return;const j=JSON.stringify([S.tr,S.ov,S.taal,S.naam]);if(j===OVG.j)return;const a=document.activeElement;if(H.contains(a)&&a.tagName==='INPUT'){OVG.j=j;return}OVG.j=j;const O=S.ov;
  const lb=(t,e)=>{const l=el('label','',t);l.append(e);return l},kies=(L,v,f)=>{const s=el('select');opties(s,L,v);s.onchange=()=>{f(s.value);s.blur();na()};return s},na=()=>{save();OVG.j='';OVG.ui();OVG.toon()};
  const v=el('div','ovv'),c=el('canvas'),d=el('canvas'),l=el('div','ovl');v.append(c,d,l);for(const[k,id]of[[c,'game'],[d,'break']]){const r=S.scs.find(x=>x.id===id);bibBeeld(k,SC.thVan(r),r.sc,r.sc==='game'?SC.spelLay():null)}
  const g=el('div','ovk2');for(const k in OVG.VORM){const b=el('button','',OVG.VORM[k]);b.type='button';b.setAttribute('aria-pressed',S.tr===k);b.onclick=()=>{b.blur();S.tr=k;na()};g.append(b)}
  const p=el('button','go','Voorbeeld afspelen');p.type='button';p.onclick=()=>{p.blur();OVG.toon()};const uit=[v,p,el('p','note','Dit voorbeeld zie jij alleen. Op je stream speelt de overgang als je van scène wisselt.'),g];
  if(S.tr){uit.push(lb('In het midden',kies([['logo','Logo van Jasper.tv'],['naam','Je streamnaam'],['tekst','Eigen tekst'],['','Niets']],O.l,x=>{O.l=x})));
   if(O.l==='naam'&&!S.naam)uit.push(el('p','note','Vul eerst je streamnaam in bij Profiel.'));
   if(O.l==='tekst'){const t=el('input');t.type='text';t.maxLength=40;t.value=O.t;t.oninput=()=>{S.ov.t=t.value.trim();save()};t.onblur=()=>{OVG.j='';OVG.ui()};uit.push(lb('Tekst',t))}
   uit.push(lb('Kleuren',kies([['jtv','Roze, paars en cyaan'],['th','Van je thema'],['eigen','Eigen kleuren']],O.k,x=>{O.k=x})));
   if(O.k==='eigen'){const r=el('div','ovc');['Kleur 1','Kleur 2','Kleur 3','Achtergrond'].forEach((n,i)=>{const e=el('input');e.type='color';e.value=O.c[i];e.oninput=()=>{S.ov.c[i]=e.value;save()};e.onchange=()=>{e.blur();na()};r.append(lb(n,e))});uit.push(r)}
   uit.push(lb('Tempo',kies([['0.7','Snel'],['1','Normaal'],['1.5','Rustig']],String(O.d),x=>{O.d=+x})))}
  H.replaceChildren(...uit)},
 toon(){const v=document.querySelector('#ov-in .ovv');if(!v)return;const t=S.tr;v.classList.remove('b');clearTimeout(v.t);OVG.speel(t,v.lastChild);v.t=setTimeout(()=>v.classList.add('b'),t?OVG.mid():250);v.t2&&clearTimeout(v.t2);v.t2=setTimeout(()=>v.classList.remove('b'),OVG.duur()+1100)}};
