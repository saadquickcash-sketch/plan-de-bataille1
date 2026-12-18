/* =========================================================================
   Brio — Correction annotée directement sur la photo de la copie
   L'IA renvoie des « marques » (zones de la photo en millièmes : y0–y1, x0–x1)
   avec un type (faux / juste / note) et un commentaire bref ; on les dessine
   par-dessus la photo comme un professeur au stylo : bande teintée, accolade
   dans la marge, pastille numérotée, et la liste des remarques en dessous.
========================================================================= */
(function () {
  'use strict';
  if (window.BrioAnnot) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var COL = { faux: '#d64545', juste: '#1e9e6a', note: '#e0a100' }, ICO = { faux: '✗', juste: '✓', note: '!' };

  function prompt(nImg) {
    return ' ANNOTATIONS SUR LA PHOTO : ajoute aussi au JSON un champ "marques" (3 à 6 éléments, pas plus) pour annoter la copie comme un professeur au stylo rouge : '
      + '[{"photo":1,"y0":120,"y1":180,"x0":0,"x1":1000,"type":"faux|juste|note","note":"remarque très brève (12 mots max)","pourquoi":"pour une erreur : POURQUOI c\'est faux, expliqué comme un professeur à son élève (1 à 2 phrases)","attendu":"ce qu\'il fallait écrire à cet endroit (court)"}]. '
      + '"photo" = numéro de la photo (1' + (nImg > 1 ? ' à ' + nImg : '') + ') ; y0/y1 = haut/bas de la ligne ou de la zone concernée, en MILLIÈMES de la hauteur de la photo (0 = tout en haut, 1000 = tout en bas) ; '
      + 'x0/x1 = gauche/droite en millièmes de la largeur (mets 0 et 1000 pour toute la ligne). Situe PRÉCISÉMENT les lignes que tu commentes : '
      + '"faux" pour une erreur (dis laquelle), "juste" pour une étape réussie, "note" pour un oubli, une imprécision ou une unité manquante. La note est rédigée dans la langue de la correction.';
  }
  function num(v, d) { v = parseFloat(v); return isFinite(v) ? v : d; }
  function norm(list, nImg) {
    if (!Array.isArray(list)) return [];
    return list.map(function (m) {
      if (!m) return null; var t = String(m.type || m.t || 'note').toLowerCase();
      t = /faux|err|incorrect|wrong/.test(t) ? 'faux' : /juste|bon|correct|ok/.test(t) ? 'juste' : 'note';
      var y0 = num(m.y0, NaN), y1 = num(m.y1, NaN); if (!isFinite(y0)) return null; if (!isFinite(y1)) y1 = y0 + 60;
      if (y0 <= 1 && y1 <= 1 && (y0 > 0 || y1 > 0)) { y0 *= 1000; y1 *= 1000; }   /* fractions 0–1 tolérées */
      if (y1 < y0) { var s = y0; y0 = y1; y1 = s; } y0 = Math.max(0, Math.min(990, y0)); y1 = Math.max(y0 + 22, Math.min(1000, y1));
      var x0 = num(m.x0, 0), x1 = num(m.x1, 1000); if (x0 <= 1 && x1 <= 1 && x1 > 0) { x0 *= 1000; x1 *= 1000; } if (x1 < x0) { var s2 = x0; x0 = x1; x1 = s2; }
      x0 = Math.max(0, Math.min(950, x0)); x1 = Math.max(x0 + 60, Math.min(1000, x1));
      var p = Math.round(num(m.photo || m.p, 1)); if (!(p >= 1 && p <= (nImg || 1))) p = 1;
      return { photo: p, y0: y0, y1: y1, x0: x0, x1: x1, type: t, note: String(m.note || m.commentaire || m.n || '').slice(0, 140), pourquoi: String(m.pourquoi || m.explication || '').slice(0, 300), attendu: String(m.attendu || m.correct || '').slice(0, 200) };
    }).filter(Boolean).sort(function (a, b) { return a.photo - b.photo || a.y0 - b.y0; }).slice(0, 8);
  }
  var CSS0 = '.ban-w{display:block;color:var(--muted);margin-top:2px}.ban-a{display:block;color:#1e9e6a;font-weight:700;margin-top:2px}';
  var CSS = '.ban{display:grid;gap:10px;margin-top:6px;width:100%;max-width:640px;flex:1 1 100%}.ban-ph{position:relative;border-radius:10px;overflow:hidden;border:1px solid var(--border);background:#fff;line-height:0}'
    + '.ban-ph img{width:100%;height:auto;display:block}'
    + '.ban-z{position:absolute;border-radius:6px;box-sizing:border-box;cursor:pointer;transition:box-shadow .2s}'
    + '.ban-z::before{content:"";position:absolute;left:-1px;top:-1px;bottom:-1px;width:5px;border-radius:4px 0 0 4px;background:var(--c)}'
    + '.ban-z.on{box-shadow:0 0 0 3px var(--c)}'
    + '.ban-b{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-width:24px;height:24px;border-radius:12px;padding:0 6px;display:grid;place-items:center;font:800 12px/1 system-ui,sans-serif;color:#fff;background:var(--c);box-shadow:0 2px 6px rgba(0,0,0,.3)}'
    + '.ban-l{list-style:none;margin:2px 0 0;padding:0;display:grid;gap:6px}.ban-l li{display:flex;gap:8px;align-items:flex-start;font-size:.86rem;line-height:1.4;padding:6px 8px;border-radius:9px;border:1px solid transparent;cursor:pointer}'
    + '.ban-l li.on{border-color:var(--c);background:color-mix(in srgb,var(--c) 9%,transparent)}.ban-l .k{flex:0 0 auto;min-width:22px;height:22px;border-radius:11px;display:grid;place-items:center;font:800 11px/1 system-ui;color:#fff;background:var(--c)}'
    + '.ban-h{font-size:.8rem;font-weight:800;color:var(--muted);display:flex;gap:10px;flex-wrap:wrap;align-items:center}.ban-h i{font-style:normal;display:inline-flex;align-items:center;gap:4px}.ban-h i b{width:10px;height:10px;border-radius:3px;background:var(--c);display:inline-block}';
  function css() { if (document.getElementById('banCss')) return; var s = document.createElement('style'); s.id = 'banCss'; s.textContent = CSS + CSS0; document.head.appendChild(s); }
  function hex2rgba(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  /* imgs : URL/dataURL des photos ; marks : liste brute renvoyée par l'IA */
  function render(host, imgs, marks, opts) {
    opts = opts || {}; imgs = imgs || []; var M = norm(marks, imgs.length); if (!host || !imgs.length || !M.length) return false; css();
    var rtl = !!opts.rtl, box = document.createElement('div'); box.className = 'ban';
    var used = {}; M.forEach(function (m) { used[m.type] = 1; });
    var lab = rtl ? { faux: 'خطأ', juste: 'صحيح', note: 'ملاحظة' } : { faux: 'erreur', juste: 'réussi', note: 'à préciser' };
    box.innerHTML = '<div class="ban-h">' + (rtl ? '🖍️ تصحيح على ورقتك' : '🖍️ Correction annotée sur ta copie') + ['faux', 'juste', 'note'].filter(function (t) { return used[t]; }).map(function (t) { return '<i style="--c:' + COL[t] + '"><b></b>' + lab[t] + '</i>'; }).join('') + '</div>';
    imgs.forEach(function (src, i) {
      var mine = M.filter(function (m) { return m.photo === i + 1; }); if (!mine.length && imgs.length > 1 && opts.onlyMarked) return;
      var ph = document.createElement('div'); ph.className = 'ban-ph'; ph.innerHTML = '<img alt="copie" src="' + esc(src) + '">';
      mine.forEach(function (m) {
        var k = M.indexOf(m) + 1, z = document.createElement('div'); z.className = 'ban-z'; z.dataset.k = k; z.style.setProperty('--c', COL[m.type]);
        z.style.left = (m.x0 / 10) + '%'; z.style.width = ((m.x1 - m.x0) / 10) + '%'; z.style.top = (m.y0 / 10) + '%'; z.style.height = ((m.y1 - m.y0) / 10) + '%';
        z.style.background = hex2rgba(COL[m.type], .16); z.style.border = '2px solid ' + hex2rgba(COL[m.type], .75);
        z.title = m.note; z.innerHTML = '<span class="ban-b">' + k + ' ' + ICO[m.type] + '</span>'; ph.appendChild(z);
      });
      box.appendChild(ph);
    });
    var ul = document.createElement('ol'); ul.className = 'ban-l'; if (rtl) ul.dir = 'rtl';
    ul.innerHTML = M.map(function (m, i) { return '<li data-k="' + (i + 1) + '" style="--c:' + COL[m.type] + '"><span class="k">' + (i + 1) + '</span><span>' + esc(m.note || lab[m.type]) + (m.pourquoi && m.type !== 'juste' ? '<small class="ban-w">' + esc(m.pourquoi) + '</small>' : '') + (m.attendu && m.type !== 'juste' ? '<small class="ban-a">✓ ' + esc(m.attendu) + '</small>' : '') + '</span></li>'; }).join('');
    box.appendChild(ul);
    function pick(k) { box.querySelectorAll('[data-k]').forEach(function (e) { e.classList.toggle('on', e.dataset.k === String(k)); }); }
    box.addEventListener('click', function (e) { var t = e.target.closest('[data-k]'); if (!t) return; pick(t.dataset.k);
      if (t.tagName === 'LI') { var z = box.querySelector('.ban-z[data-k="' + t.dataset.k + '"]'); if (z && z.scrollIntoView) z.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      else { var li = box.querySelector('li[data-k="' + t.dataset.k + '"]'); if (li && li.scrollIntoView) li.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } });
    host.innerHTML = ''; host.appendChild(box); return true;
  }
  window.BrioAnnot = { prompt: prompt, norm: norm, render: render };
})();
