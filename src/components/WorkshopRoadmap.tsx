import { useEffect, useState } from 'react';
import roadmap from '../data/roadmap.json';
import { offcutExercises } from '../data/offcutExercises';
import { ROADMAP_QUIZ_STORAGE_KEY, roadmapStageQuestions, type RoadmapQuizProgress, type RoadmapQuizState } from '../data/roadmapQuiz';
import type { LearnerProgress, LessonSummary, WorkshopProjectSummary } from '../App';
import { lessonPath, projectPath } from '../lib/materialRoutes';
import { ProgressBackupControls } from './ProgressBackupControls';
import { RoadmapStageQuiz } from './RoadmapStageQuiz';
import './workshop-roadmap.css';

type RoadmapStage = {
  id: string;
  title: string;
  description: string;
  estimatedTime: string;
  quizId?: string;
  lessonIds?: string[];
  exerciseIds?: string[];
  projectId?: string;
};

function readRoadmapQuizProgress(): RoadmapQuizProgress {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(ROADMAP_QUIZ_STORAGE_KEY) ?? '{}');
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).flatMap(([stageId, raw]) => {
      const questions = roadmapStageQuestions[stageId];
      if (!questions || !raw || typeof raw !== 'object' || Array.isArray(raw)) return [];
      const sourceAnswers = 'answers' in raw && raw.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers)
        ? raw.answers as Record<string, unknown>
        : {};
      const answers = Object.fromEntries(Object.entries(sourceAnswers).flatMap(([index, answer]) => {
        const questionIndex = Number(index);
        return Number.isInteger(questionIndex)
          && questionIndex >= 0
          && questionIndex < questions.length
          && Number.isInteger(answer)
          && Number(answer) >= 0
          && Number(answer) < questions[questionIndex].answers.length
          ? [[questionIndex, Number(answer)]]
          : [];
      }));
      return [[stageId, { answers, submitted: 'submitted' in raw && raw.submitted === true }]];
    }));
  } catch {
    return {};
  }
}

