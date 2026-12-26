import re,json
def lz(t):
    m=re.search(r'payload_json"\r?\n\r?\n(.*?)\r?\n--',t,re.S); return json.loads(m[1] if m else t)
from playwright.sync_api import sync_playwright
H="123456789012345678/"+"a"*60; Q=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:400])))
    K={"access-control-allow-origin":"*","access-control-allow-methods":"*","access-control-allow-headers":"content-type"}
    c.route("https://discord.com/**",lambda r:(Q.append((r.request.method,r.request.url,r.request.post_data)),r.fulfill(status=200,headers=K,body='{"id":"777","application_id":"4"}')))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("h=>localStorage.setItem('jaspertv.padhook',h)",H)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); g.evaluate("S.cs.sec=8;save()"); g.wait_for_timeout(700); g.evaluate("CS.start('schaak')"); w.wait_for_timeout(2500)
    P=json.loads([q for q in Q if q[0]=="POST"][-1][2]); print("pad:",P["content"],"|",[o["label"] for o in P["components"][0]["components"][0]["options"]]); sid=w.evaluate("CS.Dc.sid()")
    chat=lambda t,u:w.evaluate("([t,u])=>CS.chat({content:t,author:{id:u,username:'Kijker'+u},id:String(Math.random())})",[t,u])
    print("typen:",chat("f2f3","1"),chat("e4","2"),chat("hallo","3")); w.wait_for_timeout(300)
    n=len(Q); w.evaluate("([t,v])=>CS.Dc.in({id:'1',token:'t',type:3,message:{id:'778'},member:{user:{id:'5',username:'Bas'}},data:{custom_id:t,values:[v]}})",["jc|schaak|stuk|"+sid,"f2"]); w.wait_for_timeout(300); r=lz(Q[-1][2]); print("na stuk:",r["type"],r["data"]["content"],[o["label"] for o in r["data"]["components"][0]["components"][0]["options"]]); cid=r["data"]["components"][0]["components"][0]["custom_id"]
    w.evaluate("([t,v])=>CS.Dc.in({id:'2',token:'t',type:3,message:{id:'779'},member:{user:{id:'5',username:'Bas'}},data:{custom_id:t,values:[v]}})",[cid,"f2f3"]); w.wait_for_timeout(300); r=lz(Q[-1][2]); print("na veld:",r["type"],r["data"]["content"]); print("stemmen:",w.evaluate("CS.g.st.telling()")); g.evaluate("naar('Home')"); g.wait_for_timeout(500); w.screenshot(path="/tmp/sk1.png"); g.screenshot(path="/tmp/sk2.png")
    w.wait_for_timeout(7500); print("gezet:",w.evaluate("[CS.g.nr,CS.g.beurt,CS.log.map(q=>q.t)]"),"patch:",[json.loads(q[2])["content"] for q in Q if q[0]=="PATCH"][-1:])
    def veld(pg,i): 
        x,y=pg.evaluate("i=>{const p=(CS.g?.P||CS.v.P).find(q=>q[0]===i),r=nodes.game.getBoundingClientRect();return[r.left+(p[1]+50)/1920*r.width,r.top+(p[2]+50)/1080*r.height]}",i); pg.mouse.click(x,y); pg.wait_for_timeout(350)
    ix=lambda s:"abcdefgh".index(s[0])+(8-int(s[1]))*8
    veld(g,ix("e7")); g.wait_for_timeout(250); g.screenshot(path="/tmp/sk3.png"); veld(g,ix("e5")); print("in voorbeeld gezet:",w.evaluate("[CS.g.nr,CS.g.beurt]")); chat("g4","1"); w.wait_for_timeout(8600); print("chat:",w.evaluate("CS.g.nr")); veld(w,ix("d8")); w.screenshot(path="/tmp/sk4.png"); g.evaluate("naar('Chatspellen')"); g.wait_for_timeout(500); g.screenshot(path="/tmp/sk5.png"); g.locator(".skb button[aria-label^='h4']").click(); w.wait_for_timeout(700); print("mat:",w.evaluate("[CS.g.eind,CS.g.hoe,CS.g.punt]")); w.screenshot(path="/tmp/sk6.png")
    g.locator("#cs-in button",has_text=re.compile("Nog een potje|Play again")).click(); w.wait_for_timeout(400); print("wissel:",w.evaluate("[CS.g.chatK,CS.g.beurt]"))
    w.evaluate("()=>{const g=CS.g;g.z={b:SK.begin().b.map((p,i)=>i===12?'P':i===4||i===60?'':i===32?'k':i===39?'K':i===5||i===3?'r':''),k:'w',r:'',ep:-1,h:0};g.L=SK.zetten(g.z);CS.stuur()}"); veld(w,12); veld(w,4); w.wait_for_timeout(300); print("keuze:",w.evaluate("!!CS.g.pr")); w.screenshot(path="/tmp/sk7.png"); g.wait_for_timeout(200); g.locator(".skp button").nth(3).click(); w.wait_for_timeout(500); print("werd:",w.evaluate("CS.g.z.b[4]"))
