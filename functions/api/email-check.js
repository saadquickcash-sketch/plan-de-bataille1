/**
 * Brio — CONTRÔLE D'UNE ADRESSE E-MAIL AVANT L'INSCRIPTION
 * -----------------------------------------------------------------------
 *   POST /api/email-check  { email }
 *   → { ok:true, email }                           adresse plausible (le lien de confirmation fera la preuve finale)
 *   → { ok:false, reason, error, suggestion? }     adresse refusée (+ correction proposée si faute de frappe)
 *
 * Vérifications (aucun e-mail n'est envoyé ici, rien n'est enregistré) :
 *   1. format (RFC simplifié) ;
 *   2. fautes de frappe sur les grands fournisseurs (gmial.com → gmail.com, hotmial.fr → hotmail.fr…) ;
 *   3. adresses jetables / temporaires (yopmail, mailinator, 10minutemail…) ;
 *   4. règles de Gmail (6 à 30 caractères, lettres/chiffres/points) ;
 *   5. le domaine existe ET accepte des e-mails (enregistrement MX via DNS sécurisé de Cloudflare).
 * La preuve définitive que la boîte existe et appartient à l'élève = le lien de confirmation envoyé
 * par Firebase juste après (le compte reste inactif tant que le lien n'est pas ouvert).
 */
const JSON_H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
const out = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: JSON_H });

export const POPULAIRES = ['gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.fr', 'outlook.com', 'outlook.fr', 'live.com', 'live.fr', 'msn.com',
  'yahoo.com', 'yahoo.fr', 'ymail.com', 'icloud.com', 'me.com', 'aol.com', 'gmx.fr', 'gmx.com', 'proton.me', 'protonmail.com', 'orange.fr',
  'free.fr', 'laposte.net', 'sfr.fr', 'wanadoo.fr', 'menara.ma', 'taalim.ma', 'iam.ma'];
export const JETABLES = new Set(['yopmail.com', 'yopmail.fr', 'yopmail.net', 'mailinator.com', 'mailinator.net', '10minutemail.com', '10minutemail.net',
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
export function dist(a, b) {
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
export function suggestion(domain) {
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
export function analyse(raw) {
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

/* le domaine accepte-t-il des e-mails ? (DNS sur HTTPS) → true / false / null (inconnu) */
export async function domaineRecoit(domain) {
  const q = async (type) => {
    const r = await fetch('https://cloudflare-dns.com/dns-query?name=' + encodeURIComponent(domain) + '&type=' + type, { headers: { accept: 'application/dns-json' } });
    if (!r.ok) throw new Error('dns ' + r.status); return r.json();
  };
  try {
    const mx = await q('MX');
    if (mx.Status === 3) return false;                                   // NXDOMAIN : le domaine n'existe pas
    const ans = (mx.Answer || []).filter(a => a.type === 15);
    if (ans.length) return !ans.every(a => /^0\s+\.?$/.test(String(a.data).trim()));   // « MX 0 . » = n'accepte aucun e-mail
    const a = await q('A');                                               // pas de MX : un serveur A peut recevoir (rare)
    if (a.Status === 3) return false;
    return (a.Answer || []).some(x => x.type === 1);
  } catch (e) { return null; }
}

export async function onRequestPost(context) {
  const { request } = context;
  const self = new URL(request.url).host, src = request.headers.get('Origin') || request.headers.get('Referer') || '';
  let srcHost = ''; try { srcHost = new URL(src).host; } catch (e) {}
  const extra = String((context.env || {}).ALLOWED_HOSTS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!srcHost || (srcHost !== self && extra.indexOf(srcHost) < 0)) return out({ ok: false, error: 'Requête refusée.' }, 403);
  let b = {}; try { b = await request.json(); } catch (e) {}
  const a = analyse(b.email);
  if (!a.ok) return out(a);
  if (POPULAIRES.indexOf(a.domain) >= 0) return out({ ok: true, email: a.email });   // grands fournisseurs : domaine connu
  const rc = await domaineRecoit(a.domain);
  if (rc === false) return out({ ok: false, reason: 'domaine', error: 'Le domaine « ' + a.domain + ' » n’existe pas ou ne reçoit pas d’e-mails. Vérifie l’adresse.' });
  return out({ ok: true, email: a.email, dns: rc === null ? 'inconnu' : 'ok' });
}
