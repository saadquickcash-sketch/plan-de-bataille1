/* Brio — fabrique UNE SEULE FOIS l'audio « voix Premium » (ElevenLabs) de chaque partie des œuvres.
   Lancé par GitHub Actions (.github/workflows/voix-oeuvres.yml). Les MP3 sont enregistrés dans
   audio/oeuvres/ et servis par le site : écouter ne consomme ensuite plus aucun crédit.
   Seules les parties nouvelles ou modifiées sont (re)fabriquées. */
import fs from 'fs'; import vm from 'vm'; import crypto from 'crypto';

const KEY = process.env.ELEVENLABS_API_KEY || '';
const MODEL = process.env.MODEL || 'eleven_multilingual_v2';
const VOICE = process.env.VOICE || '2Kq7CyAYFCD4htNaglDX';
const DRY = process.env.DRY === '1';
const OUT = 'audio/oeuvres', MAN = OUT + '/index.json';
const SUM = process.env.GITHUB_STEP_SUMMARY;
const log = (s) => { console.log(s); if (SUM) fs.appendFileSync(SUM, s + '\n'); };

function plain(h) { return String(h || '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); }
function slug(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }
const pad = (i) => (i < 10 ? '0' : '') + i;

/* même découpage que brio-oeuvres.js (fonction tracks) — texte un peu plus « oral » pour la voix */
function items() {
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync('oeuvres.js', 'utf8'), ctx);
  const O = ctx.window.PB_OEUVRES || {}, list = [];
  for (const k of Object.keys(O)) {
    const D = O[k], s = slug(D.titre || k), theatre = /th[ée][âa]tre|trag[ée]die|com[ée]die|pi[èe]ce/i.test(plain(D.genre));
    list.push({ key: s + '/00', slug: s, i: 0, text: `${D.titre}, de ${D.auteur}. ${plain(D.genre)}, publié en ${D.publication}. Cadre : ${plain(D.cadre)} ${plain(D.narration)}` });
    (D.resume || []).forEach((r, i) => list.push({ key: s + '/' + pad(i + 1), slug: s, i: i + 1,
      text: `${theatre ? 'Partie' : 'Chapitre'} ${r.ch || i + 1}. ${plain(r.titre)}. ${plain(r.texte)}` }));
  }
  return list;
}
const hash = (t) => crypto.createHash('sha256').update(VOICE + '|' + t).digest('hex').slice(0, 10);

async function credits() {
  try { const r = await fetch('https://api.elevenlabs.io/v1/user/subscription', { headers: { 'xi-api-key': KEY } });
    if (!r.ok) return null; const j = await r.json(); return { left: (j.character_limit || 0) - (j.character_count || 0), limit: j.character_limit, reset: j.next_character_count_reset_unix }; }
  catch (e) { return null; }
}
async function tts(text) {
  const body = { text, model_id: MODEL, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true } };
  if (/v2_5|v3/.test(MODEL)) body.language_code = 'fr';
  for (let a = 0; a < 5; a++) {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE}?output_format=mp3_44100_64`, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' }, body: JSON.stringify(body) });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const t = await r.text().catch(() => '');
    if (r.status === 429 || r.status >= 500) { await new Promise((z) => setTimeout(z, 4000 * (a + 1))); continue; }
    const e = new Error(`ElevenLabs ${r.status} : ${t.slice(0, 300)}`); e.status = r.status; e.body = t; throw e;
  }
  throw new Error('ElevenLabs indisponible (trop de tentatives)');
}

const all = items();
const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : { v: 1, items: {} };
man.items = man.items || {};
const todo = all.filter((it) => { const m = man.items[it.key]; return !m || m.h !== hash(it.text) || !fs.existsSync(OUT + '/' + m.f); });
const need = todo.reduce((s, it) => s + it.text.length, 0), factor = /flash|turbo/.test(MODEL) ? 0.5 : 1;
log(`## 🎧 Voix Premium des œuvres`);
log(`- Parties au total : **${all.length}** · déjà prêtes : **${all.length - todo.length}** · à fabriquer : **${todo.length}**`);
log(`- Caractères à lire : **${need.toLocaleString('fr-FR')}** (≈ ${Math.round(need * factor).toLocaleString('fr-FR')} crédits avec ${MODEL})`);
if (!todo.length) { log('✅ Tout est déjà prêt : rien à dépenser.'); }
else if (!KEY) { log('❌ Secret **ELEVENLABS_API_KEY** absent : ajoute-le dans Settings → Secrets and variables → Actions.'); process.exitCode = 1; }
else {
  const c = await credits();
  if (c) log(`- Crédits ElevenLabs restants : **${c.left.toLocaleString('fr-FR')}** / ${Number(c.limit).toLocaleString('fr-FR')}`);
  if (DRY) log('ℹ️ Mode essai : rien n\'a été fabriqué.');
  else {
    let budget = c ? Math.floor(c.left / factor) - 200 : Infinity, done = 0, used = 0;
    fs.mkdirSync(OUT, { recursive: true });
    for (const it of todo) {
      if (it.text.length > budget) { log(`⏸️ Crédits insuffisants pour continuer : relance quand tes crédits seront renouvelés (les parties déjà faites sont gardées).`); break; }
      let mp3; try { mp3 = await tts(it.text); }
      catch (e) { log(`❌ ${it.key} : ${e.message}`); if (e.status === 401 || /quota|credit/i.test(e.body || '')) break; continue; }
      const h = hash(it.text), f = `${it.slug}/${pad(it.i)}-${h}.mp3`, old = man.items[it.key];
      fs.mkdirSync(`${OUT}/${it.slug}`, { recursive: true }); fs.writeFileSync(`${OUT}/${f}`, mp3);
      if (old && old.f !== f && fs.existsSync(`${OUT}/${old.f}`)) fs.unlinkSync(`${OUT}/${old.f}`);
      man.items[it.key] = { f, h, n: it.text.length, m: MODEL, kb: Math.round(mp3.length / 1024) };
      fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
      budget -= it.text.length; used += it.text.length; done++;
      console.log(`✓ ${it.key} (${it.text.length} car., ${Math.round(mp3.length / 1024)} Ko)`);
    }
    log(`- Fabriquées maintenant : **${done}** parties (${used.toLocaleString('fr-FR')} caractères).`);
  }
}
/* nettoyage : parties supprimées de oeuvres.js */
const keys = new Set(all.map((it) => it.key));
for (const k of Object.keys(man.items)) if (!keys.has(k)) { const f = `${OUT}/${man.items[k].f}`; if (fs.existsSync(f)) fs.unlinkSync(f); delete man.items[k]; }
man.voice = VOICE; man.t = new Date().toISOString();
fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(MAN, JSON.stringify(man, null, 1));
