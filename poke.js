/* Pokémon Emerald op de stream: team, kaart en stand. Alles wordt gelezen uit het spel dat hier draait:
   de cijfers uit een momentopname van het geheugen, de plaatjes uit het spelbestand van de streamer zelf. Er staat niets daarvan op de site. */
"use strict";
const PK={
 VAK:['pteam','pkaart','ptel'],toon:()=>!!(S.pk&&S.cs.on&&S.scene==='game'),
 /* ==== het spelbestand ==== */
 lz(u,a){if(u[a]!==0x10)return null;const n=u[a+1]|u[a+2]<<8|u[a+3]<<16;if(!n||n>65536)return null;const o=new Uint8Array(n);let p=a+4,q=0;while(q<n){const f=u[p++];for(let i=7;i>=0&&q<n;i--){if(f>>i&1){const b=u[p++],c=u[p++],l=(b>>4)+3,d=((b&15)<<8|c)+1;if(d>q)return null;for(let k=0;k<l&&q<n;k++,q++)o[q]=o[q-d]}else o[q++]=u[p++]}}return o},
 kleur(u,a,i){const v=u[a+2*i]|u[a+2*i+1]<<8,x=s=>Math.round((v>>s&31)*255/31);return[x(0),x(5),x(10)]},
 doek(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);f(d.data);x.putImageData(d,0,0);return c.toDataURL('image/png')},
 letters:(()=>{const m={0:' ',0x1B:'é',0xAB:'!',0xAC:'?',0xAD:'.',0xAE:'-',0xB0:'…',0xB1:'“',0xB2:'”',0xB3:'‘',0xB4:'’',0xB5:'♂',0xB6:'♀',0xB8:',',0xBA:'/',0xF1:'Ä',0xF2:'Ö',0xF3:'Ü',0xF4:'ä',0xF5:'ö',0xF6:'ü',0x01:'À',0x05:'È',0x06:'É',0x14:'Ñ',0x16:'à',0x17:'á',0x19:'ç',0x1A:'è',0x1C:'ê',0x23:'ó',0x27:'ú',0x29:'ñ',0x6F:'í'};for(let i=0;i<10;i++)m[0xA1+i]=String(i);for(let i=0;i<26;i++){m[0xBB+i]=String.fromCharCode(65+i);m[0xD5+i]=String.fromCharCode(97+i)}return m})(),
 tekst(u,a,n){let s='';for(let i=0;i<n&&u[a+i]!==0xFF;i++)s+=PK.letters[u[a+i]]||'';return s.trim()},
 maak(u){if(String.fromCharCode(...u.subarray(0xAC,0xAF))!=='BPE')return null;return new PK.Lezer(u)},
 Lezer:class{
  constructor(u){this.u=u;this.d=new DataView(u.buffer,u.byteOffset,u.byteLength);this.pl=new Map();this.goed=false;const h=i=>this.wijs(0x100+i);this.voor=h(0x28);this.pal=h(0x30);this.glim=h(0x34);try{this.zoekKaart()}catch(e){console.warn('kaart',e)}}
  /* adres in het spelbestand, of 0 als het geen geldig adres is */
  wijs(a){return a>=0&&a+4<=this.u.length?this.plek(this.d.getUint32(a,true)):0}
  plek(v){return v>=0x8000000&&v-0x8000000<this.u.length?v-0x8000000:0}
  zoekKaart(){const u=this.u,d=this.d,E=[[4,11,1,1],[4,9,1,1],[2,14,1,1]];let a=0;const past=i=>E.every((e,k)=>e.every((v,j)=>u[i+8*k+j]===v)&&this.wijs(i+8*k+4));if(past(0x5A147C))a=0x5A147C;else for(let i=0x400000;i<Math.min(u.length,0x1000000)-24;i+=4)if(u[i]===4&&u[i+1]===11&&past(i)){a=i;break}if(!a)return;
   /* de tekening van de kaart staat vlak voor de lijst met plaatsen */
   for(let i=a-4;i>a-0x2000;i-=4){if(d.getUint32(i,true)!==0x100010)continue;const t=PK.lz(u,i),g=i-0xD64,T=PK.lz(u,g);if(!t||!T||T.length<64*64)continue;const p=i-0xDA4,K=[...Array(32)].map((_,k)=>PK.kleur(u,p,k));
    this.kaart=PK.doek(240,144,D=>{for(let y=0;y<144;y++)for(let x=0;x<240;x++){const Y=y+8,b=t[(Y>>3)*64+(x>>3)],v=T[b*64+(Y&7)*8+(x&7)]||0,c=K[v>=0x70?v-0x70:v]||K[0],o=(y*240+x)*4;D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}});this.plaatsen=a;break}}
  plaatje(s,glim){const k=s+(glim?'g':'');if(this.pl.has(k))return this.pl.get(k);let r='';try{const a=this.wijs(this.voor+8*s),b=this.wijs((glim?this.glim:this.pal)+8*s),t=a&&PK.lz(this.u,a),p=b&&PK.lz(this.u,b);if(t&&p&&t.length>=2048)r=PK.doek(64,64,D=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){const q=t[((y>>3)*8+(x>>3))*32+(y&7)*4+((x&7)>>1)],v=x&1?q>>4:q&15,o=(y*64+x)*4;if(v){const c=PK.kleur(p,0,v);D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2];D[o+3]=255}}})}catch(e){console.warn('plaatje',s,e)}this.pl.set(k,r);return r}
  /* st: momentopname van de emulator (mGBA). Geeft null als het spel nog niet geladen is */
  lees(st){/* RetroArch-verpakking: blokken met naam en lengte; het geheugen zit in MEM */if(st[0]===0x52&&st[1]===0x41&&st[6]===0x45){const d=new DataView(st.buffer,st.byteOffset,st.byteLength);for(let p=8;p+8<=st.length;){const l=d.getUint32(p+4,true);if(st[p]===0x4D&&st[p+1]===0x45&&st[p+2]===0x4D){st=st.subarray(p+8,p+8+l);break}p+=8+(l+7&~7)}}
   if(st.length<0x61000)return null;const iw=0x19000,ew=0x21000,d=new DataView(st.buffer,st.byteOffset,st.byteLength),
    W=a=>{const o=a>=0x2000000&&a<0x2040000?ew+a-0x2000000:a>=0x3000000&&a<0x3008000?iw+a-0x3000000:-1;return o},b1=W(d.getUint32(W(0x3005D8C),true)),b2=W(d.getUint32(W(0x3005D90),true));if(b1<ew||b2<ew||b1+0x3D88>st.length||b2+0xF2C>st.length)return null;
   const n=st[W(0x20244E9)],team=[];if(n>6)return null;let vol=0,ko=0;
   for(let i=0;i<n;i++){const a=W(0x20244EC)+100*i,pid=d.getUint32(a,true),ot=d.getUint32(a+4,true),x=(pid^ot)>>>0,w=[];let som=0;for(let k=0;k<12;k++){const v=(d.getUint32(a+32+4*k,true)^x)>>>0;w.push(v);som+=(v&0xFFFF)+(v>>>16)}/* klopt de controlesom niet, dan schrijft het spel er net in: volgende keer beter */if((som&0xFFFF)!==d.getUint16(a+28,true))return false;
    const s=w[3*PK.VOLG[pid%24]]&0xFFFF;if(!s)continue;const ei=!!(st[a+19]&4),glim=((ot>>>16)^(ot&0xFFFF)^(pid>>>16)^(pid&0xFFFF))<8;let q=s;if(ei)q=412;else if(s===201){const l=((pid>>>18&0xC0)|(pid>>>12&0x30)|(pid>>>6&0xC)|(pid&3))%28;if(l)q=412+l}
    const hp=d.getUint16(a+86,true),mx=d.getUint16(a+88,true);if(!ei){vol++;if(!hp)ko++}team.push({s:q,p:this.plaatje(q,glim&&!ei),n:ei?'':PK.tekst(st,a+8,10),lv:st[a+84],hp,mx,st:d.getUint32(a+80,true)?1:0,ei:ei?1:0,g:glim&&!ei?1:0})}
   const vlag=i=>st[b1+0x1270+(i>>3)]>>(i&7)&1;let bd=0;for(let i=0;i<8;i++)if(vlag(0x867+i))bd|=1<<i;const tel=(d.getUint32(b1+0x159C+44,true)^d.getUint32(b2+0xAC,true))>>>0;let dex=0;for(let i=0;i<52;i++)for(let v=st[b2+0x28+i];v;v&=v-1)dex++;
   return{team,bd,vang:tel<100000?tel:0,dex,plek:this.waar(st,d,W,b1),wipe:vol>0&&ko===vol,leeft:vol>0&&ko<vol}}
  /* dezelfde rekenregels als de kaart in het spel zelf */
  waar(st,d,W,b1){if(!this.plaatsen)return null;const u=this.u,h=W(0x2037318),soort=st[h+0x17],lay=this.plek(d.getUint32(h,true));if(!lay)return null;let sec=st[h+0x14],x=d.getInt16(b1,true),y=d.getInt16(b1+2,true),L=lay,kaartSec=sec;
   const kop=a=>{const g=st[a],m=st[a+1],q=this.wijs(0x486578+4*g);const r=q&&this.wijs(q+4*m);return r&&this.wijs(r)?{L:this.wijs(r),sec:u[r+0x14],x:d.getInt16(a+4,true),y:d.getInt16(a+6,true)}:null},E=s=>this.plaatsen+8*s,ok=s=>s<213&&u[E(s)+2]>0;
   if(soort===4||soort===7||soort===8||soort===9){const dyn=soort===9||!ok(sec),k=soort===8||soort===9||st[h+0x1A]&2?kop(b1+(dyn?0x14:0x24)):null;if(k&&ok(k.sec)){L=k.L;x=k.x;y=k.y;if(soort!==8||dyn)kaartSec=k.sec}else{x=y=0}}
   if(!ok(kaartSec))return null;const e=E(kaartSec),w=u[e+2],hh=u[e+3],br=this.d.getInt32(L,true),ho=this.d.getInt32(L+4,true),x0=x,px=d.getInt16(b1,true),py=d.getInt16(b1+2,true),deel=(v,m,k)=>Math.max(0,Math.min(k-1,Math.floor(v/Math.max(1,Math.floor(m/k)))));x=deel(x,br,w);y=deel(y,ho,hh);
   if(kaartSec===29&&y)x=0;if(kaartSec===41||kaartSec===51){x=(px>32)+(px>51);y=(py>37)+(py>56)}if(kaartSec===36)x=(x0>14)+(x0>28)+(x0>54);
   const naam=s=>{const a=s<213?this.wijs(E(s)+4):0;return a?PK.tekst(u,a,20):''};return{x:u[e]+x+1,y:u[e+1]+y+2,n:naam(sec)||naam(kaartSec)}}
 },
 /* plek van het eerste blok (de soort) per volgorde; de volgorde hangt af van het nummer van de Pokémon */
 VOLG:[0,0,0,0,0,0,1,1,2,3,2,3,1,1,2,3,2,3,1,1,2,3,2,3],
 /* ==== bijhouden: één keer per seconde, alleen in het streamvenster ==== */
 tik(g){const n=performance.now();if(!g.pk||n-(g.pkT||0)<1000)return;g.pkT=n;let v;try{v=g.pk.lees(g.m.staatUit())}catch(e){if(!g.pkF)console.warn('Pokémon lezen',e);g.pkF=1;return}if(!v)return;
  const w=S.cs.wipe??={};if(v.leeft)g.pkL=true;if(v.wipe&&g.pkL){g.pkL=false;w[g.h]=(w[g.h]||0)+1;if(S.x.ban)banner(TL('Hele team verslagen'),'var(--gold)')}
  const o={h:g.h,team:v.team,bd:v.bd,vang:v.vang,dex:v.dex,plek:v.plek,k:g.pk.kaart||''};if(!v.plek&&S.pk?.h===g.h)o.plek=S.pk.plek;const j=JSON.stringify(o)+w[g.h];if(j===g.pkJ&&S.pk)return;g.pkJ=j;const eerst=!S.pk;S.pk=o;save();PK.teken();if(eerst){CS.klas();layers()}},
 wipes:()=>S.cs.wipe?.[S.pk?.h]||0,
 bouw(t){const d=el('div','pk-'+t);if(t==='pkaart'){const k=el('div','pkk'),g=el('img');g.alt='';k.append(g,el('i'));d.append(k,el('span'))}return d},
 teken(){if(!nodes.pteam)return;for(const k of PK.VAK)place(item(k));const v=S.pk;PK.ui();if(!v)return;const j=JSON.stringify([v,PK.wipes(),S.taal]);if(j===PK.j)return;PK.j=j;
  nodes.pteam.firstChild.replaceChildren(...v.team.map(q=>{const d=el('div','pkm'+(!q.ei&&!q.hp?' ko':'')),t=el('div'),g=el('img'),b=el('div','pkb'),f=q.mx?q.hp/q.mx:0,i=el('i');g.alt='';if(q.p)g.src=q.p;else g.hidden=true;const n=el('b','',q.ei?TL('Ei'):q.n);if(!q.ei)n.dataset.eigen='';t.append(n);if(!q.ei){t.append(el('span','',TL('Lv')+' '+q.lv));i.style.width=Math.max(f?4:0,100*f)+'%';i.className=f>.5?'':f>.2?'half':'laag';b.append(i);t.append(b)}d.append(g,t);return d}));
  const K=nodes.pkaart.firstChild,g=K.querySelector('img'),m=K.querySelector('i');if(g.dataset.k!==v.h&&v.k){g.dataset.k=v.h;g.src=v.k}m.hidden=!v.plek;if(v.plek){m.style.left=(v.plek.x*8+4)/2.4+'%';m.style.top=(v.plek.y*8+4-8)/1.44+'%'}const s=K.querySelector('span');s.dataset.eigen='';s.textContent=v.plek?.n||'';
  const vak=(t,n,x)=>{const d=el('div');d.append(el('b','',n),el('span','',TL(t)));if(x)d.append(x);return d},pr=el('em');for(let i=0;i<8;i++)pr.append(el('i',v.bd>>i&1?'ja':''));nodes.ptel.firstChild.replaceChildren(vak('Badges',[...Array(8)].filter((_,i)=>v.bd>>i&1).length,pr),vak('Gevangen',v.vang),vak('Pokédex',v.dex),vak('Wipes',PK.wipes()))},
 /* bediening in het paneel, bij het lopende spel */
 ui(){const h=$('pk-in');if(!h||KIJK)return;const aan=PK.toon();h.hidden=!aan;if(!aan)return;if(!h.firstChild){const r=el('div','pkw'),n=el('b'),k=(t,d,l)=>{const b=el('button','',t);b.type='button';b.setAttribute('aria-label',l);b.onclick=()=>{b.blur();const w=S.cs.wipe??={};w[S.pk.h]=Math.max(0,(w[S.pk.h]||0)+d);save();PK.teken()};return b};h.append(el('h3','','Pokémon op je stream'));for(const[id,t]of[['pteam','Team tonen'],['pkaart','Kaart tonen'],['ptel','Badges, vangsten en wipes tonen']]){const l=el('label','ck'),i=el('input');i.type='checkbox';i.dataset.v=id;i.onchange=()=>{W(item(id)).off=!i.checked;place(item(id));layers();save()};l.append(i,el('span','',t));h.append(l)}r.append(el('span','','Wipes'),k('−1',-1,'Eén wipe eraf'),n,k('+1',1,'Eén wipe erbij'));h.append(r,el('p','note','Dit gaat vanzelf mee met het spel. Een wipe telt als al je Pokémon verslagen zijn; oude wipes tel je hier zelf bij. Verplaatsen en vergroten doe je in de editor.'))}
  for(const i of h.querySelectorAll('input'))i.checked=!P(item(i.dataset.v)).off;h.querySelector('.pkw b').textContent=PK.wipes()}
};
