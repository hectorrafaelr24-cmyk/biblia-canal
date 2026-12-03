// Prueba v3 (~7 s): toma que habla (boca + parpadeo con parches), shock con golpe, llanto con lluvia.
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FONT = "'Montserrat',sans-serif";
const img = (n) => staticFile(`h3/${n}.png`);

const Caption = ({ text, color = '#fff' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ position: 'absolute', bottom: 330, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 800,
      fontSize: 62, lineHeight: 1.15, color, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill',
      transform: `translateY(${(1 - s) * 30}px)`, opacity: s }}>{text}</div>
  );
};

const Frame = ({ children, zoom, x = 0, y = 0, originY = 35 }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})`, transformOrigin: `50% ${originY}%` }}>{children}</AbsoluteFill>
);
const Full = ({ src, opacity = 1 }) => (
  <Img src={src} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity }} />
);
const Vignette = () => <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />;
const Flash = ({ strong }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 5], [strong ? 0.9 : 0.35, 0], { extrapolateRight: 'clamp' }) }} />;
};

// Toma 1: habla. Boca alterna cada 4 cuadros; parpadeo en el cuadro 30; respiración y zoom lento.
const Habla = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const talking = f > 6 && f < durationInFrames - 8;
  const mouth = talking && Math.floor(f / 4) % 2 === 0 && f % 23 > 3; // pausas naturales
  const blink = (f >= 30 && f < 34) || (f >= 58 && f < 61);
  const zoom = interpolate(f, [0, durationInFrames], [1.04, 1.12]) + Math.sin(f / 14) * 0.004;
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Frame zoom={zoom} y={Math.sin(f / 18) * 4}>
        <Full src={img('base')} />
        <Full src={img('boca_p')} opacity={mouth ? 1 : 0} />
        <Full src={img('ojos_p')} opacity={blink ? 1 : 0} />
      </Frame>
      <Vignette />
      <Caption text="Esa noche le pregunté a mi novio dónde estaba…" />
      <Flash />
    </AbsoluteFill>
  );
};

// Toma 2: shock. Golpe de zoom, temblor, líneas de impacto.
const Shock = () => {
  const f = useCurrentFrame(); const { fps, durationInFrames } = useVideoConfig();
  const hit = spring({ frame: f, fps, config: { damping: 8, stiffness: 240 } });
  const k = Math.max(0, 1 - f / 14);
  const zoom = 1.3 - hit * 0.18 + interpolate(f, [0, durationInFrames], [0, 0.05]);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Frame zoom={zoom} x={Math.sin(f * 2.7) * 24 * k} y={Math.cos(f * 3.3) * 18 * k} originY={30}>
        <Full src={img('shock')} />
      </Frame>
      <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, opacity: 0.55 * k + 0.15 }}>
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2 + (f % 2) * 0.04, r1 = 560 + ((i * 53) % 140), r2 = 1600, w = 0.01 + (i % 4) * 0.003;
          const p = (r, d) => `${540 + Math.cos(a + d) * r} ${700 + Math.sin(a + d) * r}`;
          return <path key={i} d={`M ${p(r1, 0)} L ${p(r2, -w)} L ${p(r2, w)} Z`} fill="#fff" />;
        })}
      </svg>
      <Vignette />
      <Caption text="Y me mandó una foto… con mi mejor amiga." color="#ffd166" />
      <Flash strong />
    </AbsoluteFill>
  );
};

// Toma 3: llanto. Acercamiento lento desde arriba, tinte frío y lluvia en la ventana.
const Llanto = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const zoom = interpolate(f, [0, durationInFrames], [1.02, 1.14]);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#000' }}>
      <Frame zoom={zoom} originY={30}><Full src={img('llanto')} /></Frame>
      <AbsoluteFill style={{ background: 'rgba(50,90,180,0.45)', mixBlendMode: 'soft-light' }} />
      {Array.from({ length: 40 }, (_, i) => {
        const x = (i * 137) % 1080, y = ((f * (38 + (i % 5) * 6) + i * 211) % 2200) - 200;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 2, height: 70, background: 'rgba(200,220,255,0.35)', transform: 'rotate(12deg)' }} />;
      })}
      <Vignette />
      <Caption text="No sabía si llorar… o gritar." color="#bfe3ff" />
      <Flash />
    </AbsoluteFill>
  );
};

export const Historia2 = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Sequence durationInFrames={78}><Habla /></Sequence>
    <Sequence from={78} durationInFrames={57}><Shock /></Sequence>
    <Sequence from={135} durationInFrames={75}><Llanto /></Sequence>
  </AbsoluteFill>
);
