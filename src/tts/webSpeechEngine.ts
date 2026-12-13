import { chunkForSpeech } from '../lib/text';
import type { SpeakOptions, TTSEngine, TTSVoice } from './types';

const isHebrewLang = (lang: string) => /^(he|iw)\b/i.test(lang.replace('_', '-'));

/** On-device voices via the browser's Web Speech API. Free, works offline. */
export class WebSpeechEngine implements TTSEngine {
  readonly id = 'webspeech' as const;
  private voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;
  private cached: SpeechSynthesisVoice[] = [];
  /** Incremented on every speak/stop so stale chunk queues abort. */
  private token = 0;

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

  async getVoices(): Promise<TTSVoice[]> {
    const voices = await this.loadVoices();
    return voices
      .map((v) => ({
        id: v.voiceURI,
        name: v.name,
        lang: v.lang,
        isHebrew: isHebrewLang(v.lang),
        local: v.localService,
      }))
      .sort((a, b) => Number(b.isHebrew) - Number(a.isHebrew) || a.name.localeCompare(b.name, 'he'));
  }

  private pickVoice(voiceId?: string | null): SpeechSynthesisVoice | null {
    const voices = this.cached.length ? this.cached : (this.synth?.getVoices() ?? []);
    if (voiceId) {
      const chosen = voices.find((v) => v.voiceURI === voiceId);
      if (chosen) return chosen;
    }
    return (
      voices.find((v) => v.lang === 'he-IL' && v.localService) ??
      voices.find((v) => v.lang.replace('_', '-') === 'he-IL') ??
      voices.find((v) => isHebrewLang(v.lang)) ??
      null
    );
  }

  speak(text: string, opts: SpeakOptions): Promise<void> {
    const synth = this.synth;
    if (!synth) return Promise.reject(new Error('speechSynthesis unavailable'));
    const chunks = chunkForSpeech(text);
    if (!chunks.length) return Promise.resolve();

    // Must stay synchronous up to the first synth.speak() — iOS only allows
    // speech started directly inside a user gesture.
    synth.cancel();
    const token = ++this.token;
    const voice = this.pickVoice(opts.voiceId);

    return new Promise<void>((resolve, reject) => {
      let i = 0;
      const next = () => {
        if (token !== this.token) return resolve(); // stopped or superseded
        if (i >= chunks.length) return resolve();
        const u = new SpeechSynthesisUtterance(chunks[i++]);
        u.lang = voice?.lang ?? 'he-IL';
        if (voice) u.voice = voice;
        u.rate = opts.rate;
        u.pitch = opts.pitch;
        u.onend = next;
        u.onerror = (e) => {
          if (token !== this.token || e.error === 'interrupted' || e.error === 'canceled') return resolve();
          reject(new Error(e.error));
        };
        synth.speak(u);
      };
      next();
    });
  }

  stop(): void {
    this.token++;
    this.synth?.cancel();
  }
}
