import re,shutil,base64,wave
from playwright.sync_api import sync_playwright
shutil.rmtree("/tmp/pcb",True)
with sync_playwright() as p:
    c=p.chromium.launch_persistent_context("/tmp/pcb",channel="chrome",viewport={"width":1500,"height":900},args=["--autoplay-policy=no-user-gesture-required"]); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",q.url[-20:],e.stack[:400])),q.on("console",lambda m:print("CON",m.text[:200]) if m.type=="error" and "ERR_" not in m.text else None)))
    g=c.new_page(); g.goto("http://localhost:8123/")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(1500); print("standaard aan:",w.evaluate("S.cb"),g.inner_text("#cb-knop")); 
    for i in range(60):
        w.wait_for_timeout(500)
        if w.evaluate("$('cb-st').textContent").startswith("Klaar"): break
    print("geladen na",round(i*.5+1),"s:",w.evaluate("$('cb-st').textContent")); 
    w.evaluate("""()=>{const d=ac.createMediaStreamDestination();uit(ac).connect(d);const m=new MediaRecorder(d.stream);window.B=[];m.ondataavailable=e=>B.push(e.data);window.MR=m;m.start();const o=CB.speel;window.LOG=[];CB.speel=async function(r,t,x){LOG.push([x.id,x.i,+(performance.now()-window.T0).toFixed(0),Math.round(r.ms)]);return o.call(CB,r,t,x)};window.T0=performance.now()}""")
    M=[("1","Bas","Wat een mooie stream vandaag!"),("2","Pim","Pas op, achter je staat een draak."),("1","Bas","Dat ging maar net goed."),("3","Lisa","Ik ga even iets te drinken halen. <:pog:123456789012345678> 🔥"),("4","Stijn","!nummer Darude"),("4","Stijn","https://youtu.be/x")]
    for i,(u,n,t) in enumerate(M): w.evaluate("([i,u,n,t])=>show({id:'b'+i,author:{id:u,username:n},content:t})",[i,u,n,t]); w.wait_for_timeout(250)
    for i in range(80):
        w.wait_for_timeout(500)
        if not w.evaluate("CB.bezig||CB.rij.length"): break
    print("log [bericht, stem, start ms, rekentijd]:",w.evaluate("LOG"))
    r=w.evaluate("""async()=>{MR.stop();await new Promise(z=>MR.onstop=z);const b=await new OfflineAudioContext(1,1,22050).decodeAudioData(await new Blob(B).arrayBuffer()),d=b.getChannelData(0),q=new Int16Array(d.length);let p=0;for(let i=0;i<d.length;i++){p=Math.max(p,Math.abs(d[i]));q[i]=Math.max(-1,Math.min(1,d[i]))*32767}const u=new Uint8Array(q.buffer);let o='';for(let i=0;i<u.length;i+=8192)o+=String.fromCharCode(...u.subarray(i,i+8192));return [p,btoa(o)]}"""); f=wave.open("/tmp/cbuit.wav","wb"); f.setnchannels(1); f.setsampwidth(2); f.setframerate(22050); f.writeframes(base64.b64decode(r[1])); f.close(); print("piek",round(r[0],2))
    print("tien kijkers:",w.evaluate("()=>{CB.wie.clear();return [...Array(10)].map((_,i)=>CB.stem('u'+i)).concat(CB.stem('u9'),CB.stem('u0'))}"))
    T=lambda t:w.evaluate("t=>CB.tekst({content:t})",t); print([T(x) for x in("ONEHUNDREDANDEIGHTYYYYYYYY","gg Jasper :) 💀💀","https://x.nl/a kijk dit","<:a:1234567890>","!sr iets","hahahahaaaaaaaa wtf","a"*400+" b")][:6])
    n=lambda:w.evaluate("CB.rij.length+(CB.bezig?1:0)")
    w.evaluate("scene('break')"); w.wait_for_timeout(1500); w.evaluate("show({id:'p',author:{id:'1',username:'Bas'},content:'niet te zien'})"); print("tijdens pauze voorgelezen:",n()); w.evaluate("scene('game')"); w.wait_for_timeout(1300)
    g.click("#cb-knop"); w.wait_for_timeout(500); w.evaluate("show({id:'q',author:{id:'1',username:'Bas'},content:'uit dus stil'})"); print("uit:",w.evaluate("S.cb.aan"),n(),g.inner_text("#cb-knop")); g.keyboard.press("p"); w.wait_for_timeout(500); print("weer aan:",w.evaluate("S.cb.aan"))
    w.evaluate("show({id:'s',author:{id:'1',username:'Bas'},content:'Dit is een lang bericht dat zo meteen meteen wordt gestopt door de knop alles stoppen.'})"); w.wait_for_timeout(1200); w.wait_for_function("()=>!!CB.nu",timeout=20000); s=w.evaluate("!!CB.nu"); g.locator("#rsnd .ruim").click(); w.wait_for_timeout(500); print("alles stoppen:",s,"->",w.evaluate("!!CB.nu")); g.evaluate("naar('Chatterbox')"); g.wait_for_timeout(300); g.screenshot(path="/tmp/cb.png"); g.click("#cb-t"); w.wait_for_timeout(1500); print("test:",n()>0,g.inner_text("#cb-st")); print("kijker/regie leest niet zelf:",g.evaluate("CB.W===null"))
