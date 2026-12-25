/* Taal van Jasper.tv. De bron is Nederlands; deze laag zet alles wat in beeld komt om naar Engels, ook op het canvas.
   Wisselen kan terwijl je live bent: van elk stukje tekst wordt de Nederlandse bron onthouden. */
"use strict";
const TAAL={nu:'nl',D:new Map(),P:[],C:new Map(),tekst:new WeakMap(),attr:new WeakMap(),A:['title','aria-label','placeholder','data-tip','data-naam','data-leeg'],
 /* wat mensen zelf typen, blijft zoals het is */
 niet:'#rchat p:not(.note),.msgs,#chat p:not(.leeg),.item.text,.item.ticker,#vz .v span,#vz .v small,.vzr b,#naamb span,.dr p>span,.clip b,script,style,textarea,[data-eigen]',
 begin(){for(const r of TAAL_EN.split('\n')){const i=r.indexOf('|');if(i<0)continue;const a=r.slice(0,i),b=r.slice(i+1);if(/\{\d\}/.test(a)){let v=0;TAAL.P.push([new RegExp('^'+a.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{\d\}/g,'([^]+?)').replace(/\{(?=\w)|(?<=\w)\}/g,'\\$&')+'$'),b,a.replace(/\{\d\}/g,'').length])}else TAAL.D.set(a,b)}TAAL.P.sort((x,y)=>y[2]-x[2]);TAAL.PP=TAAL.P.filter(x=>x[0].source.includes(' · '));TAAL.P=TAAL.P.filter(x=>!TAAL.PP.includes(x))},
 zoek(s,d=0){let v=TAAL.D.get(s);if(v!==undefined)return v;if(d>3||s.length>500)return s;
  const st=(x,e=1)=>{const m=/^(\s*)([^]*?)(\s*)$/.exec(x);return m[1]+TAAL.zoek(m[2],d+e)+m[3]},pat=L=>{for(const[r,b]of L){const m=r.exec(s);if(m)return b.replace(/\{(\d)\}/g,(_,i)=>st(m[+i+1]))}};
  /* eerst hele zinnen met een punt erin, dan rijtjes als "Camera uit · nog iets", dan de rest */
  v=pat(TAAL.PP);if(v!==undefined)return v;for(const k of[' · ',' > '])if(s.includes(k))return s.split(k).map(x=>st(x)).join(k);return pat(TAAL.P)??s},
 om(s){if(TAAL.nu==='nl'||typeof s!=='string'||!/[a-zà-ÿ]{2}/i.test(s))return s;let v=TAAL.C.get(s);if(v===undefined){const m=/^(\s*)([^]*?)(\s*)$/.exec(s),k=m[2].replace(/\s+/g,' '),z=TAAL.zoek(k);v=z===k?s:m[1]+z+m[3];if(TAAL.C.size>4000)TAAL.C.clear();TAAL.C.set(s,v)}return v},
 knoop(n){const p=n.parentElement;if(!p||p.closest(TAAL.niet))return;const o=TAAL.tekst.get(n);if(o&&n.data===o[1])return;const v=TAAL.om(n.data);if(v!==n.data){TAAL.tekst.set(n,[n.data,v]);n.data=v}},
 el(e){if(e.closest?.(TAAL.niet))return;for(const a of TAAL.A){const s=e.getAttribute?.(a);if(!s)continue;let o=TAAL.attr.get(e);if(o?.[a]&&o[a][1]===s)continue;const v=TAAL.om(s);if(v!==s){if(!o)TAAL.attr.set(e,o={});o[a]=[s,v];e.setAttribute(a,v)}}},
 loop(w){if(w.nodeType===3)return TAAL.knoop(w);if(w.nodeType!==1&&w.nodeType!==9)return;if(w.nodeType===1)TAAL.el(w);const L=document.createTreeWalker(w,5);let n;while(n=L.nextNode())n.nodeType===3?TAAL.knoop(n):TAAL.el(n)},
 terug(){const L=document.createTreeWalker(document,5);let n;while(n=L.nextNode())if(n.nodeType===3){const o=TAAL.tekst.get(n);if(o&&n.data===o[1])n.data=o[0];TAAL.tekst.delete(n)}else{const o=TAAL.attr.get(n);if(o){for(const a in o)if(n.getAttribute(a)===o[a][1])n.setAttribute(a,o[a][0]);TAAL.attr.delete(n)}}},
 zet(t){t=t==='nl'?'nl':'en';try{localStorage.setItem('jaspertv.taal',t)}catch{}if(t===TAAL.nu&&TAAL.kijk)return;TAAL.nu=t;TAAL.C.clear();document.documentElement.lang=t;self.FX?.K.clear();if(!TAAL.kijk){TAAL.kijk=new MutationObserver(L=>{if(TAAL.nu==='nl')return;for(const m of L){if(m.type==='characterData')TAAL.knoop(m.target);else if(m.type==='attributes')TAAL.el(m.target);else for(const n of m.addedNodes)TAAL.loop(n)}});TAAL.kijk.observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:TAAL.A})}
  if(t==='nl')TAAL.terug();else TAAL.loop(document)},
 lok:()=>TAAL.nu==='nl'?'nl-NL':'en-GB',
 /* teksten op je stream die je nooit hebt aangepast, gaan mee met de taal */
 stand(S,t){const en=t!=='nl',V=[[S.brk,'t','Even pauze'],[S.brk,'s','Zo terug'],[S.x,'dt','{NAAM} IS DOOD'],[S.x,'pt','{NAAM} IS OPGEPAKT'],[S.x,'tk','Welkom bij Jasper.tv! Praat mee in #jasper-tv op Discord'],[S,'endT','Dat was de stream'],...'abcd'.split('').map((k,i)=>[S.live,k,['Ik ben live en speel {spel}!','Ik ga nu {spel} spelen!','Ik ben live: {spel}!','Ik ga verder met: {spel}'][i]])];
  for(const q of[S,...Object.values(S.games||{})])for(const b of q.bosses||[])if(b.b)V.push([b,'b',b.b==='BOSS BEATEN'||b.b==='BOSS VERSLAGEN'?'BOSS VERSLAGEN':b.b==='LEVEL UP'||b.b==='LEVEL OMHOOG'?'LEVEL OMHOOG':b.b]);
  for(const[o,k,nl]of V){const e=TAAL.D.get(nl);if(e&&o&&(o[k]===nl||o[k]===e))o[k]=en?e:nl}}};
const TL=s=>TAAL.om(s);TAAL.begin();
{const p=CanvasRenderingContext2D.prototype;for(const k of['fillText','strokeText','measureText']){const o=p[k];p[k]=function(s,...a){return o.call(this,TAAL.nu==='nl'?s:TL(s),...a)}}}
