import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome"); c=b.new_context(viewport={"width":1500,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None)
    g=c.new_page(); g.on("pageerror",lambda e:print("ERR",e.stack[:300])); g.goto("http://localhost:8123/"); g.wait_for_timeout(500); g.evaluate("naar('Profiel')"); g.wait_for_timeout(300); g.screenshot(path="/tmp/pr1.png")
    g.click("#pr-t [data-k=gezicht]"); g.wait_for_timeout(200); g.screenshot(path="/tmp/pr2.png"); g.click("#pr-t [data-k=acc]"); g.wait_for_timeout(200); g.screenshot(path="/tmp/pr3.png")
    g.evaluate("()=>{const d=document.createElement('div');d.id='tt';d.style='position:fixed;inset:0;background:#0a0644;z-index:9999;display:grid;grid-template-columns:repeat(8,1fr);gap:8px;padding:8px';const K=PR.K;let n=0;for(let i=0;i<32;i++){const q={};for(const k in K)q[k]=(i*7+(++n)*3)%K[k].length;const e=document.createElement('div');e.innerHTML=PR.teken(q);d.append(e)}document.body.append(d)}"); g.screenshot(path="/tmp/pr4.png")
