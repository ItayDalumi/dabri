import { X } from 'lucide-react';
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

export const StoryCanvas = forwardRef<StoryCanvasHandle, Props>(function StoryCanvas(
  { value, onChange, onClear, flipped },
  ref,
) {
  const { boxRef, mirrorRef, fontSize, height } = useAutoFitText(value);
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
    <section className="relative flex min-h-0 flex-1 flex-col" aria-label="משטח כתיבה">
      <div
        className={`flex min-h-0 flex-1 items-center justify-center px-5 transition-transform duration-300 ease-out ${
          // Keep the clear button's corner free: it stays on top even when the text is rotated.
          flipped ? 'pt-4 pb-[4.5rem]' : 'pt-[4.5rem] pb-4'
        }`}
        style={{ transform: flipped ? 'rotate(180deg)' : undefined }}
        onClick={() => taRef.current?.focus()}
      >
        <div ref={boxRef} className="relative flex h-full w-full items-center justify-center">
          {/* Off-screen mirror used to measure the best font size. */}
          <div
            ref={mirrorRef}
            aria-hidden
            className="story-text pointer-events-none invisible absolute top-0 start-0"
          />
          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="כתבו כאן"
            aria-label="הטקסט להצגה ולהשמעה"
            dir="auto"
            rows={1}
            spellCheck={false}
            autoCapitalize="sentences"
            enterKeyHint="enter"
            className="story-text story-textarea block max-h-full w-full resize-none bg-transparent text-fg outline-none focus-visible:outline-none"
            style={{ fontSize, height: height || undefined }}
          />
        </div>
      </div>

      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="ניקוי המסך"
          className="absolute top-2 end-3 grid size-14 place-items-center rounded-full bg-surface-2 text-fg shadow-lg active:scale-90"
        >
          <X aria-hidden size={30} strokeWidth={2.75} />
        </button>
      )}
    </section>
  );
});
