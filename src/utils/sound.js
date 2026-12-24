let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.25, type = 'sine', gainLevel = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playPlaceChime(enabled) {
  if (!enabled) return;
  playTone(784, 0.22, 'sine', 0.07, 0);
  playTone(1046.5, 0.35, 'triangle', 0.04, 0.06);
}

export function playLightSwitch(enabled, lightsOn) {
  if (!enabled) return;
  if (lightsOn) {
    playTone(523.25, 0.22, 'sine', 0.06, 0);
    playTone(659.25, 0.24, 'sine', 0.055, 0.06);
    playTone(783.99, 0.35, 'sine', 0.05, 0.12);
    playTone(1046.5, 0.45, 'triangle', 0.04, 0.18);
  } else {
    playTone(523.25, 0.2, 'sine', 0.05, 0);
    playTone(392, 0.28, 'sine', 0.04, 0.06);
  }
}

export function playMagicChord(enabled) {
  if (!enabled) return;
  const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.45, 'triangle', 0.05, idx * 0.055);
  });
}

export function playDeletePop(enabled) {
  if (!enabled) return;
  playTone(330, 0.14, 'sine', 0.05, 0);
  playTone(220, 0.18, 'sine', 0.04, 0.04);
}