export function WorkshopRoadmap({ progress, lessons, projects, completedExerciseIds, onToggleProjectComplete, onRestoreProgress, onRestoreCompletedExercises }: {
  progress: LearnerProgress;
  lessons: LessonSummary[];
  projects: WorkshopProjectSummary[];
  completedExerciseIds: string[];
  onToggleProjectComplete: (id: string) => void;
  onRestoreProgress: (progress: LearnerProgress) => void;
  onRestoreCompletedExercises: (ids: string[]) => void;
}) {
  const stages = roadmap.stages as RoadmapStage[];
  const [quizProgress, setQuizProgress] = useState<RoadmapQuizProgress>({});
  const [quizProgressLoaded, setQuizProgressLoaded] = useState(false);

  useEffect(() => {
    setQuizProgress(readRoadmapQuizProgress());
    setQuizProgressLoaded(true);
  }, []);
  useEffect(() => {
    if (!quizProgressLoaded) return;
    try { localStorage.setItem(ROADMAP_QUIZ_STORAGE_KEY, JSON.stringify(quizProgress)); } catch { /* Results remain usable for this visit. */ }
  }, [quizProgress, quizProgressLoaded]);

  const stageComplete = (stage: RoadmapStage) => progress.completedStages?.includes(stage.id) || (stage.projectId
    ? progress.completedProjects.includes(stage.projectId)
    : (stage.lessonIds ?? []).every(id => progress.lessons.includes(id)));
  const completed = stages.filter(stageComplete).length;
  const availableIndex = stages.findIndex((stage, index) => !stageComplete(stage) && (index === 0 || stages.slice(0, index).every(stageComplete)));

  return <section className="workshop-roadmap" id="workshop-roadmap" aria-labelledby="workshop-roadmap-title" data-testid="workshop-roadmap">
    <div className="workshop-roadmap-head">
      <div>
        <span className="section-kicker">Маршрут ученика</span>
        <h3 id="workshop-roadmap-title">{roadmap.title}</h3>
        <p>{roadmap.intro}</p>
      </div>
      <div className="workshop-roadmap-progress">
        <strong>{completed} из {stages.length}</strong>
        <span>этапов маршрута пройдено</span>
        <div className="progress-strip" role="progressbar" aria-label="Прогресс маршрута ученика" aria-valuemin={0} aria-valuemax={stages.length} aria-valuenow={completed}>
          <span style={{ width: `${completed / stages.length * 100}%` }}/>
        </div>
      </div>
    </div>
    <ol className="workshop-roadmap-stages">
      {stages.map((stage, index) => {
        const done = stageComplete(stage);
        const available = !done && (index === 0 || stages.slice(0, index).every(stageComplete));
        const isCurrent = available && index === availableIndex;
        const lesson = stage.lessonIds?.map(id => lessons.find(item => item.id === id)).find(Boolean);
        const project = stage.projectId ? projects.find(item => item.id === stage.projectId) : undefined;
        const stageExercises = (stage.exerciseIds ?? []).flatMap(id => {
          const exercise = offcutExercises.find(item => item.id === id);
          return exercise ? [exercise] : [];
        });
        const completedStageExercises = stageExercises.filter(exercise => completedExerciseIds.includes(exercise.id)).length;
        const quizId = stage.quizId ?? stage.id;
        const quizQuestions = roadmapStageQuestions[quizId];
        if (!quizQuestions) throw new Error(`Missing roadmap quiz for stage ${quizId}`);
        const stageQuizState = quizProgress[quizId] ?? { answers: {}, submitted: false };
        const href = project ? projectPath(project.id) : lesson ? lessonPath(lesson.id) : '#library';
        const state = done ? 'completed' : available ? 'available' : 'locked';
        return <li
          className={`workshop-roadmap-stage is-${state} ${isCurrent ? 'is-current' : ''}`}
          key={stage.id}
          aria-current={isCurrent ? 'step' : undefined}
          data-status={state}
          data-testid={`roadmap-stage-${stage.id}`}
        >
          <span className="workshop-roadmap-marker" aria-hidden="true">{done ? '✓' : String(index + 1).padStart(2, '0')}</span>
          <div className="workshop-roadmap-card" role="group" title={`${stage.title} · ${stage.estimatedTime}`} aria-label={`${stage.title}. ${stage.estimatedTime}. ${done ? 'Пройдено' : available ? 'Доступно' : 'Заблокировано'}`}>
            <span className="workshop-roadmap-status">{done ? 'Пройдено' : isCurrent ? 'Текущий этап' : available ? 'Доступен' : 'Заблокирован'}</span>
            <strong>{stage.title}</strong>
            <span className="workshop-roadmap-time">{stage.estimatedTime}</span>
            <span className="workshop-roadmap-description">{stage.description}</span>
            {stageExercises.length > 0 && <details className="workshop-roadmap-exercises" data-testid={`roadmap-exercises-${stage.id}`}>
              <summary>Проба на обрезке <span>{completedStageExercises} из {stageExercises.length}</span></summary>
              <ul>{stageExercises.map(exercise => <li key={exercise.id}>
                <a href={`/lessons#offcut-exercise-${exercise.id}`}>{exercise.title}</a>
                {completedExerciseIds.includes(exercise.id) && <span className="roadmap-exercise-done">Выполнено</span>}
              </li>)}</ul>
            </details>}
            <RoadmapStageQuiz
              stageId={quizId}
              questions={quizQuestions}
              state={stageQuizState}
              onChange={(state: RoadmapQuizState) => setQuizProgress(current => ({ ...current, [quizId]: state }))}
            />
            {available || done
              ? <a href={href} className="workshop-roadmap-link">{project ? 'Открыть проект' : 'Открыть урок'} →</a>
              : <span className="workshop-roadmap-link is-muted">Сначала завершите предыдущий этап</span>}
            {project && available && <button
              type="button"
              className="workshop-roadmap-complete"
              aria-pressed={progress.completedProjects.includes(project.id)}
              onClick={() => onToggleProjectComplete(project.id)}
              data-testid={`roadmap-project-complete-${project.id}`}
            >Отметить проект выполненным</button>}
            {project && done && <button
              type="button"
              className="workshop-roadmap-complete is-checked"
              aria-pressed="true"
              onClick={() => onToggleProjectComplete(project.id)}
              data-testid={`roadmap-project-complete-${project.id}`}
            >Снять отметку о выполнении</button>}
          </div>
          {stage.id === 'workplace' && <a className="workshop-roadmap-guide-link" href={lessonPath('workshop_setup_guide')} data-testid="roadmap-workshop-guide-link">
            Подробное руководство по мастерской →
          </a>}
        </li>;
      })}
    </ol>
    <a className="workshop-roadmap-growth-link" href="/growth" data-testid="roadmap-learning-growth-link">
      Куда расти после базового маршрута →
    </a>
    <ProgressBackupControls
      progress={progress}
      lessonIds={lessons.map(lesson => lesson.id)}
      projectIds={projects.map(project => project.id)}
      stageIds={stages.map(stage => stage.id)}
      completedOffcutExercises={completedExerciseIds}
      roadmapQuizProgress={quizProgress}
      onRestoreProgress={onRestoreProgress}
      onRestoreOffcutExercises={onRestoreCompletedExercises}
      onRestoreRoadmapQuizProgress={setQuizProgress}
    />
  </section>;
}
