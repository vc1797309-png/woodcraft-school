import { useId } from 'react';
import type { WoodSpeciesRecord } from '../data/woodSpeciesTypes';

const PAPER = '#f5f3ed';
const WOOD = '#eeece5';
const GRAPHITE = '#4f4f4f';
const GRAPHITE_MID = '#777777';
const GRAPHITE_SOFT = '#9c9c9c';
const BOARD_SHADE = '#c8c7c0';

function grainCurve(y: number, index: number, species: WoodSpeciesRecord, seed: number) {
  const { textureProfile: profile } = species;
  const phase = (seed % 17) / 5 + index * 0.21;
  const wavy = profile.pattern === 'waves' || profile.pattern === 'figured';
  const amplitude = profile.pattern === 'figured'
    ? 4.8 + profile.contrast * 5
    : wavy
      ? 3.4 + profile.contrast * 5.5
      : profile.pattern === 'ringPorous' && profile.cut === 'radial'
        ? 1.4 + profile.contrast * 1.4
        : 1.2 + profile.contrast * 3.3;
  const a = Math.sin(phase) * amplitude;
  const b = Math.sin(phase + 1.7) * amplitude;
  const c = Math.sin(phase + 3.4) * amplitude;
  const d = Math.sin(phase + 5.1) * amplitude;

  if (profile.pattern === 'figured') {
    return `M 27 ${y} C 66 ${y + a} 76 ${y - b * 2} 101 ${y} S 136 ${y + c * 1.7} 158 ${y - c} S 195 ${y + d * 2} 249 ${y}`;
  }
  return `M 27 ${y} C 65 ${y + a} 91 ${y + b} 126 ${y} S 185 ${y + c} 249 ${y + d * 0.55}`;
}

