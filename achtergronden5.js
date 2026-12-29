/* De losse achtergronden bij de thema's, met een geschilderd decor (decor/l-*.webp) en beweging in code.
   Zelfde afspraak als in achtergronden4.js. De sleutels zijn gelijk gebleven, dus wie zo'n achtergrond al koos, krijgt vanzelf de nieuwe. */
"use strict";
Object.assign(DC,{
 /* twee rondes: eerst alles wat het decor zelf verbuigt, daarna pas licht, mist en deeltjes. Anders wist een verschoven stuk decor de gloed die er al lag en zie je een rechthoek. */
 lagen(c,b,f){const P=CanvasRenderingContext2D.prototype,niets=()=>{};try{for(const m of['fill','stroke','fillRect'])c[m]=niets;c.drawImage=function(i){if(i===b)P.drawImage.apply(c,arguments)};f();for(const m of['fill','stroke','fillRect'])delete c[m];c.globalAlpha=1;c.globalCompositeOperation='source-over';c.drawImage=function(i){if(i!==b)P.drawImage.apply(c,arguments)};f()}finally{for(const m of['fill','stroke','fillRect','drawImage'])delete c[m]}},
 /* vuur: het geschilderde vuur flakkert, met gloed en vonken; x midden, top en voet van de vlam, h halve breedte */
 vuur(c,t,b,x,top,voet,h,k='#ff7a2a',v='#ffc070',i=0){const D=DC,H=voet-top;D.rijen(c,b,[x-h-10,x-h,x+h,x+h+10],top-4,voet,u=>Math.min(1,(1-u)*5)*(Math.sin(u*Math.PI*.62)*(1.1-u)*h*.2*Math.sin(t*8+i*2-u*H*.075)+(1-u)*h*.07*Math.sin(t*13+i+u*H*.05)),2);const f=D.kaars(t,i);D.bij(c,()=>{D.licht(c,k,x,voet-H*.45,H*1.5+h,.2+.22*f);for(let j=0;j<8;j++){const z=BGH.r(j,i+3),p=(BGH.r(j,i+1)+t*(.16+.2*z))%1;D.licht(c,v,x+(BGH.r(j,i+2)-.5)*h*1.4+Math.sin(t*1.6+j*3)*h*.5*p,voet-H*.6-p*H*1.8,1.4+h*.05*(1+z),(1-p)*.95)}})},
 /* iets dat aan een touw of ketting hangt: wiegt, en geeft als het een lamp is licht */
 hang(c,t,b,X,y0,y1,a,i=0,k,r=0){const D=DC,d=Math.sin(t*1.05+i*1.7);D.rijen(c,b,X,y0,y1,u=>a*d*u*Math.min(1,(1-u)*14),3);if(k){const x=(X[1]+X[2])/2+a*d*.8,y=y1-(X[2]-X[1])*.75,f=D.kaars(t*.5,i);D.bij(c,()=>{D.licht(c,k,x,y,r,.24+.2*f);D.licht(c,'#fff2cc',x,y,r*.28,.25*f)})}},
 kaarsen(c,t,L,k='#ffb44a',r=26){DC.bij(c,()=>L.forEach(([x,y],i)=>{const f=DC.kaars(t*.8,i);DC.licht(c,k,x,y,r,.3+.4*f);DC.licht(c,'#fff0c0',x+Math.sin(t*5+i*3)*.8,y,r*.24,.4+.4*f,r*.4)}))},
 sterren(c,t,n,h,k='#fff',seed=0){c.fillStyle=k;for(let i=0;i<n;i++)DC.ster(c,20+BGH.r(i,seed+1)*1240,12+BGH.r(i,seed+2)*h,3.5+5*BGH.r(i,seed+3),Math.max(0,Math.sin(t*(.7+BGH.r(i,seed+4))+i*2.3))*.85);c.globalAlpha=1},
 as(c,t,n,k,a=1){c.fillStyle=k;for(let i=0;i<n;i++){const z=BGH.r(i,14);c.globalAlpha=(.14+.3*z)*a;BGH.stip(c,(BGH.r(i,11)*1320+Math.sin(t*.5+i)*26+t*6*z)%1320-20,(BGH.r(i,12)*760+t*(9+20*z))%760-20,.8+1.7*z)}c.globalAlpha=1},
 vonken(c,t,n,k,a=1){DC.bij(c,()=>{for(let i=0;i<n;i++){const z=BGH.r(i,3),p=(BGH.r(i,2)+t*(.02+.04*z))%1;DC.licht(c,k[i%k.length],(BGH.r(i,1)*1300+Math.sin(t*.7+i*2)*36+t*8*z)%1300-10,730-p*680,2+3*z,Math.sin(p*Math.PI)*(.5+.5*Math.sin(t*2+i*2.7))*a)}})},
 vlieg(c,t,n,k,vak,r=7){DC.bij(c,()=>{for(let i=0;i<n;i++){const[x,y]=vak(BGH.r(i,1),BGH.r(i,2));DC.licht(c,k[i%k.length],x+Math.sin(t*.5+i*2)*30,y+Math.sin(t*.7+i*3)*18,r*(.6+.7*BGH.r(i,3)),Math.max(0,Math.sin(t*1.2+i*1.9)))}})},
 /* vallend water of lava binnen een smal vak */
 waterval(c,t,x0,x1,y0,y1,k=['#ffffff','#b8dcf4'],a=.5,v=.6){c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();c.lineCap='round';const n=Math.round((x1-x0)*.5)+5,h=y1-y0;for(let i=0;i<n;i++){const p=(BGH.r(i,1)+t*v*(.7+.6*BGH.r(i,2))*110/h)%1,x=x0+2+BGH.r(i,3)*(x1-x0-4);c.globalAlpha=a*Math.sin(p*Math.PI);c.strokeStyle=k[i%k.length];c.lineWidth=1+2*BGH.r(i,4);c.beginPath();c.moveTo(x,y0+p*h-12);c.lineTo(x,y0+p*h+14+12*p);c.stroke()}c.restore();c.globalAlpha=1;c.lineCap='butt'},
 regen(c,t,k='#cfd8ff',dicht=1){c.strokeStyle=k;for(const[n,br,al,v,l]of[[70*dicht|0,1,.24,900,26],[34*dicht|0,1.7,.34,1250,44]]){c.lineWidth=br;c.globalAlpha=al;c.beginPath();for(let i=0;i<n;i++){const q=BGH.r(i,n)*820+t*v,y=q%820-60,x=BGH.r(i+Math.floor(q/820)*31,n+1)*1420-y*.2;c.moveTo(x,y);c.lineTo(x-l*.2,y+l)}c.stroke()}c.globalAlpha=1},
 /* kringen van druppels in plassen; P: lijst van [x,y,halve breedte,halve hoogte] */
 kringen(c,t,P,n,k='#d8c0ff'){c.lineWidth=1.1;c.strokeStyle=k;for(let i=0;i<n;i++){const u=t*1.6+i*.37,m=Math.floor(u),p=u-m,[x,y,w,h]=P[i%P.length];c.globalAlpha=(1-p)*.55;c.beginPath();c.ellipse(x+(BGH.r(i+m*17,1)-.5)*1.5*w,y+(BGH.r(i+m*17,2)-.5)*1.3*h,2+12*p,(2+12*p)*.3,0,0,7);c.stroke()}c.globalAlpha=1},
 bellen(c,t,L,k='#e4ffa8'){L.forEach(([x,y],i)=>{const p=(t*.16+BGH.r(i,1)*3)%1;c.lineWidth=1.4;c.strokeStyle=k;if(p<.6){const r=2+11*p/.6;c.globalAlpha=.75;c.fillStyle='#d6f08a38';c.beginPath();c.arc(x,y,r,Math.PI,0);c.ellipse(x,y,r,r*.3,0,0,Math.PI);c.fill();c.stroke();c.fillStyle='#fff';BGH.stip(c,x-r*.4,y-r*.5,r*.14)}else{const q=(p-.6)/.4;c.globalAlpha=(1-q)*.6;for(const e of[1,.6]){c.beginPath();c.ellipse(x,y,(10+44*q)*e,(3+13*q)*e,0,0,7);c.stroke()}}});c.globalAlpha=1},
 /* noorderlicht: het geschilderde licht als losse laag, die zacht schuift en ademt */
 noorder(c,t,m,a=.25){DC.bij(c,()=>{for(let i=0;i<3;i++){c.save();c.translate(18*Math.sin(t*.22+i*2.1),8*Math.sin(t*.31+i));DC.op(c,m,a+a*Math.sin(t*.45+i*2.1));c.restore()}})},
 vlag(c,t,b,x0,x1,Y,a,i=0,terug){DC.kolommen(c,b,Y,x0,x1,u=>(terug?1-u:u)*a*Math.sin(t*3.4+i-(terug?1-u:u)*4),3)},
 /* vliegend dier: het hele lijf deint, en alles boven het lijf (de vleugels) slaat op en neer */
 vlucht(c,b,[x0,xa,xb,x1],[y0,ya,ym,yb,y1],dx,dy,e){const K=(x,w,u,p,f)=>{const d=dy*f,g=e*f,S=[y0,ya,ym,yb,y1],V=[y0,ya+d+g,ym+d,yb+d,y1];for(let j=0;j<3;j++)DC.stuk(c,b,x,S[j],w,S[j+1]-S[j],u,V[j],p,V[j+1]-V[j]);/* onder het lijf loopt de verschuiving terug naar nul, zodat de bergen aansluiten */for(let j=0;j<9;j++){const g=1-(j+.5)/9,h=(y1-yb)/9,H=(y1-V[3])/9;DC.stuk(c,b,x,yb+j*h,w,h,x+(u-x)*g,V[3]+j*H,w+(p-w)*g,H)}},n=10;for(let i=0;i<n;i++){const f=(i+.5)/n,w=(xa-x0)/n,p=(xa+dx-x0)/n,v=(x1-xb)/n,q=(x1-xb-dx)/n;K(x0+i*w,w,x0+i*p,p,f);K(xb+i*v,v,xb+dx+i*q,q,1-f)}K(xa,xb-xa,xa+dx,xb-xa,1)},
 /* gekleurde lichtjes in groepjes, zodat ze los van elkaar knipperen */
 lampjes(c,t,naam,b,vak,keur,n=3,cel=11,min=.12,v=1.9,vaag=4){/* cel: vakjes van zoveel pixels, of een lijst middelpunten waarvan de dichtstbijzijnde telt */
  const groep=(x,y)=>{if(!Array.isArray(cel))return Math.floor(BGH.r(Math.floor(x/cel),Math.floor(y/cel)+1)*n);let w=0,m=1e9;for(let j=0;j<cel.length;j++){const d=(cel[j][0]-vak[0]-x)**2+(cel[j][1]-vak[1]-y)**2;if(d<m){m=d;w=j}}return Math.floor(BGH.r(w,7)*n)};DC.bij(c,()=>{for(let i=0;i<n;i++)DC.op(c,DC.gloed(naam,'g'+i,b,vak,(r,g,b,x,y)=>keur(r,g,b,x,y)&&groep(x,y)===i?1:0,vaag),min+(1-min)*Math.max(0,Math.sin(t*v+i*2.1))**1.5)})}
});
const WARM=(r,g,b)=>r>205&&g>140&&r-b>70?1:0,FEL=(r,g,b)=>{const h=Math.max(r,g,b);return h>175&&h-Math.min(r,g,b)>80?1:0};
const DECORL={
kerst(c,t,b){const D=DC;
 D.rijen(c,b,[610,645,755,790],572,704,(u,y)=>Math.sin(u*Math.PI)*2.6*Math.sin(y*.3-t*2),3);D.mist(c,t,'#a9bdd6',385,46,.13,6,7);
 D.hang(c,t,b,[112,129,201,212],275,470,4,0,'#ffb84a',105);D.hang(c,t,b,[1068,1084,1153,1166],140,344,4,1.4,'#ffb84a',105);
 D.bij(c,()=>{D.licht(c,'#ffe6b0',843,144,80,.2+.08*Math.sin(t*.6));D.licht(c,'#ffc878',640,300,420,.08+.04*Math.sin(t*.4),90);D.flits(c,t,['#ffe0a0','#ffc870'],22,(u,v)=>[700+(u-.5)*(60+120*v),520+v*170],11,1,.16)});
 D.sterren(c,t,14,190,'#fff6e0');BGH.vlok(c,t,70,.85)},
sneeuwnacht(c,t,b){const D=DC;
 D.rijen(c,b,[218,238,345,362],0,222,u=>Math.sin(u*Math.PI)*6*Math.sin(t*.9+u*5));D.rook(c,t,'#c8d2e4',282,222,170,28,.26,7,14);
 D.rijen(c,b,[800,828,968,998],494,614,(u,y)=>Math.sin(u*Math.PI)*2.2*Math.sin(y*.34-t*1.6),3);
 D.lampjes(c,t,'sneeuwnacht',b,[155,240,365,140],FEL,3,8);
 D.bij(c,()=>{D.op(c,D.gloed('sneeuwnacht','w',b,[180,290,300,130],(r,g,b)=>r>225&&g>150&&b<150?1:0,6),.15+.25*D.kaars(t*.4));D.licht(c,'#ffc060',330,390,190,.1+.05*D.kaars(t*.4),70);D.licht(c,'#fff2c8',907,142,130+8*Math.sin(t*.5),.18+.07*Math.sin(t*.5));D.flits(c,t,['#fff4d0'],18,(u,v)=>[898+(u-.5)*(110+80*v),500+v*120],10,.9,.14)});
 D.sterren(c,t,18,210);D.mist(c,t,'#9db4d4',430,36,.13,6,7);BGH.vlok(c,t,80,.85)},
noorderlicht(c,t,b){const D=DC;
 D.noorder(c,t,D.gloed('noorderlicht','a',b,[0,0,1280,390],(r,g,b,x,y)=>y<380&&(g>88&&g-r>40||r>62&&r-g>22&&b>80)?Math.min(1,Math.abs(g-r)/90):0,9),.15);
 D.rijen(c,b,[340,380,1030,1065],505,612,(u,y)=>Math.sin(u*Math.PI)*4*Math.sin(y*.16-t*1.3),3);D.sterren(c,t,16,220);
 D.bij(c,()=>{for(let i=0;i<9;i++){const x=(BGH.r(i,1)*1500+t*9*(i%2?1:-1)+1e5)%1500-110;D.licht(c,i%3?'#4fe08a':'#a060d8',x,150+90*BGH.r(i,2),40+50*BGH.r(i,3),.13+.12*Math.sin(t*.6+i*2),190)}D.licht(c,'#ffb04a',227,573,130,.18+.1*D.kaars(t*.5,2),80);D.licht(c,'#ffa040',400,655,170,.14+.1*D.kaars(t),34);D.flits(c,t,['#7ff0b0','#c090f0'],16,(u,v)=>[430+u*560,515+v*95],12,.8,.12)});
 D.vuur(c,t,b,400,565,640,24);D.mist(c,t,'#9ac0cc',455,34,.12,6,7);BGH.vlok(c,t,34,.6)},
haardvuur(c,t,b){const D=DC;
 /* sneeuw achter de ruitjes */
 c.save();c.beginPath();for(const[x,w]of[[166,61],[236,61],[304,55]])for(const[y,h]of[[176,78],[262,74],[348,73],[431,70]])c.rect(x,y,w,h);c.clip();c.fillStyle='#e8f0fa';for(let i=0;i<34;i++){const z=BGH.r(i,3);c.globalAlpha=.4+.5*z;BGH.stip(c,166+(BGH.r(i,1)*200+Math.sin(t*.7+i)*9+t*4)%200,172+(BGH.r(i,2)*340+t*(16+24*z))%340,1+1.9*z)}c.restore();c.globalAlpha=1;
 [[474,528],[534,585],[746,799]].forEach(([x,y],i)=>D.hang(c,t,b,[x-5,x,y,y+5],392,484,1.5,i*1.3));
 D.vuur(c,t,b,639,505,622,50);D.lampjes(c,t,'haardvuur',b,[925,215,355,470],(r,g,b)=>r>225&&g>185&&b<215&&r-b>35?1:0,3,16,.2,1.5);
 D.kaarsen(c,t,[[484,320],[512,296],[540,322],[52,590]]);D.rook(c,t*1.6,'#fff4e4',112,583,66,16,.3,6,4);
 D.bij(c,()=>{const f=D.kaars(t);D.licht(c,'#ff8a3a',640,600,480,.12+.1*f,260);D.licht(c,'#ff9a4a',640,700,360,.12+.12*f,50);D.licht(c,'#ffd078',889,262,110,.18+.08*D.kaars(t*.3,2));D.licht(c,'#ffe08a',1136,140,75,.3+.14*Math.sin(t*1.6))})},
vuur(c,t,b){const D=DC;
 D.rook(c,t,'#2a1a18',585,190,230,46,.5,9,50);D.rook(c,t+4,'#2a1a18',318,232,150,24,.4,7,34);D.rook(c,t+8,'#2a1a18',690,236,150,24,.4,7,40);
 D.vlag(c,t,b,117,264,[368,382,464,482],9,0);D.vlag(c,t,b,1118,1232,[405,420,578,592],7,1);D.vlag(c,t,b,788,826,[298,304,332,338],3,2);D.vlag(c,t,b,961,1009,[284,290,330,336],3.4,3);
 D.mist(c,t,'#c08468',610,70,.12,6,9);D.mist(c,t+40,'#8a5a4a',455,40,.12,5,-6);
 D.bij(c,()=>{D.licht(c,'#ff6a20',560,230,360,.12+.1*D.kaars(t*.6),220);D.op(c,D.gloed('vuur','w',b,[350,100,600,360],(r,g,b)=>r>200&&g>95&&b<110?1:0,5),.2+.45*D.kaars(t*.6,1))});
 D.vuur(c,t,b,197,490,542,26,undefined,undefined,1);D.vuur(c,t,b,435,512,582,32,undefined,undefined,2);D.vuur(c,t,b,311,232,250,9,undefined,undefined,3);D.vuur(c,t,b,556,198,236,13,undefined,undefined,4);D.vuur(c,t,b,671,238,258,9,undefined,undefined,5);
 D.kaarsen(c,t,[[809,440],[884,440]],'#ff9a3a',30);D.vonken(c,t,34,['#ff8a3a','#ffd08a']);D.as(c,t,30,'#cbb8a8')},
eclips(c,t,b){const D=DC,X=640,Y=176;
 [[[126,140,223,231],[226,238,351,360],0],[[231,235,271,284],[316,326,381,390],1.7],[[1040,1054,1133,1135],[224,236,351,360],3],[[1135,1138,1168,1184],[316,326,374,384],4.4]].forEach(([x,y,i])=>D.rek(c,b,x,y,0,6*Math.sin(t*.7+i)));
 D.bij(c,()=>{c.save();c.beginPath();c.rect(0,0,1280,720);c.moveTo(X+96,Y);c.arc(X,Y,96,0,2*Math.PI,true);c.clip('evenodd');const s=.5+.5*Math.sin(t*.7);D.licht(c,'#ff7a20',X,Y,250+20*s,.3+.2*s);for(let i=0;i<14;i++){const h=i*Math.PI/7+t*.05,l=150+50*Math.sin(t*.9+i*2.3);D.bundel(c,'#ffc060',X+Math.cos(h)*88,Y+Math.sin(h)*88,h,l-60,20,.3+.16*Math.sin(t*1.1+i*1.7))}c.lineWidth=7;c.strokeStyle='#ffd88a';c.globalAlpha=.3+.25*s;c.beginPath();c.arc(X,Y,97,0,7);c.stroke();c.restore();for(let i=0;i<4;i++)D.bundel(c,'#ff9a50',X,Y+100,1.05+i*.34+.03*Math.sin(t*.3+i),420,60,.08+.05*Math.sin(t*.5+i*2))});
 D.mist(c,t,'#c89070',470,60,.12,7,9);D.kaarsen(c,t,[[253,605],[277,622],[319,598],[967,598],[1000,618],[1024,605],[832,575],[478,533],[488,532],[385,520]]);D.vonken(c,t,34,['#ff9a4a','#ffd8a0']);D.as(c,t,40,'#d0b8a4')},
kathedraal(c,t,b){const D=DC,G=D.gloed('kathedraal','r',b,[80,0,1130,480],(r,g,b,x,y)=>{const h=Math.max(r,g,b);return h>125&&h-Math.min(r,g,b)>45&&!(x>470&&x<650&&y>150&&y<290)?1:0},6);
 D.hang(c,t,b,[546,560,720,734],0,304,4,0,'#ffb850',150);
 D.bij(c,()=>{D.op(c,G,.2+.14*Math.sin(t*.5));const s=i=>.13+.07*Math.sin(t*.45+i*1.7);D.bundel(c,'#ffe08a',365,50,.78,520,95,s(0));D.bundel(c,'#7ab0ff',440,140,.9,440,70,s(1));D.bundel(c,'#ff7a8a',915,50,2.36,520,95,s(2));D.bundel(c,'#ffe49a',150,330,.62,440,80,s(3));D.bundel(c,'#7aa8ff',1130,330,2.52,440,80,s(4));
  D.licht(c,'#ffe08a',380,668,190,.1+.05*Math.sin(t*.45),28);D.licht(c,'#7aa0ff',890,672,190,.1+.05*Math.sin(t*.45+4),28);
  for(let i=0;i<44;i++){const z=BGH.r(i,3);D.licht(c,i%3?'#ffe8b0':'#c0d0ff',(BGH.r(i,1)*1280+Math.sin(t*.3+i)*30+t*4*z)%1280,80+(BGH.r(i,2)*560+t*(4+6*z))%560,1.6+2.2*z,.3+.3*Math.sin(t+i*2))}});
 for(const[n,v]of[['l',[100,480,370,200]],['m',[555,165,170,90]],['q',[810,480,370,200]]])D.lampjes(c,t,'kathedraal'+n,b,v,(r,g,b)=>r>225&&g>165&&b<215?1:0,3,10,.35,2.6,4)},
asregen(c,t,b){const D=DC;
 D.rijen(c,b,[500,515,560,572],440,512,u=>Math.sin(u*Math.PI)*4*Math.sin(t*1.2+u*4));D.rook(c,t,'#d8c8b8',520,512,90,18,.28,6,8);D.mist(c,t,'#b89a80',560,46,.11,7,8);
 D.bij(c,()=>{const f=D.kaars(t);D.licht(c,'#ff7a2a',643,600,430,.14+.12*f,170);D.licht(c,'#ff9a4a',643,650,320,.1+.12*f,44)});
 D.vuur(c,t,b,643,472,618,54);D.hang(c,t,b,[274,286,343,352],76,250,4.5,.6,'#ffa83a',95);D.sterren(c,t,16,150,'#fff0dc');D.vonken(c,t,22,['#ff9a4a','#ffd08a']);D.as(c,t,54,'#d8ccc0',1.2)},
maannacht(c,t,b){const D=DC;
 D.rek(c,b,[908,928,1209,1226],[262,280,614,628],0,5*Math.sin(t*.6));
 c.save();c.beginPath();c.rect(330,440,590,280);c.clip();D.mist(c,t,'#c4b8ec',540,90,.2,8,14);c.restore();D.mist(c,t+50,'#a89cd8',455,44,.13,6,10);D.mist(c,t,'#8a8cc8',250,60,.1,5,-7);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*.55);D.licht(c,'#a8ccff',449,133,150+12*s,.18+.12*s);D.licht(c,'#c8b8ff',640,560,420,.05+.04*s,80)});
 D.vuur(c,t,b,236,122,182,20);D.sterren(c,t,18,230,'#fff4e4');D.vlieg(c,t,16,['#ffe0b0'],(u,v)=>[60+u*1180,300+v*320],5)},
