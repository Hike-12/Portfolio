let audioCtx = null;
let noiseBuffer = null;
let lastPlayedAt = 0;

function getContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.02));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const env = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * env;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTone(ctx, dest, {
  type = 'sine',
  startFreq,
  endFreq,
  startTime,
  duration,
  gain,
  filterFreq = 2600,
  attack = 0.003,
}) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.Q.setValueAtTime(0.6, startTime);

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
  }

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gain, startTime + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(env);
  env.connect(dest);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.015);
}

function playNoiseTick(ctx, dest, startTime, duration, freq, gain) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, startTime);
  filter.Q.setValueAtTime(1.1, startTime);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.linearRampToValueAtTime(gain, startTime + 0.0015);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  source.connect(filter);
  filter.connect(env);
  env.connect(dest);

  source.start(startTime);
  source.stop(startTime + duration + 0.01);
}

function canPlay(throttleMs = 35) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastPlayedAt < throttleMs) return false;
  lastPlayedAt = now;
  return true;
}

function scheduleSound(ctx, kind) {
  const now = ctx.currentTime + 0.002;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.85, now);
  master.connect(ctx.destination);

  switch (kind) {
    case 'tap': {
      // Soft matte switch tuned to be crisp on both laptop speakers and headphones
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 520,
        endFreq: 210,
        startTime: now,
        duration: 0.05,
        gain: 0.24,
        filterFreq: 2400,
      });
      playTone(ctx, master, {
        type: 'triangle',
        startFreq: 980,
        endFreq: 420,
        startTime: now,
        duration: 0.025,
        gain: 0.06,
        filterFreq: 2600,
      });
      playNoiseTick(ctx, master, now, 0.014, 2400, 0.11);
      break;
    }

    case 'nav': {
      // Lighter, airier detent for navigation items
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 680,
        endFreq: 440,
        startTime: now,
        duration: 0.038,
        gain: 0.16,
        filterFreq: 2600,
      });
      playNoiseTick(ctx, master, now, 0.01, 2900, 0.065);
      break;
    }

    case 'toggle':
    case 'toggleUp': {
      // Crisp rising micro-toggle (light mode / sound on)
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 440,
        endFreq: 720,
        startTime: now,
        duration: 0.055,
        gain: 0.19,
        filterFreq: 2800,
      });
      playNoiseTick(ctx, master, now, 0.01, 2600, 0.07);
      break;
    }

    case 'toggleDown': {
      // Warm falling micro-toggle (dark mode)
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 640,
        endFreq: 340,
        startTime: now,
        duration: 0.058,
        gain: 0.19,
        filterFreq: 2400,
      });
      playNoiseTick(ctx, master, now, 0.01, 2100, 0.065);
      break;
    }

    case 'open': {
      // Gentle glassy upward pop for modals and menus
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 360,
        endFreq: 640,
        startTime: now,
        duration: 0.085,
        gain: 0.18,
        filterFreq: 2600,
        attack: 0.005,
      });
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 720,
        endFreq: 960,
        startTime: now + 0.015,
        duration: 0.075,
        gain: 0.075,
        filterFreq: 3000,
        attack: 0.005,
      });
      break;
    }

    case 'close': {
      // Soft downward settle for closing overlays
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 520,
        endFreq: 260,
        startTime: now,
        duration: 0.07,
        gain: 0.16,
        filterFreq: 2200,
        attack: 0.004,
      });
      break;
    }

    case 'success': {
      // Warm two-note fifth chime (copy email, contact form submit)
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 659.25, // E5
        endFreq: 659.25,
        startTime: now,
        duration: 0.19,
        gain: 0.14,
        filterFreq: 2800,
        attack: 0.006,
      });
      playTone(ctx, master, {
        type: 'sine',
        startFreq: 987.77, // B5
        endFreq: 987.77,
        startTime: now + 0.075,
        duration: 0.28,
        gain: 0.13,
        filterFreq: 3000,
        attack: 0.006,
      });
      break;
    }

    case 'chime': {
      // Delicate 3-note shimmer for Easter egg unlocks
      const notes = [1046.5, 1318.51, 1567.98]; // C6, E6, G6
      notes.forEach((freq, idx) => {
        playTone(ctx, master, {
          type: 'sine',
          startFreq: freq,
          endFreq: freq,
          startTime: now + idx * 0.06,
          duration: 0.34,
          gain: 0.11,
          filterFreq: 3400,
          attack: 0.006,
        });
      });
      break;
    }

    default:
      break;
  }
}

/**
 * Play a subtle, tactile Web Audio API UI sound.
 * Properly awaits AudioContext.resume() when suspended so the first click is never dropped.
 *
 * @param {'tap' | 'nav' | 'toggle' | 'toggleUp' | 'toggleDown' | 'open' | 'close' | 'success' | 'chime'} kind
 */
export function playSound(kind = 'tap') {
  try {
    if (kind !== 'chime' && kind !== 'success' && !canPlay(35)) return;
    const ctx = getContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume()
        .then(() => {
          scheduleSound(ctx, kind);
        })
        .catch(() => {});
      return;
    }

    scheduleSound(ctx, kind);
  } catch {
    // Ignore audio errors on restricted devices/browsers
  }
}
