// MotionVideo v2: mismo formato de entrada que la v1 (beats con duration/audio/broll + scene del Claude Director).
// Cambios de diseño: una paleta por video, fondo vivo, transiciones con barrido, cámara con golpe, subtítulos tipo TikTok.
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig, Easing, delayRender, continueRender } from 'remotion';

const FONT = "'Montserrat','DejaVu Sans','Noto Color Emoji',sans-serif";
const toUrl = (p) => (!p ? null : /^https?:/.test(p) ? p : `http://localhost:${process.env.REMOTION_PORT || 3000}${p}`);
const stroke = (w) => ({ WebkitTextStroke: `${w}px #000`, paintOrder: 'stroke fill' });
const rnd = (s) => { const x = Math.sin(s * 9301.7 + 49297.3) * 233280; return x - Math.floor(x); };
const clean = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');

// Montserrat desde Google Fonts; si no hay internet, sigue con DejaVu en vez de fallar el render
if (typeof document !== 'undefined' && !document.getElementById('mv-font')) {
  const h = delayRender('Cargando Montserrat');
  const link = document.createElement('link');
  link.id = 'mv-font'; link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@700;900&display=block';
  link.onload = () => document.fonts.load("900 100px 'Montserrat'").finally(() => continueRender(h));
  link.onerror = () => continueRender(h);
  document.head.appendChild(link);
}

// Una sola paleta por video (elegida por el título): todo el video se ve del mismo diseño
const PALETTES = [
  { bg1: '#14072e', bg2: '#4a1080', accent: '#ffd23f', accent2: '#ff4d8d', ink: '#0b0418' },
  { bg1: '#03142b', bg2: '#0d4a85', accent: '#3df5c8', accent2: '#ffb02e', ink: '#021022' },
  { bg1: '#240612', bg2: '#8a1538', accent: '#ffd166', accent2: '#4cc9f0', ink: '#1a0410' },
  { bg1: '#071a10', bg2: '#14532d', accent: '#c6ff3d', accent2: '#ff7a3d', ink: '#04120a' },
  { bg1: '#1b1036', bg2: '#c2304a', accent: '#fff275', accent2: '#5ef2ff', ink: '#140b28' },
];
const pickPalette = (seed = '') => {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTES[h % PALETTES.length];
};

const useEnter = (delay = 0, damping = 12) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness: 170 } });
};

// ---------- fondo y piezas ----------
const Background = ({ p }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const blob = (color, x, y, size, speed) => (
    <div style={{ position: 'absolute', width: size, height: size, borderRadius: '50%', background: color, opacity: 0.35, filter: 'blur(120px)',
      left: x + Math.sin(t * speed) * 160, top: y + Math.cos(t * speed * 0.8) * 200 }} />
  );
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${160 + Math.sin(t * 0.4) * 25}deg, ${p.bg1}, ${p.bg2})`, overflow: 'hidden' }}>
      {blob(p.accent, -200, 200, 900, 0.5)}
      {blob(p.accent2, 500, 1100, 1000, 0.35)}
      <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.10) 2px, transparent 2px)',
        backgroundSize: '48px 48px', backgroundPosition: `0px ${(f * 0.6) % 48}px` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55) 100%)' }} />
    </AbsoluteFill>
  );
};

// Zona de la escena (arriba/centro); los subtítulos van abajo
const Stage = ({ children }) => (
  <AbsoluteFill style={{ top: 330, height: 900, alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>{children}</AbsoluteFill>
);

const Emoji = ({ e, size, delay = 0 }) => {
  const f = useCurrentFrame(); const s = useEnter(delay, 9);
  if (!e) return null;
  return <div style={{ fontFamily: FONT, fontSize: size, lineHeight: 1, filter: 'drop-shadow(0 18px 0 rgba(0,0,0,0.25))',
    transform: `scale(${s}) translateY(${Math.sin(f / 9) * 14}px) rotate(${Math.sin(f / 14) * 6}deg)` }}>{e}</div>;
};

const Headline = ({ text, p, delay = 3, color, max = 210 }) => {
  const s = useEnter(delay, 10);
  if (!text) return null;
  const size = Math.min(max, Math.max(90, 1300 / Math.max(4, text.length)));
  return <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.95, textAlign: 'center', textTransform: 'uppercase',
    color: color || p.accent, maxWidth: 960, padding: '0 30px', ...stroke(16), textShadow: `0 16px 0 ${p.ink}`,
    transform: `scale(${s}) rotate(${(1 - s) * -10}deg)` }}>{text}</div>;
};

const Walker = ({ color, size = 1, walking = true, frame = 0 }) => {
  const sw = walking ? Math.sin(frame / 3) * 22 : 0;
  return (
    <svg width={120 * size} height={220 * size} viewBox="0 0 120 220">
      <circle cx="60" cy="25" r="20" fill={color} />
      <rect x="45" y="50" width="30" height="80" rx="14" fill={color} />
      <g transform={`rotate(${sw} 60 125)`}><rect x="50" y="120" width="16" height="90" rx="8" fill={color} /></g>
      <g transform={`rotate(${-sw} 60 125)`}><rect x="54" y="120" width="16" height="90" rx="8" fill={color} /></g>
      <g transform={`rotate(${-sw * 0.8} 60 60)`}><rect x="38" y="55" width="13" height="70" rx="6" fill={color} /></g>
      <g transform={`rotate(${sw * 0.8} 60 60)`}><rect x="69" y="55" width="13" height="70" rx="6" fill={color} /></g>
    </svg>
  );
};

// ---------- ilustraciones (Flux) ----------
// Fondo: la misma ilustración, desenfocada y teñida con la paleta
const ImageBackdrop = ({ src, p }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img src={src} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) saturate(1.3)', transform: `scale(${1.3 + f * 0.0008})` }} />
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.bg1}d9 0%, ${p.bg2}99 50%, ${p.bg1}e6 100%)` }} />
    </AbsoluteFill>
  );
};