moeras(c,t,b){const D=DC;
 D.mist(c,t,'#d0dcb0',430,60,.2,8,11);D.mist(c,t+60,'#b8c890',300,80,.12,6,-7);D.mist(c,t+30,'#dce8b8',530,40,.12,6,15);
 D.hang(c,t,b,[195,203,247,255],352,468,3.5,0,'#ffc860',80);D.hang(c,t,b,[1013,1021,1064,1073],382,490,3.5,1.5,'#ffc860',80);
 D.rijen(c,b,[180,205,290,310],110,170,u=>u*2*Math.sin(t*.8)*Math.min(1,(1-u)*8));
 D.bij(c,()=>{D.licht(c,'#f4f8c0',807,100,170+12*Math.sin(t*.4),.16+.08*Math.sin(t*.4));for(let i=0;i<4;i++)D.bundel(c,'#f0f4b8',807,100,1.2+i*.3+.02*Math.sin(t*.3+i),480,60,.07+.05*Math.sin(t*.4+i*1.8));D.flits(c,t,['#f0ffc0'],20,(u,v)=>[420+u*560,540+v*110],12,.8,.12)});
 D.bellen(c,t,[[769,618],[843,582],[1073,560],[340,536],[253,558],[640,650],[900,660],[560,540]],'#f0ffc8');D.vlieg(c,t,18,['#e8ff90'],(u,v)=>[u*1280,260+v*380],5)},
