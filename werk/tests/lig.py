import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    def do(naam,vw,vh,sys,k,r,met,mob=True):
        c=b.new_context(viewport={"width":vw,"height":vh},has_touch=mob,is_mobile=mob,locale="nl-NL"); c.route_web_socket(re.compile("wss://"),lambda w:None); t=c.new_page(); t.on("pageerror",lambda e:print("ERR",e)); t.goto("http://localhost:8123/speel.html#ABC234"); t.wait_for_timeout(1200)
        t.evaluate("([s,k,r])=>bericht({st:{sys:s,s:'x',n:'1636 - Pokemon Fire Red',k,K:['#ff9a92','#b8323a','#3d0a0e'],r,b:true}})",[sys,k,r]); t.fill("#naam","Bas"); t.click("#g1" if met else "#g0"); t.wait_for_timeout(300)
        uit=t.evaluate("()=>{const V=[...document.querySelectorAll('#spel button,#kr,#v')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]')).map(e=>[e.dataset.b||e.id,e.getBoundingClientRect()]),L=[];for(const[n,q]of V)if(q.left<0||q.top<0||q.right>innerWidth+1||q.bottom>innerHeight+1)L.push('buiten:'+n);for(let i=0;i<V.length;i++)for(let j=i+1;j<V.length;j++){const a=V[i][1],c=V[j][1];if(a.left<c.right-3&&c.left<a.right-3&&a.top<c.bottom-3&&c.top<a.bottom-3&&!(/^[ABXYC]$/.test(V[i][0])&&/^[ABXYC]$/.test(V[j][0])))L.push(V[i][0]+'x'+V[j][0])}return L}"); print(naam,"fout:",uit); t.screenshot(path=f"/tmp/lig-{naam}.png"); c.close()
    G=['A','B','L','R','start','select'];S=['A','B','X','Y','L','R','start','select']
    do("iphone",750,295,'gba',G,1.5,False); do("iphone-scherm",750,295,'gba',G,1.5,True); do("gb-scherm",750,295,'gb',['A','B','start','select'],1.111,True); do("ds",844,390,'nds',S,.667,True); do("snes",667,280,'snes',S,1.333,True); do("staand",396,664,'gba',G,1.5,False); do("staand-scherm",396,664,'gba',G,1.5,True); do("staand-ds",396,664,'nds',S,.667,True); do("klein-ds",375,550,'nds',S,.667,True); do("pc",1280,800,'gba',G,1.5,True,False); b.close()
