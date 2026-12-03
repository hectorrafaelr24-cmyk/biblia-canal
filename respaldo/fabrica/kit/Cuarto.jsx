// Fondo del kit: cuarto de Vale (SVG). Nubes y lucecitas animadas.
import { useCurrentFrame } from 'remotion';

const LINE = '#4a3550';

export const Cuarto = () => {
  const f = useCurrentFrame();
  const bulbs = ['#ffd166', '#ff8fab', '#8ecae6', '#b8f2a0', '#ffd166', '#ff8fab', '#8ecae6', '#b8f2a0', '#ffd166'];
  return (
    <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f9d8e6" /><stop offset="1" stopColor="#e9b9d4" /></linearGradient>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7ec8f2" /><stop offset="1" stopColor="#ffd6a5" /></linearGradient>
        <radialGradient id="luz" cx="0.2" cy="0.25" r="0.8"><stop offset="0" stopColor="#fff6d8" stopOpacity="0.55" /><stop offset="1" stopColor="#fff6d8" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#pared)" />
      {/* papel tapiz de estrellitas */}
      {Array.from({ length: 40 }, (_, i) => (
        <text key={i} x={(i % 8) * 140 + ((i >> 3) % 2) * 70 + 20} y={Math.floor(i / 8) * 170 + 120} fontSize={34} fill="#ffffff" opacity={0.35}>✦</text>
      ))}
      {/* ventana */}
      <rect x={70} y={240} width={400} height={560} rx={20} fill="url(#cielo)" stroke={LINE} strokeWidth={10} />
      {[0, 1].map((i) => {
        const x = ((f * (1.2 + i * 0.6) + i * 220) % 560) - 120;
        return (
          <g key={i} transform={`translate(${70 + x} ${330 + i * 150})`} opacity={0.95}>
            <ellipse cx={0} cy={20} rx={70} ry={30} fill="#fff" /><ellipse cx={40} cy={0} rx={50} ry={36} fill="#fff" /><ellipse cx={-40} cy={8} rx={40} ry={28} fill="#fff" />
          </g>
        );
      })}
      <rect x={60} y={230} width={420} height={580} rx={24} fill="none" stroke="#ffffff" strokeWidth={18} />
      <path d="M 270 240 L 270 800 M 70 520 L 470 520" stroke="#ffffff" strokeWidth={14} />
      {/* cortinas */}
      <path d="M 30 200 Q 90 500 40 860 L 120 860 Q 150 500 120 200 Z" fill="#c77dff" stroke={LINE} strokeWidth={6} />
      <path d="M 420 200 Q 390 500 430 860 L 510 860 Q 560 500 500 200 Z" fill="#c77dff" stroke={LINE} strokeWidth={6} />
      <rect x={20} y={185} width={510} height={24} rx={12} fill="#7b4f9d" />
      {/* póster */}
      <g transform={`rotate(4 870 430)`}>
        <rect x={730} y={260} width={280} height={360} rx={14} fill="#2b2d42" stroke={LINE} strokeWidth={8} />
        <circle cx={870} cy={400} r={90} fill="#ef476f" /><circle cx={870} cy={400} r={50} fill="#ffd166" />
        <rect x={770} y={530} width={200} height={22} rx={11} fill="#8ecae6" /><rect x={800} y={565} width={140} height={16} rx={8} fill="#8ecae6" opacity={0.7} />
      </g>
      {/* repisa con plantas y libros */}
      <rect x={700} y={760} width={340} height={22} rx={8} fill="#9c6644" stroke={LINE} strokeWidth={6} />
      <path d="M 760 760 L 770 690 L 830 690 L 840 760 Z" fill="#e07a5f" stroke={LINE} strokeWidth={6} />
      <path d="M 800 690 Q 760 610 780 580 M 800 690 Q 810 600 840 590 M 800 690 Q 850 640 870 640" stroke="#52b788" strokeWidth={16} fill="none" strokeLinecap="round" />
      {['#ef476f', '#118ab2', '#ffd166', '#06d6a0'].map((c, i) => (
        <rect key={c} x={900 + i * 30} y={680 - (i % 2) * 14} width={26} height={80 + (i % 2) * 14} rx={4} fill={c} stroke={LINE} strokeWidth={5} />
      ))}
      {/* lucecitas que parpadean */}
      <path d="M 0 150 Q 270 230 540 150 Q 810 70 1080 150" stroke="#5c4d63" strokeWidth={5} fill="none" />
      {bulbs.map((c, i) => {
        const x = i * 135; const y = 150 + Math.sin((i / 8) * Math.PI * 2) * -40 + 18;
        const on = 0.55 + 0.45 * Math.abs(Math.sin(f / 9 + i));
        return <g key={i}><circle cx={x} cy={y} r={30} fill={c} opacity={on * 0.35} /><circle cx={x} cy={y} r={13} fill={c} opacity={on} /></g>;
      })}
      {/* cama */}
      <rect x={0} y={1330} width={1080} height={590} fill="#d4a5c7" />
      <path d="M 0 1330 Q 540 1260 1080 1330 L 1080 1420 Q 540 1360 0 1420 Z" fill="#fff0f6" stroke={LINE} strokeWidth={6} />
      <rect width="1080" height="1920" fill="url(#luz)" />
    </svg>
  );
};
