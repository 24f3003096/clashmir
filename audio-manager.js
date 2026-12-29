// Music, mixing and the shared SFX bus. Swap any file path here.
const AUDIO_CONFIG = {
  musicVolume: 0.60, sfxVolume: 1.0,
  duckLevel: 0.67, attack: 0.05, release: 0.45, crossfade: 0.5,
  sfxBoost: 1.6, // lifts effects and voices over the loud soundtrack; the compressor stops clipping
  menu: 'assets/audio/steel_in_the_valley.mp3',
  // in the order of the stage <select> values 0-11
  stageOrder: ['golden_sky_courtyard', 'blood_moon_pagoda', 'snowy_aurora_shrine', 'bamboo_canyon', 'dal_lake_deck', 'martand_sun_temple',
    'nishat_bagh', 'gulmarg_peaks', 'pampore_saffron_fields', 'zaina_kadal', 'shikara_ghat_pavilion', 'moonlit_lotus_lake'],
  stages: {}
};
AUDIO_CONFIG.stageOrder.forEach(k => AUDIO_CONFIG.stages[k] = `assets/audio/stage_${k}.mp3`);

window.AudioManager = (() => {
  const C = AUDIO_CONFIG, AC = window.AudioContext || window.webkitAudioContext;
  const set = { music: C.musicVolume, sfx: C.sfxVolume, musicOn: true, sfxOn: true };
  try { Object.assign(set, JSON.parse(localStorage.getItem('audioMix'))); } catch {}
  let ctx, sfx, musicGain, duckGain, decks, cur = 0, want = C.menu, unlocked = false, duckEnd = 0;

  // two <audio> decks, so one can fade out while the other fades in
  const els = [new Audio(), new Audio()];
  els.forEach(a => { a.loop = true; a.preload = 'auto'; a.onerror = () => {}; });
  els[0].src = C.menu; // the only track loaded at startup

  function context() {
    if (ctx || !AC) return ctx;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -10; comp.knee.value = 8; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.2;
    sfx = ctx.createGain(); sfx.connect(comp).connect(ctx.destination);
    musicGain = ctx.createGain(); duckGain = ctx.createGain();
    duckGain.connect(musicGain).connect(ctx.destination);
    // volume goes through Web Audio because iOS ignores <audio>.volume
    decks = els.map((el, i) => { const gain = ctx.createGain(); gain.gain.value = i ? 0 : 1; ctx.createMediaElementSource(el).connect(gain).connect(duckGain); return { el, gain, stop: 0 }; });
    apply();
    return ctx;
  }
  function apply() {
    if (ctx) {
      sfx.gain.value = set.sfxOn ? set.sfx * C.sfxBoost : 0;
      musicGain.gain.value = set.musicOn ? set.music : 0;
    }
    try { localStorage.setItem('audioMix', JSON.stringify(set)); } catch {}
  }
  const start = el => el.play()?.catch(() => {});
  function ramp(param, to, seconds) {
    const t = ctx.currentTime, from = param.value;
    param.cancelScheduledValues(t); param.setValueAtTime(from, t); param.linearRampToValueAtTime(to, t + seconds);
  }
  function crossfade() {
    const next = decks[1 - cur], old = decks[cur];
    cur = 1 - cur;
    clearTimeout(next.stop);
    if (next.el.getAttribute('src') !== want) next.el.src = want;
    start(next.el);
    ramp(next.gain.gain, 1, C.crossfade); ramp(old.gain.gain, 0, C.crossfade);
    old.stop = setTimeout(() => old.el.pause(), C.crossfade * 1000 + 50);
  }
  function update() {
    if (!unlocked || !ctx || document.hidden) return;
    if (decks[cur].el.getAttribute('src') !== want) crossfade();
    else if (decks[cur].el.paused) start(decks[cur].el);
  }
  function unlock() {
    if (!context()) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    if (unlocked) return;
    unlocked = true;
    start(els[0]);
    // bless the second deck inside the same tap, or mobile browsers refuse to start it later
    els[1].src = C.menu; start(els[1]); els[1].pause();
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, unlock, true));
  addEventListener('visibilitychange', () => document.hidden ? els.forEach(a => a.pause()) : update());

  function duck(seconds) {
    if (!ctx) return;
    const t = ctx.currentTime, g = duckGain.gain, from = g.value;
    duckEnd = Math.max(duckEnd, t + Math.max(seconds, C.attack));
    g.cancelScheduledValues(t); g.setValueAtTime(from, t);
    g.linearRampToValueAtTime(C.duckLevel, t + C.attack);
    g.setValueAtTime(C.duckLevel, duckEnd);
    g.linearRampToValueAtTime(1, duckEnd + C.release);
  }

  // caps identical synth effects so a 6-player pile-up stays clean
  const recent = {};
  let live = 0;
  function allow(key, seconds) {
    const t = performance.now();
    if (live >= 24 || t - (recent[key] || 0) < 45) return false;
    recent[key] = t; live++;
    setTimeout(() => live--, seconds * 1000);
    return true;
  }

  function panel() {
    const box = document.createElement('div'), btn = document.createElement('button'), list = document.createElement('div');
    box.id = 'audio'; btn.textContent = '♪'; btn.setAttribute('aria-label', 'Audio settings'); list.hidden = true;
    btn.onclick = () => { list.hidden = !list.hidden; btn.blur(); };
    const row = (label, get, put) => {
      const d = document.createElement('div'), on = document.createElement('button'), range = document.createElement('input');
      const show = () => on.textContent = `${label} ${get().on ? 'on' : 'off'}`;
      range.type = 'range'; range.min = 0; range.max = 1; range.step = 0.05; range.value = get().v; range.setAttribute('aria-label', label + ' volume');
      on.onclick = () => { put({ on: !get().on }); show(); on.blur(); };
      range.oninput = () => put({ v: +range.value });
      range.onchange = () => range.blur();
      show(); d.append(on, range); list.append(d);
    };
    for (const [label, k] of [['Music', 'music'], ['SFX', 'sfx']])
      row(label, () => ({ v: set[k], on: set[k + 'On'] }), c => { if ('v' in c) set[k] = c.v; if ('on' in c) set[k + 'On'] = c.on; apply(); });
    row('Voice', () => VoiceManager.settings, c => VoiceManager.configure(c));
    box.append(btn, list); document.body.append(box);
  }

  return {
    ctx: context, bus: () => sfx, duck, allow, panel,
    stage(i) { want = C.stages[C.stageOrder[i]] || C.menu; update(); },
    menu() { want = C.menu; update(); }
  };
})();
