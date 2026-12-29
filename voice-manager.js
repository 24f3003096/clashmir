// Fighter voices: 2 base packs (male/female), shaped per fighter. No network traffic:
// voices are read from fighter state, which offline, host and guest already have.
const VOICE_CONFIG = {
  // --- Row 1 ---
  "Kashmiri Warrior":   { pack: "male",   rate: 0.98, offset: 0.00, dur: { attack: 0.30, hit: 0.28, special: 0.92, throw: 0.92, ko: 1.00 }, eq: { type: "peaking",   freq: 1800, gain: 2  }, vol: 0.92 }, // Balanced heroic lead
  "Yachh Trickster":    { pack: "male",   rate: 1.24, offset: 0.00, dur: { attack: 0.18, hit: 0.18, special: 0.70, throw: 0.70, ko: 0.82 }, eq: { type: "bandpass",  freq: 1900, gain: 0  }, vol: 0.84 }, // Mischievous high-pitched trickster
  "Bhand Performer":    { pack: "male",   rate: 1.12, offset: 0.01, dur: { attack: 0.24, hit: 0.22, special: 0.80, throw: 0.80, ko: 0.92 }, eq: { type: "peaking",   freq: 2500, gain: 3  }, vol: 0.88 }, // Expressive theatrical fighter
  "Kaleen-Baf Artisan": { pack: "male",   rate: 0.94, offset: 0.02, dur: { attack: 0.28, hit: 0.26, special: 0.88, throw: 0.88, ko: 0.98 }, eq: { type: "peaking",   freq: 1600, gain: 2  }, vol: 0.90 }, // Calm, precise craftsman
  "Sun-Guardian":       { pack: "male",   rate: 0.76, offset: 0.04, dur: { attack: 0.42, hit: 0.35, special: 1.00, throw: 1.00, ko: 1.20 }, eq: { type: "lowshelf",  freq: 220,  gain: 7  }, vol: 1.00 }, // Resonant armored deity/sentinel
  "Chinar Reshi":       { pack: "male",   rate: 0.82, offset: 0.06, dur: { attack: 0.36, hit: 0.32, special: 1.00, throw: 1.00, ko: 1.18 }, eq: { type: "lowshelf",  freq: 280,  gain: 4  }, vol: 0.90 }, // Wise, deep elder sage
  "Khandar":            { pack: "female", rate: 0.95, offset: 0.01, dur: { attack: 0.26, hit: 0.24, special: 0.88, throw: 0.88, ko: 0.98 }, eq: { type: "peaking",   freq: 2100, gain: 3  }, vol: 0.90 }, // Fierce warrior woman
  "Kong-Baaz":          { pack: "female", rate: 1.14, offset: 0.00, dur: { attack: 0.22, hit: 0.20, special: 0.76, throw: 0.76, ko: 0.88 }, eq: { type: "highshelf", freq: 3000, gain: 4  }, vol: 0.86 }, // Agile saffron striker

  // --- Row 2 ---
  "Kandur":             { pack: "male",   rate: 0.88, offset: 0.03, dur: { attack: 0.34, hit: 0.30, special: 0.94, throw: 0.94, ko: 1.05 }, eq: { type: "lowshelf",  freq: 260,  gain: 4  }, vol: 0.94 }, // Sturdy traditional baker
  "Thaanthur":          { pack: "male",   rate: 0.80, offset: 0.04, dur: { attack: 0.40, hit: 0.34, special: 1.00, throw: 1.00, ko: 1.15 }, eq: { type: "lowshelf",  freq: 210,  gain: 6  }, vol: 0.97 }, // Heavy shield-bearing brawler
  "Naqash":             { pack: "female", rate: 1.04, offset: 0.00, dur: { attack: 0.24, hit: 0.22, special: 0.82, throw: 0.82, ko: 0.94 }, eq: { type: "peaking",   freq: 2400, gain: 3  }, vol: 0.88 }, // Sleek artisan-warrior
  "Baaz-Daar":          { pack: "male",   rate: 1.06, offset: 0.01, dur: { attack: 0.25, hit: 0.23, special: 0.82, throw: 0.82, ko: 0.92 }, eq: { type: "highshelf", freq: 2400, gain: 3  }, vol: 0.89 }, // Sharp falconer
  "Veer-Khaar":         { pack: "male",   rate: 0.74, offset: 0.05, dur: { attack: 0.44, hit: 0.36, special: 1.00, throw: 1.00, ko: 1.22 }, eq: { type: "lowshelf",  freq: 190,  gain: 7  }, vol: 0.99 }, // Heavy log-wielding powerhouse
  "Shaakh-Baaz":        { pack: "male",   rate: 1.16, offset: 0.00, dur: { attack: 0.21, hit: 0.20, special: 0.74, throw: 0.74, ko: 0.85 }, eq: { type: "highshelf", freq: 2800, gain: 4  }, vol: 0.86 }, // Fast, nimble striker
  "Sheen-Haenz":        { pack: "male",   rate: 0.90, offset: 0.03, dur: { attack: 0.32, hit: 0.28, special: 0.92, throw: 0.92, ko: 1.04 }, eq: { type: "bandpass",  freq: 1200, gain: 0  }, vol: 0.91 }, // Snow-hooded muffled mystic
  "Wan-Phak":           { pack: "male",   rate: 0.86, offset: 0.05, dur: { attack: 0.34, hit: 0.30, special: 0.96, throw: 0.96, ko: 1.10 }, eq: { type: "lowshelf",  freq: 300,  gain: 3  }, vol: 0.90 }, // Eerie forest hermit
  "Sang-Traash":        { pack: "male",   rate: 0.78, offset: 0.04, dur: { attack: 0.40, hit: 0.34, special: 1.00, throw: 1.00, ko: 1.18 }, eq: { type: "lowshelf",  freq: 200,  gain: 6  }, vol: 0.97 }, // Heavy stone-carver

  // --- Row 3 ---
  "Dael-Haenz":         { pack: "male",   rate: 1.02, offset: 0.01, dur: { attack: 0.28, hit: 0.25, special: 0.86, throw: 0.86, ko: 0.96 }, eq: { type: "peaking",   freq: 2000, gain: 2  }, vol: 0.90 }, // Agile lake boatman
  "Somavar-Gor":        { pack: "male",   rate: 0.92, offset: 0.02, dur: { attack: 0.30, hit: 0.28, special: 0.90, throw: 0.90, ko: 1.02 }, eq: { type: "peaking",   freq: 1500, gain: 3  }, vol: 0.91 }, // Steady samovar master
  "Tumbak-Baaz":        { pack: "male",   rate: 1.08, offset: 0.00, dur: { attack: 0.22, hit: 0.20, special: 0.78, throw: 0.78, ko: 0.90 }, eq: { type: "highshelf", freq: 2200, gain: 3  }, vol: 0.88 }, // Rhythmic percussionist
  "Namda-Gor":          { pack: "male",   rate: 0.84, offset: 0.03, dur: { attack: 0.36, hit: 0.32, special: 0.96, throw: 0.96, ko: 1.08 }, eq: { type: "lowshelf",  freq: 250,  gain: 5  }, vol: 0.94 }, // Rugged felt-maker brawler
  "Bhand-Naesh":        { pack: "male",   rate: 1.20, offset: 0.00, dur: { attack: 0.19, hit: 0.18, special: 0.72, throw: 0.72, ko: 0.84 }, eq: { type: "bandpass",  freq: 1650, gain: 0  }, vol: 0.86 }, // Wild masked jester
  "Surnai-Baaz":        { pack: "male",   rate: 1.10, offset: 0.01, dur: { attack: 0.24, hit: 0.22, special: 0.82, throw: 0.82, ko: 0.92 }, eq: { type: "highshelf", freq: 2600, gain: 4  }, vol: 0.87 }, // Sharp wind-instrumentalist
  "Goor-Khaar":         { pack: "male",   rate: 0.82, offset: 0.03, dur: { attack: 0.36, hit: 0.32, special: 0.98, throw: 0.98, ko: 1.12 }, eq: { type: "lowshelf",  freq: 240,  gain: 5  }, vol: 0.95 }, // Sturdy pack-carrying fighter
  "Karnai-Baaz":        { pack: "male",   rate: 0.96, offset: 0.02, dur: { attack: 0.32, hit: 0.28, special: 0.94, throw: 0.94, ko: 1.06 }, eq: { type: "peaking",   freq: 1400, gain: 4  }, vol: 0.93 }, // Commanding brass horn-bearer
  "Shikara-Khaar":      { pack: "male",   rate: 0.77, offset: 0.04, dur: { attack: 0.42, hit: 0.35, special: 1.00, throw: 1.00, ko: 1.18 }, eq: { type: "lowshelf",  freq: 215,  gain: 6  }, vol: 0.96 }  // Heavy timber-carrying powerhouse
};

