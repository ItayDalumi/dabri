import { chunkForSpeech } from '../lib/text';
import { TTSError, type SpeakOptions, type TTSEngine, type TTSVoice } from './types';

const isHebrewLang = (lang: string) => /^(he|iw)\b/i.test(lang.replace('_', '-'));
const HIGH_QUALITY = /premium|enhanced|neural|natural|online|wavenet|siri|משופר|פרימיום/i;

const isHighQuality = (v: SpeechSynthesisVoice) => HIGH_QUALITY.test(v.name) || HIGH_QUALITY.test(v.voiceURI);

/** Higher = better default. Hebrew first, then natural-sounding, then reachable. */
function score(v: SpeechSynthesisVoice): number {
  let s = isHebrewLang(v.lang) ? 1000 : 0;
  if (isHighQuality(v)) s += 100;
  if (!v.localService) s += navigator.onLine ? 10 : -500; // cloud voices fail offline
  if (v.default) s += 1;
  return s;
}

/** How long to wait for audio to actually start before reporting silence. */
const START_TIMEOUT_MS = 3500;

/** On-device voices via the browser's Web Speech API. Free, works offline. */
export class WebSpeechEngine implements TTSEngine {
  readonly id = 'webspeech' as const;
  private voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;
  private cached: SpeechSynthesisVoice[] = [];
  /** Incremented on every speak/stop so stale chunk queues abort. */
  private token = 0;
  /** Chrome garbage-collects in-flight utterances (onend never fires) unless referenced. */
  current: SpeechSynthesisUtterance | null = null;
  private watchdog: ReturnType<typeof setTimeout> | undefined;
  /** When cancel() last ran — Chrome drops an utterance queued within ~100ms of it. */
  private lastCancel = -Infinity;

  private get synth(): SpeechSynthesis | null {
    return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
  }

  isAvailable(): boolean {
    return this.synth !== null && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  private loadVoices(): Promise<SpeechSynthesisVoice[]> {
    const synth = this.synth;
    if (!synth) return Promise.resolve([]);
    const now = synth.getVoices();
    if (now.length) {
      this.cached = now;
      return Promise.resolve(now);
    }
    if (!this.voicesPromise) {
      this.voicesPromise = new Promise((resolve) => {
        const done = () => {
          synth.removeEventListener('voiceschanged', done);
          this.cached = synth.getVoices();
          this.voicesPromise = null;
          resolve(this.cached);
        };
        synth.addEventListener('voiceschanged', done);
        // Some browsers never fire voiceschanged.
        setTimeout(done, 1500);
      });
    }
    return this.voicesPromise;
  }

  private bestVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
    const hebrew = voices.filter((v) => isHebrewLang(v.lang));
    if (!hebrew.length) return null;
    return hebrew.reduce((a, b) => (score(b) > score(a) ? b : a));
  }

  async getVoices(): Promise<TTSVoice[]> {
    const voices = await this.loadVoices();
    const best = this.bestVoice(voices);
    return [...voices]
      .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name, 'he'))
      .map((v) => ({
        id: v.voiceURI,
        name: v.name.replace(/\s*\((Enhanced|Premium|משופר|פרימיום)\)/i, ''),
        lang: v.lang,
        isHebrew: isHebrewLang(v.lang),
        local: v.localService,
        quality: isHighQuality(v) ? 'high' : 'standard',
        recommended: v === best,
      }));
  }

  private pickVoice(voiceId?: string | null): SpeechSynthesisVoice | null {
    const synth = this.synth;
    const voices = synth?.getVoices().length ? synth.getVoices() : this.cached;
    if (voiceId) {
      const chosen = voices.find((v) => v.voiceURI === voiceId);
      if (chosen) return chosen;
    }
    return this.bestVoice(voices);
  }

  speak(text: string, opts: SpeakOptions): Promise<void> {
    const synth = this.synth;
    if (!synth) return Promise.reject(new TTSError('unavailable'));
    const chunks = chunkForSpeech(text);
    if (!chunks.length) return Promise.resolve();

    clearTimeout(this.watchdog);
    const token = ++this.token;
    const voice = this.pickVoice(opts.voiceId);
    // Chrome/Android silently drop an utterance queued right after cancel(),
    // so only cancel when something is playing, and leave a short gap after any cancel.
    const busy = synth.speaking || synth.pending;
    if (busy) this.cancel(synth);
    const needsGap = performance.now() - this.lastCancel < 250;
    // Chrome can get stuck "paused" (e.g. after the tab was backgrounded).
    synth.resume();

    return new Promise<void>((resolve, reject) => {
      let i = 0;
      let started = false;

      const fail = (err: TTSError) => {
        if (token !== this.token) return resolve();
        this.stop();
        reject(err);
      };

      const next = () => {
        if (token !== this.token || i >= chunks.length) {
          clearTimeout(this.watchdog);
          return resolve();
        }
        const u = new SpeechSynthesisUtterance(chunks[i++]);
        u.lang = voice?.lang.replace('_', '-') ?? 'he-IL';
        if (voice) u.voice = voice;
        u.rate = opts.rate;
        u.pitch = opts.pitch;
        u.onstart = () => {
          started = true;
        };
        u.onend = () => {
          started = true;
          next();
        };
        u.onerror = (e) => {
          if (token !== this.token || e.error === 'interrupted' || e.error === 'canceled') return resolve();
          fail(new TTSError(e.error === 'not-allowed' ? 'not-allowed' : 'failed', e.error));
        };
        this.current = u;
        synth.speak(u);
      };

      const begin = () => {
        // iOS: must run inside the tap handler (synchronously) — see below.
        next();
        this.watchdog = setTimeout(() => {
          if (!started && !synth.speaking) fail(new TTSError('no-start'));
        }, START_TIMEOUT_MS);
      };

      if (needsGap) setTimeout(begin, 120);
      else begin();
    });
  }

  stop(): void {
    this.token++;
    clearTimeout(this.watchdog);
    this.current = null;
    if (this.synth) this.cancel(this.synth);
  }

  private cancel(synth: SpeechSynthesis) {
    synth.cancel();
    this.lastCancel = performance.now();
  }
}
