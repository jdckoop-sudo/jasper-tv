import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:400])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); g.set_input_files("#cs-f","/tmp/roms/test.nds"); g.wait_for_timeout(600); g.evaluate("CS.start('kast',CS.Bieb.lijst()[0].h)")
    for _ in range(60):
        if w.evaluate("!!CS.g"): break
        w.wait_for_timeout(400)
    w.wait_for_timeout(2500); w.evaluate("()=>{window.TT_=[];const m=CS.g.m,o=m.tik.bind(m);m.tik=(...a)=>{TT_.push(a);o(...a)}}")
    print("plekken:",w.evaluate("CS.g.P.map(p=>p[0]).join(' ')"))
    def pos(pg,naam,fx=.5,fy=.5): return pg.evaluate("""([n,fx,fy])=>{const p=(CS.g?.P||CS.v.P).find(q=>q[0]===n),r=nodes.game.getBoundingClientRect();return[r.left+(p[1]+p[3]*fx)/1920*r.width,r.top+(p[2]+p[4]*fy)/1080*r.height]}""",[naam,fx,fy])
    g.evaluate("menuDicht()")
    for naam,pg in (("stream",w),("regie",g)):
        for k in ("A","B","start","rechts","L"):
            x,y=pos(pg,k); pg.mouse.move(x,y); pg.mouse.down(); pg.wait_for_timeout(250); l=w.evaluate("[...CS.g.live]"); pg.mouse.up(); pg.wait_for_timeout(300); print(naam,k,l,"los:",w.evaluate("CS.g.live.size"),end=" | ")
        w.evaluate("TT_.length=0"); x,y=pos(pg,"scherm",.25,.5); x2,_=pos(pg,"scherm",.75,.5); pg.mouse.move(x,y); pg.mouse.down(); pg.mouse.move(x2,y,steps=5); pg.wait_for_timeout(200); w.screenshot(path=f"/tmp/mu-{naam}.png"); pg.mouse.up(); pg.wait_for_timeout(300); T=w.evaluate("TT_"); print("\n",naam,"tekenen:",T[0],T[-2],T[-1],"wijzer:",pg.evaluate("document.body.classList.contains('cswijs')"))
    print("niets geselecteerd in regie:",g.evaluate("[sel,edit]"))
