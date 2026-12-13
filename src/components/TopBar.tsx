import { FlipVertical2, Moon, Settings, Sparkles, Sun } from 'lucide-react';
import type { ReactNode } from 'react';

interface Props {
  theme: 'dark' | 'light';
  flipped: boolean;
  onFlip: () => void;
  onTheme: () => void;
  onSettings: () => void;
  onPro: () => void;
}

function IconButton(props: { label: string; onClick: () => void; pressed?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      title={props.label}
      aria-pressed={props.pressed}
      onClick={props.onClick}
      className="grid size-12 place-items-center rounded-full text-fg transition-transform active:scale-90 aria-pressed:bg-fg aria-pressed:text-bg"
    >
      {props.children}
    </button>
  );
}

export function TopBar({ theme, flipped, onFlip, onTheme, onSettings, onPro }: Props) {
  return (
    <header className="flex items-center justify-between gap-2 px-2 pt-[max(env(safe-area-inset-top),0.5rem)]">
      <div className="flex items-center gap-2 ps-2">
        <h1 className="text-2xl font-black tracking-tight">דברי</h1>
        <button
          type="button"
          onClick={onPro}
          className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-3 text-sm font-bold text-muted active:scale-95"
        >
          <Sparkles aria-hidden size={16} />
          קול AI<span className="hidden sm:inline"> טבעי</span>
          <span className="rounded-full bg-accent px-1.5 text-[11px] font-black text-on-accent">PRO</span>
        </button>
      </div>
      <nav className="flex items-center" aria-label="תצוגה">
        <IconButton label="היפוך מסך לצד השני" pressed={flipped} onClick={onFlip}>
          <FlipVertical2 aria-hidden size={24} />
        </IconButton>
        <IconButton label={theme === 'dark' ? 'מצב בהיר' : 'מצב כהה'} onClick={onTheme}>
          {theme === 'dark' ? <Sun aria-hidden size={24} /> : <Moon aria-hidden size={24} />}
        </IconButton>
        <IconButton label="הגדרות קול" onClick={onSettings}>
          <Settings aria-hidden size={24} />
        </IconButton>
      </nav>
    </header>
  );
}
