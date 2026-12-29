/* De poppetjes van de partylobby en de uitleg van elk spel. Werkt op de stream en op de telefoon. Zelf getekend. */
"use strict";
const PP={
 HD:['Geen hoedje','Feesthoed','Kroon','Pet','Koptelefoon','Strik','Tovenaarshoed','Antennes'],ACT:{spring:'Springen',dans:'Dansen',zwaai:'Zwaaien',juich:'Juichen'},DUUR:{spring:750,dans:2200,zwaai:1700,juich:1500},
 hex(k,f){return'#'+PP.mix(k,f).match(/\d+/g).map(v=>(+v).toString(16).padStart(2,'0')).join('')},
 mix(k,f){const n=parseInt(k.slice(1),16),q=[n>>16,n>>8&255,n&255].map(v=>Math.round(f>0?v+(255-v)*f:v*(1+f)));return`rgb(${q})`},
 /* x,y is de plek van de voeten; r de breedte van het lijf; act is wat hij doet en p hoe ver hij daarmee is (0 tot 1) */
 teken(c,x,y,r,k,o={}){const t=o.t||0,p=o.act?o.p:1,bezig=o.act&&p<1,sn=Math.sin(t*2.6+(o.i||0)*1.7);let dy=0,rot=0,sx=1,sy=1+sn*.02,la=.5,ra=.5;
  if(bezig){const h=Math.sin(p*Math.PI);if(o.act==='spring'){dy=-h*r*2.1;sy=1+(p<.12||p>.9?-.22:.1);sx=2-sy;la=ra=-1.1}if(o.act==='juich'){dy=-Math.abs(Math.sin(p*Math.PI*4))*r*.8;la=ra=-1.7-Math.sin(p*40)*.2}if(o.act==='zwaai'){ra=-1.7+Math.sin(p*32)*.5;rot=.06}if(o.act==='dans'){rot=Math.sin(p*Math.PI*8)*.3;dy=-Math.abs(Math.sin(p*Math.PI*8))*r*.35;la=-1+Math.sin(p*50)*.7;ra=-1-Math.sin(p*50)*.7}}
  c.save();c.translate(x,y);const s=1+dy/r*.12;c.fillStyle='#0007';c.beginPath();c.ellipse(0,0,r*.85*s,r*.24*s,0,0,7);c.fill();c.translate(0,dy);c.rotate(rot);c.scale(sx,sy);
  const don=PP.mix(k,-.45),arm=(z,a)=>{c.save();c.translate(z*r*.72,-r*1.05);c.rotate(z>0?a-.1:-a+.1);c.strokeStyle=don;c.lineCap='round';c.lineWidth=r*.26;c.beginPath();c.moveTo(0,0);c.lineTo(z*r*.42,r*.3);c.stroke();c.restore()};
  c.fillStyle=don;for(const z of[-1,1]){c.beginPath();c.ellipse(z*r*.34,-r*.1,r*.27,r*.16,0,0,7);c.fill()}arm(-1,la);arm(1,ra);
  const g=c.createRadialGradient(-r*.3,-r*1.55,r*.1,0,-r*.95,r*1.25);g.addColorStop(0,PP.mix(k,.7));g.addColorStop(.45,k);g.addColorStop(1,don);c.fillStyle=g;c.beginPath();c.moveTo(-r*.78,-r*.75);c.bezierCurveTo(-r*.8,-r*2.15,r*.8,-r*2.15,r*.78,-r*.75);c.bezierCurveTo(r*.76,-r*.02,-r*.76,-r*.02,-r*.78,-r*.75);c.fill();
  c.fillStyle='#ffffff55';c.beginPath();c.ellipse(-r*.36,-r*1.5,r*.16,r*.26,.5,0,7);c.fill();
  const kn=(t*1.3+(o.i||0)*.83)%4<.13,oy=-r*1.18;for(const z of[-1,1]){if(kn||o.act==='juich'&&bezig){c.strokeStyle='#12052f';c.lineWidth=r*.09;c.lineCap='round';c.beginPath();c.arc(z*r*.27,oy+r*.05,r*.13,Math.PI,0);c.stroke()}else{c.fillStyle='#fff';c.beginPath();c.ellipse(z*r*.27,oy,r*.18,r*.23,0,0,7);c.fill();c.fillStyle='#12052f';c.beginPath();c.arc(z*r*.27+Math.sin(t*.7+(o.i||0))*r*.05,oy+r*.03,r*.1,0,7);c.fill()}}
  c.strokeStyle='#12052f';c.lineWidth=r*.07;c.lineCap='round';c.beginPath();if(bezig){c.fillStyle='#12052f';c.arc(0,-r*.84,r*.17,0,Math.PI);c.fill()}else{c.arc(0,-r*.9,r*.16,.3,Math.PI-.3);c.stroke()}
  PP.hoed(c,r,o.hd|0,t);c.restore()},
 hoed(c,r,h,t){if(!h)return;c.save();c.translate(0,-r*1.76);const v=(a,b)=>{const g=c.createLinearGradient(-r*.6,-r*.8,r*.6,r*.2);g.addColorStop(0,a);g.addColorStop(1,b);return g};c.lineJoin='round';
  if(h===1){c.fillStyle=v('#4fe3ff','#8b5cff');c.beginPath();c.moveTo(-r*.42,r*.1);c.lineTo(0,-r*.85);c.lineTo(r*.42,r*.1);c.quadraticCurveTo(0,r*.26,-r*.42,r*.1);c.fill();c.fillStyle='#fff';for(const[x,y]of[[-.12,-.2],[.13,-.35],[.16,0]]){c.beginPath();c.arc(x*r,y*r,r*.06,0,7);c.fill()}c.fillStyle='#ff62d2';c.beginPath();c.arc(0,-r*.88,r*.15,0,7);c.fill()}
  if(h===2){c.fillStyle=v('#ffe58a','#d99a16');c.beginPath();c.moveTo(-r*.5,r*.14);c.lineTo(-r*.56,-r*.42);c.lineTo(-r*.24,-r*.12);c.lineTo(0,-r*.56);c.lineTo(r*.24,-r*.12);c.lineTo(r*.56,-r*.42);c.lineTo(r*.5,r*.14);c.quadraticCurveTo(0,r*.28,-r*.5,r*.14);c.fill();c.fillStyle='#ff62d2';c.beginPath();c.arc(0,r*.02,r*.08,0,7);c.fill()}
  if(h===3){c.fillStyle=v('#ff62d2','#8b2f9c');c.beginPath();c.moveTo(-r*.55,r*.14);c.bezierCurveTo(-r*.55,-r*.6,r*.55,-r*.6,r*.55,r*.14);c.fill();c.fillStyle='#5b1f7a';c.beginPath();c.ellipse(r*.45,r*.14,r*.55,r*.12,.06,0,7);c.fill()}
  if(h===4){c.strokeStyle='#e9e6ff';c.lineWidth=r*.13;c.beginPath();c.arc(0,r*.52,r*.76,Math.PI*1.08,Math.PI*1.92);c.stroke();c.fillStyle=v('#4fe3ff','#2f6fd0');for(const z of[-1,1]){c.beginPath();c.roundRect(z*r*.76-r*.15,r*.32,r*.3,r*.5,r*.13);c.fill()}}
  if(h===5){c.fillStyle='#ff4d8d';for(const z of[-1,1]){c.beginPath();c.moveTo(0,-r*.02);c.lineTo(z*r*.46,-r*.32);c.quadraticCurveTo(z*r*.56,0,z*r*.46,r*.26);c.fill()}c.fillStyle='#ffb3d9';c.beginPath();c.arc(0,-r*.02,r*.12,0,7);c.fill()}
  if(h===6){c.fillStyle=v('#6a4bd0','#2b1f66');c.beginPath();c.ellipse(0,r*.12,r*.82,r*.17,0,0,7);c.fill();c.beginPath();c.moveTo(-r*.45,r*.1);c.quadraticCurveTo(-r*.1,-r*.6,r*.22,-r*1.1);c.quadraticCurveTo(r*.18,-r*.4,r*.45,r*.1);c.fill();c.fillStyle='#ffd166';c.beginPath();for(let i=0;i<10;i++){const a=i*.6283-1.57,q=i%2?r*.06:r*.14;c.lineTo(Math.cos(a)*q,-r*.2+Math.sin(a)*q)}c.fill()}
  if(h===7){c.strokeStyle='#c9c4f5';c.lineWidth=r*.08;for(const z of[-1,1]){const w=Math.sin(t*4+z)*r*.07;c.beginPath();c.moveTo(z*r*.2,r*.1);c.quadraticCurveTo(z*r*.25,-r*.3,z*r*.4+w,-r*.5);c.stroke();c.fillStyle=z>0?'#4fe3ff':'#ff62d2';c.beginPath();c.arc(z*r*.4+w,-r*.54,r*.13,0,7);c.fill()}}c.restore()},
 /* de regels, kort */
 UL:{teken:['Eén speler kiest een woord en tekent het op de telefoon.','De rest typt wat het is. Je mag zo vaak raden als je wilt.','Hoe sneller je het raadt, hoe meer punten. De tekenaar verdient mee.'],
  leugen:['Je krijgt een vreemd feit waar een stukje mist.','Verzin een nepantwoord dat echt klinkt.','Kies daarna het echte antwoord. Punten voor goed kiezen, en voor iedereen die in jouw leugen trapt.'],
  beste:['Iedereen maakt dezelfde zin af, zo grappig mogelijk.','Daarna stem je op het leukste antwoord. Op jezelf stemmen kan niet.','Elke stem levert punten op.'],
  wie:['Op de stream staat een vraag, zoals: wie komt altijd te laat?','Kies stiekem wie van de spelers er het beste bij past.','Je krijgt punten als je met de meesten meestemt.'],
  bedrieger:['Iedereen krijgt hetzelfde geheime woord, behalve de bedrieger.','Geef om de beurt een hint. Niet te duidelijk, want de bedrieger leest mee.','Stem daarna wie de bedrieger is. Wordt die betrapt, dan mag die het woord nog raden.'],
  door:['Schrijf een zin. De volgende speler tekent hem.','Wie daarna komt, schrijft op wat er getekend is. Zo gaat het door.','Aan het einde zie je op de stream wat ervan is geworden.'],
  quiz:['Op de stream en op je telefoon staat een vraag met vier antwoorden.','Tik op het goede antwoord. Je kunt maar één keer kiezen.','Hoe sneller je goed zit, hoe meer punten.'],
  schat:['Je krijgt een vraag met een getal als antwoord.','Typ wat je denkt. Precies weten hoeft niet.','Wie er het dichtst bij zit, krijgt de meeste punten.'],
  geo:['Beantwoord vragen over landen, vlaggen, hoofdsteden en meer.','Bij een kaart zet je zelf een speld. Hoe dichterbij, hoe meer punten.','Bij de andere vragen telt ook hoe snel je bent.']},
 ULM:{br:'Battle royale: je hebt drie levens. Fout is een leven kwijt en de tijd wordt steeds korter. De laatste die overblijft, wint.',tm:'Team battle: je speelt met je team tegen het andere team. Overleg onderin in de teamchat. De punten van je team worden gemiddeld.'}
};
