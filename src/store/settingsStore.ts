import { useSyncExternalStore } from 'react';
import { createStore } from './storage';

export interface Settings {
  theme: 'dark' | 'light';
  flipped: boolean;
  rate: number;
  pitch: number;
  voiceId: string | null;
  /** What tapping a quick phrase does. */
  phraseTap: 'fill' | 'speak';
  hideNoVoiceBanner: boolean;
}

const defaults: Settings = {
  theme: 'dark',
  flipped: false,
  rate: 1,
  pitch: 1,
  voiceId: null,
  phraseTap: 'fill',
  hideNoVoiceBanner: false,
};

export const settingsStore = createStore<Settings>('settings', defaults, (s) => ({ ...defaults, ...s }));

export const updateSettings = (patch: Partial<Settings>) => settingsStore.set((s) => ({ ...s, ...patch }));

export function useSettings(): Settings {
  return useSyncExternalStore(settingsStore.subscribe, settingsStore.get);
}
