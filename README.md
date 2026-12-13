# דברי (Dabri) — Hebrew AAC / text-to-speech PWA

Type → show the screen → speak it out loud. Built for non-verbal adults, Hebrew-first (RTL), works offline, no backend.

## Run
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build into dist/ (with service worker)
npm run preview    # serve dist/ on http://localhost:4173 (test PWA/offline here)
npm run icons      # regenerate PNG icons from public/icons/favicon.svg
```

## Deploy (all free)
- **Vercel / Netlify:** import the repo, build `npm run build`, output `dist`.
- **GitHub Pages:** build with `BASE=/<repo-name>/ npm run build` and publish `dist/`.

HTTPS is required for install + service worker (all three hosts provide it).

## Architecture
```
src/
  tts/            voice layer — the only place that knows how audio is produced
    types.ts        TTSEngine interface
    webSpeechEngine.ts  on-device voices (Web Speech API), chunking, he-IL voice pick
    ttsService.ts   facade the UI uses: speak / stop / subscribe / setEngine
    audioCache.ts   Phase 2 IndexedDB audio cache (no-op stub today)
  store/          localStorage-backed stores (settings, quick phrases)
  hooks/          useAutoFitText, useTTS, useWakeLock
  components/     TopBar, StoryCanvas, PhrasesBar, SpeakBar, sheets
```

### Adding a cloud voice (Phase 2)
1. Create `src/tts/cloudEngine.ts` implementing `TTSEngine`: `speak()` hashes the text (`hashText`), checks `audioCache`, otherwise `fetch`es MP3 from your edge function (which verifies the subscription + monthly character quota and holds the ElevenLabs/Google key), stores the blob, and plays it with `<audio>`.
2. `ttsService.register(new CloudEngine())` and `ttsService.setEngine('elevenlabs')` for Pro users; fall back to `'webspeech'` on error or offline.
No UI changes are needed.

## Notes on device voices
- iOS/macOS: Hebrew voice "Carmit" — Settings → Accessibility → Spoken Content → Voices → Hebrew.
- Android: Google Text-to-Speech → install Hebrew voice data.
- The app shows these instructions automatically when no Hebrew voice is found.
