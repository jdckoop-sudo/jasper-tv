import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    ST="bericht({st:{sys:'gba',s:'x',n:'1636 - Pokemon Fire Red',k:['A','B','L','R','start','select'],K:['#ffb6e2','#d0569f','#4a0f35'],r:1.5,b:false}})"
    for naam,init in(("safari","delete Element.prototype.requestFullscreen;delete Element.prototype.webkitRequestFullscreen"),("app","delete Element.prototype.requestFullscreen;delete Element.prototype.webkitRequestFullscreen;Object.defineProperty(navigator,'standalone',{value:true});try{localStorage.setItem('jaspertv.gastcode','XYZ789')}catch{}")):
        for vw,vh in((750,295) if naam=="safari" else (844,390),(396,664)):
            c=b.new_context(viewport={"width":vw,"height":vh},has_touch=True,is_mobile=True,locale="nl-NL"); c.add_init_script(init); c.route_web_socket(re.compile("wss://"),lambda w:None); t=c.new_page(); t.on("pageerror",lambda e:print("ERR",e)); t.goto("http://localhost:8123/speel.html#ABC234"); t.wait_for_timeout(1200); t.evaluate(ST); t.fill("#naam","Bas"); t.tap("#g0"); t.wait_for_timeout(300); print(naam,vw,"code",t.evaluate("location.hash"),"knop:",t.locator("#vol").is_visible())
            if naam=="safari":
                t.tap("#vol"); t.wait_for_timeout(300); r=t.evaluate("(()=>{const q=document.querySelector('#groot>div').getBoundingClientRect(),g=document.querySelector('#groot');return [q.top,q.bottom,innerHeight,g.scrollHeight].map(Math.round)})()"); print(" uitleg",r); t.screenshot(path=f"/tmp/app-{vw}.png"); t.evaluate("gko.scrollIntoView()"); t.tap("#gko"); print(" dicht:",not t.locator("#groot").is_visible())
            c.close()
    b.close()