stad(c,t,b){const D=DC;
 D.rek(c,b,[850,934,1037,1070],[150,180,230,250],22*Math.sin(t*.35),6*Math.sin(t*.8));
 D.bij(c,()=>{D.bundel(c,'#ffe2a0',459,371,-1.98+.3*Math.sin(t*.32),620,60,.34);D.bundel(c,'#a8b8ff',440,372,-1.7+.34*Math.sin(t*.27+1.5),620,50,.2);D.bundel(c,'#ffe2a0',708,407,-1.12+.3*Math.sin(t*.29+2.6),640,60,.34)});
 D.rijen(c,b,[0,3,200,232],165,600,u=>(1-u)**1.7*5*Math.sin(t*.7+u*2));D.rijen(c,b,[1034,1062,1277,1280],165,600,u=>(1-u)**1.7*5*Math.sin(t*.65+2+u*2));
 D.lampjes(c,t,'stad',b,[40,220,1200,330],(r,g,b)=>r>195&&g>95&&r-b>25?1:0,4,17,.05,.5,4);
 c.save();c.beginPath();c.moveTo(583,612);c.lineTo(200,720);c.lineTo(960,720);c.closePath();c.clip();D.rijen(c,b,[150,200,960,1010],612,720,(u,y)=>5*Math.sin(y*.13-t*1.8)+2.5*Math.sin(y*.31+t*1.3),3);D.bij(c,()=>{for(const[x,y,k,i]of[[305,686,'#ff7ad0',0],[487,642,'#ffc060',1],[693,646,'#50e8ff',2],[900,700,'#50e8ff',3]])D.licht(c,k,x,y,120,.28+.14*Math.sin(t*1.3+i*1.8),50);D.flits(c,t,['#ffffff','#ffe0f8'],18,(u,v)=>[583+(u-.5)*640*v,625+v*92],12,1.2,.2)});c.restore();
 D.bij(c,()=>{for(const[x,y,i]of[[273,211,0],[512,231,1],[593,303,2],[896,294,3],[189,391,4],[679,324,5],[1050,414,6]])D.licht(c,'#ff3a5a',x,y,11,Math.sin(t*2+i*1.7)>.35?.95:.12);const x=22*Math.sin(t*.35),y=6*Math.sin(t*.8);D.licht(c,'#d8f4ff',955+x,220+y,16,.6+.3*Math.sin(t*3));D.licht(c,'#ff4a5a',1031+x,190+y,12,Math.sin(t*6)>.2?.9:.1)});D.sterren(c,t,14,150)},
