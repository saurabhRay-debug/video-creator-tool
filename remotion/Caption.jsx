// English poster type: Anton, white with a thick dark outline and hard shadow, optional cyan second line.
// Kept inside the safe band (no type in the top or bottom 20 %: y 216–864 on 1080).
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

const POS = { low: 700, mid: 470, high: 250 };

export const Caption = ({ text, sub, pos = 'low', size = 96, slam = false }) => {
  const fr = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: fr, fps, config: { damping: slam ? 9 : 14, stiffness: slam ? 220 : 160 } });
  const scale = slam ? interpolate(s, [0, 1], [2.2, 1]) : interpolate(s, [0, 1], [0.6, 1]);
  const s2 = spring({ frame: fr - 6, fps, config: { damping: 14 } });
  const style = {
    fontFamily: 'Anton', textTransform: 'uppercase', letterSpacing: 2, lineHeight: 1.05, textAlign: 'center',
    WebkitTextStroke: '10px #071021', paintOrder: 'stroke fill', textShadow: '6px 6px 0 #071021',
  };
  return (
    <AbsoluteFill style={{ alignItems: 'center', top: POS[pos] ?? pos, height: 'auto' }}>
      <div style={{ ...style, fontSize: size, color: '#ffffff', transform: `scale(${scale})`, opacity: Math.min(1, s * 2) }}>{text}</div>
      {sub ? (
        <div style={{ ...style, fontSize: size * 0.55, color: '#33e6ff', marginTop: 10, transform: `translateY(${(1 - s2) * 30}px)`, opacity: s2 }}>{sub}</div>
      ) : null}
    </AbsoluteFill>
  );
};