export function WoodTexture({ species }: { species: WoodSpeciesRecord }) {
  const id = useId().replaceAll(':', '');
  const { textureProfile: profile } = species;
  const seed = [...species.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const cutLabel = profile.cut === 'radial'
    ? 'Радиальный распил — видны сердцевинные лучи'
    : 'Тангенциальный распил — хорошо видны годичные слои';
  const textureLabel = `${species.texture} Показана широкая пласть обрезка доски: ${cutLabel.toLocaleLowerCase('ru-RU')}.`;
  const cutCaption = profile.cut === 'radial'
    ? 'Радиальный распил · заметны сердцевинные лучи'
    : 'Тангенциальный распил · рисунок годичных слоёв';

  const ringBased = profile.pattern === 'annual' || profile.pattern === 'ringPorous';
  const grainCount = ringBased
    ? Math.max(20, profile.layers * 2 + 8)
    : Math.max(22, profile.layers * 3);
  const grainLines = Array.from({ length: grainCount }, (_, index) => {
    const y = 32 + index * (81 / Math.max(grainCount - 1, 1));
    const banded = ringBased && index % 4 === 1;
    const path = grainCurve(y, index, species, seed);
    const lineWidth = banded ? 0.8 + profile.contrast * 3.3 : 0.48 + profile.contrast * 0.5;
    const opacity = banded ? 0.12 + profile.contrast * 0.72 : 0.14 + profile.contrast * 0.22;

    const grainKind = banded
      ? 'growth-ring'
      : profile.pattern === 'waves'
        ? 'interlocked-grain'
        : profile.pattern === 'figured'
          ? 'figure-grain'
          : 'fine-grain';
    return <g key={`grain-${index}`} data-grain-kind={grainKind}>
      {banded && <path d={path} fill="none" stroke={GRAPHITE_SOFT} strokeWidth={lineWidth + 3.4} opacity={0.08 + profile.contrast * 0.16}/>}
      <path d={path} fill="none" stroke={banded ? GRAPHITE : GRAPHITE_MID} strokeWidth={lineWidth} opacity={opacity}/>
      <path d={path} transform="translate(0 .9)" fill="none" stroke={GRAPHITE} strokeWidth=".38" opacity=".24"/>
    </g>;
  });

  const fineFibres = Array.from({ length: 11 }, (_, index) => {
    const y = 35 + ((index * 23 + seed) % 72);
    const x = 36 + ((index * 41 + seed * 3) % 175);
    const length = 13 + ((index * 7 + seed) % 24);
    const curve = profile.pattern === 'waves' || profile.pattern === 'figured' ? 2.5 : 1.1;
    return <g key={`fibre-${index}`}>
      <path d={`M ${x} ${y} q ${length / 2} ${-curve} ${length} 0`} fill="none" stroke={GRAPHITE_SOFT} strokeWidth="2.3" opacity=".12"/>
      <path d={`M ${x} ${y} q ${length / 2} ${-curve} ${length} 0`} fill="none" stroke={GRAPHITE_MID} strokeWidth=".55" opacity=".32"/>
    </g>;
  });

  const pores = Array.from({ length: profile.pores }, (_, index) => {
    const ringPore = profile.pattern === 'ringPorous';
    const ringRow = Math.floor(index / 6);
    const x = ringPore
      ? 36 + (index % 6) * 37 + ((seed + index * 7) % 9)
      : 35 + (index * 53 + seed * 7) % 204;
    const y = ringPore
      ? 37 + ringRow * 22 + ((seed + index * 3) % 5)
      : 34 + (index * 29 + seed * 3) % 82;
    const size = ringPore ? 1.15 + (index % 3) * 0.48 : 0.7 + (index % 3) * 0.25;
    const elongated = ringPore && index % 4 === 0;
    const rotation = (index * 17 + seed) % 36 - 18;
    return <g key={`pore-${index}`} data-feature={ringPore ? 'large-vessel' : 'fine-pore'} transform={`rotate(${rotation} ${x} ${y})`}>
      <ellipse cx={x} cy={y} rx={size + 0.9} ry={size * (elongated ? 2.2 : 0.9) + 0.7} fill={GRAPHITE_SOFT} opacity=".22"/>
      <ellipse cx={x} cy={y} rx={size} ry={size * (elongated ? 2.2 : 0.9)} fill={GRAPHITE} opacity={ringPore ? '.68' : '.42'}/>
      <ellipse cx={x - 0.35} cy={y - 0.35} rx={size * 0.32} ry={size * 0.2} fill="#fffdfa" opacity=".66"/>
    </g>;
  });

  const rays = Array.from({ length: profile.rays }, (_, index) => {
    const x = 39 + (index * 27 + seed) % 192;
    const y = 34 + (index * 19 + seed) % 58;
    const height = profile.cut === 'radial' ? 16 + (index % 3) * 5 : 5 + (index % 2) * 3;
    return <g key={`ray-${index}`} data-feature={profile.cut === 'radial' ? 'radial-ray' : 'subtle-ray'} transform={`rotate(${(index * 9 + seed) % 10 - 5} ${x} ${y})`}>
      <path d={`M ${x} ${y} q 2 ${height / 2} -0.5 ${height}`} fill="none" stroke="#ffffff" strokeWidth={profile.cut === 'radial' ? 4.2 : 2.2} opacity=".8"/>
      <path d={`M ${x + 0.4} ${y} q 2 ${height / 2} -0.5 ${height}`} fill="none" stroke={GRAPHITE_MID} strokeWidth={profile.cut === 'radial' ? 1.15 : 0.7} opacity={profile.cut === 'radial' ? '.72' : '.4'}/>
      <path d={`M ${x + 1.2} ${y + 1} q 1.6 ${height / 2} 0 ${height - 1}`} fill="none" stroke={GRAPHITE} strokeWidth=".4" opacity=".35"/>
    </g>;
  });

  const knots = Array.from({ length: profile.knots }, (_, index) => {
    const x = 46 + (index * 73 + seed) % 174;
    const y = 43 + (index * 37 + seed) % 63;
    const rx = profile.pattern === 'figured' ? 8 + index % 2 : 6 + index % 2;
    const ry = profile.pattern === 'figured' ? 6.2 : 4.3;
    return <g key={`knot-${index}`} data-feature={profile.pattern === 'figured' ? 'figure-eye' : 'knot'} fill="none" stroke={GRAPHITE} opacity={profile.pattern === 'figured' ? '.7' : '.57'}>
      <ellipse cx={x} cy={y} rx={rx + 2} ry={ry + 1.4} stroke={GRAPHITE_SOFT} strokeWidth="2.4" opacity=".48"/>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} strokeWidth="1.15"/>
      <ellipse cx={x} cy={y} rx={rx * 0.52} ry={ry * 0.52} strokeWidth=".72"/>
      <path d={`M ${x - rx * 2.1} ${y} q ${rx * 2.1} ${-ry * 2} ${rx * 4.2} 0 M ${x - rx * 1.8} ${y + 1} q ${rx * 1.8} ${ry * 1.7} ${rx * 3.6} 0`} strokeWidth=".7"/>
    </g>;
  });

  const resinPockets = Array.from({ length: profile.resin }, (_, index) => {
    const x = 47 + (index * 71 + seed * 2) % 175;
    const y = 40 + (index * 31 + seed) % 67;
    const rotation = (index * 23 + seed) % 30 - 15;
    return <g key={`resin-${index}`} data-feature="resin-pocket" transform={`rotate(${rotation} ${x} ${y})`}>
      <ellipse cx={x} cy={y} rx="4.3" ry="8.4" fill={GRAPHITE_SOFT} opacity=".24"/>
      <ellipse cx={x} cy={y} rx="2.7" ry="6.7" fill={GRAPHITE} opacity=".43"/>
      <path d={`M ${x} ${y - 5.7} q 1.4 5.7 0 11.4`} fill="none" stroke={GRAPHITE} strokeWidth=".7" opacity=".68"/>
    </g>;
  });

  const edgeHatches = Array.from({ length: 18 }, (_, index) => {
    const x = 34 + index * 12.1;
    return <g key={`edge-${index}`}>
      <path d={`M ${x} 127 l 7 6`} fill="none" stroke={GRAPHITE_MID} strokeWidth=".75" opacity=".58"/>
      <path d={`M ${x + 4} 126 l 7 6`} fill="none" stroke={GRAPHITE_SOFT} strokeWidth=".45" opacity=".58"/>
    </g>;
  });

  return <figure className="wood-texture-figure">
    <svg
      className="wood-texture"
      viewBox="0 0 280 170"
      role="img"
      aria-labelledby={`texture-title-${id}`}
      aria-describedby={`texture-desc-${id}`}
      data-species={species.id}
      data-pattern={profile.pattern}
      data-cut={profile.cut}
    >
      <title id={`texture-title-${id}`}>{`${species.name}: ${cutLabel}`}</title>
      <desc id={`texture-desc-${id}`}>{textureLabel}</desc>
      <defs>
        <linearGradient id={`paper-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#faf8f1"/>
          <stop offset="1" stopColor={PAPER}/>
        </linearGradient>
        <linearGradient id={`face-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f5f3ed"/>
          <stop offset=".68" stopColor={WOOD}/>
          <stop offset="1" stopColor="#e4e2da"/>
        </linearGradient>
        <clipPath id={`face-clip-${id}`}><path d="M 23 23 L 246 21 L 251 119 L 28 124 Z"/></clipPath>
        <clipPath id={`edge-clip-${id}`}><path d="M 28 124 L 251 119 L 258 135 L 34 141 Z"/></clipPath>
      </defs>
      <rect width="280" height="170" rx="8" fill={`url(#paper-${id})`}/>
      <path d="M 34 145 L 251 134 L 266 140 L 47 155 Z" fill={GRAPHITE} opacity=".12"/>

      {/* The broad face is nearly parallel to the viewer; only a slim side edge shows thickness. */}
      <path d="M 28 124 L 251 119 L 258 135 L 34 141 Z" fill={BOARD_SHADE} stroke={GRAPHITE_MID} strokeWidth=".8"/>
      <g clipPath={`url(#edge-clip-${id})`}>{edgeHatches}</g>
      <path d="M 246 21 L 258 31 L 258 135 L 251 119 Z" fill="#d4d2ca" stroke={GRAPHITE_MID} strokeWidth=".8"/>
      <path d="M 23 23 L 246 21 L 251 119 L 28 124 Z" fill={`url(#face-${id})`} stroke={GRAPHITE} strokeWidth="1"/>

      <g clipPath={`url(#face-clip-${id})`}>
        <path d="M 25 28 L 246 26 L 250 52 L 26 54 Z" fill="#fffefa" opacity=".28"/>
        <path d="M 27 104 L 250 100 L 251 119 L 28 124 Z" fill={GRAPHITE_SOFT} opacity=".11"/>
        {grainLines}
        {fineFibres}
        {pores}
        {rays}
        {knots}
        {resinPockets}
        <path d="M 25 26 L 246 24" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity=".9"/>
        <path d="M 28 122 L 249 117" fill="none" stroke={GRAPHITE} strokeWidth=".65" opacity=".48"/>
      </g>

      <path d="M 23 23 L 246 21 L 258 31 L 258 135 L 34 141 L 28 124 Z" fill="none" stroke={GRAPHITE} strokeWidth=".85" opacity=".8"/>
      <path d="M 30 26 L 243 24" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity=".9"/>
    </svg>
    <figcaption>{cutCaption}</figcaption>
  </figure>;
}
