/* Brio v253 — ROUTEUR UNIFIÉ DU CHAT.
   Une seule décision par demande, prise AVANT tout appel IA, à partir de signaux calculés localement (détecteurs du chat, intention vidéo,
   problème de physique, étude de fonction). Ordre de priorité explicite et testé :
     photo > brut > vidéo vitrine > MÉDIA (vidéo, carte mentale, MP3, figure) > planning > courbe simple > style > raccourci > QCM / page > physique > étude > chat.
   Une demande de vidéo n'est donc JAMAIS interceptée par le traceur de courbe, ni par un raccourci de navigation.
   Chaque décision est tracée : requestId, conversationId, modèle, mode, intention, sous-objectifs, moteur choisi, repli éventuel, signaux.
   La trace ne contient AUCUN texte de l'élève (longueur seulement) : elle reste sur l'appareil (localStorage « brio_routes », 100 dernières). */
(function (root) {
  'use strict';
  var ENGINES = {
    photo: 'ia-vision', raw: 'ia', promo: 'promo-fixe', video: 'vplan-local → scénario IA → scénario strict → plan converti', mindmap: 'ia-outil carte', mp3: 'ia-outil audio', figure: 'ia-outil figure',
    planning: 'assistant planning', plot: 'brio-visual (courbe calculée)', style: 'réglage local', quick: 'navigation locale', quiz: 'ia + vérification du QCM', page: 'ia + page',
    physique: 'physSolve (TEC) + ia, contrôle des valeurs', etude: 'vplan.study + ia, contrôle des affirmations', chat: 'brio-core (local / recherche / hybride / profond)'
  };
  var FALLBACK = { video: 'plan textuel converti en diapositives (jamais une simple réponse texte)', physique: 'solution Brio ajoutée si le modèle échoue', etude: 'tableau et courbe calculés ajoutés même si le modèle n’en écrit pas', plot: 'message texte si la courbe est incalculable', chat: 'modèle seul' };
  function rid() { return 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function onlyConst(exprs) { return !exprs || !exprs.length || exprs.every(function (e) { return !/x/i.test(String(e)); }); }
  /* sig : { img, raw, promo, media ('video'|'mindmap'|'mp3'|'figure'|null), mode, planning, plot (expressions|null), style, quick, quiz, page, phys (bool), study (bool), ask (texte de la demande, pour les sous-objectifs) } */
  function decide(sig, ctx) { sig = sig || {}; ctx = ctx || {}; var why = [], intent = 'chat', media = sig.media || (sig.mode === 'video' ? 'video' : null);
    if (sig.img) { intent = media === 'video' ? 'video' : 'photo'; why.push('image jointe'); }
    else if (sig.raw) { intent = 'raw'; }
    else if (sig.promo) { intent = 'promo'; why.push('vidéo de présentation de Brio'); }
    else if (media) { intent = media; why.push(sig.mode === 'video' && !sig.media ? 'mode « Vidéo IA »' : 'média demandé : ' + media); if (sig.plot) why.push('courbe ignorée : la demande est une ' + media); if (sig.quick) why.push('raccourci ignoré : la demande est une ' + media); }
    else if (sig.planning) intent = 'planning';
    else if (sig.plot && !sig.phys && !onlyConst(sig.plot)) intent = 'plot';
    else if (sig.style) intent = 'style';
    else if (sig.quick) intent = 'quick';
    else if (sig.quiz) intent = 'quiz';
    else if (sig.page) intent = 'page';
    else if (sig.phys) intent = 'physique';
    else if (sig.study) intent = 'etude';
    if (sig.plot && intent !== 'plot' && sig.phys) why.push('courbe refusée : énoncé de physique');
    if (sig.plot && intent !== 'plot' && onlyConst(sig.plot)) why.push('courbe refusée : expression constante');
    var sub = []; var t = String(sig.ask || '').toLowerCase();
    if (sig.study || /variation|tableau/.test(t)) sub.push('tableau de variations'); if (sig.study || /courbe|graph/.test(t)) sub.push('courbe'); if (/d[ée]riv/.test(t)) sub.push('dérivée'); if (/limite|asymptot/.test(t)) sub.push('limites');
    if (sig.phys) sub.push('bilan des forces', 'travaux', 'théorème de l’énergie cinétique'); if (/qcm|exercice|entra[iî]n/.test(t)) sub.push('exercice');
    var r = { requestId: ctx.requestId || rid(), conversationId: ctx.conversationId || '', model: ctx.model || '', mode: sig.mode || '', intent: intent, sub: sub, engine: ENGINES[intent] || intent, fallback: FALLBACK[intent] || null, why: why,
      signals: Object.keys(sig).filter(function (k) { return k !== 'ask' && sig[k]; }), t: Date.now(), len: String(sig.ask || '').length };
    return r; }
  var MAX = 100, mem = [];
  function log(r, extra) { var e = {}; Object.keys(r).forEach(function (k) { e[k] = r[k]; }); if (extra) Object.keys(extra).forEach(function (k) { e[k] = extra[k]; }); mem.push(e); if (mem.length > MAX) mem.shift();
    try { if (root.localStorage) { var a = JSON.parse(root.localStorage.getItem('brio_routes') || '[]'); a.push(e); root.localStorage.setItem('brio_routes', JSON.stringify(a.slice(-MAX))); } } catch (_) {}
    try { if (root.console) root.console.log('[Brio] route ' + e.requestId + ' : ' + e.intent + ' · moteur ' + e.engine + (e.why.length ? ' · ' + e.why.join(' ; ') : '') + (e.outcome ? ' · issue ' + e.outcome : '')); } catch (_) {}
    return e; }
  function update(requestId, patch) { for (var i = mem.length - 1; i >= 0; i--) if (mem[i].requestId === requestId) { Object.keys(patch).forEach(function (k) { mem[i][k] = patch[k]; });
      try { if (root.localStorage) { var a = JSON.parse(root.localStorage.getItem('brio_routes') || '[]'); for (var j = a.length - 1; j >= 0; j--) if (a[j].requestId === requestId) { Object.keys(patch).forEach(function (k) { a[j][k] = patch[k]; }); break; } root.localStorage.setItem('brio_routes', JSON.stringify(a)); } } catch (_) {}
      try { if (root.console && patch.outcome) root.console.log('[Brio] route ' + requestId + ' : issue ' + patch.outcome + (patch.fallbackUsed ? ' (repli : ' + patch.fallbackUsed + ')' : '')); } catch (_) {} return mem[i]; } return null; }
  function traces() { try { return JSON.parse(root.localStorage.getItem('brio_routes') || '[]'); } catch (_) { return mem.slice(); } }
  var api = { version: 1, decide: decide, log: log, update: update, traces: traces, ENGINES: ENGINES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BrioRouter = api;
})(typeof window !== 'undefined' ? window : globalThis);
