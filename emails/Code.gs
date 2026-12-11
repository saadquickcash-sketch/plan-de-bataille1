/* =========================================================================
   BRIO — E-MAILS AUTOMATIQUES (Google Apps Script, gratuit)
   Compte d'envoi : contact.brio.bac@gmail.com (le compte qui possède ce script)

   ▶ installer()          : à lancer UNE fois (crée la tâche quotidienne de 10 h)
   ▶ envoyerNouveautes()  : lance l'e-mail « Beaucoup de nouveautés » à tous les inscrits
                            (100 e-mails/jour max chez Gmail : la suite part les jours suivants)
   ▶ apercu()             : t'envoie un exemplaire de chaque e-mail (pour vérifier le rendu)
   ▶ tacheQuotidienne()   : (automatique) bienvenue, nouveautés, relances après 5 jours
                            d'absence (toujours un e-mail différent), rappel Premium.
   Chaque e-mail contient un lien de désabonnement (une seule touche).
========================================================================= */
var PROJECT = 'plan-de-bataille-fffbd';
var SITE = 'https://plan-de-bataille1.pages.dev';
var CONTACT = 'contact.brio.bac@gmail.com';
var NEWS_ID = 'v194';                 /* change cet identifiant pour une future campagne */
var MAX_PAR_JOUR = 95;                 /* Gmail gratuit : 100 destinataires / jour */
var ABSENCE_JOURS = 5;                 /* relance après 5 jours sans venir… */
var RELANCES = [5, 12, 26];            /* …puis 12 et 26 jours (3 au maximum par absence) */
var DAY = 86400000;

/* ------------------------------------------------------------------ */
function installer() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tacheQuotidienne') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('tacheQuotidienne').timeBased().everyDays(1).atHour(10).create();
  secret_();
  Logger.log('✅ Tâche quotidienne installée (10 h, heure du Maroc). Quota restant aujourd’hui : ' + MailApp.getRemainingDailyQuota());
}
function envoyerNouveautes() {
  PropertiesService.getScriptProperties().setProperty('news', NEWS_ID);
  var r = tacheQuotidienne(); Logger.log('Campagne « nouveautés » lancée : ' + JSON.stringify(r));
}
function apercu() {
  var me = { uid: 'apercu', email: CONTACT, prenom: 'Saad', streak: 9, absent: 6 };
  send_(me, mailNouveautes_(me), true); send_(me, mailBienvenue_(me), true); send_(me, mailPremium_(me, Date.now() + 2 * DAY), true);
  for (var i = 0; i < TEMPLATES.length; i++) send_(me, mailRelance_(me, i), true);
  Logger.log('Aperçus envoyés à ' + CONTACT + ' (' + (TEMPLATES.length + 3) + ' e-mails).');
}

