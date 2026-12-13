import { useEffect, useState, useSyncExternalStore } from 'react';
import { ttsService } from '../tts/ttsService';
import type { TTSVoice } from '../tts/types';

export function useTTSStatus() {
  return useSyncExternalStore(ttsService.subscribe, ttsService.getStatus);
}

export function useVoices() {
  const [voices, setVoices] = useState<TTSVoice[] | null>(null);
  useEffect(() => {
    let alive = true;
    const load = () => ttsService.getVoices().then((v) => alive && setVoices(v));
    load();
    // Voice packs can be installed while the app is open.
    window.speechSynthesis?.addEventListener?.('voiceschanged', load);
    return () => {
      alive = false;
      window.speechSynthesis?.removeEventListener?.('voiceschanged', load);
    };
  }, []);
  return voices;
}
