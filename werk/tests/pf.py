# Pokémon FireRed: team, kaart en stand uit het geheugen, in de echte emulator, met het eigen testspel van pkfr.py
import re,runpy
from playwright.sync_api import sync_playwright
runpy.run_path("pkfr.py")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",e.stack[:500])),q.on("console",lambda m:print("CON",m.text[:300]) if m.type in("error","warning") and "ERR_" not in m.text and "GPU" not in m.text else None)))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')"); g.wait_for_timeout(400); print("invoer verborgen zonder spel:",g.is_hidden("#pk-in"))
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300); g.set_input_files("input[type=file][accept*='.gba']","/tmp/w/testfr.gba"); g.wait_for_timeout(2500); h=g.evaluate("CS.Bieb.lijst()[0]"); print("bieb:",h["n"],h["sys"])
    g.evaluate("h=>CS.start('kast',h)",h["h"]); 
    for i in range(30):
        w.wait_for_timeout(500)
        if w.evaluate("!!S.pk"): break
    w.wait_for_timeout(1500); F="S.pk&&({t:S.pk.team.map(q=>[q.s,q.n,q.lv,q.hp,q.mx,q.g,q.ei,!!q.p]),bd:S.pk.bd,vang:S.pk.vang,dex:S.pk.dex,plek:S.pk.plek,w:PK.wipes(),k:S.pk.k.length})"
    print("1:",w.evaluate(F)); print("paneel gelijk:",g.evaluate("!!S.pk&&nodes.pteam.innerText.length>10")); print("ms per keer:",w.evaluate("(()=>{const t=performance.now();for(let i=0;i<10;i++)CS.g.pk.lees(CS.g.m.staatUit());return Math.round((performance.now()-t)*10)/100})()")); w.evaluate("(()=>{S.gebruik.alles='kerst';style()})()"); w.wait_for_timeout(900); print("achtergrond:",w.evaluate("getComputedStyle(nodes.pteam).backgroundColor"),"afgekapt:",w.evaluate("[...nodes.pteam.querySelectorAll('b')].filter(b=>b.scrollWidth>b.clientWidth).length")); w.screenshot(path="/tmp/pf1.png"); g.screenshot(path="/tmp/pf2.png")
    druk=lambda k:(w.evaluate("k=>{CS.g.doe('knop',k,1);setTimeout(()=>CS.g.doe('knop',k,0),200)}",k),w.wait_for_timeout(2600))
    M="(()=>{const i=nodes.pkaart.querySelector('i').style;return[S.pk.plek,i.left,i.top,nodes.pkaart.querySelector('span').textContent]})()"
    print("route:",w.evaluate(M)); druk("A"); print("grot, ingang op de route:",w.evaluate(M),w.evaluate(F)); w.screenshot(path="/tmp/pf3.png"); druk("B"); print("eiland, andere kaart:",w.evaluate(M),w.evaluate("nodes.pkaart.querySelector('img').src===S.pk.k")); w.screenshot(path="/tmp/pf4.png")
    b.close()
