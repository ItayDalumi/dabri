// Tiny WAV helpers (16-bit PCM) + a few DSP building blocks for the promo audio.
import { readFileSync, writeFileSync } from 'node:fs';

export function readWav(path) {
  const b = readFileSync(path);
  let p = 12, fmt, data;
  while (p < b.length) {
    const id = b.toString('ascii', p, p + 4), size = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') data = b.subarray(p + 8, p + 8 + size);
    p += 8 + size + (size % 2);
  }
  if (fmt.bits !== 16) throw new Error(`${path}: expected 16-bit`);
  const n = data.length / 2 / fmt.ch, chans = Array.from({ length: fmt.ch }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < fmt.ch; c++) chans[c][i] = data.readInt16LE((i * fmt.ch + c) * 2) / 32768;
  return { sr: fmt.sr, chans };
}

export function writeWav(path, sr, chans) {
  const ch = chans.length, n = chans[0].length, buf = Buffer.alloc(44 + n * ch * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * ch * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(ch, 22);
  buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * ch * 2, 28); buf.writeUInt16LE(ch * 2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * ch * 2, 40);
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++)
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chans[c][i])) * 32767), 44 + (i * ch + c) * 2);
  writeFileSync(path, buf);
}

/** RBJ biquad. type: hp | lp | peak | highshelf | lowshelf */
export function biquad(x, sr, type, f0, q = 0.707, gainDb = 0) {
  const A = Math.pow(10, gainDb / 40), w = (2 * Math.PI * f0) / sr, cw = Math.cos(w), sw = Math.sin(w), al = sw / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (type === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = b0; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
  else if (type === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = b0; a0 = 1 + al; a1 = -2 * cw; a2 = 1 - al; }
  else if (type === 'peak') { b0 = 1 + al * A; b1 = -2 * cw; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * cw; a2 = 1 - al / A; }
  else {
    const s = 2 * Math.sqrt(A) * al, hs = type === 'highshelf';
    const sg = hs ? 1 : -1;
    b0 = A * ((A + 1) + sg * (A - 1) * cw + s); b1 = -2 * sg * A * ((A - 1) + sg * (A + 1) * cw); b2 = A * ((A + 1) + sg * (A - 1) * cw - s);
    a0 = (A + 1) - sg * (A - 1) * cw + s; a1 = 2 * sg * ((A - 1) - sg * (A + 1) * cw); a2 = (A + 1) - sg * (A - 1) * cw - s;
  }
  const y = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}

/** Feed-forward compressor with makeup gain. */
export function compress(x, sr, { threshDb = -20, ratio = 3, attack = 0.005, release = 0.12, makeupDb = 0 } = {}) {
  const at = Math.exp(-1 / (attack * sr)), rt = Math.exp(-1 / (release * sr)), mk = Math.pow(10, makeupDb / 20);
  let env = 0; const y = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const a = Math.abs(x[i]); env = a > env ? at * env + (1 - at) * a : rt * env + (1 - rt) * a;
    const db = 20 * Math.log10(env + 1e-9), over = db - threshDb;
    const g = over > 0 ? Math.pow(10, (-over * (1 - 1 / ratio)) / 20) : 1;
    y[i] = x[i] * g * mk;
  }
  return y;
}

/** Small Schroeder room; returns stereo [L, R] with `wet` mix. */
export function room(x, sr, wet = 0.12, tail = 0.6) {
  const out = [new Float32Array(x.length + Math.floor(tail * sr)), new Float32Array(x.length + Math.floor(tail * sr))];
  const combs = [[1116, 1188, 1277, 1356], [1139, 1211, 1300, 1379]];
  for (let c = 0; c < 2; c++) {
    const N = out[c].length, acc = new Float32Array(N);
    for (const d0 of combs[c]) {
      const d = Math.floor((d0 * sr) / 44100), buf = new Float32Array(d); let k = 0, lp = 0;
      for (let i = 0; i < N; i++) {
        const o = buf[k]; lp = o * 0.7 + lp * 0.3;
        buf[k] = (i < x.length ? x[i] : 0) + lp * 0.78; k = (k + 1) % d; acc[i] += o / 4;
      }
    }
    for (let i = 0; i < N; i++) out[c][i] = (i < x.length ? x[i] : 0) * (1 - wet) + acc[i] * wet;
  }
  return out;
}

export function normalize(chans, peakDb = -1) {
  let m = 0; for (const c of chans) for (const v of c) m = Math.max(m, Math.abs(v));
  const g = Math.pow(10, peakDb / 20) / (m || 1);
  return chans.map((c) => c.map((v) => v * g));
}

export function trimSilence(x, sr, thresh = 0.01, padMs = 40) {
  let s = 0, e = x.length - 1;
  while (s < x.length && Math.abs(x[s]) < thresh) s++;
  while (e > s && Math.abs(x[e]) < thresh) e--;
  const pad = Math.floor((padMs / 1000) * sr);
  return x.slice(Math.max(0, s - pad), Math.min(x.length, e + pad));
}
