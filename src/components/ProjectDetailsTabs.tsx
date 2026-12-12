import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react';
import { Download, Minus, Plus, Printer, X } from 'lucide-react';
import type { WorkshopProject } from '../App';
import type { MaterialLink } from '../data/links';
import { WoodSpeciesText } from './WoodSpeciesText';
import projectGuides from '../data/project-guides.json';
import productIllustrationsData from '../data/project-product-illustrations.json';
import { ProjectBlueprint } from './ProjectBlueprint';
import { ProjectDrawing } from './ProjectDrawing';
import { ProjectTemplates, type ProjectTemplateId } from './ProjectTemplates';
import { ProjectVolumeCalculator } from './ProjectVolumeCalculator';
import { ProjectMaterialCalculators } from './ProjectMaterialCalculators';
import { printWithBodyClass } from '../lib/printing';
import './project-details-tabs.css';

type Blueprint = NonNullable<WorkshopProject['blueprint']>;
type ProductIllustration = { src: string; alt: string; caption: string };
const fallbackBlueprints = projectGuides.fallbackBlueprints as Record<string, Blueprint>;
const productIllustrations = productIllustrationsData as Record<string, ProductIllustration>;
const tabs = [
  { id: 'description', label: 'Описание' },
  { id: 'drawing', label: 'Чертёж' },
  { id: 'materials', label: 'Материалы и раскрой' },
] as const;

function withBlueprint(project: WorkshopProject): WorkshopProject {
  if (project.blueprint || !fallbackBlueprints[project.id]) return project;
  return { ...project, blueprint: fallbackBlueprints[project.id] };
}

function cutListRows(project: WorkshopProject) {
  const cutList = withBlueprint(project).blueprint?.cutList ?? [];
  return cutList.map((entry, index) => {
    const parts = entry.split(/\s+[—–-]\s+/);
    const part = parts.length > 1 ? parts.slice(0, -1).join(' — ') : entry;
    const quantity = parts.length > 1 ? parts[parts.length - 1] : 'См. примечание';
    const dimensions = part.match(/\d+(?:[.,]\d+)?\s*(?:×|x)\s*\d+(?:[.,]\d+)?(?:\s*(?:×|x)\s*\d+(?:[.,]\d+)?)*(?:\s*мм)?/i)?.[0] ?? '—';
    return { id: `${project.id}-cut-${index}`, part, dimensions, quantity };
  });
}

function materialGroup(text: string) {
  if (/петл|ограничител|газлифт|лифт|ручк|держател|Z-креп|уголок/i.test(text)) return 'Фурнитура';
  if (/шуруп|саморез|винт|гвозд|креп[её]ж|анкер|дюбел|шкант|стяж/i.test(text)) return 'Крепёж';
  if (/клей/i.test(text)) return 'Клей';
  if (/масл|лак|воск|покрыт|краск|грунт/i.test(text)) return 'Отделка';
  if (/абразив|наждач|ветош|расходник|войлок|накладк/i.test(text)) return 'Расходники';
  return 'Пиломатериалы и листовые материалы';
}

function readCheckedTools(projectId: string, knownTools: string[]) {
  if (typeof localStorage === 'undefined') return [];
  try {
    const saved = JSON.parse(localStorage.getItem(`masterskaya-project-checklist-v1:${projectId}`) ?? '[]') as unknown;
    return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === 'string' && knownTools.includes(value)) : [];
  } catch {
    return [];
  }
}

function timeRange(raw: string): [number, number] {
  const match = raw.match(/(\d+)\s*[–-]\s*(\d+)\s*ч/);
  if (!match) return [0, 0];
  return [Number(match[1]), Number(match[2])];
}

