import { measureText } from '@remotion/layout-utils';
import { RotateCw, X } from 'lucide-react';
import { C, FONT } from '../theme';

// Box available for the story text inside a 390×844 phone (see Phone.tsx layout).
const BOX_W = 390 - 24 - 2 - 40 - 16; // a little slack for the caret
const BOX_H = 440;
const LH = 1.12;

/** Same idea as the app's useAutoFitText: the largest size at which the text wraps into the box. */
export function fitFontSize(text: string, boxW = BOX_W, boxH = BOX_H) {
  if (!text) return 34;
  const words = text.split(' ');
  for (let size = 132; size >= 24; size -= 2) {
    const m = (t: string) =>
      measureText({ text: t, fontFamily: FONT, fontSize: size, fontWeight: '700', letterSpacing: `${-0.015 * size}px` }).width;
    const space = m('א א') - 2 * m('א');
    let lines = 1;
    let cur = 0;
    let ok = true;
    for (const w of words) {
      const ww = m(w);
      if (ww > boxW) {
        ok = false;
        break;
      }
      if (cur === 0) cur = ww;
      else if (cur + space + ww <= boxW) cur += space + ww;
      else {
        lines++;
        cur = ww;
      }
    }
    if (ok && lines * size * LH <= boxH) return size;
  }
  return 24;
}

export const StoryCanvas: React.FC<{ text: string; caret: boolean; textRotate: number; flipped: boolean }> = ({
  text,
  caret,
  textRotate,
  flipped,
}) => {
  const size = fitFontSize(text);
  return (
    <section
      style={{
        position: 'relative',
        margin: '0 12px',
        display: 'flex',
        flex: 1,
        minHeight: 0,
        flexDirection: 'column',
        overflow: 'hidden',
        borderRadius: 28,
        border: `1px solid ${C.line}`,
        background: C.canvas,
        boxShadow: '0 10px 30px -12px rgb(0 0 0 / 0.6)',
      }}
    >
      <div style={{ display: 'flex', height: 56, flexShrink: 0, alignItems: 'center', justifyContent: 'space-between', padding: '0 12px' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6, paddingInlineStart: 4, fontSize: 14, fontWeight: 500, color: C.muted }}>
          {flipped && (
            <>
              <RotateCw size={16} />
              מוצג לצד השני
            </>
          )}
        </span>
        {text && (
          <span
            style={{
              display: 'flex',
              height: 44,
              alignItems: 'center',
              gap: 6,
              borderRadius: 999,
              background: C.surface2,
              paddingInlineStart: 12,
              paddingInlineEnd: 16,
              fontSize: 16,
              fontWeight: 600,
            }}
          >
            <X size={20} strokeWidth={2.5} />
            ניקוי
          </span>
        )}
      </div>
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 20px 32px',
          rotate: `${textRotate}deg`,
        }}
      >
        <div
          style={{
            fontSize: text ? size : 34,
            fontWeight: 700,
            lineHeight: LH,
            letterSpacing: '-0.015em',
            textAlign: 'center',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'break-word',
            color: text ? C.fg : C.muted,
            opacity: text ? 1 : 0.55,
            width: '100%',
          }}
        >
          {(() => {
            const shown = text || 'מה תרצו להגיד?';
            const cut = shown.lastIndexOf(' ') + 1;
            // Keep the caret glued to the last word so it never wraps onto its own line.
            return (
              <>
                {shown.slice(0, cut)}
                <span style={{ whiteSpace: 'nowrap' }}>
                  {shown.slice(cut)}
                  {caret && (
                    <span
                      style={{
                        display: 'inline-block',
                        width: Math.max(3, size * 0.05),
                        height: (text ? size : 34) * 0.95,
                        background: C.accent,
                        verticalAlign: 'middle',
                        marginInlineStart: 4,
                        borderRadius: 2,
                      }}
                    />
                  )}
                </span>
              </>
            );
          })()}
        </div>
      </div>
    </section>
  );
};
