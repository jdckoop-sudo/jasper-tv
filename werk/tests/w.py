from playwright.sync_api import sync_playwright
APP="const mm=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('standalone')?{matches:true,addEventListener(){}}:mm(q);window.R=[];window.moveTo=(...a)=>R.push(['m',...a]);window.resizeTo=(...a)=>R.push(['r',...a]);"
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream"]); c=b.new_context(viewport={"width":1500,"height":800}); c.grant_permissions(["camera","microphone"],origin="http://localhost:8123")
    c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",e)),q.on("console",lambda m:print("CON",m.text) if m.type=="error" else None))); g=c.new_page(); g.goto("http://localhost:8123/"); g.click("#perm"); g.wait_for_timeout(600); g.select_option("#s-game",index=2); g.wait_for_timeout(500); g.locator("#s-game").blur()
    with c.expect_page() as z: g.keyboard.press("f")
    z=z.value; z.wait_for_timeout(2000); print("los venster:",z.title(),z.evaluate("[isPop,isApp,document.body.className]"),"beeld",z.locator(".game.on").count(),"tab slaapt",g.evaluate("regie")); z.keyboard.press("ArrowUp"); z.wait_for_timeout(300); z.close(); g.wait_for_timeout(5500); print("dicht:",not g.evaluate("regie")); g.click("#inst"); print(g.inner_text("#instn")[:50])
    w=c.new_page(); w.add_init_script(APP); w.goto("http://localhost:8123/"); w.wait_for_timeout(1500); D=lambda q:q.inner_text(".dc").replace("\n"," ")
    print("app:",D(w),"beeld",w.locator(".game.on").count(),"knop weg",not w.is_visible("#inst"),"| tab slaapt",g.evaluate("regie")); w.keyboard.press("f"); print(w.evaluate("R"),w.evaluate("document.body.className")); w.keyboard.press("ArrowUp"); w.wait_for_timeout(300)
    w.reload(); w.wait_for_timeout(5000); print("app ververst, tab slaapt nog:",g.evaluate("regie"),D(w)); w.close(); g.wait_for_timeout(5500); print("app dicht, tab wakker:",not g.evaluate("regie"),D(g))
