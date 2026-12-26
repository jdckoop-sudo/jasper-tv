import re,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome"); c=b.new_context(viewport={"width":390,"height":780},has_touch=True,is_mobile=True); c.route_web_socket(re.compile("wss://"),lambda w:None)
    t=c.new_page(); t.on("pageerror",lambda e:print("ERR",e)); t.goto("http://localhost:8123/speel.html#ABC234"); t.wait_for_timeout(1500)
    t.evaluate("()=>{window.R=[];st={sys:'gba',s:'x',n:'t',k:['A','B','L','R','start','select'],K:['#99aaff','#3344aa','#000000'],r:1.5,b:true};keus();stuur=null}") if False else t.evaluate("()=>{window.R=[];bericht({st:{sys:'gba',s:'x',n:'t',k:['A','B','L','R','start','select'],K:['#99aaff','#3344aa','#000000'],r:1.5,b:true}})}"); t.wait_for_timeout(300)
    t.fill("#naam","Bas"); t.tap("#g0"); t.wait_for_timeout(400); print("spel open:",t.locator("#spel").is_visible())
    t.evaluate("()=>{const o=vast.set.bind(vast);vast.set=(k,v)=>{R.push(k);return o(k,v)};document.addEventListener('touchstart',e=>R.push('stop:'+e.defaultPrevented))}")
    for _ in range(4): t.tap("[data-b=A]")
    t.wait_for_timeout(300); print("4x snel A:",t.evaluate("R.splice(0)"),"vast:",t.evaluate("vast.size")); t.tap("#wis"); t.wait_for_timeout(500); print("knop met scherm werkt:",t.get_attribute("#wis","aria-label")); t.wait_for_timeout(500); t.tap("#uitk"); t.wait_for_timeout(300); print("stoppen werkt:",t.locator("#begin").is_visible()); b.close()
