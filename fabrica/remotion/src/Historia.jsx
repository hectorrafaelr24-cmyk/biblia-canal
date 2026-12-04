// Prueba 4 s estilo storytime anime: 3 tomas Flux con cámara, impacto, llanto y subtítulos.
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FONT = "'Montserrat',sans-serif";

const Caption = ({ text, color = '#fff' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ position: 'absolute', bottom: 330, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 800,
      fontSize: 64, lineHeight: 1.15, color, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill',
      transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>{text}</div>
  );
};

// Brillos/partículas de luz flotando (bokeh) para la vibra anime
const Sparkles = ({ color }) => {
  const f = useCurrentFrame();
  return Array.from({ length: 14 }, (_, i) => {
    const x = (i * 173) % 1080, y = 1920 - ((f * (1.5 + (i % 4) * 0.6) + i * 140) % 2100);
    const r = 6 + (i % 5) * 5;
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: r * 2, height: r * 2, borderRadius: '50%',
      background: color, opacity: 0.25 + 0.25 * Math.sin(f / 6 + i), filter: 'blur(3px)' }} />;
  });
};

const Shot = ({ src, text, capColor, from = 1.0, to = 1.08, punch = false, shake = 0, tint, sparkle, originY = 40 }) => {
  const f = useCurrentFrame(); const { fps, durationInFrames } = useVideoConfig();
  const hit = spring({ frame: f, fps, config: { damping: 8, stiffness: 220 } });
  const zoom = interpolate(f, [0, durationInFrames], [from, to]) + (punch ? (1 - hit) * 0.2 : 0);
  const k = Math.max(0, 1 - f / 12);
  const sx = Math.sin(f * 2.7) * shake * k, sy = Math.cos(f * 3.1) * shake * k;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover',
        transform: `translate(${sx}px, ${sy}px) scale(${zoom})`, transformOrigin: `50% ${originY}%` }} />
      {tint && <AbsoluteFill style={{ background: tint, mixBlendMode: 'soft-light' }} />}
      {sparkle && <Sparkles color={sparkle} />}
      {/* viñeta cinematográfica */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />
      <Caption text={text} color={capColor} />
      {/* destello al cortar */}
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 5], [punch ? 0.85 : 0.35, 0], { extrapolateRight: 'clamp' }) }} />
    </AbsoluteFill>
  );
};

export const Historia = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Sequence durationInFrames={38}>
      <Shot src="h/e1.png" text="Entonces vi su mensaje…" from={1.12} to={1.02} sparkle="#ffe9b0" />
    </Sequence>
    <Sequence from={38} durationInFrames={40}>
      <Shot src="h/e2.png" text="Y todo se me rompió." capColor="#bfe3ff" from={1.05} to={1.18} originY={35} tint="rgba(60,110,200,0.5)" sparkle="#ffd9a0" />
    </Sequence>
    <Sequence from={78} durationInFrames={42}>
      <Shot src="h/e3.png" text="Pero no me iba a quedar callada." capColor="#ffd166" from={1.15} to={1.08} punch shake={22} tint="rgba(230,60,30,0.35)" />
    </Sequence>
  </AbsoluteFill>
);
