import re
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome",args=["--autoplay-policy=no-user-gesture-required"]); c=b.new_context(viewport={"width":1600,"height":900}); c.route_web_socket(re.compile("wss://"),lambda w:None); c.on("page",lambda q:q.on("pageerror",lambda e:print("ERR",e.stack[:400])))
    g=c.new_page(); g.goto("http://localhost:8123/"); g.wait_for_timeout(500)
    with c.expect_page() as z: g.keyboard.press("f")
    w=z.value; w.wait_for_timeout(2300); g.evaluate("naar('Lichtkrant')"); g.wait_for_timeout(300); g.evaluate("$('x-tko').getAttribute('aria-pressed')==='true'||$('x-tko').click()")
    ni=g.locator(".krn input"); ni.fill("Speel mee in {spel}, al {deaths} deaths"); ni.press("Enter"); g.wait_for_timeout(300); ni=g.locator(".krn input"); ni.fill("Derde"); ni.press("Enter"); g.wait_for_timeout(400); print("berichten:",w.evaluate("KR.lijst()"))
    st=lambda:w.evaluate("[nodes.ticker.className,nodes.ticker.querySelector('span').textContent,Math.round(nodes.ticker.querySelector('span').getBoundingClientRect().left)]")
    print("langs:",st()); w.wait_for_timeout(1500); print("   ",st()); g.screenshot(path="/tmp/kr1.png"); w.screenshot(path="/tmp/kr2.png")
    g.locator(".kro select").nth(0).select_option("stil"); g.locator(".kro select").nth(1).select_option("5"); g.locator(".kro select").nth(2).select_option("5"); w.wait_for_timeout(900); print("stil:",st()); w.wait_for_timeout(5600); print("pauze:",st()); w.wait_for_timeout(5000); print("volgende:",st())
    g.locator(".krl input[type=checkbox]").nth(0).uncheck(); g.wait_for_timeout(500); print("eerste uit:",w.evaluate("KR.lijst()")); g.locator(".krl button[aria-label='Bericht verwijderen']").nth(2).click(); g.wait_for_timeout(300); print("derde weg:",w.evaluate("KR.regels()"))
    g.locator(".kro select").nth(0).select_option("loop"); w.wait_for_timeout(600); print("loop:",w.evaluate("[nodes.ticker.className,nodes.ticker.querySelectorAll('i').length,KR.dur]")); g.locator(".kro select").nth(2).select_option("3"); w.wait_for_timeout(500); print("leeg scherm ertussen:",w.evaluate("[nodes.ticker.querySelectorAll('i').length,KR.dur]")); w.reload(); 
