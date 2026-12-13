/**
 * Split text into speakable chunks. Chrome silently cuts utterances that run
 * longer than ~15s, so long text is split on sentence/clause boundaries.
 */
export function chunkForSpeech(text: string, max = 180): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= max) return [clean];

  const sentences = clean.match(/[^.!?。\n]+[.!?。]*\s*/g) ?? [clean];
  const chunks: string[] = [];
  let buf = '';
  const push = (s: string) => {
    const t = s.trim();
    if (t) chunks.push(t);
  };

  for (const s of sentences) {
    if ((buf + s).length <= max) {
      buf += s;
      continue;
    }
    push(buf);
    buf = '';
    if (s.length <= max) {
      buf = s;
      continue;
    }
    // Very long sentence: split on commas, then on words.
    let part = '';
    for (const word of s.split(/(?<=[,،;:])\s+|\s+/)) {
      if ((part + ' ' + word).length > max) {
        push(part);
        part = word;
      } else {
        part = part ? part + ' ' + word : word;
      }
    }
    buf = part;
  }
  push(buf);
  return chunks;
}

/** Fast stable hash (FNV-1a) — used as a cache key for generated audio in Phase 2. */
export function hashText(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
