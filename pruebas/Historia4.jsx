// Imitación del formato del género (~10 s): animación 16:9 dentro de un video vertical con barras negras.
// Ritmo medido en un video de referencia: tomas tranquilas de 3 s, tensión con cortes de 0.6–1.5 s,
// boca con 3 formas cambiando cada 3–4 cuadros, gestos por cambio de pose, líneas de velocidad en momentos fuertes.
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

const FONT = "'Montserrat',sans-serif";
const img = (n) => staticFile(`h16/${n}.png`);
const STRIP_H = 608, STRIP_Y = (1920 - STRIP_H) / 2;

const Full = ({ src, opacity = 1 }) => <Img src={src} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity }} />;
const Cam = ({ zoom = 1, x = 0, y = 0, ox = 50, oy = 45, children }) => (
  <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${zoom})`, transformOrigin: `${ox}% ${oy}%` }}>{children}</AbsoluteFill>
);
const Flash = ({ k = 0.3 }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [k, 0], { extrapolateRight: 'clamp' }) }} />;
};
// Líneas de velocidad diagonales (las del género, no radiales)
const Streaks = ({ color = '#fff', n = 26, opacity = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox="0 0 1080 608" style={{ position: 'absolute', inset: 0, opacity }}>
      {Array.from({ length: n }, (_, i) => {
        const y = ((i * 97 + f * 40) % 900) - 150, x = ((i * 173) % 1300) - 200, len = 260 + (i % 5) * 80;
        return <line key={i} x1={x} y1={y} x2={x + len} y2={y - len * 0.35} stroke={color} strokeWidth={2 + (i % 3)} strokeLinecap="round" />;
      })}
    </svg>
  );
};

// Toma 1: habla. Boca: secuencia irregular de 3 formas, cada una 3–4 cuadros; parpadeo; cámara a la deriva.
const MOUTH = ['m1', 'm2', 'm1', 'm3', 'm2', 'm1', 'm2', 'm3', 'm1', 'm1', 'm2', 'm1', 'm3', 'm2', 'm1', 'base', 'base'];
const Habla = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  const i = Math.floor(f / (f % 7 < 4 ? 3 : 4));
  const talking = f > 4 && f < durationInFrames - 10;
  const frame = (f >= 52 && f < 55) ? 'ojos' : talking ? MOUTH[i % MOUTH.length] : 'base';
  return (
    <Cam zoom={interpolate(f, [0, durationInFrames], [1.02, 1.08])} x={interpolate(f, [0, durationInFrames], [10, -10])}>
      <Full src={img(frame)} />
    </Cam>
  );
};
const Gesto = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 160 } });
  return <Cam zoom={1.12 - s * 0.05} oy={35} y={Math.sin(f / 6) * 2}><Full src={img('gesto')} /></Cam>;
};
const Celular = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <Cam zoom={interpolate(f, [0, durationInFrames], [1.25, 1.45])} ox={14} oy={80}><Full src={img('celular')} /></Cam>;
};
const Shock = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const hit = spring({ frame: f, fps, config: { damping: 7, stiffness: 260 } }); const k = Math.max(0, 1 - f / 12);
  return (
    <>
      <Cam zoom={1.35 - hit * 0.15} oy={35} x={Math.sin(f * 2.9) * 14 * k} y={Math.cos(f * 3.4) * 10 * k}><Full src={img('shock')} /></Cam>
      <Streaks color="#ffb3a8" opacity={0.55} />
    </>
  );
};
const BocaECU = () => {
  const f = useCurrentFrame();
  const m = ['m2', 'm3', 'm2', 'm1', 'm2', 'm3'][Math.floor(f / 3) % 6];
  return (
    <>
      <Cam zoom={3.6} ox={52} oy={41} x={Math.sin(f * 3) * 4}><Full src={img(m)} /></Cam>
      <Streaks n={30} opacity={0.45} />
    </>
  );
};
const Enojo = () => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return (
    <>
      <Cam zoom={interpolate(f, [0, durationInFrames], [1.2, 1.42])} oy={32} x={Math.sin(f * 1.7) * 1.5}><Full src={img('enojo')} /></Cam>
      <Streaks color="#9cc4ff" opacity={0.4} />
      <AbsoluteFill style={{ background: '#000', opacity: interpolate(f, [durationInFrames - 10, durationInFrames], [0, 1], { extrapolateLeft: 'clamp' }) }} />
    </>
  );
};

// Subtítulo debajo de la franja (en la barra negra, sin tapar el dibujo)
const Sub = ({ text, color = '#fff' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', top: STRIP_Y + STRIP_H + 60, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 700,
      fontSize: 54, lineHeight: 1.2, color, opacity: interpolate(f, [0, 4], [0, 1], { extrapolateRight: 'clamp' }) }}>{text}</div>
  );
};

const SHOTS = [
  [0, 96, Habla, 'Ella creía que yo no sabía nada…'],
  [96, 54, Gesto, '…pero yo ya lo sabía todo.'],
  [150, 42, Celular, 'Vi los mensajes esa misma noche.'],
  [192, 30, Shock, 'Era mi mejor amigo.', '#ffd166'],
  [222, 24, BocaECU, '¿Y todavía se reían de mí?', '#ffd166'],
  [246, 54, Enojo, 'Ahora me tocaba a mí.'],
];

export const Historia4 = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <div style={{ position: 'absolute', top: STRIP_Y - 150, width: '100%', textAlign: 'center', fontFamily: "'DejaVu Serif',serif",
      fontSize: 46, letterSpacing: 4, color: '#f2f2f2' }}>LO QUE ELLA NO SABÍA</div>
    <div style={{ position: 'absolute', top: STRIP_Y - 85, width: '100%', textAlign: 'center', fontFamily: FONT, fontSize: 30, color: '#aaa' }}>Parte 1</div>
    {SHOTS.map(([from, dur, C, text, color]) => (
      <Sequence key={from} from={from} durationInFrames={dur}>
        <div style={{ position: 'absolute', top: STRIP_Y, left: 0, width: 1080, height: STRIP_H, overflow: 'hidden' }}>
          <C /><Flash k={from === 192 ? 0.8 : 0.25} />
        </div>
        <Sub text={text} color={color} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
