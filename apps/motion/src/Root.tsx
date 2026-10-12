import { Composition } from 'remotion';
import { BlipToastLaunch } from './BlipToastLaunch';
import { CodeToToast } from './scenes/CodeToToast';
import { Intro } from './scenes/Intro';
import { Logo } from './scenes/Logo';
import { MakeItYours } from './scenes/MakeItYours';
import { Outro } from './scenes/Outro';
import { Positions } from './scenes/Positions';
import { PromiseScene } from './scenes/Promise';
import { Variants } from './scenes/Variants';
import { DURATION, FPS, TOTAL } from './timeline';

const size = { fps: FPS, width: 1920, height: 1080 };

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="BlipToastLaunch" component={BlipToastLaunch} durationInFrames={TOTAL} {...size} />
      {/* Each scene on its own timeline, for previewing and tweaking. */}
      <Composition id="Intro" component={Intro} durationInFrames={DURATION.intro} {...size} />
      <Composition id="Logo" component={Logo} durationInFrames={DURATION.logo} {...size} />
      <Composition id="CodeToToast" component={CodeToToast} durationInFrames={DURATION.code} {...size} />
      <Composition id="Variants" component={Variants} durationInFrames={DURATION.variants} {...size} />
      <Composition id="Promise" component={PromiseScene} durationInFrames={DURATION.promise} {...size} />
      <Composition id="MakeItYours" component={MakeItYours} durationInFrames={DURATION.custom} {...size} />
      <Composition id="Positions" component={Positions} durationInFrames={DURATION.positions} {...size} />
      <Composition id="Outro" component={Outro} durationInFrames={DURATION.cta} {...size} />
    </>
  );
};