snelweg(c,t,b){const D=DC;
 D.rijen(c,b,[2,12,186,194],115,540,u=>(1-u)**1.7*5*Math.sin(t*.7+u*2));D.rijen(c,b,[1088,1094,1270,1279],115,540,u=>(1-u)**1.7*5*Math.sin(t*.66+2+u*2));
 /* de weg rijdt: geschilderde strepen weg, bewegende terug */
 c.drawImage(b,617,455,3,265,621,455,38,265);const g=.95,v=t*1.5%1;c.fillStyle='#f0dcd8';for(let i=0;i<26;i++){const d=.75+(i+1-v)*g,e=d+g*.42,y=436+284/d,z=436+284/e;if(y<456)break;const m=13/d,n=13/e;c.globalAlpha=Math.min(1,.45+.6/d);c.beginPath();c.moveTo(640-m,y);c.lineTo(640+m,y);c.lineTo(640+n,Math.max(z,455));c.lineTo(640-n,Math.max(z,455));c.fill()}c.globalAlpha=1;
 /* auto's: tegenliggers links, en rechts rijden ze weg */
 const A=[];for(let i=0;i<4;i++){const p=(t*.11+i/4)%1,L=i%2,d=L?9*(1-p)**2.2+.62:.62+9*p**1.4;A.push([640+(L?-215:215)/d,436+284/d,d,L,Math.min(1,p*(L?5:8))*Math.min(1,(1-p)*(L?12:5))])}A.sort((x,y)=>y[2]-x[2]);
 for(const[x,y,d,L,a]of A){const w=62/d,h=26/d;c.globalAlpha=a;c.fillStyle='#1d0f2c';c.beginPath();c.roundRect(x-w*.72,y-h*2.35,w*1.44,h*1.4,h*.5);c.fill();c.fillStyle='#2b1638';c.beginPath();c.roundRect(x-w,y-h*1.6,2*w,h*1.35,h*.4);c.fill();c.fillStyle=L?'#ff9a6a55':'#ffb07a66';c.beginPath();c.roundRect(x-w*.6,y-h*2.2,w*1.2,h*.6,h*.2);c.fill();c.fillStyle='#120818';c.fillRect(x-w*.92,y-h*.4,w*.34,h*.4);c.fillRect(x+w*.58,y-h*.4,w*.34,h*.4)}c.globalAlpha=1;
 D.bij(c,()=>{D.licht(c,'#ffb84a',640,320,270+14*Math.sin(t*.5),.16+.07*Math.sin(t*.5));
  for(const[x,y,d,L,a]of A)for(const q of[-1,1]){D.licht(c,L?'#fff0c0':'#ff4040',x+q*46/d,y-26/d,6+32/d,a*.8);D.licht(c,L?'#ffffff':'#ff9a8a',x+q*46/d,y-26/d,2+10/d,a*.8)}
  [[307,173,70],[975,173,70],[457,294,42],[825,294,42],[530,347,24],[752,347,24]].forEach(([x,y,r],i)=>D.licht(c,'#ffd88a',x,y,r,(.3+.16*D.kaars(t*.4,i))*D.buis(t*.6,i+3)))});
 D.zwerm(c,t,'#5a2448',5,150,7,44)},
