import re,collections
from playwright.sync_api import sync_playwright
V=[("voor",8148),("na",8133),("voor",8148),("na",8133)]
def meet(b,naam,port,smal=False,prof=False):
    c=b.new_context(viewport={"width":1920,"height":1080},permissions=["camera","microphone"]); c.route_web_socket(re.compile("wss://"),lambda w:None); g=c.new_page(); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",str(e)[:120])))
    g.goto(f"http://localhost:{port}/"); g.wait_for_timeout(1500)
    g.evaluate("""async x=>{const d=(await navigator.mediaDevices.enumerateDevices()).filter(q=>q.kind==='videoinput');S.dev.game=d[0].deviceId;S.dev.cam=(d[1]||d[0]).deviceId;setTheme('as');S.style.w=true;W(item('ticker')).off=false;item('deaths').off=false;item('chat').off=true;if(x){const i=item('game');i.x=20;i.w=1900;i.h=1069}S.items.forEach(place);save()}""",smal); g.wait_for_timeout(600)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(5000); s=c.new_cdp_session(w); s.send("Performance.enable"); M=lambda:{m["name"]:m["value"] for m in s.send("Performance.getMetrics")["metrics"]}
    if prof: s.send("Profiler.enable"); s.send("Profiler.start")
    a=M(); w.wait_for_timeout(10000); q=M()
    if prof:
        PR=s.send("Profiler.stop")["profile"]; N={n["id"]:n for n in PR["nodes"]}; C=collections.Counter()
        for i,d in zip(PR["samples"],PR["timeDeltas"]): f=N[i]["callFrame"]; C[(f["functionName"] or "anon")+" "+f["url"].split("/")[-1].split("?")[0]+":"+str(f["lineNumber"]+1)]+=d
        for k,v in C.most_common(8): print("   ",round(v/1e5,2),"%",k)
    r=w.evaluate("(()=>{const v=nodes.game.querySelector('video'),k=v.getVideoPlaybackQuality();return [isBig,document.body.classList.contains('live'),k.droppedVideoFrames,k.totalVideoFrames,covered(),S.style.w]})()"); D=lambda n:100*(q[n]-a[n])/10
    print(f"{naam:12} smal={smal!s:5} werk {D('TaskDuration'):5.1f}% script {D('ScriptDuration'):5.1f}% layout {D('LayoutDuration')+D('RecalcStyleDuration'):4.1f}%",r); w.screenshot(path=f"/tmp/perf-{port}{'s' if smal else ''}.png"); c.close()
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required","--use-fake-ui-for-media-stream","--use-fake-device-for-media-stream=device-count=2,fps=30"])
    for x in(True,):
        for n,q in V: meet(b,n,q,x,False)
    b.close()
