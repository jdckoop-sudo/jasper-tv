/* Clips van Jasper.tv: bewaart steeds de laatste halve minuut in het geheugen en maakt daar op verzoek een mp4 van.
   De opname van Chrome is een gefragmenteerde mp4. Elk fragment (moof + mdat) begint met een volledig beeld, dus knippen
   kan tussen fragmenten; daarna hoeven alleen de tijdstempels weer bij nul te beginnen. */
"use strict";
const MP4={
 naam:(u,p)=>String.fromCharCode(u[p+4],u[p+5],u[p+6],u[p+7]),
 /* alle blokken in een stuk, als [naam, begin, kop, lengte] */
 lijst(u,a=0,e=u.length){const v=new DataView(u.buffer,u.byteOffset,u.byteLength),L=[];while(a+8<=e){let n=v.getUint32(a),k=8;if(n===1){if(a+16>e)break;n=Number(v.getBigUint64(a+8));k=16}if(n<k||a+n>e)break;L.push([MP4.naam(u,a),a,k,n]);a+=n}return L},
 diep(u,pad,a=0,e=u.length){let R=[[a,e]];for(const n of pad){const q=[];for(const[x,y]of R)for(const[m,p,k,l]of MP4.lijst(u,x,y))if(m===n)q.push([p+k,p+l]);R=q}return R},
 sporen(kop){const v=new DataView(kop.buffer,kop.byteOffset,kop.byteLength),T={};for(const[a,e]of MP4.diep(kop,['moov','trak'])){const h=MP4.diep(kop,['tkhd'],a,e)[0][0],m=MP4.diep(kop,['mdia','mdhd'],a,e)[0][0],t=MP4.diep(kop,['mdia','hdlr'],a,e)[0][0];T[v.getUint32(h+(kop[h]?20:12))]={maat:v.getUint32(m+(kop[m]?20:12)),beeld:MP4.naam(kop,t+4)==='vide'}}return T},
 /* per spoor de begintijd van een fragment: [spoor, plek, versie, tijd] */
 tijden(moof){const v=new DataView(moof.buffer,moof.byteOffset,moof.byteLength);return MP4.diep(moof,['moof','traf']).map(([a,e])=>{const h=MP4.diep(moof,['tfhd'],a,e)[0][0],t=MP4.diep(moof,['tfdt'],a,e)[0][0];return[v.getUint32(h+4),t+4,moof[t],moof[t]?Number(v.getBigUint64(t+4)):v.getUint32(t+4)]})},
 /* totale duur in de kop zetten, anders tonen sommige spelers geen tijdbalk */
 duur(kop,sec){const v=new DataView(kop.buffer,kop.byteOffset,kop.byteLength),mo=MP4.lijst(kop).find(x=>x[0]==='moov');if(!mo)return kop;const mx=MP4.lijst(kop,mo[1]+mo[2],mo[1]+mo[3]).find(x=>x[0]==='mvex'),mh=MP4.diep(kop,['moov','mvhd'])[0];if(!mx||!mh||MP4.lijst(kop,mx[1]+mx[2],mx[1]+mx[3]).some(x=>x[0]==='mehd'))return kop;
  const maat=v.getUint32(mh[0]+(kop[mh[0]]?20:12)),p=mx[1]+mx[2],o=new Uint8Array(kop.length+16);o.set(kop.subarray(0,p));o.set(kop.subarray(p),p+16);const w=new DataView(o.buffer);w.setUint32(p,16);o.set([109,101,104,100],p+4);w.setUint32(p+8,0);w.setUint32(p+12,Math.round(sec*maat));w.setUint32(mo[1],mo[3]+16);w.setUint32(mx[1],mx[3]+16);return o},
 maak(kop,F,eind){const T=MP4.sporen(kop),t0=F[0].t,uit=[MP4.duur(kop,eind-t0)];F.forEach((f,i)=>{const m=f.moof.slice(),v=new DataView(m.buffer);v.setUint32(MP4.diep(m,['moof','mfhd'])[0][0]+4,i+1);for(const[s,p,ver,t]of MP4.tijden(m)){const n=Math.max(0,Math.round(t-t0*T[s].maat));ver?v.setBigUint64(p,BigInt(n)):v.setUint32(p,n)}uit.push(m,f.mdat)});return uit}
};

