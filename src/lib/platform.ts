const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
export const isApple = /iPhone|iPad|iPod|Macintosh/.test(ua);
export const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && typeof document !== 'undefined' && 'ontouchend' in document);
export const isAndroid = /Android/.test(ua);

/** Where to install a (better) Hebrew voice on this device. */
export function voiceInstallSteps(): string {
  if (isIOS) return 'הגדרות ← נגישות ← תוכן מוקרא ← קולות ← עברית ← כרמית (משופר).';
  if (isApple) return 'הגדרות המערכת ← נגישות ← תוכן מוקרא ← קול המערכת ← ניהול קולות ← עברית ← כרמית (משופר).';
  if (isAndroid) return 'הגדרות ← נגישות ← המרת טקסט לדיבור ← מנוע Google ← התקנת נתוני קול ← עברית.';
  return 'בדפדפן Edge יש קולות עבריים טבעיים (חילה, אבְרי). אפשר גם להתקין קול עברי בהגדרות הדיבור של המערכת.';
}
