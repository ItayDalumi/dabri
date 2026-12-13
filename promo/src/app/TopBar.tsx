import { FlipVertical2, Settings2, Sparkles, Sun } from 'lucide-react';
import { C } from '../theme';
import { Logo } from './Logo';
import { TapRing } from './TapRing';

const Tool: React.FC<{ pressed?: boolean; children: React.ReactNode; tapAt?: number }> = ({ pressed, children, tapAt }) => (
  <div
    style={{
      position: 'relative',
      display: 'grid',
      placeItems: 'center',
      width: 44,
      height: 44,
      borderRadius: 999,
      background: pressed ? C.fg : 'transparent',
      color: pressed ? C.bg : C.fg,
    }}
  >
    {children}
    {tapAt !== undefined && <TapRing at={tapAt} />}
  </div>
);

export const TopBar: React.FC<{ flipped: boolean; flipTapAt?: number }> = ({ flipped, flipTapAt }) => (
  <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '0 16px 12px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <Logo height={32} />
      <h1 style={{ margin: 0, fontSize: 22, lineHeight: 1, fontWeight: 800, letterSpacing: '-0.025em' }}>דברי</h1>
      <span
        style={{
          marginInlineStart: 4,
          display: 'flex',
          height: 28,
          alignItems: 'center',
          gap: 4,
          borderRadius: 999,
          background: C.accentSoft,
          padding: '0 10px',
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        <Sparkles size={14} color={C.accent} />
        PRO
      </span>
    </div>
    <nav
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        borderRadius: 999,
        border: `1px solid ${C.line}`,
        background: C.surface,
        padding: 4,
        boxShadow: '0 10px 30px -12px rgb(0 0 0 / 0.6)',
      }}
    >
      <Tool pressed={flipped} tapAt={flipTapAt}>
        <FlipVertical2 size={21} />
      </Tool>
      <Tool>
        <Sun size={21} />
      </Tool>
      <Tool>
        <Settings2 size={21} />
      </Tool>
    </nav>
  </header>
);
