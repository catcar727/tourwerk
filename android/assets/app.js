'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[<&>"]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;','"':'&quot;'}[c]));
const LS={get(k,d){try{const v=localStorage.getItem('tw_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('tw_'+k,JSON.stringify(v));return true}catch(e){toast('Speicher voll – alte Touren löschen');return false}},del(k){try{localStorage.removeItem('tw_'+k)}catch(e){}}};
let _dlgRes=null;
/* Eigener Dialog statt prompt()/confirm(): liefert Text (bei Eingabe), true oder null (abgebrochen) */
function dlg(o){return new Promise(res=>{const e=$('#dlg');if(_dlgRes)_dlgRes(null);_dlgRes=res;
  e.innerHTML='<div class="dbox"><h3>'+esc(o.t)+'</h3>'+(o.msg?'<p>'+esc(o.msg)+'</p>':'')+(o.input!=null?'<input class="t" id="dlgIn" '+(o.num?'type="number" inputmode="decimal" ':'')+'value="'+esc(o.input)+'">':'')
   +'<div class="row"><button class="btn g f" id="dlgNo">'+esc(o.no||'Abbrechen')+'</button><button class="btn '+(o.danger?'d':'p')+' f" id="dlgOk">'+esc(o.ok||'OK')+'</button></div></div>';
  e.hidden=false;const fin=v=>{if(_dlgRes!==res)return;e.hidden=true;e.innerHTML='';_dlgRes=null;res(v)};
  $('#dlgNo').onclick=()=>fin(null);$('#dlgOk').onclick=()=>fin(o.input!=null?$('#dlgIn').value:true);
  e.onclick=ev=>{if(ev.target===e)fin(null)};
  const i=$('#dlgIn');if(i){i.onkeydown=ev=>{if(ev.key==='Enter')fin(i.value)};setTimeout(()=>{try{i.focus();i.select()}catch(x){}},80)}})}
function dlgClose(){if(!_dlgRes)return false;const r=_dlgRes;_dlgRes=null;$('#dlg').hidden=true;$('#dlg').innerHTML='';r(null);return true}
/* fetch mit Zeitlimit und verständlichen Fehlertexten */
function fx(url,opt,ms){const ac=new AbortController(),to=setTimeout(()=>ac.abort(),ms||15000);
  return fetch(url,Object.assign({},opt||{},{signal:ac.signal})).then(r=>{clearTimeout(to);return r},e=>{clearTimeout(to);throw new Error(e&&e.name==='AbortError'?'Zeitüberschreitung':'keine Verbindung')})}
let _tt;function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(_tt);_tt=setTimeout(()=>e.classList.remove('on'),3400)}

/* ---------- Icons ---------- */
const IC={
home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
tours:'<circle cx="6" cy="5.5" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.5 5.5H16a3.2 3.2 0 0 1 0 6.4H8a3.2 3.2 0 0 0 0 6.4h7.5"/>',
rec:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/>',
pic:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M3 18l6-5 4 3 3-2 5 4"/>',
speed:'<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 16.5l4-5"/><circle cx="12" cy="16.5" r=".9"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
off:'<path d="M2 8.5A15 15 0 0 1 22 8.5M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8"/><path d="M3 3l18 18"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
loc:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
share:'<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v7h14v-7"/>',
cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
pin:'<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
radius:'<circle cx="12" cy="12" r="9" stroke-dasharray="2.5 2.5"/><circle cx="12" cy="12" r="4.5"/>',
chev:'<path d="M6 9l6 6 6-6"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
send:'<path d="M3 11l18-8-8 18-2-8z"/>',
clock:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
dist:'<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
up:'<path d="M6 18L18 6M9 6h9v9"/>',
map:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
chevr:'<path d="M9 5l7 7-7 7"/>',
dl:'<path d="M12 4v11M7 10l5 5 5-5"/><path d="M5 20h14"/>'
};
const ic=(n,s)=>'<svg viewBox="0 0 24 24" width="'+(s||24)+'" height="'+(s||24)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>';

/* ---------- Konstanten ---------- */
const SPORTS={
  hike:{n:'Wandern',tn:'Wanderung',verb:'war wandern',i:'🥾',ors:'foot-hiking',v:1.2,bike:0,osm:'hiking|foot',list:'Wanderwege'},
  run:{n:'Laufen',tn:'Lauf',verb:'war laufen',i:'🏃',ors:'foot-walking',v:2.7,bike:0,osm:'hiking|foot|running',list:'Laufrouten'},
  bike:{n:'Fahrrad',tn:'Radtour',verb:'war Rad fahren',i:'🚲',ors:'cycling-regular',v:4.4,bike:1,osm:'bicycle',list:'Radrouten'},
  mtb:{n:'Mountainbike',tn:'MTB-Tour',verb:'war mountainbiken',i:'🚵',ors:'cycling-mountain',v:3.6,bike:1,osm:'mtb|bicycle',list:'MTB-Routen'},
  road:{n:'Rennrad',tn:'Rennradtour',verb:'war Rennrad fahren',i:'🏁',ors:'cycling-road',v:6.5,bike:1,osm:'bicycle',list:'Radrouten'}
};
const LEG={'foot-hiking':'hike','cycling-regular':'bike','cycling-mountain':'mtb','cycling-road':'road'};
const spk=k=>SPORTS[k]?k:(LEG[k]||'hike'),SP=k=>SPORTS[spk(k)];
const STYLES={
  dark:{n:'Dunkel',u:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',max:19,att:'© OpenStreetMap',cache:'osm',cls:'dk'},
  osm:{n:'Standard',u:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',max:19,att:'© OpenStreetMap'},
  topo:{n:'Topo',u:'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',max:17,s:'abc',att:'© OpenTopoMap, © OpenStreetMap'},
  cyc:{n:'Rad',u:'https://{s}.tile-cyclosm.openstreetmap.fr/cyclosm/{z}/{x}/{y}.png',max:20,s:'abc',att:'© CyclOSM, © OpenStreetMap'},
  sat:{n:'Satellit',u:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',max:19,att:'© Esri, Maxar, Earthstar Geographics'}
};
const ARROWS=['←','→','↰','↱','↖','↗','↑','⟳','⟳','↶','⚑','●','↖','↗'];
const NET={iwn:'International',nwn:'Fernweg',rwn:'Regional',lwn:'Lokal',icn:'International',ncn:'Fernradweg',rcn:'Regional',lcn:'Lokal'};

const S={tab:'home',sport:spk(LS.get('sport','hike')),base:LS.get('base','dark'),view:'list',lm:'near',radius:LS.get('radius',30),lenF:'all',
  wps:[],route:null,meta:null,busy:false,err:'',showSteps:false,follow:false,sh:'half',pos:null,_pc:0,
  offline:LS.get('offline',false),offSel:false,live:false,pv:'main',photoFor:null};
const cfg={key:LS.get('orskey',''),name:LS.get('name','Chris'),goal:LS.get('goal',20)};
/* Eingebauter Schlüssel für die Routenplanung: wird nur beim Bauen eingesetzt (steht nicht im Repo). Ein eigener Schlüssel in den Einstellungen hat Vorrang. */
const ORS_DEFAULT='';
const orsKey=()=>cfg.key||ORS_DEFAULT;
let voiceOn=LS.get('voice',true);

/* ---------- Hilfsfunktionen ---------- */
const R2D=Math.PI/180;
function hv(a,b){const dLa=(b[0]-a[0])*R2D,dLo=(b[1]-a[1])*R2D;const x=Math.sin(dLa/2)**2+Math.cos(a[0]*R2D)*Math.cos(b[0]*R2D)*Math.sin(dLo/2)**2;return 12742000*Math.asin(Math.sqrt(x))}
function projSeg(p,a,b){const k=Math.cos(p[0]*R2D),R=111320;const ax=(a[1]-p[1])*k*R,ay=(a[0]-p[0])*R,bx=(b[1]-p[1])*k*R,by=(b[0]-p[0])*R;const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=l2?-(ax*dx+ay*dy)/l2:0;t=Math.max(0,Math.min(1,t));return{d:Math.hypot(ax+t*dx,ay+t*dy),t}}
function stats(c){const cum=[0];let asc=0,desc=0,ref=c.length?(c[0][2]||0):0;for(let i=1;i<c.length;i++){cum.push(cum[i-1]+hv(c[i-1],c[i]));const e=c[i][2]||0,d=e-ref;if(d>=3){asc+=d;ref=e}else if(d<=-3){desc-=d;ref=e}}return{cum,dist:cum[cum.length-1]||0,asc,desc}}
const nf=(v,d)=>v.toLocaleString('de-DE',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmtD=m=>m<1000?Math.max(10,Math.round(m/10)*10)+' m':nf(m/1000,1)+' km';
const fmtKm=m=>nf(m/1000,1);
const fmtT=s=>{s=Math.round(s||0);const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+'h '+m+'m':m+'m'};
const fmtClock=s=>{s=Math.floor(s);return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const kmhS=ms=>nf(ms*3.6,1);
const fmtPace=s=>{if(!isFinite(s)||s<=0||s>5999)return '–:––';s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const paceOf=ms=>ms>0.3?fmtPace(1000/ms):'–:––';
const r5=c=>[+(+c[0]).toFixed(5),+(+c[1]).toFixed(5),+((c[2]||0).toFixed(1))];
function thin(c,maxN){if(c.length<=maxN)return c;const st=stats(c),step=st.dist/maxN,out=[c[0]];let last=0;for(let i=1;i<c.length-1;i++)if(st.cum[i]-last>=step){out.push(c[i]);last=st.cum[i]}out.push(c[c.length-1]);return out}
function mkRoute(o){const st=stats(o.coords),s=spk(o.sport),r=Object.assign({steps:[]},o);r.sport=s;r.cum=st.cum;if(r.dist==null)r.dist=st.dist;if(r.asc==null)r.asc=st.asc;if(r.desc==null)r.desc=st.desc;if(r.dur==null)r.dur=r.dist/SPORTS[s].v;return r}
function diff(r){const s=spk(r.sport),km=(r.dist||0)/1000,a=r.asc||0,b=SPORTS[s].bike;const sc=b?km/3.5+a/150:km+a/100,th=s==='run'?[6,14]:b?[8,20]:[8,18];return sc<th[0]?['Leicht','e']:sc<th[1]?['Mittel','m']:['Schwer','h']}
const weekStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getTime()};
function defName(s){return SP(s).tn+' am '+new Date().toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'})}
function parseLen(s){const m=String(s||'').replace(',','.').match(/\d+(\.\d+)?/);return m?+m[0]*1000:null}

/* ---------- IndexedDB: Kacheln, Fotos, Touren, Entwurf ---------- */
let _db;function db(){return _db||(_db=new Promise((res,rej)=>{const r=indexedDB.open('tourwerk',3);r.onupgradeneeded=()=>{const d=r.result;['tiles','photos','tours','kv'].forEach(n=>{if(!d.objectStoreNames.contains(n))d.createObjectStore(n)})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
const idb=(st,mode,fn)=>db().then(d=>new Promise(res=>{const t=d.transaction(st,mode),q=fn(t.objectStore(st));t.oncomplete=()=>res(q?(q.result===undefined?null:q.result):true);t.onerror=t.onabort=()=>res(null)})).catch(()=>null);
const idbGet=(s,k)=>idb(s,'readonly',o=>o.get(k));
const idbPut=(s,k,v)=>idb(s,'readwrite',o=>o.put(v,k));
const idbDel=(s,keys)=>idb(s,'readwrite',o=>{keys.forEach(k=>o.delete(k))});
const idbCount=s=>idb(s,'readonly',o=>o.count());
const idbClear=s=>idb(s,'readwrite',o=>o.clear());

/* Angesehene Kartenausschnitte automatisch merken (bis AUTOMAX Kacheln), damit sie später auch ohne Netz da sind */
const AUTOMAX=8000;let tileN=Infinity;idbCount('tiles').then(n=>{tileN=n||0});
const autoCache=()=>LS.get('autocache',true)&&tileN<AUTOMAX;
const CachedLayer=L.TileLayer.extend({
  initialize(style){const st=STYLES[style];this._st=st.cache||style;L.TileLayer.prototype.initialize.call(this,st.u,{maxZoom:19,maxNativeZoom:st.max,subdomains:st.s||'abc',attribution:st.att,className:st.cls||''})},
  createTile(c,done){
    const img=document.createElement('img');img.alt='';img.setAttribute('role','presentation');
    const key=this._st+'/'+c.z+'/'+c.x+'/'+c.y,url=this.getTileUrl(c);
    idbGet('tiles',key).then(b=>{
      if(b){const u=URL.createObjectURL(b);img.onload=()=>{URL.revokeObjectURL(u);done(null,img)};img.onerror=e=>done(e,img);img.src=u}
      else if(S.offline)setTimeout(()=>done(new Error('offline'),img),0);
      else{
        const direct=()=>{img.onload=()=>done(null,img);img.onerror=e=>done(e,img);img.src=url};
        if(!autoCache()){direct();return}
        fx(url,null,15000).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(bl=>{tileN++;idbPut('tiles',key,bl);const u=URL.createObjectURL(bl);img.onload=()=>{URL.revokeObjectURL(u);done(null,img)};img.onerror=e=>done(e,img);img.src=u}).catch(direct);
      }
    });
    return img;
  }
});
const OVP=['https://overpass-api.de/api/interpreter','https://overpass.private.coffee/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'];let ovpI=0;
async function overpass(q){
  let last=null;
  for(let k=0;k<OVP.length;k++){
    const i=(ovpI+k)%OVP.length;
    try{const r=await fx(OVP[i],{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'data='+encodeURIComponent(q)},15000);
      if(!r.ok){last=new Error('Overpass '+r.status);continue}
      const j=await r.json();ovpI=i;return j}
    catch(e){last=e}
  }
  throw new Error(last&&/^Overpass (5|429)/.test(last.message)?'Kartenserver überlastet':(last&&last.message)||'keine Verbindung');
}
/* ---------- Karte ---------- */
const map=L.map('map',{zoomControl:false}).setView(LS.get('view',[48.78,9.18]),LS.get('zoom',11));
map.attributionControl.setPrefix(false);
let baseLayer;
function setBase(k){if(baseLayer)map.removeLayer(baseLayer);S.base=k;baseLayer=new CachedLayer(k).addTo(map);LS.set('base',k)}
setBase(STYLES[S.base]?S.base:'dark');
map.on('moveend',()=>{const c=map.getCenter();LS.set('view',[+c.lat.toFixed(5),+c.lng.toFixed(5)]);LS.set('zoom',map.getZoom());schedPOI();schedNear();if(S.offSel)dlEstimate()});
map.on('dragstart',()=>{S.follow=false;$('#f_loc').classList.remove('on')});
map.on('popupclose',()=>{S._pc=Date.now()});
const poiGroup=L.layerGroup().addTo(map),wpGroup=L.layerGroup().addTo(map);
const casing=L.polyline([],{color:'#000',weight:9,opacity:.75,lineJoin:'round'}).addTo(map);
const line=L.polyline([],{color:'#ffffff',weight:4.5,lineJoin:'round'}).addTo(map);
const recLine=L.polyline([],{color:'#5fd38a',weight:4.5,lineJoin:'round'}).addTo(map);
let hovMk=null,posMk=null,posAcc=null;

/* ---------- GPS ---------- */
let _ge=0;
const geo={id:null,subs:new Set(),
  nat(){return NATIVE&&svc.n>0}, // Android-Dienst liefert die Positionen (läuft auch bei gesperrtem Bildschirm)
  sync(){const want=this.subs.size>0&&!this.nat();
    if(want&&this.id==null&&navigator.geolocation)this.id=navigator.geolocation.watchPosition(p=>this.emit(p),e=>{if(e.code!==3&&Date.now()-_ge>30000){_ge=Date.now();toast('GPS: '+(['','Zugriff verweigert','nicht verfügbar'][e.code]||e.message))}},{enableHighAccuracy:true,maximumAge:1000,timeout:30000});
    else if(!want&&this.id!=null){navigator.geolocation.clearWatch(this.id);this.id=null}},
  emit(p){updatePos(p);this.subs.forEach(f=>f(p))},
  start(cb){if(!NATIVE&&!navigator.geolocation){toast('Kein GPS verfügbar (HTTPS nötig)');return false}this.subs.add(cb);this.sync();return true},
  stop(cb){this.subs.delete(cb);this.sync()}};
/* Vordergrunddienst der Android-Hülle: mode 0 = nur Ortung (Navigation), 1 = Aufnahme fortsetzen, 2 = neue Aufnahme */
const svc={n:0,on(mode){this.n++;if(NATIVE)try{TW.track(true,mode||0)}catch(e){}geo.sync()},off(){this.n=Math.max(0,this.n-1);if(!this.n&&NATIVE)try{TW.track(false,0)}catch(e){}geo.sync()}};
const fixPos=a=>({coords:{latitude:a[1],longitude:a[2],altitude:a[3],accuracy:a[4],speed:a[5],heading:a[6],altitudeAccuracy:a[8],baro:a[9]},timestamp:a[7]});
/* Holt alle Positionen nach, die der Dienst gesammelt hat, während die Oberfläche pausiert war */
function drainFix(all){
  if(!NATIVE)return;let got=0;
  for(;;){let arr;try{arr=JSON.parse(TW.fixes(rec.seq))}catch(e){break}
    if(!arr||!arr.length)break;
    for(let i=0;i<arr.length;i++){const a=arr[i];rec.seq=a[0];if(all||i<arr.length-1||arr.length>=5000)recCb(fixPos(a),true);else geo.emit(fixPos(a))}
    got+=arr.length;if(arr.length<5000)break}
  if(got>1){recLine.setLatLngs(rec.pts.map(p=>[p[0],p[1]]));if(rec.st!=='idle')draftSave()}
}
window.onFix=a=>{if(!geo.nat())return;
  if(rec.st!=='idle'){if(a[0]<=rec.seq)return;if(a[0]>rec.seq+1){drainFix();return}rec.seq=a[0]}
  geo.emit(fixPos(a))};
function updatePos(p){
  const ll=[p.coords.latitude,p.coords.longitude];S.pos=ll;
  if(!posMk){posMk=L.marker(ll,{icon:L.divIcon({className:'',html:'<div class="me"></div>',iconSize:[20,20],iconAnchor:[10,10]}),interactive:false,zIndexOffset:1000}).addTo(map);posAcc=L.circle(ll,{radius:p.coords.accuracy,color:'#fff',weight:1,fillOpacity:.08,interactive:false}).addTo(map)}
  else{posMk.setLatLng(ll);posAcc.setLatLng(ll).setRadius(p.coords.accuracy)}
  if(S.follow&&!isPage())map.setView(ll,Math.max(map.getZoom(),16),{animate:true});
}
const NATIVE=!!window.TW; /* APK: Brücke zur Android-Hülle */
const U=window.U||null; /* nur Direkt-Fassung: Selbst-Update und Umzugshinweis; bei Google Play null */
/* Bildschirm wach halten: bei Navigation und im Tacho immer, bei der Aufnahme nur wenn eingestellt */
const wl={cur:false,lock:null,on(){this.sync()},off(){this.sync()},
  sync(){const w=nav.on||S.tab==='tacho'||(rec.st!=='idle'&&LS.get('keepon',false));if(w===this.cur)return;this.cur=w;
    if(NATIVE){try{TW.keepOn(w)}catch(e){}return}
    if(w)this.req();else if(this.lock){this.lock.release().catch(()=>{});this.lock=null}},
  async req(){try{if(this.cur&&'wakeLock' in navigator&&!this.lock){this.lock=await navigator.wakeLock.request('screen');this.lock.addEventListener('release',()=>{this.lock=null})}}catch(e){}}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wl.req();if(NATIVE&&rec.st!=='idle')drainFix()}else if(rec.st!=='idle')draftSave()});
function locate(silent){
  if(!navigator.geolocation){if(!silent)toast('Kein GPS verfügbar (HTTPS nötig)');return}
  if(!silent)toast('Suche Standort …');
  navigator.geolocation.getCurrentPosition(p=>{updatePos(p);if(!silent){S.follow=true;$('#f_loc').classList.add('on')}map.setView([p.coords.latitude,p.coords.longitude],Math.max(map.getZoom(),silent?12:15));if(isPage())render()},e=>{if(!silent)toast('Standort nicht verfügbar')},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}

/* ---------- Schritte (Schrittzähler des Handys über die Android-Hülle) ---------- */
const stepc={b:0,_n:0,s:[],
  tot(){try{return NATIVE?+TW.stepsTotal():0}catch(e){return 0}},
  get n(){return rec.st!=='idle'?Math.max(0,this.tot()-this.b):this._n},
  start(){this.b=this.tot();this._n=0;this.s=[]},
  resume(n){this.b=this.tot()-(n||0);this.s=[]},
  stop(){this._n=Math.max(0,this.tot()-this.b);return this._n},
  cad(){const n=this.n,t=Date.now(),s=this.s;s.push([t,n]);while(s.length>1&&t-s[0][0]>20000)s.shift();const a=s[0];return t-a[0]>=8000?Math.round((n-a[1])/((t-a[0])/60000)):0}};
/* Health Connect (Android 14+): Schritte von Handy UND Smartwatch, von Android bereits ohne Doppelzählung zusammengeführt */
const HC={on:LS.get('hc',false),today:null,week:null,t:0,cb:{},k:0,
  state(){try{return NATIVE&&TW.hcState?TW.hcState():0}catch(e){return 0}}, // 0 nicht verfügbar, 1 nicht erlaubt, 2 erlaubt
  ok(){return this.on&&this.state()===2},
  q(from,to){return new Promise(res=>{if(!this.ok()){res(null);return}const id='h'+(++this.k);this.cb[id]=res;setTimeout(()=>{if(this.cb[id]){delete this.cb[id];res(null)}},6000);try{TW.hcSteps(from,to,id)}catch(e){delete this.cb[id];res(null)}})},
  async refresh(force){if(!this.ok()||(!force&&Date.now()-this.t<60000))return;this.t=Date.now();
    const d0=new Date();d0.setHours(0,0,0,0);const now=Date.now(),a=await this.q(d0.getTime(),now),b=await this.q(weekStart(now),now);
    if(a!=null)this.today=a;if(b!=null)this.week=b;if(S.tab==='home'&&!page.hidden&&(a!=null||b!=null)){const e=document.querySelector('#page .steps');if(e)e.outerHTML=stepsHome()}},
  /* Schritte einer Tour: der höhere Wert aus Handy-Zähler und Health Connect, nie die Summe */
  async tour(t){if(!this.ok()||!t||t.kind!=='rec')return;const end=t.date+(t.el||t.dur||0)*1000,v=await this.q(t.date,end);
    patchTour(t.id,x=>{if(v!=null&&v>(x.stepCount||0))x.stepCount=v;if(Date.now()-end>3*36e5)delete x.hcTry;else x.hcTry=1})}};
window.onHc=(id,v)=>{const f=HC.cb[id];if(f){delete HC.cb[id];f(v<0?null:v)}};
window.onHcPerm=()=>{if(HC.on&&HC.state()!==2){HC.on=false;LS.set('hc',false);toast('Health Connect wurde nicht erlaubt')}else if(HC.on){toast('Health Connect verbunden');HC.refresh(true)}render()};
const fmtSteps=n=>Math.round(n||0).toLocaleString('de-DE');
function stepsHome(){
  let today=0,week=0,src='Schrittzähler des Handys';if(NATIVE)try{today=TW.stepsToday();week=TW.stepsWeek()}catch(e){}
  if(HC.ok()){HC.refresh();if(HC.today!=null||HC.week!=null){if(HC.today!=null)today=HC.today;if(HC.week!=null)week=HC.week;src='Health Connect · Handy und Smartwatch'}}
  return '<div class="steps"><div><i>schritte heute</i><b id="h_steps">'+fmtSteps(today)+'</b></div><div><i>diese woche</i><b>'+fmtSteps(week)+'</b></div><small>'+src+'</small></div>';
}

/* ---------- Touren-Speicher ---------- */
let TOURS=[]; // im Speicher; dauerhaft in IndexedDB (Store „tours“, eine Tour pro Eintrag)
const tours=()=>TOURS,realTours=tours;
const findTour=id=>TOURS.find(x=>x.id==id);
const tPut=t=>idbPut('tours',t.id,t).then(ok=>{if(!ok)toast('Tour konnte nicht gespeichert werden');return ok});
function saveTour(t){t.id=t.id||Date.now();t.date=t.date||t.id;const i=TOURS.findIndex(x=>x.id==t.id);if(i>=0)TOURS[i]=t;else TOURS.unshift(t);TOURS.sort((a,b)=>b.date-a.date);tPut(t);return t}
function patchTour(id,f){const t=findTour(id);if(!t)return;f(t);tPut(t);return t}
function delTour(id){const t=findTour(id);if(!t)return;if(t.photos&&t.photos.length)idbDel('photos',t.photos);TOURS=TOURS.filter(x=>x.id!=id);idbDel('tours',[t.id])}
/* Lädt die Touren; übernimmt einmalig die Touren aus dem alten Browser-Speicher (bis Version 3.6) */
async function loadTours(){
  let a=await idb('tours','readonly',o=>o.getAll());const dbOk=Array.isArray(a);a=dbOk?a:[];
  const old=LS.get('tours',null);
  if(Array.isArray(old)&&old.length){
    const have=new Set(a.map(t=>t.id)),add=old.filter(t=>t&&t.id&&!have.has(t.id));
    const ok=dbOk&&await idb('tours','readwrite',o=>{add.forEach(t=>o.put(t,t.id))});
    a=a.concat(add);if(ok)LS.del('tours'); // alter Speicher wird erst nach erfolgreicher Übernahme geleert
  }
  TOURS=a.sort((x,y)=>y.date-x.date);
}
const done=()=>tours().filter(t=>t.kind!=='plan');
async function placeName(ll){try{const r=await fx('https://nominatim.openstreetmap.org/reverse?format=json&zoom=10&accept-language=de&lat='+ll[0]+'&lon='+ll[1],null,10000);const j=await r.json(),a=j.address||{};return [a.city||a.town||a.village||a.municipality||a.county,a.country].filter(Boolean).join(', ')}catch(e){return ''}}

/* ---------- Fotos ---------- */
const purl={};
async function photoURL(id){if(purl[id])return purl[id];const b=await idbGet('photos',id);if(!b)return '';return purl[id]=URL.createObjectURL(b)}
function loadPhotos(root){root.querySelectorAll('img[data-photo]').forEach(im=>photoURL(im.dataset.photo).then(u=>{if(u)im.src=u}))}
async function shrink(file){const bm=await createImageBitmap(file),k=Math.min(1,1280/Math.max(bm.width,bm.height)),cv=document.createElement('canvas');cv.width=Math.round(bm.width*k);cv.height=Math.round(bm.height*k);cv.getContext('2d').drawImage(bm,0,0,cv.width,cv.height);return new Promise(r=>cv.toBlob(r,'image/jpeg',.8))}
const photoHandler=async e=>{
  const fs=[...e.target.files];e.target.value='';if(!fs.length)return;const ids=[];
  for(const f of fs){try{const b=await shrink(f),id='p'+Date.now()+Math.random().toString(36).slice(2,6);if(await idbPut('photos',id,b))ids.push(id)}catch(err){toast('Foto konnte nicht gelesen werden')}}
  if(!ids.length)return;
  if(S.photoFor==='rec'){rec.photos.push(...ids);toast(ids.length+' Foto(s) zur Aufnahme')}
  else{patchTour(S.photoFor,t=>{t.photos=(t.photos||[]).concat(ids)});toast('Foto hinzugefügt');render()}
};
$('#photoin').onchange=photoHandler;$('#photocam').onchange=photoHandler;
function addPhoto(target,cam){S.photoFor=target;$(cam?'#photocam':'#photoin').click()}

/* ---------- Streckenbild ---------- */
function drawTrack(cv,c){
  const w=cv.clientWidth,h=cv.clientHeight,dpr=devicePixelRatio||1;if(!w||!h)return;cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  x.fillStyle='#050505';x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(255,255,255,.05)';x.lineWidth=1;for(let i=24;i<w;i+=24){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let i=24;i<h;i+=24){x.beginPath();x.moveTo(0,i);x.lineTo(w,i);x.stroke()}
  if(!c||c.length<2)return;
  const k=Math.cos(c[0][0]*R2D);let a=1e9,b=-1e9,d=1e9,e=-1e9;c.forEach(p=>{const X=p[1]*k;a=Math.min(a,X);b=Math.max(b,X);d=Math.min(d,p[0]);e=Math.max(e,p[0])});
  const pad=Math.max(10,Math.min(w,h)*.14),sc=Math.min((w-2*pad)/((b-a)||1e-9),(h-2*pad)/((e-d)||1e-9)),ox=(w-(b-a)*sc)/2,oy=(h-(e-d)*sc)/2;
  const P=p=>[ox+(p[1]*k-a)*sc,h-oy-(p[0]-d)*sc];
  x.lineJoin='round';x.lineCap='round';x.beginPath();c.forEach((p,i)=>{const q=P(p);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])});x.strokeStyle='#fff';x.lineWidth=Math.max(1.6,w/150);x.stroke();
  const s=P(c[0]),r=Math.max(5,w/45);x.beginPath();x.arc(s[0],s[1],r,0,7);x.fillStyle='#000';x.fill();x.strokeStyle='#5fd38a';x.lineWidth=1.5;x.stroke();
  const z=P(c[c.length-1]);x.beginPath();x.arc(z[0],z[1],Math.max(2.5,r*.45),0,7);x.fillStyle='#fff';x.fill();
}
function paintThumbs(root){root.querySelectorAll('canvas[data-thumb]').forEach(cv=>{const t=findTour(cv.dataset.thumb);drawTrack(cv,t&&t.coords)})}

/* ---------- Routenanzeige & Planung ---------- */
function mkIcon(cls,lab){return L.divIcon({className:'',html:'<div class="'+cls+'">'+lab+'</div>',iconSize:[28,28],iconAnchor:[14,14]})}
function drawWps(){
  wpGroup.clearLayers();if(!(S.tab==='tours'&&S.view==='plan'))return;
  S.wps.forEach((w,i)=>{
    const last=i===S.wps.length-1&&i>0;
    const m=L.marker([w.lat,w.lng],{draggable:true,icon:mkIcon(i===0?'wp s':last?'wp z':'wp',i===0?'A':last?'B':i)}).addTo(wpGroup);
    m.on('dragend',()=>{const p=m.getLatLng();w.lat=p.lat;w.lng=p.lng;changed()});
    const b=document.createElement('button');b.className='btn sm';b.textContent='Punkt entfernen';b.onclick=()=>{S.wps.splice(i,1);map.closePopup();changed()};
    m.bindPopup(b,{closeButton:false});
  });
}
function drawRoute(fit){
  const r=S.route||(nav.on&&nav.r),pts=r?r.coords.map(c=>[c[0],c[1]]):[];
  casing.setLatLngs(pts);line.setLatLngs(pts);
  if(fit&&pts.length>1)setTimeout(()=>map.fitBounds(line.getBounds(),{paddingTopLeft:[30,90],paddingBottomRight:[30,Math.round(innerHeight*.55)]}),30);
}
let _rt=0,_seq=0;
function changed(){
  drawWps();clearTimeout(_rt);S.err='';
  if(S.wps.length<2){_seq++;S.route=null;S.busy=false;drawRoute();renderSheet();return}
  S.busy=true;renderSheet();_rt=setTimeout(calcRoute,350);
}
async function calcRoute(){
  if(!orsKey()){S.busy=false;S.err='Für die Routenplanung fehlt noch der kostenlose Schlüssel. Du holst ihn in den Einstellungen über „Schlüssel holen“ (heigit.org) und trägst ihn dort ein.';renderSheet();return}
  const my=++_seq;
  try{
    const r=await fx('https://api.heigit.org/openrouteservice/v2/directions/'+SP(S.sport).ors+'/geojson',{method:'POST',headers:{'Authorization':orsKey(),'Content-Type':'application/json','Accept':'application/geo+json'},body:JSON.stringify({coordinates:S.wps.map(w=>[+w.lng.toFixed(6),+w.lat.toFixed(6)]),elevation:true,instructions:true,language:'de',units:'m'})},20000);
    const j=await r.json().catch(()=>({}));
    if(my!==_seq)return;
    if(!r.ok)throw new Error(!cfg.key&&[401,403,429].includes(r.status)?'Der eingebaute Schlüssel ist gerade ausgeschöpft oder gesperrt. Trag in den Einstellungen einen eigenen ein („Schlüssel holen“).':(j.error&&(j.error.message||j.error))||('Fehler '+r.status));
    const f=j.features[0],p=f.properties,c=f.geometry.coordinates.map(x=>[x[1],x[0],x[2]==null?0:x[2]]);
    const first=!line.getLatLngs().length;
    S.route=mkRoute({kind:'plan',sport:S.sport,coords:c,dist:p.summary.distance,dur:p.summary.duration,asc:p.ascent,desc:p.descent,
      steps:p.segments.flatMap(sg=>sg.steps.map(s=>({text:s.instruction,dist:s.distance,i:s.way_points[0],type:s.type})))});
    if(S.route.asc==null||S.route.desc==null){const st=stats(c);S.route.asc=st.asc;S.route.desc=st.desc}
    S.busy=false;drawRoute(first);renderSheet();
  }catch(e){if(my!==_seq)return;S.busy=false;S.err='Routing fehlgeschlagen: '+(e.message||e);renderSheet()}
}
function drawElev(){
  const cv=$('#elev'),r=S.route;if(!cv||!r)return;
  const c=r.coords,cum=r.cum,tot=cum[cum.length-1]||1,w=cv.clientWidth,h=cv.clientHeight,dpr=devicePixelRatio||1;if(!w)return;
  cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  let mn=Infinity,mx=-Infinity;c.forEach(p=>{mn=Math.min(mn,p[2]||0);mx=Math.max(mx,p[2]||0)});
  if(mx-mn<20){const m=(mx+mn)/2;mn=m-10;mx=m+10}
  const L0=38,T=8,B=16,pw=w-L0-6,ph=h-T-B,X=d=>L0+d/tot*pw,Y=e=>T+ph-((e||0)-mn)/(mx-mn)*ph;
  const g=x.createLinearGradient(0,T,0,T+ph);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.beginPath();x.moveTo(X(0),T+ph);c.forEach((p,i)=>x.lineTo(X(cum[i]),Y(p[2])));x.lineTo(X(tot),T+ph);x.closePath();x.fillStyle=g;x.fill();
  x.beginPath();c.forEach((p,i)=>i?x.lineTo(X(cum[i]),Y(p[2])):x.moveTo(X(0),Y(p[2])));x.strokeStyle='#fff';x.lineWidth=1.5;x.stroke();
  x.fillStyle='#8a8a8a';x.font='10px sans-serif';x.fillText(Math.round(mx)+' m',0,T+8);x.fillText(Math.round(mn)+' m',0,T+ph);x.fillText('0',L0,h-3);x.textAlign='right';x.fillText(fmtKm(tot)+' km',w-6,h-3);
  const mv=ev=>{
    const rc=cv.getBoundingClientRect(),d=Math.max(0,Math.min(tot,(ev.clientX-rc.left-L0)/pw*tot));
    let lo=0,hi=cum.length-1;while(lo<hi){const m=(lo+hi)>>1;cum[m]<d?lo=m+1:hi=m}
    const p=c[lo],j=Math.max(0,lo-8),dd=cum[lo]-cum[j],gr=dd>5?((p[2]||0)-(c[j][2]||0))/dd*100:0;
    $('#elevinfo').textContent=fmtKm(cum[lo])+' km · '+Math.round(p[2]||0)+' m · Steigung '+gr.toFixed(0)+' %';
    if(!hovMk)hovMk=L.marker([p[0],p[1]],{icon:L.divIcon({className:'',html:'<div class="hov"></div>',iconSize:[14,14],iconAnchor:[7,7]}),interactive:false}).addTo(map);else hovMk.setLatLng([p[0],p[1]]);
  };
  cv.onpointerdown=ev=>{cv.setPointerCapture(ev.pointerId);mv(ev)};cv.onpointermove=ev=>{if(ev.buttons||ev.pointerType==='touch')mv(ev)};
  cv.onpointerup=()=>{if(hovMk){map.removeLayer(hovMk);hovMk=null}};
}
map.on('click',e=>{
  if(S.tab!=='tours'||S.view!=='plan'||Date.now()-S._pc<300)return;
  S.wps.push({lat:e.latlng.lat,lng:e.latlng.lng});changed();
});
function planNew(target){
  S.tab='tours';S.view='plan';S.meta=null;S.route=null;S.err='';S.sh='half';
  S.wps=target?(S.pos?[{lat:S.pos[0],lng:S.pos[1]},target]:[target]):[];
  render();changed();
  if(!target)toast('Tippe auf die Karte, um Start und Ziel zu setzen');
}
function showDetail(r,fit){S.tab='tours';S.view='detail';S.route=r;S.wps=[];S.showSteps=false;S.sh='half';render();drawRoute(fit!==false)}
function closeRoute(){S.view='list';S.route=null;S.wps=[];S.meta=null;hideHov();drawRoute();render()}
function hideHov(){if(hovMk){map.removeLayer(hovMk);hovMk=null}}
async function savePlan(){
  const r=S.route;if(!r)return;
  const nm=await dlg({t:'Name der Tour',input:(S.meta&&S.meta.name)||defName(S.sport),ok:'Speichern'});if(nm===null)return;
  const t=saveTour({id:S.meta&&S.meta.id,date:S.meta&&S.meta.date,name:nm||defName(S.sport),kind:'plan',sport:S.sport,wps:S.wps.map(w=>({lat:+w.lat.toFixed(6),lng:+w.lng.toFixed(6)})),coords:r.coords.map(r5),dist:r.dist,dur:r.dur,asc:r.asc,desc:r.desc,steps:r.steps});
  if(t){toast('Tour gespeichert');showDetail(mkRoute(t),false)}
}
function openTour(id){const t=findTour(id);if(t)showDetail(mkRoute(t))}

/* ---------- Touren in der Nähe (OpenStreetMap) ---------- */
const near={c:null,sport:null,radius:null,items:[],loading:false,err:'',stale:0,retry:0};
function needNear(){const c=map.getCenter();return !near.c||near.sport!==S.sport||near.radius!==S.radius||hv(near.c,[c.lat,c.lng])>S.radius*333}
let _nt=0;function schedNear(){clearTimeout(_nt);if((S.tab==='tours'&&S.view==='list'&&S.lm==='near')||S.tab==='home')_nt=setTimeout(()=>loadNear(),1200)}
async function loadNear(force){
  if(S.offline||(!force&&!needNear()))return;
  const c=map.getCenter(),cc=[c.lat,c.lng],sp=S.sport,rad=S.radius;
  Object.assign(near,{c:cc,sport:sp,radius:rad,loading:true,err:'',stale:0});refreshNear();
  try{
    // Rechteck statt Umkreis: für die Server deutlich leichter; der Umkreis wird danach hier gefiltert
    const dLa=rad/111.32,dLo=rad/(111.32*Math.cos(c.lat*R2D)),bb=[c.lat-dLa,c.lng-dLo,c.lat+dLa,c.lng+dLo].map(v=>v.toFixed(4)).join(',');
    const j=await overpass('[out:json][timeout:20];relation["type"="route"]["route"~"^('+SPORTS[sp].osm+')$"]["name"]('+bb+');out tags center 120;');
    if(near.c!==cc)return;
    near.items=j.elements.filter(e=>e.center).map(e=>({id:e.id,name:e.tags.name,tags:e.tags,c:[e.center.lat,e.center.lon],d:hv(cc,[e.center.lat,e.center.lon]),len:parseLen(e.tags.distance)})).filter(n=>n.d<=rad*1000).sort((a,b)=>a.d-b.d).slice(0,80);
    near.retry=0;LS.set('nearc',{sport:sp,c:cc,radius:rad,t:Date.now(),items:near.items});
  }catch(e){
    if(near.c!==cc)return;
    const k=LS.get('nearc',null);
    if(k&&k.sport===sp&&Array.isArray(k.items)&&hv(k.c,cc)<Math.max(rad,k.radius)*1000){near.items=k.items.map(n=>Object.assign({},n,{d:hv(cc,n.c)})).sort((a,b)=>a.d-b.d);near.stale=k.t}
    else{near.err='Touren konnten nicht geladen werden ('+(e.message||e)+')';near.items=[]}
    if(near.retry<2){near.retry++;setTimeout(()=>{if(near.c===cc&&(near.err||near.stale))loadNear(true)},12000*near.retry)}
  }
  near.loading=false;refreshNear();
}
function refreshNear(){if(S.tab==='tours'&&S.view==='list'&&S.lm==='near')renderSheet();else if(S.tab==='home'&&!isPage.busy)renderPage()}
function nearFiltered(){return near.items.filter(n=>S.lenF==='all'||n.len==null||(S.lenF==='s'?n.len<10000:S.lenF==='m'?n.len>=10000&&n.len<=25000:n.len>25000))}
function chain(ways){
  const segs=ways.filter(w=>w.geometry&&w.geometry.length>1).map(w=>w.geometry.map(g=>[g.lat,g.lon,0]));if(!segs.length)return [];
  let out=segs.shift();
  while(segs.length){
    const e=out[out.length-1],s0=out[0];let best=0,bd=1e12,mode=0;
    segs.forEach((s,i)=>{[[hv(e,s[0]),0],[hv(e,s[s.length-1]),1],[hv(s0,s[s.length-1]),2],[hv(s0,s[0]),3]].forEach(([d,m])=>{if(d<bd){bd=d;best=i;mode=m}})});
    const s=segs.splice(best,1)[0];if(bd>3000)continue;
    if(mode===0)out=out.concat(s.slice(1));else if(mode===1)out=out.concat(s.reverse().slice(1));else if(mode===2)out=s.concat(out.slice(1));else out=s.reverse().concat(out.slice(1));
  }
  return out;
}
async function addEle(c){
  const pts=thin(c,1900);if(!orsKey()||pts.length<2)return pts;
  try{const r=await fx('https://api.heigit.org/openelevationservice/v0/line',{method:'POST',headers:{'Authorization':orsKey(),'Content-Type':'application/json'},body:JSON.stringify({format_in:'geojson',format_out:'geojson',geometry:{type:'LineString',coordinates:pts.map(p=>[+(+p[1]).toFixed(6),+(+p[0]).toFixed(6)])}})},20000);
    if(!r.ok)throw 0;const j=await r.json();return j.geometry.coordinates.map(x=>[x[1],x[0],x[2]||0])}catch(e){return pts}
}
async function openNear(id){
  const n=near.items.find(x=>x.id==id);if(!n)return;toast('Lade „'+n.name+'“ …');
  try{
    const j=await overpass('[out:json][timeout:30];relation('+id+');way(r);out geom;');
    let c=chain(j.elements);if(c.length<2)throw new Error('Keine Geometrie');
    c=(await addEle(c)).map(r5);
    const r=mkRoute({kind:'osm',osmId:id,name:n.name,sport:S.sport,coords:c,net:n.tags.network,from:n.tags.from,to:n.tags.to});
    showDetail(r);
  }catch(e){toast('Tour konnte nicht geladen werden: '+(e.message||e))}
}

/* ---------- POIs auf der Karte ---------- */
const POIT=[['tourism','viewpoint','👁','Aussichtspunkt'],['historic','castle','🏰','Burg'],['historic','ruins','🏚','Ruine'],['man_made','tower','🗼','Aussichtsturm'],['natural','peak','⛰','Gipfel'],['amenity','drinking_water','💧','Trinkwasser'],['amenity','shelter','🛖','Schutzhütte'],['tourism','alpine_hut','🏠','Hütte']];
const poi={b:null,busy:false};let _pt=0;
function schedPOI(){clearTimeout(_pt);_pt=setTimeout(loadPOI,900)}
async function loadPOI(){
  if(isPage()||!['tours','rec'].includes(S.tab)||map.getZoom()<12||S.offline){poiGroup.clearLayers();poi.b=null;return}
  const vb=map.getBounds();if((poi.b&&poi.b.contains(vb))||poi.busy)return;
  const b=vb.pad(.3),bb=[b.getSouth(),b.getWest(),b.getNorth(),b.getEast()].map(v=>v.toFixed(4)).join(',');poi.busy=true;
  try{
    const j=await overpass('[out:json][timeout:20];(node["tourism"="viewpoint"]('+bb+');node["historic"~"^(castle|ruins)$"]["name"]('+bb+');node["man_made"="tower"]["tower:type"="observation"]('+bb+');node["natural"="peak"]["name"]('+bb+');node["amenity"~"^(drinking_water|shelter)$"]('+bb+');node["tourism"="alpine_hut"]('+bb+'););out 220;');
    poiGroup.clearLayers();const lab=map.getZoom()>=13;
    j.elements.forEach(e=>{
      const p=POIT.find(q=>e.tags[q[0]]===q[1])||POIT[0],nm=e.tags.name||p[3];
      const m=L.marker([e.lat,e.lon],{icon:L.divIcon({className:'',html:'<div class="poi"><span>'+p[2]+'</span>'+(lab&&e.tags.name?'<b>'+esc(e.tags.name)+'</b>':'')+'</div>',iconSize:[30,30],iconAnchor:[15,15]})}).addTo(poiGroup);
      m.bindPopup(()=>{const d=document.createElement('div');d.className='pp2';d.innerHTML='<b>'+p[2]+' '+esc(nm)+'</b><small>'+p[3]+(e.tags.ele?' · '+Math.round(e.tags.ele)+' m':'')+'</small>';
        const bt=document.createElement('button');bt.className='btn sm p';bt.style.marginTop='8px';
        if(S.tab==='tours'&&S.view==='plan'){bt.textContent='Als Wegpunkt';bt.onclick=()=>{S.wps.push({lat:e.lat,lng:e.lon});map.closePopup();changed()}}
        else{bt.textContent='Route hierher planen';bt.onclick=()=>{map.closePopup();planNew({lat:e.lat,lng:e.lon})}}
        d.appendChild(document.createElement('br'));d.appendChild(bt);return d},{closeButton:false});
    });
    poi.b=b;
  }catch(e){}
  poi.busy=false;
}

/* ---------- Navigation ---------- */
const nav={on:false,r:null,k:0,off:0,spoken:{},lastOff:0,remain:0,eta:''};
function say(t){if(!voiceOn)return;
  if(NATIVE){try{TW.say(String(t))}catch(e){}return} // WebView kann keine Web-Sprachausgabe → Android-Sprachausgabe
  if(!('speechSynthesis' in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';speechSynthesis.speak(u)}catch(e){}}
function sayStop(){if(NATIVE){try{TW.sayStop()}catch(e){}return}try{speechSynthesis.cancel()}catch(e){}}
function navStart(r){
  if(!r)return;if(!geo.start(navCb))return;svc.on(rec.st!=='idle'?1:0);
  Object.assign(nav,{on:true,r,k:0,off:0,spoken:{},lastOff:0,remain:r.dist,eta:''});S.follow=true;wl.sync();
  $('#nav').hidden=false;document.body.classList.add('navon');
  const s0=r.steps[0];say('Navigation gestartet. '+(s0?s0.text:'Folge der Route.'));
  $('#nv_i').textContent=s0?ARROWS[s0.type]||'↑':'↑';$('#nv_t').textContent=s0?s0.text:'Folge der Route';$('#nv_s').textContent='Warte auf GPS …';
}
function navStop(msg){
  if(!nav.on)return;nav.on=false;geo.stop(navCb);svc.off();wl.sync();$('#nav').hidden=true;document.body.classList.remove('navon');
  sayStop();if(msg){say(msg);toast(msg)}drawRoute();render();
}
function navCb(p){
  const r=nav.r;if(!nav.on||!r)return;
  const ll=[p.coords.latitude,p.coords.longitude],c=r.coords,cum=r.cum;
  let best=1e9,bk=nav.k,bt=0;
  const lo=Math.max(0,nav.k-3),hi=nav.off>2?c.length-2:Math.min(c.length-2,nav.k+300);
  for(let i=lo;i<=hi;i++){const q=projSeg(ll,c[i],c[i+1]);if(q.d<best){best=q.d;bk=i;bt=q.t}}
  const along=cum[bk]+bt*(cum[bk+1]-cum[bk]),remain=Math.max(0,(cum[cum.length-1]||0)-along);
  const spd=(r.dur&&r.dist)?r.dur/r.dist:1/SP(r.sport).v,etaS=new Date(Date.now()+remain*spd*1000).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  nav.remain=remain;nav.eta=etaS;
  if(best>Math.max(40,p.coords.accuracy)){
    nav.off++;
    if(nav.off>=2){$('#nv_i').textContent='⚠';$('#nv_t').textContent='Abseits der Route ('+fmtD(best)+')';$('#nv_s').textContent='Noch '+fmtD(remain)+' · Ankunft '+etaS;
      if(Date.now()-nav.lastOff>25000){nav.lastOff=Date.now();say('Du hast die Route verlassen.')}}
    return;
  }
  nav.off=0;nav.k=bk;
  if(remain<25){navStop('Ziel erreicht.');return}
  const steps=r.steps;let j=steps.findIndex(s=>s.i>bk);if(j<0&&steps.length)j=steps.length-1;
  if(j>=0){
    const s=steps[j],d=Math.max(0,cum[s.i]-along);
    $('#nv_i').textContent=ARROWS[s.type]||'↑';$('#nv_t').textContent=s.text;$('#nv_s').textContent='in '+fmtD(d)+' · noch '+fmtD(remain)+' · Ankunft '+etaS;
    if(d<=35&&!nav.spoken[j+'b']){nav.spoken[j+'a']=nav.spoken[j+'b']=1;say(s.text)}
    else if(d<=160&&d>35&&!nav.spoken[j+'a']){nav.spoken[j+'a']=1;say('In '+(Math.round(d/10)*10)+' Metern: '+s.text)}
  }else{$('#nv_i').textContent='↑';$('#nv_t').textContent='Folge der Route';$('#nv_s').textContent='noch '+fmtD(remain)+' · Ankunft '+etaS}
}

/* ---------- Aufzeichnung ---------- */
const rec={st:'idle',sport:'hike',pts:[],times:[],dist:0,asc:0,desc:0,ref:null,refB:false,altS:null,acc:0,t0:0,start:0,moving:0,lastT:0,q:null,max:0,kms:0,kmT0:0,lastKm:0,hrSum:0,hrN:0,photos:[],seq:0};
const recEl=()=>rec.acc+(rec.st==='run'?Date.now()-rec.t0:0);
function recStart(withNav){
  if(!geo.start(recCb))return;
  Object.assign(rec,{st:'idle',sport:'hike',pts:[],times:[],dist:0,asc:0,desc:0,ref:null,refB:false,altS:null,acc:0,t0:0,start:0,moving:0,lastT:0,q:null,max:0,kms:0,kmT0:0,lastKm:0,hrSum:0,hrN:0,photos:[],seq:0},{st:'run',sport:S.sport,t0:Date.now(),start:Date.now(),pts:[],times:[],photos:[]});
  recLine.setLatLngs([]);S.follow=true;S.sh='half';svc.on(2);wl.sync();
  stepc.start();
  if(withNav&&S.route)navStart(S.route);
  render();
}
/* Entwurf der laufenden Aufnahme: übersteht App-Neustart und Absturz */
function draftSave(){if(rec.st==='idle'||!rec.pts.length)return;
  idbPut('kv','draft',{st:rec.st,pts:rec.pts,times:rec.times,dist:rec.dist,asc:rec.asc,desc:rec.desc,ref:rec.ref,refB:rec.refB,altS:rec.altS,moving:rec.moving,sport:rec.sport,start:rec.start,max:rec.max,kms:rec.kms,kmT0:rec.kmT0,lastKm:rec.lastKm,photos:rec.photos,seq:rec.seq,steps:stepc.n})}
function recPause(){if(rec.st==='run'){rec.acc+=Date.now()-rec.t0;rec.st='pause';rec.lastT=0}else if(rec.st==='pause'){rec.t0=Date.now();rec.st='run'}draftSave();render()}
function showDone(t,fromList){
  const e=document.getElementById('done');if(!e||!t)return;const np=(t.photos||[]).length;
  e.hidden=false;e.innerHTML='<div class="dsh" data-act="noop"><small style="color:var(--mut)">'+(fromList?'Teilen':'Tour gespeichert')+'</small><h2>'+esc(t.name)+'</h2>'
   +'<div class="ds"><div><i>Distanz</i><b>'+fmtKm(t.dist||0)+' km</b></div><div><i>Zeit</i><b>'+fmtT(t.dur)+'</b></div><div><i>Ø</i><b>'+kmhS(t.dur?t.dist/t.dur:0)+'</b></div><div><i>Höhe</i><b>'+Math.round(t.asc||0)+' m</b></div></div>'
   +'<div class="row"><button class="btn p f" data-act="cardopen" data-id="'+t.id+'">'+ic('pic',20)+' Bild mit Tourdaten teilen</button></div>'
   +'<div class="row">'+(gpxOn()?'<button class="btn g f" data-act="share" data-id="'+t.id+'">'+ic('share',18)+' GPX teilen</button>':'')+''+(np?'<button class="btn g f" data-act="tshare" data-id="'+t.id+'">'+ic('cam',18)+' '+np+' Foto'+(np===1?'':'s')+' teilen</button>':(fromList?'<button class="btn g f" data-act="photo" data-cam="1" data-id="'+t.id+'">'+ic('cam',18)+' Foto aufnehmen</button>':''))+'</div>'
   +'<div class="row"><button class="btn g f" data-act="open" data-id="'+t.id+'">Tour ansehen</button><button class="btn g f" data-act="dclose">Fertig</button></div></div>';
}
const recTour=(el,stepN)=>({id:rec.start,date:rec.start,name:defName(rec.sport),kind:'rec',sport:rec.sport,coords:rec.pts.map(r5),times:rec.times.slice(),dist:rec.dist,dur:rec.moving||el/1000,el:el/1000,asc:rec.asc,desc:rec.desc,vmax:rec.max,hr:rec.hrN?Math.round(rec.hrSum/rec.hrN):null,photos:rec.photos.slice(),stepCount:stepN||undefined});
function recClear(){idbDel('kv',['draft']);LS.del('draft');if(NATIVE)try{TW.trackClear()}catch(e){}}
async function recStop(){
  if(rec.st==='idle')return;
  if(NATIVE)drainFix(true);
  const el=recEl(),stepN=stepc.stop();
  rec.st='idle';geo.stop(recCb);svc.off();navStop();wl.sync();
  if(rec.pts.length<2){recClear();toast('Zu wenige Punkte – nicht gespeichert');recLine.setLatLngs([]);render();return}
  // Erst speichern, dann nach dem Namen fragen: Abbrechen kann die Tour nicht mehr verwerfen
  const t=saveTour(recTour(el,stepN));
  idbPut('tours',t.id,t).then(ok=>{if(ok)recClear()});
  recLine.setLatLngs([]);S.route=null;drawRoute();setTab('home');
  placeName(t.coords[0]).then(pl=>{if(pl){patchTour(t.id,x=>{x.place=pl});if(S.tab==='home')renderPage()}});
  const nm=await dlg({t:'Tour gespeichert',msg:fmtKm(t.dist)+' km · '+fmtT(t.dur)+'. Wie soll sie heißen?',input:t.name,ok:'Übernehmen',no:'Name behalten'});
  if(nm&&nm.trim()&&nm.trim()!==t.name){patchTour(t.id,x=>{x.name=nm.trim()});render()}
  showDone(findTour(t.id)||t);
  HC.tour(findTour(t.id));
}
function recCb(p,quiet){
  if(rec.st!=='run')return;
  const c=p.coords;rec.q=c.accuracy;if(c.accuracy>35)return;
  // Höhe: GPS-Höhe glätten; Höhenmeter über Luftdruck (falls Sensor da), sonst über die geglättete GPS-Höhe mit größerer Schwelle
  if(c.altitude!=null)rec.altS=rec.altS==null?c.altitude:rec.altS+(c.altitude-rec.altS)*.25;
  const baro=c.baro!=null,hs=baro?c.baro:rec.altS,thr=baro?2:5;
  if(hs!=null){if(rec.ref==null||rec.refB!==baro){rec.ref=hs;rec.refB=baro}const d=hs-rec.ref;if(d>=thr){rec.asc+=d;rec.ref=hs}else if(d<=-thr){rec.desc-=d;rec.ref=hs}}
  const pt=[c.latitude,c.longitude,rec.altS],last=rec.pts[rec.pts.length-1];
  if(last){const d=hv(last,pt);if(d<4)return;rec.dist+=d;if(rec.lastT){const dt=(p.timestamp-rec.lastT)/1000;if(dt>0&&d/dt>.3)rec.moving+=dt}}
  rec.lastT=p.timestamp;
  if(Math.floor(rec.dist/1000)>rec.kms){rec.kms=Math.floor(rec.dist/1000);rec.lastKm=rec.moving-rec.kmT0;rec.kmT0=rec.moving}
  if(quiet&&c.speed!=null&&c.accuracy<=25&&c.speed<45&&c.speed>rec.max)rec.max=c.speed;
  rec.pts.push(pt);rec.times.push(p.timestamp);
  if(quiet)return;
  recLine.addLatLng([pt[0],pt[1]]);
  if(rec.pts.length%20===0)draftSave();
  updRec();
}
/* Beim Start: läuft der Dienst noch, geht die Aufnahme nahtlos weiter; sonst unterbrochene Aufnahme anbieten */
async function recRecover(){
  let d=await idbGet('kv','draft');
  if(!d){const o=LS.get('draft',null);if(o&&o.pts)d=Object.assign({steps:o.stepCount},o)} // Entwurf aus Version ≤ 3.6
  let act=false,cnt=0;if(NATIVE)try{act=TW.trackActive();cnt=TW.fixCount()}catch(e){}
  if((!d||!d.pts)&&cnt<10){if(act)try{TW.track(false,0)}catch(e){}recClear();return}
  d=d&&d.pts?d:{pts:[],times:[],sport:S.sport,start:0,photos:[]};
  Object.assign(rec,{st:'idle',sport:'hike',pts:[],times:[],dist:0,asc:0,desc:0,ref:null,refB:false,altS:null,acc:0,t0:0,start:0,moving:0,lastT:0,q:null,max:0,kms:0,kmT0:0,lastKm:0,hrSum:0,hrN:0,photos:[],seq:0},{st:act&&d.st==='pause'?'pause':'run',sport:spk(d.sport),pts:d.pts,times:d.times||[],dist:d.dist||0,asc:d.asc||0,desc:d.desc||0,ref:d.ref==null?null:d.ref,refB:!!d.refB,altS:d.altS==null?null:d.altS,
    moving:d.moving||0,max:d.max||0,kms:d.kms||0,kmT0:d.kmT0||0,lastKm:d.lastKm||0,photos:d.photos||[],seq:d.seq||0,start:d.start||Date.now(),t0:Date.now()});
  rec.acc=Math.max(0,Date.now()-rec.start);
  if(act){
    svc.on(1);geo.start(recCb);stepc.resume(d.steps);drainFix();
    recLine.setLatLngs(rec.pts.map(p=>[p[0],p[1]]));wl.sync();setTab('rec');toast('Aufnahme läuft weiter');return;
  }
  drainFix(true); // was der Dienst noch auf dem Gerät gesichert hat
  if(!d.start&&rec.times.length)rec.start=rec.times[0];
  const el=rec.times.length>1?rec.times[rec.times.length-1]-rec.times[0]:rec.moving*1000,n=rec.pts.length,tour=n>1?recTour(el,d.steps):null;
  Object.assign(rec,{st:'idle',sport:'hike',pts:[],times:[],dist:0,asc:0,desc:0,ref:null,refB:false,altS:null,acc:0,t0:0,start:0,moving:0,lastT:0,q:null,max:0,kms:0,kmT0:0,lastKm:0,hrSum:0,hrN:0,photos:[],seq:0});
  if(!tour){recClear();return}
  const ok=await dlg({t:'Unterbrochene Aufnahme',msg:fmtKm(tour.dist)+' km gefunden. Als Tour speichern?',ok:'Speichern',no:'Verwerfen'});
  if(ok){saveTour(tour);idbPut('tours',tour.id,tour).then(k=>{if(k)recClear()});toast('Tour gespeichert');render()}
  else{if(tour.photos.length)idbDel('photos',tour.photos);recClear()}
}
/* ---------- Tacho ---------- */
const T={on:false,sp:0,ts:0,q:null,aq:null,alt:null,heading:null,comp:null,grade:null,hr:null,hrT:0,bat:null,odo:0,buf:[],lastP:null,
  t0:0,max:0,mov:0,asc:0,desc:0,aref:null,lastT:0};
function tachoReset(){Object.assign(T,{t0:T.ts?Date.now():0,max:0,mov:0,asc:0,desc:0,aref:T.alt,odo:0,buf:[],lastT:0});T.lastP=null;updRec()}
function sunTimes(lat,lon,d){const r=Math.PI/180,JD=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate(),12)/864e5+2440587.5,n=Math.round(JD-2451545+0.0008),Js=n-lon/360,M=(357.5291+0.98560028*Js)%360,C=1.9148*Math.sin(M*r)+0.02*Math.sin(2*M*r)+0.0003*Math.sin(3*M*r),lam=(M+C+180+102.9372)%360,Jt=2451545+Js+0.0053*Math.sin(M*r)-0.0069*Math.sin(2*lam*r),dec=Math.asin(Math.sin(lam*r)*Math.sin(23.44*r)),cw=(Math.sin(-0.833*r)-Math.sin(lat*r)*Math.sin(dec))/(Math.cos(lat*r)*Math.cos(dec));if(cw<-1||cw>1)return null;const w=Math.acos(cw)/r,ms=J=>(J-2440587.5)*864e5;return{rise:ms(Jt-w/360),set:ms(Jt+w/360)}}
function onOri(e){let h=null;if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null)h=(360-e.alpha)%360;if(h!=null){const o=screen.orientation&&screen.orientation.angle||0;T.comp=(h+o)%360}}
function tachoCb(p){
  const c=p.coords,ll=[c.latitude,c.longitude];let v=c.speed;
  if(v==null||isNaN(v)){v=0;if(T.lastP){const dt=(p.timestamp-T.lastP.t)/1000;if(dt>0)v=hv(T.lastP.ll,ll)/dt}}
  if(c.accuracy<=60){T.sp=T.ts?T.sp*.4+v*.6:v;if(T.sp<.5)T.sp=0}
  if(!T.t0)T.t0=Date.now();
  T.ts=Date.now();T.q=c.accuracy;T.aq=c.altitudeAccuracy;
  if(c.accuracy<=25&&v<45&&T.sp>T.max)T.max=T.sp;
  if(T.lastT){const dt=(p.timestamp-T.lastT)/1000;if(dt>0&&dt<30&&T.sp>.5)T.mov+=dt}T.lastT=p.timestamp;
  if(rec.st==='run'&&c.accuracy<=25&&v<45&&v>rec.max)rec.max=v;
  if(c.heading!=null&&!isNaN(c.heading)&&T.sp>1)T.heading=c.heading;
  if(c.altitude!=null){T.alt=T.alt==null?c.altitude:T.alt*.7+c.altitude*.3;if(T.aref==null)T.aref=T.alt;const da=T.alt-T.aref;if(da>=3){T.asc+=da;T.aref=T.alt}else if(da<=-3){T.desc-=da;T.aref=T.alt}}
  if(T.lastP){const d=hv(T.lastP.ll,ll);if(d>=3&&c.accuracy<=35){T.odo+=d;T.lastP={ll,t:p.timestamp};if(T.alt!=null){T.buf.push({d:T.odo,a:T.alt});while(T.buf.length>2&&T.odo-T.buf[1].d>120)T.buf.shift()}}}
  else T.lastP={ll,t:p.timestamp};
  if(T.alt!=null&&T.sp>.8){const e=T.buf.find(x=>T.odo-x.d<=60&&T.odo-x.d>=25);if(e)T.grade=Math.max(-40,Math.min(40,(T.alt-e.a)/(T.odo-e.d)*100))}else if(T.sp<=.8)T.grade=null;
  updRec();
}
function tachoOn(){if(T.on)return;if(geo.start(tachoCb)){T.on=true;window.addEventListener('deviceorientationabsolute',onOri);window.addEventListener('deviceorientation',onOri)}}
function tachoOff(){if(!T.on)return;geo.stop(tachoCb);T.on=false;window.removeEventListener('deviceorientationabsolute',onOri);window.removeEventListener('deviceorientation',onOri)}
async function hrConnect(){
  if(!navigator.bluetooth){toast('Bluetooth im Browser nicht verfügbar (Chrome auf Android, HTTPS)');return}
  try{
    const d=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});
    const ch=await (await (await d.gatt.connect()).getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
    await ch.startNotifications();
    ch.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;T.hr=(v.getUint8(0)&1)?v.getUint16(1,true):v.getUint8(1);T.hrT=Date.now();if(rec.st==='run'){rec.hrSum+=T.hr;rec.hrN++}});
    d.addEventListener('gattserverdisconnected',()=>{T.hr=null;toast('Pulsgurt getrennt')});
    toast('Pulsgurt verbunden: '+(d.name||'Sensor'));
  }catch(e){if(e.name!=='NotFoundError')toast('Pulsgurt: '+(e.message||e))}
}
if(navigator.getBattery)navigator.getBattery().then(b=>{T.bat=b}).catch(()=>{});
const COMP=['N','NO','O','SO','S','SW','W','NW'];
function updRec(){
  if(S.tab!=='rec'&&S.tab!=='tacho')return;
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
  const live=rec.st==='idle',fresh=!!T.ts&&Date.now()-T.ts<6000,sp=fresh?T.sp:0;
  const g=$('#t_gps');if(g){g.textContent=!T.on?'GPS aus':!fresh?'Warte auf GPS …':'GPS ±'+Math.round(T.q)+' m';g.style.color=!fresh?'#8a8a8a':T.q<15?'#5fd38a':T.q<35?'#f2c94c':'#ff6b5b'}
  if(live&&!S.live&&S.tab!=='tacho')return;
  const dist=live?T.odo:rec.dist,mov=live?T.mov:rec.moving,el=live?(T.t0?(Date.now()-T.t0)/1000:0):recEl()/1000,mx=live?T.max:rec.max,asc=live?T.asc:rec.asc,desc=live?T.desc:rec.desc,avg=mov>5?dist/mov:0;
  set('t_main',kmhS(sp));set('t_sub','Pace '+paceOf(sp)+' min/km');set('m_spd',kmhS(sp)+' km/h');
  set('r_t',fmtClock(el));
  set('t_avg',kmhS(avg));set('t_avgp',paceOf(avg));set('t_max',kmhS(mx));set('t_dist',fmtKm(dist));set('t_tmov',fmtClock(mov));
  set('t_lastkm',rec.lastKm?fmtPace(rec.lastKm):'–:––');
  set('t_alt',T.alt==null?'–':Math.round(T.alt));set('t_aq',T.aq==null?'m ü. NN':'m · ±'+Math.round(T.aq)+' m');
  set('t_asc',Math.round(asc));set('t_desc',Math.round(desc));set('t_grade',T.grade==null?'–':nf(T.grade,1));
  const hd=T.sp>1&&T.heading!=null?T.heading:T.comp;set('t_head',hd==null?'–':COMP[Math.round(hd/45)%8]+' '+Math.round(hd)+'°');set('t_hsrc',hd==null?'':(T.sp>1&&T.heading!=null?'GPS':'Kompass'));
  set('t_clock',new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}));
  const ps=S.pos;if(ps){const su=sunTimes(ps[0],ps[1],new Date()),now=Date.now(),f=x=>new Date(x).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
    if(su){const next=now<su.rise?['Sonnenaufgang',su.rise]:now<su.set?['Sonnenuntergang',su.set]:['Sonnenaufgang',su.rise+864e5];set('t_sunl',next[0]);set('t_sun',f(next[1]));const mins=Math.round((next[1]-now)/6e4);set('t_suns','in '+(mins>=60?Math.floor(mins/60)+' h '+mins%60+' min':mins+' min'))}
    set('t_pos',ps[0].toFixed(4)+' '+ps[1].toFixed(4))}
  set('t_hr',T.hr&&Date.now()-T.hrT<8000?T.hr:'–');set('t_bat',T.bat?Math.round(T.bat.level*100)+(T.bat.charging?'⚡':''):'–');
  set('t_photo',rec.photos.length);
  if(rec.st!=='idle'){set('t_steps',fmtSteps(stepc.n));const cd=stepc.cad();set('t_cad',cd?cd+' /min':'–')}
  if(nav.on){set('t_remain',fmtD(nav.remain||0));set('t_eta',nav.eta||'–')}
  loadWx();{const w=WX.d;if(w){set('t_wx',Math.round(w.cur.temp)+'°');set('t_wxs',WCODE(w.cur.code)+' · gefühlt '+Math.round(w.cur.feel)+'°');set('t_wind',Math.round(w.cur.wind));set('t_windd',wxDir(w.cur.dir)+(w.cur.gust>w.cur.wind+8?' · Böen '+Math.round(w.cur.gust):''))}}
}
setInterval(updRec,1000);

/* ---------- GPX & Backup ---------- */
function toGPX(t){
  const e=s=>String(s).replace(/[<&>]/g,c=>({'<':'&lt;','&':'&amp;','>':'&gt;'}[c]));
  let x='<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Tourwerk" xmlns="http://www.topografix.com/GPX/1/1">\n<metadata><name>'+e(t.name)+'</name></metadata>\n<trk><name>'+e(t.name)+'</name><type>'+SP(t.sport).n+'</type><trkseg>\n';
  t.coords.forEach((p,i)=>{x+='<trkpt lat="'+p[0]+'" lon="'+p[1]+'"><ele>'+(p[2]||0)+'</ele>'+(t.times&&t.times[i]?'<time>'+new Date(t.times[i]).toISOString()+'</time>':'')+'</trkpt>\n'});
  return x+'</trkseg></trk>\n</gpx>\n';
}
const fname=t=>String(t.name||'tour').replace(/[^\w\-äöüÄÖÜß ]+/g,'_');
/* APK: Teilen/Speichern über die Android-Hülle */
function twB64(b){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]||'');r.onerror=rej;r.readAsDataURL(b)})}
if(NATIVE){
  navigator.canShare=()=>true;
  navigator.share=async d=>{const fs=d.files||[];if(!fs.length){TW.shareText(d.title||'',d.text||'');return}
    const a=[];for(const f of fs)a.push({n:f.name,t:f.type||'application/octet-stream',d:await twB64(f)});TW.shareFiles(JSON.stringify(a),d.title||'',d.text||'')};
}
const gpxOn=()=>LS.get('gpxshare',false);
function placeMapBtn(){const b=document.getElementById('mapbtn'),sh=document.getElementById('sheet');if(!b||b.hidden||!sh||sh.hidden)return;
  const r=sh.getBoundingClientRect();let bot='';
  if(innerWidth<820&&!sh.classList.contains('full')&&r.height>0)bot=(innerHeight-r.top+12)+'px';
  b.style.bottom=bot}
if(window.ResizeObserver)new ResizeObserver(placeMapBtn).observe(document.getElementById('sheet'));
addEventListener('resize',placeMapBtn);setInterval(placeMapBtn,700);
/* ===== Feedback ===== */
const FBO={type:['Lob','Fehler','Idee / Wunsch','Frage'],area:['Karte & Touren','Aufzeichnung','Tacho','Wetter','Fotos & Teilen','Offline','Design','Sonstiges'],
  quick:['Aufzeichnung bricht ab','GPS ungenau','Touren in der Nähe laden nicht','Teilen-Bild gefällt mir','Bitte mehr Details','App ist langsam']};
const fbSel={type:'Idee / Wunsch',area:new Set(),quick:new Set(),rate:0};
function devInfo(){try{return NATIVE&&TW.deviceInfo?TW.deviceInfo():navigator.userAgent}catch(e){return ''}}
function fbRender(){
  $('#fbType').innerHTML=FBO.type.map(t=>'<button class="chip '+(fbSel.type===t?'on':'')+'" data-fbt="'+t+'">'+t+'</button>').join('');
  $('#fbArea').innerHTML=FBO.area.map(t=>'<button class="chip '+(fbSel.area.has(t)?'on':'')+'" data-fba="'+t+'">'+t+'</button>').join('');
  $('#fbQuick').innerHTML=FBO.quick.map(t=>'<button class="chip '+(fbSel.quick.has(t)?'on':'')+'" data-fbq="'+t+'">'+t+'</button>').join('');
  const w=['','geht so','okay','gut','sehr gut','großartig'];
  $('#fbRate').innerHTML=[1,2,3,4,5].map(i=>'<button class="'+(i<=fbSel.rate?'on':'')+'" data-fbr="'+i+'" aria-label="'+i+' von 5"></button>').join('')+'<span>'+(fbSel.rate?fbSel.rate+' / 5 · '+w[fbSel.rate]:'antippen')+'</span>';
}
function openFeedback(){fbRender();$('#fbDevInfo').textContent='Tourwerk '+APP_VER+' · '+devInfo();$('#fb').hidden=false}
function fbCompose(){
  const L=['Tourwerk '+APP_VER+' – Feedback','','Art: '+fbSel.type];
  if(fbSel.area.size)L.push('Bereich: '+[...fbSel.area].join(', '));
  if(fbSel.rate)L.push('Bewertung: '+'●'.repeat(fbSel.rate)+'○'.repeat(5-fbSel.rate)+' ('+fbSel.rate+'/5)');
  if(fbSel.quick.size)L.push('',...[...fbSel.quick].map(q=>'• '+q));
  const t=$('#fbText').value.trim();if(t)L.push('',t);
  if($('#fbDev').classList.contains('on'))L.push('','—','App: Tourwerk '+APP_VER,'Gerät: '+devInfo());
  return L.join('\n');
}
$('#fb').addEventListener('click',e=>{
  if(e.target.id==='fb')return $('#fb').hidden=true;
  const b=e.target.closest('[data-fbt],[data-fba],[data-fbq],[data-fbr]');if(!b)return;
  const tog=(set,v)=>set.has(v)?set.delete(v):set.add(v);
  if(b.dataset.fbt)fbSel.type=b.dataset.fbt;if(b.dataset.fba)tog(fbSel.area,b.dataset.fba);if(b.dataset.fbq)tog(fbSel.quick,b.dataset.fbq);
  if(b.dataset.fbr)fbSel.rate=+b.dataset.fbr===fbSel.rate?0:+b.dataset.fbr;fbRender()});
$('#fbClose').onclick=()=>$('#fb').hidden=true;
$('#fbDev').onclick=()=>$('#fbDev').classList.toggle('on');
$('#fbSend').onclick=()=>{
  const text=fbCompose(),subj='Tourwerk '+APP_VER+' – Feedback';
  if(NATIVE)TW.shareText(subj,text);
  else if(navigator.share)navigator.share({title:subj,text}).catch(()=>{});
  else{try{navigator.clipboard.writeText(text);toast('In die Zwischenablage kopiert')}catch(e){}}
  $('#fb').hidden=true};
/* ===== Update-Prüfung (nur Direkt-Fassung): latest.json im GitHub-Repo ===== */
const UPD_REPO='catcar727/tourwerk';
const vNum=v=>String(v).split('.').reduce((a,x,i)=>a+(parseInt(x)||0)/Math.pow(1000,i),0);
let updInfo=null,updSkip='';
async function updFetch(){
  try{const c=await (await fx('https://api.github.com/repos/'+UPD_REPO+'/contents/latest.json?ref=main&t='+Date.now(),null,12000)).json();
    if(c&&c.content)return JSON.parse(new TextDecoder('utf-8').decode(Uint8Array.from(atob(String(c.content).replace(/\s/g,'')),ch=>ch.charCodeAt(0))))}catch(e){}
  const r=await fx('https://raw.githubusercontent.com/'+UPD_REPO+'/main/latest.json?t='+Date.now(),null,12000);
  if(!r.ok)throw new Error(r.status);return r.json();
}
async function checkUpdate(manual){
  if(!U)return;
  if(!manual&&(!LS.get('autoupd',true)||Date.now()-LS.get('updchk',0)<120000))return;
  if(!$('#upd').hidden)return;
  try{
    const j=await updFetch();LS.set('updchk',Date.now());LS.set('updlog',{t:Date.now(),r:j&&j.version?'GitHub: Version '+j.version:'keine Versionsangabe'});
    if(!j||!j.version||!j.url){if(manual)toast('Kein Update gefunden');return}
    if(vNum(j.version)<=vNum(APP_VER)){if(manual)toast('Tourwerk '+APP_VER+' ist aktuell');return}
    if(!manual&&updSkip===String(j.version))return;
    updInfo=j;openUpd();
  }catch(e){LS.set('updlog',{t:Date.now(),r:'Fehler: '+String(e&&e.message||e)});if(manual)toast('Update-Suche fehlgeschlagen'+(/40[34]/.test(e.message)?' (Repo nicht öffentlich?)':''))}
}
function openUpd(){const u=updInfo;if(!u)return;
  $('#updT').textContent='Update auf '+u.version+' verfügbar';
  $('#updS').textContent='Installiert: '+APP_VER+(u.size?' · '+(u.size/1048576).toFixed(1).replace('.',',')+' MB':'')+(u.date?' · '+new Date(u.date).toLocaleDateString('de-DE'):'');
  $('#updN').textContent=(u.notes||'Neue Version von Tourwerk.').replace(/[#*`]/g,'').trim();
  $('#updBar').hidden=true;$('#updSt').textContent='';updReSync();$('#updGo').disabled=false;$('#updGo').textContent='Jetzt installieren';$('#upd').hidden=false}
function updReSync(){const on=!!LS.get('reopen',true),b=$('#updReSw');if(!b)return;b.classList.toggle('on',on);
  let ov=true;try{ov=U.canOverlay()}catch(e){}
  $('#updReH').textContent=!on?'Aus: Tourwerk bleibt nach dem Update geschlossen':ov?'Tourwerk öffnet sich nach dem Update von selbst':'Ohne die Erlaubnis „Über anderen Apps einblenden“ kommt stattdessen eine Benachrichtigung zum Antippen. Zum Erlauben hier tippen.'}
$('#updRe').onclick=e=>{const sw=e.target.closest('#updReSw');
  if(sw){LS.set('reopen',!LS.get('reopen',true))}else if(LS.get('reopen',true)){try{if(!U.canOverlay())U.askOverlay()}catch(x){}}
  updReSync()};
function closeUpd(){$('#upd').hidden=true;if(updInfo)updSkip=String(updInfo.version)}
$('#updX').onclick=closeUpd;
$('#updGo').onclick=()=>{if(!updInfo)return;
  if(!U.canInstall()){$('#updSt').textContent='Erlaube Tourwerk einmalig „Unbekannte Apps installieren“. Danach hier nochmal auf „Jetzt installieren“ tippen.';U.allowInstall();return}
  $('#updGo').disabled=true;$('#updGo').textContent='Lade herunter …';$('#updBar').hidden=false;$('#updF').style.width='0';
  U.installUpdate(updInfo.url,updInfo.sha256||'',!!LS.get('reopen',true))};
window.onUpdProgress=pc=>{if(pc>100){$('#updF').style.width='100%';$('#updGo').textContent='Installation läuft …';$('#updSt').textContent='Android fragt gleich nach der Bestätigung.';return}
  if(pc>=0){$('#updF').style.width=pc+'%';$('#updSt').textContent=pc+' %'}};
window.onUpdError=m=>{$('#updGo').disabled=false;$('#updGo').textContent='Erneut versuchen';$('#updSt').textContent='Fehler: '+m};
window.onResume=()=>{updSkip='';if(!$('#upd').hidden)updReSync();if(rec.st!=='idle')drainFix();setTimeout(()=>checkUpdate(false),800)};
setTimeout(()=>checkUpdate(false),3200);

function download(name,text,type){
  if(NATIVE){twB64(new Blob([text],{type})).then(d=>TW.shareFiles(JSON.stringify([{n:name,t:type||'text/plain',d}]),name,''));return}
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
async function shareTour(t){
  const f=new File([toGPX(t)],fname(t)+'.gpx',{type:'application/gpx+xml'});
  try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:t.name,text:t.name+' – '+fmtKm(t.dist)+' km, ↑ '+Math.round(t.asc||0)+' m'});return}}catch(e){if(e.name==='AbortError')return}
  download(f.name,toGPX(t),'application/gpx+xml');
}
function parseGPX(txt){
  const d=new DOMParser().parseFromString(txt,'application/xml');if(d.getElementsByTagName('parsererror').length)throw new Error('Ungültige GPX-Datei');
  let pts=[...d.getElementsByTagName('trkpt')];if(!pts.length)pts=[...d.getElementsByTagName('rtept')];if(!pts.length)throw new Error('Keine Track-Punkte gefunden');
  const coords=pts.map(n=>{const e=n.getElementsByTagName('ele')[0];return [+n.getAttribute('lat'),+n.getAttribute('lon'),e?+e.textContent:0]});
  const times=pts.map(n=>{const t=n.getElementsByTagName('time')[0];return t?Date.parse(t.textContent):null});
  const nm=d.getElementsByTagName('name')[0];return{name:nm&&nm.textContent.trim()||'Import',coords,times:times.every(Boolean)?times:null};
}
$('#gpxin').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const g=parseGPX(await f.text());let c=g.coords,times=g.times;
    if(!c.some(p=>p[2])){toast('Ergänze Höhendaten …');c=await addEle(c);times=null}
    if(c.length>4000&&!times)c=thin(c,4000);
    c=c.map(r5);const st=stats(c),dur=times?(times[times.length-1]-times[0])/1000:null;
    const t=saveTour({name:g.name,kind:'imp',sport:S.sport,coords:c,times,dist:st.dist,dur:dur||st.dist/SP(S.sport).v,asc:st.asc,desc:st.desc,date:times?times[0]:undefined});
    if(t){toast('Importiert: '+g.name);openTour(t.id)}}
  catch(err){toast(err.message)}
};
const b64Blob=(d,type)=>{const bin=atob(d),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:type||'image/jpeg'})};
async function exportAll(){
  const ids=[...new Set(tours().flatMap(t=>t.photos||[]))],photos={};
  if(ids.length&&await dlg({t:'Sicherung exportieren',msg:ids.length+' Foto'+(ids.length===1?'':'s')+' mit in die Sicherung aufnehmen? Die Datei wird dadurch größer.',ok:'Mit Fotos',no:'Ohne Fotos'})){
    let sz=0,skip=0;toast('Sicherung wird erstellt …');
    for(const id of ids){const b=await idbGet('photos',id);if(!b)continue;if(sz+b.size>12e6){skip++;continue}sz+=b.size;photos[id]=await twB64(b)}
    if(skip)toast(skip+' Foto(s) passen nicht mehr in die Datei (max. 12 MB)');
  }
  download('tourwerk-sicherung-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({app:'tourwerk',v:2,tours:tours(),regions:LS.get('regions',[]),settings:{name:cfg.name,goal:cfg.goal},photos}),'application/json');
}
$('#bakin').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const j=JSON.parse(await f.text());if(!Array.isArray(j.tours))throw new Error('Keine Tourwerk-Sicherung');
    const ids=new Set(tours().map(t=>t.id)),ph=j.photos||{};let n=0,np=0;
    for(const t of j.tours){if(!t||!t.id||ids.has(t.id))continue;
      const keep=[];for(const id of (t.photos||[])){if(ph[id]&&await idbPut('photos',id,b64Blob(ph[id]))){keep.push(id);np++}}
      t.photos=keep;saveTour(t);n++}
    if(Array.isArray(j.regions)){const r=LS.get('regions',[]),ri=new Set(r.map(x=>x.id));j.regions.forEach(x=>{if(!ri.has(x.id))r.push(x)});LS.set('regions',r)}
    toast(n+' Touren'+(np?' und '+np+' Fotos':'')+' importiert');render()}catch(err){toast(err.message)}
};
/* ---------- Offline-Regionen ---------- */
const TX=(lat,lng,z)=>{const n=2**z,r=lat*R2D;return[Math.floor((lng+180)/360*n),Math.floor((1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*n)]};
function tilesFor(b,z1,style){
  const out=[],z0=Math.max(8,z1-5);
  for(let z=z0;z<=z1;z++){const[a,c]=TX(b[2],b[1],z),[d,e]=TX(b[0],b[3],z);
    for(let x=a;x<=d;x++)for(let y=c;y<=e;y++){out.push((STYLES[style].cache||style)+'/'+z+'/'+x+'/'+y);if(out.length>20000)return out}}
  return out;
}
const MAXT=5000;
function selBox(){
  const fr=$('#frame').getBoundingClientRect(),mr=map.getContainer().getBoundingClientRect();
  const sw=map.containerPointToLatLng([fr.left-mr.left,fr.bottom-mr.top]),ne=map.containerPointToLatLng([fr.right-mr.left,fr.top-mr.top]);
  return [sw.lat,sw.lng,ne.lat,ne.lng];
}
const areaKm=b=>Math.abs((b[2]-b[0])*111.32*(b[3]-b[1])*111.32*Math.cos((b[0]+b[2])/2*R2D));
const dl={run:false,cancel:false};
function placeFrame(){const f=$('#frame');if(!S.offSel){f.hidden=true;return}f.hidden=false;const top=$('#sheet').getBoundingClientRect().top;f.style.bottom=Math.max(120,innerHeight-top+14)+'px'}
function dlEstimate(){
  const z=$('#dlz');if(!z)return;placeFrame();const b=selBox(),n=tilesFor(b,+z.value,S.base).length;
  $('#dlinfo').textContent=n>MAXT?'Zu groß ('+(n>20000?'>20.000':n)+' Kacheln) – näher heranzoomen oder Detailstufe senken.':'≈ '+n+' Kacheln · ~'+Math.max(1,Math.round(n*.02))+' MB · '+nf(areaKm(b),areaKm(b)<10?1:0)+' km² · Stil „'+STYLES[S.base].n+'“';
  $('#dlgo').disabled=n>MAXT||dl.run;
}
async function dlStart(){
  if(dl.run)return;const z=+$('#dlz').value,b=selBox(),style=S.base,keys=tilesFor(b,z,style);if(keys.length>MAXT)return;
  const name=($('#dlname').value||'').trim()||'Region '+(LS.get('regions',[]).length+1);
  dl.run=true;dl.cancel=false;const total=keys.length,def=STYLES[style],q=keys.slice();let n=0,fail=0;
  $('#dlgo').disabled=true;$('#dlstop').hidden=false;
  const upd=()=>{const bar=$('#dlbar');if(bar){bar.style.width=(n/total*100)+'%';$('#dlinfo').textContent=n+' / '+total+' Kacheln'+(fail?' ('+fail+' fehlgeschlagen)':'')}};
  async function worker(){
    while(q.length&&!dl.cancel){
      const key=q.shift(),[,zz,x,y]=key.split('/');
      if(!(await idbGet('tiles',key))){
        const subs=def.s||'a',url=def.u.replace('{s}',subs[(+x+ +y)%subs.length]).replace('{z}',zz).replace('{x}',x).replace('{y}',y);
        try{const r=await fx(url,null,20000);if(!r.ok)throw 0;await idbPut('tiles',key,await r.blob())}catch(e){fail++}
        await new Promise(r=>setTimeout(r,60)); // Kartenserver schonen
      }
      n++;upd();
    }
  }
  await Promise.all([worker(),worker()]);
  dl.run=false;
  if(!dl.cancel){const r=LS.get('regions',[]);r.unshift({id:Date.now(),name,style,b:b.map(v=>+v.toFixed(5)),z,tiles:total-fail,km:areaKm(b),date:Date.now()});LS.set('regions',r);toast(fail?'Gespeichert, '+fail+' Kacheln fehlgeschlagen':'Offline-Karte „'+name+'“ gespeichert');S.offSel=false;S.tab='settings';render()}
  else{toast('Download abgebrochen');renderSheet()}
}
async function delRegion(id){
  const all=LS.get('regions',[]),r=all.find(x=>x.id==id);if(!r)return;
  const keep=new Set();all.filter(x=>x.id!=id).forEach(x=>tilesFor(x.b,x.z,x.style).forEach(k=>keep.add(k)));
  await idbDel('tiles',tilesFor(r.b,r.z,r.style).filter(k=>!keep.has(k)));
  LS.set('regions',all.filter(x=>x.id!=id));toast('Region gelöscht');render();
}

/* ---------- Statistik & Erfolge ---------- */
function streak(){
  const ws=new Set(done().map(t=>weekStart(t.date)));let w=weekStart(Date.now()),n=0;
  if(!ws.has(w))w-=7*864e5;
  while(ws.has(w)){n++;const d=new Date(w);d.setDate(d.getDate()-7);w=weekStart(d)}
  return n;
}
const ACH=[
  ['first','🌱','Erste Tour',a=>a.n>=1],['five','5️⃣','Fünf und los',a=>a.n>=5],['k10','🥾','10 km am Stück',a=>a.maxD>=1e4],['k25','🏅','25 km am Stück',a=>a.maxD>=25e3],
  ['t100','💯','100 km gesamt',a=>a.dist>=1e5],['t500','🌍','500 km gesamt',a=>a.dist>=5e5],['h500','⛰','500 Hm an einem Tag',a=>a.maxA>=500],['h5k','🏔','5.000 Hm gesamt',a=>a.asc>=5000],
  ['bike50','🚴','50 km Rad am Stück',a=>a.maxB>=5e4],['early','🌅','Frühaufsteher',a=>a.early],['photo','📷','Fotograf (10 Fotos)',a=>a.ph>=10],['str4','🔥','4 Wochen Serie',a=>a.str>=4]
];
function agg(){
  const d=done(),a={n:d.length,dist:0,asc:0,dur:0,maxD:0,maxA:0,maxB:0,early:false,ph:0,str:streak()};
  d.forEach(t=>{a.dist+=t.dist||0;a.asc+=t.asc||0;a.dur+=t.dur||0;a.maxD=Math.max(a.maxD,t.dist||0);a.maxA=Math.max(a.maxA,t.asc||0);if(SP(t.sport).bike)a.maxB=Math.max(a.maxB,t.dist||0);if(t.kind==='rec'&&new Date(t.date).getHours()<7)a.early=true;a.ph+=(t.photos||[]).length});
  return a;
}

/* ---------- Oberfläche ---------- */
const sheet=$('#sheet'),page=$('#page');
function isPage(){return ['home','profile','settings'].includes(S.tab)&&!S.offSel}
isPage.busy=false;
const TABS=[['home','home','Home'],['tours','tours','Touren'],['rec','rec','Aufzeichnen'],['tacho','speed','Tacho'],['profile','user','Profil'],['settings','gear','Einstellungen']];
$('#tabs').innerHTML=TABS.map(t=>'<button data-tab="'+t[0]+'">'+ic(t[1],26)+t[2]+'</button>').join('');
$('#tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(!b)return;const t=b.dataset.tab;if(t===S.tab&&!S.offSel){if(t==='tours'&&S.view==='list'){S.sh=S.sh==='min'?'half':'min';renderSheet()}return}S.offSel=false;setTab(t)};
$('#i_s').innerHTML=ic('search');$('#b_plan').innerHTML=ic('plus')+'Route planen';
$('#f_off').innerHTML=ic('off',24);$('#f_loc').innerHTML=ic('loc',26);$('#f_lay').innerHTML=ic('layers',26);
function setTab(t){
  S.tab=t;hideHov();$('#layerbox').hidden=true;
  if(t==='rec'||t==='tacho'){tachoOn();if(t==='rec'){S.follow=true;S.sh='half';if(S.pos)map.setView(S.pos,Math.max(map.getZoom(),16))}}
  else if(rec.st==='idle')tachoOff();
  if(t==='profile')S.pv='main';
  if(t==='home')ringGps();
  render();
}
function render(){
  const pg=isPage(),b=document.body;
  document.querySelectorAll('#tabs [data-tab]').forEach(x=>x.classList.toggle('on',x.dataset.tab===S.tab));wl.sync();
  const rb=document.querySelector('#tabs [data-tab=rec]');if(rb)rb.classList.toggle('recing',rec.st==='run');
  b.classList.toggle('rec',S.tab==='rec');
  page.hidden=!pg;sheet.hidden=pg;
  $('#top').style.display=(!pg&&S.tab==='tours'&&!S.offSel)?'':'none';
  $('#frow').style.display=S.view==='list'?'flex':'none';
  $('#side').style.display=pg||S.tab==='tacho'||(S.tab==='rec'&&((rec.st!=='idle'&&S.sh!=='min')||(rec.st==='idle'&&S.live)))?'none':'flex';
  const off=$('#f_off');off.classList.toggle('on',S.offline);off.innerHTML=ic('off',24)+(S.offline?'<span class="offb">OFFLINE</span>':'');
  $('#mapbtn').hidden=!(S.tab==='tours'&&S.view==='list'&&!pg);
  $('#mapbtn').innerHTML=S.sh==='min'?ic('tours',20)+'Liste':ic('map',20)+'Karte';setTimeout(placeMapBtn,0);
  if(pg)renderPage();else{renderFrow();renderSheet();setTimeout(()=>{map.invalidateSize();placeFrame()},0)}
  drawWps();schedPOI();
}
function renderFrow(){
  if(S.tab!=='tours'||S.view!=='list')return;
  $('#frow').innerHTML='<label class="fsel"><span>'+SP(S.sport).i+'</span><select data-ch="sport">'+Object.keys(SPORTS).map(k=>'<option value="'+k+'"'+(k===S.sport?' selected':'')+'>'+SPORTS[k].n+'</option>').join('')+'</select>'+ic('chev',16)+'</label>'
   +'<label class="fsel">'+ic('radius',20)+'<select data-ch="radius">'+[5,10,20,30,50].map(r=>'<option value="'+r+'"'+(r==S.radius?' selected':'')+'>in '+r+' km Umkreis</option>').join('')+'</select></label>'
   +'<label class="fsel">'+ic('filter',20)+'<select data-ch="len">'+[['all','Filter'],['s','bis 10 km'],['m','10–25 km'],['l','über 25 km']].map(o=>'<option value="'+o[0]+'"'+(o[0]===S.lenF?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></label>';
}
function renderSheet(){
  if(isPage())return;
  let cls='',h='';
  if(S.offSel){h=offSelHTML()}
  else if(S.tab==='tours'){
    if(S.view==='list'){cls=S.sh==='min'?'min':S.sh==='full'?'full':'';h=listHTML()}
    else if(S.view==='plan'){cls=S.sh==='min'?'min':'';h=planHTML()}
    else{cls=S.sh==='min'?'min':S.sh==='full'?'full':'';h=detailHTML()}
  }else if(S.tab==='tacho'){cls='tacho';h=tachoHTML()
  }else if(S.tab==='rec'){
    if(rec.st==='idle')h=S.live?(cls='tacho',tachoHTML()):recIdleHTML();
    else if(S.sh==='min'){cls='min';h=recMiniHTML()}
    else{cls='tacho';h=tachoHTML()}
  }
  sheet.className=cls;sheet.innerHTML=h;
  if(S.tab==='tours'&&S.view!=='list')drawElev();
  if(S.tab==='tours'&&S.view==='list'&&S.lm==='near'&&!S.offline&&needNear()&&!near.loading)loadNear();
  paintThumbs(sheet);loadPhotos(sheet);updRec();
  if(S.offSel){dlEstimate()}
  const sd=$('#side');if(sd&&S.tab==='rec')sd.style.display=((rec.st!=='idle'&&S.sh!=='min')||(rec.st==='idle'&&S.live))?'none':'flex';
}
const grab='<div class="grabz" data-act="grab"><div class="grab" style="margin:0 auto"></div></div>';
function sportChips(){return '<div class="chips">'+Object.keys(SPORTS).map(k=>'<button class="chip '+(S.sport===k?'on':'')+'" data-act="sport" data-v="'+k+'">'+SPORTS[k].i+' '+SPORTS[k].n+'</button>').join('')+'</div>'}
function metaHTML(t){return '<div class="meta"><span>'+ic('clock',18)+fmtT(t.dur)+'</span>·<span>'+ic('dist',18)+fmtKm(t.dist||0)+' km</span>·<span>'+ic('up',18)+Math.round(t.asc||0)+' m</span></div>'}
function tourCard(t){
  const df=diff(t),ref=S.pos||[map.getCenter().lat,map.getCenter().lng],dd=t.coords&&t.coords.length?hv(ref,t.coords[0]):0,ph=(t.photos||[]);
  const med=ph.length?'<div class="photos">'+ph.map(p=>'<img data-photo="'+p+'" alt="">').join('')+'</div><div class="inset"><canvas data-thumb="'+t.id+'"></canvas></div>':'<canvas class="big" data-thumb="'+t.id+'"></canvas>';
  return '<div class="tc" data-act="open" data-id="'+t.id+'"><div class="media">'+med+'<span class="bdg '+df[1]+'">'+df[0]+'</span>'+(t.kind==='plan'?'<span class="bdg2">Geplant</span>':'')+'<span class="dpin">'+ic('pin',20)+fmtD(dd)+'</span></div><h3>'+(t.fav?'❤️ ':'')+esc(t.name)+'</h3>'+metaHTML(t)+'<div class="row" style="margin:10px 0 2px"><button class="btn sm g" data-act="shsheet" data-id="'+t.id+'">'+ic('share',16)+' Teilen</button></div></div>';
}
function nearCard(n){
  const net=NET[n.tags.network];
  return '<div class="tc" data-act="near" data-id="'+n.id+'"><div class="media"><div class="ph">'+SP(S.sport).i+'</div>'+(net?'<span class="bdg n">'+net+'</span>':'')+(n.tags.osmc_symbol||n.tags.operator?'<span class="bdg2">'+esc((n.tags.operator||'Markiert').slice(0,28))+'</span>':'')+'<span class="dpin">'+ic('pin',20)+fmtD(n.d)+'</span></div>'
   +'<h3>'+esc(n.name)+'</h3><div class="meta">'+(n.len?'<span>'+ic('dist',18)+fmtKm(n.len)+' km</span>':'')+(n.len?'<span>'+ic('clock',18)+fmtT(n.len/SP(S.sport).v)+'</span>':'')+(n.tags.from&&n.tags.to?'<span>'+esc(n.tags.from)+' → '+esc(n.tags.to)+'</span>':'')+(!n.len&&!(n.tags.from&&n.tags.to)?'<span>Antippen für Details</span>':'')+'</div></div>';
}
function listHTML(){
  let h=grab+'<div class="seg"><button class="'+(S.lm==='near'?'on':'')+'" data-act="lm" data-v="near">In der Nähe</button><button class="'+(S.lm==='mine'?'on':'')+'" data-act="lm" data-v="mine">Meine Touren</button></div>';
  if(S.lm==='near'){
    if(S.offline)return h+'<p class="hint">Im Offline-Modus werden keine neuen Touren geladen. Unter „Meine Touren“ findest du deine gespeicherten.</p>';
    if(near.loading)return h+'<p class="ctr">Suche '+SP(S.sport).list+' …</p>';
    if(near.err)return h+'<p class="hint err">'+esc(near.err)+'</p><div class="row"><button class="btn g" data-act="nearre">Erneut versuchen</button></div><div style="height:96px"></div>';
    if(near.stale)h+='<p class="hint">Gespeicherter Stand vom '+new Date(near.stale).toLocaleDateString('de-DE')+' · Server gerade nicht erreichbar</p>';
    const it=nearFiltered();
    h+='<p class="ctr">'+(it.length?it.length+' '+SP(S.sport).list:'Keine '+SP(S.sport).list+' im Umkreis')+'</p>';
    return h+it.slice(0,40).map(nearCard).join('')+'<p class="hint">Daten: OpenStreetMap (markierte Wege). Kartenausschnitt verschieben, um woanders zu suchen.</p><div style="height:80px"></div>';
  }
  const a=tours();
  h+='<div class="row" style="margin:0 0 16px"><button class="btn g f" data-act="import">'+ic('dl',20)+' GPX importieren</button><button class="btn p f" data-act="plannew">'+ic('plus',20)+' Neue Tour</button></div>';
  if(!a.length)return h+'<p class="hint">Noch keine Touren. Plane eine Route, nimm eine Tour auf oder importiere eine GPX-Datei.</p>';
  return h+a.map(tourCard).join('')+'<div style="height:80px"></div>';
}
function routeStats(r){return '<div class="stats"><div><b>'+fmtT(r.dur)+'</b><i>Dauer</i></div><div><b>'+fmtKm(r.dist)+'</b><i>km</i></div><div><b>'+Math.round(r.asc)+'</b><i>↑ m</i></div><div><b>'+Math.round(r.desc)+'</b><i>↓ m</i></div></div>'}
function stepsHTML(r){
  if(!r.steps||!r.steps.length)return '';
  let h='<div class="row"><button class="btn sm g" data-act="steps">'+(S.showSteps?'▾':'▸')+' Wegbeschreibung ('+r.steps.length+')</button></div>';
  if(S.showSteps)h+=r.steps.map(s=>'<div class="step" data-act="step" data-i="'+s.i+'"><b>'+(ARROWS[s.type]||'•')+'</b><div>'+esc(s.text)+'<small>'+fmtD(s.dist)+'</small></div></div>').join('');
  return h;
}
function planHTML(){
  const r=S.route;
  let h=grab+'<div class="dh"><button class="back" data-act="back">'+ic('back',20)+'</button><h2>'+(S.meta?'Tour bearbeiten':'Route planen')+'</h2></div>'+sportChips();
  if(S.wps.length<2)h+='<p class="hint">Tippe auf die Karte: zuerst Start (A), dann Zwischenpunkte und Ziel (B). Punkte lassen sich verschieben, antippen entfernt sie. Orange Symbole lassen sich als Wegpunkt übernehmen.</p>';
  if(S.busy)h+='<p class="hint">Berechne Route …</p>';
  if(S.err)h+='<p class="hint err">'+esc(S.err)+'</p>';
  if(r){const df=diff(r);h+=routeStats(r)+'<canvas id="elev"></canvas><div id="elevinfo" class="hint">Schwierigkeit: '+df[0]+'</div>'}
  h+='<div class="row">'+(r?'<button class="btn p f" data-act="go">'+ic('send',20)+' Los geht\'s</button><button class="btn g f" data-act="saveplan">Speichern</button>':'')+'</div>';
  h+='<div class="row"><button class="btn sm g" data-act="undo">↶ Zurück</button><button class="btn sm g" data-act="loop">⟲ Rundtour</button><button class="btn sm g" data-act="rev">⇄ Umkehren</button>'+(S.wps.length?'<button class="btn sm d" data-act="clearwp">Alle Punkte löschen</button>':'')+'</div>';
  return h+(r?stepsHTML(r):'');
}
function detailHTML(){
  const r=S.route;if(!r)return '';const df=diff(r),saved=r.id&&findTour(r.id);
  let h=grab+'<div class="dh"><button class="back" data-act="back">'+ic('back',20)+'</button><h2>'+esc(r.name||'Tour')+'</h2></div>';
  h+='<div class="chips"><span class="chip out">'+SP(r.sport).i+' '+SP(r.sport).n+'</span><span class="chip out">'+df[0]+'</span>'+(r.net&&NET[r.net]?'<span class="chip out">'+NET[r.net]+'</span>':'')+(r.place?'<span class="chip out">'+esc(r.place)+'</span>':'')+(r.date?'<span class="chip out">'+new Date(r.date).toLocaleDateString('de-DE')+'</span>':'')+'</div>';
  h+=routeStats(r)+'<canvas id="elev"></canvas><div id="elevinfo" class="hint">'+(r.coords.some(p=>p[2])?'':'Keine Höhendaten (Schlüssel in den Einstellungen eintragen, dann neu laden)')+'</div>';
  if(r.kind==='rec')h+='<p class="hint">Ø '+kmhS(r.dur?r.dist/r.dur:0)+' km/h'+(r.vmax?' · max '+kmhS(r.vmax)+' km/h':'')+(r.hr?' · Ø Puls '+r.hr:'')+(r.el?' · Gesamtzeit '+fmtT(r.el):'')+(r.stepCount?' · 👣 '+fmtSteps(r.stepCount)+' Schritte':'')+'</p>';
  if(saved&&saved.photos&&saved.photos.length)h+='<div class="pstrip">'+saved.photos.map(p=>'<img data-photo="'+p+'" alt="">').join('')+'</div>';
  h+='<div class="row"><button class="btn p f" data-act="go">'+ic('send',20)+' Los geht\'s</button>'+(saved?'':'<button class="btn g f" data-act="savecur">Speichern</button>')+'</div>';
  h+='<div class="row">'+(r.kind==='plan'&&r.wps?'<button class="btn sm g" data-act="edit">✎ Bearbeiten</button>':'')+'<button class="btn sm g" data-act="gpxcur">GPX</button>'+(saved?'<button class="btn sm g" data-act="photo" data-cam="1" data-id="'+r.id+'">'+ic('cam',16)+' Foto</button><button class="btn sm g" data-act="cardopen" data-id="'+r.id+'">'+ic('pic',16)+' Bild teilen</button>'+((saved.photos||[]).length?'<button class="btn sm g" data-act="tshare" data-id="'+r.id+'">'+ic('share',16)+' Fotos</button>':'')+'<button class="btn sm g" data-act="ren" data-id="'+r.id+'">Umbenennen</button><button class="btn sm d" data-act="del" data-id="'+r.id+'">Löschen</button>':'')+'</div>';
  return h+stepsHTML(r);
}
function recIdleHTML(){
  return '<div class="rs"><h2>Aufnahme starten</h2><div class="rrow"><label class="ssel"><span style="font-size:22px">'+SP(S.sport).i+'</span><select data-ch="sport">'+Object.keys(SPORTS).map(k=>'<option value="'+k+'"'+(k===S.sport?' selected':'')+'>'+SPORTS[k].n+'</option>').join('')+'</select>'+ic('chev',22)+'</label><button class="btn p go" data-act="rstart">Start '+ic('send',22)+'</button></div>'
   +(S.route?'<label class="chk"><input type="checkbox" id="withnav" checked> Navigation: '+esc(S.route.name||'geplante Route')+'</label>':'')
   +'<div class="row"><button class="btn g f" data-act="tlive1">⏱ Tacho öffnen</button></div><div class="gps" id="t_gps" style="margin-top:12px"></div></div>';
}
function recMiniHTML(){
  return grab+'<div class="mini"><b id="r_t">0:00:00</b>·<span><b id="t_dist">0,0</b> km</span>·<span id="m_spd"></span><button class="btn sm p" data-act="tacho">Tacho</button></div>';
}
function tachoHTML(){
  const live=rec.st==='idle',sport=live?S.sport:rec.sport,bike=SP(sport).bike;
  const tl=[['avg','Ø Tempo','km/h'],['max','Max','km/h'],['dist','Strecke','km'],
    ['avgp','Ø Pace','min/km'],['tmov','In Bewegung',''],['grade','Steigung','%'],
    ['alt','Höhe','m ü. NN','aq'],['asc','Aufstieg','m'],['desc','Abstieg','m'],
    ['head','Richtung','','hsrc'],['hr','Puls','bpm'],['bat','Akku','%'],
    ['clock','Uhrzeit',''],['sun','Sonne','','suns','sunl'],['wx','Wetter','','wxs'],['wind','Wind','km/h','windd'],['pos','Position','Breite · Länge']];
  const ex=[];
  if(!live&&!bike)ex.push(['lastkm','Letzter km','min/km']);
  if(!live&&!bike)ex.push(['steps','Schritte','','cad']);
  if(nav.on)ex.unshift(['remain','Restweg',''],['eta','Ankunft','']);
  const all=ex.concat(tl);while(all.length%3)all.push(['_','','']);
  const tile=x=>x[0]==='_'?'<div></div>':'<div><i'+(x[4]?' id="t_'+x[4]+'"':'')+'>'+x[1]+'</i><b id="t_'+x[0]+'">–</b><small'+(x[3]?' id="t_'+x[3]+'"':'')+'>'+x[2]+'</small></div>';
  return '<div class="chips">'+(live?'<span class="chip on">⏱ live-tacho</span><span class="chip out">'+SP(sport).i+' '+SP(sport).n+'</span>':'<span class="chip on">'+SP(sport).i+' '+SP(sport).n+'</span><span class="chip" style="color:var(--red);border-color:#5a2a24">● '+(rec.st==='pause'?'pausiert':'aufnahme')+'</span>')+'</div>'
  +'<div class="spd"><div id="t_main">–</div><div class="u">km/h</div><div class="sub" id="t_sub"></div></div>'
  +'<div class="gps" id="t_gps"></div><div class="tt" id="r_t">0:00:00</div><div class="gps">'+(live?'seit Tacho-Start':'Gesamtzeit')+'</div>'
  +'<div class="tgrid">'+all.map(tile).join('')+'</div>'
  +(live?'<div class="row"><button class="btn p f" data-act="rstart">⏺ Aufnahme starten</button><button class="btn g f" data-act="treset">↺ Zurücksetzen</button></div>'
        +'<div class="row"><button class="btn g f" data-act="hr">❤ Puls</button><button class="btn g f" data-act="tlive0">'+ic('map',20)+' Karte</button></div>'
     :'<div class="row"><button class="btn g f" data-act="rpause">'+(rec.st==='run'?'⏸ Pause':'▶ Weiter')+'</button><button class="btn d f" data-act="rstop">■ Beenden</button></div>'
        +'<div class="row"><button class="btn g f" data-act="photo" data-id="rec">'+ic('cam',20)+' Foto <span id="t_photo">0</span></button><button class="btn g f" data-act="hr">❤ Puls</button><button class="btn g f" data-act="mapmin">'+ic('map',20)+' Karte</button></div>')
  +'<p class="hint">Geschwindigkeit, Höhe, Steigung und Richtung kommen vom GPS, die Richtung im Stand vom Kompass des Handys. Werte im Wald, zwischen Häusern und im Stillstand sind ungenauer. Der Bildschirm bleibt an.</p>';
}
function offSelHTML(){
  return '<div class="dh"><button class="back" data-act="offcancel">'+ic('back',20)+'</button><h2>Offline-Karte laden</h2></div>'
  +'<p class="hint" style="margin-top:0">Verschiebe und zoome die Karte, bis das Gebiet im Rahmen liegt.</p>'
  +'<input class="t" id="dlname" placeholder="Name, z. B. Ostalb" autocomplete="off">'
  +'<div class="row"><select class="t" id="dlz" style="flex:1"><option value="13">bis Stufe 13 (Übersicht)</option><option value="14">bis Stufe 14</option><option value="15" selected>bis Stufe 15 (Wege)</option><option value="16">bis Stufe 16 (Details)</option></select></div>'
  +'<div class="bar"><i id="dlbar"></i></div><p class="hint" id="dlinfo"></p>'
  +'<div class="row" style="margin-top:4px"><button class="btn p f" id="dlgo" data-act="dlgo">'+ic('dl',20)+' Herunterladen</button><button class="btn d" id="dlstop" data-act="dlstop" hidden>Abbrechen</button></div>';
}

/* --- Seiten --- */
function renderPage(){
  isPage.busy=true;
  const pm=window._pmap;if(pm){pm.remove();window._pmap=null}
  page.innerHTML=S.tab==='home'?homeHTML():S.tab==='settings'?settingsHTML():(S.pv==='photos'?photosHTML():S.pv==='card'?cardHTML():profileHTML());
  isPage.busy=false;
  paintThumbs(page);loadPhotos(page);
  if(S.tab==='profile'&&S.pv==='card')cardAfter();
  if(S.tab==='home'){wxAttach();loadWx()}
  if(S.tab==='home'&&!S.offline&&needNear()&&!near.loading)loadNear();
  if(S.tab==='profile'&&S.pv==='main')profAfter();
  if(S.tab==='settings')idbCount('tiles').then(n=>{const e=$('#tcount');if(e)e.textContent=(n||0)+' Kacheln · ~'+Math.round((n||0)*.02)+' MB'});
}
/* ---------- Home-Ring: Wochenziel / aktuelle km / Tacho ---------- */
const APP_VER='3.14';
/* ---------- Intro (9:16, Linie zeichnet sich, Ring schließt sich um die Route) ---------- */
/* ---------- Einführung (Diashow beim ersten Start, später unter Einstellungen) ---------- */
const OB_STROKE='fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"';
const ONB=()=>[
 ['willkommen bei tourwerk','Deine eigene Outdoor-App für Wandern, Rad und Laufen. Planen, aufzeichnen, navigieren, teilen. Alles bleibt auf deinem Gerät.',LOGO({s:200,sw:1.8})],
 ['route planen','Tippe Punkte auf die Karte und Tourwerk berechnet den Weg mit Höhenprofil, für Wandern, Rad, Rennrad und MTB. '+(ORS_DEFAULT?'Das funktioniert sofort, ein Schlüssel für den Routing-Dienst ist eingebaut.':'Den kostenlosen Schlüssel dafür holst du dir in den Einstellungen bei heigit.org.'),'<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M20 120C50 60 80 150 110 90S160 50 180 70" stroke-width="1.6"/><circle cx="20" cy="120" r="5" stroke="#5fd38a"/><circle cx="110" cy="90" r="4"/><circle cx="180" cy="70" r="5" fill="#fff"/><path d="M20 180h160" stroke="#333"/><path d="M20 176C60 150 80 178 110 160S160 150 180 168" stroke="#7fb2e5"/></svg>'],
 ['aufzeichnen & navigieren','Im Tab Aufzeichnen startest du deine Tour. Mit einer geplanten Route bekommst du Sprachansagen. GPX-Dateien importierst und exportierst du jederzeit.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><circle cx="100" cy="100" r="62"/><circle cx="100" cy="100" r="22" fill="#ff6b5b" stroke="none"/><path d="M100 18v-0.1M100 182v.1M18 100h.1M182 100h-.1" stroke-width="3"/></svg>'],
 ['der tacho','Die Geschwindigkeit steht groß im Mittelpunkt. Dazu Höhe, Steigung, Richtung, Puls, Sonne und Wetter. Der Tacho hat einen eigenen Tab in der unteren Leiste.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M30 150A80 80 0 1 1 170 150" stroke-width="1.6"/><path d="M100 150l36-44" stroke="#e8b04b" stroke-width="2"/><circle cx="100" cy="150" r="5" fill="#e8b04b" stroke="none"/><text x="100" y="188" fill="#fff" stroke="none" font-size="22" font-weight="200" text-anchor="middle" font-family="Helvetica,Arial,sans-serif">km/h</text></svg>'],
 ['fotos & erinnerungen','Mach Fotos unterwegs, schreibe Notizen zur Tour und teile sie. Aus Route, Daten und einem Hintergrund oder Foto entsteht ein Bild zum Teilen, auch als Story.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><rect x="40" y="40" width="120" height="120" rx="10"/><circle cx="76" cy="78" r="10"/><path d="M40 140l36-34 26 22 24-18 34 30"/><path d="M60 175h80" stroke="#333"/></svg>'],
 ['offline & wetter','Lade Kartengebiete herunter und sei auch ohne Netz unterwegs. Das aktuelle Wetter erscheint auf Home und im Tacho.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M60 140h80a28 28 0 0 0 4-55 40 40 0 0 0-76 8 24 24 0 0 0-8 47z"/><circle cx="150" cy="56" r="14" stroke="#e8b04b"/><path d="M80 160v10M105 160v10M130 160v10" stroke="#7fb2e5"/></svg>']
];
/* Neuigkeiten je Version: erscheinen nach einem Update einmal als Vollbild. Fünfter Wert: nur in der Fassung 'play' oder 'direkt' */
const NEWS=[
 ['zuverlässiger unterwegs','Die Aufzeichnung läuft jetzt im Android-Dienst und damit auch bei gesperrtem Bildschirm. Der Bildschirm muss dafür nicht mehr anbleiben, das spart Akku. Höhenmeter werden geglättet gezählt.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><rect x="62" y="24" width="76" height="152" rx="12"/><path d="M78 120c10-30 18 14 28-12s12-8 18-20" stroke="#5fd38a" stroke-width="1.8"/><circle cx="100" cy="158" r="4"/><path d="M88 36h24"/></svg>','3.7'],
 ['navigation spricht','Die Sprachansage nutzt jetzt die Sprachausgabe von Android und ist damit in der App wirklich zu hören.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M50 84h26l34-28v88l-34-28H50z"/><path d="M128 78a30 30 0 0 1 0 44M144 62a52 52 0 0 1 0 76" stroke="#e8b04b"/></svg>','3.7'],
 ['deine touren sind sicherer','Touren liegen in einem größeren Speicher, deine bisherigen wurden übernommen. Beim Beenden wird zuerst gespeichert und dann nach dem Namen gefragt. Die Sicherung kann jetzt auch Fotos enthalten.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M100 24l56 22v44c0 40-26 68-56 86-30-18-56-46-56-86V46z"/><path d="M74 100l18 18 36-40" stroke="#5fd38a" stroke-width="1.8"/></svg>','3.7'],
 ['besser bei schlechtem netz','„Touren in der Nähe“ zeigt bei überlasteten Servern den letzten Stand, und Routing und Wetter hängen bei schlechtem Netz nicht mehr.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M148 100a48 48 0 1 1-14-34"/><path d="M150 44v26h-26" stroke="#5fd38a"/><path d="M100 76v28l18 12"/></svg>','3.7'],
 ['schritte von der uhr','Tourwerk kann die Schritte jetzt aus Health Connect lesen, also von Handy und Smartwatch zusammen und ohne Doppelzählung. Einschalten in den Einstellungen.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><rect x="68" y="62" width="64" height="76" rx="16"/><path d="M80 62l6-30h28l6 30M80 138l6 30h28l6-30"/><path d="M86 106c6-14 12 8 18-6s8-2 12-10" stroke="#5fd38a" stroke-width="1.8"/></svg>','3.8'],
 ['karten merken, ring wechselt','Kartenausschnitte, die du ansiehst, bleiben jetzt automatisch für unterwegs gespeichert. Der Ring auf Home hat den neuen Modus „Wechselnd“, und die Zurück-Taste schließt zuerst offene Fenster.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M30 60l46-20 48 20 46-20v100l-46 20-48-20-46 20z"/><path d="M76 40v100M124 60v100"/><circle cx="150" cy="150" r="26" stroke="#5fd38a" stroke-dasharray="110 54" fill="#000"/></svg>','3.8'],
 ['routenplanung läuft wieder','Der Routing-Dienst openrouteservice ist auf eine neue Adresse umgezogen, die alte wurde abgeschaltet. Tourwerk nutzt jetzt die neue. Den kostenlosen Schlüssel bekommst du unter account.heigit.org, ein vorhandener gilt weiter.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M30 150C60 90 90 170 120 110S160 60 172 50" stroke-width="1.6"/><circle cx="30" cy="150" r="5" stroke="#5fd38a"/><circle cx="172" cy="50" r="5" fill="#fff"/></svg>','3.9'],
 ['einstellungen in der leiste','Die Einstellungen haben jetzt einen eigenen Reiter unten rechts. Die Offline-Karten findest du dort als Abschnitt. Den Schlüssel für die Routenplanung holst du ebenfalls dort über „Schlüssel holen“.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><circle cx="100" cy="100" r="24"/><path d="M100 30v22M100 148v22M30 100h22M148 100h22M50 50l16 16M134 134l16 16M50 150l16-16M134 66l16-16"/></svg>','3.11'],
 ['routenplanung ohne einrichten','Der Schlüssel für den Routing-Dienst ist jetzt eingebaut. Routen planen geht sofort. Wer mag, trägt in den Einstellungen weiterhin einen eigenen ein, der hat dann Vorrang.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><circle cx="70" cy="100" r="26"/><path d="M96 100h78M150 100v22M168 100v16"/><circle cx="70" cy="100" r="7" stroke="#5fd38a"/></svg>','3.12'],
 ['jetzt über google play','Neue Versionen von Tourwerk kommen ab jetzt von selbst aus dem Play Store. Deine Touren, Fotos, Karten und Einstellungen sind noch da.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M66 44v112l92-56z"/><path d="M36 124c10-24 16 8 26-14" stroke="#5fd38a" stroke-width="1.8"/></svg>','3.14','play'],
 ['tourwerk zieht um','Neue Versionen gibt es ab jetzt nur noch über Google Play. Gleich siehst du, wie du umsteigst. Deine Touren, Fotos und Karten bleiben dabei erhalten.','<svg viewBox="0 0 200 200" '+OB_STROKE+'><path d="M66 44v112l92-56z"/><path d="M36 124c10-24 16 8 26-14" stroke="#5fd38a" stroke-width="1.8"/></svg>','3.14','direkt']
].filter(n=>!n[4]||(n[4]==='direkt')===!!U);
let onbI=0,ONBS=[];
function onbDone(){LS.set('onb',true);LS.set('seenver',APP_VER);const e=document.getElementById('onb');if(e){e.hidden=true;e.innerHTML=''}}
function showOnb(slides){
  const e=document.getElementById('onb');if(!e)return;onbI=0;ONBS=slides||ONB().concat(NEWS.filter(n=>n[3]===APP_VER));e.hidden=false;
  e.innerHTML='<button class="sk" data-act="onbskip">überspringen</button><div class="sl" id="onbsl">'+ONBS.map((o,i)=>'<div class="sd'+(i?'':' on')+'"><div class="il">'+o[2]+'</div>'+(o[3]?'<small class="tg">Neu in Version '+o[3]+'</small>':'')+'<h2>'+o[0]+'</h2><p>'+o[1]+'</p></div>').join('')+'</div><div class="ft"><div class="dots">'+ONBS.map((o,i)=>'<i class="'+(i?'':'on')+'"></i>').join('')+'</div><button class="btn p nx" data-act="onbnext" id="onbnx">'+(ONBS.length>1?'Weiter':"Los geht's")+'</button></div>';
  const sl=document.getElementById('onbsl');sl.onscroll=()=>{const i=Math.round(sl.scrollLeft/sl.clientWidth);if(i!==onbI){onbI=i;onbSync()}};
}
function onbSync(){const sd=document.querySelectorAll('#onb .sd'),dt=document.querySelectorAll('#onb .dots i');sd.forEach((x,i)=>x.classList.toggle('on',i===onbI));dt.forEach((x,i)=>x.classList.toggle('on',i===onbI));const b=document.getElementById('onbnx');if(b)b.textContent=onbI===ONBS.length-1?"Los geht's":'Weiter'}
function onbNext(){if(onbI>=ONBS.length-1){onbDone();return}const sl=document.getElementById('onbsl');onbI++;sl.scrollTo({left:sl.clientWidth*onbI,behavior:'smooth'});onbSync()}
/* Nach einem Update: nur die Folien, die neuer sind als die zuletzt gesehene Version */
function showNews(all){
  const seen=LS.get('seenver','3.6'),sl=NEWS.filter(n=>all||vNum(n[3])>vNum(seen));
  if(!sl.length){LS.set('seenver',APP_VER);return}
  showOnb(sl);
}
function afterIntro(){if(!LS.get('onb',false))showOnb();else showNews()}
let introT=0;
function introHide(){const e=document.getElementById('intro');if(!e)return;clearTimeout(introT);e.classList.add('out');setTimeout(()=>{e.innerHTML='';e.style.display='none';afterIntro()},700)}
function showIntro(){
  const e=document.getElementById('intro');if(!e)return;clearTimeout(introT);e.className='';e.style.display='flex';
  let ct='';const r=mkRnd(42);for(let k=0;k<18;k++){const y0=8+k*9.2,a=r()*6.28,b=r()*6.28;let d='';for(let x=0;x<=100;x+=4){const y=y0+Math.sin(x/100*5+a+k*.2)*3.2+Math.sin(x/100*11+b)*1.1;d+=(x?'L':'M')+x+' '+y.toFixed(2)}ct+='<path style="animation-delay:'+(k*.07)+'s,0s" d="'+d+'"/>'}
  e.innerHTML='<svg class="ct" viewBox="0 0 100 178" preserveAspectRatio="xMidYMid slice">'+ct+'</svg><div class="lgw">'+LOGO({s:64,pulse:1,sw:2.4})+'</div><div class="wm">tourwerk</div><div class="sb">wandern · rad · laufen</div><div class="vr">v'+APP_VER+'</div>';
  e.onclick=introHide;introT=setTimeout(introHide,5200);
}
let ringMode=LS.get('ringmode','auto'); // auto = Wochenziel, bei laufender Aufnahme aktuelle km
const RING_NAMES={auto:'Automatisch',km:'Aktuelle km',speed:'Tacho',goal:'Wochenziel',rot:'Wechselnd (alle 5 s)'};
const ringEff=()=>ringMode==='auto'?(rec.st!=='idle'?'km':'goal'):ringMode==='rot'?['km','speed','goal'][Math.floor(Date.now()/5000)%3]:ringMode;
function ringGps(){if(S.tab!=='home')return;if(ringMode==='km'||ringMode==='speed'||ringMode==='rot')tachoOn();else if(rec.st==='idle')tachoOff()}
function ringCard(){
  const ws=weekStart(Date.now()),wk=done().filter(t=>t.date>=ws),wkm=wk.reduce((s,t)=>s+(t.dist||0),0)/1000,C=2*Math.PI*40;
  const recOn=rec.st!=='idle',m=ringEff();
  const fresh=!!T.ts&&Date.now()-T.ts<6000,sport=recOn?rec.sport:S.sport;
  let pr,big,unit='',t1,t2,t3;
  if(m==='goal'){pr=Math.min(1,wkm/(cfg.goal||1));big=Math.round(pr*100)+'%';t1='Wochenziel';t2=nf(wkm,1)+' von '+cfg.goal+' km';t3=wk.length+' Aktivität'+(wk.length===1?'':'en')+' diese Woche'}
  else{
    const sp=fresh?T.sp:0;
    const dist=recOn?rec.dist:T.odo, mx=recOn?rec.max:T.max;
    const wait=!fresh?'Warte auf GPS …':'';
    if(m==='km'){pr=Math.min(1,dist/1000/(cfg.goal||1));big=nf(dist/1000,1);unit='km';t1=recOn?'Aktuelle Tour':'Tacho · Strecke';t2=nf(dist/1000,1)+' km · '+kmhS(sp)+' km/h';t3=wait||(recOn?'Zeit '+fmtClock(recEl()/1000):'seit Tacho-Start')}
    else{const sc=SP(sport).bike?45:(sport==='run'?20:9);pr=Math.min(1,sp*3.6/sc);big=kmhS(sp);unit='km/h';t1='Tacho';t2='Pace '+paceOf(sp)+' min/km';t3=wait||'Max '+kmhS(mx)+' km/h'}
  }
  const col=pr>=1?'#5fd38a':'#fff';
  return '<div class="card" id="ringcard"><div class="goal"><div class="ring" data-act="ringmode" style="cursor:pointer"><svg viewBox="0 0 96 96" width="96" height="96"><circle cx="48" cy="48" r="40" fill="none" stroke="#262626" stroke-width="2"/><circle cx="48" cy="48" r="40" fill="none" stroke="'+col+'" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="'+(C*pr)+' '+C+'" transform="rotate(-90 48 48)"/><circle cx="'+(48+40*Math.sin(pr*2*Math.PI))+'" cy="'+(48-40*Math.cos(pr*2*Math.PI))+'" r="4.5" fill="'+col+'"/></svg><b>'+big+(unit?'<small>'+unit+'</small>':'')+'</b></div>'
   +'<div><small style="color:var(--mut)">'+t1+'</small><h3>'+t2+'</h3><span class="hint">'+t3+'</span><span class="hint" style="opacity:.55;display:block">Ring antippen: '+RING_NAMES[ringMode]+'</span></div></div>'
   +'<div class="row"><button class="btn p f" data-act="gorec">Aufnahme starten</button><button class="btn g f" data-act="goal">Ziel ändern</button></div></div>';
}
setInterval(()=>{if(S.tab!=='home'||S.offSel||page.hidden)return;const m=ringEff();if(m==='goal'&&ringMode!=='rot')return;const e=document.getElementById('ringcard');if(e)e.outerHTML=ringCard()},1000);
/* ---------- Wetter (Open-Meteo, kostenlos, ohne Key) ---------- */
/* --- Wetter-Look aus WetterWerk 3.3 (WMO-Texte, Linien-Icons) --- */
const WMO = {0:['Klar','☀️','🌙'],1:['Überwiegend klar','🌤️','🌙'],2:['Teils bewölkt','⛅','☁️'],3:['Bedeckt','☁️','☁️'],
  45:['Nebel','🌫️'],48:['Reifnebel','🌫️'],51:['Leichter Niesel','🌦️','🌧️'],53:['Nieselregen','🌦️','🌧️'],55:['Starker Niesel','🌧️'],
  56:['Gefrierender Niesel','🌧️'],57:['Gefrierender Niesel','🌧️'],61:['Leichter Regen','🌦️','🌧️'],63:['Regen','🌧️'],65:['Starker Regen','🌧️'],
  66:['Gefrierender Regen','🌧️'],67:['Gefrierender Regen','🌧️'],71:['Leichter Schnee','🌨️'],73:['Schnee','🌨️'],75:['Starker Schnee','❄️'],77:['Schneegriesel','🌨️'],
  80:['Leichte Schauer','🌦️','🌧️'],81:['Regenschauer','🌦️','🌧️'],82:['Heftige Schauer','⛈️'],85:['Schneeschauer','🌨️'],86:['Starke Schneeschauer','❄️'],
  95:['Gewitter','⛈️'],96:['Gewitter, Hagel','⛈️'],99:['Schweres Gewitter, Hagel','⛈️']};
const wText = c => (WMO[c] || ['—'])[0];
function wKind(c, day = true) {
  if (c === 0) return day ? 'clear_day' : 'clear_night';
  if (c === 1) return day ? 'partly_day' : 'partly_night';
  if (c === 2) return 'cloudy'; if (c === 3) return 'overcast';
  if (c === 45 || c === 48) return 'fog';
  if (c >= 51 && c <= 55) return 'drizzle';
  if ([56, 57, 66, 67].includes(c)) return 'sleet';
  if (c >= 61 && c <= 65) return 'rain';
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return 'snow';
  if (c === 80 || c === 81) return day ? 'showers_day' : 'showers_night';
  if (c === 82) return 'rain'; if (c >= 95) return 'thunder';
  return 'cloudy';
}
// Feine Linien-Icons im Ruhepol-Stil (Farbe nur als Akzent: Sonne, Tropfen, Blitz)
const CLOUD = '<path class="cl" d="M7.5 18.5h9.2a3.8 3.8 0 0 0 .4-7.6 5.4 5.4 0 0 0-10.4 1.1 3.3 3.3 0 0 0 .8 6.5z"/>';
const CLOUD_UP = '<path class="cl" d="M7.5 15h9.2a3.6 3.6 0 0 0 .4-7.2 5.2 5.2 0 0 0-10 1A3.1 3.1 0 0 0 7.5 15z"/>';
const SUN = (x, y, r) => { let p = `<circle class="sun core" cx="${x}" cy="${y}" r="${r}"/><g class="rays" style="transform-origin:${x}px ${y}px">`; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r1 = r + 1.8, r2 = r + 3.4; p += `<path class="sun" d="M${(x + r1 * Math.cos(a)).toFixed(2)} ${(y + r1 * Math.sin(a)).toFixed(2)}L${(x + r2 * Math.cos(a)).toFixed(2)} ${(y + r2 * Math.sin(a)).toFixed(2)}"/>`; } return p + '</g>'; };
const MOON = (x, y, s) => `<path class="moon" transform="translate(${x} ${y}) scale(${s})" d="M4.5 -3.8A5 5 0 1 0 4.5 4.6 4 4 0 0 1 4.5 -3.8z"/>`;
const DROPS = n => [[9, 17.5], [12.5, 17.5], [16, 17.5]].slice(0, n).map(([x, y]) => `<path class="drop" style="animation-delay:-${(x % 5) * .27}s" d="M${x} ${y}l-1 2.6"/>`).join('');
const ICONS = {
  clear_day: SUN(12, 12, 4.2), clear_night: MOON(11, 12, 1.25),
  partly_day: SUN(9, 8.5, 2.8) + '<path class="cl" d="M8.5 19h8.3a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9 .9 2.9 2.9 0 0 0 .4 5.7z"/>',
  partly_night: MOON(8, 8.5, .8) + '<path class="cl" d="M8.5 19h8.3a3.3 3.3 0 0 0 .3-6.6 4.7 4.7 0 0 0-9 .9 2.9 2.9 0 0 0 .4 5.7z"/>',
  cloudy: CLOUD, overcast: '<path class="dim" d="M6 13.4a3.6 3.6 0 0 1 4.7-5.9"/>' + CLOUD,
  fog: CLOUD_UP + '<path class="dim" d="M5 18h14M7 21h10"/>',
  drizzle: CLOUD_UP + '<path class="drop" d="M9 18.2v1M12.5 18.2v1M16 18.2v1"/>',
  rain: CLOUD_UP + DROPS(3), sleet: CLOUD_UP + '<path class="drop" d="M9 17.5l-1 2.6"/><path class="snow" d="M13.5 18.5h.01M16.5 20h.01"/>',
  snow: CLOUD_UP + '<path class="snow" d="M9 18.3h.01M12.5 20h.01M16 18.3h.01M10.7 21.6h.01M14.3 21.6h.01" stroke-width="2"/>',
  showers_day: SUN(16.5, 6.5, 2.2) + CLOUD_UP + DROPS(3), showers_night: MOON(16, 6.5, .65) + CLOUD_UP + DROPS(3),
  thunder: CLOUD_UP + '<path class="bolt" d="M12.8 15.2l-2 3.4h2.6l-1.6 3.4"/>'
};
const wImg = (c, day = true) => `<svg class="wi" viewBox="0 0 24 24" aria-label="${esc(wText(c))}">${ICONS[wKind(c, day)] || CLOUD}</svg>`;
const WX={d:LS.get('wx',null),loading:false,err:'',fail:0};
const WCODE=c=>wText(c);
const wxDir=d=>COMP[Math.round(d/45)%8];
function wxPos(){if(S.pos)return S.pos;const c=map.getCenter();return [c.lat,c.lng]}
function wxPaint(){const e=document.getElementById('wxcard');if(e&&S.tab==='home'){e.outerHTML=wxCard();wxAttach()}}
async function loadWx(force){
  if(WX.loading||S.offline)return;const d=WX.d,ll=wxPos();
  if(!force){if(Date.now()-WX.fail<12e4)return;if(d&&Date.now()-d.t<9e5&&hv([d.lat,d.lon],ll)<5000)return}
  WX.loading=true;if(!d)wxPaint();
  try{
    const r=await fx('https://api.open-meteo.com/v1/forecast?latitude='+ll[0].toFixed(3)+'&longitude='+ll[1].toFixed(3)+'&current=temperature_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,is_day&hourly=temperature_2m,precipitation_probability,weather_code,is_day&forecast_hours=7&wind_speed_unit=kmh&timezone=auto',null,12000);
    if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json(),c=j.current,h=j.hourly;
    const nd={t:Date.now(),lat:ll[0],lon:ll[1],place:d&&hv([d.lat,d.lon],ll)<15000?d.place:'',cur:{temp:c.temperature_2m,feel:c.apparent_temperature,rain:c.precipitation,code:c.weather_code,wind:c.wind_speed_10m,dir:c.wind_direction_10m,gust:c.wind_gusts_10m,day:c.is_day},
      h:[1,2,3,4,5].map(i=>({h:h.time[i].slice(11,13),temp:h.temperature_2m[i],pop:h.precipitation_probability[i],code:h.weather_code[i],day:h.is_day[i]}))};
    WX.d=nd;WX.err='';LS.set('wx',nd);
    if(!nd.place)placeName(ll).then(n=>{if(n&&WX.d===nd){nd.place=n.split(',')[0];LS.set('wx',nd);wxPaint()}});
  }catch(e){
    WX.fail=Date.now();WX.err='Wetter nicht erreichbar (Internet?)';
  }
  WX.loading=false;wxPaint();
}
function wxCard(){
  const d=WX.d;
  if(!d)return '<div class="card" id="wxcard"><small style="color:var(--mut)">Wetter</small><p class="hint" style="margin:6px 0 0">'+(WX.loading?'Lade Wetter …':esc(WX.err||(S.offline?'Offline-Modus: kein Wetter.':'Wetter wird geladen …')))+'</p></div>';
  const c=d.cur,age=new Date(d.t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'}),day=c.day!==0;
  return '<div class="card" id="wxcard"><canvas id="wxCanvas" aria-hidden="true"></canvas>'
   +'<div class="wxtop"><div><small style="color:var(--mut)">Wetter'+(d.place?' · '+esc(d.place):'')+'</small><div class="wt">'+Math.round(c.temp)+'°</div></div><div id="wxIcon" class="hero-ico">'+wImg(c.code,day)+'</div></div>'
   +'<h3 style="margin:6px 0 2px">'+wText(c.code)+', gefühlt '+Math.round(c.feel)+'°</h3><span class="hint">Wind '+Math.round(c.wind)+' km/h '+wxDir(c.dir)+(c.gust>c.wind+8?' · Böen '+Math.round(c.gust):'')+' · Regen '+nf(c.rain,1)+' mm</span>'
   +'<div class="wh">'+d.h.map(x=>'<div><i>'+x.h+' Uhr</i><span class="hi">'+wImg(x.code,x.day!==0)+'</span><b>'+Math.round(x.temp)+'°</b><small>'+(x.pop==null?'':x.pop+' %')+'</small></div>').join('')+'</div>'
   +'<span class="hint">Stand '+age+' · open-meteo.com</span></div>';
}
/* Animation hinter der Temperatur (aus WetterWerk, ruhig und sparsam) */
const WxA=(()=>{
  let cv,ctx,frameN=0,ax=0,ay=0,W=0,H=0,dpr=1,kind='clear_day',wind=0,parts=[],raf=0,last=0,flash=0,nextFlash=0,t0=0;
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,rnd=(a,b)=>a+Math.random()*(b-a);
  const SRC={clear_day:[12,12],partly_day:[9,8.5],showers_day:[16.5,6.5],clear_night:[11,12],partly_night:[8,8.5],showers_night:[16,6.5]};
  function size(){const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=Math.max(1,r.width);H=Math.max(1,r.height);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);build();anchor()}
  function anchor(){const sv=document.querySelector('#wxIcon svg'),r=cv.getBoundingClientRect(),p=SRC[kind]||[12,12];if(!sv){ax=W*.84;ay=H*.17;return}const b=sv.getBoundingClientRect();ax=b.left-r.left+b.width*p[0]/24;ay=b.top-r.top+b.height*p[1]/24}
  function cfgOf(k){switch(k){
    case 'drizzle':return{rain:38,len:7,sp:330,clouds:2};case 'rain':return{rain:80,len:13,sp:560,clouds:3};
    case 'showers_day':case 'showers_night':return{rain:62,len:11,sp:480,clouds:3,sun:k==='showers_day',moon:k==='showers_night'};
    case 'thunder':return{rain:100,len:15,sp:640,clouds:4,bolt:1};case 'sleet':return{rain:36,len:9,sp:380,snow:34,clouds:3};
    case 'snow':return{snow:70,clouds:3};case 'fog':return{fog:1,clouds:2};case 'overcast':return{clouds:5};case 'cloudy':return{clouds:3,sun:0};
    case 'partly_day':return{clouds:2,sun:1};case 'partly_night':return{clouds:2,stars:26,moon:1};case 'clear_night':return{stars:48,moon:1};default:return{sun:1}}}
  function build(){const c=cfgOf(kind);parts=[];const dens=Math.min(1.4,W/360);
    for(let i=0;i<(c.rain||0)*dens;i++)parts.push({t:'r',x:rnd(-40,W+40),y:rnd(-H,H),l:c.len*rnd(.7,1.3),v:c.sp*rnd(.8,1.2),a:rnd(.18,.5)});
    for(let i=0;i<(c.snow||0)*dens;i++)parts.push({t:'s',x:rnd(0,W),y:rnd(0,H),r:rnd(.8,2.2),v:rnd(18,44),ph:rnd(0,6.28),a:rnd(.35,.9)});
    for(let i=0;i<(c.stars||0);i++)parts.push({t:'st',x:rnd(0,W),y:rnd(0,H*.8),r:rnd(.5,1.3),ph:rnd(0,6.28),sp:rnd(.6,1.8)});
    for(let i=0;i<(c.clouds||0);i++)parts.push({t:'c',x:rnd(-60,W),y:rnd(H*.08,H*.62),w:rnd(110,200),v:rnd(5,13),a:rnd(.04,.08)*(kind==='overcast'?1.25:1)});
    for(let i=0;i<(c.fog?5:0);i++)parts.push({t:'f',x:rnd(-W,W),y:H*(.18+i*.15),w:rnd(W*.7,W*1.2),v:rnd(6,14)*(i%2?-1:1),a:rnd(.05,.1)});
    parts.cfg=c}
  function cloud(x,y,w,a,col){const h=w*.34;ctx.fillStyle=col;ctx.globalAlpha=a;ctx.beginPath();ctx.ellipse(x,y,w*.5,h*.5,0,0,6.283);ctx.ellipse(x-w*.22,y-h*.22,w*.26,h*.5,0,0,6.283);ctx.ellipse(x+w*.12,y-h*.38,w*.3,h*.62,0,0,6.283);ctx.fill()}
  function frame(now){
    if(!cv||!cv.isConnected||document.hidden){stop();return}
    raf=requestAnimationFrame(frame);if(now-last<30)return;
    const dt=Math.min(.1,(now-last)/1000||.03);last=now;if(!t0)t0=now;const T=(now-t0)/1000;if(!(frameN++%30))anchor();
    const c=parts.cfg||{};ctx.clearRect(0,0,W,H);
    if(c.sun){const pr=1+.06*Math.sin(T*.9),g=ctx.createRadialGradient(ax,ay,0,ax,ay,W*.62*pr);g.addColorStop(0,'rgba(232,176,75,.26)');g.addColorStop(.35,'rgba(232,176,75,.08)');g.addColorStop(1,'rgba(232,176,75,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      ctx.save();ctx.translate(ax,ay);ctx.rotate(T*.05);ctx.strokeStyle='rgb(232,176,75)';ctx.lineWidth=1;for(let k=0;k<12;k++){ctx.rotate(Math.PI/6);ctx.globalAlpha=.05+.04*Math.sin(T*1.2+k);ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(W*.7,0);ctx.stroke()}ctx.restore()}
    if(c.moon){const g=ctx.createRadialGradient(ax,ay,0,ax,ay,W*.42);g.addColorStop(0,'rgba(170,190,235,.14)');g.addColorStop(1,'rgba(170,190,235,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
    for(const p of parts){
      if(p.t==='st'){ctx.globalAlpha=.25+.6*(.5+.5*Math.sin(T*p.sp+p.ph));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}
      else if(p.t==='c'){p.x+=p.v*dt;if(p.x-p.w*.6>W){p.x=-p.w*.6;p.y=rnd(H*.08,H*.62)}cloud(p.x,p.y,p.w,p.a,'rgb(200,208,222)')}
      else if(p.t==='f'){p.x+=p.v*dt;if(p.v>0&&p.x>W)p.x=-p.w;if(p.v<0&&p.x+p.w<0)p.x=W;const g=ctx.createLinearGradient(p.x,0,p.x+p.w,0),col='200,208,222';g.addColorStop(0,'rgba('+col+',0)');g.addColorStop(.5,'rgba('+col+','+p.a+')');g.addColorStop(1,'rgba('+col+',0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(p.x,p.y,p.w,26)}
      else if(p.t==='r'){const sl=.16+wind*.004;p.y+=p.v*dt;p.x-=p.v*dt*sl;if(p.y>H+20){p.y=rnd(-60,-5);p.x=rnd(-20,W+60)}ctx.globalAlpha=p.a;ctx.strokeStyle='#7fb2e5';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.l*sl,p.y-p.l);ctx.stroke()}
      else if(p.t==='s'){p.y+=p.v*dt;p.x+=Math.sin(T*1.1+p.ph)*14*dt-wind*.12*dt;if(p.y>H+4){p.y=-4;p.x=rnd(0,W)}if(p.x<-6)p.x=W+4;ctx.globalAlpha=p.a;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}}
    if(c.bolt){if(now>nextFlash){flash=1;nextFlash=now+rnd(3500,8000);parts.bolt={x:rnd(W*.2,W*.8),seed:Math.random()}}
      if(flash>0){ctx.globalAlpha=flash*.16;ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);const b=parts.bolt;if(b&&flash>.45){ctx.globalAlpha=Math.min(1,flash*1.3);ctx.strokeStyle='rgb(232,176,75)';ctx.lineWidth=1.6;ctx.beginPath();let x=b.x,y=0,sd=b.seed;ctx.moveTo(x,y);while(y<H*.8){sd=(sd*9301+49297)%233280;x+=(sd/233280-.5)*26;y+=16+(sd%11);ctx.lineTo(x,y)}ctx.stroke()}flash-=dt*4.5}}
    ctx.globalAlpha=1}
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0}
  function start(){if(raf||reduce||document.hidden)return;last=0;raf=requestAnimationFrame(frame)}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(cv&&cv.isConnected)start()});
  return{attach(c,k,w){stop();cv=c;ctx=c.getContext('2d');kind=k;wind=w||0;nextFlash=performance.now()+1500;t0=0;size();start()},stop}
})();
function wxAttach(){const c=document.getElementById('wxCanvas');if(c&&WX.d)WxA.attach(c,wKind(WX.d.cur.code,WX.d.cur.day!==0),WX.d.cur.wind)}
setInterval(()=>{if(S.tab==='home'||S.tab==='tacho')loadWx()},3e5);
function homeHTML(){
  const ws=weekStart(Date.now()),wk=done().filter(t=>t.date>=ws),km=wk.reduce((s,t)=>s+(t.dist||0),0)/1000,pr=Math.min(1,km/(cfg.goal||1)),C=2*Math.PI*40,st=streak();
  let h='<div class="ph">'+'<span class="logo">'+LOGO({s:34})+'<h1>tourwerk<small class="ver">v'+APP_VER+'</small></h1></span>'+'</div>';
  h+=ringCard()+wxCard();
  h+='<div class="streak'+(st?' on':'')+'" style="margin-top:4px"><span class="fl">🔥</span><div><b>'+(st?st+' Woche'+(st>1?'n':'')+' in Folge aktiv':'Eine Serie starten')+'</b><span class="hint">'+(st?'Bleib dran – eine Tour pro Woche hält die Serie.':'Geh diese Woche einmal nach draußen.')+'</span></div></div>';
  h+=stepsHome();
  h+='<div class="sec"><h2>Touren in deiner Nähe</h2><button class="lnk" data-act="allnear">Alle ansehen</button></div>';
  if(S.offline)h+='<p class="hint">Offline-Modus aktiv.</p>';
  else if(near.loading&&!near.items.length)h+='<p class="hint">Suche '+SP(S.sport).list+' …</p>';
  else if(near.err)h+='<p class="hint err">'+esc(near.err)+'</p>';
  else if(!near.items.length)h+='<p class="hint">Keine '+SP(S.sport).list+' im Umkreis gefunden.</p>';
  else h+='<div class="hs">'+nearFiltered().slice(0,8).map(nearCard).join('')+'</div>';
  h+='<div class="sec"><h2>Deine Aktivitäten</h2></div>';
  const d=done().slice(0,25);
  if(!d.length)return h+'<p class="hint">Noch keine Aktivitäten. Starte eine Aufnahme oder importiere eine GPX-Datei unter Touren.</p>';
  return h+d.map(feedCard).join('');
}
function feedCard(t){
  const dt=new Date(t.date),ph=t.photos||[],sp=SP(t.sport);
  const med=ph.length?'<div class="photos">'+ph.map(p=>'<img data-photo="'+p+'" alt="">').join('')+'</div><div class="inset"><canvas data-thumb="'+t.id+'"></canvas></div>':'<canvas class="big" data-thumb="'+t.id+'"></canvas>';
  return '<div class="fc"><div class="fh"><div class="av">'+esc((cfg.name||'?')[0].toUpperCase())+'</div><div><b>'+esc(cfg.name)+'</b> '+(t.kind==='imp'?'hat eine Tour importiert.':sp.verb+'.')+'<small>'+dt.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})+' um '+dt.toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+(t.place?' · '+esc(t.place):'')+'</small></div></div>'
   +'<h3 data-act="open" data-id="'+t.id+'" style="cursor:pointer">'+esc(t.name)+'</h3>'
   +(t.note?'<p class="hint" style="margin:0 2px 10px">› '+esc(t.note)+'</p>':'')
   +'<div class="fs"><div><i>Zeit</i><b>'+fmtT(t.dur)+'</b></div><div><i>Distanz</i><b>'+fmtKm(t.dist||0)+' km</b></div><div><i>Geschwindigkeit</i><b>'+kmhS(t.dur?t.dist/t.dur:0)+' km/h</b></div><div><i>Höhenmeter</i><b>'+Math.round(t.asc||0)+' m</b></div></div>'
   +(t.stepCount?'<p class="hint" style="margin:-4px 2px 10px">👣 '+fmtSteps(t.stepCount)+' Schritte</p>':'')
   +'<div class="media" data-act="open" data-id="'+t.id+'" style="cursor:pointer;height:240px">'+med+'</div>'
   +'<div class="fa"><button class="'+(t.fav?'on':'')+'" data-act="fav" data-id="'+t.id+'">'+ic('heart',26)+'</button><button data-act="photo" data-cam="1" data-id="'+t.id+'">'+ic('cam',26)+'</button>'+(gpxOn()?'<button data-act="share" data-id="'+t.id+'">'+ic('share',26)+'</button>':'')+'<button data-act="cardopen" data-id="'+t.id+'">'+ic('pic',26)+'</button></div></div>';
}
/* ---------- Logo: offener Ring, die Route verlässt ihn und endet im Punkt ---------- */
const LOGO_RING="M44.7 13.6A22 22 0 1 0 50.4 19.3",LOGO_ROUTE="M19 42C24 33 29 44 34 34C38 27 43 24 48.6 16.4";
const LOGO=(o={})=>{const c=o.c||'#fff',sw=o.sw||2.6,z=o.s||34;return '<svg viewBox="0 0 64 64" width="'+z+'" height="'+z+'" fill="none" stroke="'+c+'" stroke-linecap="round" stroke-linejoin="round"'+(o.cls?' class="'+o.cls+'"':'')+' aria-label="tourwerk"><path class="lg-ring" pathLength="1" stroke-width="'+sw+'" d="'+LOGO_RING+'"/><path class="lg-route" pathLength="1" stroke-width="'+(sw*.72)+'" d="'+LOGO_ROUTE+'"/>'+(o.pulse?'<circle class="lg-track" cx="49.6" cy="15" r="5.2" stroke="#fff" stroke-opacity=".14" stroke-width=".5"/><circle class="lg-gring" pathLength="1" cx="49.6" cy="15" r="5.2" stroke="#5fd38a" stroke-width=".8"/>':'')+'<circle class="lg-dot" cx="49.6" cy="15" r="'+(o.pulse?2.2:3.4)+'" fill="'+c+'" stroke="none"/></svg>'};
function logoCanvas(c,x,y,z,col){c.save();c.translate(x,y);c.scale(z/64,z/64);c.strokeStyle=col||'#fff';c.fillStyle=col||'#fff';c.lineCap='round';c.lineJoin='round';c.lineWidth=2.6;c.stroke(new Path2D(LOGO_RING));c.lineWidth=1.9;c.stroke(new Path2D(LOGO_ROUTE));c.beginPath();c.arc(49.6,15,3.4,0,7);c.fill();c.restore()}
(()=>{const l=document.createElement('link');l.rel='icon';l.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#000"/><g transform="translate(9.6 9.6) scale(.7)" fill="none" stroke="#fff" stroke-linecap="round"><path stroke-width="3" d="M44.7 13.6A22 22 0 1 0 50.4 19.3"/><path stroke-width="2.2" d="M19 42C24 33 29 44 34 34C38 27 43 24 48.6 16.4"/><circle cx="49.6" cy="15" r="3.6" fill="#fff" stroke="none"/></g></svg>');document.head.appendChild(l)})();
/* ---------- Fotos, Erinnerungen & Teilen-Bilder ---------- */
const FONT='"Helvetica Neue",Helvetica,Arial,sans-serif';
const BG_NAMES=['Gipfel','Nebel','Abendrot','Wald','See','Weg'];
const CARD={bg:0,fmt:0,route:true,stats:true,img:null};
function mkRnd(a){a=(a|0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function ridge(c,W,H,y0,amp,col,r){const p=[0,1,2,3].map(()=>r()*6.28),f=[1.3,2.9,5.7,11].map(x=>x*(.8+r()*.4));c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=6){const u=x/W;let y=y0;[1,.5,.22,.1].forEach((a,i)=>{y+=Math.sin(u*f[i]*3.14+p[i])*amp*a});c.lineTo(x,y)}c.lineTo(W,H);c.closePath();c.fillStyle=col;c.fill()}
function bgDraw(c,W,H,i,seed){
  const r=mkRnd(seed+i*97),lg=st=>{const g=c.createLinearGradient(0,0,0,H);st.forEach(q=>g.addColorStop(q[0],q[1]));c.fillStyle=g;c.fillRect(0,0,W,H)};
  if(i===0){lg([[0,'#0b1626'],[.5,'#4f78a3'],[.75,'#c9dbea']]);
    const peaks=(base,amp,col,snow)=>{const n=9,pts=[[0,H]];for(let k=0;k<=n;k++){pts.push([W*k/n,base-amp*(k%2?.35+r()*.3:.7+r()*.3)])}pts.push([W,H]);c.beginPath();pts.forEach((q,k)=>k?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fillStyle=col;c.fill();
      if(snow){c.save();c.clip();const g=c.createLinearGradient(0,base-amp,0,base-amp*.45);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,base-amp,W,amp*.6);c.restore()}};
    peaks(H*.68,H*.3,'#5f7894',1);peaks(H*.78,H*.24,'#34495f',1);peaks(H*.9,H*.16,'#1a2a3a',0)}
  else if(i===1){lg([[0,'#1c2430'],[.55,'#7f8b99'],[1,'#c4ccd5']]);['#a3adb9','#7c8896','#566272','#2f3946'].forEach((col,k)=>ridge(c,W,H,H*(.5+k*.11),H*.07,col,r))}
  else if(i===2){lg([[0,'#10101c'],[.45,'#4d2a40'],[.75,'#d8693a'],[1,'#f4b76a']]);c.beginPath();c.arc(W*(.3+r()*.4),H*.66,W*.11,0,7);c.fillStyle='rgba(255,222,170,.95)';c.fill();['#3a1f2c','#2a1822','#1a0f16'].forEach((col,k)=>ridge(c,W,H,H*(.68+k*.1),H*.06,col,r))}
  else if(i===3){lg([[0,'#08130f'],[.6,'#1d4636'],[1,'#2e6a50']]);['#1d4a39','#153a2c','#0e2a20','#071812'].forEach((col,k)=>ridge(c,W,H,H*(.52+k*.11),H*.06,col,r));c.fillStyle='#050f0a';for(let x=-10;x<W;x+=W/22){const h=H*(.06+r()*.05),w=h*.38,y=H*.95;c.beginPath();c.moveTo(x,y);c.lineTo(x+w/2,y-h);c.lineTo(x+w,y);c.fill()}}
  else if(i===4){lg([[0,'#14243c'],[.4,'#8f7fa0'],[.55,'#f0b88a']]);const wy=H*.58,sd=seed+7;ridge(c,W,H,H*.5,H*.06,'#2a3b52',mkRnd(sd));
    c.save();c.beginPath();c.rect(0,wy,W,H-wy);c.clip();const g=c.createLinearGradient(0,wy,0,H);g.addColorStop(0,'#6a7f9c');g.addColorStop(1,'#101c2c');c.fillStyle=g;c.fillRect(0,wy,W,H-wy);
    c.globalAlpha=.4;c.translate(0,2*wy);c.scale(1,-1);ridge(c,W,H,H*.5,H*.06,'#1a2638',mkRnd(sd));c.restore();
    c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=Math.max(1,W/700);for(let k=0;k<34;k++){const y=wy+8+k*k*.9+k*6,x0=r()*W,l=W*(.08+r()*.2);if(y>H)break;c.beginPath();c.moveTo(x0,y);c.lineTo(x0+l,y);c.stroke()}}
  else{lg([[0,'#16233a'],[.45,'#c98a6a'],[.5,'#f0b383']]);ridge(c,W,H,H*.47,H*.05,'#3a3550',r);ridge(c,W,H,H*.5,H*.04,'#26283a',r);
    const g=c.createLinearGradient(0,H*.5,0,H);g.addColorStop(0,'#1d3a2c');g.addColorStop(1,'#0a1a12');c.fillStyle=g;c.fillRect(0,H*.5,W,H*.5);
    const ph=r()*6.28,P=t=>[W*(.5+.26*Math.sin(t*4.2+ph)*(1-t)),H*(1-t*.5)],N=60;
    for(let k=0;k<N;k++){const t0=k/N,t1=(k+1)/N,a=P(t0),b=P(t1),w0=W*.42*(1-t0)**1.4+3,w1=W*.42*(1-t1)**1.4+3;c.beginPath();c.moveTo(a[0]-w0/2,a[1]);c.lineTo(a[0]+w0/2,a[1]);c.lineTo(b[0]+w1/2,b[1]);c.lineTo(b[0]-w1/2,b[1]);c.closePath();c.fillStyle='rgba(232,214,184,'+(.9-.5*t0)+')';c.fill()}}
}
function cardRoute(c,t,x,y,w,h){
  const co=t.coords;if(!co||co.length<2)return;let la0=1e9,la1=-1e9,lo0=1e9,lo1=-1e9;co.forEach(p=>{la0=Math.min(la0,p[0]);la1=Math.max(la1,p[0]);lo0=Math.min(lo0,p[1]);lo1=Math.max(lo1,p[1])});
  const kx=Math.cos((la0+la1)/2*Math.PI/180),dw=(lo1-lo0)*kx||1e-6,dh=(la1-la0)||1e-6,k=Math.min(w/dw,h/dh),ox=x+(w-dw*k)/2,oy=y+(h-dh*k)/2,P=p=>[ox+(p[1]-lo0)*kx*k,oy+(la1-p[0])*k];
  c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=18;c.lineJoin='round';c.lineCap='round';c.strokeStyle='#fff';c.lineWidth=Math.max(4,c.canvas.width/160);c.beginPath();co.forEach((p,i)=>{const q=P(p);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1])});c.stroke();c.restore();
  const a=P(co[0]),b=P(co[co.length-1]),rr=c.canvas.width/80;c.fillStyle='#5fd38a';c.beginPath();c.arc(a[0],a[1],rr,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(b[0],b[1],rr,0,7);c.fill();c.strokeStyle='#000';c.lineWidth=3;c.stroke();
}
function wrapT(c,tx,mw){const w=tx.split(' '),ln=[];let cur='';w.forEach(x=>{const n=cur?cur+' '+x:x;if(c.measureText(n).width>mw&&cur){ln.push(cur);cur=x}else cur=n});if(cur)ln.push(cur);return ln.slice(0,2)}
function drawCard(cv,t){
  const W=1080,H=CARD.fmt?1920:1350;cv.width=W;cv.height=H;const c=cv.getContext('2d'),seed=(+t.id||1)%9973;
  if(CARD.bg==='photo'&&CARD.img){c.fillStyle='#000';c.fillRect(0,0,W,H);const k=Math.max(W/CARD.img.width,H/CARD.img.height),w=CARD.img.width*k,h=CARD.img.height*k;c.drawImage(CARD.img,(W-w)/2,(H-h)/2,w,h)}
  else bgDraw(c,W,H,CARD.bg==='photo'?0:CARD.bg,seed);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.35,'rgba(0,0,0,.05)');g.addColorStop(.6,'rgba(0,0,0,.12)');g.addColorStop(1,'rgba(0,0,0,.72)');c.fillStyle=g;c.fillRect(0,0,W,H);
  const dt=new Date(t.date),sp=SP(t.sport);c.fillStyle='#fff';c.textBaseline='alphabetic';
  c.font='300 34px '+FONT;c.globalAlpha=.78;c.fillText((dt.toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})+(t.place?' · '+t.place.split(',')[0]:'')).toLowerCase(),90,120);c.globalAlpha=1;
  c.font='200 84px '+FONT;const ln=wrapT(c,String(t.name||'').toLowerCase(),W-180);ln.forEach((x,i)=>c.fillText(x,90,215+i*96));
  const top=215+ln.length*96+30;
  if(CARD.route)cardRoute(c,t,90,top,W-180,(CARD.stats?H-top-480:H-top-220));
  if(CARD.stats){
    const col=[['distanz',fmtKm(t.dist||0),'km'],['zeit',fmtT(t.dur),''],['ø tempo',kmhS(t.dur?t.dist/t.dur:0),'km/h'],['höhenmeter',String(Math.round(t.asc||0)),'m']],cw=(W-180)/4,y=H-300;
    c.fillStyle='rgba(255,255,255,.25)';c.fillRect(90,y-80,W-180,2);
    col.forEach((q,i)=>{const x=90+i*cw;c.fillStyle='#fff';c.globalAlpha=.65;c.font='300 27px '+FONT;c.fillText(q[0],x,y-24+20);c.globalAlpha=1;let fz=72;c.font='200 '+fz+'px '+FONT;while(c.measureText(q[1]).width+(q[2]?64:0)>cw-14&&fz>38){fz-=4;c.font='200 '+fz+'px '+FONT}c.fillText(q[1],x,y+70);if(q[2]){const w=c.measureText(q[1]).width;c.globalAlpha=.65;c.font='300 26px '+FONT;c.fillText(q[2],x+w+8,y+70);c.globalAlpha=1}});
  }
  logoCanvas(c,86,H-128,64);
  c.font='300 36px '+FONT;c.fillText('tourwerk',160,H-83);c.textAlign='right';c.globalAlpha=.7;c.font='300 32px '+FONT;c.fillText(sp.n.toLowerCase(),W-90,H-83);c.globalAlpha=1;c.textAlign='left';
}
function cardHTML(){
  const t=findTour(S.cardFor),back='<div class="ph"><button class="back" data-act="cardback">'+ic('back',20)+'</button><h1 style="flex:1;margin-left:12px">Bild gestalten</h1></div>';
  if(!t)return back+'<p class="hint">Tour nicht gefunden.</p>';
  const ph=t.photos||[],isP=CARD.bg==='photo';
  return back+'<canvas id="cardc" class="cardc"></canvas>'
   +'<div class="sec" style="margin-top:6px"><h2>Hintergrund</h2></div><div class="bgs">'+BG_NAMES.map((n,i)=>'<div class="bgt'+(CARD.bg===i?' on':'')+'" data-act="cardbg" data-id="'+i+'"><canvas width="90" height="112" data-bgt="'+i+'"></canvas>'+n+'</div>').join('')
   +'<div class="bgt'+(isP?' on':'')+'" data-act="cardpick"><div class="pk">'+ic('cam',26)+'</div>Eigenes Foto</div></div>'
   +(ph.length?'<p class="hint">Fotos dieser Tour:</p><div class="pstrip">'+ph.map(p=>'<img data-photo="'+p+'" data-act="cardphoto" data-id="'+p+'" alt="">').join('')+'</div>':'')
   +'<div class="chips" style="margin:14px 0"><button class="chip '+(CARD.fmt?'':'on')+'" data-act="cardopt" data-v="fmt">4:5 Beitrag</button><button class="chip '+(CARD.fmt?'on':'')+'" data-act="cardopt" data-v="fmt">9:16 Story</button><button class="chip '+(CARD.route?'on':'')+'" data-act="cardopt" data-v="route">Route</button><button class="chip '+(CARD.stats?'on':'')+'" data-act="cardopt" data-v="stats">Werte</button></div>'
   +'<div class="row"><button class="btn p f" data-act="cardshare">'+ic('share',20)+' Teilen</button><button class="btn g f" data-act="cardsave">Als Bild speichern</button></div>';
}
function cardAfter(){const t=findTour(S.cardFor);if(!t)return;page.querySelectorAll('canvas[data-bgt]').forEach(cv=>bgDraw(cv.getContext('2d'),90,112,+cv.dataset.bgt,(+t.id||1)%9973));const cv=$('#cardc');if(cv)drawCard(cv,t)}
function cardRefresh(){const y=page.scrollTop;render();page.scrollTop=y}
async function cardExport(share){const t=findTour(S.cardFor),cv=$('#cardc');if(!t||!cv)return;cv.toBlob(async b=>{const f=new File([b],fname(t)+'-bild.png',{type:'image/png'});if(share){try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:t.name});return}}catch(e){if(e.name==='AbortError')return}}download(f.name,f,'image/png');toast('Bild gespeichert')},'image/png')}
$('#cardin').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{CARD.img=await createImageBitmap(f);CARD.bg='photo';cardRefresh()}catch(err){toast('Foto konnte nicht gelesen werden')}};
async function sharePhotos(t){
  const ph=t.photos||[];if(!ph.length){toast('Keine Fotos bei dieser Tour');return}
  const files=[];for(const id of ph){const b=await idbGet('photos',id);if(b)files.push(new File([b],fname(t)+'-'+(files.length+1)+'.jpg',{type:'image/jpeg'}))}
  try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share({files,title:t.name,text:t.name+(t.note?' – '+t.note:'')});return}}catch(e){if(e.name==='AbortError')return}
  files.forEach(f=>download(f.name,f,f.type));toast(files.length+' Foto(s) gespeichert');
}

