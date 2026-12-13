import { loadFont } from '@remotion/fonts';
import { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';

const fontsLoaded = Promise.all([
  loadFont({
    family: 'Rubik Variable',
    url: staticFile('fonts/rubik-hebrew-wght-normal.woff2'),
    weight: '300 900',
    unicodeRange: 'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F',
  }),
  loadFont({
    family: 'Rubik Variable',
    url: staticFile('fonts/rubik-latin-wght-normal.woff2'),
    weight: '300 900',
    unicodeRange:
      'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
  }),
]);

/** True once Rubik is loaded, so text measurement is accurate. Holds the render until then. */
export function useFontsReady() {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading Rubik'));
  useEffect(() => {
    fontsLoaded.then(() => {
      setReady(true);
      continueRender(handle);
    });
  }, [handle]);
  return ready;
}
