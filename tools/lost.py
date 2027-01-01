"""The opening with pictures that fail to arrive:  lost.py <url> <outdir>   (never = they never come, late = they come after 2.5 s)"""
import base64,json,subprocess,sys,tempfile,time,urllib.request,websocket,os
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'E:/Development/ClientHub/tools')
from shotguard import GPU,free_port,guard
U,O=sys.argv[1:3]; os.makedirs(O,exist_ok=True); F=['*/a/'+f for f in('mark.svg','stacked.svg','line.svg','emblem.webp','doors.jpg','w1.jpg','w2.jpg','w3.jpg')]
def run(v):
    port=free_port(); pr=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe","--headless=new",*GPU,"--mute-audio",f"--remote-debugging-port={port}","--remote-allow-origins=*",f"--user-data-dir={tempfile.mkdtemp()}","about:blank"],stdout=-3,stderr=-3); guard(pr,60); n=0; bad=[]
    try:
        for _ in range(60):
            try: tabs=json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json")); break
            except Exception: time.sleep(.2)
        ws=websocket.create_connection([t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl'],timeout=30)
        def c(m,**p):
            nonlocal n; n+=1; ws.send(json.dumps(dict(id=n,method=m,params=p)))
            while True:
                r=json.loads(ws.recv())
                if r.get('id')==n: return r.get('result',{})
                if r.get('method')=='Runtime.exceptionThrown': bad.append(r['params']['exceptionDetails'].get('exception',{}).get('description','?')[:120])
        for d in('Page','Runtime','Network'): c(d+'.enable')
        c('Emulation.setDeviceMetricsOverride',width=1440,height=900,deviceScaleFactor=1,mobile=False)
        if v!='all': c('Network.setBlockedURLs',urls=F)
        c('Page.navigate',url=U); time.sleep(2.5)
        if v=='late': c('Network.setBlockedURLs',urls=[])
        time.sleep(4)
        for k in(.3,.45,.6,.75,.985):
            c('Runtime.evaluate',expression=f"scrollTo({{top:(document.querySelector('.story').offsetHeight-innerHeight)*{k},behavior:'instant'}})"); time.sleep(1.6)
            open(f'{O}/{v}-{k}.jpg','wb').write(base64.b64decode(c('Page.captureScreenshot',format='jpeg',quality=75)['data']))
        return v,len(bad),sorted(set(bad))[:2]
    finally: pr.kill()
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(run,('all','late','never')): print(*r)
sys.stdout.flush(); os._exit(0)
