// LAST LOCOMOTIVE — Procedural Web Audio foley (steam hiss, brass whistle, iron clang, card flick).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) ctx = new Ctor();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function noiseBurst(duration, freq, gainVal) {
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * duration);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = ac.createGain();
    g.gain.setValueAtTime(gainVal, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    src.connect(filter).connect(g).connect(ac.destination);
    src.start();
  }

  function tone(freq, endFreq, duration, type = 'triangle', gainVal = 0.12) {
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(endFreq, ac.currentTime + duration);
    g.gain.setValueAtTime(gainVal, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + duration);
    osc.connect(g).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + duration);
  }

  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    playHover() { noiseBurst(0.04, 2400, 0.04); },
    playSteam() { noiseBurst(0.24, 1500, 0.14); },
    playHit(heavy = false) {
      tone(heavy ? 140 : 210, 48, heavy ? 0.19 : 0.12, 'sawtooth', heavy ? 0.16 : 0.11);
      noiseBurst(0.11, 900, 0.12);
    },
    playBlock() {
      tone(420, 620, 0.12, 'triangle', 0.11);
      tone(840, 760, 0.14, 'sine', 0.06);
    },
    playWhistle() {
      tone(520, 515, 0.28, 'triangle', 0.11);
      tone(660, 650, 0.28, 'sine', 0.08);
      noiseBurst(0.22, 1800, 0.06);
    },
    playBell() {
      tone(740, 735, 0.32, 'sine', 0.12);
      tone(1480, 1470, 0.22, 'sine', 0.05);
    },
    playVictory() {
      tone(440, 440, 0.16, 'triangle', 0.12);
      setTimeout(() => tone(554, 554, 0.18, 'triangle', 0.12), 110);
      setTimeout(() => tone(659, 659, 0.34, 'triangle', 0.14), 220);
    },
  };
}
