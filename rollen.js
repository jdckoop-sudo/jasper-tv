/* De rollen van Weerwolven: naam, uitleg, pictogram en welk deck er bij hoeveel spelers past. Werkt op de stream, in het paneel en op de telefoon.
   Weerwolven is een oud volksspel. Teksten en pictogrammen zijn zelf gemaakt. */
"use strict";
const WR={
 wolf:{n:'Weerwolf',mv:'Weerwolven',u:'Kiest elke nacht samen met de andere weerwolven een slachtoffer.',f:'M8 7l9 6h14l9-6v14c0 11-7 17-16 21C15 38 8 32 8 21z',l:'M8 7l9 6h14l9-6v14c0 11-7 17-16 21C15 38 8 32 8 21zM15 21l6 3M33 21l-6 3M20 31h8l-4 4zM18 38l2-3M30 38l-2-3'},
 ziener:{n:'Ziener',u:'Bekijkt elke nacht in het geheim de rol van één speler.',f:'M24 6a14 14 0 1 1 0 28 14 14 0 0 1 0-28z',l:'M24 6a14 14 0 1 1 0 28 14 14 0 0 1 0-28zM12 42h24l-4-9H16zM16 18c1-4 4-6 8-6M24 17l1.500 3 3.500.500-2.500 2.500.600 3.500-3.100-1.700-3.100 1.700.600-3.500-2.500-2.500 3.500-.500z'},
 heks:{n:'Heks',u:'Heeft één drankje om iemand te redden en één om iemand uit te schakelen.',f:'M13 28h22l5 9a4 4 0 0 1-4 6H12a4 4 0 0 1-4-6z',l:'M18 5h12M20 5v13L8 37a4 4 0 0 0 4 6h24a4 4 0 0 0 4-6L28 18V5M13 28h22M19 35h.1M26 38h.1M30 33h.1'},
 jager:{n:'Jager',u:'Neemt nog iemand mee zodra de jager zelf uit het spel gaat.',f:'M24 10a14 14 0 1 1 0 28 14 14 0 0 1 0-28z',l:'M24 10a14 14 0 1 1 0 28 14 14 0 0 1 0-28zM24 4v12M24 32v12M4 24h12M32 24h12M24 23v2'},
 beschermer:{n:'Beschermer',u:'Beschermt elke nacht één speler tegen de weerwolven, maar nooit twee nachten achter elkaar dezelfde.',f:'M24 5l16 6v12c0 10-7 16-16 20C15 39 8 33 8 23V11z',l:'M24 5l16 6v12c0 10-7 16-16 20C15 39 8 33 8 23V11zM17 23l5 5 9-10'},
 cupido:{n:'Cupido',u:'Maakt in de eerste nacht twee spelers verliefd. Valt de een af, dan valt de ander ook af.',f:'M24 41C4 27 9 9 24 16c15-7 20 11 0 25z',l:'M24 41C4 27 9 9 24 16c15-7 20 11 0 25zM5 41L43 7M35 7h8v8M5 34v7h7'},
 gek:{n:'Dorpsgek',u:'Wordt de dorpsgek weggestemd, dan blijft die in het spel, maar mag die niet meer stemmen.',f:'M11 27C9 17 5 15 4 21c0-10 9-12 13-3 1-8 5-11 7-13 2 2 6 5 7 13 4-9 13-7 13 3-1-6-5-4-7 6z',l:'M11 27C9 17 5 15 4 21c0-10 9-12 13-3 1-8 5-11 7-13 2 2 6 5 7 13 4-9 13-7 13 3-1-6-5-4-7 6zM11 27h26l-2 6H13zM18 39h.1M30 39h.1M20 42c2 2 6 2 8 0'},
 burger:{n:'Burger',mv:'Burgers',u:'Slaapt elke nacht en zoekt overdag met het dorp naar de weerwolven.',f:'M8 22L24 8l16 14v19H8z',l:'M4 25L24 7l20 18M9 21v20h30V21M20 41V30h8v11M33 14V8h4v9'}};
const WRS={K:Object.keys(WR),X:['ziener','heks','jager','beschermer','cupido','gek'],
 wolven:n=>n<7?1:n<11?2:n<15?3:4,
 /* het automatische deck: hoe meer spelers, hoe meer bijzondere rollen */
 auto:n=>({w:WRS.wolven(n),x:WRS.X.filter((_,i)=>n>=[4,5,6,9,11,13][i])}),
 /* wat de streamer zelf koos, bijvoorbeeld wolf2,ziener,heks. Leeg is automatisch */
 lees(s){s=String(s||'');const m=/^wolf([1-4])/.exec(s);return m?{w:+m[1],x:WRS.X.filter(k=>s.split(',').includes(k))}:null},
 maak:q=>['wolf'+q.w,...q.x].join(),
 nodig(s){const q=WRS.lees(s);return q?Math.max(4,q.w+q.x.length,q.w*2+1):4},
 /* precies zoveel kaarten als spelers; wat overblijft, wordt burger */
 deck(n,s){const q=WRS.lees(s)||WRS.auto(n),D={wolf:q.w};for(const k of q.x)D[k]=1;const b=n-q.w-q.x.length;if(b>0)D.burger=b;return D},
 naam:(k,n=1)=>n>1&&WR[k].mv||WR[k].n,
 svg:(k,id)=>`<path d="${WR[k].f}" fill="url(#${id})" fill-opacity=".24"/><path d="${WR[k].l}"/>`
};
if(typeof SPI!=='undefined')for(const k of WRS.K)SPI['w_'+k]=WRS.svg(k,'jtvs');
