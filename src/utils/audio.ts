let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'triangle',
  volume = 0.08,
  delay = 0
) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors when autoplay/audio hardware is unavailable
  }
}

export function playSoundFeedback(
  kind: 'correct' | 'wrong' | 'click' | 'victory',
  enabled: boolean
) {
  if (!enabled) return;

  if (kind === 'click') {
    playTone(440, 0.06, 'sine', 0.04);
    return;
  }

  if (kind === 'correct') {
    // Pentatonic two-note plucked chime (D5 -> A5)
    playTone(587.33, 0.16, 'triangle', 0.07, 0);
    playTone(880, 0.28, 'triangle', 0.08, 0.08);
    return;
  }

  if (kind === 'wrong') {
    // Soft low wooden drum knock
    playTone(174.61, 0.18, 'sine', 0.09, 0);
    playTone(146.83, 0.24, 'sine', 0.07, 0.07);
    return;
  }

  if (kind === 'victory') {
    // Warm pentatonic chord arpeggio (D5, F#5, A5, D6)
    playTone(587.33, 0.25, 'triangle', 0.06, 0);
    playTone(739.99, 0.25, 'triangle', 0.06, 0.09);
    playTone(880, 0.3, 'triangle', 0.07, 0.18);
    playTone(1174.66, 0.45, 'triangle', 0.08, 0.27);
  }
}
