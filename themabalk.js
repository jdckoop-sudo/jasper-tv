/* Thema's naast het soundboard: met één klik wisselen, zelf kiezen welke je ziet, en direct naar de ontwerper. */
"use strict";
let thWijzig=false,thSig='';const thBlok=document.createElement('div');thBlok.id='rth';
/* voorbeeld van een thema: de bewegende achtergrond, of de eigen afbeelding als die er is */
function thBeeld(c,q){kunst(c,q,300);achPak(achKey(q,'game')).then(a=>{if(!a)return;const g=new Image();g.onload=()=>{const m=Math.max(c.width/g.width,c.height/g.height);c.getContext('2d').drawImage(g,(c.width-g.width*m)/2,(c.height-g.height*m)/2,g.width*m,g.height*m)};g.src=a})}
function thOpen(id){oId=id;oSc='game';$('ontwerp').hidden=false;bibTab('th');$('o-ed').scrollIntoView({block:'start'})}
/* nieuw thema begint als kopie van wat nu in beeld is; de stream verandert pas als je het aanklikt */
function thNieuw(){const q=thema(S.style.id),n=uid();S.themas[n]={...q,bg:{},id:n,n:'Nieuw thema'};save();editor.t=1;thOpen(n)}
function thBalk(){if(!thBlok.isConnected||!thBlok.offsetParent&&thSig)return;const weg=new Set(S.thu),A=alleTh(),j=JSON.stringify([A,S.themas,S.style.id,S.thu,thWijzig]);if(j===thSig)return;thSig=j;
 const kop=el('div','skop'),kn=(t,f,c='')=>{const b=el('button',c,t);b.type='button';b.onclick=()=>{b.blur();f();thBalk()};return b},a=kn('Thema toevoegen',thNieuw),k=kn(thWijzig?'Klaar':"Thema's kiezen",()=>{thWijzig=!thWijzig},thWijzig?'go':'');kop.append(el('b','',"Thema's"),a,k);a.title='Thema toevoegen';if(!thWijzig)k.title="Kiezen welke thema's je hier ziet";icoon(a,'plus');if(!thWijzig)icoon(k,'oog');
 const g=el('div','thg');for(const[id,n]of A){if(!thWijzig&&weg.has(id)&&id!==S.style.id)continue;const q=thema(id),b=el('button','tht'),c=el('canvas');b.type='button';b.title=thWijzig?(weg.has(id)?'Tonen: ':'Verbergen: ')+n:n;b.append(c,el('span','',n));thBeeld(c,q);
  if(!thWijzig){b.setAttribute('aria-pressed',id===S.style.id);b.onclick=()=>{b.blur();setTheme(id);save();thBalk()};g.append(b);continue}
  b.setAttribute('aria-pressed',!weg.has(id));b.classList.toggle('uit',weg.has(id));b.onclick=()=>{S.thu=weg.has(id)?S.thu.filter(x=>x!==id):[...S.thu,id];save();thBalk()};const d=el('div','thw');d.append(b,kn('Bewerken',()=>thOpen(id)));g.append(d)}
 thBlok.replaceChildren(kop,...(thWijzig?[el('p','note','Klik aan welke je hier wilt zien.')]:[]),g)}
function thStart(){setInterval(()=>{if(document.body.classList.contains('pan')&&!KIJK)thBalk()},500)}
