// One episode = a list of shots on a timeline (seconds) + audio tracks.
// shot: { type: 'clip', file, start, end, from?, rate?, volume?, crop?, text?: [{ at, text, sub?, pos? }] }
//       { type: 'image', file, start, end, pan?: [x0, y0, x1, y1] (px), scale? }  still animated by a camera pan
//       { type: 'map', map, start, end, text?: [...] }
// audio: { file, start, from?, volume, fadeIn?, fadeOut?, end? }
import { AbsoluteFill, Sequence, OffthreadVideo, Audio, Img, staticFile, useVideoConfig, useCurrentFrame, interpolate, Easing } from 'remotion';
import { MapScene } from './MapScene.jsx';
import { Caption } from './Caption.jsx';

const fontFace = `@font-face { font-family: 'Anton'; src: url('${staticFile('fonts/anton.woff2')}') format('woff2'); }`;

export const Episode = ({ shots, audio }) => {
  const { fps } = useVideoConfig();
  const f = (s) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ backgroundColor: '#05070d' }}>
      <style>{fontFace}</style>
      {shots.map((s, i) => (
        <Sequence key={i} from={f(s.start)} durationInFrames={Math.max(1, f(s.end) - f(s.start))}>
          {s.type === 'clip' ? (
            <AbsoluteFill style={{ overflow: 'hidden' }}>
              <OffthreadVideo
                src={staticFile(s.file)}
                startFrom={f(s.from || 0)}
                playbackRate={s.rate || 1}
                volume={s.volume ?? 0.3}
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s.crop || 1})` }}
              />
            </AbsoluteFill>
          ) : s.type === 'image' ? (
            <Pan file={s.file} dur={s.end - s.start} pan={s.pan} scale={s.scale} />
          ) : (
            <MapScene map={s.map} dur={s.end - s.start} />
          )}
          {(s.text || []).map((t, k) => (
            <Sequence key={k} from={f(t.at - s.start)} durationInFrames={Math.max(1, f((t.until ?? s.end) - t.at))}>
              <Caption {...t} />
            </Sequence>
          ))}
          {s.flash ? <Flash /> : null}
        </Sequence>
      ))}
      {audio.map((a, i) => (
        <Sequence key={'a' + i} from={f(a.start)} durationInFrames={a.end ? f(a.end - a.start) : undefined}>
          <Audio
            src={staticFile(a.file)}
            startFrom={f(a.from || 0)}
            volume={(fr) => {
              const t = fr / fps, len = (a.end ?? 1e9) - a.start;
              const fin = a.fadeIn ? Math.min(1, t / a.fadeIn) : 1;
              const fout = a.fadeOut && a.end ? Math.min(1, Math.max(0, (len - t) / a.fadeOut)) : 1;
              return a.volume * fin * fout;
            }}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Flash = () => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const o = interpolate(fr, [0, fps * 0.25], [0.85, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ backgroundColor: 'white', opacity: o }} />;
};

const Pan = ({ file, dur, pan = [-80, 20, 80, -20], scale = 1.18 }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const e = interpolate(fr / fps, [0, dur], [0, 1], { easing: Easing.inOut(Easing.sin), extrapolateRight: 'clamp' });
  const x = pan[0] + (pan[2] - pan[0]) * e, y = pan[1] + (pan[3] - pan[1]) * e;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img src={staticFile(file)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `translate(${x}px, ${y}px) scale(${scale})` }} />
    </AbsoluteFill>
  );
};