/* ------------------------------------------------------------------ */
function tacheQuotidienne() {
  var props = PropertiesService.getScriptProperties(), news = props.getProperty('news') || '';
  var budget = Math.min(MAX_PAR_JOUR, MailApp.getRemainingDailyQuota()), now = Date.now(), sent = { bienvenue: 0, nouveautes: 0, relance: 0, premium: 0 };
  var users = users_().filter(function (u) { return u.email && /@/.test(u.email) && !(u.mail && u.mail.optout); });
  function go(u, m, patch, k) { if (budget <= 0) return false; if (send_(u, m)) { budget--; sent[k]++; patchMail_(u.uid, patch); } return true; }
  /* 1. bienvenue (inscrits depuis moins de 7 jours) */
  users.forEach(function (u) { if (budget > 0 && !u.mail.welcome && u.createdAt && now - u.createdAt < 7 * DAY) go(u, mailBienvenue_(u), { welcome: now }, 'bienvenue'); });
  /* 2. rappel Premium (expire dans 3 jours) */
  users.forEach(function (u) { var until = u.plan && u.plan.until; if (budget > 0 && until && until > now && until - now < 3 * DAY && u.mail.prem !== until) go(u, mailPremium_(u, until), { prem: until }, 'premium'); });
  /* 3. relances après 5 jours d'absence — un e-mail DIFFÉRENT à chaque fois */
  users.filter(function (u) { return u.last; }).sort(function (a, b) { return a.last - b.last; }).reverse().forEach(function (u) {
    if (budget <= 0) return; var absent = Math.floor((now - u.last) / DAY); if (absent < ABSENCE_JOURS) return;
    var ep = u.mail.ep === u.last ? (u.mail.epn || 0) : 0;            /* relances déjà envoyées pour CETTE absence */
    if (ep >= RELANCES.length || absent < RELANCES[ep]) return;
    var n = u.mail.n || 0; u.absent = absent;
    go(u, mailRelance_(u, n % TEMPLATES.length), { n: n + 1, ep: u.last, epn: ep + 1, lastRelance: now }, 'relance');
  });
  /* 4. campagne « nouveautés » (le reste part les jours suivants) */
  if (news) users.forEach(function (u) { if (budget > 0 && u.mail.news !== news) go(u, mailNouveautes_(u), { news: news }, 'nouveautes'); });
  Logger.log('Envoyés : ' + JSON.stringify(sent) + ' — quota restant : ' + budget);
  return sent;
}

