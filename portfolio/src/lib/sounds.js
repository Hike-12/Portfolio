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
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.015));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Tapered white noise for a softer, less brittle transient
    const env = 1 - i / length;
    data[i] = (Math.random() * 2 - 1) * env;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTone(ctx, {
  type = 'sine',
  startFreq,
  endFreq,
  startTime,
  duration,
  gain,
  filterFreq = 1600,
  attack = 0.002,
}) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterFreq, startTime);
  filter.Q.setValueAtTime(0.7, startTime);

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
  }

  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.exponentialRampToValueAtTime(gain, startTime + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.01);
}

function playNoiseTick(ctx, startTime, duration, freq, gain) {
  const source = ctx.createBufferSource();
  source.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(freq, startTime);
  filter.Q.setValueAtTime(1.4, startTime);

  const env = ctx.createGain();
  env.gain.setValueAtTime(0.0001, startTime);
  env.gain.exponentialRampToValueAtTime(gain, startTime + 0.0015);
  env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  source.connect(filter);
  filter.connect(env);
  env.connect(ctx.destination);

  source.start(startTime);
  source.stop(startTime + duration + 0.005);
}

function canPlay(throttleMs = 35) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now - lastPlayedAt < throttleMs) return false;
  lastPlayedAt = now;
  return true;
}

/**
 * Play a subtle, tactile Web Audio API UI sound.
 * No external audio files required; respects autoplay policies lazily.
 *
 * @param {'tap' | 'nav' | 'toggle' | 'toggleUp' | 'toggleDown' | 'open' | 'close' | 'success' | 'chime'} kind
 */
export function playSound(kind = 'tap') {
  try {
    if (kind !== 'chime' && kind !== 'success' && !canPlay(35)) return;
    const ctx = getContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (kind) {
      case 'tap': {
        // Soft matte switch: warm sine body + tiny filtered tactile tick
        playTone(ctx, {
          startFreq: 270,
          endFreq: 95,
          startTime: now,
          duration: 0.032,
          gain: 0.085,
          filterFreq: 1400,
        });
        playNoiseTick(ctx, now, 0.01, 1750, 0.028);
        break;
      }

      case 'nav': {
        // Airier, lighter detent for nav links
        playTone(ctx, {
          startFreq: 420,
          endFreq: 240,
          startTime: now,
          duration: 0.026,
          gain: 0.052,
          filterFreq: 1500,
        });
        playNoiseTick(ctx, now, 0.007, 2200, 0.014);
        break;
      }

      case 'toggle':
      case 'toggleUp': {
        // Crisp upward micro-toggle (light mode / sound on)
        playTone(ctx, {
          startFreq: 360,
          endFreq: 540,
          startTime: now,
          duration: 0.04,
          gain: 0.06,
          filterFreq: 1700,
        });
        playNoiseTick(ctx, now, 0.008, 2100, 0.02);
        break;
      }

      case 'toggleDown': {
        // Warm downward micro-toggle (dark mode)
        playTone(ctx, {
          startFreq: 460,
          endFreq: 250,
          startTime: now,
          duration: 0.042,
          gain: 0.06,
          filterFreq: 1400,
        });
        playNoiseTick(ctx, now, 0.008, 1600, 0.018);
        break;
      }

      case 'open': {
        // Soft glassy upward pop for modals and menus
        playTone(ctx, {
          startFreq: 240,
          endFreq: 420,
          startTime: now,
          duration: 0.065,
          gain: 0.055,
          filterFreq: 1800,
          attack: 0.004,
        });
        playTone(ctx, {
          startFreq: 480,
          endFreq: 630,
          startTime: now + 0.012,
          duration: 0.055,
          gain: 0.022,
          filterFreq: 2000,
          attack: 0.004,
        });
        break;
      }

      case 'close': {
        // Gentle downward settle for closing overlays
        playTone(ctx, {
          startFreq: 360,
          endFreq: 190,
          startTime: now,
          duration: 0.05,
          gain: 0.048,
          filterFreq: 1300,
          attack: 0.003,
        });
        break;
      }

      case 'success': {
        // Subtle warm two-note fifth chime (copy email, submit)
        playTone(ctx, {
          startFreq: 659.25, // E5
          endFreq: 659.25,
          startTime: now,
          duration: 0.14,
          gain: 0.042,
          filterFreq: 2200,
          attack: 0.005,
        });
        playTone(ctx, {
          startFreq: 987.77, // B5
          endFreq: 987.77,
          startTime: now + 0.065,
          duration: 0.22,
          gain: 0.038,
          filterFreq: 2400,
          attack: 0.005,
        });
        break;
      }

      case 'chime': {
        // Delicate 3-note shimmer for Easter egg unlocks
        const notes = [1046.5, 1318.51, 1567.98]; // C6, E6, G6
        notes.forEach((freq, idx) => {
          playTone(ctx, {
            startFreq: freq,
            endFreq: freq,
            startTime: now + idx * 0.055,
            duration: 0.28,
            gain: 0.03,
            filterFreq: 2800,
            attack: 0.006,
          });
        });
        break;
      }

      default:
        break;
    }
  } catch {
    // Ignore audio errors on restricted devices/browsers
  }
}
