#!/usr/bin/env python3
"""Prüft im Emulator den Umstieg 3.13 (GitHub) -> Direkt 3.14 -> Play bzw. 3.13 -> Play, mit Touren, Foto, Karten und echter GPS-Aufzeichnung.
Aufruf: test.py ueber-direkt|direkt-play|bilder   (apks/: alt.apk, direkt.apk, play.apk)"""
import base64, io, json, os, re, subprocess, sys, time, traceback, urllib.request
import websocket
from PIL import Image
A = 'de.hitzler.tourwerk'; OUT = 'out'; os.makedirs(OUT, exist_ok=True); fehler = []
def adb(*a, **k): return subprocess.run(['adb', *a], capture_output=True, text=True, errors='replace', timeout=k.get('t', 90)).stdout
def sh(c): return adb('shell', c)
def ok(name, wert):
    print(('OK     ' if wert else 'FEHLER ') + name, flush=True)
    if not wert: fehler.append(name)
def bild(n):
    d = subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout; open(f'{OUT}/{n}.png', 'wb').write(d)
    try:  # Bild zusätzlich ins Protokoll, dort lässt es sich ohne Download der Artefakte lesen; Store-Bilder in voller Größe
        b = Image.open(io.BytesIO(d)).convert('RGB'); o = io.BytesIO()
        if not n.startswith('s'): b = b.resize((360, b.height * 360 // b.width))
        b.save(o, 'JPEG', quality=90 if n.startswith('s') else 60); print(f'BILD {n} {base64.b64encode(o.getvalue()).decode()}', flush=True)
    except Exception as e: print('Bild fehlt', n, e)

class Seite:
    """Spricht mit der WebView (auf google_apis-Emulatoren ist ihr Debug-Anschluss offen)."""
    def __init__(s):
        for _ in range(60):
            pid = sh(f'pidof {A}').strip()
            if pid and f'webview_devtools_remote_{pid}' in sh('cat /proc/net/unix'):
                adb('forward', 'tcp:9222', f'localabstract:webview_devtools_remote_{pid}')
                try:
                    t = [x for x in json.load(urllib.request.urlopen('http://localhost:9222/json', timeout=5)) if x['type'] == 'page' and 'appassets' in x['url']]
                    s.ws = websocket.create_connection(t[0]['webSocketDebuggerUrl'], suppress_origin=True, timeout=40); s.n = 0; return
                except Exception as e: print('warte', e)
            time.sleep(1)
        raise SystemExit('WebView nicht erreichbar')
    def js(s, c):
        s.n += 1; s.ws.send(json.dumps({'id': s.n, 'method': 'Runtime.evaluate', 'params': {'expression': c, 'returnByValue': True, 'awaitPromise': True}}))
        while True:
            r = json.loads(s.ws.recv())
            if r.get('id') == s.n: return r['result'].get('result', {}).get('value', r['result'].get('exceptionDetails'))
    def warte(s, c, sek=30):
        for _ in range(sek):
            if s.js(c) is True: return True
            time.sleep(1)
        return False

def start(kalt=True):
    if kalt: sh(f'am force-stop {A}'); time.sleep(1)
    sh(f'am start -W -n {A}/.MainActivity'); p = Seite(); p.warte("typeof TOURS!=='undefined'&&document.readyState==='complete'"); time.sleep(3); return p
def version(): return re.findall(r'version(?:Name|Code)=(\S+)', sh(f'dumpsys package {A}'))[:2]
def install(f):
    sh('input keyevent HOME'); time.sleep(1)  # Android 17 öffnet eine App nach dem Update von selbst wieder, wenn sie gerade vorn war
    r = subprocess.run(['adb', 'install', '-r', f'apks/{f}.apk'], capture_output=True, text=True); ok(f'{f}.apk installiert ({r.stdout.strip()[-60:]}{r.stderr.strip()[-200:]})', 'Success' in r.stdout)
def geh(n, lat=48.8370, lon=10.0930):
    for i in range(n):
        subprocess.run(['adb', 'emu', 'geo', 'fix', f'{lon + i * 0.0002:.6f}', f'{lat + i * 0.0001:.6f}', str(430 + i)], capture_output=True); time.sleep(1.2)
OFFEN = "['intro','onb','upd','move','fb','done','dlg'].filter(i=>{const e=document.getElementById(i);return e&&!e.hidden&&e.style.display!=='none'&&e.innerHTML}).join()"
WEG = "introHide();setTimeout(()=>{onbDone();document.getElementById('move')&&($('#move').hidden=true)},900);1"
STAND = """(async()=>{const h=async b=>b?[...new Uint8Array(await crypto.subtle.digest('SHA-256',await new Response(b).arrayBuffer()))].slice(0,8).join():null;
 const ids=[...new Set(TOURS.flatMap(t=>t.photos||[]))],f={};for(const i of ids)f[i]=await h(await idbGet('photos',i));
 return JSON.stringify({touren:TOURS.map(t=>JSON.stringify(t)).sort(),fotos:f,karte:await h(await idbGet('tiles','test/1/1/1')),regionen:LS.get('regions',[]),
 name:cfg.name,ziel:cfg.goal,schluessel:cfg.key,sport:S.sport,stil:S.base,stimme:LS.get('voice'),ring:LS.get('ringmode'),onb:LS.get('onb')})})()"""
DEMO = """(async()=>{const cv=document.createElement('canvas');cv.width=1280;cv.height=960;const x=cv.getContext('2d');x.fillStyle='#284';x.fillRect(0,0,1280,960);x.fillStyle='#fc6';x.fillRect(200,200,500,300);
 const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.8));await idbPut('photos','ptest1',b);await idbPut('tiles','test/1/1/1',b);
 const mk=(id,n,sp,tage,la,lo,k)=>{const c=[],t=[];const st=Date.now()-tage*864e5;for(let i=0;i<k;i++){const w=i/k*6.283;c.push(r5([la+Math.sin(w)*.021+Math.sin(w*5)*.0022,lo+Math.cos(w)*.031+Math.cos(w*4)*.003,520+Math.sin(w*2)*70+Math.sin(w*7)*9]));t.push(st+i*22000)}
  const s=stats(c);return saveTour({id,date:st,name:n,kind:'rec',sport:sp,coords:c,times:t,dist:s.dist,dur:(t[k-1]-st)/1000*.9,el:(t[k-1]-st)/1000,asc:s.asc,desc:s.desc,vmax:s.dist/(k*22)*1.7,photos:n==='Runde am Albtrauf'?['ptest1']:[],note:'Notiz mit Ümlaut & <Zeichen>',place:'Schwäbische Alb'})};
 mk(1766000000001,'Runde am Albtrauf','hike',1,48.79,10.02,400);mk(1766000000002,'Feierabendrunde','bike',2,48.86,10.11,260);mk(1766000000003,'Lauf am Kocher','run',5,48.83,10.08,150);
 LS.set('regions',[{id:5,name:'Test-Region',style:'dark',b:[48.7,9.9,48.9,10.2],z:12,tiles:9,km:400,date:1766000000000}]);return 1})()"""

def grund():
    global sdk
    adb('root'); time.sleep(3); adb('wait-for-device'); sdk = int(sh('getprop ro.build.version.sdk'))
    print('Android', sh('getprop ro.build.version.release').strip(), '· API', sdk)
    for s in ('window', 'transition'): sh(f'settings put global {s}_animation_scale 0')
    sh('settings put secure location_mode 3')
def rechte():
    for r in ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'ACTIVITY_RECOGNITION'] + (['POST_NOTIFICATIONS'] if sdk >= 33 else []): sh(f'pm grant {A} android.permission.{r}')

def umzug(weg):
    install('alt'); rechte(); print(version()); p = start(); p.js(WEG); time.sleep(2); bild('1-alt')
    p.js(DEMO)
    p.js("""LS.set('name','Test Ä');LS.set('goal',42);LS.set('orskey','eigener-testschluessel');LS.set('base','topo');LS.set('sport','bike');LS.set('voice',false);LS.set('ringmode','km');LS.set('intro',true);LS.set('autoupd',false);1""")
    # die WebView schreibt Einstellungen erst nach einigen Sekunden auf die Platte
    time.sleep(8); sh('input keyevent HOME'); time.sleep(4); p.ws.close(); p = start(); p.js(WEG); time.sleep(2)
    # echte Aufzeichnung über den Android-Dienst
    p.js('setTab("rec");recStart();1'); geh(18)
    for i in range(8):  # GPS im Emulator braucht manchmal länger bis zur ersten Position
        if (p.js('rec.pts.length') or 0) > 5: break
        geh(8, 48.8370 + (i + 1) * 0.001)
    print('  Punkte', p.js('rec.pts.length'), p.js('TW.fixCount()')); ok('3.13 zeichnet auf', (p.js('rec.pts.length') or 0) > 5); bild('2-alt-aufnahme')
    p.js('recStop();1'); time.sleep(4); p.js('dlgClose()'); time.sleep(6); p.js("$('#done').hidden=true;1"); ok('3.13: vier Touren', p.js('TOURS.length') == 4)
    vor = json.loads(p.js(STAND)); print('vorher', {k: (len(v) if k == 'touren' else v) for k, v in vor.items()})
    ok('Ausgangsstand vollständig', len(vor['touren']) == 4 and all(vor['fotos'].values()) and len(vor['fotos']) == 1 and bool(vor['karte']) and vor['ziel'] == 42)
    # eine zweite Aufnahme läuft noch, während das Update kommt
    p.js('recStart();1'); geh(14, 48.9); p.js('draftSave();1'); offen = p.js('rec.pts.length'); print('  offene Aufnahme', offen); ok('offene Aufnahme hat Punkte', (offen or 0) > 5); time.sleep(3); p.ws.close()
    install_und_pruefe(weg, vor, offen)

def install_und_pruefe(weg, vor, offen):
    if weg == 'ueber-direkt':
        install('direkt'); vor = pruefe('direkt', True, vor, offen, True); install('play'); pruefe('play', False, vor, 0, False)
    else:
        install('play'); pruefe('play', False, vor, offen, True)
    r = sh(f'dumpsys package {A}').split('requested permissions:')[1].split('User 0')[0]
    ok('play: keine Update-Berechtigungen', not re.search('REQUEST_INSTALL|SYSTEM_ALERT|FULL_SCREEN', r))

def pruefe(name, u, vor, offen, erster):
    time.sleep(3); p = start(); print(name, version())
    ok(f'{name}: Versionscode', version()[0] == ('44' if u else '103014'))
    p.js('introHide();1'); time.sleep(3); f = p.js(OFFEN); print('  Fenster', f)
    if erster:
        ok(f'{name}: Neuigkeiten erscheinen', 'onb' in f); t = p.js("$('#onb').innerText"); print('  ', t); bild(f'{name}-neuigkeiten')
        ok(f'{name}: Neuigkeiten passen', ('zieht um' in t.lower()) == u and ('jetzt über google play' in t.lower()) != u and p.js('ONBS.length') == 1)
    else: ok(f'{name}: keine doppelten Neuigkeiten', 'onb' not in f)
    if offen:
        d = p.js("$('#dlg').innerText") or ''; print('  Dialog', d); ok(f'{name}: unterbrochene Aufnahme angeboten', 'unterbrochene aufnahme' in d.lower()); p.js('onbDone();1'); time.sleep(1); bild(f'{name}-unterbrochen')
        ok(f'{name}: Umzugshinweis wartet auf den Dialog', p.js("$('#move').hidden") is True)
        p.js("$('#dlgOk').click();1"); time.sleep(2); n = p.js("Math.max(...TOURS.filter(t=>t.coords[0][0]>48.89).map(t=>t.coords.length))"); print('  gerettet', n, 'von', offen); ok(f'{name}: unterbrochene Aufnahme gerettet', n is not None and n >= offen)
    p.js('onbDone();1'); time.sleep(3); f = p.js(OFFEN); ok(f'{name}: Umzugshinweis {"erscheint" if u else "erscheint nicht"} ({f})', ('move' in f) == u); bild(f'{name}-danach')
    nach = json.loads(p.js(STAND)); alt = set(vor['touren'])
    ok(f'{name}: alle Touren unverändert', alt <= set(nach['touren']) and len(nach['touren']) == len(vor['touren']) + bool(offen))
    for k in vor:
        if k != 'touren': ok(f'{name}: {k} erhalten', nach[k] == vor[k])
    ok(f'{name}: Berechtigungen erhalten', 'android.permission.ACCESS_FINE_LOCATION: granted=true' in sh(f'dumpsys package {A}'))
    ok(f'{name}: Schrittzähler-Auftrag da', bool(re.search(A + r'/\.StepJob', sh('dumpsys jobscheduler'))))
    ok(f'{name}: Selbst-Update {"da" if u else "weg"}', p.js('!!U') is u)
    if u:
        l = p.js('U.playLink()'); print('  Link', l); ok(f'{name}: Play-Link', bool(re.fullmatch(r'https://play\.google\.com/apps/internaltest/(\d{19}|PLAYLINK)', l)))
        ok(f'{name}: Erinnerung geplant', A + '.UMZUG' in sh('dumpsys alarm')); p.js("$('#mvSent').click();1"); time.sleep(1)
        ok(f'{name}: Adresse geschickt merkt sich', p.js('U.moveSent()') is True); ok(f'{name}: Erinnerung aus', not re.search(r'RTC_WAKEUP.*\n.*' + re.escape(A) + r'\.UMZUG', sh('dumpsys alarm')))
        p.js("onBack()"); ok(f'{name}: Zurück schließt den Hinweis', p.js("$('#move').hidden") is True)
    p.js("setTab('settings');1"); time.sleep(1); t = p.js("$('#page').innerText"); ok(f'{name}: Einstellungen passen', all((x in t.lower()) == u for x in ('umzug in den play store', 'nach updates suchen')) and ('über google play' in t.lower()) != u and 'datenschutz' in t.lower())
    p.js("[...document.querySelectorAll('#page h2')].find(e=>/updates/i.test(e.textContent)).scrollIntoView();1"); time.sleep(1); bild(f'{name}-einstellungen')
    # neue Aufzeichnung, auch bei ausgeschaltetem Bildschirm
    n = p.js('TOURS.length'); p.js('setTab("rec");recStart();1'); geh(8, 48.8); a = p.js('TW.fixCount()'); sh('input keyevent 223'); geh(10, 48.81); sh('input keyevent 224'); sh('wm dismiss-keyguard'); time.sleep(3); b = p.js('TW.fixCount()'); print('  Positionen', a, b)
    ok(f'{name}: Aufzeichnung läuft bei ausgeschaltetem Bildschirm weiter', (b or 0) >= (a or 0) + 5); ok(f'{name}: Vordergrunddienst', 'TrackService' in sh(f'dumpsys activity services {A}'))
    p.js('recStop();1'); time.sleep(3); p.js('dlgClose()'); time.sleep(6); p.js("$('#done').hidden=true;1"); ok(f'{name}: neue Tour gespeichert', p.js('TOURS.length') == n + 1); p.js("setTab('home');1"); time.sleep(2); bild(f'{name}-start')
    vor = json.loads(p.js(STAND)); p.ws.close()
    p = start(); p.js('introHide();1'); time.sleep(5); ok(f'{name}: zweiter Start ohne Fenster', p.js(OFFEN) == ''); ok(f'{name}: Touren nach Neustart da', p.js('TOURS.length') == len(vor['touren'])); p.ws.close()
    return vor

def bilder():
    """Bilder für den Store-Eintrag, mit Beispieldaten."""
    sh('wm size 1080x2160'); sh('settings put global sysui_demo_allowed 1'); install('play'); rechte(); sh('cmd uimode night yes'); geh(3, 48.80, 10.02); p = start(); p.js(WEG); time.sleep(2); p.js(DEMO); p.js("LS.set('goal',50);LS.set('intro',false);1"); p.ws.close(); p = start(); time.sleep(5)
    p.js("$('#toast').classList.remove('on');setTab('home');1"); time.sleep(8); bild('s1-home')
    p.js("setTab('tours');openTour(1766000000001);1"); time.sleep(12); bild('s2-tour')
    p.js("setTab('home');setTab('tacho');1"); geh(8, 48.80, 10.02); bild('s3-tacho')
    p.js("setTab('rec');recStart();1"); geh(16, 48.80, 10.02); time.sleep(4); bild('s4-aufnahme'); p.js("recStop();1"); time.sleep(3); p.js("dlgClose()"); time.sleep(5); p.js("$('#done').hidden=true;delTour(TOURS[0].id);1")
    p.js("setTab('profile');1"); time.sleep(8); bild('s5-profil'); p.js("setTab('settings');1"); time.sleep(3); bild('s6-einstellungen')

def protokoll():
    print('\n'.join([l for l in sh('logcat -d').splitlines() if re.search(A + '|FATAL', l)][-60:]))
grund(); sh('logcat -c')
try:
    bilder() if sys.argv[1] == 'bilder' else umzug(sys.argv[1])
except BaseException:
    traceback.print_exc(); bild('abbruch'); protokoll(); fehler.append('Abbruch')
log = sh('logcat -d'); abst = re.findall(r'FATAL EXCEPTION.*\n.*Process: ' + re.escape(A) + r'.*\n.*', log)
ok('keine Abstürze', not abst); print('\n'.join(abst[:10]))
print('ERGEBNIS', 'alles in Ordnung' if not fehler else f'{len(fehler)} Fehler: ' + '; '.join(fehler)); sys.exit(bool(fehler))
