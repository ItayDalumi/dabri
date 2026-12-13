import type { EngineId, SpeakOptions, TTSEngine, TTSStatus, TTSVoice } from './types';
import { WebSpeechEngine } from './webSpeechEngine';

type Listener = () => void;

/**
 * Single entry point for speech. UI code calls `ttsService.speak(text)` and
 * subscribes to status; which engine actually produces audio is an internal
 * detail. Phase 2: `ttsService.register(new CloudEngine(...))` +
 * `setEngine('elevenlabs')` with automatic fallback to on-device voices.
 */
class TTSService {
  private engines = new Map<EngineId, TTSEngine>();
  private activeId: EngineId = 'webspeech';
  private status: TTSStatus = 'idle';
  private listeners = new Set<Listener>();
  private session = 0;
  private options: SpeakOptions = { rate: 1, pitch: 1, voiceId: null };

  register(engine: TTSEngine) {
    this.engines.set(engine.id, engine);
  }

  setEngine(id: EngineId) {
    if (!this.engines.has(id)) throw new Error(`Unknown TTS engine: ${id}`);
    this.stop();
    this.activeId = id;
  }

  get engine(): TTSEngine {
    return this.engines.get(this.activeId)!;
  }

  isAvailable() {
    return this.engine.isAvailable();
  }

  setOptions(opts: Partial<SpeakOptions>) {
    this.options = { ...this.options, ...opts };
  }

  getVoices(): Promise<TTSVoice[]> {
    return this.engine.getVoices();
  }

  getStatus = (): TTSStatus => this.status;

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };

  private setStatus(s: TTSStatus) {
    if (s === this.status) return;
    this.status = s;
    this.listeners.forEach((l) => l());
  }

  async speak(text: string, overrides?: Partial<SpeakOptions>): Promise<void> {
    if (!text.trim()) return;
    const session = ++this.session;
    this.setStatus('speaking');
    try {
      await this.engine.speak(text, { ...this.options, ...overrides });
    } finally {
      if (session === this.session) this.setStatus('idle');
    }
  }

  stop() {
    this.session++;
    this.engine.stop();
    this.setStatus('idle');
  }
}

export const ttsService = new TTSService();
ttsService.register(new WebSpeechEngine());
