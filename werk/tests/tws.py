# tweede scherm: kiezen, geluid, wisselen, kijklink, verversen, scenes
import re,json
from playwright.sync_api import sync_playwright
G="""(()=>{let n=0;const K=['#7a1f1f','#1f7a3a','#1f3a7a'];navigator.mediaDevices.getDisplayMedia=async()=>{const i=n++%3,c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d');setInterval(()=>{x.fillStyle=K[(i+(window.VER||0))%3];x.fillRect(0,0,1280,720);x.fillStyle='#fff';x.font='bold 120px sans-serif';x.fillText(['DARK SOULS','DARTS','DRIE'][(i+(window.VER||0))%3],120,340);x.fillRect((Date.now()/5)%1280,600,60,60)},40);const s=c.captureStream(30),a=new AudioContext(),o=a.createOscillator(),d=a.createMediaStreamDestination();o.connect(d);o.start();s.addTrack(d.stream.getAudioTracks()[0]);const t=s.getVideoTracks()[0],g=t.getSettings.bind(t);t.getSettings=()=>({...g(),displaySurface:'browser',width:1280,height:720});return s}})()"""
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required","--disable-features=WebRtcHideLocalIpsWithMdns"]); c=b.new_context(viewport={"width":1600,"height":900}); SUB=[]
    def mq(w):
        def on(m):
            if not isinstance(m,bytes): return
            t=m[0]>>4
            if t==1: w.send(bytes([32,2,0,0]))
            elif t==8:
                i=1
                while m[i]&128:i+=1
                i+=3; n=m[i]<<8|m[i+1]; SUB.append((w,m[i+2:i+2+n])); w.send(bytes([144,3,0,1,0]))
            elif t==3:
                i=1
                while m[i]&128:i+=1
                i+=1; n=m[i]<<8|m[i+1]; tp=m[i+2:i+2+n]
                for q,s in list(SUB):
                    if s==tp:
                        try:q.send(m)
                        except Exception:pass
        w.on_message(on)
    c.route_web_socket(re.compile("wss://.*mqtt"),mq); c.route_web_socket(re.compile("wss://gateway"),lambda w:None); c.add_init_script(G); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:500])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(500)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); B="(()=>{const q=k=>{const n=nodes[k],r=n.getBoundingClientRect(),v=n.querySelector('video');return [n.classList.contains('on')&&!n.classList.contains('off'),v.videoWidth,Math.round(n.offsetLeft),Math.round(n.offsetWidth)]};return JSON.stringify({game:q('game'),tw:q('tw'),geluid:Object.keys(au)})})()"
    print("begin",w.evaluate(B)); g.evaluate("share()"); g.wait_for_timeout(1500); g.evaluate("naar('Beeld')"); g.wait_for_timeout(500)
    g.locator("#twui button",has_text="Tweede scherm toevoegen").click(); g.wait_for_timeout(1800); print("beide",w.evaluate(B)); print("knoppen",g.evaluate("[...document.querySelectorAll('#twui button')].map(x=>x.textContent+(x.getAttribute('aria-pressed')==='true'?'*':''))")); g.locator("#twui").scroll_into_view_if_needed(); g.screenshot(path="/tmp/tw-paneel.png"); w.screenshot(path="/tmp/tw-hoek.png")
    g.locator("#twui button",has_text="Groot en klein").click(); g.wait_for_timeout(700); print("gewisseld",w.evaluate(B)); w.screenshot(path="/tmp/tw-wissel.png"); g.locator("#twui button",has_text="Groot en klein").click(); g.locator("#twui button",has_text="Naast elkaar").click(); g.wait_for_timeout(700); print("naast",w.evaluate(B)); w.screenshot(path="/tmp/tw-naast.png"); g.locator("#twui button",has_text="Klein in de hoek").click()
    g.evaluate("()=>{const e=$('v-tw');e.value=.2;e.oninput({target:e})}"); g.wait_for_timeout(500); print("volume",w.evaluate("[au.tw.g.gain.value.toFixed(2),au.scr.g.gain.value]"))
    for s in("break","cam","end","game"): g.evaluate("s=>scene(s)",s); g.wait_for_timeout(2000); print(s,"tweede zichtbaar:",w.evaluate("!nodes.tw.classList.contains('off')"),"gain",w.evaluate("au.tw.g.gain.value.toFixed(2)"))
    # kijklink
    g.evaluate("tell({kl:'go'})"); g.wait_for_timeout(1500); k=c.new_page(); k.goto(w.evaluate("kUrl()")); k.click("#go"); k.wait_for_timeout(6000); f=k.frame_locator("#f"); print("kijker",[x.evaluate("k=>[nodes[k].classList.contains('on')&&!nodes[k].classList.contains('off'),nodes[k].querySelector('video').videoWidth]",q) for x in k.frames[1:] for q in("game","tw","cam")]); k.screenshot(path="/tmp/tw-kijk.png")
    g.evaluate("TW.kies('')"); k.wait_for_timeout(1500); print("uit",w.evaluate(B),"kijker",k.frames[1].evaluate("nodes.tw.classList.contains('off')")); g.evaluate("TW.kies(TW.lijst().at(-1)[0])"); g.wait_for_timeout(900); k.close()
    # indeling en verversen
    g.bring_to_front(); g.evaluate("editAan&&0"); w.reload(); w.wait_for_timeout(4000); print("na verversen",w.evaluate(B))
    g.evaluate("bronWeg(TW.lijst().find(x=>x[2])[0].slice(3))"); g.wait_for_timeout(1500); print("delen gestopt",w.evaluate(B),"paneel",g.evaluate("TW.toon()"))
    print("telefoonvolumes",w.evaluate("snapshot().vols.map(x=>x[0])")); b.close()
