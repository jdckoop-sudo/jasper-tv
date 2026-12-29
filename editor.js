/* Editor: stappen terug en vooruit, annuleren, en vaste teksten aanpassen door erop te klikken. */
"use strict";
/* vaste woorden op je stream; een eigen tekst staat in S.lbl, onder de Nederlandse tekst */
function vasteTekst(e,t){e.dataset.vt=t;const v=S.lbl?.[t];if(v){e.textContent=v;e.dataset.eigen=''}else e.textContent=t;return e}
const ED={H:[],B:[],n:0,druk:false,wacht:'',t:0,
 /* alleen wat bij het uiterlijk hoort: tellers, chat en apparaten blijven altijd staan */
 stand(){const g={};for(const k in S.games)g[k]=[S.games[k].lay??null,S.games[k].th??null];return JSON.stringify({w:Object.fromEntries(['items','over','gebruik','themas','style','brk','krant','goals','endT','lbl','x'].map(k=>[k,k==='brk'?[S.brk.t,S.brk.s]:S[k]??null])),sc:S.scs.map(r=>({...r})),g,af:S.af.t,sp:S.sp,bin:[S.bin.t,S.bin.k.map(c=>c.t)]})},
 bron:()=>ontw?'':SC.L().find(x=>x[2])?.[0]||'',
 begin(){clearInterval(ED.t);ED.H=[ED.stand()];ED.B=[ED.bron()];ED.n=0;ED.wacht='';ED.t=setInterval(ED.tik,300);ED.ui()},
 eind(){clearInterval(ED.t);ED.H=[];$('vtin')?.remove()},
 tik(nu){if(!edit||!ED.H.length||(ED.druk&&nu!==true))return;const j=ED.stand();if(j===ED.H[ED.n]){ED.wacht='';ED.B[ED.n]=ED.bron();return}if(nu!==true&&j!==ED.wacht){ED.wacht=j;return}ED.wacht='';ED.H=[...ED.H.slice(0,ED.n+1),j].slice(-80);ED.B=[...ED.B.slice(0,ED.n+1),ED.bron()].slice(-80);ED.n=ED.H.length-1;ED.ui()},
 zet(j,b){const o=JSON.parse(j),h=ontw,n=JSON.parse(JSON.stringify(S)),nu=SC.nu()?.id;for(const k in o.w)if(k==='brk')[n.brk.t,n.brk.s]=o.w.brk;else if(o.w[k]===null)delete n[k];else n[k]=o.w[k];n.scs=o.sc;if(!n.scs.some(r=>r.id===n.scn)){n.scn='game';n.scene='game'}n.sp=o.sp;n.af.t=o.af;n.bin.t=o.bin[0];if(o.bin[1].length===n.bin.k.length)n.bin.k.forEach((c,i)=>{c.t=o.bin[1][i]});
  for(const k in o.g)if(n.games[k]){const[l,t]=o.g[k];l===null?delete n.games[k].lay:n.games[k].lay=l;t===null?delete n.games[k].th:n.games[k].th=t}
  /* wat er niet meer in hoort, moet ook echt weg; samenvoegen laat oude velden staan */
  for(const k in S.over)for(const a in S.over[k])if(!n.over[k]?.[a])delete S.over[k][a];if(!n.lbl)delete S.lbl;
  for(const i of n.items)if(i.type==='image'||i.type==='text'){const e=S.items.find(x=>x.id===i.id);if(!e&&nodes[i.id]){nodes[i.id].remove();delete nodes[i.id]}}
  clearTimeout(syncT);syncT=0;ontw=null;lastSync='';try{apply(JSON.stringify(n))}finally{ontw=h}lastSync='';if(!h){syncNow(true);flush();if(b&&b!==ED.bron()&&nu)regie?tell({snb:b}):SC.zetBron(b)}else if(h.soort==='scene')SC.voorb()},
 stap(d){if(!edit)return;if(edit==='teken')return d<0&&undo();ED.tik(true);const n=ED.n+d;if(n<0||n>=ED.H.length)return;ED.n=n;const s=sel;ED.zet(ED.H[n],ED.B[n]);/* wat apply zelf bijwerkt is geen nieuwe stap */ED.H[n]=ED.stand();if(s&&!item(s))select(null);else if(s)select(s);editVul(edit);ED.ui()},
 anders:()=>{ED.tik(true);return ED.n>0},
 annuleer(){if(!ontw&&edit&&ED.H.length){ED.tik(true);if(ED.n>0)ED.zet(ED.H[0],ED.B[0]);toast('Alles staat weer zoals het was.')}editUit(false)},
 knop(i,t,f){const b=el('button','icb');b.type='button';b.append(ico(i));b.title=t;b.setAttribute('aria-label',t);b.onclick=()=>{b.blur();f()};return b},
 knoppen(){const a=ED.knop('terug','Stap terug (Ctrl+Z)',()=>ED.stap(-1)),b=ED.knop('verder','Stap vooruit (Ctrl+Y)',()=>ED.stap(1));a.id='ed-t';b.id='ed-v';return[a,b]},
 ui(){if($('ed-t')){$('ed-t').disabled=edit!=='teken'&&ED.n<1;$('ed-v').disabled=ED.n>=ED.H.length-1}},

 /* ---- teksten ---- */
 vind(e){const q=e?.closest?.('.pt,.ps,.rc>h3,[data-vt],.item>span,.bin>h3,.bing [data-eigen]');if(!q||!$('main').contains(q))return null;
  if(q.matches('.pt'))return[q,pzTxt('t','pt'),v=>{pzZet('t','pt',v||TL('Even pauze'));$('b-t').value=pzTxt('t','pt');extras()}];
  if(q.matches('.ps'))return[q,pzTxt('s','ps'),v=>{pzZet('s','ps',v||TL('Zo terug'));$('b-s').value=pzTxt('s','ps');extras()}];
  if(q.matches('.rc>h3'))return[q,S.style.et||S.endT,v=>{const t=S.themas[effId('end')];if(t?.et){t.et=v;style()}else{S.endT=v||TL('Dat was de stream');$('e-t').value=S.endT}drawRecap()}];
  if(q.matches('.bin>h3'))return[q,q.textContent,v=>{S.bin.t=v===TL('Bingo')?'':v;BIN.teken();BIN.ui()}];
  if(q.closest('.bing')){const c=S.bin.k[+q.parentElement.dataset.bi];return[q,c.t,v=>{c.t=v.slice(0,60);BIN.teken();BIN.ui()}]}
  if(q.dataset.vt)return[q,q.textContent,v=>{const k=q.dataset.vt;S.lbl={...S.lbl};if(!v||v===TL(k))delete S.lbl[k];else S.lbl[k]=v;drawRecap();goals()}];
  const i=S.items.find(x=>x.type==='text'&&nodes[x.id]===q.parentElement);return i?[q,i.text,v=>{if(!v)return;i.text=v;q.textContent=v;if(sel===i.id)$('tval').value=v},1]:null},
 schrijf(m){$('vtin')?.remove();const[q,t,zet,veel]=m,r=q.getBoundingClientRect(),c=getComputedStyle(q),i=el('textarea');i.id='vtin';i.value=t;i.maxLength=200;i.setAttribute('aria-label','Tekst aanpassen');i.dataset.eigen='';
  i.style.cssText=`font:${c.fontWeight} ${Math.max(14,parseFloat(c.fontSize)*scale)}px/1.2 ${c.fontFamily};width:${Math.min(innerWidth-40,Math.max(240,r.width+44))}px;min-height:${Math.max(40,r.height+14)}px;left:${Math.max(8,Math.min(innerWidth-260,r.left-12))}px;top:${Math.max(8,Math.min(innerHeight-60,r.top-8))}px;text-align:${c.textAlign}`;
  let af=0;const klaar=ok=>{if(af)return;af=1;const v=i.value.trim().replace(veel?/$^/:/\s*\n\s*/g,' ');i.remove();if(ok&&v!==t){zet(v);save();ED.tik(true)}};
  i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!(veel&&e.shiftKey)){e.preventDefault();klaar(true)}else if(e.key==='Escape'){e.preventDefault();klaar(false)}};i.onblur=()=>klaar(true);document.body.append(i);i.focus();i.select()},
 start(){if(KIJK)return;IC.terug='M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-3';IC.verder='M15 7l5 5-5 5M20 12H9a5 5 0 0 0 0 10h3';let p=null;
  addEventListener('pointerdown',e=>{ED.druk=true;p=edit&&edit!=='teken'&&!e.button&&e.isTrusted?{m:ED.vind(e.target)||ED.vind(document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.matches('.pt,.ps,.rc>h3,[data-vt],.bin>h3,.bing [data-eigen]')&&$('main').contains(x))),x:e.clientX,y:e.clientY}:null},true);
  addEventListener('focusin',e=>{ED.fv=e.target.value});
  addEventListener('pointerup',e=>{ED.druk=false;const q=p;p=null;if(q?.m&&edit&&Math.hypot(e.clientX-q.x,e.clientY-q.y)<5)setTimeout(()=>{if(edit&&q.m[0].isConnected)ED.schrijf(q.m)})},true);addEventListener('pointercancel',()=>{ED.druk=false;p=null},true);
  addEventListener('keydown',e=>{if(!edit||!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase(),a=document.activeElement;if(k!=='z'&&k!=='y')return;if(a?.id==='vtin'||(/^(INPUT|TEXTAREA)$/.test(a?.tagName||'')&&!/^(range|checkbox|color)$/.test(a.type)&&a.closest('#epan')&&a.value!==ED.fv))return;e.preventDefault();e.stopImmediatePropagation();ED.stap(k==='y'||e.shiftKey?1:-1)},true)}};
