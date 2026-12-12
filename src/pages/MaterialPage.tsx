import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Award, Check, CheckCircle2, Hammer, Search } from 'lucide-react';
import type { Lesson, LessonSummary, WorkshopProject, WorkshopProjectSummary } from '../App';
import { ConnectionLessonContent } from '../components/ConnectionLessonContent';
import { LessonHistoryDisclosure, LessonStudyTools, LessonTopicIllustration } from '../components/LessonStudyTools';
import { LessonMistakes } from '../components/LessonMistakes';
import { LessonStructuredDetails } from '../components/LessonStructuredDetails';
import { ChecklistPrintButton } from '../components/ChecklistPrintButton';
import { LessonPrintButton } from '../components/LessonPrintButton';
import { RestorationLessonBody } from '../components/RestorationLessonBody';
import { RestorationSeeAlso } from '../components/RestorationSeeAlso';
import { LessonSteps } from '../components/LessonSteps';
import { LessonTakeaways } from '../components/LessonTakeaways';
import { CncLessonContent } from '../components/CncLessonContent';
import { MaterialBreadcrumbs, RelatedMaterials } from '../components/RelatedMaterials';
import { ProjectDetailsTabs } from '../components/ProjectDetailsTabs';
import { LessonCrossReferences, type LessonNextStep } from '../components/LessonCrossReferences';
import { WorkpieceGallery } from '../components/WorkpieceGallery';
import { LessonWorkshopGuideLink, WorkshopSetupGuideArticle } from '../components/WorkshopSetupGuide';
import type { MaterialLink } from '../data/links';
import lessonContentSectionsData from '../data/lesson-content-sections.json';
import lessonDetailsData from '../data/lesson-details.json';
import projectDetailsData from '../data/project-details.json';
import { trackEvent } from '../lib/analytics';
import { lessonPath, projectPath } from '../lib/materialRoutes';
import { CONTACT_EMAIL } from '../lib/siteConfig';
import { ProgressBar, MiniTaskCard } from '../components/gamification';
import { useWoodcraftProgress } from '../hooks/useWoodcraftProgress';
import { announceProgressChange, completeMiniTask, creditLesson, pointsForProgress, saveReadingPosition } from '../lib/woodcraftProgress';
import { getLessonMiniTask } from '../lib/lessonMiniTask';
import lessonCatalogData from '../data/lesson-catalog.json';
import './material-page.css';

type Progress = { lessons: string[]; projects: string[]; completedProjects: string[]; completedStages: string[] };
type LessonContentSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
  links?: { label: string; url: string }[];
  comparison?: { caption: string; headers: string[]; rows: string[][] };
};
const lessonContentSections = lessonContentSectionsData as Record<string, LessonContentSection[]>;
export type MaterialPageProps =
  | { kind: 'lesson'; lesson: LessonSummary; level: string; links: MaterialLink[]; nextStep: LessonNextStep | null; note?: string }
  | { kind: 'project'; project: WorkshopProjectSummary; links: MaterialLink[]; requiredLessonLinks: MaterialLink[] };
type MaterialPageResolvedProps =
  | { kind: 'lesson'; lesson: Lesson; level: string; links: MaterialLink[]; nextStep: LessonNextStep | null; note?: string }
  | { kind: 'project'; project: WorkshopProject; links: MaterialLink[]; requiredLessonLinks: MaterialLink[] };

const lessonDetails = lessonDetailsData as Record<string, Partial<Lesson>>;
const projectDetails = projectDetailsData as Record<string, Partial<WorkshopProject>>;

function readProgress(): Progress {
  try {
    const value = JSON.parse(localStorage.getItem('masterskaya-progress-v1') ?? '{}') as Partial<Progress>;
    return {
      lessons: Array.isArray(value.lessons) ? value.lessons.filter((id): id is string => typeof id === 'string') : [],
      projects: Array.isArray(value.projects) ? value.projects.filter((id): id is string => typeof id === 'string') : [],
      completedProjects: Array.isArray(value.completedProjects) ? value.completedProjects.filter((id): id is string => typeof id === 'string') : [],
      completedStages: Array.isArray(value.completedStages) ? value.completedStages.filter((id): id is string => typeof id === 'string') : [],
    };
  } catch {
    return { lessons: [], projects: [], completedProjects: [], completedStages: [] };
  }
}

function Brand() {
  return <a className="brand" href="/" aria-label="Мастерская — на главную">
    <span className="brand-mark"><Hammer size={17} strokeWidth={1.5}/></span>
    <span><span className="brand-name">Мастерская</span><span className="brand-sub">учимся делать руками</span></span>
  </a>;
}