zeezicht(c,t,b){const D=DC;
 D.rijen(c,b,[412,430,535,556],366,546,(u,y)=>Math.min(1,u*6)*3*Math.sin(y*.3-t*2),3);D.kolommen(c,b,[466,484,548,562],440,1160,(u,x)=>Math.min(1,u*8,(1-u)*8)*2.6*Math.sin(t*1.1+x*.008),8);
 D.rek(c,b,[690,734,796,840],[316,325,394,402],14*Math.sin(t*.16),1.2*Math.sin(t*1.2));
 D.rijen(c,b,[0,3,300,346],0,560,u=>(1-u)**1.7*7*Math.sin(t*.7+u*2));D.rijen(c,b,[942,974,1277,1280],0,515,u=>(1-u)**1.7*7*Math.sin(t*.64+2+u*2));
 D.bij(c,()=>{D.licht(c,'#ffc060',480,331,190+12*Math.sin(t*.5),.2+.08*Math.sin(t*.5));D.flits(c,t,['#ffe6a0','#ffc080'],26,(u,v)=>[480+(u-.5)*(80+130*v),368+v*170],11,1.1,.16);D.flits(c,t,['#ffc8d8'],18,(u,v)=>[600+u*640,375+v*90],11,.8,.13);D.licht(c,'#ff9a40',1001,640,190,.14+.12*D.kaars(t),40)});
 D.vuur(c,t,b,1001,522,622,34);D.zwerm(c,t,'#5a2a50',6,190,9,46)},
