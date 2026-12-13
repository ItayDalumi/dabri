import { useCallback, useEffect, useRef, useState } from 'react';
import { NoHebrewVoiceBanner } from './components/NoHebrewVoiceBanner';
import { PhrasesBar } from './components/PhrasesBar';
import { PhrasesEditor } from './components/PhrasesEditor';
import { ProModal } from './components/ProModal';
import { SettingsSheet } from './components/SettingsSheet';
import { SpeakBar } from './components/SpeakBar';
import { StoryCanvas, type StoryCanvasHandle } from './components/StoryCanvas';
import { TopBar } from './components/TopBar';
import { useTTSStatus, useVoices } from './hooks/useTTS';
import { useWakeLock } from './hooks/useWakeLock';
import { usePhrases, type Phrase } from './store/phrasesStore';
import { updateSettings, useSettings } from './store/settingsStore';
import { ttsService } from './tts/ttsService';

type Panel = 'settings' | 'phrases' | 'pro' | null;

const isOpenEnded = (t: string) => /(…|\.\.\.)\s*$/.test(t);

export default function App() {
  const settings = useSettings();
  const phraseList = usePhrases();
  const status = useTTSStatus();
  const voices = useVoices();
  const [text, setText] = useState('');
  const [panel, setPanel] = useState<Panel>(null);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<StoryCanvasHandle>(null);
  const supported = ttsService.isAvailable();

  useWakeLock();

  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#000000' : '#ffffff');
  }, [settings.theme]);

  useEffect(() => {
    ttsService.setOptions({ rate: settings.rate, pitch: settings.pitch, voiceId: settings.voiceId });
  }, [settings.rate, settings.pitch, settings.voiceId]);

  const speak = useCallback((t: string) => {
    setError(null);
    ttsService.speak(t).catch(() => setError('ההשמעה נכשלה. נסו שוב או בחרו קול אחר בהגדרות.'));
  }, []);

  const stop = useCallback(() => ttsService.stop(), []);

  const clear = () => {
    stop();
    setText('');
    canvasRef.current?.focusEnd();
  };

  const pickPhrase = (p: Phrase) => {
    if (isOpenEnded(p.text)) {
      setText(p.text.replace(/(…|\.\.\.)\s*$/, ' '));
      requestAnimationFrame(() => canvasRef.current?.focusEnd());
      return;
    }
    setText(p.text);
    if (settings.phraseTap === 'speak') speak(p.text);
  };

  // Ctrl/Cmd+Enter speaks, Esc stops (when no sheet is open).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (panel) return;
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        speak(text);
      } else if (e.key === 'Escape' && ttsService.getStatus() === 'speaking') {
        stop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [panel, speak, stop, text]);

  const noHebrew = supported && voices !== null && !voices.some((v) => v.isHebrew) && !settings.hideNoVoiceBanner;

  return (
    <div className="mx-auto flex h-dvh max-w-3xl flex-col">
      <TopBar
        theme={settings.theme}
        flipped={settings.flipped}
        onFlip={() => updateSettings({ flipped: !settings.flipped })}
        onTheme={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
        onSettings={() => setPanel('settings')}
        onPro={() => setPanel('pro')}
      />
      {noHebrew && <NoHebrewVoiceBanner onDismiss={() => updateSettings({ hideNoVoiceBanner: true })} />}

      <StoryCanvas ref={canvasRef} value={text} onChange={setText} onClear={clear} flipped={settings.flipped} />

      {error && (
        <p role="alert" className="mx-3 mb-2 rounded-xl bg-surface px-3 py-2 text-danger">
          {error}
        </p>
      )}
      <PhrasesBar phrases={phraseList} onPick={pickPhrase} onEdit={() => setPanel('phrases')} />
      <SpeakBar
        speaking={status === 'speaking'}
        disabled={!text.trim()}
        unsupported={!supported}
        onSpeak={() => speak(text)}
        onStop={stop}
      />

      <SettingsSheet open={panel === 'settings'} onClose={() => setPanel(null)} settings={settings} />
      <PhrasesEditor open={panel === 'phrases'} onClose={() => setPanel(null)} phrases={phraseList} />
      <ProModal open={panel === 'pro'} onClose={() => setPanel(null)} />
    </div>
  );
}
