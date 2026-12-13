import { C } from '../theme';

/** App mark: a speech bubble with a voice wave (same artwork as the app). */
export const Logo: React.FC<{ height: number; barScale?: number[] }> = ({ height, barScale = [1, 1, 1, 1] }) => {
  const bars = [
    { x: 166, y: 228, h: 48 },
    { x: 214, y: 198, h: 108 },
    { x: 262, y: 178, h: 148 },
    { x: 310, y: 214, h: 76 },
  ];
  return (
    <svg viewBox="72 136 368 300" style={{ height, width: (height * 368) / 300, display: 'block' }}>
      <path
        d="M112 136h288a40 40 0 0 1 40 40v152a40 40 0 0 1-40 40H236l-84 68v-68h-40a40 40 0 0 1-40-40V176a40 40 0 0 1 40-40z"
        fill={C.accent}
      />
      <g fill={C.onAccent}>
        {bars.map((b, i) => {
          const h = Math.max(28, b.h * barScale[i]);
          const cy = b.y + b.h / 2;
          return <rect key={i} x={b.x} y={cy - h / 2} width={28} height={h} rx={14} />;
        })}
      </g>
    </svg>
  );
};
