import re,sys
from playwright.sync_api import sync_playwright
W=sys.argv[1:] or ["politie","schot","dreun","boem","vuurwerk","vuurbom","taart","ufo","spook","winst","eend"]
T=dict(politie=[1100,2300,4000],schot=[90,500],dreun=[130,420],boem=[180,900],vuurwerk=[1500,2600],vuurbom=[900,2300],taart=[300,900],ufo=[900,1700],spook=[2600],winst=[700],eend=[1700])
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required","--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]); c=b.new_context(viewport={"width":1280,"height":720}); c.route_web_socket(re.compile("wss://"),lambda w:None)
    g=c.new_page(); g.on("pageerror",lambda e:print("ERR",e.stack[:400])); g.goto("http://localhost:8123/"); g.wait_for_timeout(1200); g.evaluate("()=>{live();S.x.pt='';fit();clearInterval(hT);window.stapNu=ms=>{let n=0;const p=performance.now;let t=p.call(performance);performance.now=()=>t;hLast=t;const q=[...Array(Math.round(ms/16))];for(const _ of q){t+=16;if(Z.length)stap();clearInterval(hT)}performance.now=p}}")
    for k in W:
        g.evaluate("()=>{ruimOp()}"); g.evaluate("k=>{for(let i=0;i<(k==='eend'?7:k==='ufo'||k==='politie'?3:1);i++)if(k==='eend'||k==='ufo'||k==='politie')SHOW.eend();if(k==='ufo')stapNu(2500);if(k!=='eend')SHOW[k]();clearInterval(hT)}",k); v=0
        for i,t in enumerate(T[k]): g.evaluate("ms=>stapNu(ms)",t-v); v=t; g.screenshot(path=f"/tmp/fx-{k}{i}.png")
        print(k,"onderdelen",g.evaluate("Z.length"),"ms per beeld",g.evaluate("()=>{const a=performance.now();for(let i=0;i<8;i++){stap();hc.getImageData(0,0,1,1)};clearInterval(hT);return Math.round((performance.now()-a)/.8)/10}"))
