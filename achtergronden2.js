/* Hulpjes voor licht op een canvas, en de Neongolven: de achtergrond waar Jasper.tv mee begint. */
"use strict";
const DC={M:{},
 doek(w=1280,h=720){const q=document.createElement('canvas');q.width=w;q.height=h;return q},
 /* zachte lichtvlek, per kleur één keer getekend */
 vlek(k){return DC.M['v'+k]??=(()=>{const q=DC.doek(64,64),x=q.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,k);g.addColorStop(.35,k+'88');g.addColorStop(1,k+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return q})()},
 licht(c,k,x,y,r,a,ry=r){if(a<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(DC.vlek(k),x-r,y-ry,2*r,2*ry)},
 bij(c,f){c.globalCompositeOperation='lighter';f();c.globalCompositeOperation='source-over';c.globalAlpha=1},
 ster(c,x,y,r,a){c.globalAlpha=a;c.beginPath();for(let i=0;i<8;i++){const h=i*Math.PI/4,q=i%2?r*.2:r;c.lineTo(x+Math.sin(h)*q,y-Math.cos(h)*q)}c.fill();c.globalAlpha=1}
};
/* Neongolven: linten van dunne lijnen die als zijde door elkaar draaien, met gloed, glinsters en een spiegeling onderin.
   Doet mee met de eigen kleuren en is ook de basis van Rustig wit. */
const golfTeken=(c,t,k)=>{const q=S.style,h=BGH,D=DC,eigen=q.k0||q.k1||q.k2||q.k3,wit=q.th==='kaal',mid=q.k3?k[3]:q.th==='golf'?'#8b5cff':k[3],sl=[...k,mid,!!eigen,wit].join();
 let L=D.M.golf;if(!L||L.sl!==sl){const a=D.doek(),x=a.getContext('2d');if(eigen||q.th==='golf'){h.vlak(x,h.mix(k[0],'#000000',.35),k[0],0,430);h.vlak(x,k[0],h.mix(k[0],'#000000',.4),430,720)}
  const g=x.createLinearGradient(0,0,1280,0);g.addColorStop(0,k[1]);g.addColorStop(.28,k[1]);g.addColorStop(.52,mid);g.addColorStop(.78,k[2]);g.addColorStop(1,k[2]);L=D.M.golf={sl,a,g}}
 c.drawImage(L.a,0,0);const z=wit?.3:1;
 D.bij(c,()=>{for(const[K,x,y,r,a,f]of[[k[1],90,500,400,.3,.21],[mid,640,430,460,.24,.17],[k[2],1230,480,400,.28,.19]])D.licht(c,K,x+30*Math.sin(t*f),y+16*Math.sin(t*f*1.4),r,a*z*(.85+.15*Math.sin(t*.5+x)),r*.75);
  /* onscherpe lichtvlekken met een zichtbare rand */
  for(const[K,x,y,r,f]of[[k[1],255,512,92,.13],[mid,812,505,90,.1],[k[2],1106,562,48,.16]]){c.globalAlpha=.11*z;c.fillStyle=K;h.stip(c,x+46*Math.sin(t*f+x),y+20*Math.sin(t*f*1.7),r)}});
 /* elk lint loopt tussen twee golvende randen, zodat de lijnen elkaar steeds kruisen */
 const G=[[500,58,.0062,.3,.6,66,.0083,-.2,2.1,15,1],[542,50,.0071,-.24,3.3,60,.0059,.17,.4,13,.72],[528,74,.0049,.2,5.1,42,.0098,-.27,1.2,10,.5]],
  R=([m,a,f,v,p,B,F,V,P],u,x)=>{const o=m+a*Math.sin(x*f+t*v+p)+22*Math.sin(x*.0021+t*.11+p),w=B*Math.sin(x*F+t*V+P);return o+w*(u*2-1)+9*Math.sin(x*.012+u*2.4+t*.3)*u},
  lint=(c,al)=>{c.strokeStyle='#fff';c.lineJoin='round';G.forEach((g,j)=>{const N=g[9];{c.globalAlpha=.085*z;c.fillStyle='#fff';c.beginPath();for(let x=-20;x<=1300;x+=24)c.lineTo(x,R(g,0,x));for(let x=1300;x>=-20;x-=24)c.lineTo(x,R(g,1,x));c.fill()}
   /* lijnen in vier groepen van gelijke sterkte: scheelt veel losse tekenopdrachten */
   for(let e=0;e<4;e++){c.globalAlpha=al*g[10]*(e?.86-.17*e:1);c.lineWidth=e?1.15:2.3;c.beginPath();for(let i=0;i<N;i++){if((i?1+Math.floor(3*(i-1)/(N-1)):0)!==e)continue;const u=i/(N-1);for(let x=-26;x<=1306;x+=26)x<0?c.moveTo(x,R(g,u,x)):c.lineTo(x,R(g,u,x))}c.stroke()}
   for(const[w,a]of[[16,.07],[7,.16]]){c.globalAlpha=a*g[10]*z;c.lineWidth=w;c.beginPath();for(let x=-20;x<=1300;x+=20)c.lineTo(x,R(g,0,x));c.stroke()}})};
 /* spiegeling: hetzelfde, platgedrukt en flauw */
 /* eerst wit op een eigen laag, daarna in één keer het kleurverloop eroverheen: lijnen met verloop zijn veel zwaarder */
 const W=D.M.golfl??=(()=>{const q=D.doek(1280,420);return{q,x:q.getContext('2d')}})(),w=W.x;w.setTransform(1,0,0,1,0,0);w.globalAlpha=1;w.globalCompositeOperation='source-over';w.clearRect(0,0,1280,420);w.translate(0,-300);lint(w,.85*z);w.globalAlpha=1;w.globalCompositeOperation='source-in';w.fillStyle=L.g;w.fillRect(0,300,1280,420);c.globalAlpha=1;c.drawImage(W.q,0,300);{const m=c.getTransform();c.globalAlpha=.16*z;c.save();c.transform(1,0,0,-1,0,1306);c.drawImage(c.canvas,m.e,m.f+430*m.d,1280*m.a,226*m.d,0,586,1280,76);c.restore()}
 D.bij(c,()=>{D.licht(c,k[1],400,646,190,.2*z,13);D.licht(c,k[2],880,650,210,.18*z,13);
  for(let i=0;i<30;i++){const g=G[i%3],x=(h.r(i,1)*1340+t*(7+13*h.r(i,2)))%1340-30,u=h.r(i,3),y=i%4?R(g,u,x):R(g,0,x)-14-30*u,a=Math.max(0,Math.sin(t*(.6+h.r(i,4))+i*2.1)),r=5+8*h.r(i,5);D.licht(c,x<470?k[1]:x>860?k[2]:mid,x,y,r*1.7,a*.7);D.licht(c,'#ffffff',x,y,r*.55,a)}});c.globalAlpha=1};
