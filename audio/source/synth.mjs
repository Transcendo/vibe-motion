// Offline mono voices mixed to a stereo buffer. Use sample offsets, even for sub-frame attacks.
import { mulberry32 } from '../../runtime/easing.js';

export const rate = 48000;
export const sine = (cycles) => Math.sin(2 * Math.PI * cycles);
export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
const samples = (seconds) => Math.round(seconds * rate);
const lowpass = (cutoff) => 1 - Math.exp((-2 * Math.PI * cutoff) / rate);

export function instrument({ id, seconds, bpm }) {
  const count = samples(seconds);
  const left = new Float64Array(count);
  const right = new Float64Array(count);
  const random = mulberry32([...id].reduce((a, b) => Math.imul(a ^ b.charCodeAt(0), 16777619), 2166136261));

  function voice(at, duration, gain, pan, wave) {
    const start = samples(at),
      length = samples(duration);
    const a = gain * Math.sqrt((1 - pan) / 2),
      b = gain * Math.sqrt((1 + pan) / 2);
    for (let i = 0; i < length; ++i) {
      // Wrap releases across bar one. Rendering a loop never cuts an instrument short.
      const j = bpm ? (start + i + count) % count : start + i;
      if (j >= count) break;
      const v = wave(i / rate, i / length) * Math.min(1, i / 12, (length - 1 - i) / 90);
      if (j >= 0) {
        left[j] += v * a;
        right[j] += v * b;
      }
    }
  }

  function ring(at, freq, decay, level, pan = 0, bend = 0) {
    voice(
      at,
      7 * decay,
      level,
      pan,
      (t) => sine(freq * t + bend * (1 - Math.exp(-95 * t))) * Math.exp(-t / decay)
    );
  }

  function band(at, duration, gain, pan, low, high, envelope) {
    let bottom = 0,
      top = 0;
    const l = lowpass(low),
      h = lowpass(high);
    voice(at, duration, gain, pan, (t, u) => {
      const noise = random() * 2 - 1;
      bottom += l * (noise - bottom);
      top += h * (noise - top);
      return (top - bottom) * envelope(t, u);
    });
  }

  // FM tine with a brief high partial at the strike.
  function tine(at, midi, level, pan = 0, length = 1, color = 1) {
    const f = hz(midi);
    voice(at, length, level, pan, (t, u) => {
      const phase = f * t + 0.0018 * sine(4.5 * t);
      const fm = color * (0.17 * Math.exp(-22 * t) + 0.047) * sine(phase * 2.004);
      return (
        (sine(phase + fm) + 0.19 * sine(phase * 2.007) * Math.exp(-6 * u)) *
        Math.min(1, t * 620) *
        Math.exp(-5 * u)
      );
    });
  }

  function kick(at, level = 1, note = 38) {
    const f = hz(note) / 2;
    voice(at, 0.49, level, 0, (t) => {
      const phase = f * t + 1.39 * (1 - Math.exp(-72 * t)) + 0.24 * (1 - Math.exp(-780 * t));
      return (sine(phase) + 0.22 * sine(phase * 2)) * Math.exp(-10.2 * t);
    });
    band(at, 0.028, level * 0.16, 0, 710, 8200, (t) => Math.exp(-290 * t));
  }

  function delay(seconds, level) {
    // Each tap reads a snapshot, so the result is independent of the loop seam.
    const l = left.slice(),
      r = right.slice(),
      n = samples(seconds);
    for (let i = 0; i < count; i++) {
      const j = bpm ? (i + n) % count : i + n;
      if (j >= count) break;
      left[j] += level * r[i];
      right[j] += level * l[i];
    }
  }

  function finish() {
    // Remove DC with a one-pole high-pass filter. Warm its state for circular buffers.
    let peak = 0;
    for (const channel of [left, right]) {
      const k = lowpass(18);
      let dc = 0;
      if (bpm) for (const x of channel) dc += k * (x - dc);
      for (let i = 0; i < count; ++i) {
        dc += k * (channel[i] - dc);
        const fade = bpm ? 1 : Math.min(1, (count - 1 - i) / 560);
        channel[i] = Math.tanh((channel[i] - dc) * fade);
        peak = Math.max(peak, Math.abs(channel[i]));
      }
    }
    if (!(peak > 0)) throw new Error('Invalid or empty sound ' + id);
    const scale = ((bpm ? 0.79 : 0.6) * 32767) / peak;
    const pcm = Buffer.alloc(count * 4);
    for (let i = 0; i < count; i++) {
      pcm.writeInt16LE(Math.round(left[i] * scale), i * 4);
      pcm.writeInt16LE(Math.round(right[i] * scale), i * 4 + 2);
    }
    return pcm;
  }

  return { voice, ring, band, tine, kick, delay, random, finish };
}