/* ------------------------- Firestore (REST) ------------------------- */
function H_() { return { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Goog-User-Project': PROJECT }; }
function fsBase_() { return 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents'; }
function val_(f) { if (!f) return null; if ('stringValue' in f) return f.stringValue; if ('integerValue' in f) return +f.integerValue; if ('doubleValue' in f) return +f.doubleValue; if ('booleanValue' in f) return f.booleanValue;
  if ('timestampValue' in f) return Date.parse(f.timestampValue); if (f.mapValue) { var o = {}; var fs = f.mapValue.fields || {}; for (var k in fs) o[k] = val_(fs[k]); return o; } if (f.arrayValue) return (f.arrayValue.values || []).map(val_); return null; }
function enc_(v) { if (typeof v === 'boolean') return { booleanValue: v }; if (typeof v === 'number') return Math.floor(v) === v ? { integerValue: String(v) } : { doubleValue: v }; return { stringValue: String(v) }; }
function users_() {
  var out = [], page = '', mask = ['email', 'name', 'lastLogin', 'updatedAt', 'createdAt', 'mail', 'plan', 'brioSync.brio_prenom', 'brioSync.brio_streak_v1'].map(function (m) { return 'mask.fieldPaths=' + encodeURIComponent(m); }).join('&');
  for (var i = 0; i < 40; i++) {
    var r = UrlFetchApp.fetch(fsBase_() + '/users?pageSize=300&' + mask + (page ? '&pageToken=' + encodeURIComponent(page) : ''), { headers: H_(), muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error('Lecture Firestore impossible (' + r.getResponseCode() + ') : ajoute ' + CONTACT + ' au projet Firebase (GUIDE partie 12). ' + r.getContentText().slice(0, 200));
    var j = JSON.parse(r.getContentText());
    (j.documents || []).forEach(function (d) { var f = d.fields || {}, o = {}; for (var k in f) o[k] = val_(f[k]); o.uid = d.name.split('/').pop(); o.mail = o.mail || {};
      var sync = o.brioSync || {}, pr = ''; try { pr = JSON.parse(sync.brio_prenom || '""'); if (pr && typeof pr === 'object') pr = pr.v || pr.name || ''; } catch (e) {}
      o.prenom = String(pr || o.name || '').trim().split(/\s+/)[0] || ''; try { var st = JSON.parse(sync.brio_streak_v1 || '{}'); o.streak = st.best || st.cur || st.n || 0; } catch (e) { o.streak = 0; }
      o.last = Math.max(o.lastLogin || 0, o.updatedAt || 0); o.email = String(o.email || '').toLowerCase(); out.push(o); });
    if (!j.nextPageToken) break; page = j.nextPageToken;
  }
  return out;
}
function patchMail_(uid, patch) {
  var fields = {}, qs = []; for (var k in patch) { fields[k] = enc_(patch[k]); qs.push('updateMask.fieldPaths=' + encodeURIComponent('mail.' + k)); }
  UrlFetchApp.fetch(fsBase_() + '/users/' + encodeURIComponent(uid) + '?' + qs.join('&'), { method: 'patch', contentType: 'application/json', payload: JSON.stringify({ fields: { mail: { mapValue: { fields: fields } } } }), headers: H_(), muteHttpExceptions: true });
}

/* ------------------------- désabonnement ------------------------- */
function secret_() { var p = PropertiesService.getScriptProperties(), s = p.getProperty('secret'); if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); p.setProperty('secret', s); } return s; }
function sig_(uid) { return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(uid, secret_())).replace(/=+$/, '').slice(0, 22); }
function unsubUrl_(u) { var base = PropertiesService.getScriptProperties().getProperty('webapp') || ''; if (!base) { try { base = ScriptApp.getService().getUrl() || ''; } catch (e) {} } return base ? base + '?u=' + encodeURIComponent(u.uid) + '&k=' + sig_(u.uid) : 'mailto:' + CONTACT + '?subject=' + encodeURIComponent('Désabonnement'); }
function doGet(e) {
  var p = (e && e.parameter) || {}, ok = p.u && p.k && p.k === sig_(p.u), back = p.r === '1';
  if (ok) patchMail_(p.u, { optout: !back });
  var msg = !ok ? 'Lien invalide ou expiré.' : back ? '✅ C’est noté : tu recevras de nouveau les e-mails de Brio.' : '✅ Tu es désabonné(e) : Brio ne t’enverra plus d’e-mails.';
  var again = ok && !back ? '<p><a href="?u=' + encodeURIComponent(p.u) + '&k=' + p.k + '&r=1">Je me suis trompé(e), me réabonner</a></p>' : '';
  return HtmlService.createHtmlOutput('<div style="font-family:Arial,sans-serif;max-width:520px;margin:60px auto;text-align:center;color:#1f1d2b"><div style="font-size:40px">✦</div><h2>Brio</h2><p>' + msg + '</p>' + again + '<p><a href="' + SITE + '">Retour sur Brio</a></p></div>').setTitle('Brio — e-mails');
}
/* à lancer après « Déployer → Nouveau déploiement → Application Web » : colle l'URL obtenue */
function enregistrerLienDesabonnement(url) { PropertiesService.getScriptProperties().setProperty('webapp', String(url || '').trim()); Logger.log('Lien de désabonnement enregistré.'); }

/* ------------------------- envoi ------------------------- */
function send_(u, m, test) {
  try {
    MailApp.sendEmail({ to: u.email, subject: (test ? '[Aperçu] ' : '') + m.subject, htmlBody: layout_(u, m), body: m.text + '\n\n' + m.cta[0] + ' : ' + m.cta[1] + '\n\nSe désabonner : ' + unsubUrl_(u), name: 'Brio', replyTo: CONTACT });
    return true;
  } catch (e) { Logger.log('Échec ' + u.email + ' : ' + e); return false; }
}
function esc_(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
function layout_(u, m) {
  var link = m.cta[1] + (m.cta[1].indexOf('?') >= 0 ? '&' : '?') + 'utm_source=email&utm_campaign=' + encodeURIComponent(m.id || 'brio');
  return '<!doctype html><html><body style="margin:0;background:#f3f1ec;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1f1d2b">'
    + '<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:22px;overflow:hidden;box-shadow:0 10px 30px rgba(40,30,90,.10)">'
    + '<div style="background:linear-gradient(135deg,#6f5fe6,#4b3fa7 55%,#2b2470);padding:26px 28px;color:#fff"><div style="font-size:13px;letter-spacing:2px;opacity:.85">✦ BRIO</div>'
    + '<div style="font-size:24px;font-weight:bold;line-height:1.25;margin-top:8px">' + esc_(m.title) + '</div></div>'
    + '<div style="padding:24px 28px;font-size:15px;line-height:1.6">' + m.html
    + '<div style="text-align:center;margin:26px 0 8px"><a href="' + esc_(link) + '" style="display:inline-block;background:#4b3fa7;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:999px">' + esc_(m.cta[0]) + '</a></div></div>'
    + '<div style="padding:16px 28px 22px;font-size:12px;color:#8a86a0;border-top:1px solid #eee;line-height:1.5">Tu reçois cet e-mail car tu as un compte sur Brio (1ʳᵉ Bac Sciences Maths). Une question ? Réponds simplement à cet e-mail ou écris à <a href="mailto:' + CONTACT + '" style="color:#4b3fa7">' + CONTACT + '</a>.<br><a href="' + esc_(unsubUrl_(u)) + '" style="color:#8a86a0">Ne plus recevoir d’e-mails de Brio</a></div>'
    + '</div></body></html>';
}
function hi_(u) { return u.prenom ? 'Salut ' + esc_(u.prenom) + ' 👋' : 'Salut 👋'; }
function li_(items) { return '<ul style="padding-left:18px;margin:10px 0">' + items.map(function (x) { return '<li style="margin:7px 0">' + x + '</li>'; }).join('') + '</ul>'; }

/* ------------------------- les e-mails ------------------------- */
function mailNouveautes_(u) {
  return { id: 'nouveautes-' + NEWS_ID, subject: '🚀 Plein de nouveautés sur Brio' + (u.prenom ? ', ' + u.prenom : '') + ' !', title: 'Brio a beaucoup changé : viens voir !',
    text: 'Classe en direct, salle vocale avec partage d’écran, devoirs, quiz chrono, vidéos de cours, 45 niveaux d’échecs, notifications… Tout est déjà en ligne.',
    html: '<p>' + hi_(u) + '</p><p>Depuis ta dernière visite, on a ajouté <b>beaucoup</b> de choses pour réviser mieux et ensemble :</p>'
      + li_(['🏫 <b>La Classe en direct</b> : fil de classe, annonces, questions (même anonymes), <b>devoirs</b> avec photo de ta copie et correction du prof, <b>sondages</b> et <b>quiz chrono</b> avec classement.',
        '🎙️ <b>Salle vocale</b> pour travailler à plusieurs : main levée, tableau commun, minuteur… et le prof peut <b>partager son écran et sa caméra</b>.',
        '🔔 <b>Notifications</b> : messages de la classe, devoirs, et une <b>sonnerie</b> quand un appel commence.',
        '🎬 <b>Vidéos de cours</b> générées pour toi, avec questions « À toi de jouer », sous-titres, et le <b>son de la leçon</b> à télécharger pour réviser en marchant.',
        '♞ <b>Échecs</b> : 45 niveaux, dont 5 niveaux « Légendes » tirés de vraies parties célèbres, et Stockfish jusqu’au niveau « ultime ».',
        '🧭 Un <b>nouveau menu</b> plus clair sur ordinateur et téléphone.']),
    cta: ['Découvrir les nouveautés', SITE + '/classe.html'] };
}
function mailBienvenue_(u) {
  return { id: 'bienvenue', subject: 'Bienvenue sur Brio' + (u.prenom ? ', ' + u.prenom : '') + ' ✦', title: 'Bienvenue sur Brio !',
    text: 'Ton compte est prêt. 3 idées pour bien commencer : un QCM de 5 minutes, poser une question au tuteur IA, rejoindre la classe de ton prof.',
    html: '<p>' + hi_(u) + '</p><p>Ton compte est prêt. Voici <b>3 façons de bien commencer</b> cette semaine :</p>'
      + li_(['✅ Un <b>QCM de 5 minutes</b> pour voir où tu en es.', '🤖 Pose une question au <b>tuteur IA</b> : il explique pas à pas, et peut même te faire une <b>vidéo de cours</b>.', '🏫 Ton prof utilise Brio ? Entre son <b>code de classe</b> dans l’onglet « Classe ».'])
      + '<p>Astuce : installe Brio sur ton téléphone (menu du navigateur → « Ajouter à l’écran d’accueil ») pour l’avoir comme une vraie appli.</p>',
    cta: ['Commencer maintenant', SITE + '/index.html'] };
}
function mailPremium_(u, until) {
  var d = Utilities.formatDate(new Date(until), 'Africa/Casablanca', 'dd/MM/yyyy');
  return { id: 'premium', subject: '⭐ Ton Premium Brio se termine le ' + d, title: 'Ton Premium se termine bientôt',
    text: 'Ton abonnement Premium se termine le ' + d + '. Renouvelle-le pour garder l’IA avancée, les échecs, l’éditeur de code et les messages illimités.',
    html: '<p>' + hi_(u) + '</p><p>Ton abonnement <b>Premium</b> se termine le <b>' + d + '</b>.</p><p>Pour garder l’IA la plus puissante, les messages illimités, les Échecs, l’éditeur de code et la Voix Studio, pense à le renouveler.</p>',
    cta: ['Renouveler Premium', SITE + '/premium.html'] };
}
/* 12 relances toutes différentes (tournent dans l'ordre : jamais deux fois la même de suite) */
var TEMPLATES = [
  function (u) { return { subject: (u.prenom || 'Hey') + ', ta flamme 🔥 s’éteint…', title: 'Ta flamme t’attend 🔥', cta: ['Rallumer ma flamme', SITE + '/index.html'],
    html: '<p>' + hi_(u) + '</p><p>Ça fait <b>' + u.absent + ' jours</b> qu’on ne t’a pas vu sur Brio.' + (u.streak > 1 ? ' Ton record est de <b>' + u.streak + ' jours</b> d’affilée : tu peux le battre !' : '') + '</p><p>Il suffit de <b>5 minutes aujourd’hui</b> pour repartir.</p>' }; },
  function (u) { return { subject: '♞ Un problème d’échecs de légende pour toi', title: 'Morphy, 1858 : trouveras-tu le coup ?', cta: ['Relever le défi', SITE + '/echecs.html'],
    html: '<p>' + hi_(u) + '</p><p>En 1858, à l’Opéra de Paris, Paul Morphy a conclu une partie par un <b>sacrifice de Dame</b> devenu légendaire. Cette position t’attend dans le niveau « Légendes » de Brio.</p><p>Le calcul aux échecs, c’est le même muscle que pour les démonstrations de maths 💪</p>' }; },
  function (u) { return { subject: '⏱️ 5 minutes, 10 questions ?', title: 'Un QCM express, maintenant ?', cta: ['Faire un QCM', SITE + '/qcm.html'],
    html: '<p>' + hi_(u) + '</p><p>Pas besoin d’une heure de révision : <b>10 questions corrigées pas à pas</b>, et tu sais exactement quoi retravailler.</p><p>Les élèves qui font un petit QCM chaque jour retiennent bien mieux que ceux qui révisent tout la veille.</p>' }; },
  function (u) { return { subject: '🤖 Ton tuteur IA a une question pour toi', title: 'Bloqué sur un exercice ?', cta: ['Parler au tuteur', SITE + '/index.html'],
    html: '<p>' + hi_(u) + '</p><p>Envoie une <b>photo de ton exercice</b> au tuteur de Brio : il t’explique la méthode pas à pas, sans te donner juste la réponse.</p><p>Il peut aussi te créer une <b>vidéo de cours</b> sur n’importe quel chapitre.</p>' }; },
  function (u) { return { subject: '📄 Les annales du Bac t’attendent', title: 'Entraîne-toi sur de vrais sujets', cta: ['Voir les examens', SITE + '/examens.html'],
    html: '<p>' + hi_(u) + '</p><p>Les vrais <b>examens régionaux</b> et des <b>devoirs blancs</b> corrigés sont dans Brio. Fais-en un en conditions réelles, puis envoie ta copie en photo pour la correction.</p>' }; },
  function (u) { return { subject: '🎬 Une vidéo de cours rien que pour toi', title: 'Le cours qui t’a échappé, en vidéo', cta: ['Créer ma vidéo', SITE + '/index.html'],
    html: '<p>' + hi_(u) + '</p><p>Demande au tuteur : « <i>fais-moi une vidéo sur les dérivées</i> ». En une minute, Brio fabrique une vidéo animée avec explications, graphiques et questions.</p><p>Et tu peux télécharger <b>le son de la leçon</b> pour réviser dans le bus 🎧</p>' }; },
  function (u) { return { subject: '🧠 Tes cartes mémoire s’effacent…', title: 'Ta mémoire a besoin d’un rappel', cta: ['Réviser mes cartes', SITE + '/flashcards.html'],
    html: '<p>' + hi_(u) + '</p><p>Sans rappel, on oublie environ <b>la moitié</b> d’une leçon en quelques jours. Les cartes de Brio te reposent les questions <b>pile au bon moment</b> pour que ça reste.</p>' }; },
  function (u) { return { subject: '🏫 Ta classe bouge sans toi !', title: 'Ça se passe dans ta classe', cta: ['Ouvrir la Classe', SITE + '/classe.html'],
    html: '<p>' + hi_(u) + '</p><p>Annonces, devoirs, quiz chrono, salle vocale… Si ton prof a une classe sur Brio, entre son <b>code</b> pour ne rien rater — et active les <b>notifications</b> 🔔.</p>' }; },
  function (u) { return { subject: '🎯 Défi du jour : mat en 3', title: 'Un mat en 3 pour réveiller ton cerveau', cta: ['Résoudre le défi', SITE + '/echecs.html'],
    html: '<p>' + hi_(u) + '</p><p>Le <b>problème d’échecs du jour</b> t’attend. Trouve la combinaison… puis enchaîne avec 10 minutes de maths : ton cerveau sera chaud !</p>' }; },
  function (u) { return { subject: '📈 Où en es-tu vraiment ?', title: 'Fais le point en 2 minutes', cta: ['Voir mes progrès', SITE + '/progres.html'],
    html: '<p>' + hi_(u) + '</p><p>Brio garde la trace de tes chapitres <b>maîtrisés</b> et de ceux <b>à revoir</b>. Un coup d’œil, et tu sais exactement par où reprendre.</p>' }; },
  function (u) { return { subject: '⚡ La fiche express qui sauve une soirée', title: 'Un chapitre en 2 minutes', cta: ['Ouvrir les cours', SITE + '/revision.html'],
    html: '<p>' + hi_(u) + '</p><p>Chaque leçon de Brio a sa <b>fiche express</b> : l’essentiel en une page, avec les formules et les pièges classiques. Parfait pour reprendre en douceur.</p>' }; },
  function (u) { return { subject: '💜 On garde ta place', title: 'Brio t’attend, sans pression', cta: ['Revenir sur Brio', SITE + '/index.html'],
    html: '<p>' + hi_(u) + '</p><p>Pas de reproche : tout le monde a des semaines chargées. Tes cours, tes progrès et tes conversations sont <b>toujours là</b>, sur tous tes appareils.</p><p>Quand tu veux, on reprend ensemble — même 5 minutes, ça compte.</p>' }; }
];
function mailRelance_(u, i) { u.absent = u.absent || ABSENCE_JOURS; var m = TEMPLATES[i % TEMPLATES.length](u); m.id = 'relance-' + (i + 1);
  m.text = m.html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); return m; }
