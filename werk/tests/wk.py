# de controller in Discord blijft staan zolang het spel loopt, met een nagemaakt Discord
import re,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1500,"height":850}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:400])))
    M={}; N=[100000]; LOG=[]; weg=[False]
    def dc(r):
        q=r.request; H={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*","content-type":"application/json"}
        if q.method=="OPTIONS": return r.fulfill(status=204,headers=H)
        m=re.search(r"/messages/(\d+)",q.url); LOG.append(q.method)
        if weg[0]: return r.fulfill(status=404,headers=H,body='{"code":10015}')
        if q.method=="POST": N[0]+=1; M[str(N[0])]=1; return r.fulfill(status=200,headers=H,body=json.dumps({"id":str(N[0])}))
        if m and m[1] not in M: return r.fulfill(status=404,headers=H,body='{"code":10008}')
        if q.method=="DELETE": M.pop(m[1]); return r.fulfill(status=204,headers=H)
        r.fulfill(status=200,headers=H,body=json.dumps({"id":m and m[1]}))
    c.route("https://discord.com/**",dc)
    c.add_init_script("localStorage.setItem('jaspertv.padhook','123456789012345678/'+'a'.repeat(68))")
    def groot():
        with c.expect_page() as z: g.keyboard.press("f")
        w=z.value; w.wait_for_timeout(2300); return w
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(400); w=groot()
    g.evaluate("CS.start('zee')"); w.wait_for_timeout(2000); print("na start:",len(M))
    w2=c.new_page(); w2.add_init_script("sessionStorage.setItem('jaspertv.groot','1');window.name='jaspertv-2'"); w2.goto("http://localhost:8123/"); w2.wait_for_timeout(7500); print("tweede venster, groot:",w2.evaluate("[isBig,!!CS.g]"),"controllers:",len(M)); w2.close(); g.wait_for_timeout(5500); print("tweede venster dicht:",len(M))
    M.clear(); w.evaluate("CS.Dc.waak()"); w.wait_for_timeout(900); print("weggehaald, waakt:",len(M)); w.evaluate("CS.Dc.waak()"); w.wait_for_timeout(500); print("geen dubbele:",len(M))
    n=len(LOG); weg[0]=True; w.evaluate("CS.Dc.waak()"); w.wait_for_timeout(500); print("koppeling weg, verzoeken:",LOG[n:]); weg[0]=False
    g.evaluate("CS.stop()"); w.wait_for_timeout(1500); print("gestopt:",len(M)); w.evaluate("CS.Dc.waak()"); w.wait_for_timeout(500); print("blijft weg:",len(M))
    g.evaluate("CS.start('zee')"); w.wait_for_timeout(2000); print("weer gestart:",len(M)); w.close(); g.wait_for_timeout(13000); print("streamvenster dicht:",len(M)); b.close()