function photosHTML(){
  const d=done(),has=t=>(t.photos&&t.photos.length)||t.note,A=d.filter(has),B=d.filter(t=>!has(t)),total=d.reduce((n,t)=>n+(t.photos||[]).length,0);
  let h='<div class="ph"><button class="back" data-act="profback">'+ic('back',20)+'</button><h1 style="flex:1;margin-left:12px">Fotos &amp; Erinnerungen</h1></div><p class="hint">'+total+' Foto'+(total===1?'':'s')+' in '+A.length+' Touren. Fotos nimmst du während der Aufnahme auf oder fügst sie hier einer Tour hinzu. Teilen geht pro Tour.</p>';
  const dts=t=>new Date(t.date).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'});
  h+=A.map(t=>'<div class="pgroup"><h3>'+esc(t.name)+'</h3><span class="hint">'+dts(t)+(t.place?' · '+esc(t.place):'')+'</span>'
    +((t.photos||[]).length?'<div class="pgrid">'+t.photos.map(p=>'<div class="pi"><img data-photo="'+p+'" alt=""><button class="x" data-act="pdel" data-id="'+p+'" data-tid="'+t.id+'">✕</button></div>').join('')+'</div>':'')
    +'<textarea data-ch="note" data-id="'+t.id+'" placeholder="Erinnerung zu dieser Tour …">'+esc(t.note||'')+'</textarea>'
    +'<div class="row"><button class="btn sm g" data-act="photo" data-cam="1" data-id="'+t.id+'">'+ic('cam',16)+' Kamera</button><button class="btn sm g" data-act="photo" data-id="'+t.id+'">'+ic('pic',16)+' Galerie</button>'+((t.photos||[]).length?'<button class="btn sm g" data-act="tshare" data-id="'+t.id+'">'+ic('share',16)+' Fotos teilen</button>':'')+'<button class="btn sm g" data-act="cardopen" data-id="'+t.id+'">'+ic('pic',16)+' Bild</button></div></div>').join('');
  if(B.length)h+='<div class="sec"><h2>Weitere Touren</h2></div>'+B.map(t=>'<div class="pgroup" style="padding:12px 0"><h3>'+esc(t.name)+'</h3><span class="hint">'+dts(t)+'</span><div class="row"><button class="btn sm g" data-act="photo" data-cam="1" data-id="'+t.id+'">'+ic('cam',16)+' Kamera</button><button class="btn sm g" data-act="photo" data-id="'+t.id+'">'+ic('pic',16)+' Galerie</button><button class="btn sm g" data-act="note1" data-id="'+t.id+'">Erinnerung</button><button class="btn sm g" data-act="cardopen" data-id="'+t.id+'">'+ic('pic',16)+' Bild</button></div></div>').join('');
  if(!d.length)h+='<p class="hint">Noch keine Touren.</p>';
  return h;
}
function profileHTML(){
  const a=agg(),all=tours(),plans=all.filter(t=>t.kind==='plan').length,used=[...new Set(done().map(t=>spk(t.sport)))],unl=ACH.filter(x=>x[3](a)).length,reg=LS.get('regions',[]),st=a.str;
  let h='<div class="ph"><span></span><div style="display:flex;gap:10px"><button class="icb" data-act="exportall" title="Sicherung">'+ic('share',22)+'</button></div></div>';
  h+='<div class="prof"><div class="av xl">'+esc((cfg.name||'?')[0].toUpperCase())+'</div><h1>'+esc(cfg.name)+'</h1><div class="chips" style="margin:0">'+(used.length?used:['hike']).map(k=>'<span class="chip out">'+SPORTS[k].n+'</span>').join('')+'</div></div>';
  h+='<div class="ftiles" style="margin-top:20px"><div class="ft" data-act="mine"><b>'+plans+'</b><div>Geplante Touren'+ic('tours',22)+'</div></div><div class="ft" data-act="mine"><b>'+a.n+'</b><div>Abgeschlossene Touren'+ic('chevr',20)+'</div></div><div class="ft" data-act="tophotos"><b>'+a.ph+'</b><div>Fotos'+ic('cam',22)+'</div></div><div class="ft" data-act="toach"><b>'+unl+'</b><div>Errungenschaften ✦</div></div></div>';
  h+='<div class="sec"><h2>Statistiken</h2></div><div class="st3"><div><i>Gemachte Touren</i><b>'+a.n+'</b></div><div><i>Distanz</i><b>'+nf(a.dist/1000,0)+' km</b></div><div><i>Zeit</i><b>'+fmtT(a.dur)+'</b></div></div><div class="st3"><div><i>Höhenmeter</i><b>'+nf(a.asc,0)+' m</b></div><div><i>Längste Tour</i><b>'+fmtKm(a.maxD)+' km</b></div><div><i>Serie</i><b>'+st+' Wo.</b></div></div>'+'<div class="st3"><div><i>Schritte auf Touren</i><b>'+fmtSteps(done().reduce((s,t)=>s+(t.stepCount||0),0))+'</b></div></div>';
  h+='<div id="pmap"></div><canvas id="wchart"></canvas>';
  h+='<div class="sec"><h2>Fotos &amp; Erinnerungen</h2><button class="lnk" data-act="tophotos">'+ic('chevr',22)+'</button></div><p class="hint">Fotos und Notizen pro Tour ansehen, teilen und als Bild mit Tourdaten gestalten.</p>';
  h+='<div class="sec"><h2>Karten</h2><button class="lnk" data-act="tooff">'+ic('chevr',22)+'</button></div>';
  h+=reg.length?'<div class="hs">'+reg.map(r=>'<div class="rc"><b>'+esc(r.name)+'</b><small>'+STYLES[r.style].n+' · '+nf(r.km||0,0)+' km²</small></div>').join('')+'</div>':'<p class="hint">Noch keine Offline-Karten.</p>';
  h+='<div class="sec"><h2>Serie</h2></div><div class="streak'+(st?' on':'')+'"><span class="fl">🔥</span><div><b>'+(st?st+' Woche'+(st>1?'n':'')+' in Folge':'Eine Serie starten')+'</b><span class="hint">Mindestens eine Tour pro Woche</span></div></div>';
  h+='<div class="sec" id="ach"><h2>Errungenschaften ('+unl+')</h2></div><div class="badges">'+ACH.map(x=>'<div class="bd '+(x[3](a)?'':'lock')+'"><div class="c">'+x[1]+'</div>'+x[2]+'</div>').join('')+'</div>';
  return h;
}
function profAfter(){
  const el=$('#pmap');if(el){
    const m=L.map(el,{zoomControl:false,attributionControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,touchZoom:false,boxZoom:false,keyboard:false});window._pmap=m;
    new CachedLayer(S.base==='sat'?'sat':S.base).addTo(m);const g=L.featureGroup().addTo(m);
    done().forEach(t=>{if(t.coords&&t.coords.length>1)L.polyline(thin(t.coords,300).map(c=>[c[0],c[1]]),{color:'#ffffff',weight:2,opacity:.9}).addTo(g)});
    if(g.getLayers().length)m.fitBounds(g.getBounds(),{padding:[20,20]});else m.setView(map.getCenter(),9);
  }
  const cv=$('#wchart');if(!cv)return;const w=cv.clientWidth,h=cv.clientHeight,dpr=devicePixelRatio||1;cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  const now=weekStart(Date.now()),wks=[];for(let i=7;i>=0;i--){const d=new Date(now);d.setDate(d.getDate()-7*i);wks.push(weekStart(d))}
  const v=wks.map((s,i)=>done().filter(t=>t.date>=s&&(i===7||t.date<wks[i+1])).reduce((a,t)=>a+(t.dist||0),0)/1000),mx=Math.max(1,...v),bw=(w-10)/8;
  x.font='10px sans-serif';x.textAlign='center';
  v.forEach((k,i)=>{const bh=(h-30)*k/mx,X=5+i*bw;x.fillStyle=i===7?'#ffffff':'#3a3a3a';x.beginPath();x.roundRect?x.roundRect(X+bw*.2,h-16-bh,bw*.6,Math.max(2,bh),4):x.rect(X+bw*.2,h-16-bh,bw*.6,Math.max(2,bh));x.fill();x.fillStyle='#8a8a8a';x.fillText(new Date(wks[i]).toLocaleDateString('de-DE',{day:'2-digit',month:'2-digit'}),X+bw/2,h-3);if(k)x.fillText(nf(k,k<10?1:0),X+bw/2,h-20-bh)});
}
function settingsHTML(){
  return '<div class="ph"><h1>Einstellungen</h1></div>'
  +'<div class="fld"><label>Anzeigename</label><input class="t" id="s_name" value="'+esc(cfg.name)+'"></div>'
  +'<div class="fld"><label>Wochenziel (km)</label><input class="t" id="s_goal" type="number" min="1" value="'+cfg.goal+'"></div>'
  +'<div class="fld"><label>'+(ORS_DEFAULT?'Eigener Schlüssel für die Routenplanung (freiwillig – ein Schlüssel ist schon eingebaut; eigener kostenlos bei heigit.org)':'Schlüssel für die Routenplanung (kostenlos bei heigit.org, bleibt nur auf diesem Gerät)')+'</label><input class="t" id="s_key" value="'+esc(cfg.key)+'" autocomplete="off"></div>'
  +'<div class="row"><button class="btn g f" data-act="getkey">Schlüssel holen (öffnet heigit.org)</button></div>'
  +'<div class="row"><button class="btn p f" data-act="savesettings">Speichern</button></div>'
  +'<div class="tog"><span>🔊 Sprachansage bei Navigation</span><button class="sw '+(voiceOn?'on':'')+'" data-act="voice"></button></div>'
  +'<div class="tog"><div><b>Bildschirm bei Aufnahme anlassen</b><div class="hint" style="margin:2px 0 0">Aus spart Akku. Die Aufzeichnung läuft auch bei gesperrtem Bildschirm weiter. Im Tacho und bei Navigation bleibt er immer an.</div></div><button class="sw '+(LS.get('keepon',false)?'on':'')+'" data-act="keeptgl"></button></div>'
  +'<div class="tog"><div><b>Schritte von Smartwatch und Handy</b><div class="hint" style="margin:2px 0 0">'+(HC.state()?'Liest die Schritte aus Health Connect. Dort landen auch die Schritte deiner Uhr, wenn z. B. Samsung Health mit Health Connect verbunden ist. Nichts wird doppelt gezählt.'+(HC.on&&HC.state()===1?' Erlaubnis fehlt noch – Schalter aus- und wieder einschalten.':''):'Health Connect gibt es erst ab Android 14.')+'</div></div><button class="sw '+(HC.on&&HC.state()?'on':'')+'" data-act="hctgl"></button></div>'
  +'<div class="sec"><h2>Feedback</h2></div><div class="row"><button class="btn g f" data-act="feedback">Feedback senden</button></div>'
  +'<div class="sec"><h2>Updates</h2></div>'+(U?'<div class="row"><button class="btn p f" data-act="move">Umzug in den Play Store</button></div><div class="tog"><div><b>Beim Öffnen nach Updates suchen</b><div class="hint" style="margin:2px 0 0">Prüft bei GitHub, ob eine neue Version da ist</div></div><button class="sw '+(LS.get('autoupd',true)?'on':'')+'" data-act="updtgl"></button></div><div class="row"><button class="btn g f" data-act="updnow">Jetzt nach Updates suchen</button></div>'+(LS.get('updlog',null)?'<p class="hint">Letzte Prüfung '+new Date(LS.get('updlog').t).toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'})+' · installiert '+APP_VER+' · '+esc(LS.get('updlog').r)+'</p>':'')
   :'<p class="hint">Neue Versionen kommen von selbst über Google Play. Installiert ist '+APP_VER+'.</p>')
  +'<div class="sec"><h2>Teilen</h2></div><div class="tog"><div><b>GPX-Datei teilen</b><div class="hint" style="margin:2px 0 0">Zeigt „GPX teilen“ im Teilen-Fenster der Touren</div></div><button class="sw '+(gpxOn()?'on':'')+'" data-act="gpxtgl"></button></div>'
  +'<div class="sec"><h2>Intro</h2></div><div class="tog"><div><b>Intro beim Start</b><div class="hint" style="margin:2px 0 0">Kurze Animation beim Öffnen der App</div></div><button class="sw '+(LS.get('intro',true)?'on':'')+'" data-act="introtgl"></button></div><div class="row"><button class="btn g f" data-act="intro">Intro ansehen</button><button class="btn g f" data-act="onbshow">Einführung ansehen</button></div><div class="row"><button class="btn g f" data-act="newsshow">Neuigkeiten ansehen</button></div>'
  +'<div class="sec"><h2>Kartenstil</h2></div><div class="chips">'+Object.keys(STYLES).map(k=>'<button class="chip '+(S.base===k?'on':'')+'" data-act="base" data-v="'+k+'">'+STYLES[k].n+'</button>').join('')+'</div>'
  +'<div class="tog"><div><b>Angesehene Karten merken</b><div class="hint" style="margin:2px 0 0">Kartenausschnitte, die du ansiehst, bleiben für unterwegs ohne Netz gespeichert (bis '+AUTOMAX.toLocaleString('de-DE')+' Kacheln). Löschen im Reiter Offline.</div></div><button class="sw '+(LS.get('autocache',true)?'on':'')+'" data-act="autoctgl"></button></div>'
  +offlineHTML()
  +'<div class="sec"><h2>Daten</h2></div><div class="row"><button class="btn g f" data-act="exportall">Sicherung exportieren</button><button class="btn g f" data-act="importall">Sicherung importieren</button></div>'
  +'<p class="hint">Die Sicherung enthält Touren, Offline-Regionen (ohne Kacheln), Einstellungen und auf Wunsch die Fotos (bis 12 MB).</p>'
  +'<div class="row"><button class="btn d" data-act="wipe">Alle Touren löschen</button></div>'
  +'<div class="row"><button class="btn g f" data-act="privacy">Datenschutz</button></div>'
  +'<p class="hint" style="margin-top:20px">Tourwerk '+APP_VER+' · Ruhepol-Design · Karten © OpenStreetMap-Mitwirkende, OpenTopoMap, CyclOSM, Esri · Routing: © openrouteservice von HeiGIT | Daten von OpenStreetMap (Ergebnisse unter CC-BY-SA 4.0) · Höhen: © openelevationservice by HeiGIT | Data by srtm.csi.cgiar.org · Touren & Sehenswürdigkeiten: Overpass API</p>';
}
function offlineHTML(){
  const reg=LS.get('regions',[]);
  let h='<div class="sec" id="offsec"><h2>Offline-Karten</h2></div>';
  h+='<div class="tog"><div><b>Offline-Modus</b><div class="hint" style="margin:2px 0 0">Nur gespeicherte Karten nutzen, kein Datenverbrauch</div></div><button class="sw '+(S.offline?'on':'')+'" data-act="offtgl"></button></div>';
  h+='<p class="hint" style="margin-top:12px">Meine Karten · <span id="tcount"></span></p>';
  h+=reg.length?reg.map(r=>'<div class="rc" style="margin-bottom:10px"><b>'+esc(r.name)+'</b><small>'+STYLES[r.style].n+' · '+nf(r.km||0,0)+' km² · bis Stufe '+r.z+' · '+r.tiles+' Kacheln · '+new Date(r.date).toLocaleDateString('de-DE')+'</small><div class="row"><button class="btn sm g" data-act="regshow" data-id="'+r.id+'">'+ic('map',16)+' Anzeigen</button><button class="btn sm d" data-act="regdel" data-id="'+r.id+'">Löschen</button></div></div>').join(''):'<p class="hint">Noch keine Offline-Karten gespeichert.</p>';
  h+='<div class="row"><button class="btn p f" data-act="offsel">'+ic('dl',20)+' Neue Karte herunterladen</button></div>';
  h+='<p class="hint" style="margin-top:16px">Gespeicherte Touren (inklusive Wegbeschreibung) funktionieren immer offline. Neue Routen berechnen und Touren in der Nähe suchen braucht Internet. Bitte nur überschaubare Gebiete laden, die Kartenserver sind kostenlose Angebote.</p>';
  h+='<div class="row"><button class="btn sm d" data-act="tilesclear">Alle Offline-Kacheln löschen</button></div>';
  return h;
}

/* --- Ereignisse --- */
document.addEventListener('change',e=>{
  const k=e.target.dataset&&e.target.dataset.ch;
  if(k==='sport'){S.sport=e.target.value;LS.set('sport',S.sport);render()}
  else if(k==='radius'){S.radius=+e.target.value;LS.set('radius',S.radius);render()}
  else if(k==='len'){S.lenF=e.target.value;render()}
  else if(k==='note'){patchTour(e.target.dataset.id,t=>{t.note=e.target.value.trim()});toast('Erinnerung gespeichert')}
  else if(e.target.id==='dlz')dlEstimate();
});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const a=b.dataset.act,v=b.dataset.v,id=b.dataset.id;
  if(b.closest('#done')&&a!=='share'&&a!=='tshare'&&a!=='noop'){const dn=document.getElementById('done');dn.hidden=true;dn.innerHTML=''}
  switch(a){
    case 'noop':case 'dclose':break;
    case 'grab':S.sh=S.sh==='half'?'full':S.sh==='full'?'min':'half';if(S.tab==='rec'&&rec.st!=='idle')S.sh=S.sh==='min'?'half':'min';if(S.view==='plan'&&S.sh==='full')S.sh='min';render();break;
    case 'mapbtn':S.sh=S.sh==='min'?'half':'min';render();break;
    case 'lm':S.lm=v;S.sh='half';render();break;
    case 'nearre':loadNear(true);break;
    case 'near':openNear(id);break;
    case 'open':openTour(id);break;
    case 'plannew':planNew();break;
    case 'back':if(S.view==='plan'&&S.meta){const t=findTour(S.meta.id);S.meta=null;if(t){showDetail(mkRoute(t),false);break}}closeRoute();break;
    case 'sport':S.sport=v;LS.set('sport',v);if(S.view==='plan'&&S.wps.length>1)changed();else render();break;
    case 'undo':S.wps.pop();changed();break;
    case 'loop':if(S.wps.length>1){S.wps.push({lat:S.wps[0].lat,lng:S.wps[0].lng});changed()}break;
    case 'rev':S.wps.reverse();changed();break;
    case 'clearwp':S.wps=[];changed();break;
    case 'saveplan':savePlan();break;
    case 'edit':{const r=S.route;S.meta={id:r.id,name:r.name,date:r.date};S.sport=r.sport;S.wps=r.wps.map(w=>({lat:w.lat,lng:w.lng}));S.view='plan';render();changed()}break;
    case 'savecur':{const r=S.route;dlg({t:'Name der Tour',input:r.name||defName(r.sport),ok:'Speichern'}).then(nm=>{if(nm===null)return;const t=saveTour({name:nm||r.name,kind:r.kind==='osm'?'plan':r.kind,src:r.kind==='osm'?'osm':undefined,osmId:r.osmId,sport:r.sport,coords:r.coords.map(r5),dist:r.dist,dur:r.dur,asc:r.asc,desc:r.desc,steps:r.steps||[]});if(t){toast('Tour gespeichert');showDetail(mkRoute(t),false)}})}break;
    case 'gpxcur':{const r=S.route;download(fname(r)+'.gpx',toGPX(r),'application/gpx+xml')}break;
    case 'go':{S.sport=S.route.sport;LS.set('sport',S.sport);const r=S.route;setTab('rec');recStart(true);if(!nav.on)navStart(r)}break;
    case 'steps':S.showSteps=!S.showSteps;renderSheet();break;
    case 'step':{const c=S.route.coords[+b.dataset.i];if(c)map.flyTo([c[0],c[1]],17)}break;
    case 'rstart':{const wn=$('#withnav');recStart(!!(wn&&wn.checked))}break;
    case 'rpause':recPause();break;
    case 'rstop':dlg({t:'Aufnahme beenden?',msg:'Die Tour wird gespeichert.',ok:'Beenden',no:'Weiter aufzeichnen'}).then(v=>{if(v)recStop()});break;
    case 'mapmin':S.sh='min';if(S.tab==='tacho')S.tab='rec';render();break;
    case 'tacho':S.sh='half';render();break;
    case 'hr':hrConnect();break;
    case 'ringmode':{const o=['auto','km','speed','goal','rot'];ringMode=o[(o.indexOf(ringMode)+1)%o.length];LS.set('ringmode',ringMode);ringGps();render();toast('Ring: '+RING_NAMES[ringMode])}break;
    case 'tophotos':if(S.tab!=='profile')setTab('profile');S.pv='photos';render();break;
    case 'pdel':{const tid=b.dataset.tid;dlg({t:'Foto löschen?',ok:'Löschen',danger:1}).then(v=>{if(!v)return;patchTour(tid,t=>{t.photos=(t.photos||[]).filter(x=>x!=id)});idbDel('photos',[id]);render()})}break;
    case 'tshare':{const t=findTour(id);if(t)sharePhotos(t)}break;
    case 'note1':{const t=findTour(id);dlg({t:'Erinnerung',msg:'Zu „'+(t&&t.name)+'“',input:(t&&t.note)||'',ok:'Speichern'}).then(n=>{if(n!==null){patchTour(id,x=>{x.note=n.trim()});render()}})}break;
    case 'cardopen':{const t=findTour(id);if(!t)break;S.cardBack={tab:S.tab,pv:S.pv};S.cardFor=id;if(CARD.bg!=='photo'||!CARD.img)CARD.bg=({hike:0,run:3,bike:5,road:5,mtb:3})[spk(t.sport)]||0;setTab('profile');S.pv='card';render();if((t.photos||[]).length){const f=t.photos[0];idbGet('photos',f).then(bl=>bl&&createImageBitmap(bl)).then(bm=>{if(bm&&S.pv==='card'&&S.cardFor==id){CARD.img=bm;CARD.bg='photo';cardRefresh()}})}}break;
    case 'cardback':{const bk=S.cardBack||{tab:'profile',pv:'main'};setTab(bk.tab);if(bk.tab==='profile'){S.pv=bk.pv;render()}}break;
    case 'cardbg':CARD.bg=+id;cardRefresh();break;
    case 'cardpick':$('#cardin').click();break;
    case 'cardphoto':idbGet('photos',id).then(bl=>bl&&createImageBitmap(bl)).then(bm=>{if(bm){CARD.img=bm;CARD.bg='photo';cardRefresh()}});break;
    case 'cardopt':if(v==='fmt')CARD.fmt=CARD.fmt?0:1;else CARD[v]=!CARD[v];cardRefresh();break;
    case 'cardshare':cardExport(true);break;
    case 'cardsave':cardExport(false);break;
    case 'feedback':openFeedback();break;
    case 'move':if(window.openMove)openMove();break;
    case 'privacy':{const u='https://github.com/catcar727/tourwerk/blob/main/DATENSCHUTZ.md';if(NATIVE)location.href=u;else window.open(u,'_blank')}break;
    case 'updtgl':LS.set('autoupd',!LS.get('autoupd',true));render();break;
    case 'updnow':checkUpdate(true);break;
    case 'shsheet':{const t=findTour(id);if(t)showDone(t,true)}break;
    case 'gpxtgl':LS.set('gpxshare',!gpxOn());render();break;
    case 'introtgl':LS.set('intro',!LS.get('intro',true));render();break;
    case 'intro':showIntro();break;
    case 'onbshow':showOnb();break;
    case 'onbnext':onbNext();break;
    case 'onbskip':onbDone();break;
    case 'tlive1':setTab('tacho');break;
    case 'tlive0':setTab('rec');break;
    case 'treset':tachoReset();toast('Tacho zurückgesetzt');break;
    case 'navx':navStop('Navigation beendet.');break;
    case 'photo':addPhoto(id,id==='rec'||!!b.dataset.cam);break;
    case 'fav':patchTour(id,t=>{t.fav=!t.fav});render();break;
    case 'share':{const t=findTour(id);if(t)shareTour(t)}break;
    case 'ren':{const t=findTour(id);if(t)dlg({t:'Tour umbenennen',input:t.name,ok:'Speichern'}).then(nm=>{if(nm&&nm.trim()){patchTour(id,x=>{x.name=nm.trim()});if(S.route)S.route.name=nm.trim();render()}})}break;
    case 'del':dlg({t:'Tour wirklich löschen?',msg:'Fotos und Notizen dieser Tour werden mit gelöscht.',ok:'Löschen',danger:1}).then(v=>{if(v){delTour(id);closeRoute()}});break;
    case 'import':$('#gpxin').click();break;
    case 'locate':locate(false);break;
    case 'layers':{const lb=$('#layerbox');lb.hidden=!lb.hidden;lb.innerHTML=Object.keys(STYLES).map(k=>'<button class="'+(S.base===k?'on':'')+'" data-act="base" data-v="'+k+'">'+STYLES[k].n+'</button>').join('')}break;
    case 'base':setBase(v);$('#layerbox').hidden=true;if(isPage())render();else if(S.offSel)dlEstimate();toast('Karte: '+STYLES[v].n);break;
    case 'offtgl':S.offline=!S.offline;LS.set('offline',S.offline);setBase(S.base);poiGroup.clearLayers();poi.b=null;toast(S.offline?'Offline-Modus an':'Offline-Modus aus');render();break;
    case 'gorec':setTab('rec');break;
    case 'goal':dlg({t:'Wochenziel in km',input:cfg.goal,num:1,ok:'Speichern'}).then(g=>{if(g&&+g>0){cfg.goal=Math.round(+g);LS.set('goal',cfg.goal);render()}});break;
    case 'allnear':S.lm='near';S.view='list';S.sh='half';setTab('tours');break;
    case 'mine':S.lm='mine';S.view='list';S.sh='half';setTab('tours');break;
    case 'toach':{const e2=$('#ach');if(e2)e2.scrollIntoView({behavior:'smooth'})}break;
    case 'tooff':setTab('settings');setTimeout(()=>{const e=document.getElementById('offsec');if(e)e.scrollIntoView()},60);break;
    case 'settings':setTab('settings');break;
    case 'profback':S.pv='main';render();break;
    case 'savesettings':cfg.name=$('#s_name').value.trim()||'Ich';cfg.goal=Math.max(1,Math.round(+$('#s_goal').value||20));cfg.key=$('#s_key').value.trim();LS.set('name',cfg.name);LS.set('goal',cfg.goal);LS.set('orskey',cfg.key);toast('Gespeichert');break;
    case 'voice':voiceOn=!voiceOn;LS.set('voice',voiceOn);render();if(voiceOn)say('Sprachansage an');break;
    case 'autoctgl':LS.set('autocache',!LS.get('autocache',true));render();break;
    case 'hctgl':{const st=HC.state();if(!st){toast('Health Connect gibt es erst ab Android 14');break}
      HC.on=!HC.on;LS.set('hc',HC.on);if(HC.on&&st===1){try{TW.hcAsk()}catch(e){}}else if(HC.on)HC.refresh(true);render()}break;
    case 'getkey':{const u='https://account.heigit.org/signup';if(NATIVE)location.href=u;else window.open(u,'_blank')}break; // die Android-Hülle öffnet fremde Adressen im Browser
    case 'keeptgl':LS.set('keepon',!LS.get('keepon',false));wl.sync();render();break;
    case 'newsshow':showNews(true);break;
    case 'exportall':exportAll();break;
    case 'importall':$('#bakin').click();break;
    case 'wipe':dlg({t:'Wirklich ALLE Touren löschen?',msg:'Alle '+tours().length+' Touren samt Fotos und Notizen werden gelöscht. Das lässt sich nicht rückgängig machen.',ok:'Alles löschen',danger:1}).then(v=>{if(!v)return;idbClear('photos');idbClear('tours');TOURS=[];render()});break;
    case 'offsel':S.offSel=true;S.tab='settings';render();break;
    case 'offcancel':dl.cancel=true;S.offSel=false;render();break;
    case 'dlgo':dlStart();break;
    case 'dlstop':dl.cancel=true;break;
    case 'regshow':{const r=LS.get('regions',[]).find(x=>x.id==id);if(r){setBase(r.style);S.view='list';setTab('tours');map.fitBounds([[r.b[0],r.b[1]],[r.b[2],r.b[3]]])}}break;
    case 'regdel':dlg({t:'Offline-Karte löschen?',ok:'Löschen',danger:1}).then(v=>{if(v)delRegion(id)});break;
    case 'tilesclear':dlg({t:'Alle Offline-Kacheln löschen?',ok:'Löschen',danger:1}).then(v=>{if(v)idbClear('tiles').then(()=>{tileN=0;LS.set('regions',[]);render()})});break;
  }
});

