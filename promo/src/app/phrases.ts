import { measureText } from '@remotion/layout-utils';
import { FONT } from '../theme';

// Default phrases, from the app's src/store/phrasesStore.ts
export const PHRASES = [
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

export const CHIP_MAX = 292; // max-w-[75vw] on a 390px phone
export const EDIT_CHIP_W = 14 + 18 + 6 + 30 + 14 + 2; // padding + icon + gap + "עריכה" + border
const GAP = 8;

export function chipWidth(text: string) {
  const w = measureText({ text, fontFamily: FONT, fontSize: 15, fontWeight: '500' }).width;
  return Math.min(CHIP_MAX, Math.ceil(w) + 32 + 2);
}

/** Distance from the row's start (right edge, RTL) to the far edge of phrase i. */
export function offsetToEnd(i: number) {
  let x = 12 + EDIT_CHIP_W + GAP; // px-3 + edit chip
  for (let k = 0; k <= i; k++) x += chipWidth(PHRASES[k]) + (k < i ? GAP : 0);
  return x;
}
