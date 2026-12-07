// Procedural WebAudio sound effects (zero audio files, safe no-op in headless/shot mode).

function tone(ctx, freq, endFreq, duration, type, volume) {
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function createAudio(enabled = true) {
  let ctx = null;

  function ensureContext() {
    if (!enabled) return null;
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      ctx = new AudioCtor();
      return ctx;
    } catch {
      return null;
    }
  }

  return {
    unlock() {
      ensureContext();
    },
    footstep() {
      try {
        const c = ensureContext();
        if (c) tone(c, 130, 70, 0.06, 'triangle', 0.04);
      } catch {}
    },
    brassClick() {
      try {
        const c = ensureContext();
        if (c) {
          tone(c, 660, 290, 0.07, 'square', 0.05);
          tone(c, 1120, 840, 0.05, 'triangle', 0.04);
        }
      } catch {}
    },
    paperRustle() {
      try {
        const c = ensureContext();
        if (c) tone(c, 420, 240, 0.09, 'sine', 0.04);
      } catch {}
    },
    bellChime() {
      try {
        const c = ensureContext();
        if (c) {
          tone(c, 587, 582, 0.28, 'sine', 0.06);
          tone(c, 880, 875, 0.24, 'triangle', 0.03);
        }
      } catch {}
    },
    winChord() {
      try {
        const c = ensureContext();
        if (c) {
          tone(c, 392, 392, 0.45, 'triangle', 0.07);
          tone(c, 493.88, 493.88, 0.5, 'sine', 0.06);
          tone(c, 587.33, 587.33, 0.55, 'sine', 0.06);
        }
      } catch {}
    },
    loseThud() {
      try {
        const c = ensureContext();
        if (c) {
          tone(c, 165, 68, 0.34, 'sawtooth', 0.06);
        }
      } catch {}
    },
  };
}

export function playFootstep(audio) { audio?.footstep(); }
export function playBrassClick(audio) { audio?.brassClick(); }
export function playPaperRustle(audio) { audio?.paperRustle(); }
export function playBellChime(audio) { audio?.bellChime(); }
export function playWinChord(audio) { audio?.winChord(); }
export function playLoseThud(audio) { audio?.loseThud(); }
