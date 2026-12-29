/* De wereldkaart van de geografiequiz: tekenen, inzoomen, aanwijzen en afstanden. Werkt op de stream en op de telefoon.
   Een beeld is een korte tekst: land:FR, omtrek:FR, nat:r-nile, sub:US-texas, punt:4.9,52.4. De vormen (geovormen.js) komen pas als ze nodig zijn. */
"use strict";
const GK={
 K:{zee:'#0f1740',land:'#373478',rand:'#6f69c4',uit:'#ff62d2',goed:'#3ddc84',water:'#4fe3ff'},
 VAK:{EU:[-13,35,43,69],AS:[25,-9,146,54],AF:[-19,-35,52,37.5],NA:[-126,7,-58,58],ZA:[-83,-55,-33,13],OC:[111,-46,182,4],W:[-168,-55,179,76]},
 mx:l=>(l+180)/360,my(b){const f=Math.max(-85,Math.min(85,b))*Math.PI/180;return(1-Math.log(Math.tan(Math.PI/4+f/2))/Math.PI)/2},
 ux:x=>x*360-180,uy:y=>Math.atan(Math.sinh(Math.PI*(1-2*y)))*180/Math.PI,
 /* laadt één keer; bij een fout kan het later opnieuw */
 haal(f){return(GK._h??={})[f]??=new Promise((ok,nee)=>{const s=document.createElement('script'),v=[...document.scripts].map(x=>/\?v=\d+/.exec(x.src)?.[0]).find(Boolean)||'';s.src=f+v;s.onload=ok;s.onerror=()=>{delete GK._h[f];s.remove();nee(Error(f))};document.head.append(s)})},
 laad:()=>GK.haal('geovormen.js'),
 klaar:()=>typeof GEOV!=='undefined',
 /* rij uit het bestand wordt een vorm in kaartmaat 0..1 */
 vorm(s){const F=GK._f??=new Map();if(F.has(s))return F.get(s);const[k,...r]=s.split(':'),i=r.join(':');let rij,q=100,open=false,t='';if(k==='land'||k==='omtrek')rij=GEOV.land[i];else if(k==='sub'){rij=GEOV.sub[i.slice(0,2)]?.[i]?.slice(4);q=200}else if(k==='nat'){const n=GEOV.nat[i];t=n?.[0];rij=n?.slice(4);q=50;open=t==='rivier'}
  if(!rij){F.set(s,null);return null}const p=new Path2D(),R=[];for(const g of rij[2]){let x=0,y=0;const P=[];for(let j=0;j<g.length;j+=2){x+=g[j];y+=g[j+1];const X=GK.mx(x/q),Y=GK.my(y/q);P.push(X,Y);j?p.lineTo(X,Y):p.moveTo(X,Y)}if(!open)p.closePath();R.push(P)}
  const f={b:rij[0],c:rij[1],p,R,open,t};F.set(s,f);return f},
 /* bij uitzoomen is een grovere vorm genoeg: puntjes die dichter dan een halve pixel bij elkaar liggen vallen weg */
 pad(f,k){const e=k<1000?5e-4:k<3500?15e-5:0;if(!e||f.open)return f.p;const G=f.g??={};if(G[e])return G[e];const p=new Path2D(),q=e*e;for(const r of f.R){const n=r.length;if(n<14){for(let i=0;i<n;i+=2)i?p.lineTo(r[i],r[i+1]):p.moveTo(r[i],r[i+1]);p.closePath();continue}let x=r[0],y=r[1];p.moveTo(x,y);for(let i=2;i<n;i+=2)if((r[i]-x)**2+(r[i+1]-y)**2>q||i===n-2){x=r[i];y=r[i+1];p.lineTo(x,y)}p.closePath()}return G[e]=p},
 binnen(f,x,y){let c=false;for(const r of f.R)for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)if((r[i+1]>y)!==(r[j+1]>y)&&x<(r[j]-r[i])*(y-r[i+1])/(r[j+1]-r[i+1])+r[i])c=!c;return c},
 km(a,b){const r=Math.PI/180,x=Math.sin((b[1]-a[1])*r/2),y=Math.sin((b[0]-a[0])*r/2);return 12742*Math.asin(Math.min(1,Math.sqrt(x*x+Math.cos(a[1]*r)*Math.cos(b[1]*r)*y*y)))},
 /* afstand in kilometers van een prik tot het doel; binnen een gebied is dat nul */
 afstand(s,p){if(s.startsWith('punt:'))return GK.km(s.slice(5).split(',').map(Number),p);const f=GK.vorm(s);if(!f)return 99999;if(!f.R.length)return GK.km(f.c,p);const x=GK.mx(p[0]),y=GK.my(p[1]);if(!f.open&&GK.binnen(f,x,y))return 0;let m=9,b=null;for(const r of f.R){const n=r.length;for(let i=f.open?2:0;i<n;i+=2){const h=i?i-2:n-2,ax=r[h],ay=r[h+1],bx=r[i]-ax,by=r[i+1]-ay,l=bx*bx+by*by,t=l?Math.max(0,Math.min(1,((x-ax)*bx+(y-ay)*by)/l)):0,u=ax+t*bx,v=ay+t*by,d=(u-x)**2+(v-y)**2;if(d<m){m=d;b=[u,v]}}}return GK.km([GK.ux(b[0]),GK.uy(b[1])],p)},
 /* het stuk kaart dat bij een beeld hoort: ruim genoeg om de omgeving te herkennen */
 uitsnede(s){const[k,i]=s.split(':');if(k==='punt'){const[x,y,w=22]=i.split(',').map(Number);return[x-w,Math.max(-60,y-w*.5),x+w,Math.min(78,y+w*.5)]}const f=GK.vorm(s);if(!f)return GK.VAK.W;const b=f.b,w=b[2]-b[0],h=b[3]-b[1],x=(b[0]+b[2])/2,y=(b[1]+b[3])/2;if(k==='omtrek')return[b[0]-w*.06,b[1]-h*.06,b[2]+w*.06,b[3]+h*.06];if(k==='sub')return GK.met(GK.landVak(i.slice(0,2)),b);const W=Math.max(k==='nat'?26:20,w*2.2)/2,H=Math.max(k==='nat'?14:11,h*2)/2;return[Math.max(-172,x-W),Math.max(-60,y-H),Math.min(190,x+W),Math.min(79,y+H)]},
 /* vergroot een uitsnede zodat het doel er ook echt op staat */
 met:(v,b,m=2)=>b[0]>=v[0]&&b[1]>=v[1]&&b[2]<=v[2]&&b[3]<=v[3]?v:[Math.min(v[0],b[0]-m),Math.min(v[1],b[1]-m),Math.max(v[2],b[2]+m),Math.max(v[3],b[3]+m)],
 landVak(l){const V={US:[-127,23,-65,51],CA:[-142,41,-51,75],NL:[3.2,50.7,7.3,53.6],FR:[-5.5,41,10,51.4],ES:[-10,35.6,4.8,44]};if(V[l])return V[l];const b=GK.vorm('land:'+l).b,w=(b[2]-b[0])*.05,h=(b[3]-b[1])*.05;return[b[0]-w,b[1]-h,b[2]+w,b[3]+h]},
 /* past een stuk kaart in een vak: middelpunt en schaal */
 pas(v,w,h,p=10){const a=GK.mx(v[0]),b=GK.mx(v[2]),c=GK.my(v[3]),d=GK.my(v[1]);return{x:(a+b)/2,y:(c+d)/2,k:Math.min((w-2*p)/(b-a),(h-2*p)/(d-c))}},
 plek:(m,w,h,l,b)=>[(GK.mx(l)-m.x)*m.k+w/2,(GK.my(b)-m.y)*m.k+h/2],
 /* o: {licht:[[beeld,kleur]], sub:'US', omtrek:1}. Tekent in een vak van w bij h vanaf 0,0 */
 teken(c,w,h,m,o={}){const L=o.licht||[],vol=(f,vul,rand,d)=>{const p=GK.pad(f,m.k);c.beginPath();if(f.open){c.strokeStyle=vul;c.lineWidth=Math.max(d*2.2,4)/m.k*(o.z||1);c.lineCap=c.lineJoin='round';c.stroke(p);return}if(vul){c.fillStyle=vul;c.fill(p,'evenodd')}if(rand){c.strokeStyle=rand;c.lineWidth=d/m.k*(o.z||1);c.lineJoin='round';c.stroke(p)}};
  c.save();c.beginPath();c.rect(0,0,w,h);c.clip();if(!o.omtrek){c.fillStyle=GK.K.zee;c.fillRect(0,0,w,h)}
  for(const s of[-1,0,1]){const x0=(m.x-s)-w/2/m.k,x1=(m.x-s)+w/2/m.k;if(x1<0||x0>1)continue;const y0=m.y-h/2/m.k,y1=m.y+h/2/m.k;c.save();c.translate(w/2,h/2);c.scale(m.k,m.k);c.translate(-m.x+s,-m.y);
   const zie=f=>{const b=f.b;return!(GK.mx(b[2])<x0||GK.mx(b[0])>x1||GK.my(b[1])<y0||GK.my(b[3])>y1)};
   if(!o.omtrek){for(const i in GEOV.land){const f=GK.vorm('land:'+i);if(f&&(zie(f)||'US FR RU NZ ES NO'.includes(i)))vol(f,GK.K.land,GK.K.rand,1)}
    if(m.k>1500)for(const i in GEOV.nat){if(GEOV.nat[i][0]!=='meer')continue;const f=GK.vorm('nat:'+i);if(zie(f))vol(f,GK.K.zee,null,0)}
    if(o.sub)for(const i in GEOV.sub[o.sub])vol(GK.vorm('sub:'+i),'#45419a','#8d87e0',1.2)}
   for(const[b,k]of L){const f=b.startsWith('punt:')?null:GK.vorm(b);if(f&&(f.R.length))vol(f,k,'#fff',f.t==='zee'?0.01:1.6)}c.restore()}
  c.restore();for(const[b,k]of L){let p=null;if(b.startsWith('punt:'))p=b.slice(5).split(',').map(Number);else{const f=GK.vorm(b);if(f&&!f.R.length)p=f.c;else if(f&&!f.open&&b.startsWith('land:')&&!o.omtrek&&Math.max(f.b[2]-f.b[0],f.b[3]-f.b[1])/360*m.k<14){const[x,y]=GK.plek(m,w,h,...f.c);c.beginPath();c.arc(x,y,17*(o.z||1),0,7);c.strokeStyle=k;c.lineWidth=4*(o.z||1);c.stroke()}}if(p)GK.speld(c,...GK.plek(m,w,h,p[0],p[1]),k,(o.z||1)*1.2)}},
 speld(c,x,y,k,z=1){c.save();c.translate(x,y);c.scale(z,z);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-4,-9,-10,-13,-10,-20);c.arc(0,-20,10,Math.PI,0);c.bezierCurveTo(10,-13,4,-9,0,0);c.fillStyle=k;c.fill();c.lineWidth=2.4;c.strokeStyle='#fff';c.stroke();c.beginPath();c.arc(0,-20,3.6,0,7);c.fillStyle='#fff';c.fill();c.restore()},
 beeld(s){return{v:GK.uitsnede(s),o:{licht:[[s,GK.K.uit]],omtrek:s.startsWith('omtrek:'),sub:s.startsWith('sub:')?s.slice(4,6):s.startsWith('punt:')&&s.endsWith('.0')?'NL':null}}},
 vlag:i=>'vlaggen/'+[...i].map(c=>(0x1f1e6+c.charCodeAt(0)-65).toString(16)).join('-')+'.svg',
 /* de kaart op de telefoon: slepen, knijpen, scrollen, knoppen en een speld zetten. prik krijgt lengte en breedte */
 Kaart(vak,v,o,prik){const c=document.createElement('canvas'),x=c.getContext('2d');vak.append(c);let w=0,h=0,m=null,P=new Map(),s0=null,ver=false,af=0,pin=null,d0=0;const min=()=>Math.max(w,h*.9)*.95;
  /* tijdens slepen en zoomen schuift een bewaard, wat groter plaatje mee; staat de kaart even stil, dan wordt hij weer scherp getekend */
  const RU=1.35;let ks=0;let kb=null,km=null,kw='',kt=0;const scherp=()=>{const r=c.width/w;kb??=document.createElement('canvas');kb.width=c.width*RU;kb.height=c.height*RU;const g=kb.getContext('2d');g.setTransform(r,0,0,r,0,0);GK.teken(g,w*RU,h*RU,m,o);km={...m};kw=w+'x'+h;ks=performance.now()};
  const tek=()=>{if(af)return;af=requestAnimationFrame(()=>{af=0;if(!w)return;if(!km||kw!==w+'x'+h)scherp();else if(km.x!==m.x||km.y!==m.y||km.k!==m.k){clearTimeout(kt);kt=setTimeout(()=>{if(!w)return;scherp();tek()},180)}/* ver gesleept: het bewaarde stuk is op, dus even bijtekenen */{const f=m.k/km.k;let dx=km.x-m.x;dx-=Math.round(dx);const X=w*(RU*f-1)/2,Y=h*(RU*f-1)/2;if((Math.abs(dx*m.k)>X+w*.12||Math.abs((km.y-m.y)*m.k)>Y+h*.12||f>3)&&performance.now()-ks>350)scherp()}const r=c.width/w,f=m.k/km.k;let dx=km.x-m.x;dx-=Math.round(dx);x.setTransform(r,0,0,r,0,0);x.fillStyle=GK.K.zee;x.fillRect(0,0,w,h);const W=w*RU*f,H=h*RU*f;x.drawImage(kb,w/2+dx*m.k-W/2,h/2+(km.y-m.y)*m.k-H/2,W,H);if(pin)GK.speld(x,...GK.plek(m,w,h,...pin),'#ff62d2',1.5)})};
  const klem=()=>{m.k=Math.max(min(),Math.min(m.k,150000));m.x=((m.x%1)+1)%1;const q=h/2/m.k;m.y=Math.max(Math.min(.5,q),Math.min(1-Math.min(.5,q),m.y))};
  const zoom=(f,a=w/2,b=h/2)=>{const X=m.x+(a-w/2)/m.k,Y=m.y+(b-h/2)/m.k;m.k*=f;m.k=Math.max(min(),Math.min(m.k,150000));m.x=X-(a-w/2)/m.k;m.y=Y-(b-h/2)/m.k;klem();tek()};
  const maat=()=>{const r=vak.getBoundingClientRect();if(!r.width||!r.height)return;const eerst=!w;w=r.width;h=r.height;const p=Math.min(2,devicePixelRatio||1);c.width=w*p;c.height=h*p;if(eerst)m=GK.pas(v,w,h,6);klem();tek()};
  const op=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  c.onpointerdown=e=>{e.preventDefault();c.setPointerCapture(e.pointerId);P.set(e.pointerId,op(e));if(P.size===1){s0=op(e);ver=false}else{ver=true;d0=0}};
  c.onpointermove=e=>{if(!P.has(e.pointerId))return;const o1=P.get(e.pointerId),n=op(e);if(P.size===1){if(!ver&&Math.hypot(n[0]-s0[0],n[1]-s0[1])<8)return;ver=true;m.x-=(n[0]-o1[0])/m.k;m.y-=(n[1]-o1[1])/m.k;klem();tek()}P.set(e.pointerId,n);if(P.size===2){const[a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d0)zoom(d/d0,(a[0]+b[0])/2,(a[1]+b[1])/2);d0=d}};
  c.onpointerup=e=>{if(!P.has(e.pointerId))return;const enkel=P.size===1&&!ver;P.delete(e.pointerId);d0=0;if(enkel){const[a,b]=op(e);let l=GK.ux(m.x+(a-w/2)/m.k);if(l>180)l-=360;if(l<-180)l+=360;pin=[+l.toFixed(3),+GK.uy(m.y+(b-h/2)/m.k).toFixed(3)];tek();prik(pin)}};c.onpointercancel=e=>{P.delete(e.pointerId);d0=0};
  c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.25:.8,...op(e))};const ro=new ResizeObserver(()=>vak.isConnected?maat():ro.disconnect());ro.observe(vak);maat();return{zoom,c}}
};
