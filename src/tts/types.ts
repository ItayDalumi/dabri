export type EngineId = 'webspeech' | 'elevenlabs' | 'google';

export interface TTSVoice {
  /** Stable id used to persist the user's choice. */
  id: string;
  name: string;
  lang: string;
  isHebrew: boolean;
  /** True when the voice runs on-device (works offline). */
  local: boolean;
}

export interface SpeakOptions {
  /** 0.5 – 2, 1 = normal */
  rate: number;
  /** 0.5 – 2, 1 = normal */
  pitch: number;
  voiceId?: string | null;
}

export type TTSStatus = 'idle' | 'speaking';

/**
 * Every voice backend implements this. The UI never talks to an engine
 * directly — only to `ttsService`. Phase 2 adds a cloud engine (ElevenLabs /
 * Google via an edge proxy) that implements the same contract.
 */
export interface TTSEngine {
  readonly id: EngineId;
  isAvailable(): boolean;
  getVoices(): Promise<TTSVoice[]>;
  /** Resolves when playback ends or is stopped; rejects on engine error. */
  speak(text: string, opts: SpeakOptions): Promise<void>;
  stop(): void;
}
