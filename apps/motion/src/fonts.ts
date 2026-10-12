import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';

const faces = [
  { family: 'Unbounded', file: 'fonts/unbounded.woff2' },
  { family: 'Onest', file: 'fonts/onest.woff2' },
  { family: 'JetBrains Mono', file: 'fonts/jetbrains-mono.woff2' },
];

export const fontsReady = Promise.all(
  faces.map(({ family, file }) =>
    loadFont({ family, url: staticFile(file), weight: '100 900', format: 'woff2' })
  )
);
