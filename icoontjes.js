/* Eigen icoontjes voor de geluiden (SBN) en de reacties (ICN). Geen emoji's: alles is zelf getekend, op een vlak van 32 bij 32. */
"use strict";
const ICN=(()=>{const g='#ffd166',o='#ff8a3d',r='#ff4d5e',p='#ff62d2',v='#8b5cff',c='#4fe3ff',w='#ffffff',d='#1b1252',gr='#c9cbe8',
 P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,L=(d,s,b=2,x='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,C=(x,y,q,f)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`,R=(x,y,b,h,q,f)=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${q}" fill="${f}"/>`,E=(x,y,a,b,f,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${t}/>`;
 const gez=C(16,16,13,g)+E(13,11,7,4,'#ffe49a');
 const bel=(x,y,s,k)=>`<g transform="translate(${x} ${y}) scale(${s})">`+P('M0-10c5 0 7 4 7 8 0 4 1 6 3 8h-20c2-2 3-4 3-8 0-4 2-8 7-8z',k)+C(0,8.4,2.6,o)+C(0,-11,1.8,o)+L('M-4-1c0-3 1-5 3-6','#fff6d0',1.6)+'</g>';
 return{
 eend:P('M3 19c5 1 8-1 11-3 3 1 6 0 8-1 4 1 5 4 4 7-1 4-5 6-10 6C9 28 4 25 3 19z',g)+C(20,11,6.2,g)+P('M25 10l6 1.5c0 1.6-3 2.8-6 2.2z',o)+C(21.5,9.5,1.5,d)+P('M10 21c3-2 7-2 9 0-1 3-6 4-9 0z','#f0a92e'),
 boem:P('M16 1l3 7 7-4-3 7 8 3-7 3 5 7-8-2-1 8-5-6-6 5 0-8-8 0 6-5-5-6 8 1z',r)+P('M16 7l2 5 5-2-2 5 5 2-5 2 2 4-5-1-1 5-3-4-4 3 0-5-5 0 4-3-3-4 5 0z',o)+C(16,16.5,4,'#ffe9a8'),
 vuurwerk:[0,45,90,135,180,225,270,315].map((a,i)=>`<g transform="rotate(${a} 16 14)">`+L('M16 9V4',i%2?c:p,2.4)+C(16,1.8,1.4,i%2?p:g)+'</g>').join('')+C(16,14,2.6,w)+L('M16 20c0 4-1 7-3 10',g,2,'stroke-dasharray="1 4"'),
 taart:P('M4 17h24l-3 10c-.4 1.4-1 2-2.4 2H9.4c-1.4 0-2-.6-2.4-2z','#d98f3e')+L('M10 20l1.5 8M16 20v8M22 20l-1.5 8','#a8641f',1.8)+P('M3 17c-1-3 1-5 4-5 1-4 5-6 9-6s8 2 9 6c3 0 5 2 4 5z','#fff3dc')+L('M9 14c1-3 3-4 5-4','#ffffff',2)+C(16,5.5,3.2,r)+L('M17 3c1-1 2-2 4-2','#5fae4a',1.6),
 spook:P('M5 28V14C5 7 10 3 16 3s11 4 11 11v14l-3.7-3-3.6 3-3.7-3-3.7 3-3.6-3z','#eef0ff')+E(12,14,2,3,d)+E(20,14,2,3,d)+E(16,20,2.4,2,d)+C(9,18,1.6,'#ffb3dd')+C(23,18,1.6,'#ffb3dd'),
 ufo:P('M10 22l-5 9h22l-5-9z','#8dffb955')+P('M9 14c0-5 3-8 7-8s7 3 7 8z','#9eeaff')+L('M12 11c.6-1.6 1.6-2.6 3-3',w,1.6)+E(16,17,14.5,5.5,gr)+E(16,15.4,9,2.4,'#8f93c4')+C(7,18,1.7,p)+C(13,20,1.7,g)+C(19,20,1.7,c)+C(25,18,1.7,p),
 politie:R(12,5,5,3.5,1.2,c)+R(17,5,5,3.5,1.2,r)+P('M7 16l3-6c.5-1 1-1.5 2-1.5h9c1 0 1.5.3 2.2 1.2L27 15l3 1.5V23H2v-5.5z','#f4f6ff')+P('M10 15l2-4h4v4zM18 11h3l3 4h-6z','#2b4a86')+P('M2 19h28v2.5H2z','#2f5fe0')+P('M5 21.5l2-2.5h3l-2 2.5zM13 21.5l2-2.5h3l-2 2.5zM21 21.5l2-2.5h3l-2 2.5z',o)+C(9,24,3.6,'#141432')+C(23,24,3.6,'#141432')+C(9,24,1.5,gr)+C(23,24,1.5,gr),
 schot:P('M2 9h25l2 1.5V16H15l-1 2H8l-1-2H2z',gr)+R(4,10.5,14,1.5,.7,w)+P('M19 16h9l1.5 12h-7z','#5a3f8f')+L('M12 17c0 4 3 5 6 4','#8f93c4',2)+R(20,10,5,3,.8,'#4a4d80'),
 dreun:gez+E(11,15,3.2,4,w)+E(21,15,3.2,4,w)+C(11.5,15.5,1.6,d)+C(20.5,15.5,1.6,d)+C(7.5,20,2,'#ff8f7a')+C(24.5,20,2,'#ff8f7a')+L('M13.5 23h5','#9a5a10',2)+L('M8 9.5c1-1 3-1.3 4-1M20 8.5c1-.3 3 0 4 1','#9a5a10',1.6),
 vuurbom:P('M16 1c1 5 9 9 9 18a9 9.5 0 0 1-18 0c0-4 2-6 3.5-8 .5 2 1.3 3 2.5 3.5C12 9 13 4 16 1z',r)+P('M16.5 10c.5 4 5 6 5 11a5.5 6 0 0 1-11 0c0-2.5 1-4 2-5 .5 1.3 1 2 2 2.3-.5-3 .5-6 2-8.3z',o)+P('M16 18c.3 2 3 3 3 5.5a3 3 0 0 1-6 0c0-2.5 2-3.3 3-5.5z','#ffe58a'),
 toeter:P('M3 13h7L25 5v22L10 19H3z',g)+E(25,16,3.5,11,o)+R(1,12,4,8,1.5,'#d98f1e')+P('M9 19h5l1 8h-5z','#d98f1e')+L('M12 13l9-4','#fff0b8',2),
 grap:E(12,24,8,5.5,p)+R(4,16,16,8,1,v)+E(12,16,8,3,'#efe9ff')+L('M4 20l4 3 4-3 4 3 4-3',g,1.5)+E(24,9,6.5,2.2,g,'transform="rotate(-12 24 9)"')+L('M24 9v20M20 30l4-3 4 3',gr,1.8)+L('M3 5l10 9',o,2.2)+C(13,14,1.6,w),
 applaus:P('M8 15l5-9c1-1.5 3-.5 2.5 1L13 13l7-8c1.3-1.2 3 .3 2 1.7l-5 7 6.5-5.5c1.4-1 2.8.6 1.6 1.8L19 16.5l5.5-3.5c1.5-.8 2.5.8 1.3 1.9C22 18 21 21 18 24.5c-3 3.5-8 3.5-10.5.5S6 19 8 15z',g)+L('M12 16l3 3M15 14l3 3M17.5 12l3 3','#e09a2a',1.5)+L('M27 21l3 1M25 25l2 2.5M5 8L3 6M9 4L8 1.5',c,2),
 triest:L('M3 9h17c5 0 5 7 0 7H9c-4 0-4 6 0 6h9',g,2.6)+P('M17 17c5 0 9-2 13-5v20c-4-3-8-5-13-5z',o)+L('M3 7v4',gr,3)+P('M6 25c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4z',c),
 winst:P('M9 4h14v8c0 5-3 8-7 8s-7-3-7-8z',g)+L('M9 6H4c0 5 2 8 6 8M23 6h5c0 5-2 8-6 8',g,2.4)+P('M14 19h4v4h-4z','#e09a2a')+R(9,23,14,5,1.5,v)+P('M16 6.5l1.4 2.8 3 .4-2.2 2.1.6 3-2.8-1.5-2.8 1.5.6-3-2.2-2.1 3-.4z',w),
 roffel:P('M4 14h24v10c0 3-5 5-12 5S4 27 4 24z',r)+L('M4 16l6 11 6-11 6 11 6-11',g,1.6)+E(16,14,12,4.5,'#fff3e0')+L('M7 2l8 11M25 2l-8 11',o,2.4)+C(15,12.5,1.7,g)+C(17,12.5,1.7,g),
 bel:bel(16,17,1.250,g),arre:L('M5 6c6 5 16 5 22 0',r,3)+bel(10,20,.8,g)+bel(22,20,.8,g)+P('M16 9l-6-4v8zM16 9l6-4v8z',r)+C(16,9,2.2,'#ff8f9a'),
 laser:L('M12 20L28 4',p,5)+L('M12 20L28 4','#ffe3f7',1.8)+L('M4 28l8-8',gr,6)+L('M6 26l2 2M9 23l2 2',v,1.8)+C(28,4,2.2,w),
 eigen:P('M12 6l14-3v17h-3V9l-8 2v13h-3z',c)+E(10,25,5,4,p)+E(21,21,5,4,p),
 vlam:null,schedel:P('M16 3C9 3 4 8 4 15c0 4 2 6 4 8v4c0 1.5 1 2 2 2h12c1 0 2-.5 2-2v-4c2-2 4-4 4-8 0-7-5-12-12-12z','#f1efff')+E(11,16,3.4,4,d)+E(21,16,3.4,4,d)+P('M16 19l2 4h-4z',d)+L('M13 25v4M16 25v4M19 25v4','#8f8ac4',1.5),
 lach:gez+P('M8 17h16c0 5-3.5 8-8 8s-8-3-8-8z','#7a2410')+P('M9.5 17h13v2.2h-13z',w)+L('M8 13c1-2 4-2 5 0M19 13c1-2 4-2 5 0','#7a4a0c',2)+P('M4 14c-3 3-3 6-1 7s4-1 3-6zM28 14c3 3 3 6 1 7s-4-1-3-6z',c),
 hart:P('M16 28C7 21 3 16 3 11c0-4 3-7 6.5-7C12.5 4 15 6 16 8c1-2 3.5-4 6.5-4C26 4 29 7 29 11c0 5-4 10-13 17z',r)+L('M7 11c0-2 1-3 3-3.5','#ffc2ca',2.2),
 feest:P('M3 29l7-17 10 10z',v)+L('M7 20l6 6M9 15l9 8',g,2)+C(20,6,1.7,p)+C(27,12,1.7,c)+C(26,21,1.7,g)+L('M15 11c0-4 2-5 1-9M20 15c4-1 5-4 9-3M18 13l6-7',o,2),
 schrik:gez+E(11,14,3,3.5,w)+E(21,14,3,3.5,w)+C(11,14,1.3,d)+C(21,14,1.3,d)+E(16,22.5,3.4,4.5,'#7a2410')+P('M5 9c3-6 8-7 11-7s8 1 11 7c-6-4-16-4-22 0z','#8fb5ff'),
 boom:P('M16 2l7 9h-4l6 8h-4l6 7H5l6-7H7l6-8H9z','#3fbf7a')+R(14,26,4,4,1,'#9a5f2e')+C(13,16,1.6,p)+C(19,21,1.6,g)+C(12,23,1.6,c)+C(17,10,1.5,r)+P('M16 0l1 2.2 2.3.2-1.7 1.5.5 2.3-2.1-1.2-2.1 1.2.5-2.3L12.7 2.4l2.3-.2z',g)}})();
ICN.vlam=ICN.vuur=ICN.vuurbom;ICN.zege=ICN.winst;
/* de acht vaste reacties worden verstuurd als teken, maar overal zelf getekend */
const REACTIE={'🔥':['vlam','Vuur'],'💀':['schedel','Schedel'],'😂':['lach','Lachen'],'❤️':['hart','Hart'],'👏':['applaus','Applaus'],'🎉':['feest','Feest'],'😱':['schrik','Schrik'],'🎄':['boom','Kerstboom']};
/* soundboard: in de stijl van het logo, dikke ronde lijnen in het verloop roze, paars, cyaan */
const SBN=(()=>{const F=d=>`<path d="${d}" fill="url(#jtvg)" fill-opacity=".22"/><path d="${d}"/>`,L=(d,x='')=>`<path d="${d}" ${x}/>`,D=(x,y,q=1.7)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="url(#jtvg)" stroke="none"/>`,O=(x,y,q)=>F(`M${x-q} ${y}a${q} ${q} 0 1 0 ${2*q} 0a${q} ${q} 0 1 0 ${-2*q} 0z`),bel=(x,y,s)=>{const p=(a,b)=>(x+a*s).toFixed(1)+' '+(y+b*s).toFixed(1)+' ';return F(`M${p(0,-10)}C${p(4.5,-10)}${p(6.5,-6.5)}${p(6.5,-2.5)}C${p(6.5,1.5)}${p(7.5,3.5)}${p(9.5,6)}L${p(-9.5,6)}C${p(-7.5,3.5)}${p(-6.5,1.5)}${p(-6.5,-2.5)}C${p(-6.5,-6.5)}${p(-4.5,-10)}${p(0,-10)}z`)+L(`M${p(-2.5,9.5)}Q${p(0,12)}${p(2.5,9.5)}M${p(0,-10)}L${p(0,-12.5)}`)},
 ster=(x,y,q)=>F([...Array(10)].map((_,i)=>{const a=i*Math.PI/5-Math.PI/2,r=i%2?q*.45:q;return(i?'L':'M')+(x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1)}).join('')+'z');
 return{
 eend:F('M4 18c4 1 7 0 9.5-2.5 1-1 1-2.5 1-4.5a6 6 0 0 1 12 0c0 2-.8 3.3-1.5 4.5 1.5 6-2 11.5-10 11.5C8 27 4 23.5 4 18z')+L('M26.5 10l3.5 1.5-3.5 2M10 21c2.5 1.5 5.5 1 7-1')+D(20.5,10),
 boem:F('M16 3l2.8 6.5L25 6l-2 6.5 6.5 1.5-5 4.5 4 6-7-.5L20 30l-4-5-5 4.5-.5-6.5-7 .5 4-6-5-4L9 11.5 7 5.5 13.2 9z')+D(16,17,2.6),
 vuurwerk:L('M16 3v5M16 20v9M6 7l3.5 3.5M26 7l-3.5 3.5M3 15h5M24 15h5M8 23l2.5-2.5M24 23l-2.5-2.5')+O(16,14,2.6)+D(10,3.5,1.3)+D(22,3.5,1.3)+D(28,20,1.3)+D(4,20,1.3),
 taart:F('M5.5 18h21L24 28H8z')+F('M4.5 18c-1.5-4 1-6 4-6 .8-3 4-4.5 7.5-4.5s6.7 1.5 7.5 4.5c3 0 5.5 2 4 6z')+L('M12.5 22l.8 3M19.5 22l-.8 3M16 7.5V6')+D(16,4,2.2),
 spook:F('M6 28V14a10 10.5 0 0 1 20 0v14l-3.4-3-3.3 3-3.3-3-3.3 3-3.3-3z')+D(12.5,14,2)+D(19.5,14,2)+L('M14 19.5c1.2 1.2 2.8 1.2 4 0'),
 ufo:F('M9.5 14.5a6.5 7.5 0 0 1 13 0')+F('M2.5 17c0-2 6-3.5 13.5-3.5S29.5 15 29.5 17 23.5 21 16 21 2.5 19 2.5 17z')+L('M10 24.5L8 29M16 25v4M22 24.5l2 4.5')+D(9,17.3,1.4)+D(16,18,1.4)+D(23,17.3,1.4),
 politie:F('M3 23v-5.5L7.5 16l3-5.5h10L25 16l4 1.5V23z')+L('M7.5 16H25M15.5 10.5V16M13 6.5h6M16 3V2M8 4.5L7 3.5M24 4.5l1-1')+O(9.5,24,2.8)+O(22.5,24,2.8),
 schot:F('M3 9h25v6H17.5c-.3 3-2 4.5-5 4.5L11 27H4.5L7 15H3z')+L('M7 12h9M12.5 15.5c0 1.5.3 2.5 1.2 3.2M24 9V7'),
 dreun:O(16,16,12.5)+L('M8.5 10.5c1-1.5 3-2 4.5-1M19 9.5c1.5-1 3.5-.5 4.5 1M13 23.5h6')+D(11.5,16,2.3)+D(20.5,16,2.3),
 vuurbom:F('M12 13.5h8v3c3 1.5 5 4 5 7 0 4-3.5 6.5-9 6.5s-9-2.5-9-6.5c0-3 2-5.5 5-7z')+F('M16 1.5c.5 2.5 4 4 4 7.5a4 4 0 0 1-8 0c0-2 1-3 1.8-4 .3 1 .7 1.5 1.2 1.7-.2-2 0-3.7 1-5.2z')+L('M10.5 23.5h11'),
 toeter:F('M4 12.5h6L25 5v21l-15-7.5H4z')+L('M9 18.5l1.5 8.5H15l-1-6.5M28.5 12.5c1 2 1 4 0 6'),
 grap:F('M4 15c0-4 17-4 17 0v9c0 4-17 4-17 0z')+L('M4 15c0 4 17 4 17 0M4 3l8 9M21 8.5l9-2.5M25.5 7.5V29M22 29h7'),
 applaus:F('M9 27c-4-3-4.5-7-3-11l3-7c.8-1.8 3.2-1 2.8.8L11 14l7-8.5c1.3-1.5 3.4 0 2.3 1.7l1.7-1.5c1.5-1.2 3.2.5 2 2l1.5-.7c1.6-.7 2.7 1.2 1.5 2.4L25 12c1.5-.5 2.3 1.3 1.2 2.4l-9.7 11C14.5 27.8 11.5 28.5 9 27z')+L('M5 6L3.5 4M9.5 4L9 1.5M27.5 21l2.5 1M24 25.5l1.5 2.5'),
 triest:F('M18 17c4.5 0 7.5-2 11-4.5v15C25.5 25 22.5 23 18 23')+L('M3 6v6M3 9h16c5 0 5 8 0 8H9c-4 0-4 6 0 6h9')+F('M5 24.5c1.5 2 2 2.8 2 3.7a2 2 0 0 1-4 0c0-.9.5-1.7 2-3.7z'),
 winst:F('M9 4h14v8c0 5-3 8-7 8s-7-3-7-8z')+L('M9 7H4c0 5 2 7.5 5.5 8M23 7h5c0 5-2 7.5-5.5 8M16 20v4M10 28h12M12 28c0-2.5 1.5-4 4-4s4 1.5 4 4M13 11l2.2 2.2L19.5 9'),
 zege:F('M4 9l6 5 6-9 6 9 6-5-2.5 14h-19z')+L('M6.5 27.5h19')+D(16,18,2)+D(10.5,19,1.3)+D(21.5,19,1.3),
 roffel:F('M4 15v9c0 5.5 24 5.5 24 0v-9')+F('M4 15c0-5 24-5 24 0s-24 5-24 0z')+L('M8 18.5l4 9M16 19v9.5M24 18.5l-4 9M6 3l8 9M26 3l-8 9'),
 bel:bel(16,16,1.15),
 arre:L('M3 5c7 5 19 5 26 0')+bel(10,19,.72)+bel(22,19,.72)+D(16,8.5,2.2),
 laser:F('M4 24.5l7-7 3.5 3.5-7 7c-2.3 2-5.5-1.2-3.5-3.5z')+L('M12.5 19.5L27 5M22 3.5l1 2M28.5 10l-2-1M9 21.5l1.5 1.5'),
 vuur:F('M16 2.5c.8 4.5 7 7.5 7 13.5a7 7 0 0 1-14 0c0-3 1.5-5 3-6.5.4 1.7 1 2.5 2 3-.4-3.5 0-7 2-10z')+L('M4 29l24-5M4 24l24 5M16 19.5v-3'),
 eigen:F('M9 25V7l17-3v18')+O(6.5,25,3)+O(23.5,22,3)+L('M9 12l17-3')}})();
function icn(k,kleur){const s=document.createElement('span');s.className='icn';s.setAttribute('aria-hidden','true');if(!kleur&&!document.getElementById('jtvg')){const d=document.createElement('span');d.style.cssText='position:absolute;width:0;height:0';d.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="jtvg" gradientUnits="userSpaceOnUse" x1="3" y1="4" x2="29" y2="28"><stop stop-color="#ff62d2"/><stop offset=".5" stop-color="#a47bff"/><stop offset="1" stop-color="#4fe3ff"/></linearGradient></defs></svg>';document.body.append(d)}
 s.innerHTML=kleur?`<svg viewBox="0 0 32 32">${ICN[k]||ICN.eigen}</svg>`:`<svg viewBox="0 0 32 32" fill="none" stroke="url(#jtvg)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${SBN[k]||SBN.eigen}</svg>`;return s}
/* knop met een reactie: icoontje in beeld, naam voor wie voorleest */
function reactie(b,e){const x=REACTIE[e];if(!x)return b;b.replaceChildren(icn(x[0],1));b.setAttribute('aria-label',x[1]);b.title=x[1];return b}
