/* Thema-achtergronden met een geschilderd decor uit de map decor (herkomst: HERKOMST.md) en beweging in code.
   Het decor is een plaatje van 1280 bij 720; alles wat beweegt, wordt daar hier bovenop getekend of ermee verbogen.
   Zolang het plaatje laadt, of als dat niet lukt, zie je de oude getekende achtergrond. */
"use strict";
const DC={P:{},M:{},L:{},wacht:[],
 /* roept f aan zodra het decor van deze achtergrond er is; geeft false als er niets te wachten valt */
 later(id,f){const k=id.startsWith('decor')?id.slice(5):DC.L[id]&&'l-'+id;if(!k||DC.beeld(k))return false;DC.wacht.push(f);return true},
 doek(w=1280,h=720){const q=document.createElement('canvas');q.width=w;q.height=h;return q},
 /* het plaatje één keer laden en als canvas bewaren; na een fout pas een halve minuut later opnieuw */
 beeld(k){const p=DC.P[k];if(p?.c){p.n=performance.now();return p.c}if(!p||p.fout&&performance.now()-p.fout>3e4){const i=new Image(),q=DC.P[k]={};i.onload=()=>{const c=DC.doek();c.getContext('2d').drawImage(i,0,0,1280,720);q.c=c;q.n=performance.now();DC.ruim();const L=DC.wacht;DC.wacht=[];for(const f of L)f()};i.onerror=()=>q.fout=performance.now();i.src=`decor/${k}.webp?v=1`}return null},
 /* geheugen: van meer dan twaalf decors gaan de decors weg die al een halve minuut niet in beeld waren */
 ruim(){const n=performance.now(),L=Object.keys(DC.P).filter(k=>DC.P[k].c);if(L.length>12)for(const k of L)if(n-DC.P[k].n>3e4){delete DC.P[k];const v=k.replace(/^l-/,'');for(const m of Object.keys(DC.M))if(DC.M[m].c&&m.startsWith(v))delete DC.M[m]}},
 /* zachte lichtvlek, per kleur één keer getekend */
 vlek(k){return DC.M['v'+k]??=(()=>{const q=DC.doek(64,64),x=q.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,k);g.addColorStop(.35,k+'88');g.addColorStop(1,k+'00');x.fillStyle=g;x.fillRect(0,0,64,64);return q})()},
 licht(c,k,x,y,r,a,ry=r){if(a<=0)return;c.globalAlpha=Math.min(1,a);c.drawImage(DC.vlek(k),x-r,y-ry,2*r,2*ry)},
 bij(c,f){c.globalCompositeOperation='lighter';f();c.globalCompositeOperation='source-over';c.globalAlpha=1},
 /* een stuk van het decor verschuiven zonder naden: het midden blijft heel, de randen lopen in stapjes mee naar nul */
 rek(c,b,[x0,xa,xb,x1],[y0,ya,yb,y1],dx,dy){const K=(x,w,u,p,f)=>{const d=dy*f;DC.stuk(c,b,x,y0,w,ya-y0,u,y0,p,ya+d-y0);DC.stuk(c,b,x,ya,w,yb-ya,u,ya+d,p,yb-ya);DC.stuk(c,b,x,yb,w,y1-yb,u,yb+d,p,y1-yb-d)},n=6;for(let i=0;i<n;i++){const f=(i+.5)/n,w=(xa-x0)/n,p=(xa+dx-x0)/n,v=(x1-xb)/n,q=(x1-xb-dx)/n;K(x0+i*w,w,x0+i*p,p,f);K(xb+i*v,v,xb+dx+i*q,q,1-f)}K(xa,xb-xa,xa+dx,xb-xa,1)},
 stuk(c,b,x,y,w,h,u,v,p,q){if(w>0&&h>0&&p>0&&q>0)c.drawImage(b,x,y,w,h,u,v,p+.6,q+.6)},
 /* rij voor rij zijwaarts: wuivende bomen, vuur en rimpels in het water; f(0..1,y) geeft de verschuiving */
 rijen(c,b,[x0,xa,xb,x1],y0,y1,f,s=4){for(let y=y0;y<y1;y+=s){const h=Math.min(s,y1-y),d=f((y-y0)/(y1-y0),y);if(Math.abs(d)<.05)continue;DC.stuk(c,b,x0,y,xa-x0,h,x0,y,xa+d-x0,h);DC.stuk(c,b,xa,y,xb-xa,h,xa+d,y,xb-xa,h);DC.stuk(c,b,xb,y,x1-xb,h,xb+d,y,x1-xb-d,h)}},
 /* kolom voor kolom op en neer: springend publiek en vlaggen */
 kolommen(c,b,[y0,ya,yb,y1],x0,x1,f,s=10){for(let x=x0;x<x1;x+=s){const w=Math.min(s,x1-x),d=f((x-x0)/(x1-x0),x);if(Math.abs(d)<.05)continue;DC.stuk(c,b,x,y0,w,ya-y0,x,y0,w,ya+d-y0);DC.stuk(c,b,x,ya,w,yb-ya,x,ya+d,w,yb-ya);DC.stuk(c,b,x,yb,w,y1-yb,x,yb+d,w,y1-yb-d)}},
 /* alles wat in een vak al licht geeft, als losse laag met gloed; keur(r,g,b) geeft 0 tot 1 */
 gloed(k,n,b,[x,y,w,h],keur,vaag=5){return DC.M[k+n]??=(()=>{const q=DC.doek(w,h),z=q.getContext('2d',{willReadFrequently:true});z.drawImage(b,x,y,w,h,0,0,w,h);const D=z.getImageData(0,0,w,h),d=D.data;for(let i=0;i<d.length;i+=4)d[i+3]=255*Math.max(0,Math.min(1,keur(d[i],d[i+1],d[i+2],i/4%w,i/4/w|0)));z.putImageData(D,0,0);const s=DC.doek(Math.ceil(w/vaag),Math.ceil(h/vaag)),o=DC.doek(w,h),u=o.getContext('2d'),v=s.getContext('2d');v.imageSmoothingQuality='high';v.drawImage(q,0,0,s.width,s.height);u.imageSmoothingQuality='high';u.drawImage(s,0,0,w,h);u.globalAlpha=.7;u.drawImage(q,0,0);return{c:o,x,y}})()},
 op(c,m,a){c.globalAlpha=Math.max(0,Math.min(1,a));c.drawImage(m.c,m.x,m.y)},
 /* onregelmatig knipperen, zoals een kaars of een oude neonbuis */
 kaars:(t,i=0)=>.5+.22*Math.sin(t*7.3+i*5)+.16*Math.sin(t*12.7+i*3)+.12*Math.sin(t*3.1+i*9),
 buis:(t,i=0)=>{const n=Math.floor(t*9+i*37),r=BGH.r(n,i+3);return Math.sin(t*.7+i*2.4)>.93&&r>.45?0:1},
 /* mist die langzaam voorbij drijft */
 mist(c,t,k,y,h,a,n=6,v=9){for(let i=0;i<n;i++){const w=300+240*BGH.r(i,3),x=(BGH.r(i,1)*1900+t*v*(.5+BGH.r(i,2)))%(1280+2*w)-w;DC.licht(c,k,x,y+(BGH.r(i,4)-.5)*h,w,a*(.6+.4*Math.sin(t*.3+i)),h*.8)}c.globalAlpha=1},
 /* rook of stoom vanaf een punt */
 rook(c,t,k,x,y,h,b,a,n=7,wind=0){for(let i=0;i<n;i++){const p=(i/n+t*.09)%1;DC.licht(c,k,x+Math.sin(t*.8+p*7+i)*b*p+wind*p*p,y-h*p,b*(.35+p),a*Math.sin(p*Math.PI))}c.globalAlpha=1},
 /* flitsjes in een vak, zoals telefoons op de tribune of glinstering op water */
 flits(c,t,k,n,vak,r,snel=1.6,plat=1){for(let i=0;i<n;i++){const u=t*snel*(.6+.8*BGH.r(i,5))+i*7.7,m=Math.floor(u),p=u-m,[x,y]=vak(BGH.r(i+m*13,1),BGH.r(i+m*13,2));DC.licht(c,k[i%k.length],x,y,r*(.6+.8*BGH.r(i,6)),Math.sin(p*Math.PI)**3,r*plat*(.6+.8*BGH.r(i,6)))}},
 bundel(c,k,x,y,h,l,b,a){const u=x+Math.cos(h)*l,v=y+Math.sin(h)*l,p=Math.cos(h+Math.PI/2)*b,q=Math.sin(h+Math.PI/2)*b,g=c.createLinearGradient(x,y,u,v);g.addColorStop(0,k);g.addColorStop(1,k+'00');c.globalAlpha=a;c.fillStyle=g;c.beginPath();c.moveTo(x-p*.08,y-q*.08);c.lineTo(x+p*.08,y+q*.08);c.lineTo(u+p,v+q);c.lineTo(u-p,v-q);c.fill();c.globalAlpha=1},
 /* vogel of vleermuis: twee vleugels die slaan */
 vogel(c,t,k,x,y,s,vlm){const f=Math.sin(t*(vlm?11:6));c.strokeStyle=c.fillStyle=k;c.lineWidth=s*.16;c.beginPath();if(vlm){c.moveTo(x,y-s*.12);for(const d of[1,-1]){c.moveTo(x,y-s*.15);c.lineTo(x+d*s*.55,y-s*(.35+.4*f));c.lineTo(x+d*s*1.15,y-s*.1*f);c.lineTo(x+d*s*.75,y+s*(.08-.2*f));c.lineTo(x+d*s*.5,y+s*(.22-.1*f));c.lineTo(x+d*s*.25,y+s*.12);c.lineTo(x,y+s*.3)}c.fill()}else{c.moveTo(x-s,y-s*.25*f);c.quadraticCurveTo(x-s*.45,y-s*(.4+.3*f),x,y);c.quadraticCurveTo(x+s*.45,y-s*(.4+.3*f),x+s,y-s*.25*f);c.stroke()}},
 zwerm(c,t,k,n,y,s,tijd,vlm){const p=(t%tijd)/tijd;for(let i=0;i<n;i++)DC.vogel(c,t+i*.7,k,-140+p*1560-BGH.r(i,1)*130,y+BGH.r(i,2)*70+Math.sin(t*1.1+i)*10-p*50,s*(.7+.5*BGH.r(i,3)),vlm)},
 ster(c,x,y,r,a){c.globalAlpha=a;c.beginPath();for(let i=0;i<8;i++){const h=i*Math.PI/4,q=i%2?r*.2:r;c.lineTo(x+Math.sin(h)*q,y-Math.cos(h)*q)}c.fill();c.globalAlpha=1}
};
const DECOR={
as(c,t,b){const D=DC;
 D.rijen(c,b,[228,262,316,350],505,650,(u,y)=>Math.sin(u*Math.PI*.62)*(1.12-u)*9*Math.sin(t*8-y*.075)+(1-u)*3*Math.sin(t*13+y*.05),3);
 D.rijen(c,b,[0,6,150,215],265,540,u=>(1-u)**1.6*3.2*Math.sin(t*.8+u*2));D.rijen(c,b,[1050,1085,1272,1280],300,535,u=>(1-u)**1.6*3.2*Math.sin(t*.7+2+u*2));
 c.save();c.beginPath();c.rect(0,0,1280,526);c.clip();D.mist(c,t,'#d8cfc4',440,90,.17,7,10);D.mist(c,t+90,'#b9ada0',330,60,.1,5,-6);c.restore();
 D.zwerm(c,t,'#2a211d',5,150,8,46);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*.6);c.save();c.beginPath();c.rect(0,0,1280,720);c.moveTo(853,124);c.arc(806,124,47,0,2*Math.PI,true);c.clip('evenodd');D.licht(c,'#ff9a45',806,124,120+14*s,.26+.16*s);for(let i=0;i<4;i++)D.bundel(c,'#ffcf8a',806,124,1.95+i*.24+.03*Math.sin(t*.3+i),380,30,.1+.09*Math.sin(t*.5+i*1.9));c.restore();
  const f=D.kaars(t);D.licht(c,'#ff7a2a',289,612,190+20*f,.2+.22*f);D.licht(c,'#ff8a35',289,672,260,.12+.12*f,44)});
 for(let i=0;i<22;i++){const z=BGH.r(i,3),p=(BGH.r(i,1)+t*(.09+.12*z))%1;D.licht(c,z>.5?'#ffd08a':'#ff7a35',289+(BGH.r(i,2)-.5)*50+Math.sin(t*1.6+i*3)*34*p,610-p*(210+190*z),2+2.6*z,(1-p)*.95)}
 c.fillStyle='#d9cfc4';for(let i=0;i<46;i++){const z=BGH.r(i,14);c.globalAlpha=.14+.3*z;BGH.stip(c,(BGH.r(i,11)*1320+Math.sin(t*.5+i)*26-t*7*z+99999)%1320-20,(BGH.r(i,12)*760+t*(9+20*z))%760-20,.8+1.7*z)}c.globalAlpha=1},
