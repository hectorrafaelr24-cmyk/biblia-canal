// Storytime: composición genérica para los episodios. Lee el JSON del episodio (props) y arma todo:
// franja 16:9 en medio del vertical, tomas talk/insert/mood/react, boca con la envolvente del audio,
// parpadeo, lágrima, subtítulos palabra por palabra, música y efectos. Detalle de campos en fabrica/README.md.
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Montserrat';

const { fontFamily } = loadFont('normal', { weights: ['700', '900'], subsets: ['latin', 'latin-ext'] });
const FONT = `${fontFamily},'DejaVu Sans',sans-serif`;
const FPS = 30, W = 1080, STRIP_H = 608, STRIP_Y = (1920 - STRIP_H) / 2, END = 54;
const ACCENT = '#ffd23f', ACCENT2 = '#ff4d8d';
const CA = 'drop-shadow(2px 0 rgba(255,60,90,0.3)) drop-shadow(-2px 0 rgba(80,170,255,0.3))'; // aberración cromática
const clean = (w) => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ]/g, '');
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' };

// Recorta el silencio de inicio y final de cada audio (Kokoro/Aura dejan ~0.5 s) para que el ritmo no se caiga
export const trimBeat = (b) => {
  const n = Math.max(1, Math.round((b.dur ?? b.duration ?? 2.5) * FPS));
  const e = b.env;
  if (!e?.length) return { a: 0, n };
  const on = e.findIndex((v) => v > 0.05);
  if (on < 0) return { a: 0, n };
  const off = e.length - 1 - [...e].reverse().findIndex((v) => v > 0.05);
  const a = Math.max(0, on - 3);
  return { a, n: Math.min(n, off + 9) - a };
};
export const storytimeFrames = (props) => props.beats.reduce((s, b) => s + trimBeat(b).n, 0) + END;

// Encuadres. ox/oy = punto que se quiere ver (en % de la imagen); la cámara lo centra sin salirse de la imagen.
const camFor = (b, type, k, parts, cara) => {
  const close = { z: [2.0, 2.14], ox: cara[0], oy: cara[1] }, medium = { z: [1.3, 1.4], ox: cara[0], oy: cara[1] + 8 };
  const wide = { z: [1.0, 1.08], ox: cara[0], oy: 50 };
  if (type === 'insert') return k === 0 && parts > 1 ? wide : b.camara ?? wide;
  if (b.camara) return b.camara;
  if (type === 'react') return k === 0 ? { z: [2.9, 2.75], ox: cara[0], oy: cara[1] } : { z: [1.35, 1.25], ox: cara[0], oy: cara[1] + 6 };
  if (type === 'mood') return [wide, close][k % 2];
  return [close, medium][k % 2]; // talk: plano / contraplano con la misma imagen
};
// Divide un beat en tomas de ~2.8 s (el ritmo medido del género); react corta rápido: 0.7 s de golpe y luego plano medio
const shotsFor = (b, n, cara) => {
  const type = b.toma || 'talk';
  if (type === 'react') return n > 30 ? [{ from: 0, len: 21, cam: camFor(b, type, 0, 2, cara) }, { from: 21, len: n - 21, cam: camFor(b, type, 1, 2, cara) }] : [{ from: 0, len: n, cam: camFor(b, type, 0, 1, cara) }];
  const parts = Math.max(1, Math.round(n / 84));
  return Array.from({ length: parts }, (_, k) => {
    const from = Math.round((k * n) / parts);
    return { from, len: Math.round(((k + 1) * n) / parts) - from, cam: camFor(b, type, k, parts, cara) };
  });
};

const Layer = ({ src, opacity = 1 }) => (
  <Img src={src} style={{ position: 'absolute', width: '100%', height: '100%', objectFit: 'cover', opacity, filter: CA }} />
);

const Streaks = ({ color = '#fff', n = 26, opacity = 0.5 }) => {
  const f = useCurrentFrame();
  return (
    <svg viewBox={`0 0 ${W} ${STRIP_H}`} style={{ position: 'absolute', inset: 0, opacity }}>
      {Array.from({ length: n }, (_, i) => {
        const y = ((i * 97 + f * 40) % 900) - 150, x = ((i * 173) % 1300) - 200, len = 260 + (i % 5) * 80;
        return <line key={i} x1={x} y1={y} x2={x + len} y2={y - len * 0.35} stroke={color} strokeWidth={2 + (i % 3)} strokeLinecap="round" />;
      })}
    </svg>
  );
};
const Polvo = () => {
  const f = useCurrentFrame();
  return Array.from({ length: 16 }, (_, i) => {
    const x = 40 + ((i * 61 + f * (0.4 + (i % 3) * 0.2)) % 1000), y = 40 + ((i * 97 - f * (0.3 + (i % 4) * 0.15) + 900) % 540);
    return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 3 + (i % 3), height: 3 + (i % 3), borderRadius: '50%',
      background: '#dfeaff', opacity: 0.2 + 0.3 * Math.abs(Math.sin(f / 20 + i)) }} />;
  });
};

