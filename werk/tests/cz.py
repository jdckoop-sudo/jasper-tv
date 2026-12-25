import re,textwrap,shutil
from playwright.sync_api import sync_playwright
src=open('/home/claude/test/r.py').read(); B=src[src.index("    def broker(w):"):src.index("    c=b.new_context(")]; subs={};raw=[]; exec(textwrap.dedent(B)); shutil.rmtree("/tmp/pcz",True)
with sync_playwright() as p:
    c=p.chromium.launch_persistent_context("/tmp/pcz",channel="chrome",viewport={"width":1500,"height":900},args=["--autoplay-policy=no-user-gesture-required"]); c.route_web_socket(re.compile("wss://"),broker); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",q.url[-20:],e.stack[:400])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Telefoon')"); g.click("#rq"); g.wait_for_timeout(400); u=g.evaluate("phoneUrl()")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500)
    def W(js):
        for _ in range(600):
            if w.evaluate(js): return
            w.wait_for_timeout(100)
        print('TE LANG',js)
    W("$('cb-st').textContent.startsWith('Klaar')")
    N=[0]
    def M(t,n="Bas",u="100001"): N[0]+=1; w.evaluate("([i,t,n,u])=>CB.binnen({id:'m'+i,author:{id:u,username:n},content:t})",[N[0],t,n,u]); w.wait_for_timeout(150); return f"m{N[0]}"
    st=lambda:w.evaluate("[...box().children].map(n=>n.querySelector('span').textContent)"); leeg=lambda:W("!CB.bezig&&!CB.rij.length")
    g.evaluate("naar('Chatterbox')"); g.fill("#cb-w","sukkel, appel, rot op"); g.locator("#cb-w").blur(); g.wait_for_timeout(300)
    print("woorden:",[w.evaluate("t=>[CB.beeld(t),CB.tekst({content:t}).replaceAll('\\u0007','<piep>')]",x) for x in("Wat een Sukkel!","s.u.k.k.e.l toch","suuukkel5 haha","rot op joh","appeltaart is lekker","gewoon hoi")])
    M("Jasper is een sukkel vandaag."); print("stream:",st(),"| regie:",g.locator("#rchat p").last.inner_text().replace("\n"," ")); W("!!CB.nu"); print("leest nu:",g.locator("#rchat .leest").count(),"duur",w.evaluate("CB.nu.q.buffer.duration.toFixed(1)")); leeg()
    i=M("Dit is een heel lang bericht dat straks halverwege wordt weggehaald door de streamer zelf."); W("!!CB.nu"); g.click("#cb-cens"); w.wait_for_timeout(400); print("gecensureerd: klinkt",w.evaluate("!!CB.nu"),"stream",st(),"regie doorgestreept",g.locator("#rchat .geweerd").count(),g.inner_text("#cb-st")); leeg()
    M("Ik blijf staan"); leeg(); g.locator("#rchat p").last.hover(); g.screenshot(path="/tmp/cz0.png"); g.locator("#rchat p").last.locator("button",has_text="Time-out").click(); g.wait_for_timeout(200); g.screenshot(path="/tmp/cz1.png"); g.locator("#cbto .cbg").nth(0).get_by_role("button",name="5 min",exact=True).click(); g.wait_for_timeout(400); M("mag niet klinken"); print("alleen stem: stream",st(),"klinkt",w.evaluate("CB.rij.length+(CB.bezig?1:0)"),g.inner_text("#cb-d").replace("\n"," "))
    g.locator("#rchat p").last.hover(); g.locator("#rchat p").last.locator("button",has_text="Time-out").click(); g.locator("#cbto .cbg").nth(1).locator("button",has_text="Oneindig").click(); g.wait_for_timeout(400); n=len(st()); M("mag nergens"); M("!nummer Sandstorm"); M("van Pim wel","Pim","200002"); print("alles:",n,"->",st(),"verzoeken",w.evaluate("S.vz.L.length"),"regie ziet:",[x.split("\n")[0] for x in g.locator("#rchat p").all_inner_texts()][-3:]); print(g.inner_text("#cb-d").replace("\n"," ")); leeg()
    w.evaluate("()=>{S.cb.demp[0].tot=Date.now()-1;save()}"); print("verlopen:",w.evaluate("CB.straf('100001')")); 
    f=c.new_page(); f.set_viewport_size({"width":390,"height":844}); f.goto(u); f.wait_for_timeout(1500); f.click("[data-t=kijk]"); f.wait_for_timeout(300); f.locator("#chat p").last.click(); f.wait_for_timeout(200); f.screenshot(path="/tmp/cz2.png"); f.locator(".kz div").nth(1).locator("button",has_text="15 m").click(); f.wait_for_timeout(700); print("telefoon time-out:",w.evaluate("S.cb.demp.map(d=>[d.n,d.s,Math.round((d.tot-Date.now())/6e4)])")); w.evaluate("()=>{S.cb.demp=[];save()}")
    g.bring_to_front(); g.select_option("#cb-wt","3"); g.wait_for_timeout(300); k=len(st()); a=M("met bedenktijd"); b_=M("deze houd ik tegen"); print("bedenktijd: stream",len(st())-k,"regie",g.locator("#rchat p").last.inner_text().split("\n")[0]); g.evaluate("i=>CB.censuur(i)",b_); w.wait_for_timeout(3600); print("na 3 s:",st()[-2:])
