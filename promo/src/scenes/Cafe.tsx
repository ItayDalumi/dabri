import { Audio } from '@remotion/media';
import { AbsoluteFill, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { TL } from '../timeline';
import { useLayout } from '../layout';
import { C, FONT } from '../theme';

/** café counter illustration in brand colours, caption «אבל יש לי מה להגיד.» */
export const Cafe: React.FC = () => {
  const f = useCurrentFrame();
  const { square } = useLayout();
  const ease = Easing.bezier(0.16, 1, 0.3, 1);
  const fadeIn = interpolate(f, [0, 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const dots = Math.floor(f / 8) % 4;
  const bubble = interpolate(f, [16, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const capIn = interpolate(f, [8, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
  const steam = (i: number) => Math.sin((f + i * 20) / 10) * 8;
  return (
    <AbsoluteFill style={{ background: C.bg, opacity: fadeIn }}>
      <Audio src={staticFile('audio/cafe-amb.wav')} volume={0.5} />
      <Sequence from={TL.n1 - TL.cafe.from} layout="none">
        <Audio src={staticFile('vo/n1.wav')} />
      </Sequence>
      <AbsoluteFill
        style={{
          alignItems: 'center',
          justifyContent: square ? 'flex-start' : 'center',
          paddingTop: square ? 0 : 0,
          scale: String(interpolate(f, [0, 100], [1.06, 1])),
        }}
      >
        <svg viewBox="0 0 1080 1080" style={{ width: square ? 900 : 1080, height: square ? 900 : 1080, marginTop: square ? -20 : -260 }}>
          <defs>
            <radialGradient id="lamp" cx="50%" cy="0%" r="70%">
              <stop offset="0%" stopColor={C.accent} stopOpacity="0.35" />
              <stop offset="100%" stopColor={C.accent} stopOpacity="0" />
            </radialGradient>
          </defs>
          {/* back wall + shelf */}
          <rect x="0" y="0" width="1080" height="1080" fill={C.canvas} />
          <rect x="120" y="300" width="840" height="14" rx="7" fill={C.line} />
          {[180, 260, 340, 700, 780, 860].map((x, i) => (
            <rect key={x} x={x} y={i % 2 ? 236 : 250} width="50" height={i % 2 ? 64 : 50} rx="10" fill={i % 3 === 0 ? C.accent : C.surface2} opacity={i % 3 === 0 ? 0.8 : 1} />
          ))}
          {/* menu board */}
          <rect x="420" y="150" width="240" height="130" rx="18" fill={C.surface} stroke={C.line} strokeWidth="3" />
          <text x="540" y="232" textAnchor="middle" fontFamily={FONT} fontWeight="800" fontSize="58" fill={C.fg} direction="rtl">
            קפה
          </text>
          {/* pendant lamps */}
          {[300, 780].map((x) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x} y2="110" stroke={C.line} strokeWidth="4" />
              <path d={`M${x - 50} 160 Q${x} 90 ${x + 50} 160 Z`} fill={C.accent} />
              <ellipse cx={x} cy="420" rx="260" ry="300" fill="url(#lamp)" />
            </g>
          ))}
          {/* espresso machine */}
          <rect x="640" y="470" width="260" height="190" rx="24" fill={C.surface2} />
          <rect x="660" y="490" width="220" height="40" rx="12" fill={C.line} />
          <rect x="720" y="560" width="30" height="40" rx="6" fill={C.bg} />
          <rect x="800" y="560" width="30" height="40" rx="6" fill={C.bg} />
          <rect x="712" y="612" width="46" height="44" rx="8" fill={C.fg} />
          {[0, 1].map((i) => (
            <path key={i} d={`M${728 + i * 14} 600 q ${steam(i)} -30 0 -60`} stroke={C.muted} strokeWidth="5" fill="none" opacity="0.5" strokeLinecap="round" />
          ))}
          {/* counter */}
          <rect x="60" y="660" width="960" height="40" rx="14" fill={C.accent} />
          <rect x="90" y="700" width="900" height="380" fill={C.surface} />
          <rect x="90" y="700" width="900" height="16" fill="#000" opacity="0.25" />
          {/* cup on counter */}
          <path d="M430 600 h80 l-8 60 h-64 z" fill={C.fg} />
          <path d="M510 615 q28 0 24 22 q-4 18 -26 16" stroke={C.fg} strokeWidth="9" fill="none" />
          {/* customer silhouette (foreground, left) */}
          <g>
            <circle cx="250" cy="560" r="78" fill={C.bg} />
            <path d="M110 1080 Q110 690 250 680 Q390 690 390 1080 Z" fill={C.bg} />
          </g>
          {/* speech bubble */}
          <g style={{ transformOrigin: '330px 470px', transformBox: 'view-box' }} transform={`translate(330 470) scale(${bubble}) translate(-330 -470)`}>
            <path d="M330 470 l20 -40 h-20 a30 30 0 0 1 -30 -30 v-70 a30 30 0 0 1 30 -30 h170 a30 30 0 0 1 30 30 v70 a30 30 0 0 1 -30 30 h-110 z" fill={C.fg} />
            {[0, 1, 2].map((i) => (
              <circle key={i} cx={460 - i * 50} cy="365" r="14" fill={C.bg} opacity={dots > i ? 1 : 0.2} />
            ))}
          </g>
        </svg>
      </AbsoluteFill>
      <div
        dir="rtl"
        style={{
          position: 'absolute',
          left: 80,
          right: 80,
          bottom: square ? 70 : 360,
          textAlign: 'center',
          fontFamily: FONT,
          fontSize: square ? 80 : 96,
          fontWeight: 800,
          letterSpacing: '-0.02em',
          color: C.fg,
          opacity: capIn,
          translate: `0px ${(1 - capIn) * 30}px`,
          textShadow: '0 6px 30px rgba(0,0,0,0.6)',
        }}
      >
        אבל יש לי <span style={{ color: C.accent }}>מה להגיד.</span>
      </div>
    </AbsoluteFill>
  );
};
