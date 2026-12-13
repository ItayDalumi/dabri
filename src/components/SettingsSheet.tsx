import { Check, ChevronDown, Lightbulb, Play } from 'lucide-react';
import { useVoices } from '../hooks/useTTS';
import { voiceInstallSteps } from '../lib/platform';
import { updateSettings, type Settings } from '../store/settingsStore';
import { ttsService } from '../tts/ttsService';
import type { TTSVoice } from '../tts/types';
import { Sheet } from './Sheet';

interface Props {
  open: boolean;
  onClose: () => void;
  settings: Settings;
}

const SAMPLE = 'שלום, ככה נשמע הקול שלי.';

function SectionTitle({ children }: { children: string }) {
  return <h3 className="mb-3 text-sm font-semibold tracking-wide text-muted">{children}</h3>;
}

function Slider(props: { id: string; label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <label htmlFor={props.id} className="text-base font-semibold">
          {props.label}
        </label>
        <output htmlFor={props.id} className="tabular-nums text-muted">
          <bdi>{props.value.toFixed(1)}×</bdi>
        </output>
      </div>
      <input
        id={props.id}
        type="range"
        min={0.5}
        max={2}
        step={0.1}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className="h-11 w-full"
      />
    </div>
  );
}

function VoiceOption({ voice, selected, onSelect }: { voice: TTSVoice | null; selected: boolean; onSelect: () => void }) {
  const title = voice ? voice.name : 'אוטומטי';
  const sub = voice
    ? [voice.quality === 'high' ? 'איכות גבוהה' : 'רגיל', voice.local ? null : 'דורש אינטרנט'].filter(Boolean).join(' · ')
    : 'הקול העברי הטוב ביותר במכשיר';

  return (
    <li className="flex items-center gap-2">
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        onClick={onSelect}
        className={`flex min-h-14 flex-1 items-center gap-3 rounded-2xl border px-4 py-2 text-start transition-colors ${
          selected ? 'border-accent bg-accent-soft' : 'border-line bg-bg'
        }`}
      >
        <span
          className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${selected ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}
          aria-hidden
        >
          {selected && <Check size={14} strokeWidth={3} />}
        </span>
        <span className="min-w-0">
          <span className="flex items-center gap-2 font-semibold">
            <bdi className="truncate">{title}</bdi>
            {voice?.recommended && (
              <span className="shrink-0 rounded-full bg-accent px-2 text-[12px] leading-5 font-bold text-on-accent">מומלץ</span>
            )}
          </span>
          <span className="block text-sm text-muted">{voice && !voice.isHebrew ? `${sub} · ${voice.lang}` : sub}</span>
        </span>
      </button>
      <button
        type="button"
        aria-label={`השמעת דוגמה — ${title}`}
        onClick={() => ttsService.speak(SAMPLE, { voiceId: voice?.id ?? null }).catch(() => {})}
        className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-2 transition-transform active:scale-90"
      >
        <Play aria-hidden size={18} fill="currentColor" />
      </button>
    </li>
  );
}

export function SettingsSheet({ open, onClose, settings }: Props) {
  const voices = useVoices();
  const hebrew = voices?.filter((v) => v.isHebrew) ?? [];
  const others = voices?.filter((v) => !v.isHebrew) ?? [];
  const hasHighQuality = hebrew.some((v) => v.quality === 'high');
  const select = (voiceId: string | null) => updateSettings({ voiceId });

  return (
    <Sheet open={open} onClose={onClose} title="הגדרות קול">
      <div className="space-y-8">
        <section>
          <SectionTitle>קול</SectionTitle>
          <ul role="radiogroup" aria-label="בחירת קול" className="space-y-2">
            <VoiceOption voice={null} selected={!settings.voiceId} onSelect={() => select(null)} />
            {hebrew.map((v) => (
              <VoiceOption key={v.id} voice={v} selected={settings.voiceId === v.id} onSelect={() => select(v.id)} />
            ))}
          </ul>

          {voices && !hasHighQuality && (
            <div className="mt-3 flex gap-3 rounded-2xl bg-accent-soft p-4 text-[15px] leading-relaxed">
              <Lightbulb aria-hidden size={20} className="mt-0.5 shrink-0 text-accent" />
              <p>
                <strong className="block">{hebrew.length ? 'רוצים קול פחות רובוטי?' : 'לא נמצא קול עברי במכשיר'}</strong>
                הורידו קול עברי איכותי: {voiceInstallSteps()} אחר כך פתחו מחדש את האפליקציה.
              </p>
            </div>
          )}

          {others.length > 0 && (
            <details className="group mt-3">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1 text-[15px] font-medium text-muted">
                <ChevronDown aria-hidden size={18} className="transition-transform group-open:rotate-180" />
                קולות בשפות אחרות ({others.length})
              </summary>
              <ul role="radiogroup" aria-label="קולות בשפות אחרות" className="mt-2 space-y-2">
                {others.map((v) => (
                  <VoiceOption key={v.id} voice={v} selected={settings.voiceId === v.id} onSelect={() => select(v.id)} />
                ))}
              </ul>
            </details>
          )}
        </section>

        <section className="space-y-4">
          <SectionTitle>קצב וטון</SectionTitle>
          <Slider id="rate" label="מהירות" value={settings.rate} onChange={(rate) => updateSettings({ rate })} />
          <Slider id="pitch" label="גובה הקול" value={settings.pitch} onChange={(pitch) => updateSettings({ pitch })} />
        </section>

        <section>
          <SectionTitle>לחיצה על משפט מהיר</SectionTitle>
          <div role="radiogroup" className="grid grid-cols-2 gap-1 rounded-2xl bg-bg p-1">
            {(
              [
                ['fill', 'רק מציגה'],
                ['speak', 'מציגה ומשמיעה'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={settings.phraseTap === value}
                onClick={() => updateSettings({ phraseTap: value })}
                className="h-11 rounded-xl text-[15px] font-semibold text-muted transition-colors aria-checked:bg-surface-2 aria-checked:text-fg"
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </Sheet>
  );
}