gta(c,t,b){const D=DC;
 D.bij(c,()=>D.licht(c,'#ffb35c',460,300,230+12*Math.sin(t*.5),.16+.07*Math.sin(t*.5)));
 D.rijen(c,b,[0,8,205,296],0,560,u=>(1-u)**1.8*7*Math.sin(t*.75+u*1.6));D.rijen(c,b,[60,86,196,232],258,470,u=>Math.sin(u*Math.PI)**.6*(1-u)*6*Math.sin(t*.9+1.4+u*2));D.rijen(c,b,[1005,1040,1262,1280],0,560,u=>(1-u)**1.8*7*Math.sin(t*.7+2.2+u*1.6));
 D.zwerm(c,t,'#4b2350',6,250,6,52);
 D.bij(c,()=>{D.flits(c,t,['#ffe08a','#ffb35c'],34,(u,v)=>[455+(u-.5)*(70+v*150),474+v*68],9,1,.18);D.flits(c,t,['#ffc9a0','#ff9fb0'],30,(u,v)=>[620+u*640,480+v*70],10,.8,.14);
  /* auto's over de brug */
  for(let i=0;i<9;i++){const p=(BGH.r(i,1)+t*(.018+.012*BGH.r(i,2)))%1,u=i%2?p:1-p,x=728+u*450;D.licht(c,i%2?'#fff0c0':'#ff5a5a',x,455-17*Math.sin(u*Math.PI),4,.9)}
  [[74,453],[129,452],[270,448],[458,446],[705,441],[1106,432]].forEach(([x,y],i)=>D.licht(c,'#ffc27a',x,y,i>3?46:32,.24+.12*D.kaars(t*.5,i)));
  for(const[x,y,i]of[[269,213,0],[285,240,1],[682,309,2],[778,360,3],[850,373,4]])D.licht(c,'#ff4a5a',x,y,8,Math.sin(t*1.9+i*1.7)>.55?.95:.1);
  const k=.75+.1*Math.sin(t*5);D.licht(c,'#fff2b0',421,635,26,k);D.licht(c,'#fff2b0',488,628,22,k);D.bundel(c,'#ffe9a0',488,634,.2,230,46,.2*k)});
 D.rek(c,b,[150,178,494,512],[535,556,656,674],0,.7*Math.sin(t*9)*(.5+.5*Math.sin(t*.8)))},
