# stemmen van vrienden: wel in de clip, niet in de stream. Een tabblad met een toon van 880 Hz speelt voor Discord, de stream speelt 440 Hz
import re,os,subprocess,shutil
from playwright.sync_api import sync_playwright
def sterk(f,hz):
    r=subprocess.run(["ffmpeg","-i",f,"-af",f"bandpass=f={hz}:width_type=h:w=30,bandpass=f={hz}:width_type=h:w=30,volumedetect","-vn","-f","null","-"],capture_output=True,text=True).stderr; return float(r.split("mean_volume:")[1].split("dB")[0])
TOON="hz=>{const A=new AudioContext(),o=A.createOscillator(),v=A.createGain();v.gain.value=.2;o.frequency.value=hz;o.connect(v);v.connect(A.destination);A.resume();o.start()}"
with sync_playwright() as p:
    shutil.rmtree("/tmp/profcv",True); c=p.chromium.launch_persistent_context("/tmp/profcv",**({"executable_path":os.environ["CHROME"]} if os.environ.get("CHROME") else {"channel":"chrome"}),ignore_default_args=["--mute-audio"],viewport={"width":1600,"height":900},accept_downloads=True,args=["--use-fake-device-for-media-stream","--auto-select-tab-capture-source-by-title=Jasper.tv live","--autoplay-policy=no-user-gesture-required"]); c.grant_permissions(["camera","microphone"],origin="http://localhost:8123"); c.route_web_socket(re.compile("wss://"),lambda w:None)
    c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",q.url[-30:],(e.stack or str(e))[:400])))
    c.add_init_script("{const k=AudioNode.prototype.connect;window.naarUit=0;AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination)window.naarUit++;return k.call(this,d,...a)};try{if(!localStorage.getItem('jaspertv.menu'))localStorage.setItem('jaspertv.menu','{\"tab\":\"home\"}');addEventListener('load',()=>{try{SC.start=()=>{};SC.startWeg()}catch{}})}catch{}}")
    g=c.new_page(); g.goto("http://localhost:8123/"); g.evaluate("()=>{S.taal='nl';save();flush()}"); g.wait_for_timeout(300); g.reload(); g.wait_for_timeout(1500)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2500); w.evaluate(TOON,440); print("knop voor clips verborgen:",not g.is_visible("#cv-aan"))
    g.evaluate("$('cl-aan').click()"); g.wait_for_timeout(4000); print("clips:",g.evaluate("$('clstat').textContent"),"| vraag zichtbaar:",g.is_visible("#cvvraag")); g.screenshot(path="/tmp/cv1.png")
    def clip(n):
        g.evaluate("clipMaak()"); g.wait_for_timeout(4500)
        with g.expect_download() as d: g.evaluate("()=>{[...document.querySelectorAll('#cl-l .clip')][0].querySelectorAll('button')[1].click()}")
        f=f"/tmp/cv-{n}.mp4"; d.value.save_as(f); print(n,"clip: stream 440 Hz",sterk(f,440),"dB | vrienden 880 Hz",sterk(f,880),"dB")
    clip("zonder"); uit0=g.evaluate("naarUit")
    # eigen stream kiezen wordt geweigerd
    g.click("#cvvraag button.go"); g.wait_for_timeout(2500); print("eigen stream:",g.evaluate("$('cvstat').textContent"),g.evaluate("!!CV.s"))
    d=c.new_page(); d.goto("http://localhost:8123/privacy.html"); d.evaluate("document.title='Jasper.tv live'"); d.evaluate(TOON,880); w.evaluate("()=>{window.ti=setInterval(()=>document.title='x',20)}"); g.bring_to_front(); g.wait_for_timeout(500)
    g.click("#cvvraag button.go"); g.wait_for_timeout(3500); print("erbij:",g.evaluate("$('cvstat').textContent"),"| vraag weg:",not g.is_visible("#cvvraag"),"| geluid speelt in het paneel zelf:",g.evaluate("naarUit")-uit0)
    g.evaluate("popSec('Clips')"); g.wait_for_timeout(500); print("meter:",g.evaluate("$('m-cv').style.transform")); g.screenshot(path="/tmp/cv2.png"); g.wait_for_timeout(9000); clip("met")
    # wat kijkers horen: het geluid van het streamtabblad zelf, los opgenomen
    w.evaluate("()=>{clearInterval(ti);document.title='Jasper.tv live'}"); d.evaluate("document.title='y'"); g.wait_for_timeout(300)
    r=g.evaluate("async()=>{const s=await md.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}),A=new AudioContext(),n=A.createAnalyser();n.fftSize=32768;A.createMediaStreamSource(s).connect(n);await new Promise(z=>setTimeout(z,2500));const f=new Float32Array(n.frequencyBinCount);n.getFloatFrequencyData(f);const q=h=>Math.round(Math.max(...f.slice(Math.round(h/A.sampleRate*n.fftSize)-3,Math.round(h/A.sampleRate*n.fftSize)+4)));s.getTracks().forEach(t=>t.stop());return[q(440),q(880)]}"); print("op de stream: 440 Hz",r[0],"dB | 880 Hz",r[1],"dB")
    print("eigen stem vanzelf:",g.evaluate("[S.dev.mic,!!CLP.mic,$('cl-mic').value,$('cmstat').textContent]")); g.evaluate("()=>{const e=$('cl-mic');e.value='';e.dispatchEvent(new Event('change'))}"); g.wait_for_timeout(500); g.evaluate("CV.eigen()"); g.wait_for_timeout(500); print("Geen blijft Geen:",g.evaluate("[S.dev.mic,!!CLP.mic,$('cmstat').textContent]"))
    d.close(); g.wait_for_timeout(800); print("Discord dicht:",g.evaluate("$('cvstat').textContent"),"| clips lopen door:",g.evaluate("!!CLP"),"| vraag terug:",g.evaluate("!$('cvvraag').hidden"))
    g.evaluate("()=>{const e=$('s-mic'),o=[...e.options].find(x=>x.value);e.value=o.value;e.dispatchEvent(new Event('change'))}"); g.wait_for_timeout(1200); print("microfoon alsnog:",g.evaluate("!!CLP.mic"))
    for k,v in (("mi","S.dev.mic"),("mi","''"),("a2","S.dev.mic"),("a2","''")): g.evaluate(f"()=>{{S.dev.{k}={v};save()}}"); g.wait_for_timeout(2600); print("stem ook via de stream" if v!="''" else "stem niet via de stream",k,"| losse microfoon in clip:",g.evaluate("!!CLP.mic"))
    g.evaluate("()=>{S.dev.mi=S.dev.mic;S.micUit=true;save()}"); g.wait_for_timeout(2600); print("microfoon stil op de stream, wel in clip:",g.evaluate("!!CLP.mic")); g.evaluate("()=>{S.dev.mi='';S.micUit=false;save()}")
    g.evaluate("clipUit()"); g.wait_for_timeout(300); print("uit: knop weg",g.evaluate("$('cv-aan').hidden"),"volume in stand:",g.evaluate("S.clip.vv"),"kijker:",w.evaluate("JSON.parse(kStand()).clip")); g.reload(); g.wait_for_timeout(1500); print("na verversen: vraag",g.is_visible("#cvvraag"))
    c.close()
