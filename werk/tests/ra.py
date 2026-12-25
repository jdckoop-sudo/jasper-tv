import re,json,datetime,wave,io
from playwright.sync_api import sync_playwright
b_=io.BytesIO(); W=wave.open(b_,'wb'); W.setnchannels(1); W.setsampwidth(2); W.setframerate(8000); import math,struct; W.writeframes(b''.join(struct.pack('<h',int(9000*math.sin(i/3))) for i in range(8000*60))); W.close(); WAV=b_.getvalue()
def data():
    n=datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=1); f=lambda s:(n+datetime.timedelta(seconds=s)).strftime('%Y-%m-%dT%H:%M:%S')
    return json.dumps({"data":[{"artist":"Maarten van Roozendaal","title":"#1720: Red Mij Niet","startdatetime":f(-60),"enddatetime":f(120),"image_url_200x200":""},{"artist":"Phil Collins","title":"#1722: You can't hurry love","startdatetime":f(-300),"enddatetime":f(-61),"image_url_200x200":""},{"artist":"Kensington","title":"#1723: Riddles","startdatetime":f(-500),"enddatetime":f(-301),"image_url_200x200":""}]})
import openpyxl
wb=openpyxl.Workbook(); q=wb.active; q.append(["NPO Radio 2 Top 2000",""]); q.append(["Notering","Titel","Artiest","Jaartal"])
for i in range(1,2001): q.append([i,{1719:"Start Me Up",1718:"Ms. Jackson"}.get(i,f"Nummer {i}"),{1719:"The Rolling Stones",1718:"OutKast"}.get(i,f"Artiest {i}"),1980])
X=io.BytesIO(); wb.save(X); XL=X.getvalue()
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",e.stack[:400])),q.on("console",lambda m:print("CON",m.text[:200]) if m.type=="error" and "ERR_" not in m.text else None)))
    H={"access-control-allow-origin":"*"}; c.route("https://www.nporadio2.nl/**",lambda r:r.fulfill(status=200,headers={**H,"content-type":"application/json"},body=data())); c.route("https://icecast.omroep.nl/**",lambda r:r.fulfill(status=200,headers={**H,"content-type":"audio/wav"},body=WAV))
    c.route("https://cms-assets.nporadio.nl/**",lambda r:r.fulfill(status=200,headers=H,body=XL))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(400)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300); g.click("#rad-k button"); w.wait_for_timeout(2500)

    T="[...document.querySelectorAll('.item.radio .rdl div')].map(x=>x.innerText.replace(/\\n/g,' '))"
    print("vak:",w.evaluate(T),w.evaluate("[nodes.radio.className,nodes.radio.querySelector('.rdn').innerText]")); print("paneel:",g.inner_text("#rad-m")); w.screenshot(path="/tmp/ra1.png"); g.screenshot(path="/tmp/ra2.png")
    g.evaluate("(()=>{const s=document.querySelector('#rad-v');s.value=.25;s.dispatchEvent(new Event('input'))})()"); g.wait_for_timeout(400); print("volume:",w.evaluate("[S.radio.v,RAD.g.gain.value]"),g.input_value("#v-rad"))
    # verslepen in de editor
    g.evaluate("editAan()"); g.wait_for_timeout(500); g.screenshot(path="/tmp/ra3.png")
    def sleep(dx,dy):
        g.evaluate("select('radio')"); g.wait_for_timeout(200); r=g.evaluate("(()=>{const r=nodes.radio.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()"); g.mouse.move(*r); g.mouse.down(); g.mouse.move(r[0]+dx,r[1]+dy,steps=6); g.mouse.up(); g.wait_for_timeout(500)
        return g.evaluate("(({x,y,w,h})=>[x,y,w,h])(P(item('radio')))"), w.evaluate("(({x,y,w,h})=>[x,y,w,h])(P(item('radio')))"), w.evaluate("[nodes.radio.style.left,nodes.radio.style.top]")
    print("versleept:",sleep(260,40)); g.screenshot(path="/tmp/ra4.png")
    g.evaluate("editUit()"); g.evaluate("CS.start('bke')"); g.wait_for_timeout(2500); print("spel:",w.evaluate("[S.cs.on,P(item('radio')).x,P(item('radio')).y]")); print("titel:",w.evaluate("nodes.radio.querySelector('.rdn b').textContent")); print("aftellen:",w.evaluate("[nodes.radio.querySelector('.rda').innerText,RAD.rest(),(()=>{const n=Date.now,t=[];for(const x of['2026-12-31T22:59:59Z','2026-12-31T23:00:01Z','2026-11-01T12:00:00Z']){Date.now=()=>Date.parse(x);t.push(RAD.rest())}Date.now=n;return t})()]")); w.screenshot(path="/tmp/ra5.png"); print("rijen in spel:",w.evaluate("[...document.querySelectorAll('.item.radio .rdl div')].filter(x=>x.getBoundingClientRect().height>5).length"),g.evaluate("[...document.querySelectorAll('#rad-l div')].map(x=>x.textContent)"),g.evaluate("(()=>{const o=JSON.parse(JSON.stringify(S));o.sp.radio={x:1460,y:924,w:420,h:106};return merge(o).sp.radio})()"))
    g.evaluate("editAan()"); g.wait_for_timeout(400); print("versleept in spel:",sleep(-150,-120)); w.wait_for_timeout(300); w.screenshot(path="/tmp/ra6.png"); g.evaluate("editUit()")
    g.evaluate("CS.stop()"); g.wait_for_timeout(1200); print("na spel:",w.evaluate("[S.cs.on,P(item('radio')).x,P(item('radio')).y,S.sp.radio]"))
    g.evaluate("naar('Top 2000')"); g.uncheck("#rad-om"); g.wait_for_timeout(500); print("zonder lijst:",w.evaluate(T)); w.screenshot(path="/tmp/ra7.png")
    g.select_option("#rad-wie","ik"); g.wait_for_timeout(1500); A=lambda q:q.evaluate("[!!RAD.a,RAD.a&&!RAD.a.paused]"); print("alleen ik:",A(w),A(g))
    g.uncheck("#rad-aan"); g.wait_for_timeout(500); print("uit:",A(w),A(g),w.evaluate("getComputedStyle(nodes.radio).display"),g.is_hidden("#rad-m"))
    g.reload(); g.wait_for_timeout(1000); print("bewaard:",g.evaluate("[S.sp.radio,S.items.find(i=>i.id==='radio')]"))
