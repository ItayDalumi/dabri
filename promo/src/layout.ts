import { useVideoConfig } from 'remotion';

/** Two framings: tall 9:16 (caption on top, phone below) and square 1:1 (phone left, caption right). */
export function useLayout() {
  const { width, height } = useVideoConfig();
  const square = width / height > 0.8;
  return square
    ? { square, width, height, phoneScale: 1.06, phoneCx: 70 + (418 * 1.06) / 2, phoneCy: 540, cap: { left: 540, top: 0, width: 500, height: 1080, fontSize: 62 } }
    : { square, width, height, phoneScale: 1.62, phoneCx: 540, phoneCy: 400 + (872 * 1.62) / 2, cap: { left: 80, top: 90, width: 920, height: 290, fontSize: 84 } };
}
