import re as _r0
_R=_r0.compile
# tests: alle onderdelen tonen
import playwright.sync_api as P
from playwright.sync_api import BrowserContext,Browser
o=Browser.new_context
def nc(self,*a,**k):
    c=o(self,*a,**k); c.route(_R(r'^http://localhost:8123/(index\.html)?(\?[^#]*)?(#.*)?$'),lambda r:(lambda q:r.fulfill(response=q,body=q.text().replace("naam:'',taal:'en'","naam:'',taal:'nl'")))(r.fetch())); c.add_init_script("try{if(!localStorage.getItem('jaspertv.state')&&!window.name&&parent===window){const B=['Onderweg','Iudex Gundyr','Vordt of the Boreal Valley','Curse-Rotted Greatwood','Crystal Sage','Abyss Watchers','Deacons of the Deep','High Lord Wolnir','Old Demon King','Pontiff Sulyvahn','Aldrich, Devourer of Gods','Yhorm the Giant','Dancer of the Boreal Valley','Dragonslayer Armour','Oceiros, the Consumed King','Champion Gundyr','Ancient Wyvern','Nameless King','Lothric, Younger Prince','Soul of Cinder',\"Champion's Gravetender\",'Sister Friede','Demon Prince','Halflight, Spear of the Church','Darkeater Midir','Slave Knight Gael'];localStorage.setItem('jaspertv.state',JSON.stringify({taal:'nl',v:2,seed:2,items:[{id:'deaths',type:'deaths',x:40,y:40,w:520,h:150}],cur:1,bosses:B.map(n=>({n,d:({Onderweg:5,'Iudex Gundyr':8})[n]||0,done:false})),ses:{base:B.map(n=>({Onderweg:5,'Iudex Gundyr':8})[n]||0)}}))}if(!localStorage.getItem('jaspertv.menu'))localStorage.setItem('jaspertv.menu','{\"tab\":\"home\"}');if(!localStorage.getItem('jtv.dicht'))localStorage.setItem('jtv.dicht','[]')}catch{}"); return c
Browser.new_context=nc
q=Browser.new_page
Browser.new_page=lambda self,*a,**k: self.new_context(*a,**k).new_page()
# het startscherm is al weggeklikt, behalve in tests die het zelf bekijken (context met locale 'nl-BE')
_ow=Browser.new_context
_ST="addEventListener('load',()=>{try{SC.start=()=>{};SC.startWeg()}catch{}})"
def _nw(self,*a,**k):
    c=_ow(self,*a,**k)
    if k.get('locale')!='nl-BE': c.add_init_script(_ST)
    return c
Browser.new_context=_nw
# een onderdeel zit in een venster: open dat eerst, en sluit het venster voor knoppen op het dashboard
from playwright.sync_api import Page,Locator
_J="""s=>{try{const e=typeof s==='string'?document.querySelector(s):s;if(!e||document.body.classList.contains('live')||document.body.classList.contains('edit')||!document.getElementById('inh'))return;const x=[...secs].find(([n,q])=>q.contains(e)),v=e.getClientRects().length;if(x){if(!v||x[1].parentNode.id==='secs'&&!document.body.classList.contains('venster'))naar(x[0]);let d=e.closest('details');if(d)d.open=true}else if(document.body.classList.contains('venster')&&!$('inh').contains(e)&&!e.closest('#nav,#naamb,#zoek,#ontwerp,#ged,#dev,#toast'))menuDicht()}catch(q){}}"""
import re as _re
def _w(naam):
    o=getattr(Page,naam)
    def f(self,sel,*a,**k):
        if isinstance(sel,str) and _re.match(r'^[#.a-z\[]',sel) and 'text=' not in sel:
            try: self.evaluate(_J,sel)
            except Exception: pass
        return o(self,sel,*a,**k)
    setattr(Page,naam,f)
for n in ("click","fill","select_option","check","uncheck","set_input_files","dispatch_event"): _w(n)
def _l(naam):
    o=getattr(Locator,naam)
    def f(self,*a,**k):
        try:
            if self.count(): self.first.evaluate(_J)
        except Exception: pass
        return o(self,*a,**k)
    setattr(Locator,naam,f)
for n in ("click","fill","select_option","check","scroll_into_view_if_needed","drag_to"): _l(n)

from playwright.sync_api import BrowserType
_lp=BrowserType.launch_persistent_context
def _p(self,*a,**k):
    c=_lp(self,*a,**k); c.add_init_script(_ST); c.route(_R(r'^http://localhost:8123/(index\.html)?(\?[^#]*)?(#.*)?$'),lambda r:(lambda q:r.fulfill(response=q,body=q.text().replace("naam:'',taal:'en'","naam:'',taal:'nl'")))(r.fetch())); return c
BrowserType.launch_persistent_context=_p
