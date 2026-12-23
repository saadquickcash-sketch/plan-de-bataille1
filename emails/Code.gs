/* =========================================================================
   BRIO — E-MAILS PERSONNALISÉS SELON LE STATUT DE CHAQUE ÉLÈVE (Google Apps Script, gratuit)
   Compte d'envoi : contact.brio.bac@gmail.com (le compte qui possède ce script)
   v217 — chaque élève reçoit un message écrit POUR LUI, selon où il en est :
     🔥 le soir (18 h) : « ta flamme de N jours s'éteint à minuit » (+ variantes : palier, gel, longue série)
     ☀️ le matin (9 h) : flamme perdue / gel utilisé / palier atteint / bienvenue / premiers pas /
        absence 3-7-14-30 jours / bilan du dimanche / fin de Premium
   Garde-fous : 1 e-mail par jour max, 5 par semaine max, jamais deux fois la même version d'affilée,
   lien de désabonnement dans chaque e-mail, quota Gmail respecté (les plus urgents d'abord).

   ▶ installer()          : à relancer UNE fois après avoir collé cette version (crée les tâches 9 h et 18 h)
   ▶ apercu()             : t'envoie un exemplaire de CHAQUE type d'e-mail (pour vérifier le rendu)
   ▶ simulation()         : n'envoie rien ; écrit dans le journal qui recevrait quoi aujourd'hui
   ▶ envoyerNouveautes()  : campagne « nouveautés » à tous (en plus des e-mails personnalisés)
========================================================================= */
var PROJECT = 'plan-de-bataille-fffbd';
var SITE = 'https://plan-de-bataille1.pages.dev';
var CONTACT = 'contact.brio.bac@gmail.com';
var NEWS_ID = 'v217';                  /* change cet identifiant pour une future campagne « nouveautés » */
var MAX_PAR_JOUR = 95;                 /* Gmail gratuit : 100 destinataires / jour */
var DAY = 86400000;

function installer() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (/^tache/.test(t.getHandlerFunction())) ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('tacheMatin').timeBased().everyDays(1).atHour(9).create();
  ScriptApp.newTrigger('tacheSoir').timeBased().everyDays(1).atHour(18).create();
  secret_();
  Logger.log('✅ Tâches installées : 9 h (matin) et 18 h (soir), heure du Maroc. Quota restant aujourd’hui : ' + MailApp.getRemainingDailyQuota());
}
function tacheMatin() { return tournee_('matin', false); }
function tacheSoir() { return tournee_('soir', false); }
/* ancienne tâche (v195) : si elle est encore programmée, elle fait la tournée du matin */
function tacheQuotidienne() { return tournee_('matin', false); }
function simulation() { var a = tournee_('matin', true), b = tournee_('soir', true); Logger.log('Simulation (rien envoyé) — matin : ' + JSON.stringify(a) + ' · soir : ' + JSON.stringify(b)); }
function envoyerNouveautes() { PropertiesService.getScriptProperties().setProperty('news', NEWS_ID); Logger.log('Campagne « nouveautés » programmée : elle part avec les tournées du matin (le quota restant).'); }

function dayStr(t) { return Utilities.formatDate(new Date(t), 'Africa/Casablanca', 'yyyy-MM-dd'); }
var GOAL = 10;
const MILES = [3, 7, 14, 30, 50, 75, 100, 150, 200, 250, 300, 365, 500];

/* ---------- dates (heure du Maroc) ---------- */
const dn = d => Math.round(Date.parse(d + 'T00:00:00Z') / DAY);
const fromDn = n => new Date(n * DAY).toISOString().slice(0, 10);
function hash(s) { let h = 2166136261 >>> 0; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }

