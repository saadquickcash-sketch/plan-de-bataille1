/* Brio — balises SEO / partage + changement de domaine, en UNE commande.
 *
 *   node scripts/domaine.mjs                       → (re)génère les balises avec l'adresse actuelle
 *   node scripts/domaine.mjs https://brio.ma       → passe TOUT le site sur la nouvelle adresse
 *
 * Ce que fait le script :
 *  1. lit l'adresse actuelle dans site-config.js ;
 *  2. remplace l'ancienne adresse par la nouvelle dans les fichiers du site et de l'appli Android ;
 *  3. réécrit dans chaque page publique : canonical, Open Graph (og:*) et Twitter, à partir de son <title>
 *     et de sa meta description (idempotent : relancer ne crée pas de doublon) ;
 *  4. régénère sitemap.xml et robots.txt.
 * Lancé par l'action GitHub « Changer le domaine de Brio » (.github/workflows/domaine.yml). */
import fs from 'fs';
import path from 'path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const wr = (f, s) => fs.writeFileSync(path.join(ROOT, f), s);
const cfg = rd('site-config.js');
const OLD = (cfg.match(/url:\s*'([^']+)'/) || [])[1];
if (!OLD) { console.error('Adresse introuvable dans site-config.js'); process.exit(1); }
let NEW = (process.argv[2] || OLD).trim().replace(/\/+$/, '');
if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(NEW)) { console.error('Adresse invalide : ' + NEW + ' (attendu : https://exemple.ma)'); process.exit(1); }
const oldHost = new URL(OLD).host, newHost = new URL(NEW).host;

/* 1-2. remplacement de l'adresse partout où elle est écrite en dur */
const FILES = ['site-config.js', 'auth.js', 'app.js', 'brio-video.js', 'appli.html', 'README.txt',
  'android/app/src/main/res/values/strings.xml', 'android/app/src/main/java/com/brio/bac/BrioFcmService.java'];
let changed = [];
if (NEW !== OLD) {
  for (const f of FILES) {
    if (!fs.existsSync(path.join(ROOT, f))) continue;
    const s = rd(f), t = s.split(oldHost).join(newHost);
    if (t !== s) { wr(f, t); changed.push(f); }
  }
}

/* 3. balises de chaque page publique */
const NOINDEX = ['admin.html', 'stats.html', 'cles-notifications.html', 'checkout.html'];
const PRIO = { 'index.html': '1.0', 'revision.html': '0.9', 'qcm.html': '0.8', 'examens.html': '0.8', 'classe.html': '0.8', 'flashcards.html': '0.7', 'premium.html': '0.7' };
const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !NOINDEX.includes(f)).sort();
const esc = (s) => String(s).replace(/&(?!(#\d+|#x[0-9a-f]+|[a-z]+);)/gi, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const unent = (s) => String(s).replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
for (const f of pages) {
  let s = rd(f);
  if (/name="robots" content="noindex/.test(s)) continue;
  const title = unent((s.match(/<title>([^<]*)<\/title>/) || [])[1] || 'Brio');
  const desc = unent((s.match(/<meta name="description" content="([^"]*)"/) || [])[1] || 'Brio : cours, tuteur IA, QCM et classe en direct pour la 1ʳᵉ année du Bac Sciences Maths (Maroc).');
  const url = NEW + '/' + (f === 'index.html' ? '' : f);
  const ar = /lang="ar"/.test(s);
  const block = '<!--seo--><link rel="canonical" href="' + url + '">'
    + '<meta property="og:type" content="website"><meta property="og:site_name" content="Brio"><meta property="og:locale" content="' + (ar ? 'ar_MA' : 'fr_FR') + '">'
    + '<meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '">'
    + '<meta property="og:url" content="' + url + '"><meta property="og:image" content="' + NEW + '/og-image.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Brio — Réussis ton Bac Sciences Maths">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(desc) + '"><meta name="twitter:image" content="' + NEW + '/og-image.jpg"><!--/seo-->';
  /* retire les anciennes balises (bloc précédent ou balises isolées) puis insère le bloc à jour */
  s = s.replace(/<!--seo-->[\s\S]*?<!--\/seo-->\n?/g, '')
       .replace(/<link rel="canonical"[^>]*>\n?/g, '')
       .replace(/<meta (property="og:[^"]+"|name="twitter:[^"]+")[^>]*>\n?/g, '');
  s = s.replace(/<\/head>/i, block + '</head>');
  wr(f, s);
}

/* 4. sitemap + robots */
const today = new Date().toISOString().slice(0, 10);
const sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + pages.filter((f) => !/name="robots" content="noindex/.test(rd(f))).map((f) => '  <url><loc>' + NEW + '/' + (f === 'index.html' ? '' : f) + '</loc><lastmod>' + today + '</lastmod><priority>' + (PRIO[f] || '0.5') + '</priority></url>').join('\n')
  + '\n</urlset>\n';
wr('sitemap.xml', sm);
wr('robots.txt', 'User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /stats.html\nDisallow: /cles-notifications.html\nDisallow: /checkout.html\nDisallow: /api/\nDisallow: /android/\nDisallow: /scripts/\n\nSitemap: ' + NEW + '/sitemap.xml\n');

console.log('Adresse : ' + NEW + (NEW !== OLD ? '  (avant : ' + OLD + ')' : ''));
console.log('Pages avec balises SEO : ' + pages.length);
if (changed.length) console.log('Fichiers mis à jour : ' + changed.join(', '));
if (NEW !== OLD) console.log('\nÀ FAIRE après un changement de domaine :\n - Cloudflare : ajouter le domaine personnalisé au projet Pages ;\n - Firebase : Authentication → Paramètres → Domaines autorisés → ajouter ' + newHost + ' ;\n - Appli Android : l\'action « Appli Android Brio » se relance seule ; mettre aussi .well-known/assetlinks.json sur le nouveau domaine (déjà inclus dans le site).');
