# scènes: startscherm, wisselen van beeld, indeling en thema, telefoonopdracht, bewerken met Klaar, Engelse teksten
import re
from playwright.sync_api import sync_playwright
NL=r"\b(de|het|een|en|van|niet|naar|geen|voor|met|je|jij|bij|staat|nog|eerst|kies|klik|spel|geluid|scherm|beeld|aan|uit|zet|tekst|kijkers|alle|eigen|wordt|dit|deze|zonder|terug|volgende|vorige|verwijderen|toevoegen|bewaard)\b"
OOGST="""nl=>{const R=new RegExp(nl,'i'),o=new Set(),L=document.createTreeWalker(document.body,5);let n;while(n=L.nextNode()){const e=n.nodeType===3?n.parentElement:n;if(e.closest(TAAL.niet)||!e.getClientRects().length)continue;if(n.nodeType===3){const t=n.data.trim();if(R.test(t))o.add(t.slice(0,150))}else for(const a of TAAL.A){const t=n.getAttribute?.(a);if(t&&R.test(t))o.add('@'+a+': '+t.slice(0,150))}}return[...o]}"""
def ok(n,x,*u): print("goed" if x else "Error",n,*(u if not x else ()))
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream","--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900},locale="nl-BE"); c.grant_permissions(["camera","microphone"],origin="http://localhost:8123"); c.route_web_socket(re.compile("wss://"),lambda w:None)
    c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:300])))
    g=c.new_page(); g.goto("http://localhost:8123/"); W=g.wait_for_timeout; W(900); d=g.evaluate("S.bosses[S.cur].d")
    g.keyboard.press("ArrowUp"); ok("startscherm houdt sneltoetsen tegen",g.evaluate("S.bosses[S.cur].d")==d and g.locator("#start").count()==1)
    g.keyboard.press("f"); W(400); ok("F doet nog niets op startscherm",len(c.pages)==1); g.click(".sgo"); W(900); ok("Launch: alleen regiepaneel, geen venster",len(c.pages)==1 and g.evaluate("!$('start')&&!regie&&!document.body.classList.contains('venster')") and g.is_visible("#big"),g.inner_text("#big")); g.screenshot(path="/tmp/sc1.png")
    g.reload(); W(900); ok("verversen: geen startscherm",g.evaluate("!$('start')"))
    with c.expect_page() as z: g.click("#big")
    w=z.value; W(2500); ok("regiepaneel na Launch",g.evaluate("regie&&!$('start')")); g.evaluate("()=>{menuDicht();if($('schild'))$('schild').style.display='none'}")
    st=lambda q:q.evaluate("[S.scn,S.scene,S.dev.game,item('cam').x,S.style.id]"); beeld=lambda:w.evaluate("!!streams.game?.active&&nodes.game.classList.contains('on')")
    g.locator(".scp").nth(1).click(); W(2300); eigen=g.evaluate("S.scn"); ok("nieuwe scène met scherm",eigen!="game" and beeld(),st(w))
    g.evaluate("()=>{setTheme('gloed');const i=item('cam');i.x=33;place(i);save()}"); W(400)
    g.evaluate("scene(S.scs[0].id)"); W(1200); s=st(w); ok("terug naar game: ander beeld, plek en thema",s[0]=="game" and not beeld() and s[3]!=33 and s[4]!="gloed",s)
    g.evaluate("scene(S.scs[5].id)"); W(1300); s=st(w); ok("weer naar eigen scène",s[0]==eigen and beeld() and s[3]==33 and s[4]=="gloed",s)
    ok("beide vensters gelijk",st(g)==st(w))
    g.keyboard.press("3"); W(900); ok("pauze",w.evaluate("S.scene")=="break"); g.evaluate("scene(SC.terug())"); W(1000); ok("na pauze terug naar eigen scène",st(w)[0]==eigen)
    snap=w.evaluate("snapshot().scs"); ok("telefoon krijgt scènes",len(snap)==6 and [x[2] for x in snap]==[0,0,0,0,0,1],snap)
    ok("kijkers zien geen namen van scènes",g.evaluate("SC.naam(SC.nu())") not in w.evaluate("JSON.stringify(JSON.parse(kStand()).scs)"))
    g.click("#t-bew"); W(600); al=[g.evaluate("$('ebalk').innerText")]; g.locator(".etabs button").nth(2).click(); W(500); g.locator("#epan .tht").nth(2).click(); W(400); ok("thema uit de editor",st(w)[4]==st(g)[4]!="gloed"); g.click("#ebalk .klaar"); W(300); ok("Klaar stopt bewerken",g.evaluate("!edit&&!$('ebalk')"))
    g.evaluate("()=>{setGame('ds3');S.cur=1;S.bosses[1].done=false;beat()}"); W(900); ok("balk bij verslagen boss",w.locator(".ban.ds.zege").count()==1); W(4600); g.evaluate("speel('vuur')"); W(700); ok("balk bij bonfire",w.locator(".ban.ds.vuur").count()==1)
    # Engels
    g.evaluate("()=>{$('taal').value='en';$('taal').onchange({target:$('taal')})}"); W(500); r=set(g.evaluate(OOGST,NL)); g.evaluate("SC.menu(S.scn)"); W(200); r|=set(g.evaluate(OOGST,NL)); g.keyboard.press("Escape")
    g.evaluate("naar('Koppelingen')"); W(900); r|=set(g.evaluate(OOGST,NL)); [(g.evaluate("k=>{SC.gr=k;SC.teken(true)}",k),W(120),r.update(g.evaluate(OOGST,NL))) for k in ("intro","main","cam","break","end")]; g.evaluate("BIN.zet(true)")
    g.evaluate("()=>{HIS.open=S.his.at(-1)?.id;naar('Historie')}"); W(1300); r|=set(g.evaluate(OOGST,NL)); g.evaluate("menuDicht()")
    for n in ("Overgang","Bingo"): g.evaluate("n=>popSec(n)",n); W(400); r|=set(g.evaluate(OOGST,NL))
    g.evaluate("()=>{popDicht();BIN.zet(false)}"); g.evaluate("SC.wijzig('break')"); W(500); r|=set(g.evaluate(OOGST,NL)); g.evaluate("ED.annuleer()"); W(500)
    for i in range(6): g.evaluate("i=>scene(S.scs[i].id)",i); W(700); r|=set(g.evaluate(OOGST,NL))
    g.click("#t-bew"); W(500); r|=set(g.evaluate(OOGST,NL))
    for i in (0,1,2): g.locator(".etabs button").nth(i).click(); W(300); r|=set(g.evaluate(OOGST,NL))
    g.click("#ebalk .klaar"); r=[x for x in r if "{" not in x]; ok("alles vertaald",not r,r)
    g.reload(); W(2000); ok("paneel ververst, geen startscherm",g.evaluate("regie&&!$('start')")); ok("scherm moet opnieuw gekozen",g.evaluate("SC.mist(S.scs[5])"))
    w.close(); W(4500); ok("venster dicht: regiepaneel blijft",g.evaluate("!regie&&!$('start')")); g.evaluate("()=>{sessionStorage.clear();SC.start()}"); W(300); ok("startscherm vertaald",not g.evaluate(OOGST,NL),g.evaluate(OOGST,NL))
