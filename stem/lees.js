/* Voorlezer van Jasper.tv: maakt van tekst geluid, volledig op de computer zelf. Er gaat geen tekst naar een server.
   Klanken: espeak-ng (piper-phonemize). Stemmen: Piper, draaiend in onnxruntime-web. Zie HERKOMST.md. */
import * as ort from './ort.js';import maakUitspraak from'./uitspraak.js';
const hier=f=>new URL(f,import.meta.url).href;ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=hier('./');
let C=null;const S=new Map(),bin={};
const haal=async f=>{const r=await fetch(hier(f));if(!r.ok)throw Error('Bestand '+f+' ontbreekt');return r.arrayBuffer()};
const sessie=k=>{if(!S.has(k)){const p=haal(k+'.onnx').then(b=>ort.InferenceSession.create(new Uint8Array(b),{executionProviders:['wasm']}));S.set(k,p);p.catch(()=>S.delete(k))}return S.get(k)};
/* tekst naar klanken; per keer een verse module, want het programma stopt na één zin */
async function klanken(tekst,taal){bin.w??=await haal('uitspraak.wasm');const uit=[];let fout='';const M=await maakUitspraak({wasmBinary:bin.w,noInitialRun:true,noExitRuntime:true,print:t=>uit.push(t),printErr:t=>{fout=t},locateFile:f=>hier(f.endsWith('.data')?'uitspraak.data':f.endsWith('.wasm')?'uitspraak.wasm':f)});
 try{M.callMain(['-l',taal,'--input',JSON.stringify([{text:tekst}]),'--espeak_data','/espeak-ng-data'])}catch(e){if(!uit.length)throw e}
 const P=uit.flatMap(r=>{try{return[JSON.parse(r)]}catch{return[]}}).flatMap(x=>x.phonemes||[]);if(!P.length)throw Error(fout||'geen klanken');return P}
onmessage=async e=>{const{id,k,tekst,tempo,laad,wie}=e.data;try{C??=JSON.parse(new TextDecoder().decode(await haal('stemmen.json')));if(laad){await sessie(k);return postMessage({id,klaar:1})}const c=C[k],[s,P]=await Promise.all([sessie(k),klanken(tekst,c.voice)]),I=[...c.map['^'],...c.map['_']];for(const p of P)if(c.map[p])I.push(...c.map[p],...c.map['_']);I.push(...c.map['$']);
 const t=performance.now(),r=await s.run({...(c.meer?{sid:new ort.Tensor('int64',BigInt64Array.from([BigInt(wie||0)]),[1])}:{}),input:new ort.Tensor('int64',BigInt64Array.from(I,BigInt),[1,I.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.from([BigInt(I.length)]),[1]),scales:new ort.Tensor('float32',Float32Array.from([c.n.noise_scale,c.n.length_scale*(tempo||1),c.n.noise_w]),[3])}),d=Float32Array.from(Object.values(r)[0].data);postMessage({id,d,sr:c.sr,ms:performance.now()-t},[d.buffer])}catch(x){postMessage({id,fout:String(x?.message||x)})}};
