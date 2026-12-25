import re
from playwright.sync_api import sync_playwright
src=open('/home/claude/test/r.py').read(); B=src[src.index("    def broker(w):"):src.index("    c=b.new_context(")]
import textwrap; subs={};raw=[]; exec(textwrap.dedent(B))
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={"width":1500,"height":850}); f=b.new_context(viewport={"width":390,"height":844},has_touch=True,device_scale_factor=2).new_page()
    c.add_init_script("try{if((localStorage.getItem('jaspertv.menu')||'').includes('alles'))localStorage.setItem('jaspertv.menu','{\"tab\":\"home\"}')}catch{}")
    c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR mac",e.stack[:300]))); f.on("pageerror",lambda e:print("ERR tel",e.stack[:400])); c.route_web_socket(re.compile("wss://"),broker); f.route_web_socket(re.compile("wss://"),broker)
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Telefoon')"); g.click("#rq"); g.wait_for_timeout(500); u=g.evaluate("phoneUrl()")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); f.goto(u); f.wait_for_timeout(1500); print(f.inner_text("#st")); T=lambda k:(f.locator(f"#nav [data-t={k}]").click(),f.wait_for_timeout(250)); H=lambda:[x for x in f.locator("#ui h2:visible").all_inner_texts()]
    for i,k in enumerate(("live","kijk","geluid","beeld","klok")): T(k); print(k,H()); f.screenshot(path=f"/tmp/tl{i}.png")
    print("breder dan scherm:",f.evaluate("document.documentElement.scrollWidth>innerWidth")); T("live"); f.click("[data-a=death]"); f.click("[data-a=cam]"); f.wait_for_timeout(500); print("death/scherm:",w.evaluate("[S.bosses[S.cur].d,S.scene]")); f.click("[data-a=game]"); w.wait_for_timeout(1500)
    w.evaluate("()=>{for(const[i,t]of[['a','Darude - Sandstorm'],['b','<img src=x>'],['c','Derde']])vzIn({id:i,content:'!nummer '+t,author:{id:i,username:'Bas'}});hNu()}"); f.wait_for_timeout(600); print("teller op tab:",f.locator("#nav i").inner_text()); T("kijk"); f.locator("#vz button[aria-label^='Goedkeuren: Dar']").click(); f.locator("#vz button[aria-label='Afwijzen: Derde']").click(); f.wait_for_timeout(600); print(w.evaluate("S.vz.L.map(x=>[x.t,x.s])"),f.inner_text("#vz").replace("\n"," / "))
    f.fill("#pq","Welke boss?"); f.fill("#p1","Gundyr"); f.fill("#p2","Vordt"); f.locator("#pf button").click(); f.wait_for_timeout(700); w.evaluate("vote({content:'2',author:{id:'9'}});hNu()"); f.wait_for_timeout(500); print("poll:",w.evaluate("[S.poll.q,S.poll.o]"),f.inner_text("#pu").replace("\n"," ")); f.screenshot(path="/tmp/tl5.png",full_page=True); f.click("#ps"); f.wait_for_timeout(500); print("klaar:",w.evaluate("!!S.poll.klaar"),f.is_visible("#ps"))
    f.click("#kl0"); f.wait_for_timeout(800); print("kijklink:",f.inner_text("#kl0"),"|",f.inner_text("#kln"),w.evaluate("!!KBUS")); f.click("#kl0"); f.wait_for_timeout(500); print("uit:",w.evaluate("!!KBUS"))
    T("geluid"); f.evaluate("()=>{const i=$('vols').querySelectorAll('input');const s=i[i.length-1];s.value=.3;s.oninput()}"); f.wait_for_timeout(500); print("volume:",w.evaluate("S.snd.v"),f.inner_text("#vols").replace("\n"," "))
    T("beeld"); f.locator("#ths button",has_text="GTA").click(); f.wait_for_timeout(500); print("thema:",w.evaluate("S.style.id"),f.locator("#ths [aria-pressed=true]").inner_text()); f.reload(); f.wait_for_timeout(1500); print("tab na herladen:",H()[0])
    f.set_viewport_size({"width":844,"height":390}); f.wait_for_timeout(300); f.screenshot(path="/tmp/tl6.png")