rl(c,t,b){const D=DC,G=D.gloed('rl','l',b,[0,0,1280,560],(r,g,b)=>Math.max(r,b)>215?(Math.max(r,b)-215)/40:0,7);
 D.rek(c,b,[470,488,556,574],[140,148,170,180],16*Math.sin(t*.12),2*Math.sin(t*.5));D.rek(c,b,[715,736,788,812],[150,158,184,196],-14*Math.sin(t*.1+1),2*Math.sin(t*.4));
 c.save();c.beginPath();c.arc(493,452,61,0,7);c.clip();c.translate(493,452);c.rotate(.22*Math.sin(t*.9));c.drawImage(b,-493,-452);c.restore();
 D.rek(c,b,[212,228,430,446],[530,540,646,658],1.2*Math.sin(t*17),.8*Math.sin(t*21));D.rek(c,b,[818,832,992,1004],[520,530,618,630],1.2*Math.sin(t*16),.8*Math.sin(t*19));
 D.bij(c,()=>{D.op(c,G,.16+.13*Math.sin(t*1.2));
  /* looplicht langs de dakranden */
  for(let i=0;i<3;i++){const p=(t*.16+i/3)%1,u=p,x=(1-u)**2*-10+2*u*(1-u)*250+u*u*585,y=(1-u)**2*-12+2*u*(1-u)*205+u*u*220;D.licht(c,'#ffd0a0',x,y,34,Math.sin(p*Math.PI)*.75);D.licht(c,'#c8f0ff',1280-x,y,34,Math.sin(p*Math.PI)*.75)}
  D.bundel(c,'#ffc890',400,115,1.35+.22*Math.sin(t*.5),420,75,.13);D.bundel(c,'#9fdcff',881,115,1.79-.22*Math.sin(t*.5+.4),420,75,.13);
  D.flits(c,t,['#ffd9a8','#ff9a3d'],26,(u,v)=>[u*410,(300-40*(1-u))+v*165],7);D.flits(c,t,['#c8f0ff','#4db8ff'],26,(u,v)=>[870+u*410,(260+40*(1-u))+v*165],7);D.flits(c,t,['#ffffff'],10,(u,v)=>[430+u*420,375+v*85],6);
  D.licht(c,'#ff9a3d',150,505,190,.13+.08*Math.sin(t*2));D.licht(c,'#4db8ff',1130,505,190,.13+.08*Math.sin(t*2+1.5));
  /* vuurstralen: deeltjes die van de uitlaat wegschieten */
  for(let i=0;i<34;i++){const p=(BGH.r(i,1)+t*(1+.7*BGH.r(i,2)))%1,z=(BGH.r(i,3)-.5)*70*p,r=8+26*p;D.licht(c,p<.25?'#fff0c0':p<.6?'#ffb040':'#ff6a20',280-265*p+z*.3,612+72*p+z,r,(1-p)*.5);D.licht(c,p<.25?'#f0ffff':p<.6?'#7fe0ff':'#2f9aff',965+220*p+z*.3,588+70*p+z,r,(1-p)*.5)}})},
lol(c,t,b){const D=DC,R=D.gloed('lol','r',b,[0,0,1280,720],(r,g,b,x,y)=>(x<130||x>1150||y>380&&(x>420&&x<860&&(x<540||x>740)))&&b>185&&b-r>70?(b-185)/50:0,6),G=D.gloed('lol','g',b,[0,0,1280,720],(r,g,b)=>r>165&&r-b>45?.8:0,6);
 D.rek(c,b,[578,600,682,702],[236,264,412,434],0,7*Math.sin(t*1.1));
 D.mist(c,t,'#a8cfe6',480,70,.13,7,12);D.mist(c,t+50,'#8fb8d8',150,60,.09,5,-7);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*1.1);D.licht(c,'#6fdcff',640,338,150+20*s,.2+.18*s);D.bundel(c,'#8fe6ff',640,430,-Math.PI/2,430,46,.12+.1*s);D.bundel(c,'#a8dcff',850,-40,2.02+.03*Math.sin(t*.3),520,90,.12+.07*Math.sin(t*.4));
  D.op(c,R,.25+.55*(.5+.5*Math.sin(t*1.6)));const p=t*.35%1.4;c.save();c.beginPath();c.rect(0,720-p*720-90,1280,180);c.clip();D.op(c,G,.55);c.restore();
  for(let i=0;i<26;i++){const p=(BGH.r(i,1)+t*(.05+.07*BGH.r(i,2)))%1,h=i*2.4+t*(.6+BGH.r(i,3)),r=(26+60*BGH.r(i,4))*(1-p*.5);D.licht(c,i%4?'#8fe8ff':'#ffd98a',640+Math.cos(h)*r,425-p*300+Math.sin(h)*r*.25,3+3*BGH.r(i,5),Math.sin(p*Math.PI))}});
 c.strokeStyle='#e8f6ff';c.lineCap='round';for(let i=0;i<60;i++){const z=BGH.r(i,14),v=70+130*z,x=1330-(BGH.r(i,11)*1400+t*v)%1400,y=(BGH.r(i,12)*800+t*v*.62)%800-40;c.globalAlpha=.2+.45*z;c.lineWidth=1+2.4*z;c.beginPath();c.moveTo(x,y);c.lineTo(x+5+9*z,y-3-6*z);c.stroke()}c.globalAlpha=1;c.lineCap='butt'},
