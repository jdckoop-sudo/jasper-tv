/* Vaste indeling tijdens een chatspel. Het spel staat in het midden; alles wat jij aan hebt staan krijgt vanzelf een plek
   in de linker- en rechterkolom, zonder overlap. Je gewone indeling blijft zoals hij was.
   Wat je tijdens een spel zelf verschuift of verbergt, staat in S.sp en gaat voor. */
"use strict";
const SPL={G:16,L:40,LW:520,R:1460,RW:420,B:40,O:1040,m:null,t:0,j:'',
 aan:i=>S.cs.on&&S.scene==='game'&&!/^(pause|recap|ticker)$/.test(i.type),
 /* staat dit blok nu echt in beeld? Alleen dan houdt het ruimte bezet */
 zicht(i){const o=S.sp[i.id]?.off,n=nodes[i.id],bord=!/^(menu|party)$/.test(S.cs.s||'');if(o??i.off)return false;if(i.tid&&i.tid!==S.style.id)return false;switch(i.type){case'mee':return!!S.cs.mh;case'zet':return bord;case'goals':return false;case'poll':return!!S.poll;case'aftel':return!!S.af.aan;case'radio':return RAD.toon();case'tw':return TW.toon();case'music':return!RAD.toon()&&!!n&&!n.classList.contains('none');case'bingo':return!!n&&!n.classList.contains('none');case'cam':return!!S.dev.cam&&!S.camOff;case'pteam':case'pkaart':case'ptel':return PK.toon()}return true},
 /* breedte van een tekst bij letterhoogte 1, gemeten aan het echte blok */
 tekst(i){const n=nodes[i.id],h=parseFloat(n?.style.fontSize)||0;return n?.offsetWidth&&h?[n.offsetWidth/h,n.offsetHeight/h]:SPL.maat.get(i.id+i.text)||[Math.max(1,...i.text.split('\n').map(x=>x.length))*.6,1.3*i.text.split('\n').length]},maat:new Map(),
 /* stapelt blokken onder elkaar. h is de gewenste hoogte, min hoe klein hij mag worden; past het dan nog niet, dan valt het minst belangrijke weg */
 stapel(K,x,W,m){const vrij=SPL.O-SPL.B,som=(L,k)=>L.reduce((s,b)=>s+b[k],0)+SPL.G*Math.max(0,L.length-1);let L=K.filter(Boolean);
  while(L.length&&som(L,'min')>vrij){const kan=L.filter(b=>!b.vast),w=(kan.length?kan:L).reduce((a,b)=>b.p<a.p?b:a);L=L.filter(b=>b!==w);for(const i of w.i)m[i.id]={x,y:SPL.B,off:true}}
  let over=som(L,'h')-vrij;/* te hoog: het minst belangrijke levert als eerste in */for(const b of[...L].sort((a,b)=>a.p-b.p)){if(over<=0)break;const d=Math.min(over,b.h-b.min);b.h-=d;over-=d}
  const rest=-Math.min(0,over),r=L.findIndex(b=>b.rek);let y=SPL.B;if(r>=0)L[r].h+=Math.min(rest,L[r].rek);const midden=r<0?L.findIndex(b=>b.mid):-1;
  L.forEach((b,k)=>{if(k===midden)y+=rest/2;if(b.onder){const na=som(L.slice(k),'h');y=Math.max(y,SPL.O-na)}b.zet(x,Math.round(y),b.h);y+=b.h+SPL.G})},
 reken(){const m={game:{x:0,y:0,w:1920,h:1080}},Z=S.items.filter(i=>SPL.aan(i)&&i.type!=='game'),V=Z.filter(SPL.zicht),v=k=>V.find(i=>i.id===k),W=SPL.LW,RW=SPL.RW;
  const blok=(i,W,h,min,p,o={})=>i&&{i:[i],h,min,p,vast:S.sp[i.id]?.off===false,zet:(x,y,h)=>{m[i.id]={x,y,w:W,h:Math.round(h),off:false}},...o};
  /* zelfde verhouding houden: wordt hij lager, dan ook smaller */
  const vorm=(i,W,r,mw,p,o={},links)=>i&&{...blok(i,W,W/r,mw/r,p,o),zet:(x,y,h)=>{const w=Math.min(W,Math.round(h*r));m[i.id]={x:links?x:x+(W-w)/2,y,w,h:Math.round(h),off:false}}};
  /* wat nu niet in beeld is, krijgt alvast een plek voor als het aangaat */
  for(const i of Z)if(!V.includes(i))m[i.id]={x:i.type==='text'||i.x<960?SPL.L:SPL.R,y:SPL.B,...(i.type==='text'?{}:{w:Math.min(i.w,i.x<960?W:RW)})};
  if(/^(menu|party)$/.test(S.cs.s))m.zet={x:SPL.R,y:330,w:RW,off:true};
  const cam=v('cam'),mee=v('mee'),mh=S.cs.mh||300;
  if(S.cs.s==='party'){/* partygames gebruiken het hele scherm: alleen de webcam en Speel mee */for(const i of V)m[i.id]={...m[i.id],x:i.x,y:i.y,off:true};if(mee)m.mee={x:40,y:S.cs.my||330,w:520,h:mh,off:false};if(cam)m.cam={x:SPL.R,y:SPL.B,w:RW,h:Math.min(260,Math.round(RW*cam.h/cam.w)),off:false};return m}
  const T=V.filter(i=>i.type==='text').sort((a,b)=>a.y-b.y||a.x-b.x).slice(0,6).map(i=>{const[r,hr]=SPL.tekst(i),f=Math.max(14,Math.min(i.h,72,W/r));return{i:[i],h:f*hr,min:f*hr,p:6,vast:S.sp[i.id]?.off===false,zet:(x,y)=>{m[i.id]={x,y,h:Math.floor(f),off:false}}}});
  const pk=[v('pkaart'),v('ptel')].filter(Boolean),P2=pk.length&&{i:pk,h:176,min:176,p:5,zet:(x,y)=>pk.forEach((i,k)=>{m[i.id]={x:x+(i.id==='ptel'&&pk.length>1?260:0),y,w:i.id==='ptel'?260:250,h:176,off:false}})};
  const fotos=V.filter(i=>i.type==='image');for(const i of fotos.filter(i=>i.w>=1200))m[i.id]={x:i.x,y:i.y,w:i.w,h:i.h};
  const F=fotos.filter(i=>i.w<1200).slice(0,2).map(i=>{const r=i.w/i.h,w=Math.min(i.w,W,200*r);return vorm(i,w,r,w*.5,2,{},1)}),d=v('deaths'),dw=d?Math.min(d.w,W):0,rest=V.filter(i=>/^(timer|aftel|tw|bingo|poll)$/.test(i.type));
  SPL.stapel([...T,d&&vorm(d,W,dw/Math.min(d.h,170)*W/dw,W*.7,4,{},1),P2,...F,mee&&vorm(mee,W,W/mh,330,9,{mid:1},1),v('chat')&&blok(v('chat'),W,220,200,1,{rek:260,onder:1})],SPL.L,W,m);
  const q=k=>rest.find(i=>i.id===k),rad=v('radio')||v('music');
  SPL.stapel([cam&&vorm(cam,RW,cam.w/cam.h,260,9),q('aftel')&&blok(q('aftel'),RW,140,110,7),q('timer')&&blok(q('timer'),RW,80,70,3),q('tw')&&vorm(q('tw'),RW,q('tw').w/q('tw').h,260,5),q('poll')&&blok(q('poll'),RW,300,240,8),v('zet')&&blok(v('zet'),RW,200,150,4,{rek:520}),q('bingo')&&vorm(q('bingo'),RW,q('bingo').w/q('bingo').h,240,2),v('pteam')&&blok(v('pteam'),RW,226,226,6),rad&&blok(rad,RW,rad.id==='radio'?215:106,rad.id==='radio'?215:106,5,{onder:1})],SPL.R,RW,m);
  return m},
 nu(){const n=performance.now();if(!SPL.m||n-SPL.t>300){for(const i of S.items)if(i.type==='text'&&nodes[i.id]?.offsetWidth)SPL.maat.set(i.id+i.text,SPL.tekst(i));SPL.m=SPL.reken();SPL.t=n}return SPL.m},
 van(i){const a=SPL.nu()[i.id]||{},s=S.sp[i.id]||{},p={...i,...a,...s};if(i.type==='mee')p.h=p.w*(S.cs.mh||300)/520;return p},
 /* verandert er iets, dan schuift de rest mee */
 bij(){if(!S.cs.on||S.scene!=='game'){SPL.j='';return}SPL.t=0;const j=JSON.stringify([SPL.nu(),S.sp]);if(j!==SPL.j){SPL.j=j;S.items.forEach(place)}}
};
addEventListener('load',()=>setInterval(()=>{try{SPL.bij()}catch(e){console.error(e)}},500));
