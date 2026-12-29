/* =========================================================================
   BRIO RENDER — moteur de rendu des réponses (v249)
   parse(markdown) → blocks[] = { id, type, version: 1, data, raw, open }      (analyse, sans DOM)
   renderBlock(block) → élément DOM construit avec createElement / textContent (aucun innerHTML venant du modèle)
   render(markdown) → fragment complet · stream(container) → { update(texte), finish(texte) } : seuls les blocs
   nouveaux ou modifiés sont reconstruits ; le bloc en cours reste lisible jusqu'à sa fermeture.
   Types : heading, para, list, quote, table, code, math, hr, visual (figure Brio Visual, ```brio-visual {…}```).
   Liens autorisés : https://… (nouvel onglet, rel=noopener) et pages internes du site. Tout le reste est du texte.
   Les anciennes conversations (Markdown) passent par le même chemin : aucun format nouveau n'est imposé.
========================================================================= */
(function (root) {
  'use strict';
  var V = 1, INTERNAL = /^(?:(?:index|revision|qcm|examens|flashcards|progres|outils|stats|echecs|code|classe)\.html(?:#[\w\-=&%.]+)?|#brio-[\w-]+)$/;   /* v254 : liens profonds avec paramètres (#lz-…&sec=…, #s=…&l=…) et actions Brio (#brio-continuer) */
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  /* ---------- analyse par blocs (ligne à ligne, tolérante aux fragments) ---------- */
  var RE = { fence: /^\s{0,3}(```+|~~~+)\s*([\w+#.-]*)\s*(.*)$/, head: /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/, hr: /^\s{0,3}([-*_])(\s*\1){2,}\s*$/, quote: /^\s{0,3}>\s?(.*)$/,
    li: /^(\s*)([-*+•]|\d{1,3}[.)])\s+(.*)$/, row: /^\s*\|?.*\|.*$/, sep: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/, mathOpen: /^\s*\$\$/, blank: /^\s*$/ };
  function cells(l) { l = l.trim().replace(/^\|/, '').replace(/\|\s*$/, ''); var out = [], cur = '', inM = false; for (var i = 0; i < l.length; i++) { var c = l[i]; if (c === '$') inM = !inM; if (c === '\\' && l[i + 1] === '|') { cur += '|'; i++; continue; } if (c === '|' && !inM) { out.push(cur.trim()); cur = ''; } else cur += c; } out.push(cur.trim()); return out; }
  /* v251 : formules collées (« $a$$b$ », « $$x$$ » au milieu d'une phrase) → séparées ; « $$ » n'ouvre un bloc qu'en début de ligne. Hors blocs de code. */
  function sepMath(L) { var inCode = false; return L.map(function (l) { if (/^\s*```/.test(l)) { inCode = !inCode; return l; } if (inCode || /^\s*\$\$/.test(l) || l.indexOf('$$') < 0) return l; return l.replace(/\$\$([^$\n]+?)\$\$/g, '$$$1$$').replace(/\$\$/g, '$ $'); }); }
  function parse(md) { var L = sepMath(String(md == null ? '' : md).replace(/\r/g, '').split('\n')), B = [], i = 0;
    function push(type, data, raw, open) { B.push({ id: 'b' + B.length + '-' + hash(type + raw), type: type, version: V, data: data, raw: raw, open: !!open }); }
    while (i < L.length) { var l = L[i], m;
      if (RE.blank.test(l)) { i++; continue; }
      if ((m = l.match(RE.fence))) { var mark = m[1], lang = (m[2] || '').toLowerCase(), body = [], j = i + 1, closed = false; for (; j < L.length; j++) { if (new RegExp('^\\s{0,3}' + mark[0] + '{' + mark.length + ',}\\s*$').test(L[j])) { closed = true; break; } body.push(L[j]); }
        var raw = L.slice(i, closed ? j + 1 : j).join('\n'), code = body.join('\n');
        if (lang === 'brio-visual' || lang === 'visual' || lang === 'brio-figure') push('visual', { json: code }, raw, !closed); else push('code', { lang: lang, code: code }, raw, !closed);
        i = closed ? j + 1 : j; continue; }
      if (RE.mathOpen.test(l)) { var one = l.trim().match(/^\$\$([\s\S]+?)\$\$\s*$/); if (one) { push('math', { tex: one[1].trim() }, l, false); i++; continue; }
        var mb = [l.replace(/^\s*\$\$/, '')], k = i + 1, mc = false, cut = false; for (; k < L.length; k++) { if (/\$\$\s*$/.test(L[k])) { mb.push(L[k].replace(/\$\$\s*$/, '')); mc = true; break; } if (RE.blank.test(L[k]) || RE.head.test(L[k]) || RE.fence.test(L[k])) { cut = true; break; } mb.push(L[k]); }   /* v254 : une formule non fermée s'arrête à la ligne vide / au titre suivant (elle n'absorbe plus la suite) */
        if (cut) { push('math', { tex: mb.join('\n').trim() }, L.slice(i, k).join('\n'), false); i = k; continue; }
        push('math', { tex: mb.join('\n').trim() }, L.slice(i, mc ? k + 1 : k).join('\n'), !mc); i = mc ? k + 1 : k; continue; }
      if ((m = l.match(RE.head))) { push('heading', { level: m[1].length, text: m[2] }, l, false); i++; continue; }
      if (RE.hr.test(l) && !RE.li.test(l)) { push('hr', {}, l, false); i++; continue; }
      if (RE.row.test(l) && i + 1 < L.length && RE.sep.test(L[i + 1]) && l.indexOf('|') >= 0) { var head = cells(l), al = cells(L[i + 1]).map(function (c) { return /^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : /^:-+/.test(c) ? 'left' : ''; }), rows = [], r = i + 2;
        while (r < L.length && RE.row.test(L[r]) && L[r].indexOf('|') >= 0 && !RE.blank.test(L[r])) { rows.push(cells(L[r])); r++; }
        push('table', { head: head, align: al, rows: rows }, L.slice(i, r).join('\n'), r >= L.length); i = r; continue; }
      if (RE.quote.test(l)) { var q = [], s = i; while (i < L.length && RE.quote.test(L[i])) { q.push(L[i].match(RE.quote)[1]); i++; } push('quote', { blocks: parse(q.join('\n')) }, L.slice(s, i).join('\n'), i >= L.length); continue; }
      if (RE.li.test(l)) { var items = [], st = i, base = l.match(RE.li)[1].length, ord = /\d/.test(l.match(RE.li)[2]);
        while (i < L.length) { var lm = L[i].match(RE.li); if (lm && lm[1].length <= base + 1 && /\d/.test(lm[2]) !== ord) break; if (lm && lm[1].length <= base + 1) { items.push({ text: lm[3], start: /^\d/.test(lm[2]) ? +lm[2].replace(/\D/g, '') : null, sub: [] }); i++; continue; }
          if (lm && lm[1].length > base + 1 && items.length) { items[items.length - 1].sub.push(L[i].slice(base + 2)); i++; continue; }
          if (!RE.blank.test(L[i]) && /^\s{2,}\S/.test(L[i]) && items.length) { items[items.length - 1].sub.push(L[i].replace(/^\s+/, '')); i++; continue; }
          if (RE.blank.test(L[i]) && i + 1 < L.length && L[i + 1].match(RE.li) && L[i + 1].match(RE.li)[1].length <= base + 1 && /\d/.test(L[i + 1].match(RE.li)[2]) === ord) { i++; continue; }
          break; }
        items.forEach(function (it) { it.children = it.sub.length ? parse(it.sub.join('\n')) : []; delete it.sub; });
        push('list', { ordered: ord, start: ord && items[0] ? items[0].start : null, items: items }, L.slice(st, i).join('\n'), i >= L.length); continue; }
      var p = [], ps = i; while (i < L.length && !RE.blank.test(L[i]) && !RE.fence.test(L[i]) && !RE.head.test(L[i]) && !RE.quote.test(L[i]) && !RE.li.test(L[i]) && !RE.mathOpen.test(L[i]) && !(RE.row.test(L[i]) && i + 1 < L.length && RE.sep.test(L[i + 1]))) { p.push(L[i]); i++; }
      if (!p.length) { p.push(L[i]); i++; } push('para', { text: p.join('\n') }, L.slice(ps, i).join('\n'), i >= L.length); }
    return B; }
  /* ---------- en ligne : gras, italique, code, maths (laissées à KaTeX), liens sûrs, vecteurs ---------- */
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function safeUrl(u) { u = String(u || '').trim(); if (/^https?:\/\/[^\s<>"']+$/i.test(u)) return { href: u, ext: true }; if (INTERNAL.test(u)) return { href: u, ext: false }; return null; }
  function textNode(parent, s) { /* vecteur : lettre(s) + U+20D7 → span.vec */ var re = /([A-Za-zÀ-ÿΑ-Ωα-ω0-9]{1,6}(?:['’′])?)\u20d7/g, last = 0, m;
    while ((m = re.exec(s))) { if (m.index > last) parent.appendChild(document.createTextNode(s.slice(last, m.index))); parent.appendChild(el('span', 'vec', m[1])); last = m.index + m[0].length; }
    if (last < s.length) parent.appendChild(document.createTextNode(s.slice(last))); }
  function inline(s, parent, depth) { depth = depth || 0; var i = 0, buf = '';
    function flush() { if (buf) { textNode(parent, buf); buf = ''; } }
    while (i < s.length) { var c = s[i], rest = s.slice(i), m;
      if (c === '\\' && /[\\`*_[\]$|#]/.test(s[i + 1] || '') && s[i + 1] !== '$') { buf += s[i + 1]; i += 2; continue; }
      if (c === '`' && (m = rest.match(/^(`+)([\s\S]*?[^`])\1(?!`)/))) { flush(); parent.appendChild(el('code', null, m[2].replace(/^ | $/g, ''))); i += m[0].length; continue; }
      if (c === '$' && (m = rest.match(/^\$\$([\s\S]+?)\$\$/) || rest.match(/^\$(?!\s)([^$\n]*?[^\s$])\$(?!\d)/))) { flush(); var sp = el('span', 'br-math', m[0]); parent.appendChild(sp); i += m[0].length; continue; }   /* texte « $…$ » : KaTeX le remplace (renderMath) */
      if (depth < 4 && c === '~' && (m = rest.match(/^~~(?!\s)([\s\S]*?\S)~~/))) { flush(); var dl = el('del', 'br-del'); inline(m[1], dl, depth + 1); parent.appendChild(dl); i += m[0].length; continue; }   /* v254 : ~~barré~~ (affirmation corrigée par Brio) */
      if (depth < 4 && (m = rest.match(/^\*\*(?!\s)([\s\S]*?\S)\*\*/) || rest.match(/^__(?!\s)([\s\S]*?\S)__(?![A-Za-z0-9])/))) { flush(); var b = el('strong'); inline(m[1], b, depth + 1); parent.appendChild(b); i += m[0].length; continue; }
      if (depth < 4 && (m = rest.match(/^\*(?![\s*])([^*\n]*?[^\s*])\*(?!\*)/) || (/[^A-Za-z0-9À-ÿ]/.test(s[i - 1] || ' ') && rest.match(/^_(?![\s_])([^_\n]*?[^\s_])_(?![A-Za-z0-9À-ÿ])/)))) { flush(); var it = el('em'); inline(m[1], it, depth + 1); parent.appendChild(it); i += m[0].length; continue; }
      if (c === '[' && (m = rest.match(/^\[([^\]\n]{1,200})\]\(([^)\s]{1,500})\)/))) { var u = safeUrl(m[2]); flush(); if (u) { var a = el('a', 'cb-a'); a.href = u.href; if (u.ext) { a.target = '_blank'; a.rel = 'noopener noreferrer'; } inline(m[1], a, depth + 1); parent.appendChild(a); } else inline(m[1], parent, depth + 1); i += m[0].length; continue; }
      if ((c === 'h') && (m = rest.match(/^https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/)) && /(^|[\s(])$/.test(s.slice(Math.max(0, i - 1), i) || ' ')) { flush(); var a2 = el('a', 'cb-a', m[0]); a2.href = m[0]; a2.target = '_blank'; a2.rel = 'noopener noreferrer'; parent.appendChild(a2); i += m[0].length; continue; }
      if (c === '\n') { flush(); parent.appendChild(document.createElement('br')); i++; continue; }
      buf += c; i++; }
    flush(); return parent; }
  /* ---------- rendu d'un bloc ---------- */
  var HOOKS = { code: null, visual: null, math: null };
  function renderBlock(b) { var e;
    switch (b.type) {
      case 'heading': var lv = Math.min(4, Math.max(2, b.data.level + 1)); e = el('h' + lv, 'br-h cb-h br-h' + b.data.level); inline(b.data.text, e); break;
      case 'para': e = el('p', 'br-p'); inline(b.data.text, e); break;
      case 'hr': e = el('hr', 'br-hr'); break;
      case 'quote': e = el('blockquote', 'cb-q br-q'); b.data.blocks.forEach(function (x) { e.appendChild(renderBlock(x)); }); break;
      case 'list': e = el(b.data.ordered ? 'ol' : 'ul', b.data.ordered ? 'cb-ol br-ol' : 'cb-ul br-ul'); if (b.data.ordered && b.data.start > 1) e.setAttribute('start', String(b.data.start));
        b.data.items.forEach(function (it) { var li = el('li'); inline(it.text, li); (it.children || []).forEach(function (x) { li.appendChild(renderBlock(x)); }); e.appendChild(li); }); break;
      case 'table': e = el('div', 'cb-tablewrap br-tw'); e.setAttribute('role', 'region'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', 'Tableau'); var t = el('table', 'cb-table'), th = el('thead'), tr = el('tr');
        b.data.head.forEach(function (c, k) { var x = el('th'); x.setAttribute('scope', 'col'); if (b.data.align[k]) x.style.textAlign = b.data.align[k]; inline(c, x); tr.appendChild(x); }); th.appendChild(tr); t.appendChild(th); var tb = el('tbody');
        b.data.rows.forEach(function (r) { var rr = el('tr'); b.data.head.forEach(function (_, k) { var x = el('td'); if (b.data.align[k]) x.style.textAlign = b.data.align[k]; inline(r[k] == null ? '' : r[k], x); rr.appendChild(x); }); tb.appendChild(rr); }); t.appendChild(tb); e.appendChild(t); break;
      case 'math': e = el('div', 'br-mathblock'); e.textContent = '$$' + b.data.tex + '$$'; if (b.open) e.classList.add('br-open'); break;
      case 'code': if (HOOKS.code && !b.open) { e = HOOKS.code(b.data); if (e) break; } e = el('div', 'cb-block br-code' + (b.open ? ' br-open' : '')); var bar = el('div', 'cb-tb'); bar.appendChild(el('span', 'cb-lang', b.data.lang || 'code')); e.appendChild(bar); var pre = el('pre', 'cb-pre'); pre.appendChild(el('code', null, b.data.code)); e.appendChild(pre); break;
      case 'visual': e = el('figure', 'br-visual'); if (b.open) { e.appendChild(el('figcaption', 'br-wait', 'Préparation de la figure…')); break; } if (HOOKS.visual) { try { HOOKS.visual(b.data.json, e); } catch (x) { e.appendChild(el('figcaption', 'br-wait', 'Figure indisponible.')); } } else e.appendChild(el('figcaption', 'br-wait', 'Figure indisponible.')); break;
      default: e = el('p', 'br-p', b.raw); }
    if (/^(para|heading|list|quote)$/.test(b.type)) { e.setAttribute('dir', 'auto'); if (b.type === 'list') [].forEach.call(e.children, function (li) { li.setAttribute('dir', 'auto'); }); } if (b.type === 'table') [].forEach.call(e.querySelectorAll('th,td'), function (x) { x.setAttribute('dir', 'auto'); });   /* arabe / français mélangés : sens du texte déterminé par son contenu */
    e.setAttribute('data-bid', b.id); return e; }
  function render(md) { var f = document.createDocumentFragment(); parse(md).forEach(function (b) { f.appendChild(renderBlock(b)); }); return f; }
  /* ---------- diffusion : blocs terminés conservés, seul le bloc en cours est reconstruit ---------- */
  function stream(container, opt) { opt = opt || {}; var keep = [], n = 0;
    function update(md, final) { var B = parse(md); if (final) B.forEach(function (b) { b.open = false; }); var k = 0;
      while (k < keep.length && k < B.length - (final ? 0 : 1) && keep[k].id === B[k].id && !keep[k].open) k++;   /* préfixe stable : ne touche à rien */
      for (var r = keep.length - 1; r >= k; r--) { if (keep[r].node.parentNode) keep[r].node.parentNode.removeChild(keep[r].node); } keep = keep.slice(0, k);
      var anchor = opt.before && opt.before.parentNode === container ? opt.before : null;
      for (var j = k; j < B.length; j++) { var node = renderBlock(B[j]); container.insertBefore(node, anchor); keep.push({ id: B[j].id, open: B[j].open && !final, node: node }); if (!B[j].open || final) { n++; if (opt.onBlock) try { opt.onBlock(node, B[j]); } catch (x) {} } }
      return B; }
    return { update: function (md) { return update(md, false); }, finish: function (md) { return update(md, true); }, blocks: function () { return keep.map(function (x) { return x.id; }); } }; }
  var api = { version: V, parse: parse, render: render, renderBlock: renderBlock, stream: stream, inline: function (s) { return inline(s, document.createDocumentFragment()); }, hooks: HOOKS, safeUrl: safeUrl };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.BrioRender = api;
})(typeof window !== 'undefined' ? window : null);
