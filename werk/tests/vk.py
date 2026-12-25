# de panelen van een chatspel verslepen, vergroten en verbergen
import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",e.stack[:400])),q.on("console",lambda m:print("CON",m.text[:300]) if m.type=="error" and "ERR_" not in m.text else None)))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(400)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300)
    Q="(i=>{const p=P(item(i));return[p.x,p.y,p.w,p.h].map(Math.round)})"
    print("zonder spel in lijst:",g.evaluate("(()=>{editAan();const t=document.querySelector('#elijst').innerText.includes('Speel mee');editUit();return t})()"))
    g.evaluate("CS.start('bke')"); g.wait_for_timeout(2200)
    print("start:",[g.evaluate(Q+f"('{i}')") for i in("mee","zet")],[w.evaluate(Q+f"('{i}')") for i in("mee","zet")]); w.screenshot(path="/tmp/vk1.png")
    # als bij een spelcomputer
    w.evaluate("()=>{CS.uitleg=()=>{};CS.g.s='kast';CS.Dc.haak=()=>true;const k=(label,style=2)=>({type:2,label,style}),l=()=>({type:2,label:'\\u200b',style:2,disabled:true});CS.Dc.pad0=()=>({components:[[l(),k('▲'),l(),l(),l()],[k('◀'),k('▼'),k('▶'),k('B',4),k('A',3)],[k('Start',1),k('Select',1)],[k('◀◀'),k('▲▲'),k('▼▼'),k('▶▶')]].map(components=>({components}))})}"); w.wait_for_timeout(2000)
    for i in range(12): w.evaluate("i=>CS.noteer('bas'+i,'A')",i)
    print("kast:",g.evaluate(Q+"('mee')")); g.evaluate("editAan()"); g.wait_for_timeout(400)
    def doe(id,dx,dy,maat=False):
        g.evaluate("i=>select(i)",id); g.wait_for_timeout(200); r=g.evaluate("([i,m])=>{const r=nodes[i].getBoundingClientRect();return m?[r.right-6,r.bottom-4]:[r.x+r.width/2,r.y+r.height/2]}",[id,maat]); g.mouse.move(*r); g.mouse.down(); g.mouse.move(r[0]+dx,r[1]+dy,steps=6); g.mouse.up(); g.wait_for_timeout(500); return g.evaluate(Q+f"('{id}')")==w.evaluate(Q+f"('{id}')"),w.evaluate(Q+f"('{id}')")
    print("mee versleept:",doe("mee",30,150)); print("mee kleiner:",doe("mee",-110,-60,True)); print("zet versleept:",doe("zet",-60,-60)); print("zet maat:",doe("zet",50,-120,True)); w.wait_for_timeout(300); w.screenshot(path="/tmp/vk2.png"); g.wait_for_timeout(300); g.screenshot(path="/tmp/vk3.png")
    g.locator("#elijst .elr",has_text="Speel mee").locator("button").nth(1).click(); g.wait_for_timeout(500); print("verborgen:",w.evaluate("P(item('mee')).off")); w.screenshot(path="/tmp/vk4.png")
    g.evaluate("editUit()"); g.evaluate("CS.stop()"); g.wait_for_timeout(900); print("na spel uit beeld:",w.evaluate("[nodes.mee,nodes.zet].map(n=>getComputedStyle(n).display)")); b.close()
