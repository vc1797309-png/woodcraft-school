import type { ReactNode } from 'react';
import type { WorkshopProjectSummary } from '../App';
import projectGuides from '../data/project-guides.json';
import './project-blueprint.css';

const G = 190;
const fallbackBlueprints = projectGuides.fallbackBlueprints as Record<string, NonNullable<WorkshopProjectSummary['blueprint']>>;

function H({ x1, x2, y, t }: { x1: number; x2: number; y: number; t: string }) {
  return <g>
    <path className="bp-dim" d={`M${x1} ${y}H${x2}M${x1} ${y - 4}v8M${x2} ${y - 4}v8`} />
    <text className="bp-dim-text" x={(x1 + x2) / 2} y={y + 13} textAnchor="middle">{t}</text>
  </g>;
}
function V({ x, y1, y2, t }: { x: number; y1: number; y2: number; t: string }) {
  return <g>
    <path className="bp-dim" d={`M${x} ${y1}V${y2}M${x - 4} ${y1}h8M${x - 4} ${y2}h8`} />
    <text className="bp-dim-text" x={x - 6} y={(y1 + y2) / 2} textAnchor="middle" transform={`rotate(-90 ${x - 6} ${(y1 + y2) / 2})`}>{t}</text>
  </g>;
}
const R = (x: number, y: number, w: number, h: number, c = 'bp-fill') => <rect className={c} x={x} y={y} width={w} height={h} />;
const Labels = ({ a = 'Вид спереди', b = 'Вид сбоку' }: { a?: string; b?: string }) => <>
  <text className="bp-label" x="20" y="14">{a}</text><text className="bp-label" x="232" y="14">{b}</text>
  <path className="bp-thin" d={`M10 ${G}H350`} />
</>;

