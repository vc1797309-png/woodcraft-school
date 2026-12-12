import { useEffect, useRef } from 'react';
import { ArrowRight, Check, CheckCircle2, X } from 'lucide-react';
import type { Lesson, LessonSummary } from '../App';
import lessonDetailsData from '../data/lesson-details.json';
import type { MaterialLink } from '../data/links';
import { ConnectionLessonContent } from './ConnectionLessonContent';
import { LessonHistoryDisclosure, LessonStudyTools, LessonTopicIllustration } from './LessonStudyTools';
import { MaterialBreadcrumbs, RelatedMaterials } from './RelatedMaterials';
import { LessonMistakes } from './LessonMistakes';
import { LessonStructuredDetails } from './LessonStructuredDetails';
import { ChecklistPrintButton } from './ChecklistPrintButton';
import { LessonPrintButton } from './LessonPrintButton';
import { LessonCrossReferences, type LessonNextStep } from './LessonCrossReferences';
import { CncLessonContent } from './CncLessonContent';
import { RestorationLessonBody } from './RestorationLessonBody';
import { RestorationSeeAlso } from './RestorationSeeAlso';
import { LessonSteps } from './LessonSteps';
import { LessonTakeaways } from './LessonTakeaways';
import { LessonWorkshopGuideLink, WorkshopSetupGuideArticle } from './WorkshopSetupGuide';
import { MiniTaskCard, ProgressBar } from './gamification';
import { useWoodcraftProgress } from '../hooks/useWoodcraftProgress';
import { completeMiniTask, lessonActionsForProgress, saveReadingPosition } from '../lib/woodcraftProgress';
import { getLessonMiniTask } from '../lib/lessonMiniTask';
import lessonCatalogData from '../data/lesson-catalog.json';

const lessonDetails = lessonDetailsData as Record<string, Partial<Lesson>>;

