export type EngineId = 'webspeech' | 'elevenlabs' | 'google';

export interface TTSVoice {
  /** Stable id used to persist the user's choice. */
  id: string;
  name: string;
  lang: string;
  isHebrew: boolean;
  /** True when the voice runs on-device (works offline). */
  local: boolean;
  /** Natural / enhanced / neural voices sound far less robotic. */
  quality: 'high' | 'standard';
  /** The voice the app picks automatically when the user hasn't chosen one. */
  recommended: boolean;
}

/** Error codes engines reject with, so the UI can explain what went wrong. */
export type TTSErrorCode = 'no-start' | 'not-allowed' | 'unavailable' | 'failed';

export class TTSError extends Error {
  constructor(public code: TTSErrorCode, detail?: string) {
    super(detail ?? code);
  }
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
