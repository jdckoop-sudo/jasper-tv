import re,json
from playwright.sync_api import sync_playwright
H="123456789012345678/"+"a"*60; Q=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None)
    K={"access-control-allow-origin":"*","access-control-allow-methods":"*","access-control-allow-headers":"content-type"}
    c.route("https://discord.com/**",lambda r:(Q.append((r.request.method,r.request.post_data)),r.fulfill(status=200,headers=K,body='{"id":"777","application_id":"4"}')))
    c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:300])))
    c.add_init_script("if(!localStorage.getItem('jaspertv.state')){}")
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("h=>localStorage.setItem('jaspertv.padhook',h)",H)
    # oude stand met JASPER omzetten
    g.evaluate("()=>{S.x.dt='JASPER IS DOOD';delete S.naam;flush()}"); g.evaluate("()=>{asleep=true}"); g.reload(); g.wait_for_timeout(800); print("omgezet:",g.evaluate("[S.x.dt,S.naam,nm(S.x.dt)]"),"knop:",g.inner_text("#naamb"))
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); g.screenshot(path="/tmp/nm0.png")
    g.click("#naamb"); g.click("#naami"); g.keyboard.type("Mark f"); g.wait_for_timeout(200); g.keyboard.press("Enter"); g.wait_for_timeout(500); print("na invullen:",g.inner_text("#naamb"),w.evaluate("[S.naam,nm(S.x.dt)]"),"sneltoets niet geraakt:",w.evaluate("!!w0?.x") if False else "")
    w.evaluate("()=>{S.x.tk='Kijk naar {naam}';krant()}"); print("krant:",w.evaluate("nodes.ticker.querySelector('i').textContent")); w.evaluate("banner(S.x.dt)"); print("banner:",w.evaluate("document.querySelector('.ban').textContent"))
    g.evaluate("naar('Chatspellen')"); g.evaluate("CS.start('zee')"); w.wait_for_timeout(2500); j=json.loads([q for q in Q if q[0]=="POST"][-1][1]); print("discord:",j["content"],j["components"][0]["components"][0]["custom_id"]); w.wait_for_timeout(500); w.screenshot(path="/tmp/nm1.png")
    sid=w.evaluate("CS.Dc.sid()"); klik=lambda t:w.evaluate("t=>CS.Dc.in({id:'1',token:'t',type:3,message:{id:'777'},member:{user:{id:'5',username:'Bas'}},data:{custom_id:t}})",t)
    klik("jc|zee|lB|"+sid); klik("jc|zee|c5|"+sid); print("eigen klik:",w.evaluate("CS.log.map(q=>q.t)")); n=len(Q); klik("jc|zee|lC|zzzzzzzz"); klik("jc|zee|c1|zzzzzzzz"); w.wait_for_timeout(300); print("klik voor ander:",len(Q)-n,w.evaluate("CS.log.length"))
    w.evaluate("h=>CS.Dc.zie({id:'2000',webhook_id:h.split('/')[0],components:[{components:[{custom_id:'jc|gb|w|zzzzzzzz'}]}]})",H); print("ander zijn controller:",w.evaluate("CS.Dc.ids()"))
    g.evaluate("CS.start('kast','libbet')"); w.wait_for_timeout(3500); g.keyboard.press("e"); w.wait_for_timeout(300); print("log:",w.evaluate("CS.log.map(q=>q.n)")); g.screenshot(path="/tmp/nm2.png")
