import { C, FONT } from '../theme';
import { PhrasesBar } from './PhrasesBar';
import { SpeakBar } from './SpeakBar';
import { StoryCanvas } from './StoryCanvas';
import { TopBar } from './TopBar';

export const PHONE_W = 390 + 28;
export const PHONE_H = 844 + 28;

export interface PhoneState {
  text: string;
  caret: boolean;
  flipped: boolean;
  textRotate: number;
  flipTapAt?: number;
  speaking: boolean;
  speakPulse: number;
  speakTapAt?: number;
  phraseScroll: number;
  phraseTapIndex?: number;
  phraseTapAt?: number;
  phraseActive?: number;
}

const StatusBar = () => (
  <div style={{ height: 50, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 34px', fontSize: 16, fontWeight: 600, direction: 'ltr' }}>
    <span>9:41</span>
    <span style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
      <span style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
        {[5, 8, 11, 14].map((h) => (
          <span key={h} style={{ width: 3, height: h, borderRadius: 1, background: C.fg }} />
        ))}
      </span>
      <span style={{ width: 25, height: 12, borderRadius: 4, border: `1.5px solid ${C.fg}`, padding: 1.5, display: 'flex' }}>
        <span style={{ flex: 0.8, borderRadius: 2, background: C.fg }} />
      </span>
    </span>
  </div>
);

/** A 390×844 phone showing the Dabri app, recreated from src/components. */
export const Phone: React.FC<{ s: PhoneState }> = ({ s }) => (
  <div
    style={{
      width: PHONE_W,
      height: PHONE_H,
      borderRadius: 62,
      background: '#05060a',
      padding: 14,
      boxShadow: '0 0 0 2px #2a2e3a, 0 60px 120px -30px rgba(0,0,0,0.8), 0 0 140px -40px rgba(255,122,69,0.35)',
      boxSizing: 'border-box',
    }}
  >
    <div
      dir="rtl"
      style={{
        position: 'relative',
        width: 390,
        height: 844,
        borderRadius: 48,
        overflow: 'hidden',
        background: C.bg,
        color: C.fg,
        fontFamily: FONT,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div style={{ position: 'absolute', top: 11, left: '50%', marginLeft: -62, width: 124, height: 36, borderRadius: 20, background: '#000', zIndex: 3 }} />
      <StatusBar />
      <TopBar flipped={s.flipped} flipTapAt={s.flipTapAt} />
      <StoryCanvas text={s.text} caret={s.caret} textRotate={s.textRotate} flipped={s.flipped} />
      <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <PhrasesBar scroll={s.phraseScroll} tapIndex={s.phraseTapIndex} tapAt={s.phraseTapAt} activeIndex={s.phraseActive} />
        <SpeakBar speaking={s.speaking} disabled={!s.text.trim()} pulse={s.speakPulse} tapAt={s.speakTapAt} />
      </div>
      <div style={{ position: 'absolute', bottom: 8, left: '50%', marginLeft: -67, width: 134, height: 5, borderRadius: 3, background: C.fg, opacity: 0.8 }} />
    </div>
  </div>
);
