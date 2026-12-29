/* Geografiequiz: maakt zelf vragen uit de landen, steden, natuur en kaarten van Wegwijs geografie, en is als partygame te spelen (PG.geo).
   Een vraag heeft een vaste sleutel (soort:onderwerp). Gespeelde sleutels worden onthouden, zodat elk spel nieuwe vragen heeft. */
"use strict";
const GQ={
 CAT:{kaart:'Wijs aan op de kaart',landen:'Landen herkennen',vlaggen:'Vlaggen',hoofdsteden:'Hoofdsteden',steden:'Steden',natuur:'Rivieren, bergen en zeeën',regio:'Provincies en staten',nl:'Nederland',weetjes:'Weetjes en cijfers',gek:'Gek maar waar'},
 NIV:{0:'Steeds moeilijker',1:'Makkelijk',2:'Gemiddeld',3:'Moeilijk'},
 GEB:{'':'Hele wereld',EU:'Europa',AS:'Azië',AF:'Afrika',NA:'Noord- en Midden-Amerika',ZA:'Zuid-Amerika',OC:'Oceanië'},
 klaar:()=>GK.klaar()&&typeof GEOF!=='undefined',
 laad:()=>Promise.all([GK.laad(),GK.haal('geofeiten.js')]).then(()=>GQ.bouw()),
 en:()=>PY.taal()==='en',L:(a,b)=>GQ.en()?b:a,
 nm:i=>GQ.L(GEOF.land[i]?.n,GEOF.land[i]?.e),
 /* naam midden in een zin */
 zin:i=>GQ.L((i==='GB'?'het ':'US AE PH CF DO MV SC KM SB MH BS'.includes(i)?'de ':''),('GB US AE PH CF DO MV SC KM SB MH BS NL GM CD CG CZ'.includes(i)?'the ':''))+GQ.nm(i),
 lijst:L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+GQ.L(' en ',' and ')+L.at(-1),
 kom:t=>t[0].toUpperCase()+t.slice(1),
 getal:n=>n.toLocaleString(GQ.L('nl-NL','en-GB')),
 mens:n=>n>=1e9?GQ.L(`${(n/1e9).toFixed(1).replace('.',',')} miljard`,`${(n/1e9).toFixed(1)} billion`):n>=1e6?GQ.L(`${n>=1e7?Math.round(n/1e6):(n/1e6).toFixed(1).replace('.',',')} miljoen`,`${n>=1e7?Math.round(n/1e6):(n/1e6).toFixed(1)} million`):GQ.getal(+n.toPrecision(2)),
 /* landen met verre eilanden: alleen het hoofddeel telt voor de uitsnede */
 vk:i=>'US FR NZ RU'.includes(i)?GK.VAK[GEOF.land[i].r]:GK.vorm('land:'+i).b,
 rond:v=>+v.toPrecision(v>=1e6?2:2),
 een:L=>L[Math.random()*L.length|0],
 niv:i=>GEOW.land[0].has(i)?1:GEOW.land[1].has(i)?2:3,
 /* foute antwoorden: het liefst uit dezelfde streek en van hetzelfde niveau, anders verraadt het antwoord zichzelf */
 af(i,n=3,f=()=>true){const L=GEOF.land,r=L[i].r,v=Math.max(GQ.niv(i),2),b=new Set(L[i].b||[]),K=Object.keys(L).filter(j=>j!==i&&f(j)),s=j=>(b.has(j)?0:2)+(L[j].r===r?0:5)+(GQ.niv(j)<=v?0:3)+Math.random()*4;return K.map(j=>[s(j),j]).sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1])},
 mix:(g,F)=>PY.schud([g,...[...new Set(F)].filter(x=>x!==g).slice(0,3)]),
 land:(i,o)=>({goed:GQ.nm(i),o:GQ.mix(GQ.nm(i),GQ.af(i,3,o?.f).map(GQ.nm)),...o,f:undefined}),
 lek:(t,i)=>[GEOF.land[i].n,GEOF.land[i].e].some(n=>n.split(/[ -]/).some(w=>w.length>3&&t.toLowerCase().includes(w.slice(0,4).toLowerCase()))),
 hs:i=>GQ.L(GEOF.land[i].c?.[0],GEOF.land[i].c?.[1]),
 info(i){const l=GEOF.land[i];return GQ.L(`${l.n}: `,`${l.e}: `)+(l.c&&l.c[0]!==l.n&&l.cn!==2?GQ.L('hoofdstad ','capital ')+GQ.hs(i)+', ':'')+GQ.mens(l.p)+GQ.L(' inwoners',' people')},
 tr:t=>GQ.en()?GEOW.en[t]||t.replace(/ \(.*\)$/,''):/^CFA/.test(t)?t:t.replace(/ \(.*\)$/,''),
 prodEn:t=>!GQ.en()||t in GEOW.en,
 maten(v,f,s){const k=Math.random()*4|0;return[...new Set([0,1,2,3].map(j=>f(GQ.rond(v*s**(j-k)))))]},
 st:i=>GEOF.stad[i],sn:x=>GQ.L(x[1],x[2]),
 nn:n=>GQ.L(n[1],n[2]),sb:i=>GEOV.sub[i.slice(0,2)][i],sbn:u=>GQ.L(u[0],u[1]),
 /* de lijst met alle vragen: per soort de sleutels met niveau en gebied. De volgorde maakt niet uit, de sleutel is vast */
 T:{},
 soort(k,cat,I,q){GQ.T[k]={cat,I,q}},
 bouw(){if(GQ.al)return;const F=GEOF.land,A=Object.keys(F);for(const i of A)if(F[i].b)F[i].b=F[i].b.filter(j=>F[j]);/* omstreden hoofdsteden worden niet gevraagd */for(const i of['IL','PS'])F[i].cn=2;const SD=GEOF.stad,N=GEOV.nat,W=i=>[GQ.niv(i),F[i].r],plus=(i,d)=>[Math.min(3,GQ.niv(i)+d),F[i].r],van=(f,g=W)=>A.filter(f).map(i=>[i,...g(i)]),T=GQ.soort,L=GQ.L,nm=GQ.nm,zin=GQ.zin;
  const hoofd=new Set(A.filter(i=>F[i].c).map(i=>i+F[i].c[1])),per={};
  const S1=SD.map((x,i)=>{const n=per[x[0]]=(per[x[0]]||0)+1,b=GEOW.stad.has(x[2]);return[i,b?1:GQ.niv(x[0])<3&&n<=3||x[5]>=4500?2:3,F[x[0]].r,n]}).filter(([i,n,,k])=>n<3||SD[i][5]>=250||k<=2);
  const dub={};for(const x of SD)dub[x[1]]=(dub[x[1]]||0)+1;const S2=S1.filter(([i])=>dub[SD[i][1]]===1),S3=S2.filter(([i])=>!hoofd.has(SD[i][0]+SD[i][2]));
  const inV=(c,v)=>c[0]>=v[0]&&c[0]<=v[2]&&c[1]>=v[1]&&c[1]<=v[3],nr=n=>['EU','AF','AS','NA','ZA','OC'].filter(r=>inV(n[5],GK.VAK[r])).join(' ');
  const NI=Object.keys(N).map(i=>[i,GEOW.nat[0].has(N[i][1])?1:GEOW.nat[1].has(N[i][1])?2:3,nr(N[i])]);
  const RI=Object.entries(GEOV.sub).filter(([l])=>l!=='NL').flatMap(([l,o])=>Object.keys(o).map(i=>[i,{BE:1,DE:2,US:2}[l]||3,F[l].r])),bek=new Set('US-california US-texas US-florida US-newyork US-alaska US-hawaii DE-bayern DE-bavaria DE-berlin AU-tasmania IT-sicily IT-sardinia FR-corsica'.split(' '));for(const r of RI)if(bek.has(r[0]))r[1]=1;
  const NP=Object.keys(GEOV.sub.NL).map(i=>[i,1,'EU']),PL=GEOW.nl.map((p,i)=>[i,+p[4],'EU']),pn=i=>GQ.sbn(GQ.sb(i)),plek=p=>L(p[0],p[0]==='Den Haag'?'The Hague':p[0]);
  const doel=(b,v,schaal,goed,o)=>({kaart:1,doel:b,v,schaal,goed,b,...o}),reg=(n,r)=>n>2?GK.VAK.W:GK.VAK[r],om=(v,x,y)=>GK.met(v,[x,y,x,y],3),lig=i=>GQ.en()?'is ':'US AE PH MV SC KM SB MH BS'.includes(i)?'liggen ':'ligt ';
  /* ---- aanwijzen op de kaart ---- */
  T('wl','kaart',()=>van(i=>F[i].o>2000),i=>doel('land:'+i,i==='RU'?GK.VAK.W:GK.met(reg(GQ.niv(i),F[i].r),GQ.vk(i)),GQ.niv(i)>2?1500:900,0,{t:L('Waar ligt dit land?','Where is this country?'),big:nm(i),uit:GQ.info(i)}));
  T('wh','kaart',()=>van(i=>F[i].c&&F[i].cn!==2&&F[i].c[2]!=null&&F[i].r!=='OC'||i==='AU'||i==='NZ',i=>plus(i,GQ.niv(i)>1?1:0)),i=>doel(`punt:${F[i].c[2]},${F[i].c[3]}`,om(GK.VAK[F[i].r],F[i].c[2],F[i].c[3]),700,90,{t:L('Prik de hoofdstad op de kaart','Pin the capital on the map'),big:GQ.hs(i),uit:GQ.hs(i)+L(' is de hoofdstad van ',' is the capital of ')+zin(i)}));
  T('ws','kaart',()=>S3.filter(x=>x[3]<=4),i=>{const x=SD[i];return doel(`punt:${x[3]},${x[4]}`,om(GK.VAK[F[x[0]].r],x[3],x[4]),700,90,{t:L('Prik deze stad op de kaart','Pin this city on the map'),big:GQ.sn(x),uit:GQ.sn(x)+L(' ligt in ',' is in ')+zin(x[0])})});
  T('wn','kaart',()=>NI.filter(x=>N[x[0]][5][1]>-53),i=>doel('nat:'+i,om(GK.VAK.W,N[i][5][0],Math.min(82,N[i][5][1])),1500,N[i][0]==='rivier'?150:N[i][0]==='top'?250:0,{t:L({rivier:'Wijs deze rivier aan',meer:'Wijs dit meer aan',gebergte:'Wijs dit gebergte aan',woestijn:'Wijs dit gebied aan',zee:'Wijs deze zee aan',eiland:'Wijs dit eiland aan',top:'Wijs deze berg aan'}[N[i][0]],{rivier:'Point out this river',meer:'Point out this lake',gebergte:'Point out these mountains',woestijn:'Point out this area',zee:'Point out this sea',eiland:'Point out this island',top:'Point out this mountain'}[N[i][0]]),big:GQ.nn(N[i]),uit:N[i][3]?GQ.getal(N[i][3])+L(' meter hoog',' metres high'):''}));
  /* ---- landen ---- */
  T('ln','landen',()=>van(i=>F[i].o>300),i=>GQ.land(i,{t:L('Welk land licht op?','Which country is highlighted?'),b:'land:'+i,uit:GQ.info(i)}));
  T('lo','landen',()=>van(i=>F[i].o>1000&&!/^(FJ|KI)$/.test(i),i=>plus(i,'IT GB FR ES US AU IN'.includes(i)?0:1)),i=>GQ.land(i,{t:L('Welk land heeft deze vorm?','Which country has this shape?'),b:'omtrek:'+i,uit:GQ.info(i)}));
  T('lb','landen',()=>van(i=>F[i].b?.length>1&&!A.some(j=>j!==i&&F[i].b.every(x=>F[j].b?.includes(x)))),i=>GQ.land(i,{t:L('Welk land grenst aan ','Which country borders ')+GQ.lijst(PY.schud(F[i].b).slice(0,F[i].b.length>8?6:5).sort((a,b)=>nm(a).localeCompare(nm(b))).map(zin))+'?',f:j=>!F[i].b.includes(j)&&!(F[i].b.length>5&&F[i].b.every(x=>F[j].b?.includes(x))),b2:'land:'+i,uit:GQ.info(i)}));
  T('lg','landen',()=>van(i=>F[i].b?.some(j=>F[j])&&F[i].b.length<12),i=>{const g=GQ.een(F[i].b.filter(j=>F[j]));return{t:L('Welk land is een buurland van ','Which country is a neighbour of ')+zin(i)+'?',goed:nm(g),o:GQ.mix(nm(g),GQ.af(i,3,j=>!F[i].b.includes(j)&&F[j].r===F[i].r||!F[i].b.includes(j)&&j!==g).map(nm)),b2:'land:'+i,uit:L('Buurlanden van ','Neighbours of ')+zin(i)+': '+GQ.lijst(F[i].b.filter(j=>F[j]).map(zin))}});
  T('lw','landen',()=>van(i=>!'RU TR KZ GE AZ EG CY AM ID TL'.includes(i),i=>[Math.max(1,GQ.niv(i)-1),F[i].r]),i=>({t:L('In welk werelddeel ','On which continent ')+lig(i)+zin(i)+'?',goed:TL(GQ.GEB[F[i].r]),o:GQ.mix(TL(GQ.GEB[F[i].r]),PY.schud(Object.keys(GQ.GEB).filter(Boolean)).map(k=>TL(GQ.GEB[k]))),b2:'land:'+i,uit:GQ.info(i)}));
  T('le','landen',()=>van(i=>F[i].z,i=>plus(i,1)),i=>GQ.land(i,{t:L('Welk land noemt zichzelf ','Which country calls itself ')+F[i].z.join(' / ')+'?',b2:'land:'+i,uit:GQ.info(i)}));
  /* ---- vlaggen ---- */
  T('vl','vlaggen',()=>van(()=>true),i=>GQ.land(i,{t:L('Van welk land is deze vlag?','Which country has this flag?'),b:'vlag:'+i,uit:GQ.info(i)}));
  T('vk','vlaggen',()=>van(()=>true),i=>({t:L('Welke vlag hoort bij ','Which flag belongs to ')+zin(i)+'?',goed:i,o:PY.schud([i,...GQ.af(i,3)]),vl:1,uit:GQ.info(i)}));
  T('vh','vlaggen',()=>van(i=>F[i].c&&F[i].cn!==2&&F[i].c[0]!==F[i].n,i=>plus(i,1)),i=>({t:L('Wat is de hoofdstad van het land met deze vlag?','What is the capital of the country with this flag?'),b:'vlag:'+i,goed:GQ.hs(i),o:GQ.mix(GQ.hs(i),GQ.af(i,3,j=>F[j].c).map(GQ.hs)),uit:GQ.info(i)}));
  /* ---- hoofdsteden ---- */
  T('hs','hoofdsteden',()=>van(i=>F[i].c&&F[i].c[0]!==F[i].n&&(!F[i].cn||i==='NL')),i=>{const x=SD.filter(s=>s[0]===i&&s[1]!==F[i].c[0]&&s[2]!==F[i].c[1])[0];return{t:L('Wat is de hoofdstad van ','What is the capital of ')+zin(i)+'?',goed:GQ.hs(i),o:GQ.mix(GQ.hs(i),[...(x?[GQ.sn(x)]:[]),...GQ.af(i,3,j=>F[j].c).map(GQ.hs)]),b2:'land:'+i,uit:GQ.info(i)}});
  T('hl','hoofdsteden',()=>van(i=>F[i].c&&F[i].cn!==2&&!GQ.lek(F[i].c[0],i)&&!GQ.lek(F[i].c[1],i)),i=>GQ.land(i,{t:L('Van welk land is dit de hoofdstad: ','Which country has this capital: ')+GQ.hs(i)+'?',b2:'land:'+i,uit:GQ.info(i)}));
  T('hk','hoofdsteden',()=>van(i=>F[i].c?.[2]!=null&&F[i].cn!==2&&F[i].c[0]!==F[i].n),i=>({t:L('Welke hoofdstad ligt hier?','Which capital is here?'),b:`punt:${F[i].c[2]},${F[i].c[3]}`,goed:GQ.hs(i),o:GQ.mix(GQ.hs(i),GQ.af(i,3,j=>F[j].c).map(GQ.hs)),uit:GQ.info(i)}));
  /* ---- steden ---- */
  T('sl','steden',()=>S2.filter(([i])=>!GQ.lek(SD[i][1],SD[i][0])),i=>{const x=SD[i];return GQ.land(x[0],{t:L('In welk land ligt ','In which country is ')+GQ.sn(x)+'?',b2:`punt:${x[3]},${x[4]}`,uit:GQ.sn(x)+L(' ligt in ',' is in ')+zin(x[0])})});
  T('sk','steden',()=>S3,i=>{const x=SD[i],G=S3.filter(y=>y[0]!==i&&y[1]<=Math.max(2,S3.find(z=>z[0]===i)?.[1]||3)).map(y=>SD[y[0]]),d=G.map(y=>[Math.hypot(y[3]-x[3],y[4]-x[4])+(y[0]===x[0]?0:6)+Math.random()*12,y]).filter(q=>q[0]>3).sort((a,b)=>a[0]-b[0]).slice(0,3).map(q=>GQ.sn(q[1]));return{t:L('Welke stad ligt hier?','Which city is here?'),b:`punt:${x[3]},${x[4]}`,goed:GQ.sn(x),o:GQ.mix(GQ.sn(x),d),uit:GQ.sn(x)+L(' ligt in ',' is in ')+zin(x[0])}});
  T('sw','steden',()=>S3.filter(x=>x[3]<=4&&!GQ.lek(SD[x[0]][1],SD[x[0]][0])),i=>{const x=SD[i],v=S3.find(z=>z[0]===i)[1],G=PY.schud(S3.filter(y=>y[1]<=v&&SD[y[0]][0]!==x[0]&&F[SD[y[0]][0]].r===F[x[0]].r)).map(y=>GQ.sn(SD[y[0]]));return{t:L('Welke stad ligt in ','Which city is in ')+zin(x[0])+'?',goed:GQ.sn(x),o:GQ.mix(GQ.sn(x),G.length>2?G:[...G,...PY.schud(S3).filter(y=>SD[y[0]][0]!==x[0]).slice(0,4).map(y=>GQ.sn(SD[y[0]]))]),b2:`punt:${x[3]},${x[4]}`,uit:GQ.sn(x)+L(' ligt in ',' is in ')+zin(x[0])}});
  /* ---- natuur ---- */
  const zelfde=(i,f)=>NI.filter(x=>x[0]!==i&&N[x[0]][0]===N[i][0]&&(!f||f(x[0]))).map(x=>[Math.hypot(N[x[0]][5][0]-N[i][5][0],N[x[0]][5][1]-N[i][5][1])*.6+x[1]*9+Math.random()*30,x[0]]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  T('nn','natuur',()=>NI,i=>({t:L({rivier:'Welke rivier is dit?',meer:'Welk meer is dit?',gebergte:'Welk gebergte of hoogland is dit?',woestijn:'Welke woestijn of vlakte is dit?',zee:'Welke zee, golf of straat is dit?',eiland:'Welk eiland of schiereiland is dit?',top:'Welke berg staat hier?'}[N[i][0]],{rivier:'Which river is this?',meer:'Which lake is this?',gebergte:'Which mountains or highlands are these?',woestijn:'Which desert or plain is this?',zee:'Which sea, gulf or strait is this?',eiland:'Which island or peninsula is this?',top:'Which mountain is here?'}[N[i][0]]),b:'nat:'+i,goed:GQ.nn(N[i]),o:GQ.mix(GQ.nn(N[i]),zelfde(i).slice(0,3).map(j=>GQ.nn(N[j]))),uit:N[i][3]?GQ.nn(N[i])+': '+GQ.getal(N[i][3])+L(' meter hoog',' metres high'):''}));
  T('nh','natuur',()=>NI.filter(([i])=>N[i][3]>0),i=>{const h=N[i][3],K=PY.schud(NI.filter(x=>N[x[0]][3]&&N[x[0]][3]<h*.93)).slice(0,3);if(K.length<3)return null;const R=[i,...K.map(x=>x[0])];return{t:L('Welke berg is het hoogst?','Which mountain is the highest?'),goed:GQ.nn(N[i]),o:PY.schud(R.map(j=>GQ.nn(N[j]))),b2:'nat:'+i,uit:R.sort((a,b)=>N[b][3]-N[a][3]).map(j=>`${GQ.nn(N[j])} ${GQ.getal(N[j][3])} m`).join(', ')}});
  T('nm','natuur',()=>NI.filter(([i])=>N[i][3]>0).map(([a,b,c])=>[a,Math.min(3,b+1),c]),i=>({t:L('Hoe hoog is ','How high is ')+GQ.nn(N[i])+'?',goed:GQ.getal(N[i][3])+' m',o:PY.schud([1,...PY.schud([.62,.75,.86,1.16,1.3,1.5]).slice(0,3)]).map(f=>GQ.getal(f===1?N[i][3]:Math.round(N[i][3]*f+7))+' m'),b2:'nat:'+i,uit:''}));
  /* ---- provincies en staten ---- */
  const zus=i=>PY.schud(Object.keys(GEOV.sub[i.slice(0,2)])).filter(j=>j!==i),w=i=>i.slice(0,2);
  T('rn','regio',()=>RI,i=>({t:L('Welk deel van ','Which part of ')+zin(w(i))+L(' licht op?',' is highlighted?'),b:'sub:'+i,goed:pn(i),o:GQ.mix(pn(i),zus(i).map(pn)),uit:GQ.sb(i)[2]?pn(i)+L(': hoofdstad ',': capital ')+L(GQ.sb(i)[2],GQ.sb(i)[3]):''}));
  T('rh','regio',()=>RI.filter(([i])=>GQ.sb(i)[2]&&GQ.sb(i)[2]!==GQ.sb(i)[0]&&GQ.sb(i)[3]!==GQ.sb(i)[1]).map(([a,b,c])=>[a,Math.min(3,b+1),c]),i=>({t:L('Wat is de hoofdstad van ','What is the capital of ')+pn(i)+` (${nm(w(i))})?`,goed:L(GQ.sb(i)[2],GQ.sb(i)[3]),o:GQ.mix(L(GQ.sb(i)[2],GQ.sb(i)[3]),zus(i).map(j=>L(GQ.sb(j)[2],GQ.sb(j)[3])).filter(Boolean)),b2:'sub:'+i,uit:''}));
  T('rw','regio',()=>RI,i=>doel('sub:'+i,GK.met(GK.landVak(w(i)),GQ.sb(i)[4]),{US:700,CA:900,AU:900}[w(i)]||160,0,{sub:w(i),t:L('Wijs aan in ','Point it out in ')+zin(w(i)),big:pn(i),uit:GQ.sb(i)[2]?L('Hoofdstad: ','Capital: ')+L(GQ.sb(i)[2],GQ.sb(i)[3]):''}));
  T('rl','regio',()=>RI.filter(([i])=>!GQ.lek(GQ.sb(i)[0],w(i))&&!/^(Limburg|Luxemburg|Georgia|Victoria)$/.test(GQ.sb(i)[0])),i=>GQ.land(w(i),{t:L('In welk land ligt ','In which country is ')+pn(i)+'?',b2:'sub:'+i,uit:pn(i)+L(' ligt in ',' is in ')+zin(w(i))}));
  /* ---- Nederland ---- */
  T('pn','nl',()=>NP,i=>({t:L('Welke provincie is dit?','Which province is this?'),b:'sub:'+i,goed:pn(i),o:GQ.mix(pn(i),zus(i).map(pn)),uit:L('Hoofdstad: ','Capital: ')+L(GQ.sb(i)[2],GQ.sb(i)[3])}));
  T('ph','nl',()=>NP.filter(([i])=>GQ.sb(i)[2]!==GQ.sb(i)[0]).map(([a,,c])=>[a,2,c]),i=>({t:L('Wat is de hoofdstad van ','What is the capital of ')+pn(i)+'?',goed:L(GQ.sb(i)[2],GQ.sb(i)[3]),o:GQ.mix(L(GQ.sb(i)[2],GQ.sb(i)[3]),[...PY.schud(GEOW.nl.filter(p=>'NL-'+p[3]===i&&p[0]!==GQ.sb(i)[2]&&p[4]<3)).slice(0,2).map(plek),...zus(i).map(j=>L(GQ.sb(j)[2],GQ.sb(j)[3]))]),b2:'sub:'+i,uit:''}));
  T('pw','nl',()=>NP,i=>doel('sub:'+i,GK.landVak('NL'),50,0,{sub:'NL',t:L('Wijs deze provincie aan','Point out this province'),big:pn(i),uit:L('Hoofdstad: ','Capital: ')+L(GQ.sb(i)[2],GQ.sb(i)[3])}));
  T('pp','nl',()=>PL.filter(([i])=>!['Groningen','Utrecht'].includes(GEOW.nl[i][0])),i=>{const p=GEOW.nl[i],g='NL-'+p[3];return{t:L('In welke provincie ligt ','In which province is ')+plek(p)+'?',goed:pn(g),o:GQ.mix(pn(g),zus(g).map(pn)),b2:`punt:${p[2]},${p[1]},1.6,.0`,uit:''}});
  T('pk','nl',()=>PL,i=>{const p=GEOW.nl[i];return doel(`punt:${p[2]},${p[1]}`,GK.landVak('NL'),55,8,{sub:'NL',t:L('Prik deze plaats op de kaart','Pin this place on the map'),big:plek(p),uit:plek(p)===pn('NL-'+p[3])?'':plek(p)+L(' ligt in ',' is in ')+pn('NL-'+p[3])})});
  T('ps','nl',()=>PL,i=>{const p=GEOW.nl[i],K=GEOW.nl.filter(q=>q!==p&&q[4]<=Math.max(2,p[4])&&Math.hypot((q[2]-p[2])*.62,q[1]-p[1])>.14);return{t:L('Welke plaats ligt hier?','Which place is here?'),b:`punt:${p[2]},${p[1]},1.6,.0`,goed:plek(p),o:GQ.mix(plek(p),PY.schud(K).map(plek)),uit:plek(p)===pn('NL-'+p[3])?'':plek(p)+L(' ligt in ',' is in ')+pn('NL-'+p[3])}});
  const eigen=(k,c,t)=>{const R=t.split('\n').map(r=>r.split('||'));T(k,c,()=>R.map((r,i)=>[i,+r[0][0],c==='nl'?'EU':'-']),i=>{const[v,g,...f]=GQ.en()?R[i][1].split('|'):R[i][0].split('|').slice(1);return{t:v,goed:g,o:PY.schud([g,...f]),uit:''}})};eigen('pv','nl',GEOW.nlv);
  /* ---- weetjes ---- */
  eigen('we','weetjes',GEOW.weet);eigen('gk','gek',GEOW.gek);const geld=i=>GQ.tr(F[i].m[0]),taal=i=>GQ.lijst(F[i].l.slice(0,3).map(GQ.tr));
  T('wm','weetjes',()=>van(i=>F[i].m&&!GQ.lek(F[i].m[0],i)&&!GQ.lek(GEOW.en[F[i].m[0]]||'',i),i=>plus(i,F[i].m[0]==='euro'?0:1)),i=>({t:L('Waarmee betaal je in ','What do you pay with in ')+zin(i)+'?',goed:geld(i),o:GQ.mix(geld(i),GQ.af(i,14,j=>F[j].m&&!F[j].m.some(m=>F[i].m.includes(m))).map(geld).filter(g=>g!==geld(i))),b2:'land:'+i,uit:''}));
  T('wt','weetjes',()=>van(i=>F[i].l&&F[i].l.slice(0,3).every(t=>!GQ.lek(t,i)&&!GQ.lek(GEOW.en[t]||'',i))),i=>({t:L('Welke officiële taal hoort bij ','Which official language belongs to ')+zin(i)+'?',goed:taal(i),o:GQ.mix(taal(i),GQ.af(i,20,j=>F[j].l&&F[j].l.every(m=>!F[i].l.includes(m))&&!GQ.lek(taal(i),j)).map(taal)),b2:'land:'+i,uit:''}));
  T('wi','weetjes',()=>van(i=>F[i].p>2e6),i=>{const p=F[i].p,K=GQ.af(i,40,j=>F[j].p<p*.8&&F[j].p>p/12).slice(0,3);if(K.length<3)return null;return{t:L('In welk land wonen de meeste mensen?','Which country has the most people?'),goed:nm(i),o:PY.schud([i,...K].map(nm)),b2:'land:'+i,uit:[i,...K].sort((a,b)=>F[b].p-F[a].p).map(j=>`${nm(j)} ${GQ.mens(F[j].p)}`).join(', ')}});
  T('wo','weetjes',()=>van(i=>F[i].o>5000),i=>{const p=F[i].o,K=GQ.af(i,40,j=>F[j].o<p*.8&&F[j].o>p/15).slice(0,3);if(K.length<3)return null;return{t:L('Welk land is het grootst?','Which country is the largest?'),goed:nm(i),o:PY.schud([i,...K].map(nm)),b2:'land:'+i,uit:[i,...K].sort((a,b)=>F[b].o-F[a].o).map(j=>`${nm(j)} ${GQ.getal(+F[j].o.toPrecision(3))} km²`).join(', ')}});
  T('wp','weetjes',()=>van(i=>F[i].p>1e5,i=>plus(i,1)),i=>{const o=GQ.maten(F[i].p,GQ.mens,2.6);return o.length<4?null:{t:L('Hoeveel mensen wonen er in ','How many people live in ')+zin(i)+'?',goed:GQ.mens(GQ.rond(F[i].p)),o,b2:'land:'+i,uit:''}});
  T('wx','weetjes',()=>van(i=>F[i].x?.length>3,i=>plus(i,1)),i=>F[i].x.slice(0,4).some(t=>!GQ.prodEn(t))?null:GQ.land(i,{t:L('Welk land verkoopt vooral ','Which country mainly exports ')+GQ.lijst(F[i].x.slice(0,4).map(t=>GQ.en()?GEOW.en[t]:t))+'?',b2:'land:'+i,uit:GQ.info(i)}));
  T('wd','weetjes',()=>van(i=>F[i].d,i=>plus(i,F[i].d.slice(1)===F[i].n.slice(0,2).toLowerCase()?0:1)),i=>GQ.land(i,{t:L('Welk land heeft het internetadres ','Which country uses the web address ')+F[i].d+'?',b2:'land:'+i,uit:GQ.info(i)}));
  T('wf','weetjes',()=>van(i=>F[i].t?.length>2&&A.filter(j=>F[j].t===F[i].t).length===1,i=>plus(i,i==='BE'||i==='DE'||i==='NL'?0:1)),i=>GQ.land(i,{t:L('Bij welk land hoort telefoonnummer ','Which country has the calling code ')+F[i].t+'?',b2:'land:'+i,uit:GQ.info(i)}));
  T('wr','weetjes',()=>van(()=>true),i=>({t:L('Aan welke kant van de weg rijden ze in ','On which side of the road do they drive in ')+zin(i)+'?',goed:F[i].w?L('Links','Left'):L('Rechts','Right'),o:[L('Links','Left'),L('Rechts','Right')],b2:'land:'+i,uit:''}));
  T('wb','weetjes',()=>van(i=>F[i].h&&!GQ.lek(F[i].h[0],i),i=>plus(i,1)),i=>({t:L('Wat is de hoogste berg van ','What is the highest mountain in ')+zin(i)+'?',goed:F[i].h[0],o:GQ.mix(F[i].h[0],GQ.af(i,8,j=>F[j].h&&F[j].h[0]!==F[i].h[0]).map(j=>F[j].h[0])),b2:'land:'+i,uit:`${F[i].h[0]}: ${GQ.getal(F[i].h[1])}`+L(' meter',' metres')}));
  T('wj','weetjes',()=>van(i=>F[i].j>1500&&/onafhankelijk/.test(F[i].jt),i=>plus(i,1)),i=>{const j=F[i].j,s=PY.schud(j>1900?[-34,-22,-12,9,17,26]:[-70,-45,-25,30,55,80]).map(d=>j+d).filter(y=>y<2020).slice(0,3);return{t:L('In welk jaar werd dit land onafhankelijk: ','In which year did this country become independent: ')+nm(i)+'?',goed:String(j),o:[j,...s].sort((a,b)=>a-b).map(String),b2:'land:'+i,uit:GQ.en()?'':GQ.kom(F[i].jt)}});
  T('wa','weetjes',()=>van(i=>F[i].i&&!/Google/.test(F[i].i)),i=>GQ.en()?null:GQ.land(i,{t:'Langs de weg: '+F[i].i+' Waar ben je?',f:j=>F[j].i,b2:'land:'+i,uit:GQ.info(i)}));
  for(const k in GQ.T)GQ.T[k].I=GQ.T[k].I();GQ.al=1},
 /* ---- kiezen ---- */
 inst(){const c=S.cs;return{cat:String(c.gc||'').split(',').filter(k=>GQ.CAT[k]),niv:GQ.NIV[c.gn]?+c.gn:0,geb:GQ.GEB[c.gw]?c.gw:'',n:[10,15,20,30].includes(+c.ga)?+c.ga:10}},
 poel(cat,niv,geb){const L=[];for(const[k,t]of Object.entries(GQ.T))if(cat==='*'||t.cat===cat)for(const[i,n,r]of t.I)if((!niv||n===niv)&&(!geb||String(r).split(' ').includes(geb)))L.push([k,i]);return L},
 op(){try{const L=JSON.parse(localStorage.getItem('jaspertv.geoop')||'[]');return Array.isArray(L)?L:[]}catch{return[]}},
 tel(){const s=GQ.inst(),op=new Set(GQ.op());let n=0,o=0;for(const c of s.cat.length?s.cat:Object.keys(GQ.CAT))for(const[k,i]of GQ.poel(c,s.niv,s.geb)){n++;if(op.has(k+i))o++}return[n,o]},
 /* kiest de vragen voor een spel: om de beurt uit elke categorie, en binnen een categorie steeds een andere soort */
 kies(n,min=1){const s=GQ.inst();if(n)s.n=n;const C=PY.schud(s.cat.length?s.cat:Object.keys(GQ.CAT)),op=GQ.op(),O=new Set(op),uit=[],nu=new Set();let vor='';
  for(let r=0;uit.length<s.n&&r<s.n*6;r++){const c=C[r%C.length],v=s.niv||Math.min(3,min+Math.floor(uit.length*3/s.n));let P=GQ.poel(c,v,s.geb).filter(q=>!nu.has(q[0]+q[1]));if(P.length<4&&r>=C.length)P=[...P,...GQ.poel(c,0,s.geb).filter(q=>!nu.has(q[0]+q[1]))];if(!P.length&&r>=C.length*2)P=GQ.poel(s.geb==='EU'||!s.geb?c:'landen',0,s.geb).filter(q=>!nu.has(q[0]+q[1]));if(!P.length)continue;
   let V=P.filter(q=>!O.has(q[0]+q[1]));if(!V.length){for(const q of P)O.delete(q[0]+q[1]);V=P}const K=[...new Set(V.map(q=>q[0]))],k=GQ.soortje(K.length>1?K.filter(x=>x!==vor):K),q=GQ.een(V.filter(x=>x[0]===k));nu.add(q[0]+q[1]);const x=GQ.vraag(...q);if(!x)continue;vor=k;uit.push(x);O.delete(q[0]+q[1]);O.add(q[0]+q[1])}
  try{localStorage.setItem('jaspertv.geoop',JSON.stringify([...O].slice(-9000)))}catch{}return uit},
 /* droge soorten komen minder vaak, zelf bedachte vragen vaker */
 soortje(K){const w=k=>'wd wf wj nm wp'.includes(k)?.25:k==='wr'?.5:/^(we|pv)$/.test(k)?3:1;let t=Math.random()*K.reduce((a,k)=>a+w(k),0);for(const k of K)if((t-=w(k))<=0)return k;return K.at(-1)},
 vraag(k,i){const t=GQ.T[k],q=t.q(i);if(!q)return null;q.cat=t.cat;if(!q.kaart&&(!q.o.includes(q.goed)||new Set(q.o).size!==q.o.length||q.o.some(x=>!x)||q.o.length<(k==='wr'?2:3)))return null;delete q.f;return q},
 /* ---- op de stream: kaarten worden één keer getekend en daarna hergebruikt ---- */
 doek(k,w,h,f){k+=TAAL.nu;if(GQ._k!==k){const c=GQ._d??=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));GQ._k=k}return GQ._d},
 /* de kaart ligt schuin op een lichttafel: boven iets smaller dan onder. Eén keer getekend en bewaard. */
 smal:f=>.84+.16*f,
 tafel(k,w,h,f){k+=TAAL.nu;if(GQ._tk!==k){const a=document.createElement('canvas'),c=GQ._t??=document.createElement('canvas');a.width=c.width=w*2;a.height=c.height=h*2;const g=a.getContext('2d'),x=c.getContext('2d');g.scale(2,2);f(g);for(let y=0;y<h*2;y++){const b=w*2*GQ.smal(y/(h*2));x.drawImage(a,0,y,w*2,1,w-b/2,y,b,1)}GQ._tk=k}return GQ._t},
 lichtbak(c,x,y,w,h){const m=x+w/2,z=GQ.smal(0)*w/2,P=(d,o=0)=>{const p=new Path2D();p.moveTo(m-z-d*.8,y-d+o);p.lineTo(m+z+d*.8,y-d+o);p.lineTo(m+w/2+d,y+h+d+o);p.lineTo(m-w/2-d,y+h+d+o);p.closePath();return p};c.save();c.lineJoin='round';c.fillStyle=c.strokeStyle='#070320';c.lineWidth=14;const o=P(10,20);c.fill(o);c.stroke(o);const g=MB.verloop(c,x,y,x+w,y+h,['#ff62d2','#8b5cff','#4fe3ff']),q=P(10);c.shadowColor='#4fe3ff';c.shadowBlur=36;c.strokeStyle=g;c.lineWidth=14;c.stroke(q);c.shadowBlur=0;c.fillStyle='#0d0830';c.fill(q);c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.stroke(P(12));c.restore()},
 weet(t,y,h){const X=PT.X,W=PT.W,n='Wist je dat?';PT.vak(X,y,W,h,'#ffd166',{r:24,vul:['#33265af5','#170d3af5']});CS.vlak(PT.M-92,y-16,184,34,17,'#3a2a14');PT.lijn(PT.M-92,y-16,184,34,17,'#ffd166',2);CS.txt(n,PT.M,y+2,20,'#ffe08a','center',700,160);PY.blok(t,X+30,y+20,W-60,h-26,30,'#fff',600)},
 plaatje(b,x,y,w,h){const c=CS.x;if(b.startsWith('vlag:')){const u=GK.vlag(b.slice(5)),p=GQ._v?.u===u?GQ._v:(GQ._v={u,i:Object.assign(new Image(),{src:u})}),i=p.i;if(i.complete&&i.naturalWidth){const s=Math.min(w/i.naturalWidth,h*1.25/i.naturalHeight);c.drawImage(i,x+w/2-i.naturalWidth*s/2,y+h/2-i.naturalHeight*s/2,i.naturalWidth*s,i.naturalHeight*s)}return}
  const q=GK.beeld(b);c.save();c.beginPath();c.roundRect(x,y,w,h,18);if(q.o.omtrek){c.fillStyle='#ffffff0d';c.fill()}c.clip();c.drawImage(GQ.doek(b,w*2,h*2,g=>{g.scale(2,2);GK.teken(g,w,h,GK.pas(q.v,w,h,q.o.omtrek?16:0),q.o)}),x,y,w,h);c.restore()}
};
PG.geo={n:'Geografiequiz',min:1,mod:1,meer:()=>GQ.kies(6,2),veilig(G){const d=G.d,q=d.q;return q.kaart?d.k.filter((x,i,L)=>(L.length>1?i<Math.ceil(L.length/2):x[2]<q.schaal)||x[2]===0).map(x=>x[0]):d.k.filter(x=>q.o[x[1]]===q.goed).map(x=>x[0])},u:'Landen, vlaggen, hoofdsteden en de wereldkaart. Kies zelf onderwerpen en niveau, elk spel heeft nieuwe vragen.',
 start(G){if(!GQ.klaar()||!GQ.al){GQ.laad().catch(()=>{});G.rn=0;return G.ga('laad',20,{plus:{}})}G.d={L:GQ.kies(),i:-1};G.rn=G.d.L.length;this.volgende(G)},
 volgende(G){const d=G.d;if(++d.i>=d.L.length)return G.eind();G.r=d.i+1;const q=d.L[d.i];G.ga('vraag',G.tijd(q.kaart?35:20),{q,k:[],plus:{},tt:{}})},
 door(G){const d=G.d;if(G.fase==='laad')return GQ.al?this.start(G):G.lobby();if(G.fase==='vraag'){const q=d.q;
   if(q.kaart){d.k=[...G.a].map(([u,p])=>[u,p,Math.max(0,GK.afstand(q.doel,p)-q.goed)]).sort((a,b)=>a[2]-b[2]);d.k.forEach(([u,,a],i)=>G.punt(u,(a===0?100:Math.max(0,Math.round(9*Math.exp(-a/q.schaal))*10))+(i===0&&a>0&&a<q.schaal*2?10:0)))}
   else{for(const[u,i]of G.a)if(q.o[i]===q.goed)G.punt(u,50+Math.round(5*(d.tt[u]||0))*10);d.k=[...G.a]}return G.ga('uit',q.kaart?10:8)}this.volgende(G)},
 wie:G=>G.fase==='vraag'?G.actief():null,
 in(G,p,v){if(G.fase!=='vraag'||G.a.has(p.id))return;const q=G.d.q;if(q.kaart){if(Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)&&Math.abs(v[0])<=180&&Math.abs(v[1])<=85)G.a.set(p.id,v);return}if(q.o[v]!==undefined){G.d.tt[p.id]=G.rest()/G.duur;G.a.set(p.id,v)}},
 scherm(G,p){const d=G.d,q=d.q;if(G.fase==='laad')return{k:'wacht',kop:'De vragen worden klaargezet'};if(G.fase==='vraag'){if(G.a.has(p.id))return G.klaarS();if(q.kaart)return{k:'kaart',kop:q.t,tx:q.big,v:q.v,sub:q.sub};return{k:'keuze',kl:1,kop:GQ.CAT[q.cat],tx:q.t,b:q.b,vl:q.vl,o:q.o.map((t,i)=>({i,t}))}}
  const r=d.k.find(x=>x[0]===p.id);if(q.kaart)return{k:'wacht',kop:!r?'Geen prik gezet':r[2]===0?'Precies goed!':'Zo ver zat je ernaast',tx:r&&r[2]?PG.geo.km(r[2]):'',plus:d.plus[p.id]||0};const g=r&&q.o[r[1]]===q.goed;return{k:'wacht',kop:g?'Goed!':'Helaas, het was',tx:g?'':q.vl?GQ.al?GQ.nm(q.goed):'':q.goed,b:!g&&q.vl?'vlag:'+q.goed:undefined,plus:d.plus[p.id]||0}},
 km:a=>(a<10?Math.max(.1,a).toFixed(1).replace('.',GQ.en()?'.':','):GQ.getal(Math.round(a)))+' km',
 teken(G){const d=G.d,q=d.q,uit=G.fase==='uit',c=CS.x,m=PT.M,X=PT.X,W=PT.W;if(G.fase==='laad')return CS.txt('De vragen worden klaargezet',m,440,36,'#fff','center',700);if(!GQ.klaar()||!GQ.al){GQ.laad().catch(()=>{});return}
  const label=y=>{const t=TL(GQ.CAT[q.cat]);c.font=CS.font(700,21);const w=Math.min(360,c.measureText(t).width+48);CS.vlak(m-w/2,y,w,34,17,'#1b1450');PT.lijn(m-w/2,y,w,34,17,'#4fe3ff',2);CS.txt(t,m,y+18,21,'#dff8ff','center',700,w-30)};
  if(q.kaart){PT.vak(X+90,164,W-180,116,uit?'#ffd166':'#4fe3ff',{r:24,vul:['#1b1450f5','#0d0830f5']});label(149);PY.blok(q.t,X+110,186,W-220,28,22,'#d9d4ff',600);PY.blok(q.big,X+110,212,W-220,62,46,uit?'#ffe08a':'#fff',800);
   const h=uit?420:470,y0=306,M=GK.pas(q.v,W,h,4),T=GQ.tafel([q.doel,q.v,uit,h].join(),W,h,g=>GK.teken(g,W,h,M,{sub:q.sub,licht:uit&&!q.doel.startsWith('punt:')?[[q.doel,GK.K.goed]]:[]}));GQ.lichtbak(c,X,y0,W,h);c.drawImage(T,X,y0,W,h);
   const pl=(a,b)=>{const[x,y]=GK.plek(M,W,h,a,b);return x<-20||x>W+20||y<0||y>h?null:[m+(x-W/2)*GQ.smal(y/h),y0+y]};
   if(uit){if(q.doel.startsWith('punt:')){const P=pl(...q.doel.slice(5).split(',').map(Number));if(P)for(const[r,k]of[[13,'#fff'],[10,'#1f8a55'],[4,'#fff']]){c.beginPath();c.arc(...P,r,0,7);c.fillStyle=k;c.fill()}}
    const Z=[];[...d.k].reverse().forEach(([u,p])=>{const P=pl(...p);if(!P)return;GK.speld(c,...P,G.kleur(u),1.35);c.font=CS.font(700,17);const n=G.naam(u),w=Math.min(130,c.measureText(n).width)+18;let y=P[1]-66;while(y>y0&&Z.some(([a,b,e])=>Math.abs(a-P[0])<(e+w)/2&&Math.abs(b-y)<26))y-=27;Z.push([P[0],y,w]);CS.vlak(P[0]-w/2,y,w,25,8,'#120b36e6');PT.lijn(P[0]-w/2,y,w,25,8,G.kleur(u),1.5);PY.tx(n,P[0],y+13,17,'#fff','center',700,130)});
    d.k.slice(0,6).forEach(([u,,a],i)=>{const x=X+i%3*286,y=764+(i/3|0)*60;PT.vak(x,y,270,48,i?'#6d5fc0':'#ffd166',{r:16,d:5,m:2.5});CS.vlak(x+12,y+15,18,18,9,G.kleur(u));PY.tx(G.naam(u),x+40,y+25,20,'#fff','left',700,115);a===0?CS.txt('Raak!',x+256,y+25,20,'#8dff9a','right',800):PY.tx(this.km(a),x+256,y+25,20,'#ffe08a','right',700)});if(!d.k.length)CS.txt('Niemand zette een speld',m,810,28,'#d9d4ff','center',600);if(q.uit)GQ.weet(q.uit,896,108);return}
   return PT.rij(G,G.actief())}
  const b=q.b||(uit?q.b2:''),wt=uit&&q.uit;PT.vraag(q.t,166,b?108:128,b?36:42);label(150);if(b){const y=292,h=258;if(!b.startsWith('vlag:')){PT.vak(X+170,y,W-340,h,'#b57bff',{r:24,d:8});GQ.plaatje(b,X+182,y+12,W-364,h-24)}else{PT.vak(m-180,y,360,h,'#b57bff',{r:24,d:8});GQ.plaatje(b,m-160,y+14,320,h-28)}}
  const oy=b?572:322,hv=b?102:206,ST=b?118:226;
  q.o.forEach((t,i)=>{const w=410,x=X+i%2*430,y=oy+(i>>1)*ST,goed=t===q.goed,L=uit&&!b?d.k.filter(r=>r[1]===i).map(r=>r[0]):[];PT.antw(G,i,q.vl?'':t,x,y,w,hv,{uit,goed,m:b?28:36,L});if(q.vl){const u=GK.vlag(t),im=((GQ._w??={})[u]??=Object.assign(new Image(),{src:u})),z=L.length?130:190;c.globalAlpha=(uit&&!goed?.5:1)*PT.op(G,i);if(im.complete&&im.naturalWidth)c.drawImage(im,x+w/2+12-z/2,y+(L.length?hv-52:hv)/2-z/2,z,z);c.globalAlpha=1}else if(uit&&b){const n=d.k.filter(r=>r[1]===i).length;if(n&&!goed)PY.tx(n,x+w-34,y+hv/2,26,'#fff','center',700)}});
  wt?GQ.weet(q.uit,836,150):PT.rij(G,G.actief())}
};
