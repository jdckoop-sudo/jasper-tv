import re,json,datetime,wave,io
from playwright.sync_api import sync_playwright
b_=io.BytesIO(); W=wave.open(b_,'wb'); W.setnchannels(1); W.setsampwidth(2); W.setframerate(8000); import math,struct; W.writeframes(b''.join(struct.pack('<h',int(9000*math.sin(i/3))) for i in range(8000*60))); W.close(); WAV=b_.getvalue()
def data():
    n=datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(hours=1); f=lambda s:(n+datetime.timedelta(seconds=s)).strftime('%Y-%m-%dT%H:%M:%S')
    return json.dumps({"data":[{"artist":"Maarten van Roozendaal","title":"#1720: Red Mij Niet","startdatetime":f(-60),"enddatetime":f(120),"image_url_200x200":""},{"artist":"Phil Collins","title":"#1722: You can't hurry love","startdatetime":f(-300),"enddatetime":f(-61),"image_url_200x200":""}]})
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:(q.on("pageerror",lambda e:print("ERR",e.stack[:400])),q.on("console",lambda m:print("CON",m.text[:200]) if m.type=="error" and "ERR_" not in m.text else None)))
    H={"access-control-allow-origin":"*"}; c.route("https://www.nporadio2.nl/**",lambda r:r.fulfill(status=200,headers={**H,"content-type":"application/json"},body=data())); c.route("https://icecast.omroep.nl/**",lambda r:r.fulfill(status=200,headers={**H,"content-type":"audio/wav"},body=WAV))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(400)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300); g.click("#rad-k button"); w.wait_for_timeout(2500)
    A=lambda q:q.evaluate("[!!RAD.a,RAD.a&&!RAD.a.paused,RAD.a&&RAD.a.currentTime>0,RAD.st,RAD.nu&&[RAD.nu.plek,RAD.nu.t]]"); print("stream speelt:",A(w),"| paneel:",A(g)); print("vak:",w.evaluate("[nodes.music.className,nodes.music.innerText]")); w.screenshot(path="/tmp/ra1.png"); g.evaluate("naar('Top 2000')"); g.wait_for_timeout(400); g.screenshot(path="/tmp/ra2.png")
    g.select_option("#rad-wie","ik"); g.wait_for_timeout(1500); print("alleen ik:",A(w)[:3],A(g)[:3]); g.uncheck("#rad-toon"); g.wait_for_timeout(500); print("verborgen:",w.evaluate("nodes.music.className")); g.uncheck("#rad-aan"); g.wait_for_timeout(500); print("uit:",A(w)[:3],A(g)[:3])
