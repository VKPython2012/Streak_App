let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') {
    return null;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(ctx, { freq, endFreq, duration, startOffset = 0, gain = 0.08, type = 'sine' }) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind, enabled) {
  if (!enabled) {
    return;
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  switch (kind) {
    case 'complete':
      playTone(ctx, { freq: 523.25, endFreq: 659.25, duration: 0.14, gain: 0.08 });
      playTone(ctx, { freq: 783.99, endFreq: 1046.5, duration: 0.18, startOffset: 0.07, gain: 0.07 });
      break;
    case 'undo':
      playTone(ctx, { freq: 440, endFreq: 310, duration: 0.14, gain: 0.06 });
      break;
    case 'slip':
      playTone(ctx, { freq: 220, endFreq: 164.81, duration: 0.22, gain: 0.07, type: 'triangle' });
      break;
    case 'add':
      playTone(ctx, { freq: 587.33, duration: 0.1, gain: 0.06 });
      playTone(ctx, { freq: 880, duration: 0.14, startOffset: 0.06, gain: 0.06 });
      break;
    case 'delete':
      playTone(ctx, { freq: 330, endFreq: 185, duration: 0.18, gain: 0.06, type: 'triangle' });
      break;
    case 'levelUp':
      playTone(ctx, { freq: 523.25, duration: 0.18, startOffset: 0, gain: 0.08 });
      playTone(ctx, { freq: 659.25, duration: 0.18, startOffset: 0.09, gain: 0.08 });
      playTone(ctx, { freq: 783.99, duration: 0.2, startOffset: 0.18, gain: 0.08 });
      playTone(ctx, { freq: 1046.5, duration: 0.34, startOffset: 0.27, gain: 0.09 });
      break;
    case 'click':
    default:
      playTone(ctx, { freq: 640, endFreq: 720, duration: 0.06, gain: 0.04 });
      break;
  }
}