// Ilustración principal: tarjeta que entra con rebote y se mueve lento (Ken Burns), con la frase pegada como sticker
const ImageCard = ({ beat, sc, p, f, frames }) => {
  const s = useEnter(0, 11);
  const sticker = useEnter(8, 9);
  const zoom = interpolate(f, [0, frames], [1.05, 1.18]);
  const dx = interpolate(f, [0, frames], [-20, 20]);
  const text = sc.big_text || (beat.emphasis_words || [])[0] || '';
  return (
    <AbsoluteFill>
      <div style={{ position: 'absolute', top: 330, left: 110, width: 860, height: 860, borderRadius: 56, overflow: 'hidden', border: '12px solid #000',
        boxShadow: `0 28px 0 ${p.ink}`, transform: `scale(${s}) rotate(${(1 - s) * 8 + Math.sin(f / 30) * 1.2}deg)` }}>
        <Img src={beat.image} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom}) translateX(${dx}px)` }} />
      </div>
      {text ? (
        <div style={{ position: 'absolute', top: 1110, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: p.accent, border: '10px solid #000', borderRadius: 28, padding: '6px 34px', boxShadow: `0 14px 0 ${p.ink}`,
            transform: `rotate(-3deg) scale(${sticker})`, fontFamily: FONT, fontWeight: 900, fontSize: Math.min(110, 1200 / Math.max(4, text.length)),
            color: p.ink, textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{text}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Escenas donde la ilustración es la protagonista; las de datos (contador, cuadrícula, pregunta, cta) quedan animadas encima del fondo
const IMAGE_MAIN = new Set(['big_text', 'stock', 'walkers', 'crowd', 'traffic_light']);

// ---------- escenas ----------
const BigText =({ beat, sc, p }) => (
  <Stage>
    <Emoji e={sc.emoji} size={260} />
    <div style={{ height: 30 }} />
    <Headline text={sc.big_text || (beat.emphasis_words || [])[0] || ''} p={p} />
  </Stage>
);

const S = {
  big_text: BigText,

  // Clip real teñido con la paleta para que no rompa el estilo gráfico
  stock: ({ beat, sc, p, f, frames }) => (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${1.08 + interpolate(f, [0, frames], [0, 0.08])})` }}>
        <OffthreadVideo src={toUrl(beat.broll)} muted style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(0.6) contrast(1.1)' }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${p.bg1}cc 0%, ${p.bg2}55 45%, ${p.bg1}ee 100%)` }} />
      <Stage><Headline text={sc.big_text} p={p} max={150} /></Stage>
    </AbsoluteFill>
  ),

  question: ({ sc, p, f }) => {
    const s = useEnter(0, 8);
    return (
      <Stage>
        <div style={{ position: 'relative', width: 420, height: 420, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {[0, 12, 24].map((d) => {
            const t = ((f + d) % 36) / 36;
            return <div key={d} style={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', border: `10px solid ${p.accent2}`,
              transform: `scale(${1 + t * 0.9})`, opacity: 1 - t }} />;
          })}
          <div style={{ width: 420, height: 420, borderRadius: '50%', background: p.accent2, display: 'flex', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${s}) rotate(${Math.sin(f / 8) * 8}deg)`, boxShadow: `0 20px 0 ${p.ink}`, fontFamily: FONT, fontWeight: 900,
            fontSize: sc.emoji ? 230 : 300, color: '#fff', ...stroke(12) }}>{sc.emoji || '?'}</div>
        </div>
        <div style={{ height: 60 }} />
        <Headline text={sc.big_text} p={p} delay={8} max={150} color="#fff" />
      </Stage>
    );
  },

  counter: ({ sc, p, f, frames }) => {
    const { fps } = useVideoConfig(); const s = useEnter(0, 11);
    const prog = interpolate(f, [4, Math.max(5, Math.min(frames * 0.7, fps * 1.4))], [0, 1],
      { easing: Easing.out(Easing.cubic), extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const value = Math.round((sc.number || 0) * prog).toLocaleString('es-MX');
    const R = 300, C = 2 * Math.PI * R;
    return (
      <Stage>
        <div style={{ position: 'relative', width: 700, height: 700, transform: `scale(${s})` }}>
          <svg width={700} height={700} style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
            <circle cx={350} cy={350} r={R} stroke="rgba(255,255,255,0.15)" strokeWidth={40} fill="none" />
            <circle cx={350} cy={350} r={R} stroke={p.accent} strokeWidth={40} fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - prog)} />
          </svg>
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            {sc.emoji ? <div style={{ fontFamily: FONT, fontSize: 110 }}>{sc.emoji}</div> : null}
            <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: value.length > 6 ? 130 : 190, color: '#fff', ...stroke(14),
              fontVariantNumeric: 'tabular-nums' }}>{value}</div>
          </AbsoluteFill>
        </div>
        <Headline text={sc.big_text} p={p} delay={10} max={110} color={p.accent2} />
      </Stage>
    );
  },

  icon_grid: ({ sc, p, f }) => {
    const { fps } = useVideoConfig();
    const n = Math.min(20, Math.max(0, sc.number || 0));
    return (
      <Stage>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 150px)', gap: 22 }}>
          {Array.from({ length: 20 }, (_, i) => {
            const on = i < n;
            const s = spring({ frame: f - i * 2, fps, config: { damping: 10, stiffness: 200 } });
            return <div key={i} style={{ width: 150, height: 150, borderRadius: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: FONT, fontSize: 90, background: on ? p.accent : 'rgba(255,255,255,0.08)', transform: `scale(${s})`,
              boxShadow: on ? `0 10px 0 ${p.ink}` : 'none', opacity: on ? 1 : 0.35, filter: on ? 'none' : 'grayscale(1)' }}>{sc.emoji || ''}</div>;
          })}
        </div>
        <div style={{ height: 40 }} />
        <Headline text={sc.big_text || `${n} de 20`} p={p} delay={20} max={130} color="#fff" />
      </Stage>
    );
  },

  traffic_light: ({ sc, p, f, frames }) => {
    const s = useEnter(0, 11);
    const green = f > frames - 22;
    return (
      <Stage>
        <div style={{ width: 400, height: 640, background: '#111', borderRadius: 60, border: '12px solid #000', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'space-evenly', transform: `scale(${s})`, boxShadow: `0 20px 0 ${p.ink}` }}>
          <div style={{ opacity: green ? 0.15 : 1, filter: green ? 'none' : 'drop-shadow(0 0 40px #ff3b3b)' }}><Walker color="#ff3b3b" walking={false} size={1.1} /></div>
          <div style={{ opacity: green ? 1 : 0.15, filter: green ? 'drop-shadow(0 0 40px #3bff7a)' : 'none' }}><Walker color="#3bff7a" walking={green} frame={f} size={1.1} /></div>
        </div>
        <div style={{ height: 40 }} />
        <Headline text={sc.big_text} p={p} delay={8} max={130} />
      </Stage>
    );
  },

  crowd: ({ sc, p, f, frames }) => {
    const { fps } = useVideoConfig();
    const routes = [[[0, 400], [1080, 400]], [[1080, 750], [0, 750]], [[260, 0], [260, 1000]], [[820, 1000], [820, 0]], [[120, 100], [960, 900]], [[960, 100], [120, 900]]];
    const cols = [p.accent, p.accent2, '#ffffff', p.bg2];
    const n = sc.number ? Math.round(interpolate(f, [0, Math.max(1, frames - 15)], [0, sc.number], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })) : null;
    const z = spring({ frame: f, fps, config: { damping: 12 } });
    return (
      <AbsoluteFill>
        <AbsoluteFill style={{ top: 330, height: 1000, transform: `scale(${1.25 - 0.2 * z})` }}>
          <svg width="1080" height="1000" style={{ position: 'absolute' }}>
            {Array.from({ length: 220 }).map((_, i) => {
              const r = routes[i % routes.length]; const lane = (rnd(i) - 0.5) * 90; const t = (rnd(i + 3) + f * (0.006 + rnd(i + 7) * 0.006)) % 1;
              const horiz = Math.abs(r[1][0] - r[0][0]) > Math.abs(r[1][1] - r[0][1]);
              const x = r[0][0] + (r[1][0] - r[0][0]) * t, y = r[0][1] + (r[1][1] - r[0][1]) * t;
              return <circle key={i} cx={x + (horiz ? 0 : lane)} cy={y + (horiz ? lane : 0)} r={12} fill={cols[i % cols.length]} />;
            })}
          </svg>
        </AbsoluteFill>
        {n !== null && (
          <Stage>
            <div style={{ background: p.accent, borderRadius: 40, padding: '10px 50px', boxShadow: `0 16px 0 ${p.ink}`, border: '10px solid #000',
              fontFamily: FONT, fontWeight: 900, fontSize: 170, color: p.ink }}>{n.toLocaleString('es-MX')}</div>
          </Stage>
        )}
      </AbsoluteFill>
    );
  },

  walkers: ({ sc, p, f }) => (
    <Stage>
      <div style={{ position: 'relative', width: 1080, height: 420, overflow: 'hidden' }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ position: 'absolute', top: 120 + (i % 2) * 40, left: ((i * 260 + f * 9) % 1400) - 200 }}>
            <Walker color={[p.accent, '#ffffff', p.accent2][i % 3]} frame={f + i * 5} size={1} />
          </div>
        ))}
      </div>
      <Headline text={sc.big_text} p={p} max={150} />
    </Stage>
  ),

  cta: ({ sc, p, f }) => {
    const s = useEnter(0, 8);
    return (
      <Stage>
        <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 130, color: p.ink, background: p.accent, padding: '40px 90px', borderRadius: 999,
          textTransform: 'uppercase', border: '12px solid #000', boxShadow: '0 22px 0 #000', transform: `scale(${s * (1 + Math.sin(f / 5) * 0.05)})` }}>
          {sc.big_text || 'Sígueme'}
        </div>
        <div style={{ height: 80 }} />
        <div style={{ fontFamily: FONT, fontSize: 220, transform: `translateY(${Math.abs(Math.sin(f / 6)) * -50}px)` }}>{sc.emoji || '👆'}</div>
      </Stage>
    );
  },
};

// ---------- subtítulos ----------
// shortcut: el tiempo de cada palabra se estima por su largo (Kokoro no da tiempos por palabra); si se desfasa, sacar timestamps con Whisper
const Captions = ({ text, emphasis, frames, p }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return null;
  const emph = new Set((emphasis || []).flatMap((e) => e.split(/\s+/)).map(clean));
  const weights = words.map((w) => w.length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const starts = weights.map((w) => { const s = (acc / total) * frames * 0.95; acc += w; return s; });
  let cur = 0;
  starts.forEach((s, i) => { if (f >= s) cur = i; });
  const first = Math.floor(cur / 3) * 3;
  const pop = spring({ frame: f - starts[first], fps, config: { damping: 11, stiffness: 220 } });
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1300, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '8px 22px',
      fontFamily: FONT, fontWeight: 900, fontSize: 92, lineHeight: 1.1, textTransform: 'uppercase', transform: `scale(${0.7 + pop * 0.3})` }}>
      {words.slice(first, first + 3).map((w, i) => {
        const idx = first + i; const active = idx === cur;
        return <span key={idx} style={{ color: emph.has(clean(w)) ? p.accent : '#fff', background: active ? p.accent2 : 'transparent',
          padding: '0 14px', borderRadius: 18, display: 'inline-block', transform: `scale(${active ? 1.08 : 1}) rotate(${active ? -2 : 0}deg)`,
          ...stroke(14), textShadow: '0 10px 0 rgba(0,0,0,0.35)', opacity: idx <= cur ? 1 : 0.55 }}>{w}</span>;
      })}
    </div>
  );
};

// ---------- armado ----------
const Label = ({ text, p }) => {
  const s = useEnter(4, 14);
  if (!text) return null;
  return (
    <div style={{ position: 'absolute', top: 230, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 44, color: p.ink, background: p.accent, padding: '12px 34px', borderRadius: 999,
        textTransform: 'uppercase', letterSpacing: 3, transform: `translateY(${(1 - s) * -80}px)`, opacity: s, boxShadow: '0 10px 0 rgba(0,0,0,0.3)' }}>{text}</div>
    </div>
  );
};

// Barrido de color que tapa el corte entre escenas
const Wipe = ({ p }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 14], [-1400, 1400], { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) skewX(-14deg)` }}>
      <div style={{ position: 'absolute', left: 0, top: -200, width: 220, height: 2400, background: p.accent }} />
      <div style={{ position: 'absolute', left: 240, top: -200, width: 90, height: 2400, background: p.accent2 }} />
    </AbsoluteFill>
  );
};