wow(c,t,b){const D=DC;
 const e=5*Math.sin(t*.55);D.rek(c,b,[186,230,545,592],[0,34,418,512],0,e);D.rek(c,b,[884,922,1150,1184],[250,282,496,528],0,5*Math.sin(t*.48+2.3));
 D.rek(c,b,[735,778,864,905],[172,204,262,296],16*Math.sin(t*.27),6*Math.sin(t*.9));
 /* waterval */
 c.save();c.beginPath();c.moveTo(440,276+e);c.lineTo(470,276+e);c.lineTo(479,320);c.lineTo(480,486);c.lineTo(442,486);c.lineTo(446,320);c.clip();c.lineCap='round';for(let i=0;i<26;i++){const p=(BGH.r(i,1)+t*(.55+.3*BGH.r(i,2)))%1,x=446+BGH.r(i,3)*31;c.globalAlpha=.55*Math.sin(p*Math.PI);c.strokeStyle=i%3?'#ffffff':'#b8ccf4';c.lineWidth=1+2*BGH.r(i,4);c.beginPath();c.moveTo(x,272+p*220);c.lineTo(x+1,272+p*220+24+20*p);c.stroke()}c.restore();c.lineCap='butt';
 D.rook(c,t*2,'#e6dff2',462,496,50,46,.32,7);
 D.mist(c,t,'#d9c4dc',475,60,.17,7,8);D.mist(c,t+70,'#ffd9b8',300,50,.1,5,-5);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*.5);D.licht(c,'#ffd27a',735,343,210+20*s,.18+.12*s);for(let i=0;i<4;i++)D.bundel(c,'#ffe2a8',770,330,-1.35+i*.2+.02*Math.sin(t*.3+i),430,34,.07+.07*Math.sin(t*.4+i*1.6));
  D.flits(c,t,['#ffe6b0','#ffc9a0'],26,(u,v)=>[690+u*170-v*30,556+v*80],8,.9,.16);const k=D.kaars(t*.6);D.licht(c,'#ffc45a',254,436,62,.3+.3*k);D.licht(c,'#ffe0a0',254,436,18,.5);
  for(let i=0;i<20;i++){const z=BGH.r(i,3);D.licht(c,'#ffe08a',(BGH.r(i,1)*1300+t*9*z+Math.sin(t*.7+i)*30)%1300,430+BGH.r(i,2)*270+Math.sin(t*.9+i*2)*18,3+3*z,.5+.5*Math.sin(t*1.7+i*2.3))}})},
dj(c,t,b){const D=DC,m=t*2.05,bas=Math.max(0,1-m%1*1.6),B=i=>499.3+20.5*i,Y=k=>383-7.86*k;
 /* equalizer: de getekende staven worden één keer weggepoetst en daarna levend opnieuw getekend */
 const L=D.M.djeq??=(()=>{const q=D.doek(300,190),x=q.getContext('2d',{willReadFrequently:true});x.drawImage(b,490,180,300,190,0,0,300,190);const d=x.getImageData(0,0,300,190).data,top=[];for(let i=0;i<14;i++){const dx=Math.abs(B(i)+8-640);top[i]=Math.floor((383-(332-Math.sqrt(Math.max(0,140*140-dx*dx))))/7.86)-1;for(let k=4;k<=top[i];k++){const p=(Math.max(0,Math.round(Y(k)-180+2))*300+Math.max(1,Math.min(298,Math.round((i?B(i)-2.4:B(i)+18)-490))))*4;x.fillStyle=`rgb(${d[p]},${d[p+1]},${d[p+2]})`;x.fillRect(B(i)-491,Y(k)-181.5,17.8,8.3)}}return{q,top}})();
 c.drawImage(L.q,490,180);for(let i=0;i<14;i++){const z=L.top[i],h=4+(z-4)*Math.max(.05,Math.min(1,(.3+.35*Math.sin(t*3.1+i*1.7)*Math.sin(t*1.3+i*.6)+.45*bas*(1-Math.abs(i-6.5)/9)+.2*BGH.r(Math.floor(t*7)+i,2))));for(let k=4;k<=h;k++){c.fillStyle=k>h*.66?'#ff6fc0':k>h*.55?'#e8c8f0':'#86e2ff';c.fillRect(B(i),Y(k),15.8,4.9)}const p=Math.min(z,Math.ceil(h)+1);c.fillStyle='#ffffff50';c.fillRect(B(i),Y(p),15.8,4.9)}
 D.kolommen(c,b,[366,392,520,534],0,1280,(u,x)=>-6*Math.abs(Math.sin(m*Math.PI+x*.004))**1.5*(.6+.4*Math.sin(x*.021+1)));
 D.bij(c,()=>{D.licht(c,'#8b5cff',640,300,300,.12+.3*bas);
  for(const[x,y,k,i]of[[499,263,'#35e0ff',0],[536,209,'#35e0ff',1],[589,174,'#ff3fa8',2],[692,174,'#ff3fa8',3],[744,209,'#ff3fa8',4],[782,263,'#35e0ff',5]]){const h=-Math.PI/2+(i-2.5)*.3+.34*Math.sin(t*.8+i*1.3);D.bundel(c,k,x,y,h,560,5,.75);D.licht(c,k,x,y,22,.7)}
  for(const[x,y,k,h]of[[71,65,'#35e0ff',1.05],[139,97,'#a06cff',.95],[380,115,'#35e0ff',1.45],[545,115,'#ff3fa8',1.45],[735,115,'#35e0ff',1.7],[901,115,'#35e0ff',1.7],[1142,97,'#a06cff',2.2],[1210,65,'#ff3fa8',2.1]])D.bundel(c,k,x,y,h+.22*Math.sin(t*.9+x),380,70,.12+.12*bas);
  D.flits(c,t,['#ffffff','#ff9fd8','#9fefff'],10,(u,v)=>[u*1280,400+v*90],6);
  const V=D.gloed('dj','v',b,[520,575,200,110],(r,g,b)=>Math.max(r,g,b)>150&&Math.max(r,g,b)-Math.min(r,g,b)>60?1:0,4);D.op(c,V,.25+.75*bas);
  for(const[x,y]of[[102,348],[366,380],[916,380],[1178,348],[100,402],[1180,402]])D.licht(c,'#b98cff',x,y,26+8*bas,.28*bas)});
 /* draaiende platen: glans die rondloopt */
 for(const[x,y,k]of[[320,613,'#8fe6ff'],[950,613,'#ff9fd0']]){c.save();c.beginPath();c.ellipse(x,y-1,99,34,0,0,7);c.ellipse(x,y-2,35,14,0,0,7);c.clip('evenodd');c.translate(x,y);c.scale(1,.35);c.rotate(t*3.5);for(let i=0;i<2;i++){c.rotate(Math.PI);c.globalAlpha=.2;c.fillStyle=k;c.beginPath();c.moveTo(0,0);c.arc(0,0,100,-.22,.22);c.fill()}c.restore();c.save();c.translate(x,y-3);c.scale(1,.36);c.rotate(t*3.5);c.globalAlpha=.55;c.fillStyle='#1c1230';c.fillRect(14,-3,15,6);c.restore()}c.globalAlpha=1},
