/* ===== Comptes (Firebase Auth + Firestore) — Brio ===== */
(function(){
  var CFG = window.FIREBASE_CONFIG || {};
  function ok(v){ return v && String(v).indexOf('VOTRE_')!==0; }
  var configured = ok(CFG.apiKey) && ok(CFG.projectId);
  // ▶ Rôle ADMIN : confirmé par le serveur (/api/admin, e-mail vérifié) — aucune adresse dans le code public.
  //   Les liens « Générer des codes » / « Audience » ne sont AJOUTÉS à la page qu'après cette confirmation.
  var ADMIN_OK = false;
  var acctBtn=document.getElementById('acctBtn'), modal=document.getElementById('authModal');
  var forms=document.getElementById('authForms'), profile=document.getElementById('authProfile'), setup=document.getElementById('authSetup');
  function openModal(){ if(modal) modal.hidden=false; }
  function closeModal(){ if(modal) modal.hidden=true; }
  if(acctBtn) acctBtn.addEventListener('click', openModal);
  var xb=document.getElementById('authClose'); if(xb) xb.addEventListener('click', closeModal);
  if(modal) modal.addEventListener('click', function(e){ if(e.target===modal) closeModal(); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape'&&modal&&!modal.hidden) closeModal(); });

  // ▶ Note de confidentialité (visible par tous) — mesure d'audience anonyme
  try{
    var authIn = modal && modal.querySelector('.auth-in');
    if(authIn && !document.getElementById('pbPrivacyNote')){
      var pn=document.createElement('p'); pn.id='pbPrivacyNote'; pn.className='auth-note';
      pn.style.cssText='font-size:.74rem;opacity:.75;margin-top:10px;border-top:1px solid var(--border,#e5e2ef);padding-top:10px';
      pn.innerHTML='\u{1F6E1}️ Pour améliorer le site, Brio mesure l’usage de façon anonyme (temps par page, type d’appareil, région approximative). En créant un compte, ton nom et ton e-mail y sont associés.';
      authIn.appendChild(pn);
    }
  }catch(e){}

  if(typeof firebase==='undefined' || !configured){
    if(forms) forms.hidden=true; if(profile) profile.hidden=true; if(setup) setup.hidden=false;
    return;
  }
  try{ firebase.initializeApp(CFG); }catch(e){}
  var auth=firebase.auth(), db=firebase.firestore();
  try{ auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL); }catch(e){}
  window.PB_isAdmin=function(){ return ADMIN_OK; };
  function adminLinks(on){
    var prem=profile && profile.querySelector('.auth-prem'), box=document.getElementById('pbAdminLinks');
    if(!on){ if(box) box.remove(); return; }
    if(box || !prem) return;
    box=document.createElement('div'); box.id='pbAdminLinks';
    box.innerHTML='<a class="auth-admin" href="admin.html">\u{1F3AB} Générer des codes Premium</a><a class="auth-admin" href="stats.html">\u{1F4CA} Audience & statistiques</a>';
    prem.parentNode.insertBefore(box, prem.nextSibling);
  }
  function checkAdmin(user){
    ADMIN_OK=false; adminLinks(false);
    user.getIdToken().then(function(t){ return fetch('/api/admin',{headers:{Authorization:'Bearer '+t}}); })
      .then(function(r){ return r.ok ? r.json() : {admin:false}; })
      .then(function(r){ var cu=auth.currentUser; if(!cu || cu.uid!==user.uid) return; ADMIN_OK=!!(r && r.admin); adminLinks(ADMIN_OK);
        if(ADMIN_OK){ try{ window.dispatchEvent(new CustomEvent('pb-admin')); }catch(e){} try{ if(window.PB_applyLocks) window.PB_applyLocks(); }catch(e){} try{ if(window.PB_updatePremiumBadges) window.PB_updatePremiumBadges(); }catch(e){} } })
      .catch(function(){});
  }

  try{ auth.languageCode='fr'; }catch(e){}
  function $(id){ return document.getElementById(id); }
  var msg=$('authMsg');
  function showMsg(t,kind){ if(!msg)return; msg.textContent=t||''; msg.className='auth-msg'+(t?(' '+(kind===true?'ok':(kind||'err'))):''); }
  var mode='login';
  var nameWrap=$('nameWrap'), resetBtn=$('authReset'), submit=$('authSubmit'), form=$('authForm'), terms=$('pbTerms');
  var emailIn=$('authEmail'), passIn=$('authPass'), nameIn=$('authName'), eHint=$('authEmailHint'), pHint=$('authPassHint');
  var head=modal && modal.querySelector('.auth-head'), hTitle=$('authTitle'), hSub=$('authSub'), verifyBox=$('authVerify');
  function setHead(t,s){ if(head) head.hidden=false; if(hTitle) hTitle.textContent=t; if(hSub){ hSub.textContent=s||''; hSub.hidden=!s; } }
  function busy(btn,on,label){ if(!btn) return; btn.disabled=!!on; btn.classList.toggle('busy',!!on); var l=btn.querySelector('.auth-lbl'); if(l && label) l.textContent=label; }
  function hint(el,t,kind,html){ if(!el) return; if(html) el.innerHTML=t; else el.textContent=t||''; el.className='auth-hint'+(kind?' '+kind:''); }
  /* anciennes pages (sans la nouvelle fenêtre) : on garde un fonctionnement minimal */
  if(!terms && submit){ terms=document.createElement('label'); terms.id='pbTerms'; terms.className='auth-terms'; terms.hidden=true;
    terms.innerHTML='<input type="checkbox" id="pbTermsOk"> <span>J’accepte les <a href="cgu-cgv.html" target="_blank">CGU</a> et la <a href="confidentialite.html" target="_blank">politique de confidentialité</a>.</span>'; submit.parentNode.insertBefore(terms, submit); }
  function setMode(m){
    mode=m; document.querySelectorAll('.auth-tab').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-tab')===m); x.setAttribute('aria-selected', x.getAttribute('data-tab')===m ? 'true':'false'); });
    var su=(m==='signup');
    if(nameWrap) nameWrap.hidden=!su; if(resetBtn) resetBtn.hidden=su; if(terms) terms.hidden=!su;
    var l=submit && submit.querySelector('.auth-lbl'); if(l) l.textContent=su?'Créer mon compte':'Se connecter'; else if(submit) submit.textContent=su?'Créer mon compte':'Se connecter';
    if(passIn){ passIn.setAttribute('autocomplete', su?'new-password':'current-password'); passIn.placeholder=su?'8 caractères minimum':'Ton mot de passe'; }
    setHead(su?'Crée ton compte Brio':'Bon retour sur Brio', su?'Gratuit et rapide. Tes cours, ta progression et ton tuteur IA sur tous tes appareils.':'Connecte-toi pour retrouver tes cours, ta progression et ton tuteur IA sur tous tes appareils.');
    hint(eHint,''); hint(pHint, su?'Au moins 8 caractères, avec des lettres et des chiffres.':''); if(emailIn) emailIn.classList.remove('bad','good'); showMsg('');
  }
  document.querySelectorAll('.auth-tab').forEach(function(t){ t.addEventListener('click',function(){ setMode(t.getAttribute('data-tab')); }); });
  window.PB_openSignup=function(){ setMode('signup'); openModal(); };
  var eye=$('authEye'); if(eye && passIn) eye.addEventListener('click',function(){ var show=passIn.type==='password'; passIn.type=show?'text':'password'; eye.setAttribute('aria-pressed',show?'true':'false'); eye.setAttribute('aria-label',show?'Masquer le mot de passe':'Afficher le mot de passe'); passIn.focus(); });

  /* ▼ règles d'adresse e-mail — COPIE CONFORME de functions/api/email-check.js (contrôle même si le serveur ne répond pas) */
  var PB_emailAnalyse=(function(){
const POPULAIRES = ['gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.fr', 'outlook.com', 'outlook.fr', 'live.com', 'live.fr', 'msn.com',
  'yahoo.com', 'yahoo.fr', 'ymail.com', 'icloud.com', 'me.com', 'aol.com', 'gmx.fr', 'gmx.com', 'proton.me', 'protonmail.com', 'orange.fr',
  'free.fr', 'laposte.net', 'sfr.fr', 'wanadoo.fr', 'menara.ma', 'taalim.ma', 'iam.ma'];
const JETABLES = new Set(['yopmail.com', 'yopmail.fr', 'yopmail.net', 'mailinator.com', 'mailinator.net', '10minutemail.com', '10minutemail.net',
  'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'guerrillamailblock.com', 'sharklasers.com', 'grr.la', 'pokemail.net', 'spam4.me',
  'tempmail.com', 'temp-mail.org', 'temp-mail.io', 'tempmail.net', 'tempmailo.com', 'tempail.com', 'tempr.email', 'tmpmail.org', 'tmpmail.net',
  'throwawaymail.com', 'trashmail.com', 'trashmail.de', 'trashmail.net', 'getnada.com', 'nada.email', 'dispostable.com', 'maildrop.cc',
  'mailnesia.com', 'mintemail.com', 'mohmal.com', 'emailondeck.com', 'fakeinbox.com', 'fakemail.net', 'mailcatch.com', 'mytemp.email',
  'moakt.com', 'burnermail.io', 'inboxkitten.com', 'mail.tm', 'mailpoof.com', 'spamgourmet.com', 'jetable.org', 'mail-temporaire.fr',
  'mailtemporaire.com', 'crazymailing.com', 'discard.email', 'dropmail.me', 'emailfake.com', 'emailtemporanea.net', 'fexpost.com', 'harakirimail.com',
  'incognitomail.org', 'linshiyouxiang.net', 'mailforspam.com', 'mailinater.com', 'meltmail.com', 'mvrht.com', 'nowmymail.com', 'owlymail.com',
  'spambox.us', 'spamdecoy.net', 'spamfree24.org', 'teleworm.us', 'tempinbox.com', 'trbvm.com', 'wegwerfmail.de', 'yomail.info', 'zetmail.com',
  'cock.li', 'mailnull.com', 'mailsac.com', 'tempmail.plus', 'smailpro.com', 'byom.de', 'luxusmail.org', 'emltmp.com', 'tmail.ws', 'tempmailaddress.com']);

/* distance d'édition (Damerau simplifiée : inversion de 2 lettres = 1) */
function dist(a, b) {
  const m = a.length, n = b.length, d = [];
  for (let i = 0; i <= m; i++) { d[i] = [i]; } for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    const c = a[i - 1] === b[j - 1] ? 0 : 1;
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
  }
  return d[m][n];
}
const FAUTES = { 'gmail.fr': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'gmail.ma': 'gmail.com', 'gmai.com': 'gmail.com',
  'gmail.con': 'gmail.com', 'gmail.cpm': 'gmail.com', 'hotmail.co': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'outlook.co': 'outlook.com', 'yahoo.co': 'yahoo.com',
  'icloud.co': 'icloud.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmaill.com': 'gmail.com' };
const TLD_REELS = new Set(['com', 'fr', 'ma', 'net', 'org', 'be', 'ca', 'ch', 'de', 'it', 'es', 'uk', 'co.uk', 'us', 'io', 'me', 'info', 'edu', 'gov', 'eu',
  'nl', 'tn', 'dz', 'sn', 'ci', 'co', 'pt', 'ru', 'tr', 'br', 'in', 'jp', 'cn', 'sa', 'ae', 'qa', 'eg', 'ac.ma', 'gov.ma', 'org.ma', 'net.ma', 'co.ma', 'com.tn', 'lu', 'at', 'se', 'no', 'dk', 'pl']);
function suggestion(domain) {
  if (POPULAIRES.indexOf(domain) >= 0) return null;
  if (FAUTES[domain]) return FAUTES[domain];
  const i = domain.indexOf('.'), name = domain.slice(0, i), tld = domain.slice(i + 1);
  let best = null, bd = 9;
  for (const p of POPULAIRES) {
    const j = p.indexOf('.'), pn = p.slice(0, j), pt = p.slice(j + 1);
    if (tld === pt) { const k = dist(name, pn); if (k > 0 && k <= (pn.length >= 6 ? 2 : 1) && k < bd) { bd = k; best = p; } }          // gmial.com, hotmial.fr
    else if (name === pn && !TLD_REELS.has(tld) && dist(tld, pt) === 1 && 1 < bd) { bd = 1; best = p; }                               // gmail.cmo, yahoo.ffr
  }
  return best;
}

/* contrôles sans réseau (aussi exécutés côté navigateur) */
function analyse(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (!email) return { ok: false, reason: 'vide', error: 'Entre ton adresse e-mail.' };
  if (email.length > 254) return { ok: false, reason: 'format', error: 'Adresse e-mail trop longue.' };
  const m = /^([a-z0-9._%+'-]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/.exec(email);
  if (!m) return { ok: false, reason: 'format', error: 'Cette adresse e-mail n’est pas valide. Exemple : prenom.nom@gmail.com' };
  const local = m[1], domain = m[2];
  if (local.length > 64 || /^\.|\.$|\.\./.test(local)) return { ok: false, reason: 'format', error: 'Cette adresse e-mail n’est pas valide.' };
  const tld = domain.split('.').pop(); if (tld.length < 2 || /^\d+$/.test(tld)) return { ok: false, reason: 'format', error: 'Le domaine de l’adresse n’est pas valide.' };
  if (JETABLES.has(domain) || /(^|\.)(yopmail|mailinator|guerrillamail|10minutemail|tempmail|temp-mail|trashmail|throwaway)\./.test(domain))
    return { ok: false, reason: 'jetable', error: 'Les adresses e-mail temporaires ne sont pas acceptées. Utilise ton adresse personnelle (Gmail, Outlook…).' };
  const sug = suggestion(domain);
  if (sug) return { ok: false, reason: 'faute', error: 'Il semble y avoir une faute de frappe.', suggestion: local + '@' + sug };
  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    const u = local.split('+')[0], core = u.replace(/\./g, '');
    if (!/^[a-z0-9.]+$/.test(u) || core.length < 6 || core.length > 30)
      return { ok: false, reason: 'gmail', error: 'Cette adresse Gmail ne peut pas exister (6 à 30 lettres ou chiffres avant @gmail.com).' };
  }
  return { ok: true, email, local, domain };
}

  return analyse; })();
  window.PB_emailAnalyse=PB_emailAnalyse;
  /* ▲ fin des règles */
  /* ---- adresse e-mail : contrôle immédiat (format) puis contrôle serveur (faute de frappe, adresse jetable, domaine qui n'existe pas) ---- */
  var EMAIL_RE=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var lastCheck={email:'',res:null};
  function checkEmail(email){
    email=String(email||'').trim().toLowerCase();
    var loc=PB_emailAnalyse(email);                          // 1) règles locales (fautes, jetables, Gmail impossibles…) : TOUJOURS appliquées
    if(!loc.ok) return Promise.resolve(loc);
    if(lastCheck.email===email && lastCheck.res) return Promise.resolve(lastCheck.res);
    return fetch('/api/email-check',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email})})   // 2) serveur : le domaine reçoit-il des e-mails ?
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(j){ var res=(j && typeof j.ok==='boolean') ? j : {ok:true, offline:true}; lastCheck={email:email,res:res}; return res; })
      .catch(function(){ return {ok:true, offline:true}; });   // serveur injoignable : règles locales déjà passées + le lien de confirmation fera foi
  }
  function showEmailRes(res){
    if(!emailIn) return;
    emailIn.classList.toggle('bad', !res.ok); emailIn.classList.toggle('good', !!res.ok && !res.offline);
    if(res.ok){ hint(eHint, res.offline?'':'✓ Adresse valide — un lien de confirmation y sera envoyé.', 'ok'); return; }
    if(res.suggestion){ hint(eHint, 'Voulais-tu dire <button type="button" class="fix">'+res.suggestion.replace(/[<>&"]/g,'')+'</button> ?', 'err', true);
      var fx=eHint.querySelector('.fix'); if(fx) fx.addEventListener('click',function(){ emailIn.value=res.suggestion; lastCheck={email:'',res:null}; checkEmail(res.suggestion).then(showEmailRes); }); return; }
    hint(eHint, res.error||'Adresse e-mail non valide.', 'err');
  }
  var eT=null;
  if(emailIn){
    emailIn.addEventListener('input',function(){ emailIn.classList.remove('bad','good'); hint(eHint,''); clearTimeout(eT); if(mode!=='signup') return; var v=emailIn.value.trim(); if(!EMAIL_RE.test(v)) return; eT=setTimeout(function(){ checkEmail(v).then(function(r){ if(emailIn.value.trim().toLowerCase()===v.toLowerCase()) showEmailRes(r); }); },900); });
    emailIn.addEventListener('blur',function(){ if(mode!=='signup') return; var v=emailIn.value.trim(); if(!v) return; clearTimeout(eT); checkEmail(v).then(showEmailRes); });
  }
  function passProblem(p){ if(p.length<8) return 'Mot de passe trop court : 8 caractères minimum.'; if(!/[A-Za-z]/.test(p)||!/\d/.test(p)) return 'Ajoute des lettres ET des chiffres à ton mot de passe.'; if(/^(.)\1+$/.test(p)||/^(12345678|azerty12|password1|motdepasse1|qwerty12)/i.test(p)) return 'Ce mot de passe est trop facile à deviner.'; return ''; }
  if(passIn) passIn.addEventListener('input',function(){ if(mode!=='signup') return; var pb=passProblem(passIn.value); hint(pHint, passIn.value ? (pb||'✓ Mot de passe solide.') : 'Au moins 8 caractères, avec des lettres et des chiffres.', passIn.value ? (pb?'err':'ok') : ''); });

  function humanErr(e){ var c=(e&&e.code)||'';
    if(c.indexOf('email-already-in-use')>=0) return "Cet e-mail a déjà un compte. Connecte-toi plutôt (onglet « Connexion »).";
    if(c.indexOf('invalid-email')>=0) return "Adresse e-mail invalide.";
    if(c.indexOf('weak-password')>=0) return "Mot de passe trop faible (8 caractères minimum, lettres et chiffres).";
    if(c.indexOf('wrong-password')>=0||c.indexOf('invalid-credential')>=0||c.indexOf('invalid-login')>=0) return "E-mail ou mot de passe incorrect.";
    if(c.indexOf('user-not-found')>=0) return "Aucun compte pour cet e-mail.";
    if(c.indexOf('user-disabled')>=0) return "Ce compte a été désactivé. Écris-nous : contact.brio.bac@gmail.com";
    if(c.indexOf('too-many-requests')>=0) return "Trop d'essais. Réessaie dans quelques minutes.";
    if(c.indexOf('network-request-failed')>=0) return "Pas de connexion Internet. Vérifie ton réseau et réessaie.";
    if(c.indexOf('popup-closed')>=0||c.indexOf('cancelled-popup')>=0) return "Fenêtre Google fermée avant la fin.";
    if(c.indexOf('operation-not-allowed')>=0) return "Ce mode de connexion n'est pas disponible pour le moment : utilise la connexion Google.";
    if(c.indexOf('unauthorized-domain')>=0) return "Connexion impossible depuis cette adresse : ouvre Brio sur plan-de-bataille1.pages.dev.";
    return "Une erreur est survenue. Réessaie dans un instant.";
  }
  function doSubmit(ev){
    if(ev) ev.preventDefault();
    if(submit && submit.disabled) return;
    var email=((emailIn||{}).value||'').trim(), pass=(passIn||{}).value||'', name=((nameIn||{}).value||'').trim().replace(/\s+/g,' ');
    if(mode==='signup'){
      if(nameIn && name.length<2){ showMsg("Indique ton prénom et ton nom."); nameIn.focus(); return; }
      if(!email){ showMsg("Entre ton adresse e-mail."); if(emailIn) emailIn.focus(); return; }
      var pp=passProblem(pass); if(pp){ showMsg(pp); hint(pHint,pp,'err'); if(passIn) passIn.focus(); return; }
      if(terms && $('pbTermsOk') && !$('pbTermsOk').checked){ showMsg("Coche la case pour accepter les CGU et la politique de confidentialité."); return; }
      busy(submit,true,'Vérification de l’adresse…'); showMsg('');
      checkEmail(email).then(function(res){
        if(!res.ok){ showEmailRes(res); showMsg(res.suggestion ? 'Vérifie ton adresse : '+res.error+' Clique sur la correction proposée.' : res.error); busy(submit,false,'Créer mon compte'); if(emailIn) emailIn.focus(); return; }
        busy(submit,true,'Création du compte…'); JUST_SIGNED=true;
        return auth.createUserWithEmailAndPassword(email,pass).then(function(cred){
          var u=cred.user; return (name ? u.updateProfile({displayName:name}) : Promise.resolve()).then(function(){ return sendLink(u,true); }).then(function(){ showPending(u); });
        });
      }).catch(function(e){ JUST_SIGNED=false; showMsg(humanErr(e)); }).then(function(){ busy(submit,false,'Créer mon compte'); });
      return;
    }
    if(!email||!pass){ showMsg("Remplis l'e-mail et le mot de passe."); return; }
    busy(submit,true,'Connexion…'); showMsg('');
    auth.signInWithEmailAndPassword(email,pass).then(function(cred){ if(!needsVerify(cred.user)){ showMsg(''); closeModal(); } })
      .catch(function(e){ showMsg(humanErr(e)); }).then(function(){ busy(submit,false,'Se connecter'); });
  }
  if(form) form.addEventListener('submit', doSubmit); else if(submit) submit.addEventListener('click', doSubmit);
  var gbtn=$('authGoogle');
  if(gbtn) gbtn.addEventListener('click', function(){
    var provider=new firebase.auth.GoogleAuthProvider(); try{ provider.setCustomParameters({prompt:'select_account'}); }catch(e){}
    gbtn.disabled=true; showMsg('');
    auth.signInWithPopup(provider).then(function(){ closeModal(); }).catch(function(e){ var c=(e&&e.code)||'';
      if(c.indexOf('popup-blocked')>=0||c.indexOf('operation-not-supported')>=0||c.indexOf('web-storage-unsupported')>=0){ return auth.signInWithRedirect(provider); }
      showMsg(humanErr(e)); }).then(function(){ gbtn.disabled=false; });
  });
  if(resetBtn) resetBtn.addEventListener('click', function(){
    var email=((emailIn||{}).value||'').trim();
    if(!EMAIL_RE.test(email)){ showMsg("Entre ton adresse e-mail ci-dessus, puis clique à nouveau sur « Mot de passe oublié ? »."); if(emailIn) emailIn.focus(); return; }
    resetBtn.disabled=true;
    auth.sendPasswordResetEmail(email).then(function(){ showMsg("C’est envoyé ! Si un compte existe pour "+email+", tu vas recevoir un lien pour choisir un nouveau mot de passe (regarde aussi les spams).",true); })
      .catch(function(e){ showMsg(humanErr(e)); }).then(function(){ resetBtn.disabled=false; });
  });
  var lo=$('authLogout'); if(lo) lo.addEventListener('click', function(){ auth.signOut(); });

  /* ================= CONFIRMATION DE L'ADRESSE E-MAIL =================
     Un compte e-mail + mot de passe reste INACTIF tant que le lien reçu par e-mail n'a pas été ouvert :
     pas de synchronisation, pas de classe, pas de Premium. (Google : adresse déjà vérifiée par Google.) */
  var JUST_SIGNED=false, POLL=null;
  function needsVerify(u){ if(!u||u.emailVerified) return false; var pd=u.providerData||[]; if(!pd.length) return false; return pd.every(function(p){ return p && p.providerId==='password'; }); }
  window.PB_needsVerify=needsVerify;
  function sentKey(u){ return 'brio_vsent_'+u.uid; }
  function sendLink(u, first){
    var set={ url: location.origin+'/index.html?verifie=1', handleCodeInApp:false };
    return u.sendEmailVerification(set).catch(function(e){ if(String(e&&e.code).indexOf('continue-uri')>=0||String(e&&e.code).indexOf('invalid-continue')>=0) return u.sendEmailVerification(); throw e; })
      .then(function(){ try{ localStorage.setItem(sentKey(u), String(Date.now())); }catch(e){} });
  }
  function mailLink(email){ var d=(String(email).split('@')[1]||'').toLowerCase();
    if(/^(gmail|googlemail)\.com$/.test(d)) return 'https://mail.google.com/mail/u/0/#search/from%3Anoreply+brio';
    if(/^(hotmail|outlook|live|msn)\./.test(d)) return 'https://outlook.live.com/mail/0/';
    if(/^(yahoo|ymail)\./.test(d)) return 'https://mail.yahoo.com/';
    if(/^(icloud|me)\.com$/.test(d)) return 'https://www.icloud.com/mail';
    return ''; }
  function stopPoll(){ if(POLL){ clearInterval(POLL); POLL=null; } }
  function checkVerified(u, manual){
    var b=$('avDone'); if(manual) busy(b,true,'Vérification…');
    return u.reload().then(function(){ var cu=auth.currentUser; if(!cu || cu.uid!==u.uid) return false;
      if(cu.emailVerified){ stopPoll(); var m=$('avMsg'); if(m){ m.textContent='Adresse confirmée ✓ Bienvenue sur Brio !'; m.className='auth-msg ok'; }
        return cu.getIdToken(true).then(function(){ try{ sessionStorage.setItem('brio_welcome','1'); }catch(e){} setTimeout(function(){ location.reload(); }, 700); return true; }); }
      if(manual){ var m2=$('avMsg'); if(m2){ m2.textContent='Ton adresse n’est pas encore confirmée. Ouvre le lien reçu par e-mail, puis réessaie.'; m2.className='auth-msg err'; } }
      return false;
    }).catch(function(){ return false; }).then(function(r){ if(manual) busy(b,false,'J’ai confirmé, continuer'); return r; });
  }
  function resendCooldown(){ var b=$('avResend'); if(!b) return; var u=auth.currentUser; var last=0; try{ last=+localStorage.getItem(sentKey(u))||0; }catch(e){}
    var left=Math.ceil((last+60000-Date.now())/1000); if(left>0){ b.disabled=true; b.textContent='Renvoyer ('+left+' s)'; setTimeout(resendCooldown, 1000); } else { b.disabled=false; b.textContent='Renvoyer l’e-mail'; } }
  function showPending(u){
    if(!u) return;
    if(forms) forms.hidden=true; if(profile) profile.hidden=true; if(setup) setup.hidden=true; if(head) head.hidden=true;
    if(verifyBox) verifyBox.hidden=false;
    var ae=$('avEmail'); if(ae) ae.textContent=u.email||'';
    var ao=$('avOpen'), ml=mailLink(u.email||''); if(ao){ ao.hidden=!ml; if(ml) ao.href=ml; }
    var lbl=document.getElementById('acctLabel'); if(lbl) lbl.textContent='Confirmer l’e-mail';
    var av=document.getElementById('acctAv'); if(av){ av.style.backgroundImage=''; av.textContent='!'; av.classList.remove('on','has-photo'); }
    if(acctBtn) acctBtn.classList.add('pending');
    window.PB_USERNAME=null; ADMIN_OK=false; adminLinks(false);
    window.PB_onChatChange=null; window.PB_onPagesChange=null; window.PB_onProfileChange=null; window.PB_onCustomChange=null; window.PB_onPlanChange=null;
    /* lien jamais envoyé depuis cet appareil (ancien compte) : on l'envoie une fois */
    var last=0; try{ last=+localStorage.getItem(sentKey(u))||0; }catch(e){}
    if(!last && !JUST_SIGNED){ sendLink(u).catch(function(){}).then(resendCooldown); } else resendCooldown();
    JUST_SIGNED=false;
    /* la fenêtre s'ouvre d'elle-même au plus une fois toutes les 30 min (pas à chaque page) */
    var seen=0; try{ seen=+localStorage.getItem('brio_vopen_'+u.uid)||0; localStorage.setItem('brio_vopen_'+u.uid, String(Date.now())); }catch(e){}
    if(Date.now()-seen>30*60000) openModal();
    stopPoll(); POLL=setInterval(function(){ if(document.visibilityState==='visible' && modal && !modal.hidden) checkVerified(u,false); }, 4000);
  }
  document.addEventListener('visibilitychange',function(){ var u=auth.currentUser; if(document.visibilityState==='visible' && u && needsVerify(u)) checkVerified(u,false); });
  (function(){
    var d=$('avDone'); if(d) d.addEventListener('click',function(){ var u=auth.currentUser; if(u) checkVerified(u,true); });
    var r=$('avResend'); if(r) r.addEventListener('click',function(){ var u=auth.currentUser; if(!u) return; r.disabled=true; var m=$('avMsg');
      sendLink(u).then(function(){ if(m){ m.textContent='Nouveau lien envoyé à '+u.email+'.'; m.className='auth-msg ok'; } })
        .catch(function(e){ if(m){ m.textContent=humanErr(e); m.className='auth-msg err'; } }).then(resendCooldown); });
    var c=$('avChange'); if(c) c.addEventListener('click',function(){ var u=auth.currentUser; if(!u) return; var em=u.email||'';
      /* le compte non confirmé est supprimé : l'adresse redevient libre */
      u.delete().catch(function(){ return auth.signOut(); }).then(function(){ stopPoll(); setMode('signup'); if(emailIn){ emailIn.value=em; emailIn.focus(); emailIn.select(); } openModal(); }); });
    var o=$('avOut'); if(o) o.addEventListener('click',function(){ stopPoll(); auth.signOut(); });
  })();
  /* compte vérifié mais jeton encore « non vérifié » (confirmé depuis un autre appareil) : on le rafraîchit */
  function freshClaim(u){ try{ if((u.providerData||[]).some(function(p){ return p.providerId==='password'; })) u.getIdTokenResult().then(function(r){ if(r && r.claims && r.claims.email_verified!==true) u.getIdToken(true); }).catch(function(){}); }catch(e){} }
  try{ if(/[?&]verifie=1/.test(location.search)){ history.replaceState(null,'',location.pathname+location.search.replace(/[?&]verifie=1/,'').replace(/^&/,'?')+location.hash); } }catch(e){}
  function docRef(uid){ return db.collection('users').doc(uid); }
  /* état du plan relu par le serveur (GET /api/premium) — seule source qui peut retirer le Premium d'un appareil */
  function serverPlan(user){
    if(!window.PB_plan || !user || !user.getIdToken) return;
    user.getIdToken().then(function(t){ return fetch('/api/premium',{ headers:{ Authorization:'Bearer '+t }, cache:'no-store' }); })
      .then(function(r){ return r && r.ok ? r.json() : null; })
      .then(function(j){
        if(!j || j.ok!==true) return;                                   // erreur / serveur indisponible : on ne touche à rien
        var cu=null; try{ cu=auth.currentUser; }catch(e){} if(!cu || cu.uid!==user.uid) return;   // compte changé entre-temps
        if(j.active && j.plan && j.plan.plan==='premium'){ window.PB_plan.setAll(j.plan); }
        else if(j.active===false && window.PB_plan.isPremium()){ window.PB_plan.setAll({plan:'free',until:0}); }
      }).catch(function(){});
  }
  auth.onAuthStateChanged(function(user){
    stopPoll();
    if(user && needsVerify(user)){
      /* adresse pas encore confirmée : on relit l'état (peut-être confirmée depuis un autre appareil) */
      user.reload().then(function(){ var cu=auth.currentUser; if(!cu || cu.uid!==user.uid) return;
        if(cu.emailVerified){ return cu.getIdToken(true).then(function(){ try{ sessionStorage.setItem('brio_welcome','1'); }catch(e){} location.reload(); }); }
        showPending(cu); }).catch(function(){ showPending(user); });
      return;
    }
    if(verifyBox) verifyBox.hidden=true; if(acctBtn) acctBtn.classList.remove('pending');
    if(user){
      if(forms) forms.hidden=true; if(profile) profile.hidden=false; if(setup) setup.hidden=true;
      setHead('Ton compte Brio',''); freshClaim(user);
      try{ if(sessionStorage.getItem('brio_welcome')==='1'){ sessionStorage.removeItem('brio_welcome'); var wb=document.getElementById('pbWelcome'); if(!wb && profile){ wb=document.createElement('div'); wb.id='pbWelcome'; wb.className='auth-msg ok'; wb.style.marginTop='0'; wb.style.marginBottom='12px'; profile.insertBefore(wb, profile.firstChild); }
        if(wb) wb.textContent='✓ Adresse e-mail confirmée. Bienvenue sur Brio'+(user.displayName?', '+user.displayName.split(' ')[0]:'')+' !'; setHead('Ton compte est prêt',''); openModal(); } }catch(e){}
      var nm=user.displayName||(user.email?user.email.split('@')[0]:'Élève');
      window.PB_USERNAME=nm;
      var initial=(nm[0]||'E').toUpperCase();
      var pn=document.getElementById('profName'); if(pn) pn.textContent=nm;
      var pe=document.getElementById('profEmail'); if(pe) pe.textContent=user.email||'';
      var photo=user.photoURL||'';
      function pbSetAv(el,on){ if(!el) return; if(photo){ el.textContent=''; el.style.backgroundImage='url("'+photo+'")'; el.style.backgroundSize='cover'; el.style.backgroundPosition='center'; el.style.color='transparent'; el.classList.add('has-photo'); } else { el.style.backgroundImage=''; el.style.color=''; el.classList.remove('has-photo'); el.textContent=initial; } if(on) el.classList.add('on'); }
      pbSetAv(document.getElementById('profAv'),false);
      pbSetAv(document.getElementById('acctAv'),true);
      var lbl=document.getElementById('acctLabel'); if(lbl) lbl.textContent=nm.split(' ')[0];
      var cfu=document.getElementById('cfUser'); if(cfu) cfu.textContent=nm+' · connecté';
      /* ✉️ e-mails de Brio (contact.brio.bac@gmail.com) : choix de les recevoir + nous écrire */
      try{ var lo2=document.getElementById('authLogout');
        if(lo2 && !document.getElementById('pbMailPref')){ var mp=document.createElement('div'); mp.id='pbMailPref'; mp.style.cssText='display:grid;gap:8px;margin:10px 0;padding:12px;border:1px solid var(--border);border-radius:14px;font-size:.86rem';
          mp.innerHTML='<label style="display:flex;gap:8px;align-items:center;cursor:pointer"><input type="checkbox" id="pbMailOk" checked> ✉️ Recevoir les e-mails de Brio <small style="color:var(--muted)">(nouveautés, rappels si tu t’absentes)</small></label><a href="mailto:contact.brio.bac@gmail.com?subject=Brio" style="color:var(--royal);font-weight:700;text-decoration:none">💬 Nous écrire : contact.brio.bac@gmail.com</a>';
          lo2.parentNode.insertBefore(mp, lo2); }
        var cb=document.getElementById('pbMailOk'); if(cb && !cb._b){ cb._b=1;
          docRef(user.uid).get().then(function(x){ var m=x.exists&&x.data().mail; cb.checked=!(m&&m.optout); }).catch(function(){});
          cb.addEventListener('change',function(){ docRef(user.uid).set({mail:{optout:!cb.checked}},{merge:true}).catch(function(){}); }); } }catch(e){}
      checkAdmin(user);
      // ▶ Enregistre/actualise la fiche du compte à CHAQUE connexion
      //    (pour que le propriétaire voie tous les comptes dans « Audience »).
      try{
        var acct={ email:(user.email||'').toLowerCase(), lastLogin:Date.now() };
        if(user.displayName) acct.name=user.displayName;
        if(user.photoURL) acct.photo=user.photoURL;
        try{ var prov=(user.providerData&&user.providerData[0]&&user.providerData[0].providerId)||''; if(prov) acct.provider=prov; }catch(e){}
        try{ if(user.metadata&&user.metadata.creationTime) acct.createdAt=new Date(user.metadata.creationTime).getTime(); }catch(e){}
        docRef(user.uid).set(acct,{merge:true});
      }catch(e){}
      docRef(user.uid).get().then(function(snap){
        var d=snap.exists?snap.data():null;
        if(d && Array.isArray(d.convos) && d.convos.length && window.PB_chat && window.PB_chat.setAll){ window.PB_chat.setAll(d.convos); }
        else if(window.PB_chat && window.PB_chat.getAll){ var local=window.PB_chat.getAll(); if(local&&local.length){ docRef(user.uid).set({convos:local.slice(0,40),updatedAt:Date.now(),email:user.email||''},{merge:true}); } }
        if(d && Array.isArray(d.pages) && d.pages.length && window.PB_pages && window.PB_pages.setAll){ window.PB_pages.setAll(d.pages); }
        else if(window.PB_pages && window.PB_pages.getAll){ var lp=window.PB_pages.getAll(); if(lp&&lp.length){ docRef(user.uid).set({pages:lp.slice(0,60),updatedAt:Date.now()},{merge:true}); } }
        if(d && d.profile && typeof d.profile==='object' && window.PB_profile && window.PB_profile.setAll){ window.PB_profile.setAll(d.profile); }
        else if(window.PB_profile && window.PB_profile.getAll){ var pf=window.PB_profile.getAll(); if(pf && Object.keys(pf).length){ docRef(user.uid).set({profile:pf,updatedAt:Date.now()},{merge:true}); } }
        if(d && d.custom && typeof d.custom==='object' && window.PB_custom && window.PB_custom.setAll){ window.PB_custom.setAll(d.custom); }
        else if(window.PB_custom && window.PB_custom.getAll){ var cu=window.PB_custom.getAll(); if(cu && Object.keys(cu).length){ docRef(user.uid).set({custom:cu,updatedAt:Date.now()},{merge:true}); } }
        if(window.PB_plan){ var remote=d && d.plan && typeof d.plan==='object' ? d.plan : null; var localp=window.PB_plan.getAll();
          var rActive=remote && remote.plan==='premium' && (!remote.until || remote.until>Date.now());
          var lActive=localp && localp.plan==='premium' && (!localp.until || localp.until>Date.now());
          // le plan Premium du compte est écrit UNIQUEMENT par le serveur (/api/premium) : on s'aligne dessus
          if(rActive){ window.PB_plan.setAll(remote); }
          /* Premium sur cet appareil mais pas (encore) visible dans la fiche lue : on ne retire JAMAIS le Premium
             sur cette seule lecture — on demande au serveur (source de vérité). Le Premium n'est retiré que si le
             serveur confirme que le compte n'en a pas ; serveur injoignable → on garde. */
          else if(lActive){ serverPlan(user); }
          try{ if(window.PB_updatePremiumBadges) window.PB_updatePremiumBadges(); }catch(e){}
        }
      }).catch(function(){ serverPlan(user); });
      window.PB_onPlanChange=null;   /* le plan n'est plus écrit depuis le navigateur (règles Firestore) */
      window.PB_onChatChange=function(cv){ docRef(user.uid).set({convos:cv,updatedAt:Date.now(),email:user.email||''},{merge:true}).catch(function(){}); };
      window.PB_onPagesChange=function(pg){ docRef(user.uid).set({pages:pg.slice(0,60),updatedAt:Date.now()},{merge:true}).catch(function(){}); };
      window.PB_onProfileChange=function(pf){ docRef(user.uid).set({profile:pf,updatedAt:Date.now()},{merge:true}).catch(function(){}); };
      window.PB_onCustomChange=function(cu){ docRef(user.uid).set({custom:cu,updatedAt:Date.now()},{merge:true}).catch(function(){}); };
    } else {
      setMode(mode==='signup'?'signup':'login');
      window.PB_onChatChange=null; window.PB_onPagesChange=null; window.PB_onProfileChange=null; window.PB_onCustomChange=null; window.PB_onPlanChange=null; window.PB_USERNAME=null;
      if(forms) forms.hidden=false; if(profile) profile.hidden=true; if(setup) setup.hidden=true;
      var av=document.getElementById('acctAv'); if(av){ av.style.backgroundImage=''; av.style.color=''; av.classList.remove('has-photo'); av.textContent='\u{1F464}'; av.classList.remove('on'); }
      var lbl=document.getElementById('acctLabel'); if(lbl) lbl.textContent='Compte';
      ADMIN_OK=false; adminLinks(false);
      try{ window.dispatchEvent(new CustomEvent('pb-admin')); }catch(e){}
      try{ if(window.PB_applyLocks) window.PB_applyLocks(); }catch(e){}
      var cfu=document.getElementById('cfUser'); if(cfu) cfu.textContent='Non connecté — clique « Compte »';
    }
  });
})();