export function MaterialPage(props: MaterialPageProps) {
  const [progress, setProgress] = useState<Progress>({ lessons: [], projects: [], completedProjects: [], completedStages: [] });
  const { progress: gameProgress } = useWoodcraftProgress();
  const gamePoints = pointsForProgress(gameProgress);
  const gameLevel = gameProgress.currentLevel;
  const lastSavedReadingPosition = useRef(0);
  if (props.kind === 'lesson' && !lessonDetails[props.lesson.id]) throw new Error(`Missing lesson details for ${props.lesson.id}`);
  if (props.kind === 'project' && !projectDetails[props.project.id]) throw new Error(`Missing project details for ${props.project.id}`);
  const fullProps: MaterialPageResolvedProps = props.kind === 'lesson'
    ? { ...props, lesson: { ...props.lesson, ...lessonDetails[props.lesson.id] } as Lesson }
    : { ...props, project: { ...props.project, ...projectDetails[props.project.id] } as WorkshopProject };
  const isLesson = fullProps.kind === 'lesson';
  const id = isLesson ? fullProps.lesson.id : fullProps.project.id;
  const isComplete = isLesson ? progress.lessons.includes(id) : progress.projects.includes(id);
  const isProjectCompleted = !isLesson && progress.completedProjects.includes(id);
  const workshopStageComplete = isLesson && fullProps.lesson.id === 'workshop_setup_guide'
    && (progress.completedStages.includes('workplace') || progress.lessons.includes('bench'));
  const lessonTask = isLesson ? getLessonMiniTask(fullProps.lesson) : null;
  const savedReadingPosition = isLesson ? gameProgress.readingPositions[id] ?? 0 : 0;

  useEffect(() => {
    setProgress(readProgress());
  }, []);

  useEffect(() => {
    if (!isLesson) return;
    lastSavedReadingPosition.current = 0;
    let timer = 0;
    const saveAfterPause = () => {
      const position = Math.round(window.scrollY);
      if (position < 240 || Math.abs(position - lastSavedReadingPosition.current) < 120) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const currentPosition = Math.round(window.scrollY);
        if (currentPosition >= 240 && Math.abs(currentPosition - lastSavedReadingPosition.current) >= 120) {
          saveReadingPosition(id, currentPosition);
          lastSavedReadingPosition.current = currentPosition;
        }
      }, 800);
    };
    window.addEventListener('scroll', saveAfterPause, { passive:true });
    return () => {
      window.removeEventListener('scroll', saveAfterPause);
      window.clearTimeout(timer);
    };
  }, [id, isLesson]);

  useEffect(() => {
    if (isLesson) {
      trackEvent('lesson_opened', {
        lesson_id: fullProps.lesson.id,
        category: fullProps.lesson.category,
        level: fullProps.level,
        duration_minutes: Number.parseInt(fullProps.lesson.duration, 10),
        source: 'direct_page',
      });
    } else {
      trackEvent('project_details_opened', { project_id: fullProps.project.id, source: 'direct_page' });
    }
  }, [isLesson, id]);

  const toggleProgress = () => {
    const wasComplete = isLesson ? progress.lessons.includes(id) : progress.projects.includes(id);
    setProgress(current => {
      const key = isLesson ? 'lessons' : 'projects';
      const values = current[key];
      const nextValues = values.includes(id) ? values.filter(value => value !== id) : [...values, id];
      const next = { ...current, [key]: nextValues };
      try { localStorage.setItem('masterskaya-progress-v1', JSON.stringify(next)); } catch { /* Keep this page usable when storage is disabled. */ }
      if (isLesson) announceProgressChange();
      if (isLesson) {
        trackEvent('lesson_progress_changed', { lesson_id: id, completed: !values.includes(id), source: 'lesson_page' });
      } else {
        trackEvent('project_plan_changed', { project_id: id, planned: !values.includes(id), source: 'project_page' });
      }
      return next;
    });
    if (isLesson && !wasComplete) creditLesson(id);
  };

  const toggleProjectCompleted = () => {
    if (isLesson) return;
    setProgress(current => {
      const isDone = current.completedProjects.includes(id);
      const next: Progress = {
        ...current,
        completedProjects: isDone
          ? current.completedProjects.filter(projectId => projectId !== id)
          : [...current.completedProjects, id],
      };
      try { localStorage.setItem('masterskaya-progress-v1', JSON.stringify(next)); } catch { /* Keep the project usable without browser storage. */ }
      return next;
    });
  };

  const completeWorkshopGuide = () => {
    setProgress(current => {
      const alreadyLessonComplete = current.lessons.includes('workshop_setup_guide');
      const alreadyStageComplete = current.completedStages.includes('workplace');
      if (alreadyLessonComplete && alreadyStageComplete) return current;
      const next: Progress = {
        ...current,
        lessons: alreadyLessonComplete ? current.lessons : [...current.lessons, 'workshop_setup_guide'],
        completedStages: alreadyStageComplete ? current.completedStages : [...current.completedStages, 'workplace'],
      };
      try { localStorage.setItem('masterskaya-progress-v1', JSON.stringify(next)); } catch { /* Keep the guide usable when storage is disabled. */ }
      if (!alreadyLessonComplete) {
        creditLesson('workshop_setup_guide');
        trackEvent('lesson_progress_changed', { lesson_id:'workshop_setup_guide', completed:true, source:'workshop_checklist' });
      }
      return next;
    });
  };

  const title = isLesson ? fullProps.lesson.title : fullProps.project.name;
  const summary = isLesson ? fullProps.lesson.summary : fullProps.project.desc;

  return <div className="app-shell material-page">
    <div className="noise" aria-hidden="true"/>
    <header className="topbar material-topbar">
      <Brand/>
      <div className="topbar-links">
        <nav className="nav" aria-label="Навигация по мастерской">
          <a href="/lessons">Уроки</a>
          <a href="/projects">Проекты</a>
          <a href="/knowledge">База знаний</a>
          <a href="/#learning-route">О мастерской</a>
        </nav>
        <a className="topbar-search" href="/#global-search" aria-label="Перейти к поиску по сайту" data-testid="topbar-search-link"><Search size={16} aria-hidden="true"/><span>Поиск</span></a>
      </div>
      <a className="topbar-game-points" href="/#learning-route" aria-label={`Ваш учебный профиль: ${gameLevel}, ${gamePoints} баллов`} data-testid="header-game-points">
        <Award size={15} aria-hidden="true"/><span>{gamePoints}</span>
      </a>
      <a className="button-outline material-home-link" href="/">На главную <ArrowRight size={14}/></a>
    </header>
    <main className="material-page-main">
      <MaterialBreadcrumbs
        section={isLesson ? 'Уроки' : 'Проекты'}
        title={title}
        homeHref="/"
        sectionHref={isLesson ? '/lessons' : '/projects'}
      />
      <article className="material-article">
        <header className="material-article-head">
          <p className="section-kicker">{isLesson ? `${fullProps.lesson.category} · ${fullProps.level}` : `${fullProps.project.number} · ${fullProps.project.level}`}</p>
          <h1>{title}</h1>
          <p className="material-lead">{summary}</p>
          <p className="material-time">{isLesson
            ? fullProps.lesson.workshopGuide
              ? '13 разделов · 5–10 минут каждый · итоговый чек-лист'
              : `Учебное время: около ${fullProps.lesson.duration}`
            : `Активная работа: ${fullProps.project.time}`}</p>
          {isLesson && savedReadingPosition > 240 && <button
            className="material-resume-reading button-quiet"
            type="button"
            onClick={() => window.scrollTo({ top:savedReadingPosition, behavior:'smooth' })}
            data-testid="resume-reading"
          >Продолжить с места остановки <ArrowRight size={14} aria-hidden="true"/></button>}
        </header>
        {isLesson && <ProgressBar completed={progress.lessons.length} total={lessonCatalogData.length} label="Ваш прогресс по урокам"/>}
        {isLesson && <LessonPrintButton/>}

        {isLesson ? <div className="material-copy">
          {fullProps.lesson.workshopGuide
            ? <WorkshopSetupGuideArticle
              content={fullProps.lesson.workshopGuide}
              completed={isComplete}
              stageCompleted={workshopStageComplete}
              onCompleteStage={completeWorkshopGuide}
            />
            : fullProps.lesson.category === 'Реставрация и уход'
            ? <RestorationLessonBody lesson={fullProps.lesson}/>
            : fullProps.lesson.whenToUse
            ? <ConnectionLessonContent lesson={fullProps.lesson}/>
            : <>
              <div className="lesson-topic-overview">
                <div className="lesson-topic-overview-copy"><p>{fullProps.lesson.intro}</p></div>
                <LessonTopicIllustration lesson={fullProps.lesson}/>
              </div>
              <LessonStructuredDetails lesson={fullProps.lesson}/>
              {fullProps.lesson.cncContent && <CncLessonContent content={fullProps.lesson.cncContent}/>}
              {fullProps.lesson.machineContent && <CncLessonContent
                content={fullProps.lesson.machineContent}
                whatIsHeading="Что это за оборудование"
                typesHeading="Виды и применение"
                applicationsHeading="Где используют"
              />}
              {fullProps.lesson.materials && <section><h2>Что подготовить</h2><p>{fullProps.lesson.materials}</p></section>}
              {(lessonContentSections[fullProps.lesson.id] ?? []).map(section => <section key={section.title}>
                <h2>{section.title}</h2>
                {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                {section.items && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
                {section.comparison && <div className="lesson-comparison-scroll" role="region" aria-label={section.comparison.caption} tabIndex={0}>
                  <table className="lesson-comparison-table">
                    <caption>{section.comparison.caption}</caption>
                    <thead><tr>{section.comparison.headers.map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
                    <tbody>{section.comparison.rows.map((row, rowIndex) => <tr key={rowIndex}>
                      <th scope="row">{row[0]}</th>
                      {row.slice(1).map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                    </tr>)}</tbody>
                  </table>
                </div>}
                {section.links && <ul>{section.links.map(link => <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>
                </li>)}</ul>}
              </section>)}
              {fullProps.lesson.id === 'woodwork-overview' && <WorkpieceGallery/>}
              <section><h2>Порядок работы</h2><LessonSteps steps={fullProps.lesson.steps}/></section>
               <section className="material-safety"><h2>Безопасность</h2>{Array.isArray(fullProps.lesson.safety) ? <ul>{fullProps.lesson.safety.map(item => <li key={item}>{item}</li>)}</ul> : <p>{fullProps.lesson.safety}</p>}</section>
            </>}
          <LessonWorkshopGuideLink lessonId={fullProps.lesson.id}/>
          {fullProps.lesson.category !== 'Реставрация и уход' && !fullProps.lesson.workshopGuide && <LessonMistakes items={fullProps.lesson.typicalMistakes ?? fullProps.lesson.mistakes}/>}
          {isLesson && !fullProps.lesson.workshopGuide && <LessonTakeaways lessonId={fullProps.lesson.id} items={fullProps.lesson.cncContent?.takeaways}/>}
          {isLesson && !fullProps.lesson.workshopGuide && <ChecklistPrintButton/>}
          {!fullProps.lesson.workshopGuide && <LessonHistoryDisclosure lesson={fullProps.lesson}/>}
          {!fullProps.lesson.workshopGuide && <LessonStudyTools lesson={fullProps.lesson}/>}
        </div> : <div className="material-copy">
          <ProjectDetailsTabs project={fullProps.project} requiredLessonLinks={fullProps.requiredLessonLinks}/>
        </div>}

        {isLesson && lessonTask && <div className="material-lesson-task">
          <MiniTaskCard
            {...lessonTask}
            completed={gameProgress.completedMiniTasks.includes(lessonTask.id)}
            onToggle={() => completeMiniTask(lessonTask.id)}
          />
        </div>}
        {!isLesson || !fullProps.lesson.workshopGuide ? <RelatedMaterials
          heading={isLesson ? 'Связанные материалы' : 'Инструменты и уроки'}
          links={fullProps.links}
          note={isLesson ? fullProps.note : 'В списке есть альтернативные способы обработки. Обязательный комплект указан в плане выше.'}
        /> : null}
        {isLesson && <RestorationSeeAlso lessonId={fullProps.lesson.id}/>}
        {!(isLesson && fullProps.lesson.workshopGuide) && <button className="button-primary material-progress-button" type="button" aria-pressed={isComplete} onClick={toggleProgress}>
          {isComplete
            ? <>{isLesson ? 'Урок пройден' : 'В планах'} <CheckCircle2 size={16} aria-hidden="true"/></>
            : <>{isLesson ? 'Отметить урок пройденным' : 'Добавить в планы'} <Check size={16} aria-hidden="true"/></>}
        </button>}
        {!isLesson && <button className={`button-quiet project-completion-button ${isProjectCompleted ? 'is-complete' : ''}`} type="button" aria-pressed={isProjectCompleted} onClick={toggleProjectCompleted} data-testid="mark-project-complete">
          {isProjectCompleted ? <><CheckCircle2 size={16} aria-hidden="true"/>Проект завершён</> : <><Check size={16} aria-hidden="true"/>Отметить проект завершённым</>}
        </button>}
        {isLesson && !fullProps.lesson.workshopGuide && <LessonCrossReferences
          relatedProjects={fullProps.links.filter(link => link.kind === 'project')}
          nextStep={fullProps.nextStep}
        />}
      </article>
    </main>
    <footer className="footer material-footer"><Brand/><div className="footer-note">Столярное ремесло — это внимание к материалу, к инструменту и к собственному темпу.</div><a href={`mailto:${CONTACT_EMAIL}`} aria-label={`Написать на ${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></footer>
  </div>;
}

export function MaterialNotFound() {
  return <main className="material-not-found">
    <Brand/>
    <h1>Материал не найден</h1>
    <p>Проверьте адрес или вернитесь в учебную мастерскую.</p>
    <a className="button-primary" href="/">На главную</a>
  </main>;
}