let CLP=null,clipElders=0,clipBezig=false;const CLIPSEC=30,CLIPMAX=50,CLIPK='jaspertv.clips';
const clipLijst=()=>{try{return JSON.parse(localStorage.getItem(CLIPK)||'[]')}catch{return[]}},clipBewaar=L=>localStorage.setItem(CLIPK,JSON.stringify(L));
const clipKan=()=>!!CLP||Date.now()-clipElders<9000,clipZeg=(t,k='')=>{say('clstat',t,k);if($('hi-cl')?.offsetParent)toast(t)};

/* aanzetten: chrome vraagt één keer om het tabblad van de stream */
async function clipAan(){
 if(CLP)return clipUit();
 if(!regie)return clipZeg('Klik eerst op Stream starten. Daarna zet je hier de clips aan.','bad');
 const mt=['video/mp4;codecs=avc3.640028,mp4a.40.2','video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E01F,opus','video/mp4;codecs=vp9,opus'].find(t=>self.MediaRecorder?.isTypeSupported(t));
 if(!mt||!md?.getDisplayMedia)return clipZeg('Clips werken alleen in een recente versie van Chrome op een computer.','bad');
 let s,A;toast('Kies zo het tabblad "Jasper.tv live" en zet het geluid aan.',9000);
 try{s=await md.getDisplayMedia({...blijf(),video:{displaySurface:'browser',frameRate:{ideal:30,max:30},width:{max:1280},height:{max:720}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},selfBrowserSurface:'exclude',surfaceSwitching:'exclude',monitorTypeSurfaces:'exclude',systemAudio:'exclude'})}catch(e){return clipZeg(e.name==='NotAllowedError'?'Clips staan uit.':why(e),'bad')}
 const vt=s.getVideoTracks()[0],stop=()=>{s.getTracks().forEach(t=>t.stop());A?.close()};
 if((vt.getSettings().displaySurface||'browser')!=='browser'||!await goedeTab(vt)){stop();return clipZeg('Kies bij Chrome-tabblad het tabblad "Jasper.tv live", niet een venster of scherm.','bad')}
 const T=[vt];let zonder=s.getAudioTracks().length?'':' Let op: zonder geluid van de stream. Zet dat in het keuzevenster aan.';
 /* alles wat in de clip hoort komt samen in o. Dit gaat nooit naar A.destination: dan zou het op de stream te horen zijn */
 A=new AudioContext();const o=A.createMediaStreamDestination();if(s.getAudioTracks().length)A.createMediaStreamSource(new MediaStream(s.getAudioTracks())).connect(o);A.resume();T.push(o.stream.getAudioTracks()[0]);
 let m;try{m=new MediaRecorder(new MediaStream(T),{mimeType:mt,videoBitsPerSecond:2.1e6,audioBitsPerSecond:128e3,videoKeyFrameIntervalDuration:2000})}catch(e){stop();return clipZeg('Clips lukken niet: '+e.message,'bad')}
 const C=CLP={m,stop,A,o,geluid:s.getAudioTracks().length>0,kop:null,sp:null,F:[],rest:new Uint8Array(0),wacht:null,zonder};let rij=Promise.resolve();
 m.ondataavailable=e=>{if(CLP!==C)return;tell({clipst:1});if(e.data.size)rij=rij.then(async()=>clipIn(C,new Uint8Array(await e.data.arrayBuffer()))).catch(x=>{if(CLP===C){clipUit();clipZeg('Clips zijn gestopt: '+x.message,'bad')}})};
 m.onerror=()=>CLP===C&&clipUit();vt.addEventListener('ended',()=>CLP===C&&clipUit());m.start(1000);
 if(!await clipMic(C))zonder=C.zonder+=' Je microfoon is niet gevonden.';if(CLP!==C)return;
 clipUi();doorUi();clipZeg('Clips staan aan.'+zonder,zonder?'bad':'ok');toast(zonder?'Clips staan aan.'+zonder:'Clips staan aan. Je kunt nu ook iets over het streamvenster heen zetten.')}
