import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport={"width":1500,"height":800}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e)))
    c.add_init_script("""if(navigator.mediaDevices){navigator.mediaDevices.getDisplayMedia=async o=>{window.G=o;const x=new AudioContext(),q=x.createOscillator(),d=x.createMediaStreamDestination();q.connect(d);q.start();const v=document.createElement('canvas');v.getContext('2d');const s=v.captureStream(5);if(!window.geen)s.addTrack(d.stream.getAudioTracks()[0]);return s};const gs=MediaDevices.prototype.getSupportedConstraints;MediaDevices.prototype.getSupportedConstraints=function(){return{...gs.call(this),restrictOwnAudio:true}}}""")
    g=c.new_page(); g.goto("http://localhost:8123/")
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); T=lambda k="mac":g.inner_text("#st-"+k); K=lambda k,x:g.click(f'[data-mg="{k}"][data-w="{x}"]')
    w.evaluate("window.geen=1"); K("mac","window"); print(T()); g.wait_for_timeout(300); print("vraag:",g.inner_text("#toast")); w.screenshot(path="/tmp/mg0.png"); w.mouse.click(300,300); w.wait_for_timeout(600); print("geen geluid:",T())
    w.evaluate("window.geen=0")
    for k,x in(("mac","window"),("mac2","system")): K(k,x); g.wait_for_timeout(300); w.mouse.click(300,300); w.wait_for_timeout(500)
    w.wait_for_timeout(3300); print("samen:",T(),"|",T("mac2"),w.evaluate("Object.keys(au)"),g.evaluate("[$('m-mac').style.transform,$('m-mac2').style.transform]"))
    g.screenshot(path="/tmp/mg9.png"); print(g.evaluate("[document.body.className,$(\"au-mac2\").hidden,secs.get(\"Geluid\").className,menu.tab]"))
    g.locator("#au-mac2").scroll_into_view_if_needed(); g.screenshot(path="/tmp/mg.png"); g.fill("#v-mac","0.4"); g.wait_for_timeout(400); print("los volume:",w.evaluate("[au.mac.g.gain.value,au.mac2.g.gain.value]"))
    w.evaluate("acNieuw()"); w.wait_for_timeout(500); print("na herbouw:",w.evaluate("[!!au.mac?.vid,!!au.mac2?.vid]")); K("mac","uit"); g.wait_for_timeout(3500); print("stop:",T(),w.evaluate("Object.keys(au)"),g.is_visible("#v-mac"),g.is_visible("#v-mac2"))
