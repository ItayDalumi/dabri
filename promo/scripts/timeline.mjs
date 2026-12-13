// Builds the edit's timeline (frames @30fps) from the generated voice durations, so scenes
// stretch to fit whichever narrator voice was generated. Writes src/generated/timeline.json.
import { readFileSync, writeFileSync } from 'node:fs';

const FPS = 30;
const vo = JSON.parse(readFileSync(new URL('../src/generated/vo.json', import.meta.url), 'utf8')).sec;
// Durations include ~0.45s of room tail; schedule on the dry part.
const d = (id) => Math.ceil(Math.max(0.3, vo[id] - 0.35) * FPS);

const t = {};
t.intro = { from: 0, dur: 90 };
t.n1 = 100;
t.cafe = { from: 90, dur: Math.max(90, t.n1 + d('n1') + 10 - 90) };

const P = t.cafe.from + t.cafe.dur; // phone scene start (global)
const p = {}; // local to phone scene
p.n2 = 8;
p.typeStart = 22;
p.perChar = 5;
const typeEnd = p.typeStart + 14 * p.perChar;
p.typeEnd = Math.max(typeEnd, p.n2 + d('n2'));
p.pulse = [p.typeEnd + 8, p.typeEnd + 32];
p.speakTap = p.pulse[1] + 2;
p.cafeVoice = p.speakTap + 2;
p.speak = [p.cafeVoice, p.cafeVoice + d('cafe') + 4];
p.flipTap = p.speak[1] + 14;
p.textFlip = [p.flipTap + 2, p.flipTap + 11];
p.whoosh = p.flipTap + 10;
p.phoneRot = [p.flipTap + 14, p.flipTap + 42];
p.n3 = p.flipTap + 12;
const backAt = Math.max(p.flipTap + 70, p.n3 + d('n3') + 6);
p.back = [backAt, backAt + 18];
p.n4 = p.back[1] + 2;
p.scrollOut = [p.back[1] + 6, p.back[1] + 38];
p.scrollBack = [p.scrollOut[1] + 6, p.scrollOut[1] + 26];
p.phraseTap = Math.max(p.scrollBack[1] + 6, p.n4 + d('n4') + 4);
p.todaVoice = p.phraseTap + 2;
p.speak2 = [p.todaVoice, p.todaVoice + d('toda') + 4];
p.exit = [p.speak2[1] + 8, p.speak2[1] + 28];
p.end = p.exit[1] + 3;
t.phone = { from: P, dur: p.end, local: p };

const B = P + p.end - 9;
const n5 = d('n5');
// Pop each badge on its word: «חינם» · «בלי הרשמה» · «ועובד גם בלי אינטרנט».
const w5 = JSON.parse(readFileSync(new URL('../src/generated/words.json', import.meta.url), 'utf8')).n5;
t.badges = { from: B, dur: Math.max(90, 6 + n5 + 16), n5: 6, pops: [0, 1, 3].map((i) => 6 + Math.round(w5[i] * FPS)) };

const O = B + t.badges.dur - 4;
t.outro = { from: O, dur: Math.max(60, 8 + d('n6') + 10), n6: 8 };

const C = O + t.outro.dur;
t.cta = { from: C, dur: Math.max(84, 6 + d('n7') + 40), n7: 6 };
t.total = C + t.cta.dur;

// Voice intervals (global frames) — used to duck the music.
t.voice = [
  [t.n1, t.n1 + d('n1')],
  [P + p.n2, P + p.n2 + d('n2')],
  [P + p.speak[0], P + p.speak[1]],
  [P + p.n3, P + p.n3 + d('n3')],
  [P + p.n4, P + p.n4 + d('n4')],
  [P + p.speak2[0], P + p.speak2[1]],
  [B + t.badges.n5, B + t.badges.n5 + n5],
  [O + t.outro.n6, O + t.outro.n6 + d('n6')],
  [C + t.cta.n7, C + t.cta.n7 + d('n7')],
];

writeFileSync(new URL('../src/generated/timeline.json', import.meta.url), JSON.stringify(t, null, 2));
console.log(`total ${t.total} frames = ${(t.total / FPS).toFixed(2)}s`);
