import { Config } from '@remotion/cli/config';
import { webpackOverride } from './webpack-override.mjs';

Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setConcurrency(4);
Config.overrideWebpackConfig(webpackOverride);
