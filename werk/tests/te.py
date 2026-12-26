# meespelen op een telefoon: QR in Discord, knoppen, speelscherm, blokkeren, en verversen midden in een spel
import re,json,runpy,sys
from playwright.sync_api import sync_playwright
runpy.run_path("pkrom.py")
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required","--disable-features=WebRtcHideLocalIpsWithMdns"]); c=b.new_context(viewport={"width":1600,"height":900})
    # nagemaakte doorgeefdienst: MQTT-pakketten gaan naar iedereen die op het onderwerp staat
    SUB=[]
    def mq(w):
        def on(m):
            if not isinstance(m,bytes): return
            t=m[0]>>4
            if t==1: w.send(bytes([32,2,0,0]))
            elif t==8:
                i=1
                while m[i]&128:i+=1
                i+=3; n=m[i]<<8|m[i+1]; SUB.append((w,m[i+2:i+2+n])); w.send(bytes([144,3,0,1,0]))
            elif t==3:
                i=1
                while m[i]&128:i+=1
                i+=1; n=m[i]<<8|m[i+1]; tp=m[i+2:i+2+n]
                for q,s in list(SUB):
                    if s==tp:
                        try:q.send(m)
                        except Exception:pass
        w.on_message(on)
    MS={};N=[100000];POST=[]
    def dc(r):
        q=r.request;H={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*","content-type":"application/json"}
        if q.method=="OPTIONS": return r.fulfill(status=204,headers=H)
        m=re.search(r"/messages/(\d+)",q.url)
        if q.method=="POST": N[0]+=1; MS[str(N[0])]=1; POST.append((q.headers.get("content-type","")[:19],(q.post_data_buffer or b"").decode("latin1"))); return r.fulfill(status=200,headers=H,body=json.dumps({"id":str(N[0])}))
        if q.method=="DELETE": MS.pop(m[1],None); return r.fulfill(status=204,headers=H)
        r.fulfill(status=200,headers=H,body='{"id":"1"}')
    for x in (c,):
        x.route_web_socket(re.compile("wss://.*mqtt"),mq); x.route_web_socket(re.compile("wss://gateway"),lambda w:None); x.route("https://discord.com/**",dc)
    c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:500])))
    c.add_init_script("if(location.protocol==='http:'&&!localStorage.getItem('jaspertv.padhook')&&location.pathname==='/')localStorage.setItem('jaspertv.padhook','123456789012345678/'+'a'.repeat(68))")
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("naar('Chatspellen')"); g.wait_for_timeout(400)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300); g.set_input_files("input[type=file][accept*='.gba']","/tmp/w/test.gba"); g.wait_for_timeout(2500); h=g.evaluate("CS.Bieb.lijst()[0].h"); g.evaluate("h=>CS.start('kast',h)",h)
    import time; T=time.time()
    for i in range(40):
        w.wait_for_timeout(500)
        if w.evaluate("!!CS.g"): break
    print("eerste start duurt",round(time.time()-T,1)); w.wait_for_timeout(2500); print("bericht:",POST[-1][0],"plaatje:","PNG" in POST[-1][1],"aantal:",len(MS)); print(re.search(r'"content":"(.*?)","comp',POST[-1][1])[1][:260].replace(w.evaluate("CS.Gast.sleutel()"),"<sleutel>"))
    w.evaluate("()=>{CS.Gast.A0=CS.Gast.adres;CS.Gast.adres=()=>'https://jdckoop-sudo.github.io/jasper-tv/speel';CS.qrK=''}"); w.wait_for_timeout(500); w.screenshot(path="/tmp/te-stream.png"); print("qr-adres:",w.evaluate("CS.Gast.url()")); w.evaluate("()=>{CS.Gast.adres=CS.Gast.A0;CS.qrK=''}"); g.wait_for_timeout(400); g.evaluate("document.querySelector('.csqr')?.scrollIntoView({block:'center'})"); g.wait_for_timeout(300); g.screenshot(path="/tmp/te-paneel.png")
    w.evaluate("()=>{S.sp={...S.sp,mee:{x:1464,y:52},zet:{x:1466,y:376,w:408,h:361},pteam:{x:78,y:390,w:420,h:226},pkaart:{x:40,y:200,w:250,h:176},ptel:{x:300,y:200,w:260,h:176}};S.radio.toon=true;save();CS.klas()}"); w.wait_for_timeout(700); w.screenshot(path="/tmp/te-jouw.png")
    U=w.evaluate("CS.Gast.url()").strip(); tc=b.new_context(viewport={"width":390,"height":780},has_touch=True,is_mobile=True,device_scale_factor=2,locale="nl-NL"); tc.route_web_socket(re.compile("wss://"),mq); tc.on("page",lambda q:q.on("pageerror",lambda e:print("TEL ERR",e.stack[:500])))
    t=tc.new_page(); t.goto(U); t.wait_for_timeout(1500); t.screenshot(path="/tmp/te-t0.png"); print("speelscherm mag:",not t.locator("#g1").is_disabled()); t2=tc.new_page(); t2.goto("http://localhost:8123/speel.html"); t2.wait_for_timeout(500); t2.screenshot(path="/tmp/te-code.png"); t2.locator("#code").press_sequentially("111111"); print("foute code:",t2.inner_text("#cf")); t2.fill("#code",""); t2.locator("#code").press_sequentially(U[-6:].lower()); t2.wait_for_timeout(2500); print("code getypt:",t2.inner_text("#uit")[:60],t2.locator("#keus").is_visible()); t2.close(); t.bring_to_front(); t.fill("#naam",""); t.click("#g0"); print("zonder naam:",t.inner_text("#nf"),t.locator("#spel").is_visible()); t.fill("#naam","Bas*<b>"); t.click("#g0"); t.wait_for_timeout(900); t.screenshot(path="/tmp/te-t1.png")
    w.evaluate("()=>{const m=CS.g.m,k=m.knop.bind(m);window.R=[];m.knop=(b,v)=>{R.push([b,v,Math.round(performance.now())]);k(b,v)}}")
    def druk(sel,ms,pos=None):
        bb=t.locator(sel).bounding_box(); x=bb['x']+bb['width']*(pos[0] if pos else .5); y=bb['y']+bb['height']*(pos[1] if pos else .5); t.mouse.move(x,y); t.mouse.down(); t.wait_for_timeout(ms); t.mouse.up(); t.wait_for_timeout(350); r=w.evaluate("R.splice(0)"); return [(x[0],x[1]) for x in r],(r[-1][2]-r[0][2] if len(r)>1 else None)
    print("tik A:",druk("[data-b=A]",20)); print("lang rechts:",druk("#kr",2200,(.9,.5))); print("start:",druk("[data-b=start]",60)); print("log:",w.evaluate("CS.log.map(q=>q.n+' '+q.t)"),"spelers",g.evaluate("CS.sp.map(q=>q.n)"),"tel",g.evaluate("CS.v.tel"))
    bb=t.locator("#kr").bounding_box(); t.mouse.move(bb['x']+bb['width']*.1,bb['y']+bb['height']*.5); t.mouse.down(); t.wait_for_timeout(300); t.mouse.move(bb['x']+bb['width']*.5,bb['y']+bb['height']*.1,steps=6); t.wait_for_timeout(300); t.mouse.up(); t.wait_for_timeout(300); print("schuiven:",[(x[0],x[1]) for x in w.evaluate("R.splice(0)")])
    print("reset-greep:",w.evaluate("()=>{const A={},x={v:new Map(['A','B','start','select'].map(b=>[b,{at:1}]))};CS.Gast.M.set('q',x);CS.Gast.mee(A,CS.g);CS.Gast.M.delete('q');return Object.keys(A)}"),"tegengesteld:",w.evaluate("()=>{const A={},x={v:new Map([['links',{at:1}],['rechts',{at:2}]])};CS.Gast.M.set('q',x);CS.Gast.mee(A,CS.g);CS.Gast.M.delete('q');return Object.keys(A)}"))
    # speelscherm
    g.evaluate("CS.doe(['inst','qrb',true])"); t.wait_for_timeout(1500); print("knop met scherm zichtbaar:",t.locator("#wis").is_visible()); t.click("#wis"); t.wait_for_timeout(6000); print("beeld:",t.evaluate("[pc?.connectionState,dc?.readyState,$('v').videoWidth,$('v').videoHeight,$('wacht').hidden]")); t.screenshot(path="/tmp/te-t2.png"); print("via direct:",druk("[data-b=B]",40))
    t.set_viewport_size({"width":780,"height":360}); t.wait_for_timeout(500); t.screenshot(path="/tmp/te-t3.png"); t.set_viewport_size({"width":390,"height":780})
    # blokkeren
    g.evaluate("CS.doe(['mag',CS.sp[0].u,CS.sp[0].n,0])"); t.wait_for_timeout(400); print("geblokkeerd:",druk("[data-b=A]",60)); t.wait_for_timeout(300); print(t.inner_text("#ss")); g.evaluate("CS.doe(['mag',CS.sp[0].u,CS.sp[0].n,null])"); t.wait_for_timeout(300)
    # verversen
    w.evaluate("scene('break')"); w.wait_for_timeout(1500); a=w.evaluate("CS.Gast.sleutel()"); print("oud:",w.evaluate("localStorage.getItem('jaspertv.spelnu')")); T=time.time(); w.reload(); print("herladen",round(time.time()-T,1),w.evaluate("localStorage.getItem('jaspertv.spelnu')"))
    for i in range(30):
        w.wait_for_timeout(500)
        if w.evaluate("typeof CS!=='undefined'&&!!CS.g") : break
    print("na verversen: spel terug na ~",1.5+i*.5,"s, scherm",w.evaluate("[S.scene,CS.g.verder?Math.round((Date.now()-CS.g.verder)/1000)+' s oud':'geen moment',CS.Gast.sleutel()]")[0:2],"zelfde code",a==w.evaluate("CS.Gast.sleutel()")); w.wait_for_timeout(9000); print("telefoon weer mee:",t.evaluate("[!!st,pc?.connectionState]"),"controllers:",len(MS)); w.evaluate("()=>{const m=CS.g.m,k=m.knop.bind(m);window.R=[];m.knop=(b,v)=>{R.push([b,v,Math.round(performance.now())]);k(b,v)}}"); print("knop na verversen:",druk("[data-b=A]",60)[0])
    # op de computer: toetsen en zelf kiezen
    pc=b.new_context(viewport={"width":1280,"height":800},locale="nl-NL"); pc.route_web_socket(re.compile("wss://"),mq); pc.on("page",lambda q:q.on("pageerror",lambda e:print("PC ERR",e.stack[:500])))
    k=pc.new_page(); k.goto(U); k.wait_for_timeout(2500); k.fill("#naam","Laptop"); k.click("#g1"); k.wait_for_timeout(5000); k.screenshot(path="/tmp/te-pc.png"); w.evaluate("R.splice(0)"); k.keyboard.down("ArrowRight"); k.wait_for_timeout(1900); k.keyboard.up("ArrowRight"); k.keyboard.press("x",delay=60); k.wait_for_timeout(400); r=w.evaluate("R.splice(0)"); print("toetsen:",[(x[0],x[1]) for x in r],"vast",r[1][2]-r[0][2])
    k.click("#tk"); k.locator("#tl button").first.click(); k.keyboard.press("w"); k.screenshot(path="/tmp/te-toets.png"); print("gekozen:",k.evaluate("[TB.op,TB.R]")); k.click("#tko"); k.keyboard.press("w",delay=60); k.wait_for_timeout(400); print("w is omhoog:",[(x[0],x[1]) for x in w.evaluate("R.splice(0)")]); k.reload(); k.wait_for_timeout(500); print("onthouden:",k.evaluate("TB.op"),k.input_value("#naam")); k.close()
    # stream afsluiten
    g.evaluate("scene('game')"); w.wait_for_timeout(1500); oud=w.evaluate("CS.Gast.sleutel()"); g.evaluate("scene('end')"); w.wait_for_timeout(3500); print("afgesloten: berichten",len(MS),"telefoons",w.evaluate("CS.Gast.M.size"),"code ververst",oud!=w.evaluate("CS.Gast.sleutel()"),"telefoon ziet:",t.inner_text("#ot")[:40]); w.wait_for_timeout(21000); print("blijft weg:",len(MS)); g.evaluate("scene('game')"); w.wait_for_timeout(4000); print("toch verder:",len(MS))
    # eigen telefoon: beeld ook als het voor kijkers uit staat
    g.evaluate("CS.doe(['inst','qrb',false])"); g.evaluate("naar('Chatspellen')"); g.wait_for_timeout(400); g.locator("button",has_text="Mijn telefoon koppelen").first.click(); g.wait_for_timeout(2500); g.locator("summary",has_text="Privécode tonen").scroll_into_view_if_needed(); g.screenshot(path="/tmp/te-eigen.png"); E=g.evaluate("CS.Gast.url(CS.Gast.eigen())"); print("eigen code lang:",len(E.split('#')[1]),"in Discord:",E.split('#')[1] in json.dumps(POST),"op stream:",E.split('#')[1]==w.evaluate("CS.Gast.sleutel()"))
    ec=b.new_context(viewport={"width":396,"height":664},has_touch=True,is_mobile=True,locale="nl-NL"); ec.route_web_socket(re.compile("wss://"),mq); ec.on("page",lambda q:q.on("pageerror",lambda e:print("EIGEN ERR",e.stack[:400]))); m=ec.new_page(); m.goto(E); m.wait_for_timeout(2500); m.fill("#naam","Jelle"); print("scherm voor mij:",not m.locator("#g1").is_disabled(),"ip-tekst:",m.locator("#ip").is_visible(),"voor kijker:",t.locator("#wis").is_visible()); m.tap("#g1"); m.wait_for_timeout(5000); print("mijn beeld:",m.evaluate("[pc?.connectionState,$('v').videoWidth,$('wacht').hidden]")); w.evaluate("()=>{S.cs.mode='stem';S.cs.chat=false;R.splice(0)}"); m.wait_for_timeout(1500); m.tap("[data-b=A]"); m.wait_for_timeout(500); print("knop, ook met chat uit:",[(x[0],x[1]) for x in w.evaluate("R.splice(0)")],"kijkers:",w.evaluate("[...CS.Gast.M.values()].filter(x=>x.lijn==='open').length")); w.evaluate("()=>{S.cs.mode='direct';S.cs.chat=true}"); w.evaluate("CS.Gast.sleutel(true)"); w.wait_for_timeout(2500); print("nieuwe kijkerscode raakt mij niet:",m.evaluate("[!!st,pc?.connectionState]")); g.evaluate("scene('end')"); w.wait_for_timeout(3000); print("na afsluiten:",m.evaluate("[!!st,pc?.connectionState]")); g.evaluate("scene('game')"); w.wait_for_timeout(2500); ec.close()
    # nieuwe code, daarna stoppen
    g.evaluate("()=>{CS.Gast.sleutel(true);CS.doe(['qrn'])}"); w.wait_for_timeout(2500); print("nieuwe code: berichten",len(MS),"oude telefoon telt mee:",w.evaluate("CS.Gast.M.size")); 
    for s in ("bke","zee","schaak"):
        g.evaluate("s=>CS.start(s)",s); w.wait_for_timeout(2500); w.evaluate("s=>s==='bke'?CS.g.zet(CS.g.b.indexOf(''),CS.g.beurt):s==='zee'?CS.g.schiet(CS.g.beurt,5):CS.g.speel(SK.uci(CS.g.L[0]))",s); w.wait_for_timeout(300); v=w.evaluate("JSON.stringify(CS.g.eruit())"); w.reload(); w.wait_for_timeout(4500); print(s,"zelfde stand:",v==w.evaluate("CS.g&&JSON.stringify(CS.g.eruit())"))
    g.evaluate("CS.doe(['stop'])"); w.wait_for_timeout(1200); w.reload(); w.wait_for_timeout(4000); print("gestopt blijft gestopt:",w.evaluate("!CS.g"),"berichten:",len(MS)); b.close()