girly(c,t,b){const D=DC;
 D.rijen(c,b,[0,4,215,300],0,275,u=>Math.sin(u*Math.PI)*3.5*Math.sin(t*.6+u*2));D.rijen(c,b,[980,1065,1276,1280],0,275,u=>Math.sin(u*Math.PI)*3.5*Math.sin(t*.55+2+u*2));
 [[[300,315,382,398],[374,384,450,520]],[[234,241,287,294],[414,422,464,508]],[[968,976,1038,1048],[320,328,392,458]],[[930,938,1012,1022],[468,476,542,612]],[[964,970,1028,1036],[585,591,634,650]],[[36,48,218,232],[400,416,580,650]],[[1040,1052,1232,1246],[410,428,580,650]]].forEach(([x,y],i)=>D.rek(c,b,x,y,3*Math.sin(t*.5+i*2),(i>4?4:6)*Math.sin(t*.8+i*1.7)));
 [[391,634,560],[468,657,575],[891,618,562],[836,667,592]].forEach(([x,y,z],i)=>D.rek(c,b,[x-34,x-21,x+21,x+34],[z,y-22,y+22,y+34],4*Math.sin(t*1.1+i),0));
 D.bij(c,()=>{/* lichtvlekjes van de spiegelbol draaien rond */
  for(let i=0;i<34;i++){const h=i*2.4+t*.16,r=170+BGH.r(i,2)*520,x=640+Math.cos(h)*r,y=146+Math.sin(h)*r*.72;D.licht(c,i%3?'#ffe0f4':'#ffe9b0',x,y,9+13*BGH.r(i,3),.32+.2*Math.sin(t*1.4+i),7+9*BGH.r(i,3))}
  for(let i=0;i<8;i++)D.bundel(c,'#fff0c8',640,146,i*Math.PI/4+t*.07,470,46,.07+.05*Math.sin(t*.8+i));
  D.flits(c,t,['#ffffff','#ffe9b0'],14,(u,v)=>{const h=u*6.28,r=Math.sqrt(v)*84;return[640+Math.cos(h)*r,146+Math.sin(h)*r]},13,1.3);D.licht(c,'#ffd2ee',640,146,190,.22+.1*Math.sin(t*1.3));D.licht(c,'#ffe08a',262,610,95,.16+.1*Math.sin(t))});
 c.fillStyle='#fffaf0';for(let i=0;i<26;i++){const u=t*.45+i*.61,m=Math.floor(u);D.ster(c,40+BGH.r(i+m*7,1)*1200,30+BGH.r(i+m*7,2)*640,5+9*BGH.r(i,3),Math.sin((u-m)*Math.PI)**2*.95)}
 /* kleine hartjes die opstijgen */
 for(let i=0;i<12;i++){const p=(BGH.r(i,1)+t*(.025+.025*BGH.r(i,2)))%1,x=BGH.r(i,3)*1280+Math.sin(t*.7+i)*26,y=700-p*640,s=5+7*BGH.r(i,4);c.globalAlpha=Math.sin(p*Math.PI)*.75;c.fillStyle=i%2?'#ffd9f0':'#ff7fc0';c.beginPath();c.moveTo(x,y+s);c.bezierCurveTo(x-s*1.7,y-s*.3,x-s*.7,y-s*1.3,x,y-s*.4);c.bezierCurveTo(x+s*.7,y-s*1.3,x+s*1.7,y-s*.3,x,y+s);c.fill()}c.globalAlpha=1},
voetbal(c,t,b){const D=DC,G=D.gloed('voetbal','l',b,[0,0,1280,215],(r,g,b)=>Math.min(r,g,b)>205?1:0,8);
 D.kolommen(c,b,[566,584,652,672],0,72,(u,x)=>(1-u)*6*Math.sin(t*4+x*.09),4);D.kolommen(c,b,[566,584,646,668],1216,1280,(u,x)=>u*6*Math.sin(t*4-x*.09),4);
 D.kolommen(c,b,[292,302,354,362],0,166,(u,x)=>(1-u*.8)*2.5*Math.sin(t*3+x*.05),5);D.kolommen(c,b,[292,302,354,362],1114,1280,(u,x)=>(.2+u*.8)*2.5*Math.sin(t*3-x*.05),5);
 /* juichend publiek: een golf die door de tribune loopt */
 {const g=t*.09%1*1700-200;D.kolommen(c,b,[258,276,322,334],Math.max(0,g-160),Math.min(1280,g+160),(u,x)=>-6*Math.max(0,Math.cos((x-g)/160*Math.PI/2)),8);D.kolommen(c,b,[340,352,404,412],Math.max(170,g-160),Math.min(1110,g+160),(u,x)=>-5*Math.max(0,Math.cos((x-g)/160*Math.PI/2)),8)}
 for(const[x,y,w,i]of[[185,440,-60,0],[303,420,-60,2],[978,420,50,3],[1100,438,60,1]])D.rook(c,t+i*3,'#ff9a45',x,y,95,34,.26,6,w);D.rook(c,t+5,'#ff8a2b',60,640,170,80,.32,7,-40);D.rook(c,t+9,'#ff8a2b',1225,640,170,80,.32,7,40);
 D.bij(c,()=>{D.op(c,G,.35+.15*Math.sin(t*1.4));for(const[x,y,h,i]of[[137,22,1.25,0],[296,128,1.2,1],[480,190,1.4,2],[801,190,1.74,3],[984,128,1.94,4],[1146,22,1.89,5]])D.bundel(c,'#dcecff',x,y,h+.07*Math.sin(t*.5+i),480,80,.11+.05*Math.sin(t*.8+i));
  D.flits(c,t,['#ffffff','#ffe2c0'],34,(u,v)=>{const x=u*1280,q=Math.abs(x-640)/640;return[x,(v>.5?285:365)-55*q*q+(v%.5)*90]},9,2)});
 /* confetti */
 for(let i=0;i<44;i++){const z=BGH.r(i,3),x=(BGH.r(i,1)*1320+Math.sin(t*.9+i)*30)%1320-20,y=(BGH.r(i,2)*760+t*(26+34*z))%760-20,f=Math.sin(t*(3+3*z)+i);c.globalAlpha=.85;c.fillStyle=['#ff8a2b','#ffffff','#3b7fd0'][i%3];c.fillRect(x,y,(3+4*z)*Math.abs(f)+.6,5+4*z)}c.globalAlpha=1},
