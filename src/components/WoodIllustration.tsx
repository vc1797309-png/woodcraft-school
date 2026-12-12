import { useId } from 'react';
import speciesData from '../data/wood-species.json';
import './wood-illustration.css';

type GrainStyle = 'rings' | 'waves' | 'swirls';
type IllustrationProfile = {
  style: GrainStyle;
  base: string;
  core?: string;
  ringCount: number;
  contrast: number;
  poreCount: number;
  poreSize: number;
  knots?: number;
  resin?: number;
  marbling?: number;
  description: string;
};

const profiles: Record<string, IllustrationProfile> = {
  pine: { style:'rings', base:'#eeeae0', ringCount:9, contrast:.66, poreCount:8, poreSize:1, knots:2, resin:3, description:'Выраженные годичные слои и сучки' },
  spruce: { style:'rings', base:'#f1eee7', ringCount:8, contrast:.38, poreCount:4, poreSize:.8, description:'Светлые кольца и прямые волокна' },
  larch: { style:'rings', base:'#e9e5dc', ringCount:13, contrast:.78, poreCount:7, poreSize:1, resin:5, description:'Контрастные плотные кольца и смоляные точки' },
  birch: { style:'rings', base:'#f0ede5', ringCount:10, contrast:.48, poreCount:8, poreSize:.8, description:'Светлый срез с тонкими равномерными слоями' },
  oak: { style:'rings', base:'#e8e4da', ringCount:10, contrast:.72, poreCount:27, poreSize:1.35, description:'Крупные поры и заметные годичные слои' },
  ash: { style:'waves', base:'#eae6dd', ringCount:8, contrast:.72, poreCount:23, poreSize:1.2, description:'Широкие волнистые волокна и крупные поры' },
  beech: { style:'rings', base:'#eeeae2', ringCount:11, contrast:.48, poreCount:11, poreSize:.72, description:'Ровный срез с мелкими порами' },
  alder: { style:'rings', base:'#f2eee8', ringCount:7, contrast:.32, poreCount:5, poreSize:.8, description:'Слабо выраженные светлые кольца' },
  maple: { style:'rings', base:'#f1eee6', ringCount:12, contrast:.4, poreCount:6, poreSize:.72, description:'Мелкая однородная текстура' },
  linden: { style:'rings', base:'#f2efe8', ringCount:5, contrast:.25, poreCount:4, poreSize:.65, description:'Очень светлый срез с едва заметными слоями' },
  walnut: { style:'waves', base:'#dedbd2', core:'#bdb9af', ringCount:9, contrast:.82, poreCount:18, poreSize:1.1, description:'Тёмный графичный рисунок с волнистыми волокнами' },
  cherry: { style:'rings', base:'#e4e0d7', core:'#a9a49a', ringCount:16, contrast:.88, poreCount:24, poreSize:.66, description:'Плотные узкие кольца и мелкие поры' },
  elm: { style:'waves', base:'#eae6dd', ringCount:7, contrast:.72, poreCount:25, poreSize:1.45, description:'Крупные поры и характерная волнистая текстура' },
  aspen: { style:'rings', base:'#f6f3ed', ringCount:5, contrast:.2, poreCount:3, poreSize:.65, description:'Почти белая древесина со слабыми кольцами' },
  fir: { style:'rings', base:'#f1eee7', ringCount:7, contrast:.34, poreCount:3, poreSize:.7, resin:1, description:'Светлые спокойные слои хвойной древесины' },
  cedar: { style:'rings', base:'#ebe7de', ringCount:8, contrast:.44, poreCount:5, poreSize:.82, resin:4, description:'Неглубокие кольца и редкие смоляные ходы' },
  hornbeam: { style:'rings', base:'#f0ede5', ringCount:15, contrast:.38, poreCount:3, poreSize:.6, description:'Тонкие частые кольца и почти незаметные поры' },
  apple: { style:'waves', base:'#e3dfd6', core:'#c0bbb1', ringCount:11, contrast:.76, poreCount:16, poreSize:.82, description:'Плотная древесина с мягкими волнистыми линиями' },
  rowan: { style:'waves', base:'#e7e2d9', core:'#b9b4aa', ringCount:12, contrast:.74, poreCount:14, poreSize:.78, description:'Тонкие кольца и слегка волнистый рисунок' },
  karelian_birch: { style:'swirls', base:'#efebe2', ringCount:6, contrast:.74, poreCount:8, poreSize:.72, marbling:5, description:'Свилеватая мраморная текстура с завитками' },
};

const speciesNames = new Map(speciesData.map(item => [item.id, item.name]));

function hash(value: string) {
  return [...value].reduce((total, char) => total + char.charCodeAt(0), 0);
}

