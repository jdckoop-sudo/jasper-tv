# taal: zoekt Nederlandse resten in elk venster, en controleert wisselen
import re,sys
from playwright.sync_api import sync_playwright
NL=r"\b(de|het|een|en|van|niet|naar|geen|voor|met|je|jij|bij|staat|nog|eerst|kies|klik|spel|geluid|scherm|beeld|aan|uit|zet|tekst|kijkers|alle|eigen|wordt|dit|deze|zonder|terug|volgende|vorige|verwijderen|toevoegen)\b"
OOGST="""nl=>{const R=new RegExp(nl,'i'),o=new Set(),L=document.createTreeWalker(document.body,5);let n;while(n=L.nextNode()){if((n.nodeType===3?n.parentElement:n).closest(TAAL.niet))continue;if(n.nodeType===3){const t=n.data.trim();if(R.test(t))o.add(t.slice(0,150))}else for(const a of TAAL.A){const t=n.getAttribute?.(a);if(t&&R.test(t))o.add('@'+a+': '+t.slice(0,150))}}return[...o]}"""
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:300])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(900); g.evaluate("()=>{$(\"taal\").value=\"en\";$(\"taal\").onchange({target:$(\"taal\")})}"); print("taal:",g.evaluate("[S.taal,TAAL.nu,S.brk.t,S.x.dt,document.documentElement.lang]"))
    al=set(g.evaluate(OOGST,NL))
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500)
    for n in g.evaluate("[...secs.keys()]"): g.evaluate("n=>naar(n)",n); g.wait_for_timeout(120); al|=set(g.evaluate(OOGST,NL))
    g.evaluate("naar('Profiel')"); g.wait_for_timeout(300); g.screenshot(path="/tmp/ta2.png"); g.evaluate("naar('Chatspellen')"); 
    for s in ("bke","zee"): g.evaluate("s=>CS.start(s)",s); g.wait_for_timeout(2500); al|=set(g.evaluate(OOGST,NL)); w.screenshot(path=f"/tmp/ta-{s}.png"); print("discord:",w.evaluate("CS.Dc.pad().content"))
    g.evaluate("CS.stop?.()"); g.evaluate("naar('Home')")
    g.evaluate("bibOpen()"); g.wait_for_timeout(700); al|=set(g.evaluate(OOGST,NL)); g.keyboard.press("Escape"); g.evaluate("$('ontwerp').hidden=true"); g.evaluate("GE.kies()"); g.wait_for_timeout(300); al|=set(g.evaluate(OOGST,NL)); g.keyboard.press("Escape"); g.evaluate("document.getElementById('ged').hidden=true"); g.evaluate("DEV.open()"); g.wait_for_timeout(500); g.evaluate("DEV.dicht()"); g.keyboard.press("/"); g.wait_for_timeout(300); al|=set(g.evaluate(OOGST,NL)); g.fill("#zq","colour"); g.wait_for_timeout(200); print("zoek colour:",g.locator("#zl button").all_inner_texts()[:3]); g.fill("#zq","kleur"); g.wait_for_timeout(200); print("zoek kleur:",g.locator("#zl button").all_inner_texts()[:2]); g.keyboard.press("Escape"); g.evaluate("naar('Home')"); g.wait_for_timeout(300); g.screenshot(path="/tmp/ta1.png")
    print(len(al),"resten"); [print("  ",x) for x in sorted(al)]
    if len(sys.argv)<2:
        g.evaluate("naar('Taal')"); g.select_option("#taal","nl"); g.wait_for_timeout(700); print("nl:",g.evaluate("[S.taal,S.brk.t,S.x.dt]"),w.evaluate("[S.taal,TAAL.nu,S.brk.t]"),g.inner_text("#inhk h2"),g.locator("#rsnd button").nth(4).inner_text()); g.select_option("#taal","en"); g.wait_for_timeout(700); print("en:",w.evaluate("[S.taal,TAAL.nu,S.brk.t]"),g.inner_text("#inhk h2")); w.evaluate("scene('break')"); w.wait_for_timeout(900); w.screenshot(path="/tmp/ta3.png")
