// Synthesizes simple SFX as 16-bit mono WAVs into public/audio (no downloaded assets).
import { writeFileSync } from 'node:fs';
const SR = 44100;
function wav(name, samples) {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-1, Math.min(1, samples[i])) * 32767 | 0, 44 + i * 2);
  writeFileSync(new URL(`../public/audio/${name}.wav`, import.meta.url), buf);
}
let seed = 1; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
const gen = (sec, f) => Array.from({ length: Math.floor(sec * SR) }, (_, i) => f(i / SR, i));

// Key click: short filtered noise tick + body thump
{ let lp = 0; wav('key', gen(0.06, (t) => { lp += 0.5 * (rnd() - lp); const e = Math.exp(-t * 140);
  return 0.55 * (rnd() - lp) * e + 0.35 * Math.sin(2 * Math.PI * 180 * t) * Math.exp(-t * 90); })); }
// Soft UI tap
wav('tap', gen(0.09, (t) => 0.5 * Math.sin(2 * Math.PI * (900 - 3000 * t) * t) * Math.exp(-t * 60)));
// Pop for badges
wav('pop', gen(0.16, (t) => 0.55 * Math.sin(2 * Math.PI * (380 + 2200 * t) * t) * Math.exp(-t * 30)));
// Whoosh: band-passed noise with swept cutoff and swell envelope
{ let a = 0, b = 0; const D = 0.7; wav('whoosh', gen(D, (t) => { const x = t / D;
  const c = 0.02 + 0.25 * Math.sin(Math.PI * x); a += c * (rnd() - a); b += c * (a - b);
  return 1.6 * (a - b) * Math.pow(Math.sin(Math.PI * x), 2); })); }
// Café ambience: warm brown noise + faint random cup clinks
{ let br = 0; const D = 3.2; const clinks = [0.7, 1.9, 2.6];
  wav('cafe-amb', gen(D, (t) => { br = 0.985 * br + 0.04 * rnd();
    const env = Math.min(1, t / 0.4, (D - t) / 0.5);
    let s = 0.5 * br;
    for (const c of clinks) if (t > c) s += 0.12 * Math.sin(2 * Math.PI * 2600 * (t - c)) * Math.exp(-(t - c) * 25);
    return s * env; })); }
// Chime for logo
wav('chime', gen(1.4, (t) => 0.22 * Math.exp(-t * 3) * (Math.sin(2 * Math.PI * 784 * t) + 0.6 * Math.sin(2 * Math.PI * 1175 * t) + 0.3 * Math.sin(2 * Math.PI * 1568 * t))));
