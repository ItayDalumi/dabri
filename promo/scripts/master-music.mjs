// Fits an ElevenLabs music take (assets/music/<take>.mp3) to the edit:
// stereo 44.1k, loudness-matched, trimmed to the video length with a fade-out → public/audio/music.wav
// Usage: node scripts/master-music.mjs <take-name>
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readWav, writeWav } from './wav.mjs';

const root = new URL('..', import.meta.url).pathname;
const take = process.argv[2];
const TL = JSON.parse(readFileSync(root + 'src/generated/timeline.json', 'utf8'));
const LEN = TL.total / 30;
const tmp = root + 'out/music-tmp.wav';
execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', '-c', '2', `${root}assets/music/${take}.mp3`, tmp]);
const { sr, chans } = readWav(tmp);
const n = Math.floor(LEN * sr);
let sum = 0, cnt = 0;
for (const c of chans) for (let i = 0; i < Math.min(n, c.length); i++) { sum += c[i] * c[i]; cnt++; }
const rmsDb = 10 * Math.log10(sum / cnt);
const g = Math.pow(10, (-18 - rmsDb) / 20); // match to -18 dBFS RMS
const fade = 1.6 * sr;
const out = chans.map((c) => {
  const y = new Float32Array(n);
  for (let i = 0; i < n; i++) y[i] = (i < c.length ? c[i] : 0) * g * Math.min(1, (n - i) / fade);
  return y;
});
writeWav(root + 'public/audio/music.wav', sr, out);
console.log(`${take}: source ${(chans[0].length / sr).toFixed(1)}s, rms ${rmsDb.toFixed(1)} dB → fitted to ${LEN.toFixed(1)}s`);
