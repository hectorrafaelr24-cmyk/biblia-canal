// Prueba con el personaje del usuario (~8 s): habla en la azotea, revisa el celular, se va al atardecer.
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FONT = "'Montserrat',sans-serif";
const img = (n) => staticFile(`chico/${n}.png`);

const Caption = ({ text, color = '#fff' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ position: 'absolute', bottom: 330, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 800,
      fontSize: 62, lineHeight: 1.15, color, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill',
      transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>{text}</div>
  );
};
const Full = ({ src, opacity = 1 }) => <Img src={src} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity }} />;
const Cam = ({ zoom, x = 0, y = 0, oy = 35, children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})`, transformOrigin: `50% ${oy}%` }}>{children}</AbsoluteFill>
);
const Vignette = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.5) 100%)' }} />;
const Flash = ({ k = 0.35 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 5], [k, 0], { extrapolateRight: 'clamp' }) }} />;
};
// Hojitas/polvo de luz que cruzan con el viento
const Viento = ({ n = 16, color = '#ffe2a8' }) => {
  const f = useCurrentFrame();
  return Array.from({ length: n }, (_, i) => {
    const x = ((f * (9 + (i % 4) * 3) + i * 190) % 1400) - 160, y = (i * 233) % 1700 + Math.sin(f / 8 + i) * 30;
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 10 + (i % 3) * 6, height: 4 + (i % 2) * 3,
      borderRadius: 4, background: color, opacity: 0.5, filter: 'blur(1px)', transform: `rotate(${f * 6 + i * 40}deg)` }} />;
  });
};

const Habla = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const mouth = f > 6 && f < durationInFrames - 8 && Math.floor(f / 4) % 2 === 0 && f % 23 > 3;
  const blink = (f >= 34 && f < 38) || (f >= 70 && f < 73);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Cam zoom={interpolate(f, [0, durationInFrames], [1.03, 1.12]) + Math.sin(f / 14) * 0.004} y={Math.sin(f / 18) * 4}>
        <Full src={img('base')} /><Full src={img('boca_p')} opacity={mouth ? 1 : 0} /><Full src={img('ojos_p')} opacity={blink ? 1 : 0} />
      </Cam>
      <Viento n={10} />
      <Vignette />
      <Caption text="Ella creía que yo no sabía nada…" />
      <Flash />
    </AbsoluteFill>
  );
};

const Celular = () => {
  const f = useCurrentFrame(); const { fps, durationInFrames } = useVideoConfig();
  const hit = spring({ frame: f, fps, config: { damping: 10, stiffness: 180 } });
  const glow = 0.25 + 0.15 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Cam zoom={1.25 - hit * 0.12 + interpolate(f, [0, durationInFrames], [0, 0.06])} oy={45}><Full src={img('celular')} /></Cam>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 45% 62%, rgba(220,240,255,${glow}) 0%, transparent 35%)` }} />
      <Vignette />
      <Caption text="Pero yo ya había visto los mensajes." color="#ffd166" />
      <Flash k={0.6} />
    </AbsoluteFill>
  );
};

const Espalda = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const fade = interpolate(f, [durationInFrames - 15, durationInFrames], [0, 1], { extrapolateLeft: 'clamp' });
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Cam zoom={interpolate(f, [0, durationInFrames], [1.15, 1.02])} x={interpolate(f, [0, durationInFrames], [-30, 20])} oy={60}>
        <Full src={img('espalda')} />
      </Cam>
      <AbsoluteFill style={{ background: 'linear-gradient(200deg, rgba(255,170,80,0.35), transparent 60%)', mixBlendMode: 'screen' }} />
      <Viento n={22} color="#ffcf8a" />
      <Vignette />
      <Caption text="Y esa misma tarde… le di la sorpresa." />
      <Flash />
      <AbsoluteFill style={{ background: '#000', opacity: fade }} />
    </AbsoluteFill>
  );
};

export const Historia3 = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Sequence durationInFrames={90}><Habla /></Sequence>
    <Sequence from={90} durationInFrames={66}><Celular /></Sequence>
    <Sequence from={156} durationInFrames={84}><Espalda /></Sequence>
  </AbsoluteFill>
);