darten(c,t,b){const D=DC,k=t*1.15,R=D.gloed('darten','r',b,[770,165,270,280],(r,g,b,x,y)=>{const d=Math.hypot(x-136,y-139);return d>98&&d<120&&r>215&&g>180?1:0},8);
 D.rijen(c,b,[0,4,150,205],0,350,u=>Math.sin(u*Math.PI)*3*Math.sin(t*.5+u*2));D.rijen(c,b,[1085,1125,1276,1280],0,350,u=>Math.sin(u*Math.PI)*3*Math.sin(t*.47+2+u*2));
 D.kolommen(c,b,[500,528,700,720],432,1200,(u,x)=>-7*Math.min(1,u*6,(1-u)*6)*Math.abs(Math.sin(k*Math.PI+x*.006))**1.4*(.6+.4*Math.sin(x*.019)));
 D.kolommen(c,b,[482,498,600,618],112,430,(u,x)=>-5*Math.min(1,u*5,(1-u)*5)*Math.abs(Math.sin(k*Math.PI+x*.008+1))**1.4,8);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*1.7);D.op(c,R,.3+.4*s);D.licht(c,'#ffcf8a',906,304,190,.12+.1*s);D.bundel(c,'#ffe2a8',908,-60,Math.PI/2+.02*Math.sin(t*.4),560,130,.13+.05*Math.sin(t*.6));D.bundel(c,'#ffd9a0',614,82,.72+.04*Math.sin(t*.5),420,70,.12+.06*Math.sin(t*.7));
  D.flits(c,t,['#ffffff','#ffe0b0'],14,(u,v)=>v<.6?[160+u*490,170+v*200]:[480+u*170,370+(v-.6)*140],9,1.6);
  for(let i=0;i<30;i++){const z=BGH.r(i,3);D.licht(c,'#ffe6b8',820+BGH.r(i,1)*190+Math.sin(t*.4+i)*20,(BGH.r(i,2)*520+t*(5+9*z))%520,1.6+2*z,.35+.35*Math.sin(t*1.1+i*2))}
  /* belletjes in het bier */
  for(let i=0;i<12;i++){const p=(BGH.r(i,1)+t*(.22+.2*BGH.r(i,2)))%1;D.licht(c,'#fff0b0',277+BGH.r(i,3)*34,672-p*62,2.2,.8*Math.sin(p*Math.PI))}})},
kerst(c,t,b){const D=DC,A=D.gloed('kerst','a',b,[0,0,1280,285],(r,g,b,x,y)=>g>95&&g-r>38&&g>b*.98?Math.min(1,(g-r-38)/60):0,9),K=i=>D.gloed('kerst','k'+i,b,[125,300,235,330],(r,g,b,x,y)=>{const h=Math.max(r,g,b),l=Math.min(r,g,b);if(Math.abs(x-109)>14+y*.34||b>g*1.03&&b>r||h<170||h-l<62)return 0;return(r===h?(g>r*.72?1:0):2)===i?1:0},4),W=D.gloed('kerst','w',b,[320,380,870,150],(r,g,b)=>r>195&&g>135&&r-b>75?1:0,6);
 D.bij(c,()=>{for(let i=0;i<3;i++){c.save();c.translate(16*Math.sin(t*.22+i*2.1),7*Math.sin(t*.31+i));D.op(c,A,.2+.2*Math.sin(t*.45+i*2.1));c.restore()}
  for(let i=0;i<3;i++)D.op(c,K(i),.12+.88*Math.max(0,Math.sin(t*1.9+i*2.1)));D.licht(c,'#ffd87a',234,283,46+6*Math.sin(t*2),.4+.15*Math.sin(t*2));
  D.op(c,W,.2+.2*D.kaars(t*.35));const k=D.kaars(t*.6);D.licht(c,'#ffc868',960,424,95,.24+.2*k);D.licht(c,'#ffd890',960,424,28,.35);D.licht(c,'#ffc868',965,660,150,.1+.1*k,38);D.licht(c,'#fff0c8',822,120,95+6*Math.sin(t*.6),.2+.07*Math.sin(t*.6));
  c.fillStyle='#ffffff';[[60,43],[331,59],[498,59],[768,37],[1138,69],[82,151],[360,196],[943,95],[1020,159]].forEach(([x,y],i)=>D.ster(c,x,y,9,Math.max(0,Math.sin(t*1.3+i*2.2))*.85))});
 D.rook(c,t,'#c8d6e4',373,384,125,24,.36,8,14);D.rook(c,t+4,'#c8d6e4',1114,388,125,24,.36,8,14);D.rook(c,t+7,'#c8d6e4',509,436,75,14,.32,6,10);D.mist(c,t,'#b8cfe0',345,40,.13,6,7);BGH.vlok(c,t,70,.85)},
bloed(c,t,b){const D=DC,W=D.gloed('bloed','w',b,[330,120,220,230],(r,g,b)=>r>205&&g>135&&b>90?1:0,5);
 D.rijen(c,b,[0,5,290,385],0,560,u=>(1-u)**1.5*4*Math.sin(t*.6+u*2));D.rijen(c,b,[985,1040,1275,1280],0,470,u=>(1-u)**1.5*4*Math.sin(t*.55+2+u*2));
 D.mist(c,t,'#c25a4e',545,80,.2,7,11);D.mist(c,t+60,'#e0786a',420,50,.12,6,-7);D.mist(c,t+20,'#3a1216',110,40,.3,5,6);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*.55);D.licht(c,'#ff5a48',835,210,270+18*s,.17+.14*s);D.op(c,W,.25+.6*D.kaars(t*.5));for(let i=0;i<2;i++)D.bundel(c,'#ff8a78',835,300,(i?.95:2.2)+.03*Math.sin(t*.3+i),430,48,.08+.05*Math.sin(t*.4+i))});
 D.zwerm(c,t,'#170709',7,170,15,24,1);D.zwerm(c,t+11,'#1d090b',4,250,9,33,1);
 /* rode blaadjes die dwarrelen */
 for(let i=0;i<16;i++){const z=BGH.r(i,3),p=(BGH.r(i,2)+t*(.03+.03*z))%1,x=(BGH.r(i,1)*1400+t*(16+22*z)+Math.sin(t*.9+i)*40)%1400-60,y=-20+p*760,s=5+6*z;c.save();c.translate(x,y);c.rotate(Math.sin(t*1.1+i)*1.3+i);c.scale(1,.35+.65*Math.abs(Math.sin(t*1.4+i)));c.globalAlpha=.9;c.fillStyle=i%2?'#d9574a':'#a8332c';c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(0,-s*.9,s,0);c.quadraticCurveTo(0,s*.9,-s,0);c.fill();c.strokeStyle='#5a1a1c';c.lineWidth=.8;c.beginPath();c.moveTo(-s*1.3,0);c.lineTo(s*.8,0);c.stroke();c.restore()}c.globalAlpha=1},
