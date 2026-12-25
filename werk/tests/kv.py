import re,shutil,glob
from playwright.sync_api import sync_playwright
shutil.rmtree("/tmp/pkv",True)
def op(p):
    c=p.chromium.launch_persistent_context("/tmp/pkv",channel="chrome",viewport={"width":1600,"height":900},args=["--autoplay-policy=no-user-gesture-required"]); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:400])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); return c,g,w
def start(g,w,n):
    g.locator(".cskaart",has=g.locator("b",has_text=re.compile("^"+n+"$"))).locator("button.go").click()
    for _ in range(60):
        if w.evaluate("!!CS.g"): break
        w.wait_for_timeout(400)
    w.wait_for_timeout(2000)
PX="()=>{const c=document.createElement('canvas');c.width=256;c.height=384;const x=c.getContext('2d');x.drawImage(CS.g.m.beeld(),0,0,256,384);const d=x.getImageData(0,0,256,192).data;for(let y=0;y<192;y++)for(let q=0;q<256;q++){const i=(y*256+q)*4;if(d[i]>200&&d[i+1]>200&&d[i+2]<90)return[q,y]}}"
with sync_playwright() as p:
    c,g,w=op(p); g.set_input_files("#cs-f","/tmp/roms/test.nds"); g.wait_for_timeout(600); g.set_input_files("#cs-f",glob.glob("/mnt/user-data/uploads/*Yellow*")[0]); g.wait_for_timeout(800); print(g.inner_text("#cs-st"),"kaarten:",g.locator(".cskaart>b").all_inner_texts())
    start(g,w,"test"); print("begin",w.evaluate(PX)); g.keyboard.down("d"); g.wait_for_timeout(3500); g.keyboard.up("d"); g.keyboard.down("s"); g.wait_for_timeout(800); g.keyboard.up("s"); w.wait_for_timeout(500); a=w.evaluate(PX); print("Jasper liep naar",a); g.locator(".csslot button.go").first.click(); w.wait_for_timeout(700)
    print("wacht op automatisch bewaren"); w.wait_for_timeout(16500); g.keyboard.down("a"); g.wait_for_timeout(3000); g.keyboard.up("a"); w.wait_for_timeout(1500); b=w.evaluate(PX); g.locator(".csslot button",has_text="Laden").click(); w.wait_for_timeout(1200); print("weg:",b,"plek 1 geladen:",w.evaluate(PX))
    w.wait_for_timeout(16000); c.close(); print("browser hard gesloten"); c,g,w=op(p); start(g,w,"test"); print("na heropenen:",w.evaluate(PX)); g.locator("button",has_text="Spel stoppen").click(); w.wait_for_timeout(2500)
    c.close()
