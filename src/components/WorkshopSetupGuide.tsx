import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { lessonPath, projectPath } from '../lib/materialRoutes';
import { ChecklistPrintButton } from './ChecklistPrintButton';
import './workshop-setup-guide.css';

type WorkshopGuidePractice = string;

export type WorkshopGuideTextSection = {
  title: string;
  description: string;
  tips: string[];
  practice: WorkshopGuidePractice;
};

export type WorkshopSetupGuideContent = {
  intro: string;
  history: string;
  principles: string[];
  historyPractice: WorkshopGuidePractice;
  zones: {
    title: string;
    description: string;
    list: { name: string; details: string }[];
    practice: WorkshopGuidePractice;
  };
  lighting: WorkshopGuideTextSection;
  electrical: WorkshopGuideTextSection;
  dust: WorkshopGuideTextSection & { levels: { name: string; details: string }[] };
  workbench: WorkshopGuideTextSection;
  storage: {
    title: string;
    description: string;
    categories: { name: string; details: string }[];
    practice: WorkshopGuidePractice;
  };
  winterHumidity: WorkshopGuideTextSection;
  equipmentLadder: {
    title: string;
    description: string;
    stages: { number: number; title: string; period: string; budget: string; items: string[]; note: string }[];
    practice: WorkshopGuidePractice;
    priceNote: string;
  };
  budgetAdvice: {
    title: string;
    goals: { goal: string; starterKit: string }[];
  };
  safety: string[];
  safetyPractice: WorkshopGuidePractice;
  typicalMistakes: { problem: string; solution: string }[];
  checklist: string[];
};

export type WorkshopSetupLessonSource = {
  id: string;
  title: string;
  category: string;
  level: string;
  duration: string;
  order: number;
  description: string;
  content: WorkshopSetupGuideContent;
};

const CHECKLIST_STORAGE_KEY = 'masterskaya-workshop-setup-checklist-v1';
const READ_SECTIONS_STORAGE_KEY = 'masterskaya-workshop-guide-read-sections-v1';
const checklistLength = 10;

const contents = [
  { id: 'guide-history', label: 'История и принципы' },
  { id: 'guide-zones', label: 'Зонирование' },
  { id: 'guide-lighting', label: 'Свет' },
  { id: 'guide-electrical', label: 'Электрика' },
  { id: 'guide-dust', label: 'Пылеудаление' },
  { id: 'guide-workbench', label: 'Верстак' },
  { id: 'guide-storage', label: 'Хранение' },
  { id: 'guide-winter', label: 'Зима и влажность' },
  { id: 'guide-equipment', label: 'Оборудование и стартовый набор' },
  { id: 'guide-safety', label: 'Безопасность' },
  { id: 'guide-mistakes', label: 'Чего избегать' },
  { id: 'guide-checklist', label: 'Итоговый чек-лист' },
  { id: 'guide-next', label: 'Куда дальше' },
];

function readChecklist() {
  try {
    if (typeof window === 'undefined') return Array(checklistLength).fill(false);
    const value: unknown = JSON.parse(window.localStorage.getItem(CHECKLIST_STORAGE_KEY) ?? '[]');
    return Array.from({ length: checklistLength }, (_, index) => Array.isArray(value) && value[index] === true);
  } catch {
    return Array(checklistLength).fill(false);
  }
}

function readSections() {
  try {
    if (typeof window === 'undefined') return [];
    const value: unknown = JSON.parse(window.localStorage.getItem(READ_SECTIONS_STORAGE_KEY) ?? '[]');
    return Array.isArray(value)
      ? [...new Set(value.filter((id): id is string => typeof id === 'string' && contents.some(item => item.id === id)))]
      : [];
  } catch {
    return [];
  }
}

