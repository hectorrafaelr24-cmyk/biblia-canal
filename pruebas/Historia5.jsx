// "La onda": casi no se mueve pero se siente viva. Plano abierto → close-up por recorte de cámara.
// Respira, parpadea lento, habla suave, se le escapa una lágrima (disolvencia), luz de luna y polvo flotando.
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FONT = "'Montserrat',sans-serif";
const img = (n) => staticFile(`onda/${n}.png`);
const STRIP_H = 608, STRIP_Y = (1920 - STRIP_H) / 2;
// aberración cromática barata: dos sombras de color desfasadas
const CA = 'drop-shadow(2px 0 rgba(255,60,90,0.35)) drop-shadow(-2px 0 rgba(80,170,255,0.35))';

const Full = ({ src, opacity = 1 }) => (
  <Img src={src} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity, filter: CA }} />
);
const Polvo = () => {
  const f = useCurrentFrame();
  return Array.from({ length: 18 }, (_, i) => {
    const x = 40 + ((i * 61 + f * (0.4 + (i % 3) * 0.2)) % 420), y = 60 + ((i * 97 - f * (0.3 + (i % 4) * 0.15) + 900) % 520);
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: '50%',
      background: '#dfeaff', opacity: 0.25 + 0.35 * Math.abs(Math.sin(f / 20 + i)) }} />;
  });
};
const Luna = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: 'linear-gradient(115deg, rgba(190,210,255,0.22) 0%, transparent 45%)',
    opacity: 0.8 + 0.2 * Math.sin(f / 25), mixBlendMode: 'screen' }} />;
};

const Abierto = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const blink = f >= 55 && f < 60;
  const breathe = 1 + Math.sin(f / 22) * 0.003;
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(f, [0, durationInFrames], [1.0, 1.1]) * breathe})`, transformOrigin: '35% 50%' }}>
      <Full src={img('base')} /><Full src={img('ojos_w')} opacity={blink ? 1 : 0} />
      <Luna /><Polvo />
    </AbsoluteFill>
  );
};

const Cerca = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const talk = f > 10 && f < 95 && Math.floor(f / 5) % 2 === 1 && f % 31 > 5;       // habla suave, lento
  const blink = (f >= 40 && f < 45) || (f >= 128 && f < 133);
  const tear = interpolate(f, [100, 125], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); // lágrima por disolvencia
  const zoom = interpolate(f, [0, durationInFrames], [2.0, 2.25]) * (1 + Math.sin(f / 22) * 0.004);
  return (
    <AbsoluteFill style={{ transform: `scale(${zoom}) translateY(${Math.sin(f / 30) * 2}px)`, transformOrigin: '41% 17%' }}>
      <Full src={img('cu')} />
      <Full src={img('cu_boca')} opacity={talk && tear < 1 ? 1 : 0} />
      <Full src={img('cu_llora')} opacity={tear} />
      <Full src={img('cu_ojos')} opacity={blink && tear < 0.5 ? 1 : 0} />
      <Luna />
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(f, [durationInFrames - 15, durationInFrames], [0, 1], { extrapolateLeft: 'clamp' }) }} />
    </AbsoluteFill>
  );
};

const Sub = ({ text }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', top: STRIP_Y + STRIP_H + 60, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 700,
    fontSize: 52, lineHeight: 1.2, color: '#fff', opacity: interpolate(f, [0, 6], [0, 1], { extrapolateRight: 'clamp' }) }}>{text}</div>;
};

export const Historia5 = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <div style={{ position: 'absolute', top: STRIP_Y - 150, width: '100%', textAlign: 'center', fontFamily: "'DejaVu Serif',serif", fontSize: 46, letterSpacing: 4, color: '#f2f2f2' }}>LA NOCHE QUE ME RENDÍ</div>
    <div style={{ position: 'absolute', top: STRIP_Y - 85, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 30, color: '#aaa' }}>Parte 1</div>
    <div style={{ position: 'absolute', top: STRIP_Y, left: 0, width: 1080, height: STRIP_H, overflow: 'hidden' }}>
      <Sequence durationInFrames={105}><Abierto /></Sequence>
      <Sequence from={105} durationInFrames={195}><Cerca /></Sequence>
    </div>
    <Sequence durationInFrames={105}><Sub text="Esa noche no pude dormir…" /></Sequence>
    <Sequence from={105} durationInFrames={100}><Sub text="Sonreía como si nada me importara…" /></Sequence>
    <Sequence from={205} durationInFrames={95}><Sub text="…pero por dentro me estaba rompiendo." /></Sequence>
  </AbsoluteFill>
);
