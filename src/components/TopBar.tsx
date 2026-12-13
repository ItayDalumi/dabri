import { FlipVertical2, Moon, Settings2, Sparkles, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { Logo } from './Logo';

interface Props {
  theme: 'dark' | 'light';
  flipped: boolean;
  onFlip: () => void;
  onTheme: () => void;
  onSettings: () => void;
  onPro: () => void;
}

function ToolButton(props: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      aria-pressed={props.pressed}
      onClick={props.onClick}
      className="grid size-11 place-items-center rounded-full text-fg transition-[transform,background-color] duration-150 active:scale-90 aria-pressed:bg-fg aria-pressed:text-bg"
    >
      {props.children}
    </button>
  );
}

export function TopBar({ theme, flipped, onFlip, onTheme, onSettings, onPro }: Props) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 pt-[max(env(safe-area-inset-top),0.75rem)] pb-3">
      <div className="flex items-center gap-2.5">
        <Logo className="h-8 w-auto" />
        <h1 className="text-[22px] leading-none font-extrabold tracking-tight">דברי</h1>
        <button
          type="button"
          onClick={onPro}
          aria-label="קול AI טבעי — PRO, בקרוב"
          className="ms-1 flex h-11 items-center gap-1 rounded-full px-2 text-[13px] font-bold text-muted transition-colors active:scale-95"
        >
          <span className="flex h-7 items-center gap-1 rounded-full bg-accent-soft px-2.5 text-fg">
            <Sparkles aria-hidden size={14} className="text-accent" />
            PRO
          </span>
        </button>
      </div>

      <nav aria-label="תצוגה" className="flex items-center gap-0.5 rounded-full border border-line bg-surface p-1 shadow-soft">
        <ToolButton label="היפוך המסך לצד השני" pressed={flipped} onClick={onFlip}>
          <FlipVertical2 aria-hidden size={21} />
        </ToolButton>
        <ToolButton label={theme === 'dark' ? 'מעבר למצב בהיר' : 'מעבר למצב כהה'} onClick={onTheme}>
          {theme === 'dark' ? <Sun aria-hidden size={21} /> : <Moon aria-hidden size={21} />}
        </ToolButton>
        <ToolButton label="הגדרות קול" onClick={onSettings}>
          <Settings2 aria-hidden size={21} />
        </ToolButton>
      </nav>
    </header>
  );
}
