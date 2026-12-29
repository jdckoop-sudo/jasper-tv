import re,shutil,json
from playwright.sync_api import sync_playwright
shutil.rmtree("/tmp/pcs",True)
with sync_playwright() as p:
    c=p.chromium.launch_persistent_context("/tmp/pcs",channel="chrome",viewport={"width":1600,"height":900},args=["--autoplay-policy=no-user-gesture-required","--use-fake-device-for-media-stream"]); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",q.url[-20:],e.stack[:500])),q.on("console",lambda m:print("CON",m.text[:300]) if m.type=="error" and "ERR_" not in m.text else None)))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')"); g.wait_for_timeout(300); g.locator("[data-b=classics] .spt").nth(0).click(); g.wait_for_selector("#stopv"); print("zonder stream:",g.inner_text("#stopv h2")); g.locator("#stopv button",has_text="Niet nu").click()
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); w.evaluate("CB.zetAan(false)")
    M=lambda t,u="1",n="Bas":w.evaluate("([t,u,n])=>{const d={id:Math.random()+'',author:{id:u,username:n},content:t};if(!vote(d)&&!CS.chat(d)){CB.binnen(d);return false}return true}",[t,u,n])
    g.locator("[data-b=classics] .spt").nth(2).click(); w.wait_for_timeout(1500); w.evaluate("S.cs.sec=2"); print("bke bron:",w.evaluate("[nodes.game.classList.contains('on'),nodes.game.querySelector('video').videoWidth]"),"| in chat:",[M("5"),M("5","2","Pim"),M("1","3","Lisa"),M("hoi")]); w.wait_for_timeout(700); w.screenshot(path="/tmp/cs0.png"); w.wait_for_timeout(2300); print("bord:",g.evaluate("CS.v.b"),g.locator("#cs-in .csl").first.inner_text()); g.locator(".csbke button").nth(0).click()
    for a,b in (("4",1),("6",None)):
        w.wait_for_timeout(200); M(a); w.wait_for_timeout(2500)
        if b is not None: g.locator(".csbke button").nth(b).click()
    print("eind:",g.evaluate("[CS.v.eind,CS.v.punt]")); w.screenshot(path="/tmp/cs1.png"); g.locator("button",has_text="Nog een potje").click(); g.wait_for_timeout(300); print("volgend potje begint:",g.evaluate("CS.v.beurt")); g.locator("button",has_text="Spel stoppen").click(); w.wait_for_timeout(700); print("gestopt:",w.evaluate("[CS.g===null,S.dev.game,DEEL.length]"),g.inner_text("#cs-st"))
    g.locator("[data-b=classics] .spt").nth(0).click(); w.wait_for_timeout(1300); s=w.evaluate("CS.g.V.ik[0].map(i=>CS.g.naam(i))"); print("schip Jasper:",s,"| stream toont vloot niet, paneel wel:",g.locator(".cszee .schip").count())
    for q in s[:2]: M(q.lower()); M(q,"2","Pim"); w.wait_for_timeout(2400)
    print("raak, chat blijft:",g.evaluate("[CS.v.beurt,CS.v.opmij]")); mis=w.evaluate("CS.g.naam([...Array(64).keys()].find(i=>!CS.g.raak('chat',i)))"); M(mis); w.wait_for_timeout(2500); print("mis:",g.evaluate("CS.v.beurt")); i=w.evaluate("CS.g.V.chat[0][0]"); g.locator(".cszee").first.locator("button").nth(i).click(); g.wait_for_timeout(400); print("Jasper raak:",g.evaluate("[CS.v.mijn,CS.v.beurt]")); w.screenshot(path="/tmp/cs2.png"); g.screenshot(path="/tmp/cs3.png")
    for sh in s[2:]: pass
    w.evaluate("()=>{const g=CS.g;g.beurt='chat';for(const s of g.V.ik)for(const i of s)g.schiet('chat',i);CS.stuur()}"); print("alles gezonken:",g.evaluate("[CS.v.eind,CS.v.punt]")); g.wait_for_timeout(200)
    w.evaluate("()=>{S.x.tk='Welkom bij Jasper.tv!\\nPraat mee in #jasper-tv\\nTyp !nummer voor een liedje';krant();W(item('ticker')).off=false;place(item('ticker'))}"); w.wait_for_timeout(1500); w.screenshot(path="/tmp/cs6.png",clip=dict(x=0,y=780,width=1600,height=120))
