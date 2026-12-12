import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import { printWithBodyClass } from '../lib/printing';
import { recordTemplateDownload } from '../lib/woodcraftProgress';
import './project-templates.css';

export type ProjectTemplateId = 'chair' | 'armchair' | 'bed';

const pageHeight = 180;
const overlap = 10;
const pageStep = pageHeight - overlap;
const pageWidth = 277;

const templates: Record<ProjectTemplateId, {
  name: string;
  description: string;
  length: number;
  stock: string;
}> = {
  chair: {
    name: 'Задняя нога стула',
    description: 'Два зеркальных профиля задних ног. Перенесите шаблон на заготовку 40 × 110 × 850 мм; верхний торец оставьте с припуском для подгонки.',
    length: 850,
    stock: 'Заготовка 40 × 110 × 850 мм · излом оси на 435 мм · наклон спинки 8°',
  },
  armchair: {
    name: 'Задняя нога кресла',
    description: 'Два зеркальных профиля. Заготовка 45 × 220 × 800 мм; проверьте направление волокон и согласуйте переход профиля с опытным мастером.',
    length: 800,
    stock: 'Заготовка 45 × 220 × 800 мм · переход на 300 мм · наклон 15°',
  },
  bed: {
    name: 'Разметка кровати',
    description: 'Полноразмерная раскладка 18 ламелей на двух опорных рейках и осей двух промежуточных ножек центральной балки.',
    length: 2010,
    stock: 'Опорные рейки и центральная балка длиной 2010 мм · отметки от одного торца',
  },
};

export function getProjectTemplatePageCount(length: number) {
  return Math.ceil(Math.max(0, length - pageHeight) / pageStep) + 1;
}

function RegistrationMarks({ start, length }: { start: number; length: number }) {
  const first = Math.ceil(start / 10) * 10;
  const marks = [];
  for (let y = first; y <= Math.min(start + pageHeight, length); y += 10) {
    marks.push(
      <g key={y} className="template-registration-mark">
        <path d={`M7 ${y - 2}h6m-3-3v6M257 ${y - 2}h6m-3-3v6`}/>
      </g>,
    );
  }
  return <>{marks}</>;
}

function CalibrationPage({ projectId }: { projectId: ProjectTemplateId }) {
  return <article className="project-template-page" aria-label="Лист проверки масштаба">
    <header className="project-template-page-head">
      <strong>{projectId === 'bed' ? 'Контроль масштаба и высоты отверстий' : 'Контроль масштаба'}</strong>
      <span>Распечатайте без подгонки к странице</span>
    </header>
    <svg className="project-template-svg project-template-calibration" viewBox="0 0 277 180" role="img" aria-label={projectId === 'bed' ? 'Контрольный квадрат и линии высоты отверстий кровати' : 'Контрольный квадрат размером сто на сто миллиметров'}>
      <rect className="template-calibration-square" x="20" y="20" width="100" height="100"/>
      <path className="template-dimension" d="M20 130h100m-100-3v6m100-6v6"/>
      <text className="template-note" x="20" y="145">Сторона квадрата должна быть ровно 100 мм</text>
      <text className="template-note" x="20" y="158">Сначала измерьте её линейкой, затем печатайте следующие листы</text>
      {projectId === 'bed' && <>
        <text className="template-note" x="140" y="8">Боковая царга · от верха</text>
        <rect className="template-rail-guide" x="140" y="0" width="30" height="180"/>
        <path className="template-hole-centerline" d="M140 40h30M140 140h30"/>
        <text className="template-note" x="144" y="38">40 мм</text>
        <text className="template-note" x="144" y="138">140 мм</text>
        <text className="template-note" x="183" y="8">Торцевая · от верха</text>
        <rect className="template-rail-guide" x="190" y="0" width="30" height="180"/>
        <path className="template-hole-centerline" d="M190 60h30M190 120h30"/>
        <text className="template-note" x="194" y="58">60 мм</text>
        <text className="template-note" x="194" y="118">120 мм</text>
      </>}
    </svg>
  </article>;
}

function ProfileTile({
  projectId,
  page,
  pages,
}: {
  projectId: 'chair' | 'armchair';
  page: number;
  pages: number;
}) {
  const spec = templates[projectId];
  const start = page * pageStep;
  const chair = projectId === 'chair';
  const blankWidth = chair ? 110 : 220;
  const blankHeight = chair ? 850 : 800;
  const blankX = 20;
  const profile = chair
    ? 'M15 0 L55 0 L55 433.6 L108.8 817.2 L69.2 822.8 L15 436.4 Z'
    : 'M17.5 0 L62.5 0 L62.5 297 L190.7 774.2 L147.3 785.8 L17.5 303 Z';
  const centerline = chair ? 'M35 0 L35 435 L89 820' : 'M40 0 L40 300 L169 780';
  const transition = chair ? 435 : 300;

  return <article className="project-template-page" aria-label={`Лист ${page + 1} из ${pages}: ${spec.name}`}>
    <header className="project-template-page-head">
      <strong>{spec.name} · лист {page + 1} из {pages}</strong>
      <span>{spec.stock}</span>
    </header>
    <svg className="project-template-svg" viewBox={`0 ${start} ${pageWidth} ${pageHeight}`} role="img" aria-label={`Фрагмент полноразмерного профиля ${spec.name}`}>
      <rect className="template-stock-outline" x={blankX} y="0" width={blankWidth} height={blankHeight}/>
      <g transform={`translate(${blankX} 0)`}>
        <path className="template-cut-profile" d={profile}/>
        <path className="template-centerline" d={centerline}/>
        <path className="template-transition" d={`M0 ${transition}h${blankWidth}`}/>
      </g>
      <RegistrationMarks start={start} length={blankHeight}/>
    </svg>
  </article>;
}