/* ---------- Ortssuche ---------- */
let _st;
$('#q').addEventListener('input',e=>{
  clearTimeout(_st);const v=e.target.value.trim(),sr=$('#sr');if(v.length<3){sr.style.display='none';return}
  _st=setTimeout(async()=>{
    try{const r=await fx('https://nominatim.openstreetmap.org/search?format=json&limit=5&accept-language=de&q='+encodeURIComponent(v),null,10000);const j=await r.json();
      sr.innerHTML=j.map((o,i)=>'<div data-i="'+i+'">'+esc(o.display_name)+'</div>').join('')||'<div>Nichts gefunden</div>';sr.style.display='block';
      sr.onclick=ev=>{const d=ev.target.closest('[data-i]');if(!d)return;const o=j[d.dataset.i];S.follow=false;map.setView([+o.lat,+o.lon],12);$('#q').value=o.display_name.split(',')[0];sr.style.display='none';$('#q').blur();if(S.view==='list'&&S.lm==='near')loadNear(true)};
    }catch(err){sr.style.display='none'}
  },450);
});

/* ---------- Zurück-Taste (Android): schließt erst offene Fenster ---------- */
window.onBack=()=>{
  if(dlgClose())return 1;
  const vis=id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.style.display!=='none'};
  if(vis('upd')){closeUpd();return 1}
  if(vis('move')){$('#move').hidden=true;return 1}
  if(vis('fb')){$('#fb').hidden=true;return 1}
  if(vis('onb')){onbDone();return 1}
  if(vis('done')){const d=$('#done');d.hidden=true;d.innerHTML='';return 1}
  if(!$('#layerbox').hidden){$('#layerbox').hidden=true;return 1}
  if(S.offSel){S.offSel=false;render();return 1}
  if(S.tab==='profile'&&S.pv!=='main'){S.pv='main';render();return 1}
  if(S.tab==='tours'&&S.view!=='list'&&!nav.on){closeRoute();return 1}
  if(S.tab!=='home'){setTab('home');return 1}
  return 0;
};

/* ---------- Start ---------- */
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){} // Fotos, Touren und Karten vor dem Aufräumen durch Android schützen
setTab('home');
if(LS.get('intro',true))showIntro();else{const e=document.getElementById('intro');if(e)e.style.display='none';afterIntro()}
locate(true);
if(!orsKey())setTimeout(()=>toast('Tipp: In den Einstellungen den kostenlosen Schlüssel für die Routenplanung holen (heigit.org)'),1200);
loadTours().then(()=>{render();TOURS.filter(t=>t.hcTry).forEach(t=>HC.tour(t));return recRecover()}).catch(()=>{});
window.addEventListener('resize',()=>{if(!isPage()&&S.tab==='tours')drawElev();placeFrame()});