neonregen(c,t,b){const D=DC,V=[105,50,235,275],C=(r,g,b)=>b>180&&g>160&&r<190,P=(r,g,b)=>r>190&&b>150&&g<175,G=(r,g,b)=>r>205&&g>130&&b<170;
 D.rijen(c,b,[368,384,486,502],415,608,u=>Math.sin(u*Math.PI)*6*Math.sin(t*1.1+u*5));D.rook(c,t,'#b8a8d8',430,612,190,30,.3,8,16);
 D.rijen(c,b,[505,535,800,830],512,590,(u,y)=>Math.sin(u*Math.PI)*2.6*Math.sin(y*.3-t*2),3);D.rijen(c,b,[650,690,930,960],610,690,(u,y)=>Math.sin(u*Math.PI)*2.6*Math.sin(y*.3-t*2.2),3);D.rijen(c,b,[230,255,480,520],650,716,(u,y)=>Math.sin(u*Math.PI)*2.6*Math.sin(y*.3-t*2.1),3);
 D.bij(c,()=>{D.op(c,D.gloed('neonregen','c',b,V,(...a)=>C(...a)?1:0),(.45+.3*Math.sin(t*1.6))*D.buis(t,0));D.op(c,D.gloed('neonregen','p',b,V,(...a)=>P(...a)?1:0),(.4+.25*Math.sin(t*1.3+2))*D.buis(t,2));const s=t*.9%1;D.op(c,D.gloed('neonregen','g',b,V,(...a)=>G(...a)?1:0),s<.6?.85:.1);
  D.op(c,D.gloed('neonregen','m',b,[505,105,775,260],(...a)=>C(...a)||P(...a)?1:0,6),.3+.2*Math.sin(t*1.1+1));D.op(c,D.gloed('neonregen','w',b,[540,220,740,260],(r,g,b)=>r>215&&g>160&&r-b>35?1:0,7),.18+.1*D.kaars(t*.3));for(const x of[896,971])D.licht(c,'#ff3a5a',x,531,24,.35+.2*Math.sin(t*1.4));D.licht(c,'#ff6ac8',300,690,130,.14+.08*Math.sin(t*1.3+2),30);D.licht(c,'#5ae0ff',820,660,150,.1+.06*Math.sin(t*1.6),36)});
 D.kringen(c,t,[[805,648,120,34],[340,690,140,28],[640,565,130,30]],18);D.regen(c,t)},
arena(c,t,b){const D=DC;
 D.rek(c,b,[560,704,793,890],[92,117,157,182],60*Math.sin(t*.14),3*Math.sin(t*.7));
 [[64,102,[138,145,193,200]],[130,163,[172,178,221,227]],[190,218,[208,214,251,257]],[243,268,[230,237,271,276]]].forEach(([x,y,Y],i)=>D.vlag(c,t,b,x,y,Y,3.4,i));[[1216,1254,[138,144,183,190]],[1149,1183,[170,176,213,219]],[1086,1114,[207,213,244,250]],[1031,1058,[231,237,266,272]]].forEach(([x,y,Y],i)=>D.vlag(c,t,b,x,y,Y,3.4,i+4));
 D.bij(c,()=>{D.licht(c,'#ffc060',638,330,330,.12+.06*Math.sin(t*.5),130);const L=D.gloed('arena','l',b,[0,395,1280,220],(r,g,b)=>{const h=Math.max(r,g,b);return h>200&&h-Math.min(r,g,b)>110?1:0},6);D.op(c,L,.2+.1*Math.sin(t*1.2));const p=t*.3%1*1500-150;for(const x of[640-Math.abs(p-600)*1,640+Math.abs(p-600)*1]){for(const w of[95,70,45,22]){c.save();c.beginPath();c.rect(x-w,390,2*w,230);c.clip();D.op(c,L,.2);c.restore()}}
  D.licht(c,'#ff8a30',225,575,150,.16+.09*Math.sin(t*1.8),80);D.licht(c,'#4ac8ff',1058,575,150,.16+.09*Math.sin(t*1.8+1.6),80);
  for(const[x,h]of[[376,1.42],[903,1.72]]){D.licht(c,'#fff2c0',x,250,80,.35+.1*Math.sin(t*2+x));D.bundel(c,'#fff0c0',x,262,h+.1*Math.sin(t*.45+x),400,110,.18);D.bundel(c,'#ffe8c0',x,240,h>1.5?-1.25+.12*Math.sin(t*.4):-1.89-.12*Math.sin(t*.4),300,70,.1)}
  D.flits(c,t,['#ffffff','#ffd8a8'],26,(u,v)=>[u*1280,360+Math.abs(u-.5)*-30+v*110],7,2)});D.mist(c,t,'#ffc0a0',250,60,.09,5,8)},
turbo(c,t,b){const D=DC,X=639,Y=410,G=D.gloed('turbo','l',b,[0,0,1280,720],(r,g,b,x,y)=>{const h=Math.max(r,g,b);return h>195&&h-Math.min(r,g,b)>70?1:0},6);
 D.bij(c,()=>{D.op(c,G,.12+.06*Math.sin(t*2));
  /* lichtgolven die uit de diepte op je af komen */
  for(let i=0;i<3;i++){const p=(t*.42+i/3)%1,r=30*Math.pow(28,p);c.save();c.beginPath();c.arc(X,Y,r*1.35,0,7);c.arc(X,Y,r*.8,0,7,true);c.clip('evenodd');D.op(c,G,.85*Math.min(1,p*4));c.restore()}
  for(let i=0;i<46;i++){const p=(BGH.r(i,1)+t*(.35+.35*BGH.r(i,2)))%1,h=BGH.r(i,3)*6.283,r=26*Math.pow(32,p),l=r*.22,x=Math.cos(h),y=Math.sin(h);c.globalAlpha=Math.min(1,p*3)*.6;c.strokeStyle=x<0?'#ffb070':'#90e8ff';c.lineWidth=.6+2.6*p;c.beginPath();c.moveTo(X+x*r,Y+y*r);c.lineTo(X+x*(r+l),Y+y*(r+l));c.stroke()}
  const f=.5+.5*Math.sin(t*3);D.licht(c,'#ffe0a8',X,Y,150+24*f,.26+.18*f);D.licht(c,'#ffffff',X,Y,40,.35);D.licht(c,'#ffd8a0',X,Y+110,60,.2+.1*f,120)})},
