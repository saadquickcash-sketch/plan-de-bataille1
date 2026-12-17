/* =========================================================================
   Brio — TRAITEMENT DU MICRO de la Salle de classe (son « studio »)
   Chaîne Web Audio appliquée au micro AVANT l'envoi (rien ne quitte l'appareil) :
     micro (annulation d'écho + réduction de bruit + gain auto du navigateur)
       → filtre passe-haut 85 Hz (souffle, vibrations, ventilateur)
       → RÉDUCTION DE BRUIT IA (RNNoise : rue, clavier, télé, voix lointaines)
       → légère présence 3 kHz (voix plus intelligible)
       → compresseur doux (voix au même niveau qu'on parle fort ou doucement)
       → limiteur (jamais de saturation)
   Si quoi que ce soit échoue (vieux navigateur, page en veille), on revient
   automatiquement au micro brut : l'appel ne coupe jamais.
   API : BrioAudio.process(stream, {denoise}) → Promise<{stream, raw, ctx, denoise, setDenoise, close, ok}|null>
         BrioAudio.supported() · BrioAudio.pref() · BrioAudio.setPref(on)
   ========================================================================= */
(function () {
  'use strict';
  if (window.BrioAudio) return;
  var PK = 'brio_denoise', ID = '@sapphi-red/web-noise-suppressor/rnnoise';
  var me = (document.currentScript && document.currentScript.src) || ((document.querySelector('script[src*="brio-audio.js"]') || {}).src || '');
  var BASE = me ? me.replace(/brio-audio\.js.*$/, '') + 'vendor/rnnoise/' : 'vendor/rnnoise/', VQ = (me.match(/\?v=\d+/) || [''])[0];
  var wasmP = null;
  function simd() { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
  function wasm() {
    if (!wasmP) wasmP = fetch(BASE + (simd() ? 'rnnoise_simd.wasm' : 'rnnoise.wasm') + VQ).then(function (r) { if (!r.ok) throw new Error('wasm ' + r.status); return r.arrayBuffer(); })
      .catch(function (e) { wasmP = null; throw e; });
    return wasmP;
  }
  function AC() { return window.AudioContext || window.webkitAudioContext; }
  function supported() { return !!(AC() && window.MediaStreamAudioDestinationNode !== undefined); }
  function canDenoise() { return !!(AC() && window.AudioWorkletNode && typeof WebAssembly === 'object'); }
  function pref() { try { return localStorage.getItem(PK) !== '0'; } catch (e) { return true; } }
  function setPref(on) { try { localStorage.setItem(PK, on ? '1' : '0'); } catch (e) {} }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }

  async function process(raw, opt) {
    opt = opt || {};
    if (!raw || !raw.getAudioTracks().length || !supported()) return null;
    var ctx;
    try { ctx = new (AC())({ sampleRate: 48000, latencyHint: 'interactive' }); } catch (e) { try { ctx = new (AC())(); } catch (e2) { return null; } }
    try { if (ctx.state === 'suspended') await withTimeout(ctx.resume(), 1500); } catch (e) {}
    if (ctx.state !== 'running') { try { ctx.close(); } catch (e) {} return null; }   /* pas de geste utilisateur : on garde le micro brut */
    try {
      var src = ctx.createMediaStreamSource(raw);
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 85; hp.Q.value = 0.7;
      var pres = ctx.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3000; pres.Q.value = 0.9; pres.gain.value = 2;
      var comp = ctx.createDynamicsCompressor(); comp.threshold.value = -26; comp.knee.value = 12; comp.ratio.value = 3.5; comp.attack.value = 0.004; comp.release.value = 0.22;
      var make = ctx.createGain(); make.gain.value = 1.7;
      var lim = ctx.createDynamicsCompressor(); lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.08;
      var dest = ctx.createMediaStreamDestination();
      pres.connect(comp); comp.connect(make); make.connect(lim); lim.connect(dest);
      src.connect(hp); hp.connect(pres);
      var P = { ctx: ctx, raw: raw, stream: dest.stream, denoise: false, ok: true, dn: null,
        /* active / désactive la réduction de bruit IA sans couper le son */
        setDenoise: async function (on) {
          if (on && !P.dn) { if (!canDenoise()) return false;
            try { var bin = await withTimeout(wasm(), 8000); if (!P.ctx || P.ctx.state === 'closed') return false;
              await withTimeout(ctx.audioWorklet.addModule(BASE + 'rnnoise-worklet.js' + VQ), 8000);
              P.dn = new AudioWorkletNode(ctx, ID, { processorOptions: { maxChannels: 1, wasmBinary: bin.slice(0) }, channelCount: 1, channelCountMode: 'explicit', numberOfInputs: 1, numberOfOutputs: 1, outputChannelCount: [1] });
            } catch (e) { P.dn = null; return false; } }
          try { hp.disconnect(); } catch (e) {}
          if (on && P.dn) { hp.connect(P.dn); try { P.dn.disconnect(); } catch (e) {} P.dn.connect(pres); P.denoise = true; }
          else { hp.connect(pres); P.denoise = false; }
          /* sans l'IA, on ne remonte pas le niveau : sinon le bruit de fond serait amplifié avec la voix */
          try { make.gain.setTargetAtTime(P.denoise ? 1.7 : 1.15, ctx.currentTime, 0.05); comp.ratio.setTargetAtTime(P.denoise ? 3.5 : 2.5, ctx.currentTime, 0.05); } catch (e) { make.gain.value = P.denoise ? 1.7 : 1.15; }
          return P.denoise;
        },
        close: function () { try { if (P.dn) { P.dn.port.postMessage('destroy'); P.dn.disconnect(); } } catch (e) {} try { src.disconnect(); } catch (e) {} try { ctx.close(); } catch (e) {} P.ok = false; }
      };
      var tr = dest.stream.getAudioTracks()[0]; try { tr.contentHint = 'speech'; } catch (e) {}
      if (opt.denoise !== false && pref()) await P.setDenoise(true); else await P.setDenoise(false);
      return P;
    } catch (e) { try { ctx.close(); } catch (x) {} return null; }
  }
  window.BrioAudio = { process: process, supported: supported, canDenoise: canDenoise, pref: pref, setPref: setPref, _base: BASE };
})();
