/* Koppeling tussen de computer en de telefoon.
   Berichten gaan versleuteld (AES-GCM) via openbare MQTT-doorgeefdiensten. De sleutel staat alleen in de QR-code. */
"use strict";
self.Koppeling=(()=>{
const HOSTS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder();
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
const pack=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n>>7;if(n)d|=128;l.push(d)}while(n);const u=new Uint8Array(1+l.length+body.length);u[0]=h;u.set(l,1);u.set(body,1+l.length);return u};
const newKey=()=>b64(crypto.getRandomValues(new Uint8Array(16)));
const valid=k=>/^[\w-]{22}$/.test(k||'');
/* rol: 'mac' of 'tel'. bericht(obj) bij elk geldig bericht, status(aantal verbindingen) bij verandering */
function open(key,rol,bericht,status=()=>{}){
 let dead=false,aes,base;const live=new Map(),seen=new Map(),timers=new Set();
 const later=(f,ms)=>{const t=setTimeout(()=>{timers.delete(t);f()},ms);timers.add(t)};
 const ready=(async()=>{const raw=un64(key);aes=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);const h=new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('jasper.tv/'+key)));base='jaspertv/'+[...h.slice(0,16)].map(x=>x.toString(16).padStart(2,'0')).join('')})();
 const inT=()=>base+(rol==='mac'?'/c':'/s'),outT=()=>base+(rol==='mac'?'/s':'/c');
 async function got(p){try{const o=JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:p.slice(0,12)},aes,p.slice(12))));if(dead||o.van===rol||seen.has(o.id)||Math.abs(Date.now()-o.t)>120000)return;seen.set(o.id,o.t);for(const[k,t]of seen)if(Date.now()-t>240000)seen.delete(k);bericht(o.d)}catch{}}
 function link(url,wait=1500){if(dead)return;let w,buf=new Uint8Array(0),ping,ok=false;try{w=new WebSocket(url,'mqtt')}catch{return}w.binaryType='arraybuffer';
  const giveUp=setTimeout(()=>{if(!ok)w.close()},9000);
  w.onopen=()=>w.send(pack(16,[...str('MQTT'),4,2,0,60,...str('jtv'+Math.random().toString(36).slice(2,14))]));
  w.onmessage=e=>{const a=new Uint8Array(e.data),n=new Uint8Array(buf.length+a.length);n.set(buf);n.set(a,buf.length);buf=n;
   for(;;){let len=0,m=1,i=1,b;do{if(i>=buf.length)return;b=buf[i++];len+=(b&127)*m;m*=128}while(b&128);if(buf.length<i+len)return;const type=buf[0]>>4,body=buf.slice(i,i+len);buf=buf.slice(i+len);
    if(type===2){if(body[1])return w.close();w.send(pack(130,[0,1,...str(inT()),0]));ping=setInterval(()=>w.readyState===1&&w.send(new Uint8Array([192,0])),25000)}
    else if(type===9){ok=true;live.set(url,w);status(live.size)}
    else if(type===3){const tl=(body[0]<<8)|body[1];got(body.slice(2+tl))}}};
  w.onclose=()=>{clearTimeout(giveUp);clearInterval(ping);if(live.get(url)===w){live.delete(url);status(live.size)}if(!dead)later(()=>link(url,Math.min(30000,ok?1500:wait*2)),wait)};links.add(w);const c=w.onclose;w.onclose=()=>{links.delete(w);c()}}
 const links=new Set();ready.then(()=>HOSTS.forEach(h=>link(h)));
 return{async send(d){await ready;if(dead)return;const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},aes,enc.encode(JSON.stringify({id:b64(crypto.getRandomValues(new Uint8Array(9))),t:Date.now(),van:rol,d}))));const p=pack(48,[...str(outT()),...iv,...c]);for(const w of live.values())if(w.readyState===1)w.send(p)},
  close(){dead=true;timers.forEach(clearTimeout);links.forEach(w=>w.close());live.clear()},get online(){return live.size}}}
/* een korte code die je kunt overtypen, alleen voor meespelen. Het rekenwerk maakt raden onbegonnen */
const AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ',newCode=(n=6)=>{let s='';while(s.length<n){const v=crypto.getRandomValues(new Uint8Array(1))[0];if(v<248)s+=AB[v%31]}return s},schoon=c=>{c=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return(c.length===6||c.length===10)&&[...c].every(x=>AB.includes(x))?c:''},
 uitCode=async c=>b64(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('jasper.tv/speel'),iterations:250000},await crypto.subtle.importKey('raw',enc.encode(c),'PBKDF2',false,['deriveBits']),128)));
return{open,newKey,valid,newCode,schoon,uitCode}})();
