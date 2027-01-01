"""Walks the whole page at three sizes and lists every error and missing file:  look.py <url> <outdir>"""
import base64,json,subprocess,sys,tempfile,time,urllib.request,websocket,os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'E:/Development/ClientHub/tools')
from shotguard import GPU,free_port,guard
U,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True)
def run(v):
    name,w,h,m=v; port=free_port(); pr=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe","--headless=new",*GPU,"--mute-audio",f"--remote-debugging-port={port}","--remote-allow-origins=*",f"--user-data-dir={tempfile.mkdtemp()}","about:blank"],stdout=-3,stderr=-3); guard(pr,150); n=[0]; bad=[]; hosts=set()
    try:
        for _ in range(60):
            try: tabs=json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json")); break
            except Exception: time.sleep(.2)
        ws=websocket.create_connection([t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl'],timeout=60)
        def see(r):
            k,p=r.get('method'),r.get('params',{})
            if k=='Network.responseReceived':
                q=p['response']; hosts.add(q['url'].split('/')[2] if '//' in q['url'] else '')
                if q['status']>=400: bad.append(f"{q['status']} {q['url']}")
            elif k=='Runtime.exceptionThrown': bad.append('ERR '+json.dumps(p['exceptionDetails'])[:300])
            elif k=='Runtime.consoleAPICalled' and p['type']=='error': bad.append('CON '+json.dumps(p['args'])[:200])
            elif k=='Network.loadingFailed' and not p.get('canceled'): bad.append('FAIL '+p.get('errorText',''))
        def c(meth,**p):
            n[0]+=1; ws.send(json.dumps(dict(id=n[0],method=meth,params=p)))
            while True:
                r=json.loads(ws.recv())
                if r.get('id')==n[0]: return r.get('result',{})
                see(r)
        js=lambda x:c('Runtime.evaluate',expression=x,returnByValue=True,awaitPromise=True)['result'].get('value')
        def shot(k): open(f'{O}/{name}-{k}.jpg','wb').write(base64.b64decode(c('Page.captureScreenshot',format='jpeg',quality=85)['data']))
        for d in('Page','Runtime','Network'): c(d+'.enable')
        c('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=m)
        if m: c('Emulation.setTouchEmulationEnabled',enabled=True)
        c('Page.navigate',url=U); time.sleep(5); shot('0top')
        H=js('document.documentElement.scrollHeight'); y=0
        while y<H: y+=h*.6; js(f"scrollTo({{top:{y},behavior:'instant'}})"); time.sleep(.22)
        for i in('consulting','web','showpieces','video','songs','end'):
            js(f"document.getElementById('{i}').scrollIntoView({{behavior:'instant'}})"); time.sleep(2.2); shot(i)
        js("document.getElementById('songs').scrollIntoView({behavior:'instant'})"); js("document.querySelector('.room .crate li button').click()"); time.sleep(5); shot('songs-playing')
        js("(()=>{const s=document.querySelector('.story').offsetHeight;scrollTo({top:(s-innerHeight)*.985,behavior:'instant'})})()"); time.sleep(4); shot('name')
        return name,sorted(set(bad)),sorted(hosts),js('document.documentElement.scrollWidth-innerWidth')
    finally: pr.kill()
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(run,[('desk',1440,900,False),('wide',3440,1440,False),('phone',390,844,True)]): print(*r,sep='\n  ')
sys.stdout.flush(); os._exit(0)
