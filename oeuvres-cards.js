/* Brio — cartes mémoire des œuvres du régional (générées depuis oeuvres.js) */
(function () {
  var O = window.PB_OEUVRES; if (!O || !window.EDU_SUBJECTS || !window.EDU_CARDS) return;
  var list = Array.isArray(O) ? O : Object.keys(O).map(function (k) { return O[k]; });
  function txt(h) { var d = document.createElement('div'); d.innerHTML = String(h || ''); return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function cut(s, n) { s = txt(s); if (s.length <= n) return s; var i = s.lastIndexOf('. ', n); return (i > n * 0.5 ? s.slice(0, i + 1) : s.slice(0, n) + '…'); }
  var cards = [], chapters = [];
  list.forEach(function (o, ch) {
    var T = '« ' + o.titre + ' »'; chapters.push(o.titre + ' — ' + o.auteur);
    cards.push({ ch: ch, f: 'Qui a écrit ' + T + ' ? En quelle année ?', b: o.auteur + ' (' + o.publication + ').' });
    if (o.genre) cards.push({ ch: ch, f: 'Quel est le genre de ' + T + ' ?', b: txt(o.genre) });
    if (o.cadre) cards.push({ ch: ch, f: 'Cadre spatio-temporel de ' + T + ' ?', b: txt(o.cadre) });
    if (o.narration) cards.push({ ch: ch, f: 'Qui raconte ' + T + ' ? Quel type de narration ?', b: cut(o.narration, 320) });
    if (o.contexte) cards.push({ ch: ch, f: 'Contexte et portée de ' + T + ' ?', b: cut(o.contexte, 320) });
    (o.personnages || []).forEach(function (p) { cards.push({ ch: ch, f: 'Qui est ' + p.nom + ' dans ' + T + ' ?', b: cut(p.role, 300) }); });
    (o.themes || []).forEach(function (t) { cards.push({ ch: ch, f: 'Thème de ' + T + ' : « ' + txt(t.t) + ' » — explique.', b: cut(t.d, 320) }); });
    (o.citations || []).forEach(function (c) { cards.push({ ch: ch, f: 'Dans ' + T + ' : ' + txt(c.c) + ' — que montre ce passage ?', b: cut(c.note, 300) }); });
    var A = o.analyse || (window.PB_OEUVRES_ANALYSE || {})[Object.keys(O).filter(function (k) { return O[k] === o; })[0]];
    if (A) {
      (A.symboles || []).forEach(function (y) { cards.push({ ch: ch, f: 'Dans ' + T + ', que symbolise « ' + txt(y.t) + ' » ?', b: cut(y.d, 300) }); });
      (A.ecriture || []).forEach(function (y) { cards.push({ ch: ch, f: 'Procédé d\'écriture de ' + T + ' : « ' + txt(y.t) + ' » — quel effet ?', b: cut(y.d, 300) }); });
      (A.questions || []).forEach(function (y) { cards.push({ ch: ch, f: T + ' — ' + txt(y.q), b: cut(y.r, 340) }); });
      if (A.structure) cards.push({ ch: ch, f: 'Comment est construite ' + T + ' ?', b: cut(A.structure, 340) });
    }
    (o.resume || []).forEach(function (r) { cards.push({ ch: ch, f: T + ' — que se passe-t-il ' + (r.ch ? 'au chapitre ' + r.ch : 'dans cette partie') + ' (« ' + txt(r.titre) + ' ») ?', b: cut(r.texte, 340) }); });
  });
  window.EDU_SUBJECTS.oeuvres = { label: 'Œuvres — Régional français', chapters: chapters, lang: 'fr' };
  window.EDU_CARDS.oeuvres = cards;
})();
