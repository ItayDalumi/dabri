// FALLBACK (not used now — the video uses an ElevenLabs Music take via scripts/master-music.mjs).
// Original background music for the promo (synthesized, no samples): warm, light pop at 100 BPM.
// Arrangement follows the video: pad intro → pluck arp → drums + bass → lift → resolve.
// Length and section points come from src/generated/timeline.json → public/audio/music.wav
import { readFileSync } from 'node:fs';
import { biquad, normalize, writeWav } from './wav.mjs';
const TL = JSON.parse(readFileSync(new URL('../src/generated/timeline.json', import.meta.url), 'utf8'));

const SR = 44100, BPM = 100, BEAT = 60 / BPM, BAR = BEAT * 4;
const LEN = TL.total / 30;
const CAFE = TL.cafe.from / 30, PHONE = TL.phone.from / 30;
const N = Math.floor(LEN * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// I–V–vi–IV in C (maj7 colours), one bar each.
const CHORDS = [
  { root: 48, notes: [60, 64, 67, 71] }, // Cmaj7
  { root: 43, notes: [59, 62, 67, 69] }, // G6
  { root: 45, notes: [60, 64, 67, 69] }, // Am7
  { root: 41, notes: [60, 65, 69, 72] }, // Fmaj7 (add9 feel)
];
const chordAt = (t) => CHORDS[Math.floor(t / BAR) % 4];
const END = LEN - 1.8; // last chord rings out over the end card

// Section gains over time (seconds) — matched to the edit.
const ramp = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + ((vb - va) * (t - a)) / (b - a); } return pts[pts.length - 1][1]; };
const padG = (t) => ramp(t, [[0, 0], [2.5, 0.8], [END, 0.8], [LEN, 0]]);
const arpG = (t) => ramp(t, [[0, 0], [CAFE - 0.2, 0], [CAFE + 0.4, 0.8], [END, 0.9], [END + 0.01, 0]]);
const drumG = (t) => ramp(t, [[0, 0], [PHONE - 0.1, 0], [PHONE, 1], [END - 0.1, 1], [END, 0]]);

function add(buf, i, v) { if (i >= 0 && i < N) buf[i] += v; }

// Pad: 3 detuned saws per note, slow attack, low-passed later.
const pad = new Float32Array(N);
for (let i = 0; i < N; i++) {
  const t = i / SR, tc = Math.min(t, END), ch = chordAt(tc), g = padG(t);
  if (g <= 0) continue;
  const barT = (tc % BAR) / BAR, env = Math.min(1, barT * 6) * (t > END ? Math.exp(-(t - END) * 1.2) : 1);
  let s = 0;
  for (const m of ch.notes) for (const d of [-0.07, 0, 0.06]) { const ph = (t * midi(m) * Math.pow(2, d / 12)) % 1; s += 2 * ph - 1; }
  pad[i] = (s / 12) * 0.35 * g * (0.6 + 0.4 * env);
}
const padF = biquad(biquad(pad, SR, 'lp', 1400, 0.6), SR, 'hp', 120);

// Pluck arp: 8th notes up the chord, sine+soft harmonic, exp decay, ping-pong dotted-8th delay.
const arp = new Float32Array(N);
const ARP = [0, 1, 2, 3, 2, 1, 2, 3];
for (let k = 0; k * BEAT / 2 < LEN; k++) {
  const t0 = (k * BEAT) / 2; if (arpG(t0) <= 0) continue;
  const ch = chordAt(t0), m = ch.notes[ARP[k % 8]] + 12, f = midi(m), g = arpG(t0) * (k % 2 ? 0.75 : 1);
  for (let j = 0; j < SR * 0.6; j++) {
    const t = j / SR, e = Math.exp(-t * 7) * Math.min(1, t * 400);
    add(arp, Math.floor(t0 * SR) + j, g * 0.16 * e * (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(4 * Math.PI * f * t)));
  }
}
const arpF = biquad(arp, SR, 'lp', 5000);

// Bass: sine + a touch of 2nd harmonic on beats 1 and 2.5.
const bass = new Float32Array(N);
for (let b = 0; b * BAR < LEN; b++) for (const off of [0, 1.5, 2.5]) {
  const t0 = b * BAR + off * BEAT; if (drumG(t0) <= 0) continue;
  const f = midi(chordAt(t0).root - 12 + 12), d = off === 0 ? 0.9 : 0.45;
  for (let j = 0; j < SR * d; j++) { const t = j / SR, e = Math.min(1, t * 200) * Math.exp(-t * 2.2);
    add(bass, Math.floor(t0 * SR) + j, 0.32 * e * (Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(4 * Math.PI * f * t))); }
}

// Drums: soft kick on 1 & 3, snap on 2 & 4, quiet 8th hats.
const kick = new Float32Array(N), snap = new Float32Array(N), hat = new Float32Array(N);
for (let k = 0; k * BEAT / 2 < LEN; k++) {
  const t0 = (k * BEAT) / 2, g = drumG(t0); if (g <= 0) continue;
  const i0 = Math.floor(t0 * SR), beat = k / 2;
  if (k % 4 === 0) { let ph = 0; for (let j = 0; j < SR * 0.35; j++) { const t = j / SR; ph += (2 * Math.PI * (45 + 75 * Math.exp(-t * 30))) / SR; add(kick, i0 + j, g * 0.55 * Math.sin(ph) * Math.exp(-t * 9)); } }
  if (k % 4 === 2) for (let j = 0; j < SR * 0.18; j++) { const t = j / SR; add(snap, i0 + j, g * 0.16 * (rnd() * 0.8 + 0.2 * Math.sin(2 * Math.PI * 190 * t)) * Math.exp(-t * 22)); }
  for (let j = 0; j < SR * 0.05; j++) add(hat, i0 + j, g * (beat % 1 ? 0.045 : 0.03) * rnd() * Math.exp(-(j / SR) * 90));
}
const snapF = biquad(snap, SR, 'hp', 900), hatF = biquad(hat, SR, 'hp', 7000);

// Mix: pad wide, arp ping-pong, rest centred.
const dly = Math.floor(BEAT * 0.75 * SR);
for (let i = 0; i < N; i++) {
  const aL = arpF[i] + (i >= dly ? 0.35 * arpF[i - dly] : 0), aR = arpF[i] + (i >= 2 * dly ? 0.25 * arpF[i - 2 * dly] : 0);
  const c = kick[i] + bass[i] + snapF[i] * 0.9;
  L[i] = padF[i] * 1.0 + aL * 0.9 + c + hatF[i] * 1.1;
  R[i] = padF[i] * 0.9 + aR * 0.9 + c + hatF[i] * 0.8;
  // gentle tape-ish saturation
  L[i] = Math.tanh(L[i] * 1.2) / 1.2; R[i] = Math.tanh(R[i] * 1.2) / 1.2;
}
const [nl, nr] = normalize([L, R], -3);
writeWav(new URL('../public/audio/music.wav', import.meta.url).pathname, SR, [nl, nr]);
console.log('music.wav', (N / SR).toFixed(2), 's');