const Progress = ({ p }) => {
  const f = useCurrentFrame(); const { durationInFrames } = useVideoConfig();
  return <div style={{ position: 'absolute', top: 0, left: 0, height: 14, width: `${(f / durationInFrames) * 100}%`,
    background: `linear-gradient(90deg, ${p.accent}, ${p.accent2})` }} />;
};

const Beat = ({ beat, index, frames, p }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const sc = beat.scene || { type: 'big_text', big_text: '' };
  const type = S[sc.type] ? sc.type : 'big_text';
  const Scene = type === 'stock' && beat.broll ? S.stock
    : beat.image && IMAGE_MAIN.has(type) ? ImageCard
    : type === 'stock' ? BigText : S[type];
  // Golpe de cámara al entrar: fuerte en el gancho, suave en el resto
  const punch = index === 0 ? 0.18 : beat.zoom_punch ? 0.08 : 0.03;
  const enter = spring({ frame: f, fps, config: { damping: 13, stiffness: 160 } });
  const out = interpolate(f, [frames - 6, frames], [1, 0.92], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill>
      {beat.image ? <ImageBackdrop src={beat.image} p={p} /> : null}
      <AbsoluteFill style={{ transform: `scale(${(1 + punch * (1 - enter)) * out})` }}>
        <Scene beat={beat} sc={sc} p={p} f={f} frames={frames} />
        <Label text={sc.label} p={p} />
      </AbsoluteFill>
      <Captions text={beat.text || ''} emphasis={beat.emphasis_words} frames={frames} p={p} />
      {beat.audio && <Audio src={toUrl(beat.audio)} />}
    </AbsoluteFill>
  );
};

export const MotionVideo = ({ beats, fps = 30, title = '' }) => {
  const p = pickPalette(title);
  let from = 0;
  const seqs = beats.map((b, i) => {
    const frames = Math.max(1, Math.ceil((b.duration || 2) * fps)); // igual que v1: no cambia la duración total del video
    const s = { b, i, frames, from };
    from += frames;
    return s;
  });
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <Background p={p} />
      {seqs.map(({ b, i, frames, from }) => (
        <Sequence key={i} from={from} durationInFrames={frames}><Beat beat={b} index={i} frames={frames} p={p} /></Sequence>
      ))}
      {seqs.slice(1).map(({ i, from }) => (
        <Sequence key={`w${i}`} from={from - 7} durationInFrames={15}><Wipe p={p} /></Sequence>
      ))}
      <Progress p={p} />
    </AbsoluteFill>
  );
};