// Una toma: cámara (zoom lento + respiración + temblor) sobre la imagen y sus variantes (boca, parpadeo, lágrima)
const Shot = ({ b, shot, a, n, beatFrom, url, seed }) => {
  const f = useCurrentFrame(); // relativo a la toma
  const g = f + shot.from;     // relativo al beat
  const type = b.toma || 'talk';
  const { z: [z0, z1], ox, oy } = shot.cam;
  const k = interpolate(f, [0, shot.len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  let z = (z0 + (z1 - z0) * k) * (1 + Math.sin((beatFrom + g) / 22) * 0.003);
  let sx = 0, sy = 0;
  if (type === 'react') {
    z *= 1 + 0.12 * (1 - spring({ frame: f, fps: FPS, config: { damping: 8, stiffness: 240 } }));
    const d = Math.max(0, 1 - f / 14);
    sx = Math.sin(f * 2.9) * 14 * d; sy = Math.cos(f * 3.4) * 10 * d;
  }
  // boca: 3 formas según el volumen, cambiando "en 2s" (cada 2 cuadros), como el género
  const v = b.env ? b.env[a + Math.floor(g / 2) * 2] ?? 0 : 0;
  const bocas = b.bocas || [];
  const boca = !bocas.length || type === 'mood' ? -1 : v < 0.12 ? -1 : v < 0.45 || bocas.length === 1 ? 0 : bocas.length - 1;
  if (type === 'talk' && !bocas.length) sy -= v * 4; // sin variantes de boca: la cabeza acompaña la voz
  const t = beatFrom + g, blink = b.parpadeo && (t + seed * 17) % 67 < 4 && g > 6;
  const tear = b.lagrima ? interpolate(g, [n * 0.35, n * 0.35 + 25], [0, 1], clamp) : 0;
  // centra el punto (ox, oy) sin dejar ver el borde de la imagen
  const tx = Math.min(0, Math.max(W - W * z, W / 2 - (ox / 100) * W * z)) + sx;
  const ty = Math.min(0, Math.max(STRIP_H - STRIP_H * z, STRIP_H / 2 - (oy / 100) * STRIP_H * z)) + sy;
  const img = (name) => url(`img/${name}.png`);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${z})`, transformOrigin: '0 0' }}>
        <Layer src={img(b.img)} />
        {bocas.map((m, i) => <Layer key={m} src={img(m)} opacity={boca === i && tear < 1 ? 1 : 0} />)}
        {b.lagrima ? <Layer src={img(b.lagrima)} opacity={tear} /> : null}
        {b.parpadeo ? <Layer src={img(b.parpadeo)} opacity={blink && tear < 0.5 ? 1 : 0} /> : null}
      </AbsoluteFill>
      {type === 'mood' ? <Polvo /> : null}
      {type === 'react' ? <>
        <Streaks color="#ffe0d8" opacity={0.5} />
        <AbsoluteFill style={{ boxShadow: `inset 0 0 160px 40px ${b.color || '#ff4d4d'}`, opacity: 0.55 }} />
      </> : null}
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 120px 30px rgba(0,0,0,0.55)' }} />
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(f, [0, 4], [type === 'react' && shot.from === 0 ? 0.85 : 0.2, 0], clamp) }} />
    </AbsoluteFill>
  );
};

// Subtítulos estilo Zodiaco: grupos de hasta 3 palabras (cortan en la puntuación), palabra activa resaltada
const Captions = ({ b, a, n }) => {
  const f = useCurrentFrame();
  let words = b.palabras;
  if (!words?.length) { // sin tiempos: se reparten por largo de palabra
    const ws = (b.texto || '').split(/\s+/).filter(Boolean), tot = ws.reduce((s, w) => s + w.length + 2, 0);
    let acc = 0;
    words = ws.map((w) => { const t = (a + (acc / tot) * n * 0.92) / FPS; acc += w.length + 2; return [w, t]; });
  }
  const starts = words.map(([, t]) => t * FPS - a - 2);
  const groups = []; let cur = [];
  words.forEach(([w], i) => { cur.push(i); if (cur.length === 3 || /[.,!?¡¿…:]$/.test(w)) { groups.push(cur); cur = []; } });
  if (cur.length) groups.push(cur);
  let active = 0;
  starts.forEach((s, i) => { if (f >= s) active = i; });
  const group = groups.find((gr) => gr.includes(active));
  const emph = new Set((b.enfasis || []).map(clean));
  const pop = spring({ frame: f - starts[group[0]], fps: FPS, config: { damping: 11, stiffness: 220 } });
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: STRIP_Y + STRIP_H + 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
      gap: '6px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 84, lineHeight: 1.1, textTransform: 'uppercase', transform: `scale(${0.75 + pop * 0.25})` }}>
      {group.map((i) => {
        const on = i === active, w = words[i][0];
        return <span key={i} style={{ color: emph.has(clean(w)) ? ACCENT : '#fff', background: on ? ACCENT2 : 'transparent', padding: '0 12px', borderRadius: 16,
          display: 'inline-block', transform: `scale(${on ? 1.08 : 1}) rotate(${on ? -2 : 0}deg)`, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill',
          textShadow: '0 8px 0 rgba(0,0,0,0.35)', opacity: f >= starts[i] ? 1 : 0.5 }}>{w}</span>;
      })}
    </div>
  );
};

const EndCard = ({ parte }) => {
  const f = useCurrentFrame();
  const s = spring({ frame: f - 6, fps: FPS, config: { damping: 12 } });
  const sig = (parte || '').match(/\d+/) ? `PARTE ${Number(parte.match(/\d+/)[0]) + 1}` : 'LA SIGUIENTE PARTE';
  return (
    <AbsoluteFill style={{ top: STRIP_Y, height: STRIP_H, background: '#000', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900,
      opacity: interpolate(f, [0, 6], [0, 1], clamp) }}>
      <div style={{ color: '#fff', fontSize: 92, letterSpacing: 6 }}>CONTINUARÁ…</div>
      <div style={{ marginTop: 28, color: '#000', background: ACCENT, fontSize: 46, padding: '10px 34px', borderRadius: 999, transform: `scale(${s})` }}>
        {sig} EN MI PERFIL
      </div>
    </AbsoluteFill>
  );
};

const SFX_DEFAULT = { react: 'golpe', insert: 'whoosh' };

export const Storytime = (props) => {
  const { titulo, parte, beats, base, musica } = props;
  const url = (p) => (/^https?:/.test(p) ? p : base ? `${base}/${p}` : staticFile(p));
  const cara = props.cara || [50, 35];
  const total = storytimeFrames(props);
  let from = 0;
  const items = beats.map((b, i) => {
    const t = trimBeat(b), it = { b, i, from, ...t, shots: shotsFor(b, t.n, b.cara || cara) };
    from += t.n;
    return it;
  });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <div style={{ position: 'absolute', top: STRIP_Y - 190, left: 40, right: 40, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 62,
        lineHeight: 1.05, color: '#fff', letterSpacing: 1 }}>{titulo}</div>
      {parte ? <div style={{ position: 'absolute', top: STRIP_Y - 92, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 32, color: '#000', background: ACCENT, padding: '4px 24px', borderRadius: 999 }}>{parte}</div>
      </div> : null}
      {items.map(({ b, i, from, a, n, shots }) => (
        <Sequence key={i} from={from} durationInFrames={n}>
          <div style={{ position: 'absolute', top: STRIP_Y, left: 0, width: W, height: STRIP_H, overflow: 'hidden' }}>
            {shots.map((s) => (
              <Sequence key={s.from} from={s.from} durationInFrames={s.len}>
                <Shot b={b} shot={s} a={a} n={n} beatFrom={from} url={url} seed={i} />
              </Sequence>
            ))}
          </div>
          <Captions b={b} a={a} n={n} />
          {b.audio ? <Audio src={url(b.audio)} trimBefore={a} /> : null}
          {(b.sfx ?? SFX_DEFAULT[b.toma]) ? <Audio src={url(`sfx/${b.sfx ?? SFX_DEFAULT[b.toma]}.wav`)} volume={0.55} /> : null}
        </Sequence>
      ))}
      <Sequence from={total - END}><EndCard parte={parte} /></Sequence>
      {musica ? <Audio src={url(musica)} loop volume={(f) => 0.14 * interpolate(f, [0, 15, total - 30, total], [0, 1, 1, 0], clamp)} /> : null}
    </AbsoluteFill>
  );
};