/* ---------- état de la flamme, recalculé côté serveur (même règle que streak.js) ---------- */
function flameState(f, today) {
  f = f || {}; const h = f.h || {}, fz = {}; (f.f || []).forEach(d => { fz[d] = 1; });
  const T = dn(today), lit = d => (+h[d] || 0) >= GOAL;
  const chain = end => { let n = 0; for (let d = end, g = 0; g < 400; g++, d--) { const s = fromDn(d); if (lit(s)) n++; else if (!fz[s]) break; } return n; };
  const litToday = lit(today), xpToday = +h[today] || 0;
  let nYest = chain(T - 1);
  /* le résumé ne couvre que 35 jours : on se fie au compteur enregistré si la série est plus longue */
  if (nYest >= 30 && (+f.n || 0) > nYest && f.last && dn(f.last) >= T - 1) nYest = +f.n;
  const n = litToday ? nYest + 1 : nYest;
  let lastAct = ''; for (let k = 0; k < 35; k++) { const s = fromDn(T - k); if ((+h[s] || 0) > 0) { lastAct = s; break; } }
  if (!lastAct && f.last) lastAct = f.last;
  /* série perdue : rien hier ni avant-hier (non gelés), mais une série d'au moins 3 jours juste avant */
  let lostN = 0, lostDay = '';
  if (!litToday && nYest === 0) { for (let back = 1; back <= 3; back++) { const c = chain(T - 1 - back); if (c >= 3) { lostN = c; lostDay = fromDn(T - back); break; } const s = fromDn(T - 1 - back); if (!lit(s) && !fz[s]) continue; break; } }
  const week = [0, 1, 2, 3, 4, 5, 6].filter(k => lit(fromDn(T - 1 - k))).length;
  const weekPrev = [7, 8, 9, 10, 11, 12, 13].filter(k => lit(fromDn(T - 1 - k))).length;
  let xpWeek = 0; for (let k = 1; k <= 7; k++) xpWeek += +h[fromDn(T - k)] || 0;
  const frozenYest = !!fz[fromDn(T - 1)] && !lit(fromDn(T - 1));
  return { n, nYest, litToday, xpToday, need: Math.max(1, GOAL - xpToday), best: Math.max(+f.best || 0, n), fz: +f.fz || 0, lastAct, lostN, lostDay, week, weekPrev, xpWeek, frozenYest,
    nextMile: MILES.find(m => m > nYest) || nYest + 100 };
}