hexveld(c,t,b){const D=DC,K=(r,g,b)=>{const h=Math.max(r,g,b);return h>140&&h-Math.min(r,g,b)>90?1:0};
 [[163,260,85,206],[333,403,92,187],[264,320,225,297],[427,473,281,338],[944,1020,88,184],[1035,1116,165,270],[896,948,260,325],[772,808,309,350]].forEach(([x,y,z,w],i)=>{const q=.953;D.rek(c,b,[x*q-10,x*q-2,y*q+2,y*q+10],[z*q-10,z*q-3,w*q+3,w*q+10],0,5*Math.sin(t*.8+i*1.3))});
 /* panelen lichten in groepjes op, met een golf die van de zijkanten naar het midden loopt */
 D.lampjes(c,t,'hexveld',b,[0,180,1280,390],K,4,[[101,249],[169,316],[226,369],[317,380],[356,413],[97,453],[166,495],[436,361],[518,365],[476,438],[559,436],[317,495],[800,339],[760,413],[842,413],[882,385],[923,413],[961,380],[1004,339],[1109,229],[1178,249],[1111,406],[1182,451],[1186,533],[962,495]],.04,1.1,7);
 D.bij(c,()=>{const G=D.gloed('hexveld','a',b,[0,60,1280,660],K,7),p=t*.22%1;for(const x of[p*640,1280-p*640]){for(const w of[90,70,50,30,14]){c.save();c.beginPath();c.rect(x-w,0,2*w,720);c.clip();D.op(c,G,.15*Math.sin(p*Math.PI));c.restore()}}
  D.licht(c,'#ff8a30',200,640,280,.1+.05*Math.sin(t),90);D.licht(c,'#30c8ff',1080,640,280,.1+.05*Math.sin(t+2),90)});D.vlieg(c,t,26,['#ff9a50','#60e0ff'],(u,v)=>[u*1280,60+v*420],5)},
ijsbrug(c,t,b){const D=DC;
 D.noorder(c,t,D.gloed('ijsbrug','a',b,[270,0,960,260],(r,g,b,x,y)=>y<250&&g>85&&g-r>34?Math.min(1,(g-r)/80):0,9),.2);
 D.waterval(c,t,357,403,262,366);D.waterval(c,t,946,1010,205,345);D.waterval(c,t,612,680,494,665,undefined,.3,.4);D.waterval(c,t,644,676,340,398,undefined,.3,.4);
 D.rook(c,t*1.5,'#d0e4f4',380,384,40,40,.3,6);D.rook(c,t*1.5+3,'#d0e4f4',976,365,50,56,.3,6);D.mist(c,t,'#b0d0e8',655,70,.16,8,9);D.mist(c,t+40,'#a0c4e0',335,40,.1,6,7);
 [[195,302,364,24],[295,294,340,17],[1000,302,342,17],[1089,298,364,24]].forEach(([x,y,z,h],i)=>D.vuur(c,t,b,x,y,z,h,'#2a9aff','#a0e8ff',i));
 D.bij(c,()=>D.licht(c,'#a0e8ff',640,418,210,.12+.07*Math.sin(t*.9),22));D.sterren(c,t,16,190);BGH.vlok(c,t,54,.75)},
kristalwoud(c,t,b){const D=DC,K=(r,g,b)=>{const h=Math.max(r,g,b);return h>178&&h-Math.min(r,g,b)>55?1:0};
 [[424,430,470,478,236,348,3,0],[210,218,268,276,215,300,2,1]].forEach(([a,b1,c1,d,y,z,m,i])=>D.rijen(c,b,[a,b1,c1,d],y,z,u=>m*u*Math.min(1,(1-u)*8)*Math.sin(t*.8+i)));
 D.rijen(c,b,[590,620,740,765],496,552,(u,y)=>Math.sin(u*Math.PI)*2.4*Math.sin(y*.34-t*1.6),3);
 D.lampjes(c,t,'kristalwoud',b,[40,405,1220,275],(r,g,b,x,y)=>x>540&&x<685||x>420&&x<700&&y>70?0:K(r,g,b),4,[[83,600],[127,547],[186,586],[144,633],[214,624],[222,476],[250,466],[273,500],[435,438],[460,438],[547,424],[738,433],[759,490],[1029,509],[1055,486],[1089,486],[1124,595],[1178,581],[1216,619],[1102,648]],.12,.9,7);
 D.bij(c,()=>{[[125,570,'#4ab8ff'],[190,600,'#60ff90'],[250,480,'#70ff90'],[460,438,'#60b0ff'],[762,488,'#c070ff'],[1050,480,'#50b8ff'],[1178,580,'#b860ff'],[1125,620,'#70ff90']].forEach(([x,y,k],i)=>D.licht(c,k,x,y,100,.14+.12*Math.sin(t*.9+i*1.6)));for(let i=0;i<5;i++)D.bundel(c,'#b0fff0',720+i*26,20,2.04-i*.06+.015*Math.sin(t*.3+i),500,38,.11+.07*Math.sin(t*.45+i*1.9));D.flits(c,t,['#b0fff8'],24,(u,v)=>[610+(u-.5)*(180+190*v),500+v*190],12,.9,.13)});
 D.mist(c,t,'#7fc8c4',455,40,.13,7,8);
 for(let i=0;i<14;i++){const z=BGH.r(i,3),p=(BGH.r(i,2)+t*(.02+.02*z))%1,x=(BGH.r(i,1)*1360+t*(10+12*z)+Math.sin(t*.9+i)*34)%1360-40,s=5+5*z,k=['#70f0b0','#60d8ff','#c080ff'][i%3];c.save();c.translate(x,60+p*620);c.rotate(Math.sin(t*1.1+i)*1.2+i);c.scale(1,.4+.6*Math.abs(Math.sin(t*1.3+i)));c.globalAlpha=Math.sin(p*Math.PI)*.9;c.fillStyle=k;c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(0,-s*.9,s,0);c.quadraticCurveTo(0,s*.9,-s,0);c.fill();c.restore();D.bij(c,()=>D.licht(c,k,x,60+p*620,s*2.6,.3*Math.sin(p*Math.PI)))}
 D.vlieg(c,t,22,['#a0ffd8','#90e0ff'],(u,v)=>[u*1280,200+v*460],5)},
