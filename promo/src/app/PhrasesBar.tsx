import { PencilLine } from 'lucide-react';
import { C } from '../theme';
import { CHIP_MAX, PHRASES } from './phrases';
import { TapRing } from './TapRing';

/** `scroll` = px the row has scrolled toward its end (RTL: content moves right). */
export const PhrasesBar: React.FC<{ scroll: number; tapIndex?: number; tapAt?: number; activeIndex?: number }> = ({
  scroll,
  tapIndex,
  tapAt,
  activeIndex,
}) => (
  <nav
    style={{
      overflow: 'hidden',
      WebkitMaskImage: 'linear-gradient(to left, #000 calc(100% - 40px), transparent 100%)',
      maskImage: 'linear-gradient(to left, #000 calc(100% - 40px), transparent 100%)',
    }}
  >
    <ul
      style={{
        display: 'flex',
        gap: 8,
        listStyle: 'none',
        margin: 0,
        padding: '4px 12px',
        translate: `${scroll}px 0px`,
      }}
    >
      <li style={{ flexShrink: 0 }}>
        <div
          style={{
            display: 'flex',
            height: 44,
            alignItems: 'center',
            gap: 6,
            borderRadius: 999,
            border: `1px dashed ${C.line}`,
            padding: '0 14px',
            fontSize: 15,
            fontWeight: 500,
            color: C.muted,
          }}
        >
          <PencilLine size={18} />
          עריכה
        </div>
      </li>
      {PHRASES.map((p, i) => (
        <li key={p} style={{ flexShrink: 0 }}>
          <div
            style={{
              position: 'relative',
              height: 44,
              lineHeight: '42px',
              maxWidth: CHIP_MAX,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              borderRadius: 999,
              border: `1px solid ${activeIndex === i ? C.accent : C.line}`,
              background: activeIndex === i ? C.surface2 : C.surface,
              padding: '0 16px',
              fontSize: 15,
              fontWeight: 500,
              color: C.fg,
            }}
          >
            {p}
          </div>
          {tapIndex === i && tapAt !== undefined && (
            <div style={{ position: 'relative', height: 0, top: -22 }}>
              <TapRing at={tapAt} />
            </div>
          )}
        </li>
      ))}
    </ul>
  </nav>
);
