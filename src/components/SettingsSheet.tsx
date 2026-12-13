import { Play } from 'lucide-react';
import { useVoices } from '../hooks/useTTS';
import { updateSettings, type Settings } from '../store/settingsStore';
import { ttsService } from '../tts/ttsService';
import { Sheet } from './Sheet';

interface Props {
  open: boolean;
  onClose: () => void;
  settings: Settings;
}

function Slider(props: { id: string; label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={props.id} className="text-lg font-bold">
          {props.label}
        </label>
        <output htmlFor={props.id} className="font-mono text-muted">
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
        className="h-12 w-full accent-[var(--accent)]"
      />
    </div>
  );
}

export function SettingsSheet({ open, onClose, settings }: Props) {
  const voices = useVoices();
  const hebrew = voices?.filter((v) => v.isHebrew) ?? [];
  const others = voices?.filter((v) => !v.isHebrew) ?? [];

  return (
    <Sheet open={open} onClose={onClose} title="הגדרות קול">
      <div className="space-y-6">
        <div className="space-y-2">
          <label htmlFor="voice" className="text-lg font-bold">
            קול
          </label>
          <select
            id="voice"
            value={settings.voiceId ?? ''}
            onChange={(e) => updateSettings({ voiceId: e.target.value || null })}
            className="h-12 w-full rounded-xl border border-line bg-bg px-3 text-lg"
          >
            <option value="">אוטומטי (עברית אם קיים)</option>
            {hebrew.length > 0 && (
              <optgroup label="עברית">
                {hebrew.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </optgroup>
            )}
            {others.length > 0 && (
              <optgroup label="שפות אחרות">
                {others.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </optgroup>
            )}
          </select>
          {voices && hebrew.length === 0 && (
            <p className="text-sm text-danger">לא נמצא קול עברי במכשיר. ראו הוראות התקנה במסך הראשי.</p>
          )}
        </div>

        <Slider id="rate" label="מהירות דיבור" value={settings.rate} onChange={(rate) => updateSettings({ rate })} />
        <Slider id="pitch" label="גובה קול" value={settings.pitch} onChange={(pitch) => updateSettings({ pitch })} />

        <button
          type="button"
          onClick={() => ttsService.speak('שלום, ככה נשמע הקול שלי.').catch(() => {})}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-surface-2 text-lg font-bold active:scale-[0.98]"
        >
          <Play aria-hidden size={20} />
          בדיקת קול
        </button>

        <fieldset className="space-y-2">
          <legend className="mb-2 text-lg font-bold">לחיצה על משפט מהיר</legend>
          {(
            [
              ['fill', 'מציגה אותו על המסך'],
              ['speak', 'מציגה ומשמיעה מיד'],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex min-h-12 items-center gap-3 rounded-xl bg-bg px-4 text-lg">
              <input
                type="radio"
                name="phraseTap"
                value={value}
                checked={settings.phraseTap === value}
                onChange={() => updateSettings({ phraseTap: value })}
                className="size-5 accent-[var(--accent)]"
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
    </Sheet>
  );
}
