/* Mixer op Home: elk geluid dat aan staat heeft een eigen schuif, een balkje en een knop om het stil te zetten.
   Het streamvenster speelt alles af; het paneel stuurt alleen. Extra ingangen (S.mx, x1 tot en met x8) komen bij de vaste geluiden:
   een apparaat (s: dev) komt na verversen vanzelf terug, een app of tabblad (s: app) moet je dan opnieuw kiezen. */
"use strict";
const MX={lv:{},fout:{},loopt:{},bez:{},buf:new Float32Array(1024),j:'',MAX:8,
 xs:()=>S.mx||[],
 heel:L=>{const z=new Set();return(Array.isArray(L)?L:[]).filter(x=>x&&/^x[1-8]$/.test(x.id)&&!z.has(x.id)&&z.add(x.id)&&/^(dev|app)$/.test(x.s)).map(x=>({id:x.id,s:x.s,dev:String(x.dev||''),lab:String(x.lab||''),n:String(x.n||'').slice(0,30)}))},
 /* ---- geluiden die Jasper.tv zelf maakt: elk een eigen kanaal, zodat dempen en meten per soort kan ---- */
 bus(A,k){const B=A._mx??={};if(!B[k]){const g=A.createGain(),an=A.createAnalyser();an.fftSize=1024;g.gain.value=S.mut[k]?0:1;g.connect(uit(A));g.connect(an);B[k]={g,an}}return B[k].g},
 busVol(){for(const k in ac?._mx||{})ac._mx[k].g.gain.value=S.mut[k]?0:1},
 meet(lv){for(const k in ac?._mx||{}){ac._mx[k].an.getFloatTimeDomainData(MX.buf);let p=0;for(const x of MX.buf)p=Math.max(p,Math.abs(x));lv[k]=Math.min(1,p)}MX.lv=lv},
 /* ---- extra ingangen, alleen in het venster dat het geluid afspeelt ---- */
 echt(x){const L=DL.a1||[];return L.some(q=>q.deviceId===x.dev)?x.dev:(L.find(q=>q.label&&q.label===x.lab)||{}).deviceId||x.dev},
 weg(id){const a=au[id];if(!a)return;a.vid?.stop();a.s.getTracks().forEach(t=>{t.onended=null;t.stop()});a.src.disconnect();a.g.disconnect();delete au[id];delete MX.loopt[id]},
 sync(){if(regie||KIJK||asleep)return;const L=MX.xs();for(const k in au)if(/^x\d$/.test(k)&&!L.some(x=>x.id===k))MX.weg(k);for(const x of L)if(x.s==='dev'&&!(au[x.id]?.s.active&&MX.loopt[x.id]===x.dev)&&MX.bez[x.id]!==x.dev)MX.start(x)},
 async start(x){const id=x.id,dev=x.dev;MX.bez[id]=dev;MX.weg(id);try{const s=await md.getUserMedia({audio:{deviceId:{exact:MX.echt(x)},echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:{ideal:2}}});
   /* intussen verwijderd, gewijzigd of verhuisd naar het streamvenster */if(regie||MX.xs().find(q=>q.id===id)?.dev!==dev)return s.getTracks().forEach(t=>t.stop());graph(id,s);MX.loopt[id]=dev;delete MX.fout[id];s.getAudioTracks()[0].onended=()=>{MX.weg(id);MX.fout[id]='Weggevallen';hNu()}}catch{MX.fout[id]='Niet gevonden'}finally{if(MX.bez[id]===dev)delete MX.bez[id];hNu()}},
 /* app, tabblad of scherm: de browser wil een klik in het venster dat het geluid afspeelt */
 vraag(o){if(regie)return tell({mxa:o});if(!isBig)return toast('Open eerst je stream. Daarna kies je hier een app of tabblad.');grootKnop('Klik hier en kies '+(o.sp?'de app of het tabblad van Spotify':'de app of het tabblad met geluid'),()=>MX.vang(o))},
 meld(t){regieEr()?tell({toast:[t,11000]}):say('astat',t,'bad')},
 async vang(o){if(!md?.getDisplayMedia)return MX.meld('Dit kan alleen in Chrome op een computer.');const own=!!md.getSupportedConstraints().restrictOwnAudio;let s;
  try{s=await md.getDisplayMedia({...blijf(),video:{frameRate:{max:5},width:{max:640},height:{max:360}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,suppressLocalAudioPlayback:true,restrictOwnAudio:true},systemAudio:own?'include':'exclude',windowAudio:'window',selfBrowserSurface:'exclude',surfaceSwitching:'exclude'})}catch(e){return MX.meld(e.name==='NotAllowedError'?'Niets gekozen.':why(e))}
  const a=s.getAudioTracks()[0],v=s.getVideoTracks()[0],soort=v?.getSettings().displaySurface;if(!a||(soort==='monitor'&&!own)){s.getTracks().forEach(t=>t.stop());return MX.meld('Er kwam geen geluid mee. Kies een tabblad of je hele scherm, en zet in het keuzevenster geluid delen aan.')}
  let x=MX.xs().find(q=>q.id===o.id);if(!x){const id=MX.vrij();if(!id){s.getTracks().forEach(t=>t.stop());return MX.meld('Je hebt al acht extra geluiden. Haal er eerst een weg.')}x={id,s:'app',dev:'',lab:'',n:o.sp?'Spotify':{browser:'Tabblad',window:'App',monitor:'Hele computer'}[soort]||'App'};S.mx.push(x)}
  MX.weg(x.id);delete MX.fout[x.id];graph(x.id,new MediaStream([a]));au[x.id].vid=v;v.onended=a.onended=()=>{if(au[x.id]?.vid===v){MX.weg(x.id);hNu()}};save();hNu()},
 vrij:()=>[1,2,3,4,5,6,7,8].map(i=>'x'+i).find(k=>!MX.xs().some(x=>x.id===k))||'',
 voegDev(id,lab){const k=MX.vrij();if(!k)return toast('Je hebt al acht extra geluiden. Haal er eerst een weg.');S.vol[k]=1;S.mut[k]=0;S.mono[k]=/mic/i.test(lab);S.mx.push({id:k,s:'dev',dev:id,lab,n:lab.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i,'').replace(/^(Standaard|Default|Communicatie|Communications)\s*-\s*/,'').slice(0,30)||'Ingang'});save();MX.sync()},
 verwijder(id){const i=MX.xs().findIndex(x=>x.id===id);if(i<0)return;S.mx.splice(i,1);S.vol[id]=1;S.mut[id]=0;save();MX.sync()},
 staat:()=>Object.fromEntries(MX.xs().map(x=>[x.id,au[x.id]?'ok':MX.fout[x.id]||''])),
 /* ---- welke geluiden staan aan ---- */
 lijst(){const h=regie?hLaatst:null,mac=regie?h?.mac||[]:MAC.filter(k=>au[k]),st=regie?h?.mx||{}:MX.staat(),L=[],p=(k,n,o={})=>L.push({k,n,...o});
  {const g=regie?CS.v:CS.g;if(g?.sys)p('cs',g.n||'Spelcomputer')}
  if(S.dev.a1)p('a1','Spel');if(S.dev.game===SCR)p('scr','Scherm of app');if(TW.toon())p('tw','Tweede scherm');if(S.dev.mi)p('mi','Microfoon');if(S.dev.a2)p('a2','Extra ingang');
  for(const x of MX.xs())p(x.id,x.n||'Ingang',{eigen:1,mis:st[x.id]==='ok'||(regie&&!h)?'':x.s==='app'?'kies':st[x.id]?'fout':''});
  if(S.radio.aan)p('rad','Top 2000');if(mac.includes('mac'))p('mac','Logic');if(mac.includes('mac2'))p('mac2','Spotify of app');if(S.cb.aan)p('cb','Chatterbox');p('sv','Soundboard',{vast:!!S.snd.eq});
  if($('rspot')?.querySelector('iframe'))p('sps','Spotify-speler',{los:1});return L},
 vak:k=>$({sv:'sv',rad:'v-rad',cb:'cb-v'}[k]||'v-'+k),
 vol:k=>k==='sv'?(S.snd.eq?S.vol.a1:S.snd.v):k==='rad'?S.radio.v:k==='cb'?S.cb.v:k==='cs'?S.cs.v:S.vol[k]??(k==='tw'?.7:1),
 zet(k,v){if(!(v>=0&&v<=1.5))return;if(k==='cs'){S.cs.v=v;return save()}if(/^x\d$/.test(k)){S.vol[k]=v;wire(k);return save()}const e=MX.vak(k);if(!e||e.disabled)return;e.value=v;e.dispatchEvent(new Event('input'))},
 stil:k=>k==='mi'?!!S.micUit:k==='scr'?!S.scrOn:!!S.mut[k],
 demp(k){if(k==='mi')return micToggle();if(k==='scr'){S.scrOn=!S.scrOn;$('scr-on').checked=S.scrOn}else S.mut[k]=S.mut[k]?0:1;wire(k);MX.busVol();RAD.vol();save()},
 /* ---- het vak op Home ---- */
 ui(){const M=SC.mix;if(!M)return;const R=MX.lijst(),j=JSON.stringify([R,S.taal]);
  if(j!==MX.j&&!(M.contains(document.activeElement)&&document.activeElement.type==='range'&&M.querySelector('input:active'))){MX.j=j;const kn=(t,f,c='')=>{const b=el('button',c,t);b.type='button';b.onclick=()=>{b.blur();f(b)};return b};
   M.replaceChildren(el('h3','','Mixer'),...R.map(r=>{const d=el('div','mxr'),n=el('span','mxn',r.n);d.dataset.k=r.k;if(r.eigen)n.dataset.eigen='';n.title=TL(r.n);if(r.los){d.classList.add('los');d.append(el('i'),n,kn('Volume regelen',()=>MX.open()));return d}
     const m=kn('',()=>MX.demp(r.k),'mxd');m.append(ico('snd'));d.append(m,n);if(r.mis){d.classList.add('los');d.append(r.mis==='kies'?kn('Opnieuw kiezen',()=>MX.vraag({id:r.k})):kn('Niet gevonden, bekijken',()=>MX.open()));return d}
     const v=el('div','mxv'),u=el('u'),i=el('input');i.type='range';i.min=0;i.max=1.5;i.step=.01;i.disabled=!!r.vast;if(r.vast)i.title='Volgt het volume van je game';i.setAttribute('aria-label',TL('Volume')+' '+TL(r.n));i.oninput=()=>MX.zet(r.k,+i.value);i.onchange=()=>i.blur();v.append(u,i);d.append(v,el('em'));return d}),
    (()=>{const b=el('div','mxb'),t=kn('Geluid toevoegen',()=>MX.open(),'mxm');icoon(t,'plus');b.append(t,kn('Alle geluidsinstellingen',()=>naar('Geluid'),'mxm'));return b})())}
  for(const d of M.querySelectorAll('.mxr')){const k=d.dataset.k,m=d.querySelector('.mxd'),q=k!=='sps'&&MX.stil(k);if(m&&m.getAttribute('aria-pressed')!==String(q)){m.setAttribute('aria-pressed',q);const q0=R.find(r=>r.k===k)?.n||'',n=TL(q0),t=TL(q?'Geluid weer aan':'Stil zetten');m.title=t;m.setAttribute('aria-label',t+': '+n);d.classList.toggle('stil',q)}
   const i=d.querySelector('input');if(!i)continue;const v=MX.vol(k);if(i!==document.activeElement&&+i.value!==v)i.value=v;const p=Math.round(i.value*100)+'';if(d.lastChild.textContent!==p)d.lastChild.textContent=p;d.querySelector('u').style.transform=`scaleX(${S.muted||q?0:MX.lv[k]||0})`}},
 /* ---- geluid toevoegen en beheren ---- */
 open(){$('scmenu')?.remove();const w=el('div'),d=el('div'),dicht=()=>w.remove(),kn=(t,f,c='')=>{const b=el('button',c,t);b.type='button';b.onclick=()=>f(b);return b};w.id='scmenu';w.className='mxpop';w.onpointerdown=e=>{if(e.target===w)dicht()};w.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dicht()}};d.setAttribute('role','dialog');d.setAttribute('aria-label','Geluid toevoegen');
  const kop=el('div','sckop'),x=kn('✕',dicht,'popx');x.setAttribute('aria-label','Sluiten');kop.append(el('h2','','Geluid toevoegen'),x);
  const keus=(i,t,u,f)=>{const b=kn('',()=>{dicht();f()},'sckeus'),s=el('span');s.append(el('b','',t),el('small','',u));b.append(ico(i),s);return b},K=el('div','sckk');
  const teken=()=>{const al=new Set([S.dev.a1,S.dev.a2,S.dev.mi,...MX.xs().map(q=>q.dev)]),A=(DL.a1||[]).filter(q=>!al.has(q.deviceId)&&q.deviceId!=='communications'),s=el('select'),r=el('div','mxs');s.setAttribute('aria-label','Microfoon of andere ingang');
   if(A.length&&A.some(q=>q.label)){s.append(...A.map(q=>{const o=el('option','',q.label||'Apparaat');o.value=q.deviceId;return o}));r.append(s,kn('Toevoegen',()=>{const o=s.selectedOptions[0];if(o)MX.voegDev(o.value,o.textContent);teken()}))}else r.append(A.length?kn('Toestemming geven',async()=>{await $('perm').onclick();teken()}):el('p','note','Er is geen andere ingang gevonden.'));
   const E=MX.xs().map(q=>{const h=el('div','mxe'),i=el('input'),l=el('label','ck'),c=el('input'),z=kn('Weghalen',()=>{MX.verwijder(q.id);teken()});i.type='text';i.maxLength=30;i.value=q.n;i.setAttribute('aria-label','Naam');i.oninput=()=>{const y=MX.xs().find(a=>a.id===q.id);if(y)y.n=i.value.trim();save()};c.type='checkbox';c.checked=!!S.mono[q.id];c.onchange=()=>{S.mono[q.id]=c.checked;wire(q.id);save()};l.append(c,el('span','','Mono'));l.title='Maak mono, zodat je aan beide kanten klinkt';h.append(i,l,z);return h});
   K.replaceChildren(el('h3','','Microfoon of andere ingang'),r,el('p','note','Kies niet de microfoon waarmee je in Discord praat, anders hoort iedereen je dubbel.'),el('h3','','App of muziek'),
    keus('beeld','App, tabblad of scherm','Neem het geluid mee van een ander programma',()=>MX.vraag({})),keus('muz','Spotify','Kies de Spotify-app of een tabblad met Spotify. De speler in je paneel heeft van Spotify geen eigen volumeknop.',()=>MX.vraag({sp:1})),...(S.radio.aan?[]:[keus('snd','Top 2000 live','Speelt meteen op je stream',()=>RAD.zet({aan:true}))]),...(TW.toon()?[]:[keus('beeld','Tweede scherm','Beeld en geluid van nog een scherm of app',()=>share('tw'))]),
    ...(E.length?[el('h3','','Jouw extra geluiden'),...E]:[]))};
  teken();d.append(kop,K);w.append(d);document.body.append(w);x.focus()}
};