/* ---------- textes ---------- */
const TIPS = [
  'Refais un exercice raté <b>sans regarder la correction</b> : c’est là que tu apprends vraiment.',
  'Explique une notion à voix haute comme si tu étais le prof : si tu bloques, tu sais quoi revoir.',
  'En maths, écris toujours le <b>domaine de définition</b> avant de calculer : 1 point facile en examen.',
  '20 minutes chaque jour valent mieux que 3 heures le dimanche : la mémoire aime la régularité.',
  'Les cartes à réviser reviennent pile quand tu allais les oublier : 5 minutes suffisent.',
  'En physique, vérifie l’<b>unité</b> de ton résultat : elle trahit la plupart des erreurs.',
  'Avant un contrôle, fais un sujet en temps limité : la vitesse s’entraîne aussi.',
  'Note tes erreurs dans un carnet : relu la veille de l’examen, il vaut de l’or.',
  'Un QCM de 5 minutes avant de dormir fixe mieux les notions que tu as vues dans la journée.',
  'Coupe ton téléphone pendant 25 minutes (Pomodoro), puis 5 minutes de pause : tu iras deux fois plus vite.',
  'En chimie, écris l’équation <b>équilibrée</b> avant tout calcul de quantité de matière.',
  'Quand un exercice résiste, demande à l’IA Brio un <b>indice</b> plutôt que la solution.',
  'Les questions de cours rapportent des points garantis : apprends les définitions mot pour mot.',
  'Relis l’énoncé une deuxième fois à la fin : beaucoup de points se perdent sur une question oubliée.',
  'Pour une limite, cherche d’abord la forme indéterminée : elle te dit quelle méthode utiliser.',
  'En philo, une bonne problématique vaut mieux que dix citations.',
  'Fais une pause active (marcher, boire de l’eau) toutes les heures : ton cerveau te remerciera.',
  'Prends une photo de ton exercice : Brio corrige ta copie étape par étape.',
  'Un sujet d’examen national par semaine, et tu arrives en juin sans stress.',
  'Le sommeil consolide ce que tu as révisé : une nuit blanche fait perdre plus qu’elle ne rapporte.'
];
const pick = (arr, seed, avoid) => { const ids = arr.map((_, i) => i).filter(i => i !== avoid); return ids.length ? ids[seed % ids.length] : 0; };
const plural = (n, s, p) => n + ' ' + (n > 1 ? (p || s + 's') : s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function firstName(u) {
  const n = String(u.name || '').trim().split(/\s+/)[0] || '';
  return n && n.length <= 24 && !/@/.test(n) ? n.charAt(0).toUpperCase() + n.slice(1) : '';
}

/* chaque modèle : { s: sujet, h: [titre, paragraphes…], cta: [texte, page] } — variables entre {accolades} */
const T = {
  danger: [
    { s: '🔥 {P}, ta flamme de {n} jours s’éteint à minuit', h: ['Ta série est en danger', 'Tu as travaillé <b>{n} jours de suite</b> — ce serait dommage de tout recommencer demain.', 'Il te manque seulement <b>{need} XP</b> aujourd’hui : un QCM rapide suffit.'], cta: ['Sauver ma flamme', 'qcm.html'] },
    { s: '⏳ Plus que quelques heures pour ta série de {n} jours', h: ['Ne laisse pas filer {n} jours d’efforts', '{P2}tu n’as pas encore allumé ta flamme aujourd’hui. <b>{need} XP</b> et ta série continue : 10 cartes à réviser, c’est 5 minutes.'], cta: ['Réviser 5 minutes', 'flashcards.html'] },
    { s: '{P}, ta série de {n} jours t’attend 🔥', h: ['Un petit effort ce soir', 'Les élèves qui gardent leur série révisent un peu <b>chaque jour</b> — exactement ce que tu fais depuis {n} jours. Encore <b>{need} XP</b> avant minuit.'], cta: ['Allumer ma flamme', 'qcm.html'] },
    { s: '🔥 {n} jours d’affilée… on continue ?', h: ['Ta flamme compte sur toi', 'Un exercice, un QCM ou quelques cartes : <b>{need} XP</b> et ta série passe à <b>{n1} jours</b>.'], cta: ['Je continue', 'revision.html'] }
  ],
  danger_long: [
    { s: '🏆 {P}, {n} jours de suite : ne lâche pas maintenant', h: ['Une série exceptionnelle', '<b>{n} jours</b> sans interruption, c’est rare. Ton record est de <b>{best} jours</b>. Il te faut juste <b>{need} XP</b> ce soir pour continuer.'], cta: ['Garder ma série', 'qcm.html'] },
    { s: '🔥 {n} jours : ta plus belle série mérite 5 minutes', h: ['Ta discipline paie', 'Depuis {n} jours, tu travailles chaque jour : c’est exactement ce qui fait la différence au Bac. <b>{need} XP</b> avant minuit et la série continue.'], cta: ['5 minutes maintenant', 'flashcards.html'] }
  ],
  danger_gel: [
    { s: '❄️ {P}, ton gel protège ta série… mais pas longtemps', h: ['Ta série de {n} jours est protégée', 'Si tu ne travailles pas aujourd’hui, un <b>gel de série</b> sera utilisé (il t’en reste {fz}). Un gel se gagne seulement tous les 7 jours : garde-le pour un vrai imprévu !'], cta: ['Allumer ma flamme', 'qcm.html'] }
  ],
  palier: [
    { s: '🎯 {P}, ce soir tu passes à {m} jours !', h: ['Un palier t’attend', 'Encore <b>{need} XP</b> aujourd’hui et tu atteins <b>{m} jours de suite</b> — un nouveau palier fêté sur Brio.'], cta: ['Atteindre {m} jours', 'qcm.html'] }
  ],
  perdue: [
    { s: '{P}, ta flamme s’est éteinte… rallume-la aujourd’hui', h: ['Une série s’arrête, une autre commence', 'Ta série de <b>{lost} jours</b> s’est arrêtée. Ce n’est pas grave : ton record reste <b>{best} jours</b>, et une nouvelle série démarre avec seulement <b>10 XP</b>.'], cta: ['Rallumer ma flamme', 'qcm.html'] },
    { s: '🔥 Nouveau départ, {P} ?', h: ['On repart ensemble', 'Tu avais tenu <b>{lost} jours</b> d’affilée : la preuve que tu en es capable. Aujourd’hui est le jour 1 de ta prochaine série.'], cta: ['Commencer le jour 1', 'revision.html'] },
    { s: 'Ton record de {best} jours t’attend', h: ['Tu peux le battre', 'Ta dernière série a duré <b>{lost} jours</b>. Reviens aujourd’hui, et cette fois les <b>gels de série</b> (1 tous les 7 jours) protégeront tes jours manqués.'], cta: ['Je reprends', 'qcm.html'] }
  ],
  gel: [
    { s: '❄️ {P}, un gel a sauvé ta série hier', h: ['Ta série de {n} jours est intacte', 'Hier, ton gel de série a protégé ta flamme. Il t’en reste <b>{fz}</b> : reviens aujourd’hui pour ne pas le gaspiller.'], cta: ['Continuer ma série', 'qcm.html'] }
  ],
  champion: [
    { s: '🏆 Bravo {P} : {n} jours de suite !', h: ['Nouveau palier atteint', 'Tu viens d’atteindre <b>{n} jours de travail d’affilée</b>. Prochain objectif : <b>{next} jours</b>. Continue comme ça !'], cta: ['Voir ma flamme', 'progres.html'] },
    { s: '🔥 {n} jours ! {P}, tu fais partie des plus réguliers', h: ['Félicitations', '<b>{n} jours</b> sans interrompre ta série : ta régularité est ton meilleur atout pour le Bac.'], cta: ['Mes progrès', 'progres.html'] }
  ],
  bienvenue: [
    { s: 'Bienvenue sur Brio, {P} 👋 — par où commencer', h: ['Ton compte est prêt', 'Voici le plus efficace pour démarrer :', '① Choisis un chapitre dans <b>Cours</b> ;<br>② Fais le <b>QCM</b> de ce chapitre (10 XP = ta première flamme 🔥) ;<br>③ Prends une photo d’un exercice : l’<b>IA Brio</b> te corrige étape par étape.'], cta: ['Allumer ma première flamme', 'qcm.html'] }
  ],
  debut: [
    { s: '{P}, tes 3 premiers jours sur Brio', h: ['Tu as fait le plus dur : commencer', 'Les élèves qui progressent le plus travaillent <b>un peu chaque jour</b>. Essaie : 10 XP par jour (un QCM) et regarde ta flamme grandir.'], cta: ['Faire un QCM', 'qcm.html'] },
    { s: 'Une astuce pour bien utiliser Brio, {P}', h: ['Le tuteur IA, c’est ton prof particulier', 'Pose-lui une question de cours, envoie la photo d’un exercice ou demande une <b>vidéo explicative</b> : il répond en français ou en arabe.'], cta: ['Essayer l’IA Brio', 'index.html'] }
  ],
  inactif3: [
    { s: '{P}, on ne t’a pas vu depuis {d} jours', h: ['Tout va bien ?', 'Trois jours sans révision, ça se rattrape vite : <b>15 minutes</b> aujourd’hui et tu reprends le rythme.'], cta: ['Reprendre en douceur', 'flashcards.html'] },
    { s: '📚 {P}, 10 minutes pour reprendre le fil ?', h: ['Petit pas, grand effet', 'Tes cartes à réviser t’attendent. Quelques minutes suffisent pour ne pas oublier ce que tu as appris.'], cta: ['Mes cartes', 'flashcards.html'] }
  ],
  inactif7: [
    { s: '{P}, une semaine sans Brio — on reprend ?', h: ['Le Bac n’attend pas, mais il n’est pas trop tard', 'Une semaine de pause, ça arrive à tout le monde. Reprends par un chapitre que tu aimes : la motivation revient en travaillant.'], cta: ['Choisir un chapitre', 'revision.html'] },
    { s: '🔥 Ta flamme t’attend, {P}', h: ['Recommence aujourd’hui', 'Allume une nouvelle flamme avec <b>10 XP</b> : un QCM de 5 minutes. Demain, tu en seras à 2 jours.'], cta: ['Allumer ma flamme', 'qcm.html'] }
  ],
  inactif14: [
    { s: '{P}, ce qui a changé sur Brio pendant ton absence', h: ['Des nouveautés t’attendent', 'Vidéos de cours animées, correction de copie par photo, contrôles blancs… Viens voir : tu peux reprendre là où tu t’étais arrêté.'], cta: ['Découvrir', 'index.html'] }
  ],
  inactif30: [
    { s: '{P}, on garde ta place au chaud', h: ['Quand tu veux', 'Ton compte, tes progrès et ton record de <b>{best} jours</b> sont toujours là. Le jour où tu reviens, tout reprend en un clic.'], cta: ['Revenir sur Brio', 'index.html'] }
  ],
  bilan: [
    { s: '📊 {P}, ta semaine : {w}/7 jours de travail', h: ['Ton bilan de la semaine', '{bilan}'], cta: ['Voir mes progrès', 'progres.html'] },
    { s: '{P}, ton bilan hebdo est prêt 📈', h: ['Cette semaine sur Brio', '{bilan}'], cta: ['Mes statistiques', 'progres.html'] }
  ],
  premium_fin: [
    { s: '⭐ {P}, ton Premium se termine dans {pd}', h: ['Garde ton tuteur illimité', 'Ton abonnement Premium prend fin le <b>{pdate}</b>. Pour continuer sans interruption (IA illimitée, corrections, vidéos), renouvelle-le en 2 minutes.'], cta: ['Renouveler Premium', 'premium.html'] }
  ],
  premium_fini: [
    { s: '{P}, ton Premium est terminé', h: ['Merci d’avoir été Premium', 'Ton compte est repassé en version gratuite (3 messages IA par jour). Tous tes progrès sont conservés. Tu peux réactiver Premium quand tu veux.'], cta: ['Réactiver Premium', 'premium.html'] }
  ]
};

function fill(str, v) { return String(str).replace(/\{(\w+)\}/g, (m, k) => (v[k] == null ? m : v[k])); }

function htmlMail(o) {
  const btn = `<a href="${o.url}" style="display:inline-block;background:#6c3bd9;color:#ffffff;text-decoration:none;font-weight:800;padding:14px 26px;border-radius:14px;font-size:16px">${esc(o.cta)} →</a>`;
  const paras = o.paras.map(p => `<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#2a2540">${p}</p>`).join('');
  const flame = o.flame ? `<div style="font-size:15px;font-weight:800;color:#e8590c;margin:0 0 12px">🔥 ${o.flame}</div>` : '';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.subject)}</title></head>