const drawings: Record<string, (b: NonNullable<WorkshopProjectSummary['blueprint']>) => ReactNode> = {
  shelf: b => <>
    <Labels a="Вид спереди" b="Вид сбоку" />
    {R(50, 44, 12, 146)}{R(158, 44, 12, 146)}
    {R(62, 50, 96, 8)}{R(62, 91, 96, 8)}{R(62, 132, 96, 8)}{R(62, 182, 96, 8)}
    {R(250, 44, 12, 146)}{R(262, 50, 48, 8)}{R(262, 91, 48, 8)}{R(262, 132, 48, 8)}{R(262, 182, 48, 8)}
    <H x1={50} x2={170} y={205} t={`${b.width}`} /><V x={35} y1={44} y2={G} t={`${b.height}`} /><H x1={250} x2={310} y={205} t={`${b.depth}`} />
  </>,
  box: b => <>
    <Labels a="Вид спереди" b="Вид сбоку" />
    {R(40, 88, 150, 82)}{R(34, 75, 162, 12)}
    <path className="bp-thin" d="M46 104h138M46 116h138M46 128h138M46 140h138" />
    <path className="bp-line" d="M48 170v13h132v-13M51 183v7M177 183v7" />
    {R(256, 88, 68, 82)}{R(252, 75, 76, 12)}
    <path className="bp-hidden" d="M260 170v15h60" />
    <H x1={34} x2={196} y={205} t={`${b.width}`} /><V x={20} y1={75} y2={G} t={`${b.height}`} /><H x1={252} x2={328} y={205} t={`${b.depth}`} />
  </>,
  birdhouse: b => <>
    <Labels a="Фасад" b="Боковой вид" />
    <path className="bp-fill" d="M48 82 108 38l60 44v108H48z" />
    <circle className="bp-line" cx="108" cy="104" r="16" />
    <path className="bp-thin" d="M124 104h14" /><text className="bp-label" x="140" y="107">Ø32</text>
    <path className="bp-thin" d="M92 174h32M82 190h52" />
    <path className="bp-fill" d="M246 82 284 38v152h-38z" />
    <path className="bp-line" d="M246 82h38M246 190h38" />
    <H x1={48} x2={168} y={205} t={`${b.width}`} /><V x={33} y1={38} y2={G} t={`${b.height}`} /><H x1={246} x2={284} y={205} t={`${b.depth}`} />
  </>,
  stool: b => <>
    <Labels />
    {R(55, 70, 110, 10)}{R(62, 80, 12, 110)}{R(146, 80, 12, 110)}{R(74, 80, 72, 18, 'bp-line')}{R(74, 150, 72, 8, 'bp-line')}
    {R(250, 70, 80, 10)}{R(255, 80, 12, 110)}{R(313, 80, 12, 110)}{R(267, 80, 46, 18, 'bp-line')}{R(267, 140, 46, 8, 'bp-line')}
    <H x1={55} x2={165} y={205} t={`${b.width}`} /><V x={40} y1={70} y2={G} t={`${b.height}`} /><H x1={250} x2={330} y={205} t={`${b.depth}`} />
  </>,
  'storage-bench': b => <>
    <Labels />
    {R(20, 108, 180, 8)}<path className="bp-fill" d="M22 116h76a12 10 0 0 0 24 0h76v74H22z" />
    <path className="bp-hidden" d="M22 170H198" /><path className="bp-thin" d="M60 116v4M160 116v4" />
    {R(250, 116, 72, 74)}<path className="bp-hidden" d="M254 170h64" />
    <path className="bp-hidden" d="M250 116 L250 44" /><path className="bp-thin" d="M322 116a72 72 0 0 0-72-72" />
    <H x1={20} x2={200} y={205} t={`${b.width}`} /><V x={10} y1={108} y2={G} t={`${b.height}`} /><H x1={250} x2={322} y={205} t={`${b.depth}`} />
  </>,
  table: b => <>
    <Labels />
    {R(20, 82, 180, 8)}{R(30, 90, 10, 100)}{R(180, 90, 10, 100)}{R(40, 90, 140, 16, 'bp-line')}
    <path className="bp-hidden" d="M30 97h14M176 97h14" />
    {R(240, 82, 100, 8)}{R(248, 90, 10, 100)}{R(322, 90, 10, 100)}{R(258, 90, 64, 16, 'bp-line')}
    <H x1={20} x2={200} y={205} t={`${b.width}`} /><V x={12} y1={82} y2={G} t={`${b.height}`} /><H x1={240} x2={340} y={205} t={`${b.depth}`} />
  </>,
  bed: b => <>
    <Labels a="Вид сбоку" b="Изголовье" />
    {R(20, 70, 10, 120)}{R(190, 140, 10, 50)}{R(30, 146, 160, 18)}
    <path className="bp-hidden" d="M30 140H190" />{[40, 60, 80, 100, 120, 140, 160, 178].map(x => <path key={x} className="bp-thin" d={`M${x} 138v4`} />)}
    <path className="bp-thin" d="M30 140c40-10 120-10 160 0" />
    {R(236, 70, 10, 120)}{R(330, 70, 10, 120)}{R(246, 80, 84, 40, 'bp-line')}{R(246, 146, 84, 18)}
    <path className="bp-thin" d="M256 90h64M256 100h64M256 110h64" />
    <H x1={20} x2={200} y={205} t={`${b.depth}`} /><V x={10} y1={70} y2={G} t={`${b.height}`} /><H x1={236} x2={340} y={205} t={`${b.width}`} />
  </>,
  window: b => <>
    <Labels a="Фасад рамы" b="Сечение" />
    <rect className="bp-fill" x="50" y="34" width="120" height="156" /><rect className="bp-line" x="62" y="46" width="96" height="132" style={{ fill: '#f1eee4' }} />
    {R(108, 46, 4, 132)}{R(62, 104, 96, 4)}
    <path className="bp-thin" d="M50 34l12 12M170 34l-12 12M50 190l12-12M170 190l-12-12" />
    <path className="bp-hidden" d="M66 50h88v124H66z" />
    <path className="bp-fill" d="M270 34h16v156h-16v-60h6v-36h-6z" />
    <text className="bp-label" x="292" y="114">фальц</text>
    <H x1={50} x2={170} y={205} t={`${b.width}`} /><V x={36} y1={34} y2={G} t={`${b.height}`} /><H x1={270} x2={286} y={205} t={`${b.depth}`} />
  </>,
  chair: b => <>
    <Labels />
    {R(60, 50, 10, 140)}{R(150, 50, 10, 140)}{R(56, 118, 108, 8)}{R(70, 126, 80, 12, 'bp-line')}
    {R(70, 58, 80, 9, 'bp-line')}{R(70, 74, 80, 9, 'bp-line')}{R(70, 90, 80, 9, 'bp-line')}{R(70, 168, 80, 5, 'bp-line')}
    <path className="bp-fill" d="M308 190h10l-2-64 12-76h-10l-12 76z" />
    {R(244, 126, 10, 64)}{R(244, 118, 76, 8)}{R(254, 126, 56, 12, 'bp-line')}{R(254, 168, 56, 5, 'bp-line')}
    <path className="bp-thin" d="M312 70l8 4M310 86l7 4" />
    <H x1={56} x2={164} y={205} t={`${b.width}`} /><V x={42} y1={50} y2={G} t={`${b.height}`} /><H x1={244} x2={328} y={205} t={`${b.depth}`} />
  </>,
  armchair: b => <>
    <Labels />
    {R(36, 96, 12, 94)}{R(172, 96, 12, 94)}{R(30, 90, 24, 7)}{R(166, 90, 24, 7)}
    {R(48, 130, 124, 14)}{R(56, 112, 108, 18, 'bp-line')}{R(60, 54, 100, 54, 'bp-line')}
    <path className="bp-thin" d="M48 150h124" />
    <path className="bp-fill" d="M244 92h96v7h-96z" /><path className="bp-fill" d="M248 99h10v91h-10zM322 190h10l-4-98-14-50h-10l14 50z" />
    {R(258, 138, 64, 12)}<path className="bp-line" d="M262 132l52-4-20-70" />
    <H x1={30} x2={190} y={205} t={`${b.width}`} /><V x={16} y1={42} y2={G} t={`${b.height}`} /><H x1={244} x2={340} y={205} t={`${b.depth}`} />
  </>,
  door: b => <>
    <Labels a="Полотно" b="Сечение по филёнке" />
    <rect className="bp-fill" x="80" y="24" width="68" height="166" />
    <rect className="bp-line" x="89" y="33" width="50" height="58" /><rect className="bp-line" x="89" y="100" width="50" height="75" />
    <path className="bp-hidden" d="M93 37h42v50H93zM93 104h42v67H93z" />
    <circle className="bp-line" cx="143" cy="97" r="2.5" />
    <path className="bp-fill" d="M270 24h16v34h-5v20h5v20h-16v-20h5v-20h-5z" /><path className="bp-fill" d="M275 58h6v20h-6z" />
    <path className="bp-fill" d="M270 110h16v80h-16z" />
    <text className="bp-label" x="292" y="70">паз 10×12</text>
    <H x1={80} x2={148} y={205} t={`${b.width}`} /><V x={64} y1={24} y2={G} t={`${b.height}`} /><H x1={270} x2={286} y={205} t={`${b.depth}`} />
  </>,
  dresser: b => <>
    <Labels />
    {R(30, 60, 160, 6)}{R(30, 66, 8, 124)}{R(182, 66, 8, 124)}{R(42, 178, 136, 12, 'bp-line')}
    {[67, 104, 141].map(y => <g key={y}>{R(31, y, 158, 35, 'bp-line')}<path className="bp-line" d={`M95 ${y + 12}h30`} /></g>)}
    {R(246, 60, 86, 6)}{R(246, 66, 84, 124)}{R(330, 67, 4, 109, 'bp-line')}
    {[80, 117, 154].map(y => <path key={y} className="bp-hidden" d={`M250 ${y}h76`} />)}
    <path className="bp-line" d="M246 64h-10v-14" /><text className="bp-label" x="232" y="44">анкер</text>
    <H x1={30} x2={190} y={205} t={`${b.width}`} /><V x={16} y1={60} y2={G} t={`${b.height}`} /><H x1={246} x2={334} y={205} t={`${b.depth}`} />
  </>,
  wardrobe: b => <>
    <Labels />
    {R(60, 22, 100, 168)}{R(61, 23, 48.5, 159, 'bp-line')}{R(110.5, 23, 48.5, 159, 'bp-line')}
    <path className="bp-line" d="M104 92v20M116 92v20" />
    {R(250, 22, 58, 168)}{R(308, 23, 3, 159, 'bp-line')}<path className="bp-hidden" d="M254 50h50M254 182h54" /><circle className="bp-hidden" cx="278" cy="62" r="4" />
    <path className="bp-line" d="M250 26h-10v-14" /><text className="bp-label" x="232" y="44">анкер</text>
    <H x1={60} x2={160} y={205} t={`${b.width}`} /><V x={44} y1={22} y2={G} t={`${b.height}`} /><H x1={250} x2={311} y={205} t={`${b.depth}`} />
  </>,
  'end-grain-board': b => <>
    <Labels a="Вид сверху" b="Торцевой профиль" />
    <rect className="bp-fill" x="32" y="50" width="176" height="132" />
    {Array.from({ length: 15 }, (_, i) => <path key={`x-${i}`} className="bp-thin" d={`M${43 + i * 11} 50v132`} />)}
    {Array.from({ length: 11 }, (_, i) => <path key={`y-${i}`} className="bp-thin" d={`M32 ${61 + i * 11}h176`} />)}
    {[0,1,2,3,4,5,6,7].map(row => Array.from({ length: 10 }, (_, col) => (row + col) % 2 === 0
      ? <rect key={`${row}-${col}`} className="bp-fill" x={33 + col * 17.5} y={51 + row * 16.5} width="17.5" height="16.5" />
      : null))}
    {R(260, 105, 76, 42)}<path className="bp-thin" d="M260 116h76M260 127h76M260 138h76" />
    <H x1={32} x2={208} y={205} t={`${b.width}`} /><V x={20} y1={50} y2={182} t={`${b.depth}`} /><V x={344} y1={105} y2={147} t={`${b.height}`} />
  </>,
  'turned-vase': b => <>
    <Labels a="Профиль" b="Сверху" />
    <path className="bp-fill" d="M76 36c-10 18-8 32-3 50 4 16 10 27 10 44s-8 28-10 43c-2 9 0 16 6 22h68c6-6 8-13 6-22-2-15-10-26-10-43s6-28 10-44c5-18 7-32-3-50z" />
    <path className="bp-hidden" d="M94 39v151M126 39v151M110 50v136" />
    <circle className="bp-line" cx="290" cy="110" r="42" /><circle className="bp-hidden" cx="290" cy="110" r="18" />
    <H x1={76} x2={162} y={205} t={`${b.width} max`} /><V x={60} y1={36} y2={G} t={`${b.height}`} /><H x1={248} x2={332} y={205} t="Ø30 / Ø70" />
  </>,
  'carved-panel': b => <>
    <Labels a="Лицевая сторона" b="Боковой вид" />
    {R(48, 34, 120, 156)}
    <path className="bp-line" d="M108 170c-12-13-18-28-13-44 4-13 16-22 13-39-2-10-8-18-16-25M108 170c12-13 18-28 13-44-4-13-16-22-13-39 2-10 8-18 16-25" />
    <path className="bp-thin" d="M97 137c-14 2-22-5-23-17 13-2 22 4 23 17ZM119 137c14 2 22-5 23-17-13-2-22 4-23 17ZM99 113c-12 0-18-7-17-17 12 0 18 6 17 17ZM117 113c12 0 18-7 17-17-12 0-18 6-17 17Z" />
    <text className="bp-label" x="63" y="184">Неглубокий орнамент</text>
    {R(258, 34, 12, 156)}<path className="bp-thin" d="M270 34v156" />
    <text className="bp-label" x="280" y="112">18 мм</text>
    <H x1={48} x2={168} y={205} t={`${b.width} мм`} /><V x={34} y1={34} y2={190} t={`${b.height} мм`} />
  </>,
};

