import { RotateCw, X } from 'lucide-react';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import { useAutoFitText } from '../hooks/useAutoFitText';

interface Props {
  value: string;
  onChange: (v: string) => void;
  onClear: () => void;
  flipped: boolean;
}

export interface StoryCanvasHandle {
  focusEnd: () => void;
}

const PLACEHOLDER = 'מה תרצו להגיד?';

export const StoryCanvas = forwardRef<StoryCanvasHandle, Props>(function StoryCanvas(
  { value, onChange, onClear, flipped },
  ref,
) {
  const { boxRef, mirrorRef, fontSize, height } = useAutoFitText(value, PLACEHOLDER);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useImperativeHandle(ref, () => ({
    focusEnd() {
      const ta = taRef.current;
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(ta.value.length, ta.value.length);
    },
  }));

  return (
    <section
      aria-label="משטח כתיבה"
      className="relative mx-3 flex min-h-0 flex-1 flex-col overflow-hidden rounded-[28px] border border-line bg-canvas shadow-soft"
    >
      {/* Status row — stays oriented to the user even when the text is flipped. */}
      <div className="flex h-14 shrink-0 items-center justify-between px-3">
        <span className="flex items-center gap-1.5 ps-1 text-sm font-medium text-muted" aria-live="polite">
          {flipped && (
            <>
              <RotateCw aria-hidden size={16} />
              מוצג לצד השני
            </>
          )}
        </span>
        {value && (
          <button
            type="button"
            onClick={onClear}
            className="fade-in flex h-11 items-center gap-1.5 rounded-full bg-surface-2 ps-3 pe-4 text-base font-semibold text-fg transition-transform active:scale-95"
          >
            <X aria-hidden size={20} strokeWidth={2.5} />
            ניקוי
          </button>
        )}
      </div>

      <div
        className="flex min-h-0 flex-1 items-center justify-center px-5 pb-8 transition-transform duration-300 ease-out"
        style={{ transform: flipped ? 'rotate(180deg)' : undefined }}
        onClick={() => taRef.current?.focus()}
      >
        <div ref={boxRef} className="relative flex h-full w-full items-center justify-center">
          {/* Off-screen mirror used to measure the best font size. */}
          <div ref={mirrorRef} aria-hidden className="story-text pointer-events-none invisible absolute top-0 start-0" />
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={PLACEHOLDER}
            aria-label="הטקסט להצגה ולהשמעה"
            // "auto" follows the typed language (Hebrew or English); while empty there is nothing
            // to detect and browsers fall back to LTR, which put the placeholder's "?" on the wrong side.
            dir={value ? 'auto' : 'rtl'}
            rows={1}
            spellCheck={false}
            enterKeyHint="enter"
            className="story-text story-textarea block max-h-full w-full resize-none overflow-hidden bg-transparent text-fg outline-none focus-visible:outline-none"
            style={{ fontSize, height: height || undefined }}
          />
        </div>
      </div>
    </section>
  );
});