torenlaan(c,t,b){const D=DC,e=4*Math.sin(t*.9)-3,f=4*Math.sin(t*.9+2)-3;
 D.rek(c,b,[250,267,323,342],[98,122,249,258],0,e);D.rek(c,b,[958,982,1037,1039],[100,128,251,262],0,f);
 [[225,255,284,372],[358,382,306,378],[927,954,312,384],[1053,1081,288,376]].forEach(([x,y,z,w],i)=>D.rijen(c,b,[x-3,x,y,y+3],z,w,u=>u*2*Math.sin(t*1.5+u*3+i)*Math.min(1,(1-u)*10),3));
 D.mist(c,t,'#f0dcc0',430,40,.13,6,7);D.mist(c,t,'#ffc8b0',215,90,.09,6,6);
 D.bij(c,()=>{for(const[x,k,l,q,i]of[[295,'#3ab0ff','#c0ecff',e,0],[1010,'#ff4a50','#ffd0c8',f,2]]){const s=.5+.5*Math.sin(t*1.4+i);D.licht(c,k,x,187+q,120+16*s,.3+.22*s);for(let j=0;j<9;j++){const h=t*(.7+.05*j)+j*.7,z=Math.sin(h);D.licht(c,l,x+Math.cos(h)*(44+j*3),187+q+(j-4)*13+z*8,3+2*(z+1),.45+.4*z)}}D.licht(c,'#ffc060',640,330,330,.1+.05*Math.sin(t*.5),90)});
 D.vlieg(c,t,20,['#ffe890'],(u,v)=>[u*1280,500+v*190],5);D.zwerm(c,t,'#6a4058',5,150,7,48)},
drakenkuil(c,t,b){const D=DC,w=Math.sin(t*2.1),K=(r,g,b)=>r>205&&g>75&&g<225&&b<95?1:0;
 D.vlucht(c,b,[200,262,562,660],[6,50,183,270,306],11*Math.sin(t*.35),-6*w+3*Math.sin(t*.6),13+13*w);
 D.waterval(c,t,392,432,455,545,['#ffd060','#ff7a20'],.6,.35);D.waterval(c,t,834,856,442,494,['#ffd060','#ff7a20'],.6,.3);D.waterval(c,t,718,744,604,655,['#ffd060','#ff7a20'],.6,.3);D.waterval(c,t,806,818,628,680,['#ffd060','#ff7a20'],.6,.3);
 D.bij(c,()=>{const L=D.gloed('drakenkuil','l',b,[180,310,740,410],K,7);D.op(c,L,.3+.16*Math.sin(t*1.1));D.licht(c,'#ff6a20',470,555,230,.14+.08*Math.sin(t*.9),60);D.licht(c,'#ff6a20',740,670,230,.14+.08*Math.sin(t*.9+1.5),50);D.licht(c,'#ffc050',774,310,170,.2+.08*Math.sin(t*.5));D.licht(c,'#ffd890',985,515,130,.2+.16*Math.sin(t*1.8),80);
  D.flits(c,t,['#ffe080'],18,(u,v)=>v<.6?[340+u*260,540+v*60]:[620+u*230,650+(v-.6)*140],10,.9,.25);[[134,590,'#ff4a40'],[294,645,'#40b8ff'],[275,528,'#50ff70'],[196,470,'#a860ff'],[1045,640,'#50ff80'],[1172,590,'#a860ff']].forEach(([x,y,k],i)=>D.licht(c,k,x,y,i>1&&i<4?55:95,.2+.15*Math.sin(t*1.1+i*1.4)))});
 D.rook(c,t,'#4a2020',1020,185,170,40,.35,7,34);D.mist(c,t,'#b85a40',420,50,.12,6,8);D.vonken(c,t,48,['#ff9a3a','#ffd880']);
 /* rook uit de bek */
 D.rook(c,t*2,'#2a1410',553+11*Math.sin(t*.35),218-6*w,26,9,.35,4,30)},
schaduweiland(c,t,b){const D=DC;
 [[[204,213,239,248],[68,83,120,130],0],[[96,111,154,160],[162,176,231,240],1.6],[[1116,1129,1160,1170],[138,152,199,208],3.1]].forEach(([x,y,i])=>D.rek(c,b,x,y,2*Math.sin(t*.7+i),6*Math.sin(t*1.05+i)));
 [[[198,207,253,261],197,306,75],[[112,120,163,172],268,389,75],[[1025,1034,1081,1090],170,276,75],[[1099,1106,1147,1155],232,346,65],[[960,965,989,995],408,463,40]].forEach(([x,y,z,r],i)=>D.hang(c,t,b,x,y,z,3,i*1.1,'#b0ff70',r));
 D.rijen(c,b,[398,416,498,516],578,632,(u,y)=>Math.sin(u*Math.PI)*3*Math.sin(y*.34-t*1.7),3);
 D.mist(c,t,'#8fd8c0',545,60,.19,8,11);D.mist(c,t+50,'#6fb8a8',440,60,.14,6,-8);D.mist(c,t+20,'#a8e8d0',640,40,.12,6,15);
 D.bij(c,()=>{const s=.5+.5*Math.sin(t*.5);D.licht(c,'#b0ffe8',384,132,150+12*s,.17+.1*s);for(const[x,y,i]of[[226,103,0],[133,205,1.6],[1144,178,3.1]])D.licht(c,'#50ffe0',x+2*Math.sin(t*.7+i),y+6*Math.sin(t*1.05+i),62,.32+.16*Math.sin(t*1.7+i));D.licht(c,'#50d8a0',840,400,300,.08+.05*s,90);D.flits(c,t,['#a0ffd0'],18,(u,v)=>[420+u*480,490+v*160],11,.8,.12)});
 /* kleine dwaallichtjes die verdwijnen en verderop terugkomen */
 D.bij(c,()=>{for(let i=0;i<5;i++){const u=t*.13+i*.37,m=Math.floor(u),p=u-m;D.licht(c,'#70ffe0',330+BGH.r(i+m*7,1)*620+Math.sin(t+i)*20,440-BGH.r(i+m*7,2)*200-p*50,11,Math.sin(p*Math.PI)*.8)}});D.vlieg(c,t,20,['#c8ff80'],(u,v)=>[u*1280,250+v*400],5)}
};
/* aanmelden: de nieuwe tekening gaat voor, de oude blijft de terugval. Wie voor zo'n achtergrond al eigen kleuren koos, houdt de oude. */
for(const k of Object.keys(DECORL)){BGD.add(k);const kleurbaar=BGK2.delete(k);DC.L[k]=(c,t,q)=>{const oud=()=>(BG[k]||BGX[k])(c,t,q);if(kleurbaar&&S.style.ach===k&&(S.style.k1||S.style.k2))return oud();const b=DC.beeld('l-'+k);if(!b)return oud();c.drawImage(b,0,0);if(c.getTransform().a>.3)DC.lagen(c,b,()=>DECORL[k](c,t,b))}}
