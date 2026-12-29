/* Meepraten: de streamer typt onder de chat en het bericht komt in het Discord-kanaal en op de stream.
   Gaat via een webhook van dat kanaal; die staat alleen in deze browser. Een bot mag vanuit een webpagina niet zelf sturen. */
"use strict";
const PRA={K:'jaspertv.praat',kan:new Map(),bezig:false,
 lees(k){try{const v=localStorage.getItem(k)||'';return LR.test(v)?v:''}catch{return''}},
 /* het kanaal waar een webhook bij hoort: null is onbekend, '' is weg */
 async kanaal(h){if(PRA.kan.has(h))return PRA.kan.get(h);try{const r=await fetch('https://discord.com/api/webhooks/'+h,{cache:'no-store'});if(r.status===404||r.status===401){PRA.kan.set(h,'');return''}if(!r.ok)return null;const c=String((await r.json()).channel_id||'');PRA.kan.set(h,c);return c}catch{return null}},
 /* een eigen webhook gaat voor; hoort die van de live-melding bij hetzelfde kanaal, dan werkt het zonder instellen */
 async haak(){const e=PRA.lees(PRA.K);if(e)return e;const l=PRA.lees(LK);return l&&S.chan&&await PRA.kanaal(l)===S.chan?l:''},
 zeg(t,k=''){const s=$('prst');s.textContent=t;s.className=k;s.hidden=!t},
 async ui(){if(!$('praat'))return;const h=await PRA.haak();$('prf').hidden=!h;$('prin').hidden=!!h},
 async nakijk(){PRA.kan.clear();PRA.zeg('');await PRA.ui();const h=PRA.lees(PRA.K);if(!h)return;const c=await PRA.kanaal(h);if(c==='')PRA.zeg('Deze webhook bestaat niet meer.','bad');else if(c&&S.chan&&c!==S.chan)PRA.zeg('Let op: deze webhook hoort bij een ander kanaal dan je chat.','bad')},
 async stuur(){const i=$('prt'),t=i.value.trim();if(!t||PRA.bezig)return;PRA.bezig=true;$('prk').disabled=true;PRA.zeg('');
  try{const h=await PRA.haak();if(!h)return PRA.ui();const n=(S.naam&&!/discord|clyde/i.test(S.naam)?S.naam:wieK()).slice(0,80);
   const r=await fetch('https://discord.com/api/webhooks/'+h+'?wait=true',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:/discord|clyde/i.test(n)?'Streamer':n,avatar_url:'https://jdckoop-sudo.github.io/jasper-tv/icoon-192.png',content:t,allowed_mentions:{parse:[]}})});
   if(!r.ok)return PRA.zeg(r.status===429?'Te veel berichten achter elkaar. Wacht even.':r.status===404||r.status===401?'Deze webhook bestaat niet meer. Stel hem opnieuw in bij Koppelingen.':'Versturen lukt niet, Discord geeft fout '+r.status+'.','bad');
   const j=await r.json(),d={id:String(j.id),channel_id:String(j.channel_id||''),content:t,author:{id:'0',username:n}};if(i.value.trim()===t)i.value='';regie?tell({praat:d}):PRA.op(d)}
  catch{PRA.zeg('Versturen lukt niet: geen verbinding. Je bericht staat er nog.','bad')}finally{PRA.bezig=false;$('prk').disabled=false;i.focus()}},
 /* een kant-en-klaar bericht, zoals de link van een partygame */
 async los(t){const h=await PRA.haak();if(!h)return['Stel eerst Meepraten in de chat in, bij Instellingen en Koppelingen.','bad'];try{const r=await fetch('https://discord.com/api/webhooks/'+h,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'Jasper.tv',content:t,allowed_mentions:{parse:[]}})});return r.ok?['De link staat in de chat.','ok']:['Versturen lukt niet, Discord geeft fout '+r.status+'.','bad']}catch{return['Versturen lukt niet: geen verbinding.','bad']}},
 kaart:()=>KOP.haak('Meepraten in de chat','Typ onder de chat en je bericht staat in Discord. Maak in Discord een webhook in je chatkanaal: Kanaal bewerken, Integraties, Webhooks. Plak de URL hier.',PRA.K,()=>PRA.nakijk()),
 /* in het venster dat de baas is: laten zien, en doorgeven aan paneel, telefoon en kijkers */
 op(d){if(!d||typeof d.content!=='string'||!/^\d+$/.test(d.id))return;show(d);tell({msg:d})},
 begin(){if(KIJK||isBig)return;const w=el('div'),f=el('form'),i=el('input'),k=el('button','','Stuur'),b=el('button','','Meepraten instellen'),s=el('p');w.id='praat';f.id='prf';f.hidden=true;i.id='prt';i.type='text';i.maxLength=400;i.autocomplete='off';i.placeholder='Praat mee in de chat';i.setAttribute('aria-label','Praat mee in de chat');k.id='prk';k.type='submit';b.id='prin';b.type='button';b.hidden=true;b.onclick=()=>{b.blur();naar('Koppelingen')};s.id='prst';s.hidden=true;s.setAttribute('role','status');f.onsubmit=e=>{e.preventDefault();PRA.stuur()};f.append(i,k);w.append(s,f,b);$('rchat').after(w);PRA.ui();
  let v='';setInterval(()=>{if(asleep||document.hidden)return;const n=[S.chan,PRA.lees(PRA.K),PRA.lees(LK)].join();if(n!==v){v=n;PRA.ui()}},1500)}};
