#!/usr/bin/env node
/**
 * Renders review stills of the launch film without re-bundling per frame.
 * Usage: node scripts/stills.mjs <outDir> <frame> [frame...]
 */
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { mkdirSync } from 'node:fs';
import { webpackOverride } from '../webpack-override.mjs';
import { join } from 'node:path';

const [outDir, ...frames] = process.argv.slice(2);
const composition = process.env.COMP ?? 'BlipToastLaunch';
mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: join(process.cwd(), 'src/index.ts'), webpackOverride });
const comp = await selectComposition({ serveUrl, id: composition });

for (const frame of frames.map(Number)) {
  const output = join(outDir, `${composition}-${String(frame).padStart(4, '0')}.png`);
  await renderStill({ serveUrl, composition: comp, frame, output, scale: 0.5 });
  console.log(`✓ ${output}`);
}
