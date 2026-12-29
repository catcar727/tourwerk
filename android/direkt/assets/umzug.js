/* Umzug zu Google Play (nur Direkt-Fassung): Adresse schicken, dann über den Play Store installieren. Erinnerung: Umzug.java */
(()=>{
  if(!U)return;
  const MAIL='challengerhellcat727@gmail.com';
  const TEXT='Hallo Chris,\n\nbitte schalte mich für Tourwerk im Play Store frei.\n\nMeine Google-E-Mail-Adresse (die aus dem Play Store): ';
  const hint=on=>on?'Tourwerk erinnert dich nicht mehr daran.':'Bis dahin erinnert dich Tourwerk alle zwei Tage.';
  window.openMove=()=>{
    const s=U.moveSent(),e=$('#move');LS.set('moveseen',APP_VER);
    e.innerHTML='<div><div class="mh"><h3>tourwerk zieht um</h3><button class="icb" data-move="close" aria-label="Schließen">✕</button></div>'
     +'<p>Neue Versionen gibt es ab jetzt nur noch über Google Play. Diese hier ist die letzte auf dem bisherigen Weg.</p>'
     +'<h4>1 · Adresse schicken</h4><p>Schick Chris die E-Mail-Adresse, mit der du im Play Store angemeldet bist. Ohne sie bekommst du keine Updates mehr. Hast du sie schon geschickt, schalte einfach „Adresse geschickt“ ein.</p>'
     +'<div class="row"><button class="btn p f" data-move="mail">Adresse per E-Mail schicken</button></div><div class="row"><button class="btn g f" data-move="share">Per WhatsApp oder anders schicken</button></div>'
     +'<div class="tog"><div><b>Adresse geschickt</b><div class="hint" style="margin:2px 0 0" id="mvHint">'+hint(s)+'</div></div><button class="sw '+(s?'on':'')+'" id="mvSent" data-move="sent" aria-label="Adresse geschickt"></button></div>'
     +'<h4>2 · Im Play Store installieren</h4><p>Sobald Chris dich freigeschaltet hat: Link öffnen, Einladung annehmen und installieren. Beende vorher eine laufende Aufzeichnung. Lösche diese App nicht, dann bleiben deine Touren, Fotos und Karten erhalten.</p>'
     +'<div class="row"><button class="btn g f" data-move="play">Link zum Play Store öffnen</button></div>'
     +'<p class="hint" style="margin-top:20px">Du findest das jederzeit in den Einstellungen unter Updates.</p></div>';
    e.hidden=false;e.scrollTop=0;
  };
  $('#move').addEventListener('click',ev=>{
    const b=ev.target.closest('[data-move]');if(!b)return;const a=b.dataset.move;
    if(a==='close')$('#move').hidden=true;
    else if(a==='play'){if(!U.openPlay())toast('Kein Browser gefunden')}
    else if(a==='share')TW.shareText('Adresse an Chris schicken',TEXT);
    else if(a==='mail'){if(!U.mail(MAIL,'Tourwerk: Adresse für den Play Store',TEXT))toast('Keine E-Mail-App gefunden – bitte an '+MAIL+' schreiben')}
    else if(a==='sent'){const on=!U.moveSent();U.setMoveSent(on);b.classList.toggle('on',on);$('#mvHint').textContent=hint(on)}
  });
  /* Bei jedem Start einmal, bis die Adresse geschickt ist; nach dem Update auf jeden Fall einmal, damit alle den Play-Link sehen.
     Wartet, bis Intro, Neuigkeiten und andere Fenster zu sind, und stört keine laufende Aufzeichnung oder Navigation. */
  const offen=id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.style.display!=='none'};
  const t0=Date.now(),iv=setInterval(()=>{
    if(U.moveSent()&&LS.get('moveseen','')===APP_VER||Date.now()-t0>90000)return clearInterval(iv);
    if(document.hidden||rec.st!=='idle'||nav.on||['intro','onb','upd','fb','done','dlg'].some(offen))return;
    clearInterval(iv);openMove();
  },700);
})();