export function WoodIllustration({ type }: { type: string }) {
  const profile = profiles[type];
  const name = speciesNames.get(type);
  if (!profile || !name) throw new Error(`Unknown wood illustration: ${type}`);
  const reactId = useId().replaceAll(':', '');
  const clipId = `wood-cut-${reactId}`;
  const titleId = `wood-title-${reactId}`;
  const descriptionId = `wood-description-${reactId}`;
  const seed = hash(type);
  const rings = Array.from({ length:profile.ringCount }, (_, index) => {
    const radius = 9 + index * (38 / Math.max(1, profile.ringCount - 1));
    const offsetX = ((index * 7 + seed) % 5) - 2;
    const offsetY = ((index * 11 + seed) % 5) - 2;
    return <ellipse key={`ring-${index}`} cx={60 + offsetX * .28} cy={60 + offsetY * .3} rx={radius} ry={radius * (.78 + ((index + seed) % 4) * .035)} fill="none" stroke="#3e423e" strokeWidth={index % 3 === 0 ? .9 : .55} opacity={profile.contrast * (.56 + (index % 3) * .13)}/>;
  });
  const waves = profile.style === 'rings' ? null : Array.from({ length:profile.style === 'swirls' ? 4 : 7 }, (_, index) => {
    const y = 17 + index * (86 / (profile.style === 'swirls' ? 4 : 6));
    const bend = ((index + seed) % 5) * 3 + 5;
    const path = profile.style === 'swirls'
      ? `M 8 ${y + bend} C 25 ${y - 22} 50 ${y + 24} 62 ${y + 2} C 78 ${y - 22} 96 ${y + 18} 112 ${y - bend} C 91 ${y + 35} 78 ${y + 8} 62 ${y + 27} C 43 ${y + 45} 25 ${y + 5} 8 ${y + bend}`
      : `M 5 ${y} C 25 ${y - bend} 37 ${y + bend} 58 ${y} S 91 ${y - bend} 115 ${y + (index % 2 ? bend : -bend)}`;
    return <path key={`grain-${index}`} d={path} fill="none" stroke="#4b4d48" strokeWidth={index % 3 === 0 ? 1.15 : .7} opacity={profile.contrast * .65}/>;
  });
  const pores = Array.from({ length:profile.poreCount }, (_, index) => {
    const x = 15 + ((index * 37 + seed * 3) % 90);
    const y = 14 + ((index * 53 + seed * 5) % 92);
    const size = profile.poreSize * (.55 + ((index + seed) % 4) * .2);
    return <ellipse key={`pore-${index}`} cx={x} cy={y} rx={size} ry={size * (1.1 + index % 2 * .45)} fill="#494b46" opacity={.22 + (index % 3) * .08}/>;
  });
  const knots = Array.from({ length:profile.knots ?? 0 }, (_, index) => {
    const x = index ? 83 : 37;
    const y = index ? 35 : 79;
    return <g key={`knot-${index}`} opacity=".58">
      <ellipse cx={x} cy={y} rx="5.6" ry="3.2" fill="none" stroke="#41443e" strokeWidth="1"/>
      <ellipse cx={x} cy={y} rx="2.1" ry="1.2" fill="none" stroke="#41443e" strokeWidth=".8"/>
      <path d={`M ${x - 11} ${y + 2} Q ${x} ${y - 4} ${x + 11} ${y - 2}`} fill="none" stroke="#55564f" strokeWidth=".6"/>
    </g>;
  });
  const resin = Array.from({ length:profile.resin ?? 0 }, (_, index) => {
    const x = 23 + ((index * 29 + seed) % 74);
    const y = 20 + ((index * 41 + seed * 2) % 78);
    return <path key={`resin-${index}`} d={`M ${x} ${y - 3} q 2 3 0 6 q -2 -3 0 -6`} fill="none" stroke="#30332f" strokeWidth="1.15" opacity=".72"/>;
  });
  const hatch = Array.from({ length:12}, (_, index) => {
    const x = 26 + (index * 19) % 68;
    const y = 18 + (index * 31) % 83;
    return <path key={`hatch-${index}`} d={`M ${x} ${y} l 4 2`} stroke="#4d504a" strokeWidth=".55" opacity=".27"/>;
  });

  return <svg className="wood-illustration" viewBox="0 0 120 120" width="100%" role="img" aria-labelledby={titleId} aria-describedby={descriptionId} focusable="false">
    <title id={titleId}>{`Карандашный рисунок среза древесины: ${name}`}</title>
    <desc id={descriptionId}>{profile.description}</desc>
    <defs><clipPath id={clipId}><circle cx="60" cy="60" r="49"/></clipPath></defs>
    <circle cx="60" cy="60" r="51" fill="#e9e5db" stroke="#333732" strokeWidth="1.25"/>
    <circle cx="60" cy="60" r="48.5" fill={profile.base} stroke="#686a63" strokeWidth=".55"/>
    <g clipPath={`url(#${clipId})`}>
      {profile.core && <circle cx="60" cy="60" r={type === 'cherry' ? 17 : 23} fill={profile.core} opacity=".8"/>}
      {rings}
      {waves}
      {pores}
      {knots}
      {resin}
      {hatch}
    </g>
    <circle cx="60" cy="60" r="48.5" fill="none" stroke="#41443f" strokeWidth=".6" opacity=".72"/>
  </svg>;
}
