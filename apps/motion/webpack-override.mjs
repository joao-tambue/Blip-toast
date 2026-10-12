import path from 'node:path';

/**
 * blip-toast is a React Native library. Like the demo site, the video renders
 * it through react-native-web, with a DOM-SVG shim for react-native-svg.
 * Shared by remotion.config.ts (CLI/Studio) and scripts/stills.mjs.
 */
export const webpackOverride = (config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: {
      ...(config.resolve?.alias ?? {}),
      'react-native$': path.resolve(process.cwd(), 'node_modules/react-native-web'),
      'react-native-svg$': path.resolve(process.cwd(), 'src/rn-svg-stub.tsx'),
    },
  },
});
