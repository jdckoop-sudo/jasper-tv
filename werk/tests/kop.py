# koppelen met de privélink terwijl het spel al loopt, met een nagemaakt Discord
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
    def groot():
        with c.expect_page() as z: g.keyboard.press("f")
        w=z.value; w.wait_for_timeout(2300); return w
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(400); w=groot()
    g.evaluate("CS.start('zee')"); w.wait_for_timeout(2000); print("nog niet gekoppeld:",len(M))
    L="#live=x&pad=123456789012345678/"+"a"*68
    q=c.new_page(); q.goto("http://localhost:8123/uitleg.html"); q.goto("http://localhost:8123/"+L); q.wait_for_timeout(6500); print("link in ander tabblad:",len(M),"adres schoon:",q.url)
    M.clear(); w.evaluate("localStorage.removeItem('jaspertv.padhook')"); q.evaluate("l=>{location.hash=l}",L); q.wait_for_timeout(7500); print("link in open tabblad:",len(M),q.url); q.close(); g.wait_for_timeout(500); print("daarna:",len(M),w.evaluate("!!CS.g")); b.close()
