// Muestra de 5 s: Vale feliz -> sorprendida -> llorando, con cámara, efectos y subtítulos.
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { Vale } from './Vale';
import { Cuarto } from './Cuarto';

const FONT = "'Montserrat','DejaVu Sans',sans-serif";

// Líneas de manga alrededor para el momento de impacto
const SpeedLines = () => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <rect width="1080" height="1920" fill="#ffe066" opacity={0.55} />
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2 + (f % 2) * 0.03;
        const r1 = 520 + ((i * 37) % 120), r2 = 1500;
        const w = 0.012 + ((i * 13) % 7) * 0.002;
        const p = (r, da) => `${540 + Math.cos(a + da) * r} ${820 + Math.sin(a + da) * r}`;
        return <path key={i} d={`M ${p(r1, 0)} L ${p(r2, -w)} L ${p(r2, w)} Z`} fill="#1a1a1a" opacity={0.85} />;
      })}
    </svg>
  );
};

const Caption = ({ text, color }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 10, stiffness: 220 } });
  return (
    <div style={{ position: 'absolute', top: 1450, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 86,
      lineHeight: 1.1, color, textTransform: 'uppercase', WebkitTextStroke: '16px #000', paintOrder: 'stroke fill',
      textShadow: '0 10px 0 rgba(0,0,0,0.35)', transform: `scale(${0.6 + 0.4 * s}) rotate(${(1 - s) * -4}deg)` }}>{text}</div>
  );
};

const Shot = ({ mood, text, color, zoomFrom, zoomTo, punch }) => {
  const f = useCurrentFrame(); const { fps, durationInFrames } = useVideoConfig();
  const hit = spring({ frame: f, fps, config: { damping: 9, stiffness: 200 } });
  const zoom = interpolate(f, [0, 50], [zoomFrom, zoomTo], { extrapolateRight: 'clamp' }) + (punch ? (1 - hit) * 0.25 : 0);
  const shakeX = punch && f < 10 ? Math.sin(f * 3) * (10 - f) * 2 : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `translateX(${shakeX}px) scale(${zoom})`, transformOrigin: '540px 820px' }}>
        <Cuarto />
        {mood === 'sorprendida' && <SpeedLines />}
        {mood === 'llorando' && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(40,70,140,0.45), rgba(20,30,80,0.6))' }} />}
        <Vale mood={mood} />
      </AbsoluteFill>
      <Caption text={text} color={color} />
      {/* destello de corte */}
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [punch ? 0.8 : 0.4, 0], { extrapolateRight: 'clamp' }) }} />
    </AbsoluteFill>
  );
};

export const Demo = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <Sequence durationInFrames={50}><Shot mood="feliz" text="Hoy cumplía 16 años" color="#fff" zoomFrom={1} zoomTo={1.06} /></Sequence>
    <Sequence from={50} durationInFrames={50}><Shot mood="sorprendida" text="¡¿Y mi familia lo olvidó?!" color="#ffd166" zoomFrom={1.15} zoomTo={1.2} punch /></Sequence>
    <Sequence from={100} durationInFrames={50}><Shot mood="llorando" text="Nadie me felicitó…" color="#8fd3ff" zoomFrom={1.08} zoomTo={1.14} /></Sequence>
  </AbsoluteFill>
);
