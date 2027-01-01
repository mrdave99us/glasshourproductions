"""Checks the section addresses the way a visitor meets them:  urls.py <origin, or 'dist'> <outdir>
'dist' serves dist/ the way the public host does (/x is x.html, anything unknown is 404.html)."""
import base64,json,subprocess,sys,tempfile,threading,time,urllib.request,websocket,os,http.server,functools
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'E:/Development/ClientHub/tools')
from shotguard import GPU,free_port,guard
O=sys.argv[2]; os.makedirs(O,exist_ok=True); B=sys.argv[1].rstrip('/')
if B=='dist':
    class S(http.server.SimpleHTTPRequestHandler):
        def log_message(s,*a): pass
        def send_head(s):
            p=s.path.split('?')[0]; f='dist'+p
            if p!='/' and not p.endswith('/') and not os.path.exists(f) and os.path.exists(f+'.html'): s.path=p+'.html'
            elif not os.path.isfile(f) and p!='/' and not (p.endswith('/') and os.path.exists(f+'index.html')):
                b=open('dist/404.html','rb'); s.send_response(404); s.send_header('Content-Type','text/html'); s.end_headers(); return b
            return super().send_head()
    q=free_port(); srv=http.server.ThreadingHTTPServer(('127.0.0.1',q),functools.partial(S,directory='dist')); threading.Thread(target=srv.serve_forever,daemon=True).start(); B=f'http://127.0.0.1:{q}'
P=dict(consulting='consulting',web='web-design',showpieces='showpieces',video='graphics-video',songs='songwriting',end='start-a-project')
def run(v):
    name,w,h=v; port=free_port(); pr=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe","--headless=new",*GPU,"--mute-audio",f"--remote-debugging-port={port}","--remote-allow-origins=*",f"--user-data-dir={tempfile.mkdtemp()}","about:blank"],stdout=-3,stderr=-3); guard(pr,110); n=0; out=[]; bad=[]
    try:
        for _ in range(60):
            try: tabs=json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json")); break
            except Exception: time.sleep(.2)
        ws=websocket.create_connection([t for t in tabs if t['type']=='page'][0]['webSocketDebuggerUrl'],timeout=60)
        def c(m,**p):
            nonlocal n; n+=1; ws.send(json.dumps(dict(id=n,method=m,params=p)))
            while True:
                r=json.loads(ws.recv())
                if r.get('id')==n: return r.get('result',{})
                if r.get('method')=='Network.responseReceived' and r['params']['response']['status']>=400: bad.append(r['params']['response']['url'])
                if r.get('method')=='Runtime.exceptionThrown': bad.append(json.dumps(r['params'])[:300])
        js=lambda x:c('Runtime.evaluate',expression=x,returnByValue=True)['result'].get('value')
        for d in('Page','Runtime','Network'): c(d+'.enable')
        c('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=w<600)
        st=lambda i:js(f"[location.pathname+location.hash,document.title,Math.round(document.getElementById('{i}').getBoundingClientRect().top)]")
        def ok(what,got,path,near=True):
            good=got and got[0]=='/'+path and (not near or abs(got[2])<=3); out.append(('pass ' if good else 'FAIL ')+what+' '+str(got))
        for i,u in P.items():
            c('Page.navigate',url=f'{B}/{u}'); time.sleep(3.2); ok('open',st(i),u); open(f'{O}/{name}-{u}.jpg','wb').write(base64.b64decode(c('Page.captureScreenshot',format='jpeg',quality=80)['data']))
        c('Page.navigate',url=f'{B}/#web'); time.sleep(3.5); ok('old #web link',st('web'),'web-design')
        c('Page.navigate',url=f'{B}/Web-Design/'); time.sleep(3.5); ok('slash at the end',st('web'),'web-design')
        js('scrollBy({top:200,behavior:"instant"})'); time.sleep(.6); c('Page.reload'); time.sleep(3.5); ok('reload keeps the place',st('web'),'web-design',False)
        c('Page.navigate',url=f'{B}/'); time.sleep(3); ok('front',st('top'),'')
        for i,u in P.items(): js(f"document.querySelector('.nav a[data-to={i}]').click()"); time.sleep(1.8); ok('menu',st(i),u)
        js('history.back()'); time.sleep(1.2); ok('back',st('songs'),'songwriting'); js('history.back()'); time.sleep(1.2); ok('back',st('video'),'graphics-video'); js('history.forward()'); time.sleep(1.2); ok('forward',st('songs'),'songwriting')
        js("document.querySelector('.mark').click()"); time.sleep(1.5); ok('logo to the top',st('top'),'')
        js("document.getElementById('showpieces').scrollIntoView({behavior:'instant'})"); time.sleep(1); ok('scrolled there by hand',st('showpieces'),'showpieces')
        return name,out,[b for b in bad if not b.endswith('/Web-Design/')]
    finally: pr.kill()
with ThreadPoolExecutor(3) as ex:
    for nm,o,b in ex.map(run,[('desk',1440,900),('wide',3440,1440),('phone',390,844)]): print(nm,*o,'errors: '+str(b),sep='\n  ')
sys.stdout.flush(); os._exit(0)