maan(c,t,b){const D=DC;
 D.rijen(c,b,[352,392,596,640],430,656,(u,y)=>Math.min(1,u*5,(1-u)*5)*(1.2+3.4*u)*(Math.sin(y*.42-t*2.1)+.5*Math.sin(y*.17+t*1.3)),3);
 D.rijen(c,b,[0,4,300,425],25,560,u=>(1-u)**1.4*4*Math.sin(t*.55+u*2));D.rijen(c,b,[172,200,390,425],515,660,u=>(1-u)*5*Math.sin(t*1.1+u*2));D.rijen(c,b,[770,790,880,905],560,665,u=>(1-u)*4*Math.sin(t*1.05+2+u*2));
 D.mist(c,t,'#9fbce0',412,34,.13,6,7);D.mist(c,t+40,'#7f9fc8',170,55,.1,5,5);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*.6);D.licht(c,'#bcd8ff',480,137,165+14*s,.16+.12*s);D.flits(c,t,['#e8f1ff'],24,(u,v)=>[480+(u-.5)*(90+130*v),432+v*200],10,1.1,.14);D.flits(c,t,['#8fb8e8'],14,(u,v)=>[380+u*500,470+v*170],12,.6,.1);
  c.fillStyle='#fff';[[232,67],[755,40],[684,143],[955,159],[1040,41],[706,82],[945,64],[594,65]].forEach(([x,y],i)=>D.ster(c,x,y,8,Math.max(0,Math.sin(t*1.1+i*2.3))*.9));
  /* vuurvliegjes */
  for(let i=0;i<26;i++){const x=(i%2?60+BGH.r(i,1)*380:860+BGH.r(i,1)*390)+Math.sin(t*.5+i*2)*30,y=490+BGH.r(i,2)*190+Math.sin(t*.7+i*3)*18;D.licht(c,'#d8f0ff',x,y,7+5*BGH.r(i,3),Math.max(0,Math.sin(t*1.2+i*1.9)))}});
 {const n=Math.floor(t/11),u=(t-n*11)/1.1;if(u<1){const x=1150-BGH.r(n,7)*300-u*230,y=30+BGH.r(n,8)*60+u*110,g=c.createLinearGradient(x,y,x+120,y-57);g.addColorStop(0,'#fff');g.addColorStop(1,'#cfe0ff00');c.globalAlpha=Math.sin(u*Math.PI);c.strokeStyle=g;c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+120,y-57);c.stroke();c.globalAlpha=1}}},
moeras(c,t,b){const D=DC,P=D.gloed('moeras','p',b,[0,370,1280,300],(r,g,b,x,y)=>(x<470&&(x<260||y<110)||x>860&&y<90)&&g>178&&g-b>50?(g-170)/50:0,8);
 D.rijen(c,b,[180,196,262,282],85,300,u=>Math.sin(u*Math.PI*.55)*4*Math.sin(t*.8+u*2));D.rijen(c,b,[335,348,398,412],90,232,u=>Math.sin(u*Math.PI*.55)*3.5*Math.sin(t*.85+1+u*2));D.rijen(c,b,[985,998,1090,1112],90,280,u=>Math.sin(u*Math.PI*.55)*3.5*Math.sin(t*.75+2+u*2));
 D.mist(c,t,'#b8cf9a',415,50,.17,8,9);D.mist(c,t+80,'#8fa878',300,60,.1,5,-6);D.mist(c,t+30,'#a8d070',520,40,.09,5,13);
 D.bij(c,()=>{D.op(c,P,.22+.5*(.5+.5*Math.sin(t*1.1)));D.licht(c,'#b8ff5a',185,560,150,.13+.13*Math.sin(t*1.1));D.licht(c,'#c8e860',640,500,330,.1+.06*Math.sin(t*.5),80);D.flits(c,t,['#e0ff9a'],22,(u,v)=>[430+u*430,470+v*150],13,.7,.12);
  for(let i=0;i<40;i++){const z=BGH.r(i,3),p=(BGH.r(i,2)+t*(.012+.02*z))%1;D.licht(c,i%3?'#c8f060':'#f0ffb0',BGH.r(i,1)*1280+Math.sin(t*.5+i*2)*34,690-p*560,3+4*z,Math.sin(p*Math.PI)*(.5+.5*Math.sin(t*1.8+i*2.7)))}});
 /* gasbellen: groeien, knappen en laten een kring na */
 [[508,572],[461,561],[782,676],[640,600],[720,520],[560,640],[900,500],[400,610]].forEach(([x,y],i)=>{const p=(t*.16+BGH.r(i,1)*3)%1;c.lineWidth=1.4;c.strokeStyle='#e4ffa8';if(p<.6){const r=2+11*p/.6;c.globalAlpha=.75;c.fillStyle='#d6f08a38';c.beginPath();c.arc(x,y,r,Math.PI,0);c.ellipse(x,y,r,r*.3,0,0,Math.PI);c.fill();c.stroke();c.fillStyle='#fff';BGH.stip(c,x-r*.4,y-r*.5,r*.14)}else{const q=(p-.6)/.4;c.globalAlpha=(1-q)*.6;for(const e of[1,.6]){c.beginPath();c.ellipse(x,y,(10+44*q)*e,(3+13*q)*e,0,0,7);c.stroke()}}});c.globalAlpha=1},