export function LessonModal({ lesson, level, completed, stageCompleted = false, relatedLinks, nextStep, note, onClose, onToggleProgress, onCompleteStage }: {
  lesson: LessonSummary;
  level: string;
  completed: boolean;
  stageCompleted?: boolean;
  relatedLinks: MaterialLink[];
  nextStep: LessonNextStep | null;
  note?: string;
  onClose: () => void;
  onToggleProgress: () => void;
  onCompleteStage?: () => void;
}) {
  const details = lessonDetails[lesson.id];
  if (!details) throw new Error(`Missing lesson details for ${lesson.id}`);
  const fullLesson = { ...lesson, ...details } as Lesson;
  const { progress: gameProgress } = useWoodcraftProgress();
  const miniTask = getLessonMiniTask(fullLesson);
  const savedPosition = gameProgress.readingPositions[`modal:${fullLesson.id}`] ?? 0;
  const dialogRef = useRef<HTMLElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseRef.current();
      if (event.key !== 'Tab' || !dialog) return;
      const controls = dialog.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, select, textarea, [tabindex="0"]');
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    let timer = 0;
    let lastSaved = 0;
    const saveAfterPause = () => {
      if (dialog.scrollTop < 240 || Math.abs(dialog.scrollTop - lastSaved) < 120) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (dialog.scrollTop >= 240 && Math.abs(dialog.scrollTop - lastSaved) >= 120) {
          lastSaved = Math.round(dialog.scrollTop);
          saveReadingPosition(`modal:${fullLesson.id}`, lastSaved);
        }
      }, 800);
    };
    dialog.addEventListener('scroll', saveAfterPause, { passive:true });
    return () => {
      dialog.removeEventListener('scroll', saveAfterPause);
      window.clearTimeout(timer);
    };
  }, [fullLesson.id]);

  return <div className="modal-backdrop" role="presentation" onMouseDown={event => {
    if (event.target === event.currentTarget) onClose();
  }}>
    <section ref={dialogRef} className="lesson-modal" key={fullLesson.id} id="lesson-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1}>
      <button type="button" className="modal-close button-quiet" onClick={onClose} aria-label="Закрыть урок" data-testid="close-lesson"><X size={20}/></button>
      <MaterialBreadcrumbs section="Уроки" title={fullLesson.title} onLeave={onClose}/>
      <div className="modal-meta">{fullLesson.workshopGuide
        ? '13 разделов · 5–10 минут каждый · итоговый чек-лист'
        : `${fullLesson.category} · ${level} · ≈${fullLesson.duration}`}</div>
      {savedPosition > 240 && <button className="material-resume-reading button-quiet" type="button" onClick={() => dialogRef.current?.scrollTo({ top:savedPosition, behavior:'smooth' })} data-testid="resume-reading-modal">
        Продолжить с места остановки <ArrowRight size={14} aria-hidden="true"/>
      </button>}
      <ProgressBar completed={lessonActionsForProgress(gameProgress)} total={lessonCatalogData.length} label="Ваш прогресс по урокам"/>
      <h2 id="modal-title">{fullLesson.title}</h2>
      <LessonPrintButton/>
      {fullLesson.workshopGuide
        ? <WorkshopSetupGuideArticle
          content={fullLesson.workshopGuide}
          completed={completed}
          stageCompleted={stageCompleted}
          onCompleteStage={onCompleteStage ?? (() => { if (!completed) onToggleProgress(); })}
          onNavigateAway={onClose}
        />
        : fullLesson.category === 'Реставрация и уход'
        ? <RestorationLessonBody lesson={fullLesson} headingLevel="h3"/>
        : fullLesson.whenToUse ? <ConnectionLessonContent lesson={fullLesson}/> : <>
        <div className="lesson-topic-overview">
          <div className="lesson-topic-overview-copy"><p>{fullLesson.intro}</p></div>
          <LessonTopicIllustration lesson={fullLesson}/>
        </div>
        <LessonStructuredDetails lesson={fullLesson}/>
        {fullLesson.cncContent && <CncLessonContent content={fullLesson.cncContent}/>}
        {fullLesson.machineContent && <CncLessonContent
          content={fullLesson.machineContent}
          whatIsHeading="Что это за оборудование"
          typesHeading="Виды и применение"
          applicationsHeading="Где используют"
        />}
        {fullLesson.materials && <div className="lesson-materials"><strong>Что подготовить</strong><p>{fullLesson.materials}</p></div>}
        <h3>Попробуйте по шагам</h3><LessonSteps steps={fullLesson.steps}/>
        <div className="safety-inline"><strong>Важно:</strong> {Array.isArray(fullLesson.safety) ? <ul>{fullLesson.safety.map(item => <li key={item}>{item}</li>)}</ul> : fullLesson.safety}</div>
      </>}
      <MiniTaskCard
        {...miniTask}
        completed={gameProgress.completedMiniTasks.includes(miniTask.id)}
        onToggle={() => completeMiniTask(miniTask.id)}
      />
      <LessonWorkshopGuideLink lessonId={fullLesson.id}/>
      {fullLesson.category !== 'Реставрация и уход' && !fullLesson.workshopGuide && <LessonMistakes items={fullLesson.typicalMistakes ?? fullLesson.mistakes}/>}
      {!fullLesson.workshopGuide && <LessonTakeaways lessonId={fullLesson.id} items={fullLesson.cncContent?.takeaways}/>}
      {!fullLesson.workshopGuide && <ChecklistPrintButton/>}
      {!fullLesson.workshopGuide && <LessonHistoryDisclosure lesson={fullLesson}/>}
      <LessonStudyTools lesson={fullLesson}/>
      {!fullLesson.workshopGuide && <RelatedMaterials links={relatedLinks} note={note}/>}
      <RestorationSeeAlso lessonId={fullLesson.id}/>
      {!fullLesson.workshopGuide && <button className="button-primary" type="button" onClick={onToggleProgress} style={{marginTop:22}} data-testid="modal-complete">
        {completed
          ? <><CheckCircle2 size={15} style={{verticalAlign:'middle',marginRight:7}}/>{fullLesson.whenToUse ? 'Прочитано — снять отметку' : 'Урок пройден — снять отметку'}</>
          : <>{fullLesson.whenToUse ? 'Отметить прочитанным' : 'Отметить урок пройденным'} <Check size={15} style={{verticalAlign:'middle',marginLeft:7}}/></>}
      </button>}
      {!fullLesson.workshopGuide && <LessonCrossReferences
        relatedProjects={relatedLinks.filter(link => link.kind === 'project')}
        nextStep={nextStep}
      />}
    </section>
  </div>;
}