window.VoiceManager = (() => {
  const packs = {}, last = {};
  let ctx, volume = 1, on = true, previewing = null;
  try { volume = +(localStorage.getItem('voiceVol') ?? 1); on = localStorage.getItem('voiceOn') !== '0'; } catch {}
  const save = () => { try { localStorage.setItem('voiceVol', volume); localStorage.setItem('voiceOn', on ? '1' : '0'); } catch {} };

  function load(pack) {
    return packs[pack] ||= Object.fromEntries(['attack', 'special', 'throw', 'hit', 'ko'].map(type => [type,
      fetch(`audio/voices/${pack}/${type}.mp3`).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
        .then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).catch(() => null)]));
  }
  function unlock() {
    ctx ||= AudioManager.ctx();
    if (!ctx) return;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    load('male'); load('female');
  }
  ['pointerdown', 'touchend', 'click', 'keydown'].forEach(e => addEventListener(e, unlock, true));

  async function play(name, type, tap) {
    const cfg = VOICE_CONFIG[name];
    if (!cfg || !ctx || !on || !volume) return;
    const started = performance.now(), buffer = await load(cfg.pack)[type];
    // drop sounds that would arrive late (first load, or a context that is still locked)
    if (!buffer || ctx.state !== 'running' || performance.now() - started > (tap ? 1500 : 250) || tap && tap !== asked_()) return;
    const now = ctx.currentTime, src = ctx.createBufferSource(), eq = ctx.createBiquadFilter(), gain = ctx.createGain();
    const rate = cfg.rate + Math.random() * 0.06 - 0.03;
    const slice = Math.min(cfg.dur[type], buffer.duration - cfg.offset); // seconds of the clip
    const length = slice / rate, fade = Math.min(0.08, length / 2);     // seconds you hear
    src.buffer = buffer; src.playbackRate.value = rate;
    eq.type = cfg.eq.type; eq.frequency.value = cfg.eq.freq; eq.gain.value = cfg.eq.gain;
    const v = Math.max(0.001, cfg.vol * volume);
    gain.gain.setValueAtTime(v, now);
    gain.gain.setValueAtTime(v, now + length - fade);
    gain.gain.exponentialRampToValueAtTime(0.001, now + length);
    src.connect(eq).connect(gain).connect(AudioManager.bus());
    if (tap) { try { previewing?.stop(); } catch {} previewing = src; }
    src.start(now, cfg.offset, slice);
  }

  const asked_ = () => asked;
  function limited(key, ms) {
    const t = performance.now();
    if (t - (last[key] || 0) < ms) return true;
    last[key] = t; return false;
  }
  // call once per game tick for every fighter
  function watch(o) {
    const p = o.voice, name = o.c[0];
    o.voice = { s: o.s, m: o.m, t: o.t, dmg: o.dmg, stock: o.stock };
    if (!p) return;
    if (o.stock < p.stock) { AudioManager.duck(1.2); return void play(name, 'ko'); }
    if (o.dmg > p.dmg + 0.05 && !limited('hit' + o.p, 400)) play(name, 'hit');
    if (o.s !== 'atk' || (p.s === 'atk' && p.m === o.m && !(o.t < p.t - 10)) || !o.m) return;
    if (o.m === 'T') { AudioManager.duck(0.6); play(name, 'throw'); }
    else if (o.m === 'U') { AudioManager.duck(0.9); play(name, 'special'); }
    else {
      if (o.m[0] === 'H') AudioManager.duck(0.4);
      if ((o.m[0] === 'H' || Math.random() < 0.45) && !limited('atk' + o.p, 350)) play(name, 'attack');
    }
  }

  // same clip and shaping as the in-match attack; a new tap cuts off the last preview
  let lastTap = 0, asked = 0;
  function preview(name) {
    const t = performance.now();
    if (t - lastTap < 150) return;
    lastTap = t; unlock(); AudioManager.duck(0.3);
    play(name, 'attack', ++asked);
  }
  return { watch, play, preview,
    get settings() { return { v: volume, on }; },
    configure(c) { if ('v' in c) volume = c.v; if ('on' in c) on = c.on; save(); } };
})();
