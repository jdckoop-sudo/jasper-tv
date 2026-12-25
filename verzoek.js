/* Verzoeknummers: kijkers typen !nummer met een titel of link, de streamer keurt goed en speelt af.
   Werkt zonder Spotify-account of API. De titel bij een link komt uit het voorbeeld dat Discord zelf bij de link maakt. */
"use strict";
const VZRE=/^\s*!(?:nummer|verzoek|sr|song)\s+([\s\S]{2,300})/i;
/* alleen spotify en youtube; andere links worden nooit geopend */
function vzLees(t){t=t.trim().replace(/^<(https?:[^>]+)>$/,'$1');const s=spUrl(t);if(/^(track|album|episode)\//.test(s))return{k:s,t:'Spotify-link'};const y=/(?:youtube\.com\/watch\?(?:[^\s#]*&)?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/.exec(t);if(y)return{k:'yt/'+y[1],t:'YouTube-link'};if(/https?:|www\.|\w\.\w+\//i.test(t))return null;t=t.replace(/<a?:\w+:\d+>/g,'').replace(/\s+/g,' ').trim().slice(0,100);return t.length>1?{k:'',t}:null}
const vzTitel=d=>{const e=d.embeds?.[0];if(!e?.title)return'';const a=/youtu/.test(e.url||'')?e.author?.name:(e.description||'').split(' · ')[0];return(e.title+(a&&a.length<60?' – '+a:'')).slice(0,120)};
/* geeft waar terug als het bericht een verzoek is */
function vzIn(d){const m=VZRE.exec(d.content||'');if(!m||!S.vz.aan)return false;const x=vzLees(m[1]);if(!x)return true;const L=S.vz.L,open=L.filter(q=>q.u===d.author.id).length;if(open>=S.vz.max||L.length>=40||L.some(q=>x.k?q.k===x.k:q.t.toLowerCase()===x.t.toLowerCase()))return true;
 S.vz.L=[...L,{id:d.id,u:d.author.id,w:(d.member?.nick||d.author.global_name||d.author.username||'').slice(0,40),t:(x.k&&vzTitel(d))||x.t,k:x.k,s:0}];save();vzUi();return true}
function vzBij(d){const t=vzTitel(d),x=t&&S.vz.L.find(q=>q.id===d.id&&q.k);if(!x||x.t===t)return;x.t=t;save();vzUi()}
function vzWeg(id,ookGoed){const n=S.vz.L.filter(q=>q.id!==id||(q.s&&!ookGoed));if(n.length!==S.vz.L.length){S.vz.L=n;save();vzUi()}}
function vzSpeel(x){if(/^yt\//.test(x.k))open('https://www.youtube.com/watch?v='+x.k.slice(3),'jtvmuziek');else if(x.k&&spotVak.speel)spotVak.speel(x.k,x.t);else open('https://open.spotify.com/search/'+encodeURIComponent(x.t),'jtvmuziek');
 S.vz.nu={t:x.t,w:x.w};if(S.vz.ban)banner(`♪ ${x.t.length>46?x.t.slice(0,45)+'…':x.t} (voor ${x.w})`,'var(--gold)');vzWeg(x.id,true)}
let vzS='';function vzUi(){const j=JSON.stringify(S.vz);if(j===vzS)return;vzS=j;const V=S.vz;
 for(const v of document.querySelectorAll('.vzl')){const wacht=V.L.filter(x=>!x.s),goed=V.L.filter(x=>x.s),kn=(t,a,f,c='')=>{const b=el('button',c,t);b.type='button';b.title=a;b.setAttribute('aria-label',a);b.onclick=()=>{b.blur();f()};return b},
   rij=x=>{const d=el('div','vzr'),t=el('span');t.append(el('b','',x.t),el('small','',x.w));t.title=x.t;d.append(t,...(x.s?[kn('Speel','Speel '+x.t,()=>vzSpeel(x),'go')]:[kn('✓','Goedkeuren: '+x.t,()=>{x.s=1;const y=S.vz.L.find(q=>q.id===x.id);if(y)y.s=1;save();vzUi()},'go')]),kn('✕',(x.s?'Uit de wachtrij: ':'Afwijzen: ')+x.t,()=>vzWeg(x.id,true)));return d};
  v.replaceChildren(...(wacht.length?[el('h4','',`Aangevraagd (${wacht.length})`),...wacht.map(rij)]:[]),...(goed.length?[el('h4','',`Wachtrij (${goed.length})`),...goed.map(rij)]:[]));if(!V.L.length&&v.dataset.leeg)v.append(el('p','note',v.dataset.leeg))}
 const w=$('vzwrap');if(w)w.hidden=!V.L.length;if($('vz-aan')){$('vz-aan').checked=V.aan;$('vz-ban').checked=V.ban;$('vz-max').value=V.max}}
function vzStart(){for(const[i,k]of[['vz-aan','aan'],['vz-ban','ban']])$(i).onchange=e=>{S.vz[k]=e.target.checked;save()};$('vz-max').onchange=e=>{S.vz.max=+e.target.value;save();e.target.blur()};const r=$('rspot');if(r){const d=el('div');d.id='vzwrap';d.append(el('h2','','Verzoeknummers'),el('div','vzl'));r.before(d)}vzUi()}
