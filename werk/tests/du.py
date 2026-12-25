import re,json,time
from playwright.sync_api import sync_playwright
H="123456789012345678/"+"a"*60; live={}; N=[1000]; Q=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None)
    K={"access-control-allow-origin":"*","access-control-allow-methods":"*","access-control-allow-headers":"content-type"}
    def disc(r):
        m=r.request.method; u=r.request.url; i=re.search(r"messages/(\d+)",u); Q.append(m)
        if m=="POST" and "webhooks" in u: N[0]+=1; live[str(N[0])]=1; return r.fulfill(status=200,headers=K,body=json.dumps(dict(id=str(N[0]))))
        if "@original" in u: live.pop("500",None); return r.fulfill(status=204,headers=K)
        if m=="DELETE": ok=live.pop(i[1],None); return r.fulfill(status=204 if ok else 404,headers=K)
        if m=="PATCH": return r.fulfill(status=200 if i[1] in live else 404,headers=K,body="{}")
        r.fulfill(status=200,headers=K,body="{}")
    c.route("https://discord.com/**",disc); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:300])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("h=>localStorage.setItem('jaspertv.padhook',h)",H)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500)
    g.evaluate("()=>{CS.start('kast','libbet');CS.start('kast','libbet')}"); w.evaluate("CS.start('kast','libbet')"); w.wait_for_timeout(4000); print("dubbel gestart:",list(live))
    w.evaluate("()=>{CS.Dc.stuur();CS.Dc.stuur();CS.Dc.stuur()}"); w.wait_for_timeout(1200); print("3x sturen:",list(live))
    w.evaluate("()=>{localStorage.removeItem('jaspertv.padsys');CS.Dc.stuur();CS.Dc.stuur();CS.start('zee')}"); w.wait_for_timeout(2500); print("wissel:",list(live))
    live["500"]=1; w.evaluate("h=>CS.Dc.in({id:'1',token:'t',type:3,message:{id:'500',webhook_id:h.split('/')[0]},member:{user:{id:'5',username:'Bas'}},application_id:'4',data:{custom_id:'jc|nes|d'}})",H); w.wait_for_timeout(800); print("wees aangeklikt:",list(live))
    live["2000"]=1; w.evaluate("h=>CS.Dc.zie({id:'2000',webhook_id:h.split('/')[0],components:[1]})",H); w.wait_for_timeout(2600); print("tweede van ander venster:",list(live),w.evaluate("localStorage.getItem('jaspertv.padmsg')")); N[0]=3000
    w.evaluate("CS.stop()"); w.wait_for_timeout(1500); print("gestopt:",list(live),w.evaluate("CS.Dc.ids()"))
    g.evaluate("CS.start('bke')"); w.wait_for_timeout(1500); print("weer een:",list(live)); w.evaluate("CS.doe(['inst','chat',false])"); w.wait_for_timeout(800); print("chat uit:",list(live))