function formatQuarterHours(quarters: number) {
  const minutes = quarters * 15;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} ч ${remainder} мин` : `${hours} ч`;
}

function timeBreakdown(raw: string) {
  const [minimum, maximum] = timeRange(raw);
  if (!minimum || !maximum) return [];
  const labels = ['Подготовка', 'Раскрой', 'Сборка', 'Отделка'];
  const shares = [0.15, 0.3, 0.35, 0.2];
  const distribute = (totalHours: number) => {
    const totalQuarters = totalHours * 4;
    let assigned = 0;
    return shares.map((share, index) => {
      const quarters = index === shares.length - 1 ? totalQuarters - assigned : Math.round(totalQuarters * share);
      assigned += quarters;
      return quarters;
    });
  };
  const low = distribute(minimum);
  const high = distribute(maximum);
  return labels.map((label, index) => ({ label, estimate: `${formatQuarterHours(low[index])}–${formatQuarterHours(high[index])}` }));
}

function procurementLocation(text: string) {
  if (/шуруп|винт|петл|ограничител|газлифт|лифт|стяж|шкант|креп[её]ж|уголок|ручк|саморез|гвозд/i.test(text)) return 'Магазин крепежа и фурнитуры';
  if (/фанер|мдф|дсп|щит|лист/i.test(text)) return 'Поставщик листовых материалов';
  if (/лак|масл|воск|краск|эпоксид|клей|абразив|наждач|ветош|войлок|накладк/i.test(text)) return 'Магазин столярных расходников';
  return 'База пиломатериалов или столярный магазин';
}

export function ProjectDetailsTabs({ project, requiredLessonLinks = [] }: { project: WorkshopProject; requiredLessonLinks?: MaterialLink[] }) {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]['id']>('description');
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [blueprintZoom, setBlueprintZoom] = useState(1);
  const tabsRootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const closeLightboxRef = useRef<HTMLButtonElement>(null);
  const lightboxOpenerRef = useRef<HTMLElement | null>(null);
  const pinchDistanceRef = useRef<number | null>(null);
  const projectWithDrawing = withBlueprint(project);
  const checklistTools = [...project.requiredTools, ...project.optionalTools];
  const [checkedTools, setCheckedTools] = useState<string[]>(() => readCheckedTools(project.id, checklistTools));
  const productIllustration = productIllustrations[project.id];
  if (!productIllustration) throw new Error(`Missing finished-product illustration for project ${project.id}`);
  const cutRows = cutListRows(project);
  const durations = timeBreakdown(project.time);
  const tabId = (id: string) => `project-${project.id}-tab-${id}`;
  const panelId = (id: string) => `project-${project.id}-panel-${id}`;
  const openBlueprint = () => {
    lightboxOpenerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setBlueprintZoom(1);
    setBlueprintOpen(true);
  };
  const closeBlueprint = () => setBlueprintOpen(false);
  const printProject = () => {
    const hiddenPanels = Array.from(tabsRootRef.current?.querySelectorAll<HTMLElement>('.project-tab-panel[hidden]') ?? []);
    hiddenPanels.forEach(panel => { panel.hidden = false; });
    printWithBodyClass('printing-project', () => hiddenPanels.forEach(panel => { panel.hidden = true; }));
  };
  const toggleChecklistTool = (tool: string) => setCheckedTools(current => current.includes(tool)
    ? current.filter(item => item !== tool)
    : [...current, tool]);

  useEffect(() => {
    setCheckedTools(readCheckedTools(project.id, checklistTools));
  }, [project.id]);

  useEffect(() => {
    try { localStorage.setItem(`masterskaya-project-checklist-v1:${project.id}`, JSON.stringify(checkedTools)); } catch { /* Checklist remains usable for this visit. */ }
  }, [checkedTools, project.id]);

  useEffect(() => {
    const dialog = lightboxRef.current;
    if (!dialog || !blueprintOpen) return;
    if (!dialog.open) dialog.showModal();
    closeLightboxRef.current?.focus();
    const opener = lightboxOpenerRef.current;
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected) window.requestAnimationFrame(() => opener.focus());
    };
  }, [blueprintOpen]);

  const pinchDistance = (
    first: { clientX: number; clientY: number },
    second: { clientX: number; clientY: number },
  ) => {
    const dx = first.clientX - second.clientX;
    const dy = first.clientY - second.clientY;
    return Math.hypot(dx, dy);
  };
  const handlePinchStart = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length === 2) pinchDistanceRef.current = pinchDistance(event.touches[0], event.touches[1]);
  };
  const handlePinchMove = (event: TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 2 || pinchDistanceRef.current === null) return;
    const nextDistance = pinchDistance(event.touches[0], event.touches[1]);
    const ratio = nextDistance / pinchDistanceRef.current;
    pinchDistanceRef.current = nextDistance;
    setBlueprintZoom(current => Math.min(3, Math.max(1, current * ratio)));
    event.preventDefault();
  };
  const handlePinchEnd = () => { pinchDistanceRef.current = null; };

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | undefined;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index + tabs.length - 1) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;
    if (nextIndex === undefined) return;
    event.preventDefault();
    setActiveTab(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return <div ref={tabsRootRef} className="project-details-tabs" data-testid={`project-tabs-${project.id}`}>
    <div className="project-tab-list" role="tablist" aria-label={`Материалы проекта «${project.name}»`}>
      {tabs.map((tab, index) => <button
        key={tab.id}
        id={tabId(tab.id)}
        ref={element => { tabRefs.current[index] = element; }}
        type="button"
        role="tab"
        aria-selected={activeTab === tab.id}
        aria-controls={panelId(tab.id)}
        tabIndex={activeTab === tab.id ? 0 : -1}
        onClick={() => setActiveTab(tab.id)}
        onKeyDown={event => handleTabKeyDown(event, index)}
        data-testid={`project-tab-${project.id}-${tab.id}`}
      >{tab.label}</button>)}
    </div>

    <section id={panelId('description')} role="tabpanel" aria-labelledby={tabId('description')} hidden={activeTab !== 'description'} className="project-tab-panel">
      <div className="project-description-overview">
        <div className="project-description-copy">
          <p>{project.desc}</p>
          <p className="project-hint">{project.hint}</p>
        </div>
        <figure className="project-finished-illustration" data-testid={`project-product-illustration-${project.id}`}>
          <img className="pencil-artwork" src={productIllustration.src} width="1024" height="1024" alt={productIllustration.alt} loading="lazy" decoding="async"/>
          <figcaption>{productIllustration.caption}</figcaption>
        </figure>
      </div>
      {project.safety && <aside className="project-safety-note" role="note" data-testid={`project-safety-${project.id}`}>
        <strong>Безопасность</strong>
        <p>{project.safety}</p>
      </aside>}
      <div className="project-facts">
        <div><span>Сложность</span><strong>{project.level}</strong></div>
        <div><span>Активная работа</span><strong>{project.time}</strong></div>
      </div>
       <div className="project-tool-checklist" data-testid={`project-tool-checklist-${project.id}`}>
         <div className="project-checklist-heading"><h3>Инструменты</h3><span>{checkedTools.filter(tool => checklistTools.includes(tool)).length} из {checklistTools.length} подготовлено</span></div>
         <ul>
           {project.requiredTools.map((tool, index) => <li key={`required-${tool}`}>
             <label><input type="checkbox" checked={checkedTools.includes(tool)} onChange={() => toggleChecklistTool(tool)} data-testid={`project-tool-check-${project.id}-required-${index}`}/><span><strong>Обязательно</strong>{tool}</span></label>
           </li>)}
           {project.optionalTools.map((tool, index) => <li key={`optional-${tool}`}>
             <label><input type="checkbox" checked={checkedTools.includes(tool)} onChange={() => toggleChecklistTool(tool)} data-testid={`project-tool-check-${project.id}-optional-${index}`}/><span><strong>Желательно</strong>{tool}</span></label>
           </li>)}
         </ul>
       </div>
      {requiredLessonLinks.length > 0 && <section className="project-required-lessons" aria-labelledby={`project-required-lessons-${project.id}`}>
        <h3 id={`project-required-lessons-${project.id}`}>Для этого проекта нужно освоить:</h3>
        <ul>{requiredLessonLinks.map(lesson => <li key={lesson.id}><a href={lesson.href}>{lesson.label}</a></li>)}</ul>
      </section>}
      <h3 className="project-steps-heading">Этапы работы</h3>
      <ol className="project-step-list">{project.steps.map(step => <li key={step}>{step}</li>)}</ol>
    </section>

    <section id={panelId('drawing')} role="tabpanel" aria-labelledby={tabId('drawing')} hidden={activeTab !== 'drawing'} className="project-tab-panel">
      <div className="project-print-actions">
        <button type="button" className="button-outline project-print-button" aria-label={`Распечатать или сохранить проект «${project.name}» в PDF`} onClick={printProject}>
          <Printer size={15} aria-hidden="true"/>Распечатать / Сохранить в PDF
        </button>
         <a className="button-outline project-scheme-download" href={`/project-schemes/${project.id}.pdf`} download={`${project.id}-scheme.pdf`} aria-label={`Скачать PDF-схему проекта «${project.name}»`} data-testid={`project-scheme-download-${project.id}`}>
           <Download size={15} aria-hidden="true"/>Скачать схему PDF
         </a>
      </div>
      <div className="project-drawing-sheet">
        <ProjectBlueprint project={projectWithDrawing} onEnlarge={openBlueprint}/>
        {!projectWithDrawing.blueprint && <div className="material-drawing" role="img" aria-label={`Учебный эскиз проекта «${project.name}»`}><ProjectDrawing kind={project.id}/></div>}
        {project.drawingImage && <figure className="project-pencil-illustration" data-testid={`project-illustration-${project.id}`} data-image-prompt={project.imagePrompt}>
          <img className="pencil-artwork" src={project.drawingImage} width="1200" height="800" alt={project.drawingAlt ?? `Карандашная иллюстрация проекта «${project.name}»`} loading="lazy" decoding="async"/>
          <figcaption>{project.drawingAlt}</figcaption>
        </figure>}
        <p className="project-drawing-disclaimer">Учебная схема, а не сертифицированный рабочий чертёж. Перед распилом пересчитайте размеры по фактической толщине материала и выбранному соединению.</p>
        {(['chair','armchair','bed'] as const).includes(project.id as ProjectTemplateId) && <ProjectTemplates projectId={project.id as ProjectTemplateId}/>}
      </div>
    </section>

    <section id={panelId('materials')} role="tabpanel" aria-labelledby={tabId('materials')} hidden={activeTab !== 'materials'} className="project-tab-panel">
      <div className="project-print-actions">
        <button type="button" className="button-outline project-print-button" aria-label={`Распечатать или сохранить проект «${project.name}» в PDF`} onClick={printProject}>
          <Printer size={15} aria-hidden="true"/>Распечатать / Сохранить в PDF
        </button>
      </div>
       <h3>Материалы и раскрой</h3>
      {cutRows.length > 0 ? <div className="project-table-wrap">
        <table className="project-material-table">
           <thead><tr><th scope="col">Название</th><th scope="col">Количество</th><th scope="col">Артикул / типоразмер</th><th scope="col">Где купить</th></tr></thead>
           <tbody>{cutRows.map(row => <tr key={row.id}>
             <th scope="row"><WoodSpeciesText text={row.part} speciesIds={project.woodSpeciesIds ?? []}/></th>
             <td>{row.quantity}</td><td>{row.dimensions === '—' ? 'См. схему' : row.dimensions}</td><td>{procurementLocation(row.part)}</td>
           </tr>)}</tbody>
        </table>
      </div> : <p>Размеры деталей уточняйте по чертежу и фактическому материалу.</p>}
       <p className="project-sku-note">У разных магазинов нет единого артикула для древесины: используйте типоразмеры и количество из этой таблицы как спецификацию для заказа.</p>
       <ProjectVolumeCalculator projectId={project.id}/>
      <ProjectMaterialCalculators projectId={project.id} materials={project.materials} cutRows={cutRows}/>
       <h3>Материалы, крепёж и расходники</h3>
      <div className="project-table-wrap">
        <table className="project-material-table">
          <thead><tr><th scope="col">Группа</th><th scope="col">Материал и спецификация</th></tr></thead>
          <tbody>{project.materials.map((material, index) => <tr key={`${project.id}-material-${index}`}><th scope="row">{materialGroup(material)}</th><td><WoodSpeciesText text={material} speciesIds={project.woodSpeciesIds ?? []}/></td></tr>)}</tbody>
        </table>
      </div>
       <section className="project-time-breakdown" aria-labelledby={`project-time-title-${project.id}`} data-testid={`project-time-breakdown-${project.id}`}>
         <div><span className="section-kicker">Планирование</span><h3 id={`project-time-title-${project.id}`}>Расчёт времени</h3><p>Оценка активной работы; выдержку клея и покрытия сверяйте с инструкцией производителя.</p></div>
         <div className="project-time-total"><span>Всего</span><strong>{project.time}</strong></div>
         <ul>{durations.map(item => <li key={item.label}><span>{item.label}</span><strong>{item.estimate}</strong></li>)}</ul>
       </section>
      <p className="project-drawing-disclaimer">Размеры в плане — учебные. Учитывайте припуск, пропил, влажность и маркировку выбранных материалов и составов.</p>
    </section>
    {blueprintOpen && <dialog
      ref={lightboxRef}
      className="blueprint-lightbox"
      aria-label={`Увеличенный чертёж проекта «${project.name}»`}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          closeBlueprint();
        }
      }}
      onCancel={event => { event.preventDefault(); closeBlueprint(); }}
      onClose={closeBlueprint}
      onClick={event => { if (event.target === event.currentTarget) closeBlueprint(); }}
    >
      <div className="blueprint-lightbox-shell">
        <div className="blueprint-lightbox-toolbar">
          <span className="blueprint-lightbox-title">{project.name}</span>
          <div className="blueprint-lightbox-controls">
            <button type="button" aria-label="Уменьшить чертёж" onClick={() => setBlueprintZoom(current => Math.max(1, current - 0.25))} disabled={blueprintZoom <= 1}><Minus size={17}/></button>
            <span aria-live="polite">{Math.round(blueprintZoom * 100)}%</span>
            <button type="button" aria-label="Увеличить чертёж" onClick={() => setBlueprintZoom(current => Math.min(3, current + 0.25))} disabled={blueprintZoom >= 3}><Plus size={17}/></button>
            <button ref={closeLightboxRef} type="button" aria-label="Закрыть увеличенный чертёж" onClick={closeBlueprint}><X size={20}/></button>
          </div>
        </div>
        <div className="blueprint-lightbox-viewport" onTouchStart={handlePinchStart} onTouchMove={handlePinchMove} onTouchEnd={handlePinchEnd}>
          <div className="blueprint-lightbox-scaled" style={{ width: `${blueprintZoom * 100}%` }}>
            <ProjectBlueprint project={projectWithDrawing}/>
          </div>
        </div>
        <p className="blueprint-lightbox-hint">Увеличивайте кнопками или жестом двумя пальцами. На увеличенном чертеже можно прокручивать схему.</p>
      </div>
    </dialog>}
  </div>;
}