function AdviceList({ items }: { items: string[] }) {
  return <ul className="workshop-guide-list">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function PracticeCallout({ children }: { children: ReactNode }) {
  return <aside className="workshop-guide-practice"><strong>Практика</strong><p>{children}</p></aside>;
}

function GuideAccordion({ id, title, children }: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return <details className="workshop-guide-accordion" id={id}>
    <summary><h2>{title}</h2><ChevronDown size={18} aria-hidden="true"/></summary>
    <div className="workshop-guide-accordion-content">{children}</div>
  </details>;
}

function ZoningPlan() {
  return <figure className="workshop-guide-illustration">
    <svg viewBox="0 0 760 160" role="img" aria-labelledby="guide-zoning-title guide-zoning-desc">
      <title id="guide-zoning-title">План зонирования мастерской</title>
      <desc id="guide-zoning-desc">Материал проходит от хранения к раскрою, затем к верстаку и зоне сборки.</desc>
      <defs>
        <marker id="guide-flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0L10 5L0 10Z" fill="#a9583d"/>
        </marker>
      </defs>
      <rect className="guide-svg-room" x="12" y="18" width="736" height="124" rx="13"/>
      <rect className="guide-svg-zone guide-svg-zone-storage" x="27" y="42" width="155" height="76" rx="8"/>
      <rect className="guide-svg-zone guide-svg-zone-cut" x="207" y="42" width="155" height="76" rx="8"/>
      <rect className="guide-svg-zone guide-svg-zone-bench" x="387" y="42" width="155" height="76" rx="8"/>
      <rect className="guide-svg-zone guide-svg-zone-assembly" x="567" y="42" width="165" height="76" rx="8"/>
      <text x="104" y="74">Хранение</text><text x="104" y="96">материала</text>
      <text x="284" y="74">Раскрой</text><text x="284" y="96">и черновая работа</text>
      <text x="464" y="74">Верстак</text><text x="464" y="96">точная обработка</text>
      <text x="649" y="74">Сборка</text><text x="649" y="96">и отделка</text>
      <path className="guide-svg-flow" d="M184 80H201M364 80H381M544 80H561" markerEnd="url(#guide-flow-arrow)"/>
    </svg>
    <figcaption>Поток материала без встречных перемещений: хранение → раскрой → верстак → сборка.</figcaption>
  </figure>;
}

function WorkTriangle() {
  return <figure className="workshop-guide-illustration workshop-guide-triangle">
    <svg viewBox="0 0 760 220" role="img" aria-labelledby="guide-triangle-title guide-triangle-desc">
      <title id="guide-triangle-title">Рабочий треугольник мастерской</title>
      <desc id="guide-triangle-desc">Верстак, станок и место сборки расположены рядом по трём вершинам треугольника.</desc>
      <path className="guide-svg-triangle-line" d="M380 46L177 174H583Z"/>
      <circle className="guide-svg-node" cx="380" cy="48" r="34"/>
      <circle className="guide-svg-node" cx="178" cy="174" r="34"/>
      <circle className="guide-svg-node" cx="582" cy="174" r="34"/>
      <path className="guide-svg-icon" d="M361 49H399M366 41V57M394 41V57M370 58H390"/>
      <path className="guide-svg-icon" d="M159 181H197M165 168H191V181M170 163H186"/>
      <path className="guide-svg-icon" d="M562 181H602M567 169H597V181M572 164H592"/>
      <text x="380" y="103">Верстак</text>
      <text x="178" y="218">Станок</text>
      <text x="582" y="218">Сборка</text>
    </svg>
    <figcaption>Три основные точки рядом, но с отдельным пространством для длинной заготовки.</figcaption>
  </figure>;
}

function FrenchCleatSketch() {
  return <figure className="workshop-guide-illustration workshop-guide-cleat">
    <svg viewBox="0 0 720 230" role="img" aria-labelledby="guide-cleat-title guide-cleat-desc">
      <title id="guide-cleat-title">Разрез французской планки</title>
      <desc id="guide-cleat-desc">Скошенная под 45 градусов настенная рейка зацепляется за ответную рейку держателя.</desc>
      <path className="guide-svg-wall" d="M150 18V210"/>
      <path className="guide-svg-wood" d="M164 56L230 118L212 136L164 91Z"/>
      <path className="guide-svg-wood guide-svg-wood-dark" d="M246 77L312 139L294 157L246 112Z"/>
      <path className="guide-svg-bracket" d="M312 139L420 139V191H312Z"/>
      <path className="guide-svg-shelf" d="M420 139H565V157H420Z"/>
      <path className="guide-svg-wall-fastener" d="M164 48V99M164 61L185 80"/>
      <path className="guide-svg-angle" d="M217 119A31 31 0 0 1 239 96"/>
      <text className="guide-svg-label" x="230" y="83">45°</text>
      <text x="490" y="184">Держатель</text>
      <text x="81" y="126" transform="rotate(-90 81 126)">Стена</text>
    </svg>
    <figcaption>Обе рейки должны быть надёжно закреплены; нагрузку и крепёж выбирайте под стену и инструмент.</figcaption>
  </figure>;
}

export function WorkshopSetupGuideArticle({ content, completed = false, stageCompleted = false, onCompleteStage, onNavigateAway }: {
  content: WorkshopSetupGuideContent;
  completed?: boolean;
  stageCompleted?: boolean;
  onCompleteStage?: () => void;
  onNavigateAway?: () => void;
}) {
  const [checked, setChecked] = useState<boolean[]>(readChecklist);
  const [readIds, setReadIds] = useState<string[]>(readSections);
  const [tocOpen, setTocOpen] = useState(true);
  const checkedCount = checked.filter(Boolean).length;
  const allChecked = content.checklist.length === checklistLength && checkedCount === checklistLength;

  useEffect(() => {
    try { window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(checked)); } catch { /* Checklist remains available for this visit. */ }
  }, [checked]);

  useEffect(() => {
    try { window.localStorage.setItem(READ_SECTIONS_STORAGE_KEY, JSON.stringify(readIds)); } catch { /* Read markers remain available for this visit. */ }
  }, [readIds]);

  useEffect(() => {
    if (typeof window.matchMedia === 'function') setTocOpen(!window.matchMedia('(max-width: 680px)').matches);
  }, []);

  const markRead = (id: string) => {
    setReadIds(current => current.includes(id) ? current : [...current, id]);
    const target = document.getElementById(id);
    if (typeof HTMLDetailsElement !== 'undefined' && target instanceof HTMLDetailsElement) target.open = true;
    if (typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 680px)').matches) setTocOpen(false);
  };

  return <div className="workshop-setup-guide" data-testid="workshop-setup-guide">
    <section className="workshop-guide-intro" aria-label="Введение">
      <p>{content.intro}</p>
    </section>

    <div className="workshop-guide-layout">
      <nav className="workshop-guide-toc" aria-label="Оглавление руководства">
        <details open={tocOpen} onToggle={event => setTocOpen(event.currentTarget.open)}>
          <summary><span>В этом руководстве</span><ChevronDown size={16} aria-hidden="true"/></summary>
          <ol>{contents.map(item => <li className={readIds.includes(item.id) ? 'is-read' : ''} key={item.id}>
            <a href={`#${item.id}`} onClick={() => markRead(item.id)}>
              <span>{item.label}</span>{readIds.includes(item.id) && <Check size={14} aria-label="Раздел отмечен прочитанным"/>}
            </a>
          </li>)}</ol>
        </details>
      </nav>

      <article className="workshop-guide-sections">
        <section className="workshop-guide-section" id="guide-history" aria-labelledby="guide-history-title">
          <h2 id="guide-history-title">История и принципы</h2>
          <p>{content.history}</p>
          <h3>Принципы, которые работают до сих пор</h3>
          <AdviceList items={content.principles}/>
          <PracticeCallout>{content.historyPractice}</PracticeCallout>
        </section>

        <GuideAccordion id="guide-zones" title={content.zones.title}>
          <p>{content.zones.description}</p>
          <ZoningPlan/>
          <WorkTriangle/>
          <div className="workshop-guide-zone-grid">
            {content.zones.list.map(zone => <section key={zone.name}>
              <h3>{zone.name}</h3>
              <p>{zone.details}</p>
            </section>)}
          </div>
          <PracticeCallout>{content.zones.practice}</PracticeCallout>
        </GuideAccordion>

        {([
          ['guide-lighting', content.lighting],
          ['guide-electrical', content.electrical],
          ['guide-dust', content.dust],
          ['guide-workbench', content.workbench],
        ] as const).map(([id, section]) => <GuideAccordion id={id} title={section.title} key={id}>
          <p>{section.description}</p>
          {id === 'guide-electrical' && <p className="workshop-guide-caution">Работы с проводкой, защитными устройствами и подключением оборудования поручайте квалифицированному электрику.</p>}
          {id === 'guide-dust' && <ol className="workshop-guide-levels">
            {content.dust.levels.map(level => <li key={level.name}><strong>{level.name}</strong><span>{level.details}</span></li>)}
          </ol>}
          <AdviceList items={section.tips}/>
          {id === 'guide-dust' && <ul className="workshop-guide-links" aria-label="Материалы о пылеудалении">
            <li><a href={lessonPath('dust-extraction')} onClick={onNavigateAway}>Урок «Стружкоотсосы и пылеудаление»<ArrowRight size={14} aria-hidden="true"/></a></li>
            <li><a href="/knowledge#dust-extraction" onClick={onNavigateAway}>Справочник: «Пылеудаление»<ArrowRight size={14} aria-hidden="true"/></a></li>
            <li><a href="/knowledge#faq-dust" onClick={onNavigateAway}>FAQ: «Достаточно ли бытового пылесоса?»<ArrowRight size={14} aria-hidden="true"/></a></li>
          </ul>}
          {id === 'guide-workbench' && <PracticeCallout>{section.practice}</PracticeCallout>}
          {id !== 'guide-workbench' && <PracticeCallout>{section.practice}</PracticeCallout>}
        </GuideAccordion>)}

        <GuideAccordion id="guide-storage" title={content.storage.title}>
          <p>{content.storage.description}</p>
          <div className="workshop-guide-zone-grid">
            {content.storage.categories.map(category => <section key={category.name}>
              <h3>{category.name}</h3>
              <p>{category.details}</p>
            </section>)}
          </div>
          <FrenchCleatSketch/>
          <PracticeCallout>{content.storage.practice}</PracticeCallout>
        </GuideAccordion>

        <GuideAccordion id="guide-winter" title={content.winterHumidity.title}>
          <p>{content.winterHumidity.description}</p>
          <AdviceList items={content.winterHumidity.tips}/>
          <p className="workshop-guide-links"><a href={lessonPath('grain')} onClick={onNavigateAway}>Урок «Читаем волокна и выбираем доску»<ArrowRight size={14} aria-hidden="true"/></a></p>
          <PracticeCallout>{content.winterHumidity.practice}</PracticeCallout>
        </GuideAccordion>

        <GuideAccordion id="guide-equipment" title={content.equipmentLadder.title}>
          <p>{content.equipmentLadder.description}</p>
          <ol className="workshop-guide-timeline">
            {content.equipmentLadder.stages.map(stage => <li key={stage.number}>
              <span className="workshop-guide-timeline-number" aria-hidden="true">{stage.number}</span>
              <section className="workshop-guide-stage-card">
                <div className="workshop-guide-stage-badges">
                  <span aria-label={`Срок: ${stage.period}`}><small aria-hidden="true">Срок</small>{stage.period}</span>
                  <strong aria-label={`Бюджет: ${stage.budget}`}><small aria-hidden="true">Бюджет</small>{stage.budget}</strong>
                </div>
                <h3>{stage.title}</h3>
                <AdviceList items={stage.items}/>
                <p><em>{stage.note}</em></p>
              </section>
            </li>)}
          </ol>
          <PracticeCallout>{content.equipmentLadder.practice}</PracticeCallout>
          <p className="workshop-guide-price-note">{content.equipmentLadder.priceNote} <a href="/lessons#machines" onClick={onNavigateAway}>Инструменты и станки<ArrowRight size={14} aria-hidden="true"/></a></p>
          <h3 className="workshop-guide-subhead">{content.budgetAdvice.title}</h3>
          <div className="workshop-guide-table-scroll" role="region" aria-label="Стартовый набор под цель" tabIndex={0}>
            <table className="workshop-guide-budget-table">
              <thead><tr><th scope="col">Ваша цель</th><th scope="col">С чего начать</th></tr></thead>
              <tbody>{content.budgetAdvice.goals.map(row => <tr key={row.goal}><th scope="row">{row.goal}</th><td>{row.starterKit}</td></tr>)}</tbody>
            </table>
          </div>
        </GuideAccordion>

        <section className="workshop-guide-section workshop-guide-safety" id="guide-safety" aria-labelledby="guide-safety-title">
          <h2 id="guide-safety-title">Безопасность</h2>
          <AdviceList items={content.safety}/>
          <p className="workshop-guide-links"><a href="/knowledge#finishes" onClick={onNavigateAway}>Справочник: покрытия и безопасная работа с ветошью<ArrowRight size={14} aria-hidden="true"/></a></p>
          <PracticeCallout>{content.safetyPractice}</PracticeCallout>
        </section>

        <section className="workshop-guide-section workshop-guide-mistakes" id="guide-mistakes" aria-labelledby="guide-mistakes-title">
          <h2 id="guide-mistakes-title">Чего избегать</h2>
          <ul className="workshop-guide-mistakes-list">{content.typicalMistakes.map(item => <li key={item.problem}>
            <p>{item.problem}</p><p><strong>Вместо этого:</strong> {item.solution.replace(/^Вместо этого:\s*/i, '')}</p>
          </li>)}</ul>
        </section>

        <section className="workshop-guide-section workshop-guide-checklist" id="guide-checklist" aria-labelledby="guide-checklist-title">
          <h2 id="guide-checklist-title">Итоговый чек-лист</h2>
          <p>Отметьте пункты, которые уже выполнены в вашей мастерской.</p>
          <fieldset className="workshop-guide-checklist-items">
            <legend className="sr-only">Проверка готовности мастерской</legend>
            {content.checklist.map((item, index) => <label key={item}>
              <input
                type="checkbox"
                checked={checked[index] ?? false}
                onChange={() => setChecked(current => current.map((value, itemIndex) => itemIndex === index ? !value : value))}
                data-testid={`guide-checklist-${index}`}
              />
              <span>{item}</span>
            </label>)}
          </fieldset>
          <div className="workshop-guide-checklist-progress">
            <span aria-live="polite">Готово {checkedCount} из {content.checklist.length}</span>
            <div className="progress-strip" role="progressbar" aria-label="Готовность мастерской" aria-valuemin={0} aria-valuemax={content.checklist.length} aria-valuenow={checkedCount}>
              <span style={{ width: `${content.checklist.length ? checkedCount / content.checklist.length * 100 : 0}%` }}/>
            </div>
          </div>
          {allChecked && <button
            className="button-primary workshop-guide-complete"
            type="button"
            disabled={completed && stageCompleted}
            onClick={onCompleteStage}
            data-testid="guide-complete-stage"
          >{completed && stageCompleted ? 'Руководство и этап отмечены' : stageCompleted ? 'Отметить руководство пройденным' : 'Завершить этап 1 маршрута'}</button>}
          <ChecklistPrintButton kind="workshop" items={content.checklist}/>
        </section>

        <section className="workshop-guide-section workshop-guide-next" id="guide-next" aria-labelledby="guide-next-title">
          <h2 id="guide-next-title">Куда дальше</h2>
          <div className="workshop-guide-next-cards">
            <a href={lessonPath('bench')} onClick={onNavigateAway}>
              <span>Урок</span><strong>Первое знакомство с верстаком</strong><ArrowRight size={17} aria-hidden="true"/>
            </a>
            <a href={projectPath('storage-bench')} onClick={onNavigateAway}>
              <span>Проект</span><strong>Скамья-сундук для прихожей</strong><ArrowRight size={17} aria-hidden="true"/>
            </a>
            <a href="/lessons#machines" onClick={onNavigateAway}>
              <span>Раздел</span><strong>Инструменты и станки</strong><ArrowRight size={17} aria-hidden="true"/>
            </a>
          </div>
        </section>
      </article>
    </div>
  </div>;
}

export function LessonWorkshopGuideLink({ lessonId }: { lessonId: string }) {
  if (lessonId !== 'bench') return null;
  return <p className="lesson-workshop-guide-link">
    См. также: <a href={lessonPath('workshop_setup_guide')}>полное руководство по мастерской</a>.
  </p>;
}