<body style="margin:0;padding:0;background:#f3f1fa">
<div style="display:none;max-height:0;overflow:hidden">${esc(o.pre)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f1fa;padding:18px 10px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:22px;overflow:hidden;font-family:Arial,Helvetica,sans-serif">
<tr><td style="background:linear-gradient(135deg,#7b2ff7,#4a148c);background-color:#5b21b6;padding:22px 26px;color:#ffffff">
<div style="font-size:22px;font-weight:900;letter-spacing:-.01em">✦ Brio</div><div style="font-size:13px;opacity:.85">Ton tuteur pour le Bac</div></td></tr>
<tr><td style="padding:26px 26px 8px">
<div style="font-size:21px;font-weight:900;color:#1d1640;margin:0 0 14px">${o.title}</div>${flame}${paras}
<div style="margin:22px 0 10px">${btn}</div></td></tr>
<tr><td style="padding:6px 26px 22px"><div style="background:#f6f3ff;border-radius:14px;padding:14px 16px;font-size:14px;line-height:1.5;color:#3b3360"><b>💡 L’astuce du jour</b><br>${o.tip}</div></td></tr>
<tr><td style="padding:14px 26px 24px;border-top:1px solid #eee;font-size:12px;line-height:1.5;color:#8a84a3">
Tu reçois cet e-mail parce que tu as un compte Brio (${esc(o.site)}).<br>
<a href="${o.unsub}" style="color:#8a84a3">Ne plus recevoir ces e-mails</a> · Une question ? Réponds simplement à ce message.</td></tr>
</table></td></tr></table></body></html>`;
}

/* ---------- décision ---------- */
function decide(u, log, ctx) {
  const now = ctx.now || Date.now(), today = dayStr(now), T0 = dn(today), slot = ctx.slot;
  const hist = (log && log.hist) || [];
  const sentDay = h => dayStr(h.t);
  if (hist.some(h => sentDay(h) === today)) return null;                                  /* 1 par jour */
  const week = hist.filter(h => now - h.t < 7 * DAY);
  if (week.length >= 5) return null;                                                     /* 5 par semaine */
  const lastOf = k => hist.filter(h => h.k === k).sort((a, b) => b.t - a.t)[0];
  const sinceK = k => { const l = lastOf(k); return l ? (now - l.t) / DAY : 1e9; };
  const F = flameState(u.flame, today);
  const created = +u.createdAt || 0, ageD = created ? (now - created) / DAY : 999;
  const loginDay = u.lastLogin ? dayStr(+u.lastLogin) : '';
  const lastSeen = [F.lastAct, loginDay].filter(Boolean).sort().pop() || '';
  const away = lastSeen ? T0 - dn(lastSeen) : (ageD < 999 ? Math.floor(ageD) : 999);
  const plan = u.plan || {}, until = +plan.until || 0, prem = plan.plan === 'premium';
  let kind = null, v = {};

  if (slot === 'soir') {
    const dWeek = week.filter(h => /^danger|^palier/.test(h.k)).length;
    if (!F.litToday && F.nYest >= 1 && dWeek < 4) {
      const nm = F.nYest + 1;
      kind = MILES.indexOf(nm) >= 0 ? 'palier' : F.fz > 0 && F.nYest < 30 ? 'danger_gel' : F.nYest >= 14 ? 'danger_long' : 'danger';
      v = { n: F.nYest, n1: nm, m: nm };
    }
  } else {
    const otherWeek = week.filter(h => !/^danger|^palier/.test(h.k)).length;
    if (otherWeek >= 2) return null;
    if (prem && until > now && until - now < 3.2 * DAY && sinceK('premium_fin') > 2.5) kind = 'premium_fin';
    else if (prem && until && until <= now && now - until < 3 * DAY && sinceK('premium_fini') > 20) kind = 'premium_fini';
    else if (F.lostN >= 3 && sinceK('perdue') > 6) { kind = 'perdue'; v = { lost: F.lostN }; }
    else if (F.frozenYest && F.nYest >= 2 && sinceK('gel') > 5) { kind = 'gel'; v = { n: F.nYest }; }
    else if (MILES.indexOf(F.nYest) >= 0 && F.nYest >= 7 && !(lastOf('champion') && lastOf('champion').n === F.nYest)) { kind = 'champion'; v = { n: F.nYest, next: F.nextMile }; }
    else if (ageD < 2 && !F.lastAct && !lastOf('bienvenue')) kind = 'bienvenue';
    else if (ageD >= 3 && ageD < 8 && F.week < 2 && !lastOf('debut') && away >= 1) kind = 'debut';
    else if (away >= 3 && away < 7 && sinceK('inactif3') > 20) { kind = 'inactif3'; v = { d: away }; }
    else if (away >= 7 && away < 14 && sinceK('inactif7') > 20) { kind = 'inactif7'; v = { d: away }; }
    else if (away >= 14 && away < 30 && sinceK('inactif14') > 25) { kind = 'inactif14'; v = { d: away }; }
    else if (away >= 30 && away < 60 && sinceK('inactif30') > 40) { kind = 'inactif30'; v = { d: away }; }
    else if (new Date(now).getUTCDay() === 0 && F.week >= 1 && sinceK('bilan') > 6) kind = 'bilan';
  }
  if (!kind) return null;

  const P = firstName(u);
  const left = until - now, pdN = Math.max(1, Math.ceil(left / DAY));
  Object.assign(v, {
    P: P || 'Salut', P2: P ? P + ', ' : '', need: F.need, best: Math.max(F.best, v.n || 0), fz: F.fz, w: F.week,
    pd: plural(pdN, 'jour'), pdate: until ? Utilities.formatDate(new Date(until), 'Africa/Casablanca', 'dd/MM/yyyy') : ''
  });
  if (kind === 'bilan') {
    const trend = F.week > F.weekPrev ? `C’est <b>mieux que la semaine dernière</b> (${F.weekPrev}/7) : bravo !` : F.week === F.weekPrev ? `Autant que la semaine dernière : régulier, c’est bien.` : `Un peu moins que la semaine dernière (${F.weekPrev}/7) : on remonte cette semaine ?`;
    v.bilan = `Tu as travaillé <b>${plural(F.week, 'jour')} sur 7</b> et gagné <b>${F.xpWeek} XP</b>. ${trend}<br>Série en cours : <b>${plural(F.nYest, 'jour')}</b> · record : <b>${plural(Math.max(F.best, F.nYest), 'jour')}</b>.`;
  }
  const list = T[kind], prev = lastOf(kind), seed = hash(u.uid + today);
  const vi = pick(list, seed, prev ? prev.v : -1), tpl = list[vi];
  const usedTips = hist.slice(-12).map(h => h.tip);
  let tip = seed % TIPS.length; for (let k = 0; k < TIPS.length && usedTips.indexOf(tip) >= 0; k++) tip = (tip + 7) % TIPS.length;
  /* sans prénom connu : on retire proprement « {P} » de la phrase */
  const noName = str => P ? str : str.replace(/,\s*\{P\}(\s*)/g, '$1').replace(/\{P\},\s*/g, '').replace(/\s*\{P\}/g, '');
  let subject = fill(noName(tpl.s), v).replace(/\s{2,}/g, ' ').trim();
  subject = subject.replace(/^([^A-Za-zÀ-ÿ0-9]*)([a-zà-ÿ])/, (m, a, b) => a + b.toUpperCase());
  const title = fill(noName(tpl.h[0]), v), paras = tpl.h.slice(1).map(p => fill(noName(p), v));
  const flameLine = (F.nYest > 0 || F.n > 0) && !/^bienvenue|^inactif/.test(kind) ? plural(F.litToday ? F.n : F.nYest, 'jour') + ' de série' + (F.fz ? ' · ❄️ ' + plural(F.fz, 'gel') : '') : '';
  const url = ctx.site.replace(/\/$/, '') + '/' + fill(tpl.cta[1], v);
  const cta = fill(tpl.cta[0], v), unsub = ctx.unsub(u.uid);
  const pre = paras[0] ? paras[0].replace(/<[^>]+>/g, '').slice(0, 110) : '';
  const html = htmlMail({ subject, pre, title, paras, cta, url, flame: flameLine, tip: TIPS[tip], unsub, site: ctx.site.replace(/^https?:\/\//, '').replace(/\/$/, '') });
  const strip = s => s.replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ');
  const text = [title, '', ...paras.map(strip), '', cta + ' : ' + url, '', 'Astuce du jour : ' + strip(TIPS[tip]), '', '—', 'Brio · Ne plus recevoir ces e-mails : ' + unsub].join('\n');
  return { kind, variant: vi, tip, n: v.n, subject, html, text };
}


/* ------------------------- la tournée ------------------------- */
var ORDRE = ['danger_long', 'palier', 'danger', 'danger_gel', 'premium_fin', 'perdue', 'gel', 'champion', 'premium_fini', 'bienvenue', 'inactif3', 'debut', 'inactif7', 'bilan', 'inactif14', 'inactif30'];
function tournee_(slot, dry) {
  var now = Date.now(), budget = dry ? 1e9 : Math.min(MAX_PAR_JOUR, MailApp.getRemainingDailyQuota()), stats = {};
  var ctx = { now: now, slot: slot, site: SITE, unsub: function (uid) { return unsubUrl_({ uid: uid }); } };
  var users = users_().filter(function (u) { return u.email && /@/.test(u.email) && !(u.mail && u.mail.optout); });
  var plan = [];
  users.forEach(function (u) {
    var log = { hist: [] }; try { log.hist = JSON.parse(u.mail.h || '[]'); } catch (e) {}
    /* compatibilité avec les e-mails de la v195 */
    if (u.mail.welcome) log.hist.push({ t: +u.mail.welcome, k: 'bienvenue', v: 0 });
    if (u.mail.prem && u.plan && +u.mail.prem === +u.plan.until) log.hist.push({ t: now - 1.5 * DAY, k: 'premium_fin', v: 0 });
    if (u.mail.lastRelance) log.hist.push({ t: +u.mail.lastRelance, k: 'inactif3', v: 0 });
    log.hist.sort(function (a, b) { return a.t - b.t; });
    var m = null; try { m = decide(u, log, ctx); } catch (e) { Logger.log('Erreur pour ' + u.uid + ' : ' + e); }
    if (m) plan.push({ u: u, m: m, log: log, p: ORDRE.indexOf(m.kind), n: (u.flame && u.flame.n) || 0 });
  });
  plan.sort(function (a, b) { return a.p - b.p || b.n - a.n; });             /* les plus urgents d'abord */
  plan.forEach(function (x) {
    if (budget <= 0) return; stats[x.m.kind] = (stats[x.m.kind] || 0) + 1;
    if (dry) { Logger.log(x.m.kind + ' → ' + x.u.email.replace(/^(.).*@/, '$1***@') + ' : ' + x.m.subject); return; }
    if (sendHtml_(x.u, x.m)) { budget--; var h = x.log.hist.filter(function (e) { return e.k !== 'x'; }).concat([{ t: now, k: x.m.kind, v: x.m.variant, tip: x.m.tip, n: x.m.n == null ? null : x.m.n }]).slice(-30);
      patchMail_(x.u.uid, { h: JSON.stringify(h), last: now }); }
  });
  /* campagne « nouveautés » éventuelle (le matin, avec le quota restant) */
  var news = PropertiesService.getScriptProperties().getProperty('news') || '';
  if (!dry && slot === 'matin' && news) users.forEach(function (u) { if (budget > 0 && u.mail.news !== news && dayStr(+u.mail.last || 0) !== dayStr(now)) { if (send_(u, mailNouveautes_(u))) { budget--; stats.nouveautes = (stats.nouveautes || 0) + 1; patchMail_(u.uid, { news: news, last: now }); } } });
  Logger.log('Tournée ' + slot + (dry ? ' (simulation)' : '') + ' : ' + JSON.stringify(stats) + (dry ? '' : ' — quota restant : ' + budget));
  return stats;
}
function apercu() {
  var D = DAY, now = Date.now(), T = dayStr(now), d = function (k) { return dayStr(now - k * D); };
  var H = function (ks) { var h = {}; ks.forEach(function (k) { h[d(k)] = 12; }); return h; };
  var cas = [
    ['soir', { flame: { h: H([1, 2, 3, 4, 5]), fz: 0 } }], ['soir', { flame: { h: H([1, 2, 3, 4]), fz: 1 } }], ['soir', { flame: { h: H([1, 2, 3, 4, 5, 6]), fz: 0 } }],
    ['soir', { flame: { h: H([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]), fz: 0 } }], ['matin', { flame: { h: H([3, 4, 5, 6, 7]) } }], ['matin', { flame: { h: H([2, 3, 4]), f: [d(1)] } }],
    ['matin', { flame: { h: H([1, 2, 3, 4, 5, 6, 7]) } }], ['matin', { createdAt: now - 5 * 3600e3 }], ['matin', { createdAt: now - 40 * D, lastLogin: now - 3 * D, flame: { h: H([3]) } }],
    ['matin', { createdAt: now - 40 * D, lastLogin: now - 8 * D }], ['matin', { createdAt: now - 90 * D, lastLogin: now - 35 * D, flame: { h: {}, best: 12 } }], ['matin', { plan: { plan: 'premium', until: now + 2 * D }, flame: { h: H([0]) } }]
  ];
  var n = 0; cas.forEach(function (c, i) { var u = Object.assign({ uid: 'apercu' + i, email: CONTACT, name: 'Saad', mail: {} }, c[1]); var m = decide(u, { hist: [] }, { now: now, slot: c[0], site: SITE, unsub: function () { return unsubUrl_({ uid: 'apercu' }); } }); if (m && sendHtml_(u, m, true)) n++; });
  Logger.log('Aperçus envoyés à ' + CONTACT + ' : ' + n + ' e-mails (un par situation).');
}

/* ------------------------- Firestore (REST) ------------------------- */
function H_() { return { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Goog-User-Project': PROJECT }; }
function fsBase_() { return 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents'; }
function val_(f) { if (!f) return null; if ('stringValue' in f) return f.stringValue; if ('integerValue' in f) return +f.integerValue; if ('doubleValue' in f) return +f.doubleValue; if ('booleanValue' in f) return f.booleanValue;
  if ('timestampValue' in f) return Date.parse(f.timestampValue); if (f.mapValue) { var o = {}; var fs = f.mapValue.fields || {}; for (var k in fs) o[k] = val_(fs[k]); return o; } if (f.arrayValue) return (f.arrayValue.values || []).map(val_); return null; }
function enc_(v) { if (typeof v === 'boolean') return { booleanValue: v }; if (typeof v === 'number') return Math.floor(v) === v ? { integerValue: String(v) } : { doubleValue: v }; return { stringValue: String(v) }; }
function users_() {
  var out = [], page = '', mask = ['email', 'name', 'lastLogin', 'updatedAt', 'createdAt', 'mail', 'plan', 'brioSync.brio_prenom', 'brioSync.brio_streak_v1', 'flame'].map(function (m) { return 'mask.fieldPaths=' + encodeURIComponent(m); }).join('&');
  for (var i = 0; i < 40; i++) {
    var r = UrlFetchApp.fetch(fsBase_() + '/users?pageSize=300&' + mask + (page ? '&pageToken=' + encodeURIComponent(page) : ''), { headers: H_(), muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error('Lecture Firestore impossible (' + r.getResponseCode() + ') : ajoute ' + CONTACT + ' au projet Firebase (GUIDE partie 12). ' + r.getContentText().slice(0, 200));
    var j = JSON.parse(r.getContentText());
    (j.documents || []).forEach(function (d) { var f = d.fields || {}, o = {}; for (var k in f) o[k] = val_(f[k]); o.uid = d.name.split('/').pop(); o.mail = o.mail || {};
      var sync = o.brioSync || {}, pr = ''; try { pr = JSON.parse(sync.brio_prenom || '""'); if (pr && typeof pr === 'object') pr = pr.v || pr.name || ''; } catch (e) {}
      o.prenom = String(pr || o.name || '').trim().split(/\s+/)[0] || ''; if (!o.name && o.prenom) o.name = o.prenom; try { var st = JSON.parse(sync.brio_streak_v1 || '{}'); o.streak = st.best || st.cur || st.n || 0; if (!o.flame && (st.hist || st.dh)) { var hh = st.hist || {}; o.flame = { n: st.n || 0, last: st.last || '', best: st.best || 0, fz: st.freezes || 0, h: hh, f: st.frozen || [] }; } } catch (e) { o.streak = 0; }
      if (o.flame && o.flame.h) { var h2 = {}; for (var dk in o.flame.h) h2[dk] = +o.flame.h[dk] || 0; o.flame.h = h2; }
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

/* e-mail personnalisé (mise en page complète fournie par decide) */
function sendHtml_(u, m, test) {
  try {
    MailApp.sendEmail({ to: u.email, subject: (test ? '[Aperçu ' + m.kind + '] ' : '') + m.subject, htmlBody: m.html, body: m.text, name: 'Brio', replyTo: CONTACT });
    return true;
  } catch (e) { Logger.log('Échec ' + u.email + ' : ' + e); return false; }
}