function BedLayoutTile({ page, pages }: { page: number; pages: number }) {
  const start = page * pageStep;
  const slatPitch = (2010 - 18 * 70) / 17 + 70;
  const slatMarks = Array.from({ length: 18 }, (_, index) => {
    const y = index * slatPitch;
    return <g key={index} className="template-bed-slat">
      <rect x="20" y={y} width="30" height="70"/>
      <rect x="60" y={y} width="30" height="70"/>
    </g>;
  });
  return <article className="project-template-page" aria-label={`Лист ${page + 1} из ${pages}: раскладка кровати`}>
    <header className="project-template-page-head">
      <strong>Разметка кровати · лист {page + 1} из {pages}</strong>
      <span>Ламели — от торца без отступа; оси ножек балки — 670 и 1340 мм</span>
    </header>
    <svg className="project-template-svg" viewBox={`0 ${start} ${pageWidth} ${pageHeight}`} role="img" aria-label="Полноразмерная раскладка ламелей и центральных ножек">
      <rect className="template-bed-rail" x="20" y="0" width="30" height="2010"/>
      <rect className="template-bed-rail" x="60" y="0" width="30" height="2010"/>
      {slatMarks}
      <rect className="template-bed-beam" x="115" y="0" width="40" height="2010"/>
      <rect className="template-bed-foot" x="115" y="630" width="40" height="80"/>
      <rect className="template-bed-foot" x="115" y="1300" width="40" height="80"/>
      <path className="template-bed-centerline" d="M110 670h50M110 1340h50"/>
      <RegistrationMarks start={start} length={2010}/>
    </svg>
  </article>;
}

function TemplatePrintSheets({ projectId }: { projectId: ProjectTemplateId }) {
  const spec = templates[projectId];
  const pages = getProjectTemplatePageCount(spec.length);
  return <div className="project-template-print">
    <CalibrationPage projectId={projectId}/>
    {projectId === 'bed'
      ? Array.from({ length: pages }, (_, page) => <BedLayoutTile key={page} page={page} pages={pages}/>)
      : Array.from({ length: pages }, (_, page) => <ProfileTile key={page} projectId={projectId} page={page} pages={pages}/>)}
    <p className="project-template-print-footer">Масштаб 1:1 · страницы перекрываются на 10 мм · вырезайте только после проверки контрольного квадрата.</p>
  </div>;
}

export function ProjectTemplates({ projectId }: { projectId: ProjectTemplateId }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const spec = templates[projectId];
  const patternSheets = getProjectTemplatePageCount(spec.length);
  const totalSheets = patternSheets + 1;
  const printSheets = mounted && typeof document !== 'undefined'
    ? createPortal(<TemplatePrintSheets projectId={projectId}/>, document.body)
    : null;

  return <>
    <section className="project-template-action" aria-labelledby={`template-title-${projectId}`} data-testid={`project-template-${projectId}`}>
      <div>
        <h3 id={`template-title-${projectId}`}>Шаблон и разметка 1:1</h3>
        <p>{spec.description}</p>
        <p className="project-template-print-note">Печать на {totalSheets} листах A4 альбомно. Установите масштаб 100% и отключите «Вписать в страницу». Сначала измерьте контрольный квадрат; срежьте служебную полосу над схемой и стыкуйте повторяющиеся метки с перекрытием 10 мм.</p>
        {projectId === 'bed' && <p className="project-template-print-note">Разметка ламелей начинается от торца опорных реек без крайних отступов. На контрольном листе также есть линии высоты отверстий для стяжек: их точное положение по длине царги и диаметр сверления сверяйте с шаблоном выбранной фурнитуры.</p>}
      </div>
      <button type="button" className="button-outline project-template-print-button" aria-label={`Распечатать полноразмерный шаблон проекта, ${totalSheets} листов A4`} onClick={() => {
        printWithBodyClass('printing-template');
        recordTemplateDownload(`project-template-${projectId}`);
      }}>
        <Printer size={16} aria-hidden="true"/>Печатать шаблон · {totalSheets} листов
      </button>
    </section>
    {printSheets}
  </>;
}
