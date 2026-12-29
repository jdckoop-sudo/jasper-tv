import json,re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); subs={}; raw=[]
    def broker(w):
        def on(m):
            m=bytes(m) if not isinstance(m,str) else m.encode(); t=m[0]>>4; i=1
            while m[i]&128: i+=1
            body=m[i+1:]
            if t==1: w.send(bytes([0x20,2,0,0]))
            elif t==8: n=(body[2]<<8)|body[3]; subs.setdefault(body[4:4+n],[]).append(w); w.send(bytes([0x90,3,body[0],body[1],0]))
            elif t==3:
                n=(body[0]<<8)|body[1]; raw.append(body[2+n:])
                for x in subs.get(body[2:2+n],[]):
                    try: x.send(m)
                    except Exception: pass
        w.on_message(on)
    c=b.new_context(viewport={"width":1500,"height":800}); g=c.new_page(); f=b.new_context(viewport={"width":390,"height":844},has_touch=True).new_page()
    for q,n in ((g,"mac"),(f,"tel")): q.on("pageerror",lambda e,n=n:print("ERR",n,e)); q.on("console",lambda m,n=n:print("CON",n,m.text) if m.type=="error" else None); q.route_web_socket(re.compile("wss://broker"),broker)
    g.goto("http://localhost:8123/"); g.click("#rq"); g.wait_for_timeout(500); print(g.inner_text("#rstat")); g.screenshot(path="/tmp/r1.png"); u=g.evaluate("phoneUrl()")
    f.goto(u); f.wait_for_timeout(900); print("tel:",f.inner_text("#st"),f.inner_text(".score").replace("\n"," "),"| mac:",g.inner_text("#rstat")); f.screenshot(path="/tmp/r2.png")
    D=lambda:g.inner_text(".deaths").replace("\n"," ")
    f.click("[data-a=death]"); f.wait_for_timeout(400); print(D(),"|",f.inner_text(".score").replace("\n"," "))
    f.click("[data-a=pause]"); f.click("#camoff"); f.wait_for_timeout(400); print(g.evaluate("[S.scene,S.camOff]"),f.inner_text("#camoff")); f.click("[data-a=game]")
    f.select_option("#game","rl"); f.wait_for_timeout(400); f.locator("#tel button").nth(5).click(); f.fill("#gt","Win er 3"); f.fill("#gn","3"); f.click("#gf button"); f.wait_for_timeout(400); print(D(),"|",f.inner_text("#tel").replace("\n"," "),"|",g.inner_text(".goals").replace("\n"," "))
    f.select_option("#theme","retro"); f.wait_for_timeout(400); print(g.evaluate("S.style.th"))
    g.evaluate("remote.send({s:1})"); print("versleuteld:",not any(b"scene" in x or b"Gundyr" in x for x in raw))
    w=c.new_page(); w.add_init_script("const mm=window.matchMedia.bind(window);window.matchMedia=q=>q.includes('standalone')?{matches:true,addEventListener(){}}:mm(q)")
    w.route_web_socket(re.compile("wss://broker"),broker); w.goto("http://localhost:8123/"); w.wait_for_timeout(1200); f.locator("#tel button").nth(1).click(); f.wait_for_timeout(500); print("groot venster:",w.inner_text(".deaths").replace("\n"," "),"tab slaapt",g.evaluate("[regie,remote]"))
    w.evaluate("()=>{const a={id:'175928847299117063',username:'pim'};show({id:'m1',author:a,content:'hoi <:pog:123> <@5>',mentions:[{id:'5',username:'jasper'}]});show({id:'m2',author:a,content:'<b>x</b>'})}"); f.wait_for_timeout(400); print("chat tel:",f.inner_text("#chat").replace("\n"," | "),f.locator("#chat img").count()); f.reload(); f.wait_for_timeout(900); print("na herladen:",f.locator("#chat p").count())
    import pathlib; v=pathlib.Path("/home/claude/jasper-tv/versie.json"); o=v.read_text(); w.evaluate("versie()"); w.wait_for_timeout(300); print("zelfde versie:",w.evaluate("nieuw")); v.write_text('{"versie":"9"}'); w.evaluate("versie()"); f.wait_for_timeout(500); print("nieuwe versie:",w.evaluate("[nieuw,$('nieuw').hidden,getComputedStyle(document.querySelector('aside')).display]"),"tel:",f.is_visible("#nieuw")); f.screenshot(path="/tmp/r2.png",full_page=True); v.write_text(o)
    with w.expect_navigation(): f.click("#vv")
    w.wait_for_timeout(1200); print("ververst:",w.evaluate("[nieuw,isBig,S.game]")); f.wait_for_timeout(2500)
    f.evaluate("L.send({a:'constructor'});L.send({game:'__proto__'});L.send({boss:99});L.send({vol:['a1',99]})"); f.wait_for_timeout(300)
    h=b.new_page(); h.goto("http://localhost:8123/telefoon.html"); print(h.inner_text("#uitt"))
    k=b.new_page(viewport={"width":1500,"height":800}); k.on("pageerror",lambda e:print("ERR",e)); k.goto("http://localhost:8123/"); k.keyboard.press("h")
    for t in ["retro","gloed","goud","diepzee"]:
        k.evaluate("t=>{setTheme(t);scene('break')}",t); k.wait_for_timeout(300); k.screenshot(path=f"/tmp/t_{t}.png"); print(t,"ms",round(k.evaluate("()=>{const a=performance.now();for(let i=0;i<30;i++)waves(true);wc.getImageData(0,0,1,1);return (performance.now()-a)/30}"),1))
    k.evaluate("S.style.auto=true;setGame('rl')"); print("auto",k.evaluate("S.style.th"))
