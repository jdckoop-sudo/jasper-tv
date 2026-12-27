/* Tweede scherm: een los blok waar je een ander scherm, een app, een tabblad of een aangesloten apparaat in zet, naast het grote beeld.
   Bijvoorbeeld darts naast Dark Souls. Het blok heeft zijn eigen geluid en volume. */
"use strict";
const TW={s:null,sl:'',nr:0,
 aan:()=>!!TW.s?.getVideoTracks()[0]&&TW.s.getVideoTracks()[0].readyState==='live',
 /* het paneel en de kijklink hebben de stroom zelf niet; die gaan af op het streamvenster */
 toon:()=>KIJK?nodes.tw.classList.contains('on'):regie?!!(hLaatst?.bl2||[]).some(x=>x[2]):TW.aan(),
 lijst:()=>regie?hLaatst?.bl2||[]:bronnen().map(([k,n])=>[k,n,TW.aan()&&TW.sl===k]),
 async kies(k){if(regie)return tell({twb:k||''});const nr=++TW.nr;TW.weg();if(!k){try{sessionStorage.removeItem('jaspertv.tw')}catch{}S.dev.tw='';save();TW.klaar();return}
  let s=null,v=k.slice(3);if(k.startsWith('dev:')){v=k.slice(4);try{s=await md.getUserMedia({video:{deviceId:{exact:v},width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}}})}catch(e){say('vstat','Tweede scherm: '+why(e),'bad');return TW.klaar()}if(nr!==TW.nr)return s.getTracks().forEach(t=>t.stop());S.dev.tw=v;S.lab.tw=[...$('s-game').options].find(o=>o.value===v)?.textContent||''}
  else{s=alleDl().find(x=>x.id===v)?.s;if(!s){say('vstat','Dit scherm wordt niet meer gedeeld. Kies het opnieuw.','bad');return TW.klaar()}S.dev.tw=''}
  try{sessionStorage.setItem('jaspertv.tw',k)}catch{}
  TW.s=s;TW.sl=k;const n=nodes.tw,e=n.querySelector('video'),t=s.getVideoTracks()[0],a=s.getAudioTracks()[0];e.srcObject=s;e.play().catch(()=>{});n.classList.add('on');t.addEventListener('ended',()=>{if(TW.s===s)TW.kies('')});
  /* geluid: niet twee keer als hetzelfde scherm ook groot in beeld staat, en nooit je eigen stream terug */
  if(a&&s!==streams.game&&(t.getSettings().displaySurface!=='monitor'||md.getSupportedConstraints().restrictOwnAudio))graph('tw',new MediaStream([a]));
  const i=item('tw');if(P(i).off&&S.scene==='game')W(i).off=false;save();TW.klaar()},
 weg(){const s=TW.s;TW.s=null;TW.sl='';if(au.tw){au.tw.src.disconnect();au.tw.g.disconnect();delete au.tw;$('m-tw').style.transform='scaleX(0)'}if(s&&s!==streams.game)s.getTracks().forEach(stopT);const n=nodes.tw;n.classList.remove('on');n.querySelector('video').srcObject=null},
 klaar(){S.items.forEach(place);layers();hNu();TW.ui()},
 /* groot en klein omdraaien: de twee blokken ruilen van plek, het kleine blijft bovenop */
 wissel(){const g=item('game'),t=item('tw'),a=W(g),b=W(t),p={...P(g)},q={...P(t)},z=i=>i.z??S.items.findIndex(x=>x.id===i.id)*10,zg=z(p),zt=z(q);for(const k of['x','y','w','h']){a[k]=q[k];b[k]=p[k]}a.z=zt;b.z=zg;S.items.forEach(place);layers();save()},
 zet(w){const g=W(item('game')),t=W(item('tw')),zt=S.items.findIndex(i=>i.id==='tw')*10,L={hoek:[[0,0,1920,1080],[1240,600,640,360]],naast:[[0,216,1152,648],[1160,325,760,428]]}[w];[[g,L[0],0],[t,L[1],zt]].forEach(([i,r,z])=>{[i.x,i.y,i.w,i.h]=r;i.z=z});t.off=false;S.items.forEach(place);layers();save()},
 /* na verversen: een apparaat komt vanzelf terug, een gedeeld scherm alleen als het paneel het nog vasthoudt */
 begin(){if(!isBig||KIJK)return;let k='';try{k=sessionStorage.getItem('jaspertv.tw')||''}catch{}if(S.dev.tw){const o=[...$('s-game').options].find(x=>x.value===S.dev.tw||(x.value&&x.textContent===S.lab.tw));if(o)return TW.kies('dev:'+o.value)}if(k.startsWith('dl:')&&alleDl().some(x=>'dl:'+x.id===k))TW.kies(k)},
 knoppen(){const g=el('div','hg2'),L=TW.lijst(),k=(t,f,nu)=>{const b=el('button','',t);if(nu!==undefined){b.classList.add('tog');b.setAttribute('aria-pressed',!!nu)}b.onclick=()=>{b.blur();f()};return b};g.append(...L.map(([q,n,nu])=>k(n,()=>TW.kies(nu?'':q),nu)),k('Tweede scherm toevoegen',()=>share('tw')));const uit=[g];if(TW.toon()){const h=el('div','hg2');h.append(k('Groot en klein wisselen',TW.wissel),k('Klein in de hoek',()=>TW.zet('hoek')),k('Naast elkaar',()=>TW.zet('naast')),k('Uitzetten',()=>TW.kies('')));uit.push(h)}return uit},
 ui(){const d=$('twui');if(!d||(d.contains(document.activeElement)&&document.activeElement.matches('input')))return;const j=JSON.stringify([TW.lijst(),TW.toon(),S.taal]);if(d.dataset.j===j)return;d.dataset.j=j;d.replaceChildren(...TW.knoppen());$('twau').hidden=!TW.toon()}
};