export function ProjectBlueprint({ project, compact = false, onEnlarge }: {
  project: WorkshopProjectSummary;
  compact?: boolean;
  onEnlarge?: () => void;
}) {
  const b = project.blueprint ?? fallbackBlueprints[project.id];
  const draw = b ? drawings[project.id] : undefined;
  if (!b || !draw) return null;
  const tid = `bp-title-${project.id}${compact ? '-c' : ''}`;
  const did = `bp-desc-${project.id}${compact ? '-c' : ''}`;
  const svg = <svg viewBox="0 0 360 222" role="img" aria-labelledby={`${tid} ${did}`} preserveAspectRatio="xMidYMid meet">
    <title id={tid}>{`Учебная схема: ${project.name}`}</title>
    <desc id={did}>{`${b.caption}. Ширина ${b.width} мм, высота ${b.height} мм, глубина ${b.depth} мм. Учебная схема сборки, не сертифицированный рабочий чертёж.`}</desc>
    {draw(b)}
  </svg>;
  if (compact) return <div className="blueprint blueprint-compact" data-testid={`blueprint-compact-${project.id}`}>{svg}</div>;
  return <figure className="blueprint blueprint-sheet" data-testid={`blueprint-${project.id}`}>
    <figcaption className="blueprint-head">
      <strong>{b.caption}</strong>
      <span className="blueprint-level" data-testid={`blueprint-level-${project.id}`}>Сложность: {project.level}</span>
    </figcaption>
    {onEnlarge
      ? <button type="button" className="blueprint-zoom-trigger" onClick={onEnlarge} aria-label={`Увеличить чертёж проекта «${project.name}»`}>
          {svg}<span>Нажмите, чтобы увеличить чертёж</span>
        </button>
      : svg}
    <div className="blueprint-lists">
      <div><h4>Раскрой, мм</h4><ul>{b.cutList.map(i => <li key={i}>{i}</li>)}</ul></div>
      <div><h4>Контроль</h4><ul>{b.notes.map(i => <li key={i}>{i}</li>)}</ul></div>
    </div>
    <p className="blueprint-disclaimer">Проекции схематичные, не в масштабе; размеры указаны в миллиметрах. Это учебная схема, а не сертифицированный рабочий чертёж. Размеры сверяйте с вашим материалом и фурнитурой; для наклонных деталей сначала постройте шаблон 1:1. Прочность изделия не испытана: осмотр не подтверждает грузоподъёмность. Нагруженные узлы согласуйте с опытным мастером до использования.</p>
  </figure>;
}
