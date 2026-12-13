// Generates all spoken audio for the promo.
//  - In-app lines: macOS Carmit (what the app really sounds like), studio-polished.
//  - Narrator: ElevenLabs takes saved in assets/narrator/<id>.mp3 (voice "Danit", eleven_v4,
//    generated once via the ElevenLabs connector, for this video only). Falls back to the
//    ElevenLabs API if ELEVENLABS_API_KEY is in .env, else to a Carmit placeholder.
// Writes public/vo/*.wav and src/generated/vo.json (durations in seconds).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { biquad, compress, normalize, readWav, room, trimSilence, writeWav } from './wav.mjs';

const root = new URL('..', import.meta.url).pathname;
const env = Object.fromEntries(
  (existsSync(root + '.env') ? readFileSync(root + '.env', 'utf8') : '')
    .split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && l.includes('='))
    .map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')]),
);
const KEY = process.env.ELEVENLABS_API_KEY || env.ELEVENLABS_API_KEY;

export const APP_LINES = { cafe: 'אפשר קפה הפוך?', toda: 'תודה רבה' };
export const NARRATOR = {
  n1: 'אבל יש לי מה להגיד.',
  n2: 'פשוט כותבים...',
  n3: 'הופכים את המסך, למי שמולך.',
  n4: 'ומשפטים מוכנים, בלחיצה אחת.',
  n5: 'חינם. בלי הרשמה. ועובד גם בלי אינטרנט.',
  n6: 'דַּבְּרִי. כותבים, והטלפון מדבר.',
  n7: 'נסו עכשיו, בחינם.',
};

const out = root + 'public/vo/';
const tmp = root + 'out/tmp-vo/';
mkdirSync(out, { recursive: true });
mkdirSync(tmp, { recursive: true });
mkdirSync(root + 'src/generated', { recursive: true });

const toWav = (src, dst) => execFileSync('afconvert', ['-f', 'WAVE', '-d', 'LEI16@44100', '-c', '1', src, dst]);
function sayCarmit(text, dst, rate) {
  execFileSync('say', ['-v', 'Carmit', '-r', String(rate), '-o', tmp + 'x.aiff', text]);
  toWav(tmp + 'x.aiff', dst);
}

/** Broadcast-style chain: clean lows, tame boxiness, add presence and air, compress, small room. */
function polishVoice(path, { wet = 0.08 } = {}) {
  const { sr, chans } = readWav(path);
  let x = trimSilence(chans[0], sr);
  x = biquad(x, sr, 'hp', 85);
  x = biquad(x, sr, 'lowshelf', 180, 0.7, 1.5);
  x = biquad(x, sr, 'peak', 380, 1.0, -2.5);
  x = biquad(x, sr, 'peak', 3200, 0.9, 3);
  x = biquad(x, sr, 'highshelf', 9000, 0.7, 2.5);
  x = compress(x, sr, { threshDb: -22, ratio: 3, makeupDb: 4 });
  const st = normalize(room(x, sr, wet, 0.45), -1.5);
  writeWav(path, sr, st);
  return st[0].length / sr;
}

async function eleven(text, dst) {
  let voice = process.env.ELEVENLABS_VOICE_ID || env.ELEVENLABS_VOICE_ID;
  if (!voice) {
    const r = await fetch('https://api.elevenlabs.io/v1/voices', { headers: { 'xi-api-key': KEY } });
    if (!r.ok) throw new Error(`voices: ${r.status} ${await r.text()}`);
    const { voices } = await r.json();
    const pref = ['Sarah', 'Jessica', 'Alice', 'Laura', 'Rachel'];
    const fem = voices.filter((v) => v.labels?.gender === 'female');
    voice = (pref.map((n) => fem.find((v) => v.name.startsWith(n))).find(Boolean) ?? fem[0] ?? voices[0]).voice_id;
    console.log('Narrator voice:', voices.find((v) => v.voice_id === voice)?.name, voice);
    env.ELEVENLABS_VOICE_ID = voice;
  }
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: 'eleven_v3', language_code: 'he', voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
  });
  if (!r.ok) throw new Error(`tts: ${r.status} ${await r.text()}`);
  writeFileSync(tmp + 'x.mp3', Buffer.from(await r.arrayBuffer()));
  toWav(tmp + 'x.mp3', dst);
}

const saved = (id) => root + 'assets/narrator/' + id + '.mp3';
const haveSaved = Object.keys(NARRATOR).every((id) => existsSync(saved(id)));
const manifest = { narrator: haveSaved ? 'elevenlabs-danit' : KEY ? 'elevenlabs' : 'carmit-placeholder', sec: {} };
for (const [id, text] of Object.entries(APP_LINES)) {
  sayCarmit(text, out + id + '.wav', 165);
  manifest.sec[id] = polishVoice(out + id + '.wav', { wet: 0.06 });
}
for (const [id, text] of Object.entries(NARRATOR)) {
  if (haveSaved) toWav(saved(id), out + id + '.wav');
  else if (KEY) await eleven(text, out + id + '.wav');
  else sayCarmit(text, out + id + '.wav', 172);
  manifest.sec[id] = polishVoice(out + id + '.wav', { wet: manifest.narrator === 'carmit-placeholder' ? 0.05 : 0.025 });
}
writeFileSync(root + 'src/generated/vo.json', JSON.stringify(manifest, null, 2));
rmSync(tmp, { recursive: true, force: true });
console.log(manifest);
