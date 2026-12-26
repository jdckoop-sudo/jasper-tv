import re,base64
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome"); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); g=c.new_page(); g.on("pageerror",lambda e:print("ERR",e.stack[:400])); g.goto("http://localhost:8123/"); g.wait_for_timeout(500)
    for k,t in(("knoflookkeuken",5),("knoflookveld",9.5),("knoflookveld",11.8),("teentjesregen",20)):
        u=g.evaluate("""([k,t])=>{const c=document.createElement('canvas');c.width=1280;c.height=720;const x=c.getContext('2d'),q={...presetTh('knoflook'),ach:k};achTeken(x,t,q);const a=performance.now();for(let i=0;i<20;i++)achTeken(x,t,q);x.getImageData(0,0,1,1);window.ms=(performance.now()-a)/20;return c.toDataURL('image/jpeg',.9)}""",[k,t]); open(f"/tmp/knf-{k}-{t}.jpg","wb").write(base64.b64decode(u.split(",")[1])); print(k,"ms",round(g.evaluate("ms"),1))
    b.close()
