import { useSyncExternalStore } from 'react';
import { createStore } from './storage';

export interface Phrase {
  id: string;
  text: string;
}

const seed = [
  'היי, אני לא יכול/ה לדבר, אשמח לתקשר בכתב',
  'תודה רבה',
  'כן',
  'לא',
  'רגע אחד בבקשה',
  'אפשר בבקשה…',
  'אפשר את החשבון?',
  'סליחה, לא שמעתי. אפשר לכתוב לי?',
  'אני צריך/ה עזרה',
];

const uid = () => (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));

export const phrasesStore = createStore<Phrase[]>(
  'phrases',
  seed.map((text) => ({ id: uid(), text })),
);

export const phrases = {
  add(text: string) {
    const t = text.trim();
    if (t) phrasesStore.set((list) => [...list, { id: uid(), text: t }]);
  },
  update(id: string, text: string) {
    const t = text.trim();
    if (t) phrasesStore.set((list) => list.map((p) => (p.id === id ? { ...p, text: t } : p)));
  },
  remove(id: string) {
    phrasesStore.set((list) => list.filter((p) => p.id !== id));
  },
  move(id: string, delta: -1 | 1) {
    phrasesStore.set((list) => {
      const i = list.findIndex((p) => p.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= list.length) return list;
      const next = [...list];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  },
};

export function usePhrases(): Phrase[] {
  return useSyncExternalStore(phrasesStore.subscribe, phrasesStore.get);
}