neon(c,t,b){const D=DC,N=(r,g,b)=>{const h=Math.max(r,g,b),l=Math.min(r,g,b);return h>205&&h-l>70?(h-205)/40:0},V=[[0,270,200,150],[215,215,85,220],[430,335,40,120],[350,425,80,70],[995,175,70,155],[843,325,35,115],[872,420,90,70],[1075,270,205,150]].map((v,i)=>D.gloed('neon',i,b,v,N,6)),E=D.gloed('neon','e',b,[340,425,620,150],N,8);
 D.rijen(c,b,[330,400,880,960],578,716,(u,y)=>Math.min(1,u*4)*(1+2.2*u)*(Math.sin(y*.4-t*2.4)+.5*Math.sin(y*.21+t*1.7)),3);
 D.mist(c,t,'#b87ae0',520,40,.12,5,9);
 D.bij(c,()=>{D.op(c,E,.15+.1*Math.sin(t*.9));V.forEach((m,i)=>D.op(c,m,(.32+.22*Math.sin(t*1.5+i*1.9))*D.buis(t,i)));
  D.flits(c,t,['#ff7fd0','#6fe8ff'],20,(u,v)=>[420+u*440,585+v*120],15,.9,.14);
  /* vliegende auto's in de verte */
  for(let i=0;i<5;i++){const p=(BGH.r(i,1)+t*(.03+.02*BGH.r(i,2)))%1,x=i%2?430+p*460:890-p*460,y=70+i*38+Math.sin(t+i)*3;D.licht(c,i%2?'#ff5a8a':'#c8f4ff',x,y,6,.9*Math.min(1,p*8,(1-p)*8));D.licht(c,i%2?'#ff5a8a':'#c8f4ff',x+(i%2?-9:9),y,9,.35*Math.min(1,p*8,(1-p)*8),2)}
  for(const[x,y,i]of[[438,56,0],[467,62,1],[765,70,2],[812,72,3]])D.licht(c,'#ff5a8a',x,y,9,Math.sin(t*2+i*1.6)>.4?.95:.1);
  const q=t*.14%1.6;if(q<1){c.save();c.beginPath();c.rect(585,228,262,72);c.clip();D.licht(c,'#ffc0f0',585+q*280,276-q*32,55,.55,20);c.restore()}});
 {const u=BGH.r(Math.floor(t*9),8);if(Math.sin(t*.23)>.985&&u>.4){c.globalAlpha=.1;c.fillStyle='#d8c8ff';c.fillRect(0,0,1280,720)}}
 c.strokeStyle='#cfd8ff';for(const[n,br,al,v,l]of[[70,1,.24,900,26],[34,1.7,.34,1250,44]]){c.lineWidth=br;c.globalAlpha=al;c.beginPath();for(let i=0;i<n;i++){const y=(BGH.r(i,n)*820+t*v)%820-60,x=(BGH.r(i+Math.floor((BGH.r(i,n)*820+t*v)/820)*31,n+1)*1420)-y*.2;c.moveTo(x,y);c.lineTo(x-l*.2,y+l)}c.stroke()}
 c.lineWidth=1.1;c.strokeStyle='#d8c0ff';for(let i=0;i<22;i++){const u=t*1.7+i*.37,m=Math.floor(u),p=u-m;c.globalAlpha=(1-p)*.55;c.beginPath();c.ellipse(340+BGH.r(i+m*17,1)*620,600+BGH.r(i+m*17,2)*112,2+13*p,(2+13*p)*.28,0,0,7);c.stroke()}c.globalAlpha=1},
knoflook(c,t,b){const D=DC;
 [[[0,8,112,132],40,425,3.2],[[136,148,206,218],70,262,2.6],[[228,238,298,312],40,214,2.4],[[968,980,1046,1058],40,236,2.6],[[1076,1086,1146,1156],75,274,2.6],[[1152,1168,1270,1280],45,440,3.2]].forEach(([x,y0,y1,a],i)=>D.rijen(c,b,x,y0,y1,u=>Math.sin(Math.min(1,u*1.25)*Math.PI*.5)*Math.min(1,(1-u)*9)*a*Math.sin(t*.9+i*1.3)));
 D.rijen(c,b,[24,40,176,192],440,560,u=>(1-u)*2.6*Math.sin(t*1.2+u*3));
 D.bij(c,()=>{[[419,176],[861,176]].forEach(([x,y],i)=>{const k=D.kaars(t*.25,i);D.licht(c,'#ffc870',x,y+10,170,.16+.1*k);D.licht(c,'#fff0c0',x,y,34,.35+.2*k);D.bundel(c,'#ffd890',x,y,Math.PI/2,330,150,.13+.05*k)});
  const f=D.kaars(t*1.6);D.licht(c,'#5fa8ff',1078,521,30+4*f,.35+.35*f,7);D.licht(c,'#ff9a50',1080,510,90,.08+.08*f);D.licht(c,'#ffd070',726,401,20,.3+.2*D.kaars(t*.4,3));
  c.fillStyle='#fff';for(let i=0;i<16;i++){const x=(i%2?566:660)+BGH.r(i,1)*56,y=196+BGH.r(i,2)*65;D.ster(c,x,y,3.4,Math.max(0,Math.sin(t*1.4+i*2.1))*.8)}
  for(let i=0;i<26;i++){const z=BGH.r(i,3);D.licht(c,'#ffe6b0',(i%2?419:861)+(BGH.r(i,1)-.5)*210+Math.sin(t*.4+i)*22,200+(BGH.r(i,2)*310+t*(4+7*z))%310,1.6+2*z,.3+.3*Math.sin(t+i*2))}});
 D.rook(c,t*1.7,'#fff6e8',1080,462,190,44,.3,10,-16);
 /* de soep pruttelt */
 for(let i=0;i<7;i++){const p=(t*.7+BGH.r(i,1)*5)%1;c.globalAlpha=(1-p)*.7;c.strokeStyle='#ffd9a0';c.lineWidth=1.2;c.beginPath();c.ellipse(1044+BGH.r(i,2)*70,461+BGH.r(i,3)*5,1+5*p,.6+1.8*p,0,0,7);c.stroke()}c.globalAlpha=1}
};
/* elk decor als achtergrond aanmelden: sleutel, naam, groep en de oude tekening als terugval */
for(const[k,n,g,oud]of[['as','Kathedraal onder de eclips','Dark Souls','vuur'],['gta','Boulevard bij zonsondergang','GTA','stad'],['rl','Raketstadion','Rocket League','arena'],['lol','Kristalpoort','League of Legends','ijsbrug'],['wow','Zwevend kasteel bij dageraad','World of Warcraft','zwevendrijk'],['dj','Volle club','Dj en producen','draaitafels'],['girly','Roze wolken','Girly pop','hartjes'],['voetbal','Voetbalavond','Voetbal','voetbalveld'],['darten','Dartavond','Darten','dartbord'],['kerst','Kerstdorp','Kerst','kerst'],['bloed','Kasteel bij de bloedmaan','Dark Souls','mistlagen'],['maan','Meer bij maanlicht','Dark Souls','maannacht'],['moeras','Gloeiend moeras','Dark Souls','moeras'],['neon','Neonstraat in de regen','GTA','raster'],['knoflook','Keuken vol knoflook','Knoflook','knoflookkeuken']]){
 const id='decor'+k;BGL[id]=[n,g];BGD.add(id);BGX[id]=(c,t,q)=>{const b=DC.beeld(k);if(!b)return(BGX[oud]||BG[oud])(c,t,q);c.drawImage(b,0,0);/* piepkleine voorbeelden krijgen alleen het decor */if(c.getTransform().a>.3)DECOR[k](c,t,b)}}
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
