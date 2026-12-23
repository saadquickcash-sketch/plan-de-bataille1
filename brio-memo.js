/* =========================================================================
   Brio — FICHE MÉMO VISUELLE
   Une explication de l'IA Brio (ou une vidéo de leçon) devient en un clic
   une fiche image structurée, prête à télécharger, imprimer ou partager :
   titre, 3 à 6 blocs (points clés, formules mises en forme), « À retenir ».
   API : BrioMemo.make({ text?, slides?, title? })  → ouvre l'aperçu
         BrioMemo.render(data) → Promise<canvas>   (data = {titre, blocs:[{h, points[], formules[]}], retenir})
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioMemo) return;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var SANS = '"Hanken Grotesk",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', SERIF = 'Newsreader,Georgia,serif', MATH = '"Cambria Math","STIX Two Math","Latin Modern Math",Georgia,serif';
  var COLS = ['#6c5ce7', '#0e8fb8', '#d97a00', '#1f9d55', '#d64545', '#8a5cf6'];
  function clean(t) { return String(t || '').replace(/\*\*|__/g, '').replace(/`/g, '').replace(/^#+\s*/, '').replace(/\s+/g, ' ').trim(); }
  function hasTex(t) { return /\$[^$]+\$|\\(frac|sqrt|lim|int|sum|vec|left|right|times|cdot|alpha|beta|theta|pi|infty|Delta)/.test(t); }
  function texOf(t) { var m = String(t).match(/\$\$([\s\S]+?)\$\$|\$([^$]+)\$/); return m ? (m[1] || m[2]).trim() : String(t).replace(/^\$+|\$+$/g, '').trim(); }
  function plain(t) { try { if (window.BrioVideo && window.BrioVideo.splitSentences) {} } catch (e) {} return clean(String(t).replace(/\$\$?([^$]+)\$\$?/g, function (m, x) { return toText(x); })); }
  function toText(x) { return String(x).replace(/\\mathbb\{R\}/g, 'ℝ').replace(/\\mathbb\{N\}/g, 'ℕ').replace(/\\(Rightarrow|implies)/g, '⇒').replace(/\\(Leftrightarrow|iff)/g, '⇔').replace(/\\to\b/g, '→').replace(/\\in\b/g, '∈').replace(/\\(sin|cos|tan|ln|log|exp|lim|max|min)(?![a-zA-Z])\s*/g, ' $1 ').replace(/_\{([^{}]+)\}/g, '($1)').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]+)\}/g, '√($1)').replace(/\\(times|cdot)/g, '×').replace(/\\(leq|le)\b/g, '≤').replace(/\\(geq|ge)\b/g, '≥').replace(/\\neq/g, '≠').replace(/\\infty/g, '∞').replace(/\\pi/g, 'π').replace(/\\Delta/g, 'Δ').replace(/\\alpha/g, 'α').replace(/\\theta/g, 'θ').replace(/\\(left|right)/g, '').replace(/\^\{?2\}?/g, '²').replace(/\^\{?3\}?/g, '³').replace(/_\{?([a-z0-9]+)\}?/gi, '$1').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, ''); }

  /* ---------- 1) contenu : depuis les diapos d'une vidéo, ou depuis le texte d'une explication ---------- */
  function fromSlides(slides, title) {
    var B = [], retenir = '';
    (slides || []).forEach(function (s) { var k = String(s.kind || ''); if (/intro|outro|question/.test(k) || s.q) return;
      var pts = (s.p || []).concat(s.steps || []).slice(0, 4).map(String), fs = [].concat(s.f ? [s.f] : [], s.rel || [], (s.calc || []).slice(-1)).map(String).filter(Boolean).slice(0, 2);
      if (/conclusion|retenir/.test(k) && !retenir && pts.length) { retenir = pts.join(' · '); return; }
      if (pts.length || fs.length) B.push({ h: clean(s.t || ''), points: pts, formules: fs }); });
    return { titre: title || (slides && slides[0] && slides[0].t) || 'Fiche mémo', blocs: B.slice(0, 6), retenir: retenir };
  }
  function fromText(text, title) {
    var lines = String(text || '').replace(/\r/g, '').split('\n'), B = [], cur = null, retenir = '', inCode = false;
    function blk(h) { cur = { h: clean(h), points: [], formules: [] }; B.push(cur); }
    lines.forEach(function (raw) { var l = raw.trim(); if (/^```/.test(l)) { inCode = !inCode; return; } if (inCode || !l) return;
      if (/^#{1,4}\s+/.test(l) || /^\*\*[^*]{3,60}\*\*\s*:?$/.test(l) || /^\d+[).]\s+\*\*/.test(l)) { blk(l.replace(/^\d+[).]\s+/, '')); return; }
      if (/^(à retenir|a retenir|en résumé|conclusion|résumé)\b/i.test(clean(l))) { retenir = clean(l.replace(/^[^:]*:\s*/, '')) || retenir; blk('À retenir'); return; }
      if (!cur) blk(title || 'L’essentiel');
      if (/^\$\$/.test(l) || (/^\$[^$]+\$\.?$/.test(l))) { cur.formules.push(l); return; }
      var t = l.replace(/^[-*•]\s+|^\d+[).]\s+/, ''); if (t.length > 220) t = t.slice(0, 200).replace(/\s+\S*$/, '') + '…'; cur.points.push(t); });
    B = B.filter(function (b) { return b.points.length || b.formules.length; }).map(function (b) { b.points = b.points.slice(0, 4); b.formules = b.formules.slice(0, 2); return b; });
    var R = B.filter(function (b) { return /retenir/i.test(b.h); })[0]; if (R) { retenir = retenir || R.points.join(' · '); B.splice(B.indexOf(R), 1); }
    return { titre: title || (B[0] && B[0].h) || 'Fiche mémo', blocs: B.slice(0, 6), retenir: retenir };
  }
  async function viaAI(text, title) {
    if (typeof window.PB_rawAI !== 'function') return null;
    try { var raw = await Promise.race([window.PB_rawAI([{ role: 'system', content: 'Tu transformes une explication de cours (1ère Bac Sciences Maths, Maroc) en FICHE MÉMO. Réponds UNIQUEMENT par un JSON : {"titre":"…","blocs":[{"h":"titre court","points":["phrase brève", "…"],"formules":["$LaTeX$"]}],"retenir":"une phrase"}. 3 à 6 blocs, 2 à 4 points courts (12 mots max) par bloc, formules en LaTeX entre $…$ (0 à 2 par bloc). N’invente rien : uniquement ce que dit le texte. Langue du texte.' }, { role: 'user', content: String(text).slice(0, 6000) }], { temperature: 0.2, maxTokens: 1200 }), new Promise(function (r) { setTimeout(function () { r(''); }, 14000); })]);
      var s = String(raw || ''), i = s.indexOf('{'), j = s.lastIndexOf('}'); if (i < 0 || j <= i) return null; var o = JSON.parse(s.slice(i, j + 1));
      if (!o || !Array.isArray(o.blocs) || !o.blocs.length) return null;
      return { titre: String(o.titre || title || 'Fiche mémo').slice(0, 80), retenir: String(o.retenir || '').slice(0, 220), blocs: o.blocs.slice(0, 6).map(function (b) { return { h: String(b.h || '').slice(0, 60), points: (b.points || []).slice(0, 4).map(String), formules: (b.formules || []).slice(0, 2).map(String) }; }) };
    } catch (e) { return null; }
  }

  /* ---------- 2) dessin de la fiche (1080 px de large) ---------- */
  function wrap(g, text, w) { var ws = String(text).split(/\s+/), out = [], cur = ''; ws.forEach(function (x) { var t = cur ? cur + ' ' + x : x; if (g.measureText(t).width > w && cur) { out.push(cur); cur = x; } else cur = t; }); if (cur) out.push(cur); return out; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  async function shapes(data) {
    var V = window.BrioVideo, ok = false; try { ok = V && V.ensureKatex && await V.ensureKatex(); } catch (e) { ok = false; } V = window.BrioVideo;   /* stub remplacé par le vrai moteur une fois chargé */
    for (var i = 0; i < data.blocs.length; i++) { var b = data.blocs[i]; b._sh = [];
      for (var j = 0; j < b.formules.length; j++) { var f = b.formules[j], sh = null; if (ok && V.texShape && hasTex(f.indexOf('$') < 0 ? '$' + f + '$' : f)) { try { sh = await V.texShape(texOf(f), 36, '#1d2350', true); } catch (e) { sh = null; } } b._sh.push(sh ? { sh: sh } : { t: toText(texOf(f)) }); } }
  }
  async function render(data) {
    await shapes(data);
    var W = 1080, P = 56, cw = W - 2 * P, m = document.createElement('canvas').getContext('2d'), blocks = [], y = 0;
    /* mesure */
    m.font = '800 54px ' + SERIF; var tl = wrap(m, data.titre, cw - 20).slice(0, 3), headH = 150 + tl.length * 62;
    data.blocs.forEach(function (b, bi) { var h = 74; m.font = '500 31px ' + SANS; var P2 = b.points.map(function (p) { var L = wrap(m, plain(p), cw - 110); h += L.length * 42 + 12; return L; });
      var F = b._sh.map(function (s) { if (s.sh) { var k = Math.min(1, (cw - 90) / s.sh.w); h += s.sh.h * k + 26; return { sh: s.sh, k: k }; } m.font = '700 33px ' + MATH; var L = wrap(m, s.t, cw - 90); h += L.length * 44 + 20; return { L: L }; });
      blocks.push({ b: b, P: P2, F: F, h: h + 18, c: COLS[bi % COLS.length] }); });
    m.font = '700 32px ' + SANS; var RL = data.retenir ? wrap(m, plain(data.retenir), cw - 80) : [], retH = RL.length ? 86 + RL.length * 44 : 0;
    var H = headH + blocks.reduce(function (a, x) { return a + x.h + 24; }, 0) + retH + 110;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = Math.max(900, Math.round(H)); var g = cv.getContext('2d');
    /* fond + en-tête */
    g.fillStyle = '#f7f4ec'; g.fillRect(0, 0, W, cv.height); g.strokeStyle = 'rgba(80,110,170,.08)'; g.lineWidth = 1; for (var gy = 0; gy < cv.height; gy += 36) { g.beginPath(); g.moveTo(0, gy); g.lineTo(W, gy); g.stroke(); }
    var hg = g.createLinearGradient(0, 0, W, headH); hg.addColorStop(0, '#4b3fa7'); hg.addColorStop(1, '#7c5cff'); g.fillStyle = hg; g.fillRect(0, 0, W, headH);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.arc(W - 80, 40, 160, 0, 7); g.fill();
    g.fillStyle = '#ffd36b'; g.font = '800 28px ' + SANS; g.fillText('✦ Brio · Fiche mémo', P, 70);
    g.fillStyle = '#fff'; g.font = '800 54px ' + SERIF; tl.forEach(function (l, i) { g.fillText(l, P, 140 + i * 62); });
    y = headH + 34;
    blocks.forEach(function (B, i) { g.save(); g.shadowColor = 'rgba(30,20,80,.10)'; g.shadowBlur = 24; g.shadowOffsetY = 8; g.fillStyle = '#ffffff'; rr(g, P, y, cw, B.h, 22); g.fill(); g.restore();
      g.fillStyle = B.c; rr(g, P, y, 10, B.h, 5); g.fill();
      g.fillStyle = B.c; g.beginPath(); g.arc(P + 50, y + 44, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 22px ' + SANS; g.textAlign = 'center'; g.fillText(String(i + 1), P + 50, y + 52); g.textAlign = 'left';
      g.fillStyle = '#1d1a2b'; g.font = '800 34px ' + SANS; g.fillText(wrap(g, plain(B.b.h), cw - 120)[0] || '', P + 86, y + 56);
      var yy = y + 84; g.font = '500 31px ' + SANS;
      B.P.forEach(function (L) { g.fillStyle = B.c; g.beginPath(); g.arc(P + 52, yy + 2, 6, 0, 7); g.fill(); g.fillStyle = '#2b2840'; L.forEach(function (l, j) { g.fillText(l, P + 74, yy + 12 + j * 42); }); yy += L.length * 42 + 12; });
      B.F.forEach(function (F) { if (F.sh) { var fw = F.sh.w * F.k, fh = F.sh.h * F.k; g.fillStyle = 'rgba(108,92,231,.07)'; rr(g, P + 40, yy - 4, cw - 70, fh + 18, 14); g.fill(); window.BrioVideo.drawShape(g, F.sh, P + 40 + (cw - 70 - fw) / 2, yy + 5, F.k, 1); yy += fh + 26; }
        else { g.fillStyle = 'rgba(108,92,231,.07)'; rr(g, P + 40, yy - 4, cw - 70, F.L.length * 44 + 14, 14); g.fill(); g.fillStyle = '#1d2350'; g.font = '700 33px ' + MATH; F.L.forEach(function (l, j) { g.fillText(l, P + 60, yy + 32 + j * 44); }); yy += F.L.length * 44 + 20; g.font = '500 31px ' + SANS; } });
      y += B.h + 24; });
    if (RL.length) { var rg = g.createLinearGradient(P, y, W - P, y + retH); rg.addColorStop(0, '#fff3cf'); rg.addColorStop(1, '#ffe7a8'); g.fillStyle = rg; rr(g, P, y, cw, retH, 22); g.fill(); g.strokeStyle = '#e0a100'; g.lineWidth = 2; rr(g, P, y, cw, retH, 22); g.stroke();
      g.fillStyle = '#8a5b00'; g.font = '800 26px ' + SANS; g.fillText('⭐ À RETENIR', P + 30, y + 46); g.fillStyle = '#3a2600'; g.font = '700 32px ' + SANS; RL.forEach(function (l, j) { g.fillText(l, P + 30, y + 92 + j * 44); }); y += retH + 24; }
    g.fillStyle = '#8a86a0'; g.font = '600 22px ' + SANS; g.textAlign = 'center'; var host = 'Brio'; try { host = 'Brio · ' + location.host; } catch (e) {} g.fillText(host, W / 2, cv.height - 36);
    return cv;
  }

  /* ---------- 3) aperçu + téléchargement ---------- */
  var CSS = '.bmm-ov{position:fixed;inset:0;z-index:2147483150;background:rgba(14,10,30,.7);display:flex;align-items:center;justify-content:center;padding:14px}'
    + '.bmm{width:100%;max-width:560px;max-height:calc(100dvh - 28px);display:flex;flex-direction:column;background:var(--surface,#fff);color:var(--text,#1d1a2b);border-radius:20px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.45)}'
    + '.bmm-h{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--border,#eee)}.bmm-h b{flex:1}.bmm-x{width:40px;height:40px;border-radius:50%;border:0;background:var(--surface-2,#f1eff7);color:inherit;font-size:1.2rem;cursor:pointer}'
    + '.bmm-b{flex:1;min-height:0;overflow:auto;padding:14px;background:var(--surface-2,#f4f2fa)}.bmm-b img{display:block;width:100%;height:auto;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.12)}'
    + '.bmm-w{padding:40px 10px;text-align:center;color:var(--muted,#777)}'
    + '.bmm-f{display:flex;gap:8px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));flex-wrap:wrap}.bmm-f button{flex:1;min-width:130px;min-height:46px;border-radius:13px;border:1px solid var(--border,#ddd);background:none;color:inherit;font:inherit;font-weight:800;cursor:pointer}'
    + '.bmm-f .go{background:linear-gradient(135deg,#6c5ce7,#4b3fa7);color:#fff;border:0}';
  function css() { if (document.getElementById('bmmCss')) return; var s = document.createElement('style'); s.id = 'bmmCss'; s.textContent = CSS; document.head.appendChild(s); }
  async function make(o) {
    o = o || {}; css(); var ov = document.createElement('div'); ov.className = 'bmm-ov';
    ov.innerHTML = '<div class="bmm" role="dialog" aria-modal="true"><div class="bmm-h"><b>🗂️ Fiche mémo</b><button class="bmm-x" type="button" aria-label="Fermer">×</button></div><div class="bmm-b"><div class="bmm-w">⏳ Brio prépare ta fiche…</div></div><div class="bmm-f"><button type="button" class="go" data-dl disabled>⬇ Télécharger (PNG)</button>' + (navigator.share ? '<button type="button" data-sh disabled>📤 Partager</button>' : '') + '</div></div>';
    document.body.appendChild(ov); function close() { ov.remove(); } ov.querySelector('.bmm-x').addEventListener('click', close); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    var data = o.slides && o.slides.length ? fromSlides(o.slides, o.title) : null;
    if (!data) { var loc = fromText(o.text || '', o.title); data = (String(o.text || '').length > 600 || loc.blocs.length < 2 || loc.blocs.length > 6) ? (await viaAI(o.text || '', o.title)) || loc : loc; }
    if (!data.blocs.length) { ov.querySelector('.bmm-b').innerHTML = '<div class="bmm-w">Pas assez de contenu pour une fiche.</div>'; return; }
    var cv = await render(data), url = cv.toDataURL('image/png'), name = 'fiche-memo-' + (String(data.titre).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'brio') + '.png';
    ov.querySelector('.bmm-b').innerHTML = '<img alt="Fiche mémo : ' + esc(data.titre) + '" src="' + url + '">';
    var dl = ov.querySelector('[data-dl]'); dl.disabled = false; dl.addEventListener('click', function () { var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); });
    var sh = ov.querySelector('[data-sh]'); if (sh) { sh.disabled = false; sh.addEventListener('click', function () { cv.toBlob(function (b) { try { navigator.share({ files: [new File([b], name, { type: 'image/png' })], title: data.titre }).catch(function () {}); } catch (e) {} }, 'image/png'); }); }
    return { canvas: cv, data: data };
  }
  window.BrioMemo = { make: make, render: render, _t: { fromText: fromText, fromSlides: fromSlides } };
})();
