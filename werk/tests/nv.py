import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]); c=b.new_context(viewport={"width":1440,"height":860}); c.grant_permissions(["camera","microphone"],origin="http://localhost:8123"); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",e.stack[:400])),q.on("console",lambda m:print("CON",m.text[:200]) if m.type=="error" and "ERR_" not in m.text else None)))
    c.add_init_script("try{if((localStorage.getItem('jaspertv.menu')||'').includes('alles'))localStorage.setItem('jaspertv.menu','{\"tab\":\"home\"}')}catch{}")
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(700); g.screenshot(path="/tmp/nv0.png"); B=lambda:[round(v) for v in g.locator("#main").bounding_box().values()]
    print("eerste scherm:",g.evaluate("[regie,pan()]"),B(),"menu:",g.locator("#tabs button").all_inner_texts())
    def zelfde(naam):
        C=lambda s:(lambda q:(q["x"]+q["width"]/2,q["y"]+q["height"]/2))(g.locator(s).bounding_box())
        k=B(); g.mouse.click(*C("#main .cam")); g.wait_for_timeout(300); print(naam,"klein",k,"groot",B(),g.evaluate("[edit,sel]"))
        # vastklikken: webcam naar hoogte van de teller slepen, 6 px ernaast
        sc=g.evaluate("scale"); x,y=C("#main .cam"); dy=(g.evaluate("item('deaths').y-item('cam').y")+60)*sc
        g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x-200,y+60*sc,steps=5); g.mouse.move(x-200,y+dy-54*sc+2,steps=5) if False else g.mouse.move(x-200,y+4,steps=5); g.wait_for_timeout(100); print("  lijnen:",g.locator(".gids").count(),"y:",g.evaluate("[item('cam').y,item('deaths').y]")); g.screenshot(path="/tmp/nv1.png"); g.mouse.up(); print("  lijnen weg:",g.locator(".gids").count()==0)
        g.keyboard.down("Alt"); x,y=C("#main .cam"); g.mouse.move(x,y); g.mouse.down(); g.mouse.move(x,y+4,steps=3); g.mouse.up(); g.keyboard.up("Alt"); print("  vrij met Alt:",g.evaluate("item('cam').y"))
        # volgorde
        R=lambda:g.locator("#elijst .elr button:first-child").all_inner_texts(); print("  lagen:",R()); g.locator("#elijst .elr",has_text="Teller").drag_to(g.locator("#elijst .elr").first); g.wait_for_timeout(200); print("  versleept:",R()[:3],g.evaluate("lagen().at(-1).id")); g.locator("#elijst .elr button",has_text="Webcam").first.click(); g.click("#l-vv"); print("  vooraan:",R()[0]); g.click("#l-a"); print("  een terug:",R()[:2]); g.click("#l-aa"); print("  achteraan:",R()[-2:])
        g.locator(".enieuw button",has_text="Poll").click(); g.wait_for_timeout(200); print("  poll:",g.is_visible("#esel #p-q"),g.is_visible("#main .poll")); g.screenshot(path="/tmp/nv2.png"); g.locator(".enieuw button",has_text="Timer").click(); g.wait_for_timeout(200); print("  timer:",g.is_visible("#esel #af-go"),g.is_visible("#main .aftel"),g.evaluate("secs.get('Poll').parentNode.id"))
        g.mouse.click(B()[0]+300,20); g.wait_for_timeout(300); print("  ernaast geklikt:",B()==k,g.evaluate("[edit,sel,secs.get('Timer').parentNode.id]"))
    zelfde("los tabblad")
    def zoek(t): g.keyboard.press("/"); g.fill("#zq",t); g.wait_for_timeout(100); return g.locator("#zl button").evaluate_all("L=>L.slice(0,3).map(b=>b.children[1].textContent+' ['+b.children[2].textContent+']')")
    for t in ("volume","kleur","microfoon","dood","opnemen","kijk","letter","lichtkrant","xqz"): print("zoek",t,zoek(t)); g.keyboard.press("Escape")
    zoek("lettergrootte"); g.screenshot(path="/tmp/nv3.png"); g.keyboard.press("Enter"); g.wait_for_timeout(300); print("sprong:",g.evaluate("[menu.tab,menu.sub[menu.tab],document.activeElement.id]"))
    g.evaluate("document.activeElement.blur()")
    with c.expect_page() as z: g.click("#big")
    w=z.value; w.wait_for_timeout(2500); print("regie:",g.evaluate("regie"),B(),"groot venster:",w.evaluate("[isBig,document.body.className]"),[round(v) for v in w.locator("#main").bounding_box().values()]); zelfde("regie"); print("z in groot venster:",w.evaluate("lagen().map(i=>i.id).join()")==g.evaluate("lagen().map(i=>i.id).join()"))
    for k in ("home","spel","kijk","bron","stijl"): g.click(f'#tabs [data-t="{k}"]'); g.wait_for_timeout(200); g.screenshot(path=f"/tmp/nv-{k}.png")
    print("hoogtes:",g.evaluate("Object.entries(TAB).flatMap(([k,v])=>v.slice(1).map(n=>{naar(n);const i=$('inh');return i.scrollHeight>i.clientHeight+4?n+' '+i.scrollHeight+'/'+i.clientHeight:null})).filter(Boolean)"))
