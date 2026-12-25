import re,shutil,json,sys
from playwright.sync_api import sync_playwright
shutil.rmtree("/tmp/pks",True); R="/tmp/roms/"
with sync_playwright() as p:
    c=p.chromium.launch_persistent_context("/tmp/pks",channel="chrome",viewport={"width":1600,"height":900},args=["--autoplay-policy=no-user-gesture-required","--use-fake-device-for-media-stream"]); c.route_web_socket(re.compile("wss://"),lambda w:None); P=[]
    c.route("**/api/v10/interactions/**",lambda r:(P.append(json.loads(re.search(r'\{.*\}',r.request.post_data,re.S).group())),r.fulfill(status=204)))
    c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",q.url[-20:],e.stack[:500])),q.on("console",lambda m:print("CON",m.text[:300]) if m.type=="error" and "ERR_" not in m.text and "404" not in m.text else None)))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); w.evaluate("CB.zetAan(false)"); 
    def voeg(f,n):
        g.set_input_files("#cs-f",f); g.wait_for_timeout(700); print("+",g.inner_text("#cs-st"))
    import zipfile; zipfile.ZipFile("/tmp/ucity-spel.zip","w",zipfile.ZIP_DEFLATED).write("/home/claude/tts/gb/ucity.gbc","map/uCity (World).gbc")
    voeg("/tmp/ucity-spel.zip",0)
    for f in ("d.gba","test.nds","n2.nes","s2.sfc"): voeg(R+f,0)
    g.set_input_files("#cs-f",dict(name="raar.bin",mimeType="a/b",buffer=b"\0"*70000)); g.wait_for_timeout(500); print("raar:",g.inner_text("#cs-st"))
    g.evaluate("window.scrollTo(0,0)"); g.screenshot(path="/tmp/ks-bieb.png")
    M=lambda t,n:w.evaluate("([t,n])=>{const d={id:String(Date.now()),author:{id:String(n.charCodeAt(0)*7777),username:n},content:t};if(!vote(d)&&!CS.chat(d)){CB.binnen(d);return false}return true}",[t,n])
    def wacht():
        for _ in range(60):
            if w.evaluate("!!CS.g"): break
            w.wait_for_timeout(500)
        w.wait_for_timeout(2500)
    klik=lambda t,n:(w.evaluate("([t,n])=>CS.Dc.in({id:'1',token:'t',type:3,member:{user:{id:String(n.charCodeAt(0)*7777),username:n}},data:{custom_id:t}})",[t,n]),w.wait_for_timeout(200),P[-1] if P else None)[2]
    for naam,soort in (("uCity","gbc"),("d","gba"),("test","nds"),("n2","nes"),("s2","snes")):
        g.locator(".cskaart",has=g.locator("b",has_text=re.compile("^"+naam+"$"))).locator("button.go").click(); wacht()
        print("==",soort,g.evaluate("CS.v&&[CS.v.n,CS.v.sys]"),g.inner_text("#cs-st"))
        for t,n in (("r","Dirk"),("e","Pim"),("d","Lisa"),("hallo daar","Bas"),("w","Bas")): M(t,n); w.wait_for_timeout(450)
        [w.evaluate("([t,u])=>CS.zet(t,u,String.fromCharCode(66))",[t,"9"]) for t in "rd"];
        if soort=="nds": print("tik chat:",M("c4","Bas")); w.wait_for_timeout(900)
        w.wait_for_timeout(300); w.screenshot(path=f"/tmp/ks-{soort}.png"); print("log:",w.evaluate("CS.log.map(q=>q.t).join(' ')"),"| beeld gevuld:",w.evaluate("()=>{const c=document.createElement('canvas');c.width=32;c.height=32;const x=c.getContext('2d');x.drawImage(CS.g.m.beeld(),0,0,32,32);return new Set(new Uint32Array(x.getImageData(0,0,32,32).data.buffer)).size}"))
        if soort=="nds":
            g.locator(".cstik").scroll_into_view_if_needed(); b=g.locator(".cstik").bounding_box(); g.mouse.move(b['x']+b['width']*.25,b['y']+b['height']*.25); g.mouse.down(); g.wait_for_timeout(500); w.screenshot(path="/tmp/ks-nds2.png"); g.mouse.up(); g.screenshot(path="/tmp/ks-ndspaneel.png")
        if soort=="gba":
            print("Discord:",json.dumps(klik("jc|gba|d","Bas"))); w.evaluate("CS.Dc.in({id:'1',token:'t',type:2,member:{user:{id:'9',username:'x'}},data:{name:'spel'}})"); w.wait_for_timeout(200); q=P[-1]; print("  /spel:",q["type"],q["data"]["content"],[[b["label"] for b in r["components"]] for r in q["data"]["components"]]); ids=[b["custom_id"] for r in q["data"]["components"] for b in r["components"]]; print("  unieke ids:",len(ids)==len(set(ids)),"max per rij",max(len(r["components"]) for r in q["data"]["components"])); print("  oud bericht:",klik("jc|zee|lA","Bas")["type"])
            g.locator(".cspers",has_text="Bas").locator("select").select_option("5"); w.wait_for_timeout(400); a=w.evaluate("CS.log.length"); M("d","Bas"); w.wait_for_timeout(500); print("  Bas time-out, telt niet:",w.evaluate("CS.log.length")==a,klik("jc|gba|d","Bas"),"rij:",g.locator(".cspers.uit").inner_text().split("\n")[0]); g.locator(".cspers",has_text="Bas").locator("select").select_option("aan"); w.wait_for_timeout(300); print("  weer mee:",w.evaluate("CS.mag(String('B'.charCodeAt(0)*7777))"))
        w.wait_for_timeout(500); tik=w.evaluate("CS.g.m.G?CS.g.m.G.getFrameNum():CS.g.m.M._emulator_get_ticks_f64(CS.g.m.e)/70224"); g.locator("button",has_text="Spel stoppen").click(); [w.wait_for_timeout(400) for _ in range(20) if w.evaluate('!!S.cs.on')]; w.wait_for_timeout(600)
        g.locator(".cskaart",has=g.locator("b",has_text=re.compile("^"+naam+"$"))).locator("button.go").click(); wacht(); print("verder waar je was:",w.evaluate("!!CS.g.verder"),round(tik),round(w.evaluate("CS.g.m.G?CS.g.m.G.getFrameNum():CS.g.m.M._emulator_get_ticks_f64(CS.g.m.e)/70224"))); g.locator("button",has_text="Spel stoppen").click(); [w.wait_for_timeout(400) for _ in range(20) if w.evaluate('!!S.cs.on')]; w.wait_for_timeout(600)
    print("iframes over:",w.evaluate("document.querySelectorAll('#konsole').length"),w.evaluate("[S.cs.on,DEEL.length]"))
