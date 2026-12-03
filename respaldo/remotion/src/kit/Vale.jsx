// Kit de caricatura: Vale (protagonista) dibujada 100% en SVG. Expresiones: feliz, sorprendida, llorando.
import { interpolate, useCurrentFrame } from 'remotion';

const LINE = '#2b1a14';
const SKIN = '#f1c09a', SKIN_SH = '#dca07c';
const HAIR = '#3b2418', HAIR_HI = '#5a3828';
const HOODIE = '#f2b33d', HOODIE_SH = '#d48f22';

const Eye = ({ cx, cy, blink, look = 0, small = false }) => {
  const ir = small ? 22 : 38;
  return (
    <g transform={`translate(${cx} ${cy}) scale(1 ${blink}) translate(${-cx} ${-cy})`}>
      <ellipse cx={cx} cy={cy} rx={50} ry={60} fill="#fff" stroke={LINE} strokeWidth={6} />
      <circle cx={cx + look} cy={cy + 6} r={ir} fill="#7a4526" />
      <circle cx={cx + look} cy={cy + 2} r={ir * 0.75} fill="#5a3019" />
      <circle cx={cx + look} cy={cy + 6} r={ir * 0.42} fill="#140b07" />
      <circle cx={cx + look - ir * 0.35} cy={cy - ir * 0.3} r={ir * 0.3} fill="#fff" />
      <circle cx={cx + look + ir * 0.35} cy={cy + ir * 0.35} r={ir * 0.13} fill="#fff" />
      {/* pestañas */}
      <path d={`M ${cx - 58} ${cy - 30} Q ${cx} ${cy - 82} ${cx + 58} ${cy - 30}`} stroke={LINE} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
};

// Ojos cerrados de felicidad (^ ^)
const HappyEye = ({ cx, cy }) => (
  <path d={`M ${cx - 42} ${cy + 10} Q ${cx} ${cy - 40} ${cx + 42} ${cy + 10}`} stroke={LINE} strokeWidth={12} fill="none" strokeLinecap="round" />
);

const Brow = ({ cx, cy, rot, dy = 0 }) => (
  <path d={`M ${cx - 40} ${cy + dy} Q ${cx} ${cy - 18 + dy} ${cx + 40} ${cy + dy}`} stroke={HAIR} strokeWidth={13} fill="none" strokeLinecap="round"
    transform={`rotate(${rot} ${cx} ${cy + dy})`} />
);

const Mouth = ({ mood, open }) => {
  if (mood === 'feliz')
    return (
      <g>
        <path d={`M 488 892 Q 540 ${905 + open * 10} 592 892 Q 540 ${930 + open * 45} 488 892 Z`} fill="#8e2d2d" stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M 500 896 Q 540 906 580 896 L 578 904 Q 540 912 502 904 Z`} fill="#fff" />
        <ellipse cx={540} cy={918 + open * 18} rx={22} ry={8 + open * 6} fill="#e86a6a" />
      </g>
    );
  if (mood === 'sorprendida')
    return <ellipse cx={540} cy={915} rx={24 + open * 4} ry={30 + open * 10} fill="#8e2d2d" stroke={LINE} strokeWidth={6} />;
  // llorando: boca de berrinche que tiembla
  return (
    <path d={`M 488 930 Q 515 ${885 - open * 6} 540 892 Q 565 ${885 - open * 6} 592 930 Q 540 ${915 + open * 30} 488 930 Z`}
      fill="#8e2d2d" stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
  );
};

const Tears = ({ f }) => (
  <g>
    {/* chorros por las mejillas */}
    {[445, 635].map((x, i) => {
      const w = Math.sin(f / 3 + i) * 6;
      return (
        <path key={x} d={`M ${x - 8} 842 C ${x - 16 + w} 880 ${x + 4 - w} 930 ${x - 10 + w} 985 Q ${x + 2} 1000 ${x + 14 + w} 985 C ${x + 22 - w} 930 ${x + 6 + w} 880 ${x + 10} 842 Z`}
          fill="#8fd3ff" opacity={0.9} stroke="#4aa3e0" strokeWidth={3} />
      );
    })}
    {/* gotas que salen volando */}
    {[0, 1, 2, 3].map((i) => {
      const t = ((f + i * 6) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      const x = 540 + side * (150 + t * 220), y = 830 + t * t * 260 - t * 120;
      return <path key={i} d={`M ${x} ${y - 22} Q ${x + 14} ${y} ${x} ${y + 10} Q ${x - 14} ${y} ${x} ${y - 22} Z`} fill="#8fd3ff" stroke="#4aa3e0" strokeWidth={3} opacity={1 - t} />;
    })}
  </g>
);

export const Vale = ({ mood = 'feliz', talking = true }) => {
  const f = useCurrentFrame();
  const open = talking ? Math.abs(Math.sin(f * 0.55)) : 0;
  const blinkT = f % 75;
  const blink = blinkT < 4 ? interpolate(blinkT, [0, 2, 4], [1, 0.1, 1]) : 1;
  const breathe = 1 + Math.sin(f / 12) * 0.008;
  const shake = mood === 'llorando' ? Math.sin(f * 2.3) * 4 : 0;
  const tilt = mood === 'feliz' ? Math.sin(f / 10) * 2 : mood === 'sorprendida' ? -3 : Math.sin(f / 4) * 1.5;
  const sway = Math.sin(f / 16) * 1.5;

  return (
    <svg viewBox="0 0 1080 1920" width="1080" height="1920" style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(0 ${1920 * (1 - breathe)}) scale(1 ${breathe})`} style={{ transformOrigin: '540px 1920px' }}>
        {/* cabello de atrás */}
        <path transform={`rotate(${sway} 540 600)`}
          d="M 300 760 C 270 520 420 430 540 430 C 680 430 815 520 790 770 C 805 900 840 1010 775 1095 C 745 1010 705 1070 660 1015 L 420 1015 C 375 1070 335 1010 305 1095 C 240 1010 280 900 300 760 Z"
          fill={HAIR} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
        {/* sudadera */}
        <path d="M 210 1920 L 235 1250 C 245 1130 360 1065 470 1058 L 610 1058 C 720 1065 835 1130 845 1250 L 870 1920 Z" fill={HOODIE} stroke={LINE} strokeWidth={8} />
        <path d="M 760 1150 C 830 1190 845 1250 848 1330 L 870 1920 L 760 1920 Z" fill={HOODIE_SH} opacity={0.7} />
        <path d="M 400 1068 C 430 1170 650 1170 680 1068 C 630 1120 450 1120 400 1068 Z" fill={HOODIE_SH} stroke={LINE} strokeWidth={6} />
        <path d="M 505 1125 L 498 1330 M 575 1125 L 582 1330" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
        <circle cx={498} cy={1338} r={10} fill="#fff" stroke={LINE} strokeWidth={4} />
        <circle cx={582} cy={1338} r={10} fill="#fff" stroke={LINE} strokeWidth={4} />
        <path d="M 360 1620 Q 540 1600 720 1620 L 700 1780 Q 540 1800 380 1780 Z" fill={HOODIE_SH} stroke={LINE} strokeWidth={6} />
        {/* cuello */}
        <rect x={490} y={960} width={100} height={110} fill={SKIN_SH} stroke={LINE} strokeWidth={6} />

        {/* cabeza */}
        <g transform={`translate(${shake} 0) rotate(${tilt} 540 980)`}>
          <ellipse cx={336} cy={790} rx={30} ry={46} fill={SKIN} stroke={LINE} strokeWidth={6} />
          <ellipse cx={744} cy={790} rx={30} ry={46} fill={SKIN} stroke={LINE} strokeWidth={6} />
          <path d="M 335 760 C 335 600 430 520 540 520 C 650 520 745 600 745 760 C 745 900 660 995 540 995 C 420 995 335 900 335 760 Z" fill={SKIN} stroke={LINE} strokeWidth={8} />
          {/* rubor y pecas */}
          <ellipse cx={415} cy={872} rx={46} ry={24} fill="#ff8a8a" opacity={mood === 'llorando' ? 0.7 : 0.45} />
          <ellipse cx={665} cy={872} rx={46} ry={24} fill="#ff8a8a" opacity={mood === 'llorando' ? 0.7 : 0.45} />
          {[[400, 850], [420, 862], [438, 848], [642, 848], [660, 862], [680, 850]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#b5764f" />)}

          {/* ojos según el ánimo */}
          {mood === 'feliz' ? (<><HappyEye cx={455} cy={790} /><HappyEye cx={625} cy={790} /></>)
            : (<><Eye cx={455} cy={790} blink={blink} small={mood === 'sorprendida'} /><Eye cx={625} cy={790} blink={blink} small={mood === 'sorprendida'} /></>)}

          {/* cejas */}
          {mood === 'feliz' && (<><Brow cx={455} cy={700} rot={-6} /><Brow cx={625} cy={700} rot={6} /></>)}
          {mood === 'sorprendida' && (<><Brow cx={455} cy={690} rot={-10} dy={-30} /><Brow cx={625} cy={690} rot={10} dy={-30} /></>)}
          {mood === 'llorando' && (<><Brow cx={455} cy={705} rot={-20} /><Brow cx={625} cy={705} rot={20} /></>)}

          <path d="M 535 840 Q 528 860 542 864" stroke={SKIN_SH} strokeWidth={6} fill="none" strokeLinecap="round" />
          <Mouth mood={mood} open={open} />
          {mood === 'llorando' && <Tears f={f} />}
          {mood === 'sorprendida' && (
            <path d="M 770 640 Q 795 690 780 715 Q 760 735 745 712 Q 735 690 770 640 Z" fill="#a8e1ff" stroke="#4aa3e0" strokeWidth={5} />
          )}

          {/* fleco */}
          <path d="M 322 740 C 300 540 430 455 545 455 C 680 455 790 545 760 740 C 735 650 700 615 655 600 C 650 660 600 680 560 645 C 540 615 520 605 500 645 C 470 690 420 670 405 615 C 375 645 345 690 322 740 Z"
            fill={HAIR} stroke={LINE} strokeWidth={8} strokeLinejoin="round" />
          <path d="M 470 500 C 520 485 590 485 640 505" stroke={HAIR_HI} strokeWidth={14} fill="none" strokeLinecap="round" />
          {/* pasador rojo */}
          <rect x={385} y={575} width={80} height={24} rx={10} fill="#e63946" stroke={LINE} strokeWidth={5} transform="rotate(-28 425 587)" />
        </g>
      </g>
    </svg>
  );
};
