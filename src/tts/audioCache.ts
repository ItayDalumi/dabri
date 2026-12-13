/**
 * Phase 2 — client-side cache for AI-generated audio (IndexedDB).
 *
 * When a Pro user plays a phrase, the cloud engine will:
 *   1. key = hashText(`${voiceId}:${rate}:${text}`)
 *   2. `await audioCache.get(key)` → play the Blob if present (0 API credits)
 *   3. otherwise fetch from the edge proxy, `audioCache.put(key, blob)`, play.
 *
 * The MVP ships a no-op implementation so engines can depend on the
 * interface today.
 */
export interface AudioCache {
  get(key: string): Promise<Blob | null>;
  put(key: string, audio: Blob): Promise<void>;
  clear(): Promise<void>;
}

export const audioCache: AudioCache = {
  async get() {
    return null;
  },
  async put() {},
  async clear() {},
};
