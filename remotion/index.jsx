// Remotion entry for long-form 16:9 episodes: Flow clips + motion-graphics maps + English type + audio.
// Render: npx remotion render remotion/index.jsx Episode out.mp4 --public-dir <episode dir> --props <episode dir>/timeline.json
import { registerRoot, Composition } from 'remotion';
import { Episode } from './Episode.jsx';

const FPS = 30;
const Root = () => (
  <Composition
    id="Episode"
    component={Episode}
    width={1920}
    height={1080}
    fps={FPS}
    durationInFrames={FPS * 10}
    defaultProps={{ shots: [], audio: [], duration: 10 }}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(props.duration * FPS) })}
  />
);
registerRoot(Root);
