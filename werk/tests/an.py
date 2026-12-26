import re,json,datetime,wave,io
from playwright.sync_api import sync_playwright
b_=io.BytesIO(); W=wave.open(b_,'wb'); W.setnchannels(1); W.setsampwidth(2); W.setframerate(8000); import math,struct; W.writeframes(b''.join(struct.pack('<h',int(9000*math.sin(i/3))) for i in range(8000*60))); W.close(); WAV=b_.getvalue()
OUD=[0]
def data():
    n=datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=1)-datetime.timedelta(seconds=OUD[0]); f=lambda s:(n+datetime.timedelta(seconds=s)).strftime('%Y-%m-%dT%H:%M:%S')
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

    # de zender blijft hangen: zelf doorrekenen, bijsturen, en weer volgen zodra hij bij is
    for q in(w,g): q.evaluate("()=>{RAD.pauze=()=>false;window.st=()=>[RAD.nu&&[RAD.nu.plek,RAD.nu.t,!!RAD.nu.g],nodes.radio.querySelector('.plek').textContent,[...nodes.radio.querySelectorAll('.rdl em')].map(x=>x.textContent).join(' '),document.getElementById('rad-g')?.hidden]}")
    alle=lambda n:(w.wait_for_timeout(700),print(n,"stream",w.evaluate("st()"),"paneel",g.evaluate("st()")))
    haal=lambda:[q.evaluate("RAD.haal()") for q in(w,g)]
    alle("zender bij:"); OUD[0]=700; haal(); alle("zender 10 min stil:")
    g.click("#rad-b button >> nth=1"); alle("een verder:"); g.click("#rad-b button >> nth=0"); g.click("#rad-b button >> nth=0"); alle("twee terug:"); g.screenshot(path="/tmp/an1.png"); w.screenshot(path="/tmp/an2.png")
    OUD[0]=0; haal(); alle("zender weer bij:"); b.close()