function clipUit(){const C=CLP;if(!C)return;CLP=null;C.wacht?.();try{if(C.m.state!=='inactive')C.m.stop()}catch{}clipMicWeg(C);CV.stop();C.stop();tell({clipst:0});clipUi();doorUi();clipZeg('Clips staan uit.')}

/* je eigen microfoon (gekozen bij Opnemen), ook als je die pas kiest terwijl de clips al lopen */
/* zit je stem al hoorbaar in het geluid van de stream? Dan niet nog eens. Een ingang die daar stil staat telt niet mee: dan komt je microfoon juist wel los mee */
const micHoor=k=>!S.mut[k]&&(S.vol[k]??1)>0,micDub=()=>!S.muted&&(!!S.dev.mi&&!S.micUit&&micHoor('mi')||!!S.dev.mic&&(['a1','a2'].some(k=>S.dev[k]===S.dev.mic&&micHoor(k))||MX.xs().some(x=>x.s==='dev'&&x.dev===S.dev.mic&&micHoor(x.id))));
function clipMicWeg(C){C.mic?.s.getTracks().forEach(t=>{t.onended=null});C.mic?.s.getTracks().forEach(t=>t.stop());C.mic?.n.disconnect();C.mic=null}
async function clipMic(C=CLP){if(!C)return true;const k=C.micN=(C.micN||0)+1;clipMicWeg(C);C.dub=C.geluid&&micDub();if(!S.dev.mic||C.dub)return true;
 try{const s=await md.getUserMedia({audio:{deviceId:{exact:echt('mic')},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(CLP!==C||C.micN!==k){s.getTracks().forEach(t=>t.stop());return true}const n=C.A.createMediaStreamSource(s);const an=C.A.createAnalyser();an.fftSize=1024;n.connect(C.o);n.connect(an);C.mic={s,n,an};s.getAudioTracks()[0].onended=()=>{if(C.mic?.s===s){clipMicWeg(C);CV.ui()}};CV.ui();return true}catch{return false}}

/* stemmen van vrienden uit Discord: alleen in de clip. Het regiepaneel vangt het geluid van de Discord-app of het Discord-tabblad
   en geeft het aan de cliprecorder. Het streamvenster krijgt er niets van en het wordt nergens afgespeeld. De browser wil hiervoor
   na elke verversing opnieuw een klik. suppressLocalAudioPlayback mag hier niet aan: dan hoort de streamer zijn vrienden niet meer. */
const CV={s:null,weg:false,bezig:false,buf:new Float32Array(1024),
 zeg(t,k=''){say('cvstat',t,k);toast(t,8000)},
 stop(){const q=CV.s;if(!q)return;CV.s=null;q.s.getTracks().forEach(t=>{t.onended=null;t.stop()});q.n.disconnect();q.g.disconnect();CV.ui()},
 vol(){if(CV.s)CV.s.g.gain.value=S.clip.vv},
 async aan(){const C=CLP;if(!C||CV.bezig)return;if(CV.s){CV.stop();CV.weg=true;say('cvstat','De stemmen van je vrienden komen niet meer mee.');return CV.ui()}
  const own=!!md.getSupportedConstraints().restrictOwnAudio;let s;CV.bezig=true;toast('Kies zo bij Venster de Discord-app en zet het geluid aan.',9000);
  try{s=await md.getDisplayMedia({...blijf(),video:{displaySurface:'window',frameRate:{max:1},width:{max:320},height:{max:180}},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,restrictOwnAudio:true},systemAudio:own?'include':'exclude',windowAudio:'window',selfBrowserSurface:'exclude',surfaceSwitching:'exclude'})}catch(e){return CV.zeg(e.name==='NotAllowedError'?'Niets gekozen. Krijg je op een Mac geen keuze? Sta Chrome toe bij Systeeminstellingen > Privacy en beveiliging > Schermopname.':why(e),'bad')}finally{CV.bezig=false}
  const af=t=>{s.getTracks().forEach(x=>x.stop());CV.zeg(t,'bad')},a=s.getAudioTracks()[0],v=s.getVideoTracks()[0],soort=v.getSettings().displaySurface;
  if(!a||(soort==='monitor'&&!own))return af('Er kwam geen geluid mee. Zet in het keuzevenster geluid delen aan. Staat dat er niet, kies dan je hele scherm of open Discord in een tabblad van Chrome.');
  if(soort==='browser'&&v.getCaptureHandle&&await goedeTab(v))return af('Dit is je eigen stream, en die zit al in de clip. Kies Discord.');
  if(CLP!==C)return s.getTracks().forEach(x=>x.stop());
  const n=C.A.createMediaStreamSource(new MediaStream([a])),g=C.A.createGain(),an=C.A.createAnalyser();an.fftSize=1024;n.connect(g);g.connect(C.o);g.connect(an);const q=CV.s={s,n,g,an};CV.vol();
  v.onended=a.onended=()=>{if(CV.s!==q)return;CV.stop();CV.weg=false;CV.zeg('De stemmen van je vrienden zijn weggevallen. Voeg ze opnieuw toe voor je volgende clip.','bad')};
  CV.zeg('De stemmen van je vrienden komen mee in je clips, niet op je stream.'+(soort==='monitor'?' Geluid van andere programma\'s komt nu ook mee.':''),'ok');CV.ui();await CV.eigen();CV.ui()},
 meter(){for(const[i,q]of[['m-cv',CV.s],['m-cm',CLP?.mic]]){const m=$(i);if(!m)continue;let p=0;if(q){q.an.getFloatTimeDomainData(CV.buf);for(const x of CV.buf)p=Math.max(p,Math.abs(x))}m.style.transform=`scaleX(${Math.min(1,p)})`}},
 /* eigen stem: nog nooit iets gekozen? Dan de standaardmicrofoon van de computer. Wie Geen kiest, houdt Geen (S.clip.mk) */
 async eigen(){if(S.dev.mic||S.clip.mk||micDub())return;try{const s=await md.getUserMedia({audio:true}),t=s.getAudioTracks()[0],id=t.getSettings().deviceId,n=t.label;s.getTracks().forEach(x=>x.stop());await devices();if(!CLP||!id||S.dev.mic||S.clip.mk)return;S.dev.mic=id;S.lab.mic=n;$('s-mic').value=id;save();await clipMic()}catch{}},
 micUi(){const e=$('cl-mic'),b=$('s-mic');if(!e)return;if(document.activeElement!==e){if(e.innerHTML!==b.innerHTML)e.innerHTML=b.innerHTML;e.value=b.value}$('cm-vak').hidden=!CLP;if(CLP)say('cmstat',CLP.dub?'Je eigen stem komt mee via het geluid van je stream.':CLP.mic?'Je eigen stem komt mee in je clips, niet op je stream.':'Je eigen stem komt nog niet mee. Kies hier de microfoon die je ook in Discord gebruikt.',CLP.dub||CLP.mic?'ok':'bad')},
 /* vraag boven in het regiepaneel, zodra de clips aanstaan */
 ui(){const b=$('cv-aan');if(!b)return;CV.micUi();b.hidden=!CLP;b.textContent=CV.s?'Stemmen van vrienden uitzetten':'Stemmen van vrienden toevoegen';$('cv-vak').hidden=!CV.s;if(document.activeElement!==$('cv-v'))$('cv-v').value=S.clip.vv;
  const nodig=regie&&!!CLP&&!CV.s&&!CV.weg;let d=$('cvvraag');if(!d){if(!nodig||!$('rtop'))return;d=el('div');d.id='cvvraag';const t=el('div'),j=el('button','go','Stemmen toevoegen'),n=el('button','','Nu niet');t.append(el('b','','Ook jullie stemmen in je clips?'),el('span','','Kies in het venster van Chrome bij Venster de Discord-app en zet het geluid aan. Je vrienden en je eigen microfoon komen dan alleen in je clips, niet op je stream. Laat het Discord-venster open staan en laat je vrienden weten dat ze in je clips te horen zijn.'));j.onclick=()=>{j.blur();CV.aan()};n.onclick=()=>{CV.weg=true;CV.ui()};d.append(t,j,n);$('rtop').append(d)}
  d.hidden=!nodig}
};

/* binnenkomende stukken opknippen in fragmenten en alleen de laatste bewaren */
function clipIn(C,u){const r=new Uint8Array(C.rest.length+u.length);r.set(C.rest);r.set(u,C.rest.length);const L=MP4.lijst(r);let af=0;
 if(!C.kop){const i=L.findIndex(x=>x[0]==='moov');if(i<0){C.rest=r;return}af=L[i][1]+L[i][3];C.kop=r.slice(0,af);C.sp=MP4.sporen(C.kop)}
 for(let i=0;i<L.length;i++){const[n,p,,l]=L[i];if(p<af)continue;if(n==='moof'){const q=L[i+1];if(!q)break;if(q[0]!=='mdat')throw Error('onbekend bestand');const moof=r.slice(p,p+l),b=MP4.tijden(moof).find(x=>C.sp[x[0]]?.beeld);if(b){const f={moof,mdat:r.slice(q[1],q[1]+q[3]),t:b[3]/C.sp[b[0]].maat};C.F.push(f);if(C.F.length>1)C.duur=f.t-C.F.at(-2).t}af=q[1]+q[3];i++}else af=p+l}
 C.rest=r.slice(af);const nieuw=C.F.at(-1);while(C.F.length>2&&nieuw.t-C.F[0].t>CLIPSEC+4)C.F.shift();
 if(C.wacht&&C.F.length&&nieuw!==C.vanaf){C.wacht();C.wacht=null}}

/* knop, toets, telefoon of verslagen boss */
async function clipMaak(naam){
 if(!CLP){if(Date.now()-clipElders<9000)return tell({clip:naam||1});if(regie||isBig===false)naarClips();return}
 if(clipBezig)return;clipBezig=true;clipUi();const C=CLP;
 try{C.vanaf=C.F.at(-1);await new Promise(z=>{C.wacht=z;setTimeout(z,6000)});C.wacht=null;const E=C.F.at(-1);if(!C.kop||!E)throw Error('er is nog geen beeld. Probeer het over een paar tellen opnieuw');
  const eind=E.t+(C.duur||2),F=C.F.filter(f=>f.t>=eind-CLIPSEC-1.5),b=new Blob(MP4.maak(C.kop,F,eind),{type:'video/mp4'}),D=new Date(),k='clip-'+D.getTime(),x={k,t:D.getTime(),n:(typeof naam==='string'&&naam)||(S.mode==='boss'&&S.bosses[S.cur]?.d?S.bosses[S.cur].n:S.gname)||'Clip',s:Math.round(eind-F[0].t),b:b.size};
  await idb('readwrite',s=>s.put(b,k));if(!await idb('readonly',s=>s.get(k)))throw Error('er is geen ruimte meer in de browser');
  const L=[x,...clipLijst()];for(const o of L.splice(CLIPMAX))await idb('readwrite',s=>s.delete(o.k));clipBewaar(L);HIS.tel('k');clipZeg(`Clip van ${x.s} seconden bewaard.${C.zonder}`,'ok');toast(`Clip van ${x.s} seconden bewaard. Je vindt hem bij Historie.`);clipTeken()
 }catch(e){clipZeg('Clip maken lukt niet: '+e.message+'.','bad');toast('Clip maken lukt niet: '+e.message+'.')}
 clipBezig=false;clipUi()}
const naarClips=()=>{if($('rtop')){if(popN!=='Clips')popSec('Clips')}else naar('Clips')};

const clipNaam=x=>`jasper-tv clip ${x.n.replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'stream'} ${new Date(x.t).toLocaleString('sv-SE').slice(0,16).replace(':','.')}.mp4`;
async function clipNaarDc(x,b,knop){const h=lvHook();if(!h)return clipZeg('Er is nog geen Discord-kanaal ingesteld. Dat doe je bij Kijkers > Live-melding.','bad');knop.disabled=true;clipZeg('Clip wordt naar Discord gestuurd…');
 const f=new FormData();f.append('payload_json',JSON.stringify({username:'Jasper.tv',content:'Clip: '+x.n.slice(0,120),allowed_mentions:{parse:[]}}));f.append('files[0]',b,clipNaam(x));
 try{const r=await fetch('https://discord.com/api/webhooks/'+h+'?wait=true',{method:'POST',body:f});if(!r.ok)throw Error(r.status===413?'de clip is te groot voor deze server':r.status===404?'de webhook bestaat niet meer':'Discord geeft fout '+r.status);const L=clipLijst(),y=L.find(q=>q.k===x.k);if(y){y.dc=1;clipBewaar(L)}clipZeg('De clip staat in Discord.','ok');clipTeken()}catch(e){clipZeg('Versturen lukt niet: '+(e.name==='TypeError'?'geen verbinding':e.message)+'.','bad');knop.disabled=false}}

/* foto: de clip staat er meteen als filmpje bij (overzicht in Historie); anders pas na Bekijken */
function clipKaart(x,foto){const d=el('div','clip');d.dataset.k=x.k;const kop=el('b','',x.n),sub=el('small','',`${new Date(x.t).toLocaleString(TAAL.lok(),foto?{hour:'2-digit',minute:'2-digit'}:{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})} · ${x.s} sec · ${mb(x.b)}${x.dc?' · staat in Discord':''}`),r=el('div','hrij'),pak=()=>idb('readonly',s=>s.get(x.k)),
  kn=(t,f,c='')=>{const b=el('button',c,t);b.type='button';b.onclick=()=>f(b);return b};
  kop.dataset.eigen='';if(foto){const w=el('video');w.controls=true;w.playsInline=true;w.preload='metadata';w.setAttribute('aria-label',x.n);d.append(w);clipOog.observe(w);w._pak=async()=>{const f=await pak();if(f)w.src=URL.createObjectURL(f)+'#t=0.1';else w.replaceWith(el('p','note','Deze clip staat niet meer in de browser.'))}}
  if(!foto)r.append(kn('Bekijken',async b=>{const o=d.querySelector('video');if(o){URL.revokeObjectURL(o.src);o.remove();b.textContent='Bekijken';return}const f=await pak();if(!f)return clipZeg('Deze clip staat niet meer in de browser.','bad');const w=el('video');w.controls=true;w.playsInline=true;w.src=URL.createObjectURL(f);d.append(w);w.play().catch(()=>{});b.textContent='Sluiten'}));
  r.append(kn('Downloaden',async()=>{const f=await pak();if(!f)return clipZeg('Deze clip staat niet meer in de browser.','bad');const a=el('a');a.href=URL.createObjectURL(f);a.download=clipNaam(x);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}),
   kn(x.dc?'Nog eens in Discord':'In Discord zetten',async b=>{const f=await pak();if(f)clipNaarDc(x,f,b)}),
   kn('Verwijderen',async b=>{if(!b.dataset.ok){b.dataset.ok=1;b.textContent='Zeker?';setTimeout(()=>{delete b.dataset.ok;b.textContent='Verwijderen'},4000);return}await idb('readwrite',s=>s.delete(x.k));clipBewaar(clipLijst().filter(q=>q.k!==x.k));clipTeken()}));
  d.append(kop,sub,r);if(foto)d.prepend(d.querySelector('video'));return d}
const clipOog=new IntersectionObserver(L=>L.forEach(e=>{if(e.isIntersecting){clipOog.unobserve(e.target);e.target._pak()}}),{rootMargin:'300px'}),clipVrij=v=>v.querySelectorAll('video').forEach(x=>{clipOog.unobserve(x);if(x.src)URL.revokeObjectURL(x.src.split('#')[0])});
function clipTeken(){const v=$('cl-l');if(!v)return;const L=clipLijst();clipVrij(v);v.replaceChildren(...L.map(x=>clipKaart(x)));$('cl-leeg').hidden=!!L.length;HIS.clips()}
function clipUi(){const t=$('t-clip'),aan=clipKan();if(t){t.textContent=clipBezig?'Clip wordt gemaakt':aan?`Clip maken (${keyText('clip')})`:'Clips aanzetten';t.classList.toggle('aan',aan)}const g=$('cl-go');if(!g)return;g.textContent=clipBezig?'Clip wordt gemaakt…':`Laatste ${CLIPSEC} seconden bewaren (${keyText('clip')})`;g.disabled=clipBezig;g.hidden=!aan;$('cl-aan').textContent=CLP?'Clips uitzetten':'Clips aanzetten';$('cl-aan').className=aan?'':'go';$('cl-aan').hidden=aan&&!CLP;$('cl-auto').checked=S.clip.auto;CV.ui()}
function clipStart(){$('cl-aan').onclick=clipAan;$('cl-go').onclick=()=>clipMaak();$('cl-auto').onchange=e=>{S.clip.auto=e.target.checked;save()};$('cv-aan').onclick=()=>{$('cv-aan').blur();CV.aan()};$('cl-mic').onchange=e=>{const b=$('s-mic');b.value=e.target.value;b.dispatchEvent(new Event('change'));e.target.blur()};$('cv-v').oninput=e=>{S.clip.vv=+e.target.value;CV.vol();save()};setInterval(CV.meter,100);clipTeken();clipUi();let was;setInterval(()=>{schild();dempLet();if(CLP&&CLP.dub!==(CLP.geluid&&micDub()))clipMic().then(CV.ui);const n=clipKan();if(n!==was){was=n;clipUi();if(!regie)pushState()}},1500);addEventListener('storage',e=>{if(e.key===CLIPK)clipTeken()});addEventListener('pagehide',()=>CLP&&tell({clipst:0}))}

/* na het starten: in één klik zorgen dat de stream blijft lopen als er een venster overheen ligt.
   Een browser kan geen virtueel scherm maken, maar chrome blijft een tabblad tekenen zolang het wordt opgenomen. */
let schildWeg=false;function schild(){let d=$('schild');const nodig=regie&&!schildWeg&&!CLP&&!DOOR&&!clipKan()&&window.name!=='jtvpaneel'&&Date.now()-hGezien<9000;
 if(!d){if(!nodig)return;d=el('div');d.id='schild';const t=el('div'),a=el('button','go','Stream laten doorlopen'),b=el('button','','Nu niet');t.append(el('b','','Nog één stap: voorkom stilstaand beeld'),el('span','','Je stream blijft dan lopen als je naar een ander programma gaat. Kies in het venster van Chrome het tabblad "Jasper.tv live" en laat het geluid aanstaan. Clips staan daarna ook meteen klaar.'));a.onclick=()=>{a.blur();clipAan().then(()=>{if(!CLP)toast($('clstat').textContent,9000);schild()})};b.onclick=()=>{schildWeg=true;schild()};d.append(t,a,b);$('rtop').append(d)}
 d.hidden=!nodig}

/* waarschuwen als alles gedempt is of dezelfde ingang twee keer is gekozen; de meters bewegen dan gewoon door */
function dempLet(){if(!$('rtop'))return;let d=$('demplet');const dub=S.dev.a1&&S.dev.a1===S.dev.a2,t=S.muted?'Al het geluid staat uit. Kijkers horen niets van je game, muziek of soundboard.':dub?'Dezelfde ingang is twee keer gekozen: bij PlayStation en bij Extra ingang. Dan klinkt je game dubbel.':'';
 if(!d){if(!t)return;d=el('div');d.id='demplet';d.setAttribute('role','status');const b=el('button','go');b.onclick=()=>{b.blur();if(S.muted)muteToggle();else{const e=$('s-a2');e.value='';e.dispatchEvent(new Event('change'))}dempLet()};d.append(el('b'),b);$('rtop').append(d)}
 d.hidden=!t;if(t&&d.dataset.t!==t){d.dataset.t=t;d.firstChild.textContent=t;d.lastChild.textContent=S.muted?'Geluid aanzetten':'Extra ingang leegmaken'}}
