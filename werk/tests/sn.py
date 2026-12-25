# hoe snel worden kliks uit Discord uitgevoerd, en wordt elke druk echt gemaakt
import re,json,runpy
from playwright.sync_api import sync_playwright
runpy.run_path("pkrom.py")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); Q=[]
    c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:500])))
    nee=[False]
    def ant(r): Q.append((r.request.method,r.request.headers.get("content-type","")[:30],r.request.post_data[:400] if r.request.post_data else "")); r.fulfill(status=400 if nee[0] and "multipart" in Q[-1][1] else 204,headers={"access-control-allow-origin":"*","access-control-allow-headers":"content-type"})
    c.route("https://discord.com/**",ant)
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')"); g.wait_for_timeout(400)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300); g.set_input_files("input[type=file][accept*='.gba']","/tmp/w/test.gba"); g.wait_for_timeout(2500); g.evaluate("h=>CS.start('kast',h)",g.evaluate("CS.Bieb.lijst()[0].h"))
    for i in range(40):
        w.wait_for_timeout(500)
        if w.evaluate("!!CS.g"): break
    w.wait_for_timeout(1000)
    w.evaluate("()=>{const m=CS.g.m,k=m.knop.bind(m);window.R=[];m.knop=(b,v)=>{R.push([b,v,performance.now()]);k(b,v)};window.kl=(t,u)=>CS.Dc.in({id:Math.random().toString().slice(2),token:'t',application_id:'1',type:3,data:{custom_id:'jc|gba|'+t},member:{user:{id:u,username:u}}})}")
    def reeks(naam,L,wacht=6000):
        w.evaluate("L=>{R.length=0;window.t0=performance.now();for(const[t,u]of L)kl(t,u)}",L); w.wait_for_timeout(wacht); r=w.evaluate("R.map(([b,v,t])=>[b,v,Math.round(t-t0)])"); neer=[x for x in r if x[1]]; print(naam,"| drukken:",len(neer),"| klaar na",r[-1][2] if r else None,"ms | kortste druk",min([next(y[2] for y in r[i:] if y[0]==x[0] and not y[1])-x[2] for i,x in enumerate(r) if x[1]] or [0]))
    reeks("5x rechts",[["d","1"]]*5); reeks("mix",[["d","1"],["e","2"],["w","3"],["q","1"],["a","2"],["e","3"]]); reeks("ren, dan A",[["dd","1"],["e","1"]]); reeks("3x A",[["e","1"]]*3); reeks("20 stappen, 4 mensen",[["wasd"[i%4],str(i%4)] for i in range(20)],8000)
    w.evaluate("()=>{R.length=0;Z.length=0;CS.log=[];const q=speel;window.G=[];speel=(...x)=>{G.push(x[0]);return q(...x)};kl('eend','7');kl('eend','8')}"); w.wait_for_timeout(900); w.evaluate("kl('eend','8')"); w.wait_for_timeout(500)
    print("eend:",w.evaluate("[Z.filter(e=>e.eend).length,G,R.length,CS.log.map(q=>q.n+' '+q.t)]"),"rij 4:",w.evaluate("CS.Dc.pad().components[3].components.map(k=>k.label)"),"engels:",w.evaluate("TL('Eend')")); w.screenshot(path="/tmp/eend.png")
    w.evaluate("()=>{S.x.cmd=false;kl('eend','8')}"); w.wait_for_timeout(800); print("uitgezet:",w.evaluate("[G.length,CS.Dc.pad().components[3].components.length]")); w.evaluate("S.x.cmd=true")
    print("antwoorden:",len(Q),set((q[0],q[1]) for q in Q),Q[0][2].replace("\r\n"," ")[:260]); nee[0]=True; Q.clear(); w.evaluate("CS.Dc.json=0;kl('e','1')"); w.wait_for_timeout(500); w.evaluate("kl('e','1')"); w.wait_for_timeout(500); print("als Discord het niet wil:",[(q[0],q[1]) for q in Q]); b.close()
