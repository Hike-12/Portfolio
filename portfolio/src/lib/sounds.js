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
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.025));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Exponentially tapered burst for a smooth physical transient
    const env = Math.pow(1 - i / length, 2.2);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  noiseBuffer = buffer;
  return buffer;
}

function jitter(amount = 0.03) {
  return 1 + (Math.random() * 2 - 1) * amount;
}

function playVoice(ctx, dest, {
  type = 'sine',
  startFreq,
  endFreq,
  startTime,
  duration,
  gain,
  filterStart = 2800,
  filterEnd = 900,
  attack = 0.003,
}) {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterStart, startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(120, filterEnd), startTime + duration);
  filter.Q.setValueAtTime(0.55, startTime);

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
  osc.stop(startTime + duration + 0.02);
}

function playNoise(ctx, dest, {
  startTime,
  duration = 0.012,
  freq = 2200,
  q = 1.1,
  gain = 0.08,
}) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, startTime);
  filter.Q.setValueAtTime(q, startTime);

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
      // Lubed matte keycap / ceramic pebble click with subtle organic pitch jitter
      const p = jitter(0.03);
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 350 * p,
        endFreq: 185 * p,
        startTime: now,
        duration: 0.048,
        gain: 0.24,
        filterStart: 2800,
        filterEnd: 850,
        attack: 0.0025,
      });
      // Woody overtone that decays faster than the fundamental
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 730 * p,
        endFreq: 390 * p,
        startTime: now,
        duration: 0.02,
        gain: 0.085,
        filterStart: 3200,
        filterEnd: 1200,
        attack: 0.002,
      });
      playNoise(ctx, master, {
        startTime: now,
        duration: 0.012,
        freq: 2150 * p,
        q: 1.2,
        gain: 0.095,
      });
      break;
    }

    case 'nav': {
      // Feather-light glass detent for navigation links
      const p = jitter(0.02);
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 620 * p,
        endFreq: 460 * p,
        startTime: now,
        duration: 0.036,
        gain: 0.145,
        filterStart: 2600,
        filterEnd: 1100,
        attack: 0.0025,
      });
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 1240 * p,
        endFreq: 920 * p,
        startTime: now,
        duration: 0.018,
        gain: 0.045,
        filterStart: 3400,
        filterEnd: 1600,
        attack: 0.002,
      });
      playNoise(ctx, master, {
        startTime: now,
        duration: 0.008,
        freq: 2850 * p,
        q: 1.5,
        gain: 0.048,
      });
      break;
    }

    case 'toggle':
    case 'toggleUp': {
      // Crisp bright snap-up (D5 → A5 harmonic lift) for light mode / sound ON
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 392,
        endFreq: 587.33, // D5
        startTime: now,
        duration: 0.045,
        gain: 0.17,
        filterStart: 2600,
        filterEnd: 1200,
        attack: 0.0025,
      });
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 880, // A5
        endFreq: 880,
        startTime: now + 0.022,
        duration: 0.11,
        gain: 0.095,
        filterStart: 3000,
        filterEnd: 1000,
        attack: 0.004,
      });
      playNoise(ctx, master, {
        startTime: now,
        duration: 0.009,
        freq: 2500,
        q: 1.3,
        gain: 0.06,
      });
      break;
    }

    case 'toggleDown': {
      // Velvety settle-down (A4 → D4) for dark mode
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 520,
        endFreq: 320,
        startTime: now,
        duration: 0.048,
        gain: 0.17,
        filterStart: 2200,
        filterEnd: 900,
        attack: 0.0025,
      });
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 440, // A4
        endFreq: 293.66, // D4
        startTime: now + 0.02,
        duration: 0.11,
        gain: 0.09,
        filterStart: 2000,
        filterEnd: 700,
        attack: 0.004,
      });
      playNoise(ctx, master, {
        startTime: now,
        duration: 0.009,
        freq: 1950,
        q: 1.2,
        gain: 0.055,
      });
      break;
    }

    case 'open': {
      // Soft frosted-glass bloom (D4 → A4 + F#5 shimmer)
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 293.66, // D4
        endFreq: 440, // A4
        startTime: now,
        duration: 0.11,
        gain: 0.15,
        filterStart: 2000,
        filterEnd: 1100,
        attack: 0.008,
      });
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 587.33, // D5
        endFreq: 739.99, // F#5
        startTime: now + 0.022,
        duration: 0.13,
        gain: 0.075,
        filterStart: 2800,
        filterEnd: 1200,
        attack: 0.007,
      });
      break;
    }

    case 'close': {
      // Hushed downward settle (A4 → D4)
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 440, // A4
        endFreq: 293.66, // D4
        startTime: now,
        duration: 0.085,
        gain: 0.145,
        filterStart: 1800,
        filterEnd: 650,
        attack: 0.005,
      });
      break;
    }

    case 'success': {
      // Warm D-major fifth chime (D5 → A5 with airy octave sheen)
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 587.33, // D5
        endFreq: 587.33,
        startTime: now,
        duration: 0.24,
        gain: 0.14,
        filterStart: 2800,
        filterEnd: 1000,
        attack: 0.006,
      });
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 1174.66, // D6 subtle overtone
        endFreq: 1174.66,
        startTime: now,
        duration: 0.12,
        gain: 0.04,
        filterStart: 3200,
        filterEnd: 1400,
        attack: 0.005,
      });
      playVoice(ctx, master, {
        type: 'sine',
        startFreq: 880, // A5
        endFreq: 880,
        startTime: now + 0.07,
        duration: 0.36,
        gain: 0.13,
        filterStart: 3000,
        filterEnd: 950,
        attack: 0.006,
      });
      break;
    }

    case 'chime': {
      // Delicate celesta-like Dmaj9 shimmer for Easter egg unlocks
      const notes = [587.33, 739.99, 880, 1318.51]; // D5, F#5, A5, E6
      notes.forEach((freq, idx) => {
        playVoice(ctx, master, {
          type: 'sine',
          startFreq: freq,
          endFreq: freq,
          startTime: now + idx * 0.065,
          duration: 0.45,
          gain: 0.105 - idx * 0.012,
          filterStart: 3400,
          filterEnd: 1100,
          attack: 0.007,
        });
      });
      break;
    }

    default:
      break;
  }
}

/**
 * Play a refined, organic Web Audio API UI sound tuned to a warm D-major palette.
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
