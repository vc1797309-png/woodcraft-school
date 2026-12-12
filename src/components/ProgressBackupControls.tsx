import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import type { LearnerProgress } from '../App';
import { OFFCUT_EXERCISES_STORAGE_KEY, offcutExercises } from '../data/offcutExercises';
import { ROADMAP_QUIZ_STORAGE_KEY, roadmapStageQuestions, type RoadmapQuizProgress } from '../data/roadmapQuiz';
import workshopToolsData from '../data/workshop-tools.json';
import { exportWoodcraftProgress, restoreWoodcraftProgress, type WoodcraftProgressBackup } from '../lib/woodcraftProgress';
import './progress-backup-controls.css';

const BACKUP_FORMAT = 'masterskaya-learning-progress';
const BACKUP_VERSION = 1;
const STUDY_KEY = 'masterskaya-lesson-study-v1';
const CHECKLIST_KEY = 'masterskaya-workshop-setup-checklist-v1';
const GUIDE_SECTIONS_KEY = 'masterskaya-workshop-guide-read-sections-v1';
const GUIDE_SECTION_IDS = new Set([
  'guide-history', 'guide-zones', 'guide-lighting', 'guide-electrical', 'guide-dust',
  'guide-workbench', 'guide-storage', 'guide-winter', 'guide-equipment', 'guide-safety',
  'guide-mistakes', 'guide-checklist', 'guide-next',
]);

type StudyState = { checked: number[]; answers: Record<string, number>; submitted: boolean; quizVersion?: string };
type BackupPayload = {
  format: string;
  version: number;
  exportedAt: string;
  progress: LearnerProgress;
  practiceProgress?: WoodcraftProgressBackup;
  lessonStudy: Record<string, StudyState>;
  workshopChecklist: boolean[];
  guideReadSections: string[];
  completedOffcutExercises: string[];
  roadmapQuizProgress: RoadmapQuizProgress;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeStudyState(value: unknown, lessonIds: Set<string>): Record<string, StudyState> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([lessonId, raw]) => {
    if (!lessonIds.has(lessonId) || !isRecord(raw)) return [];
    const checked = Array.isArray(raw.checked)
      ? raw.checked.filter((item): item is number => Number.isInteger(item) && item >= 0 && item < 100)
      : [];
    const answers = isRecord(raw.answers)
      ? Object.fromEntries(Object.entries(raw.answers).filter(([, answer]) => Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) < 20) as [string, number][])
      : {};
    const quizVersion = typeof raw.quizVersion === 'string' && raw.quizVersion.length <= 40 ? raw.quizVersion : undefined;
    return [[lessonId, { checked, answers, submitted: raw.submitted === true, ...(quizVersion ? { quizVersion } : {}) }]];
  }));
}

function sanitizeRoadmapQuizProgress(value: unknown, stageIds: Set<string>): RoadmapQuizProgress {
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([stageId, raw]) => {
    const questions = roadmapStageQuestions[stageId];
    if (!stageIds.has(stageId) || !questions || !isRecord(raw) || !isRecord(raw.answers)) return [];
    const answers = Object.fromEntries(Object.entries(raw.answers).flatMap(([index, answer]) => {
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
    return [[stageId, { answers, submitted: raw.submitted === true }]];
  }));
}

function readStoredJson(key: string): unknown {
  try { return JSON.parse(window.localStorage.getItem(key) ?? 'null'); } catch { return null; }
}

export function ProgressBackupControls({
  progress,
  lessonIds,
  projectIds,
  stageIds,
  completedOffcutExercises,
  roadmapQuizProgress,
  onRestoreProgress,
  onRestoreOffcutExercises,
  onRestoreRoadmapQuizProgress,
}: {
  progress: LearnerProgress;
  lessonIds: string[];
  projectIds: string[];
  stageIds: string[];
  completedOffcutExercises: string[];
  roadmapQuizProgress: RoadmapQuizProgress;
  onRestoreProgress: (progress: LearnerProgress) => void;
  onRestoreOffcutExercises: (ids: string[]) => void;
  onRestoreRoadmapQuizProgress: (state: RoadmapQuizProgress) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState('');
  const knownLessons = new Set(lessonIds);
  const knownProjects = new Set(projectIds);
  const knownStages = new Set(stageIds);
  const knownExercises = new Set(offcutExercises.map(exercise => exercise.id));

  const exportProgress = () => {
    const checklistRaw = readStoredJson(CHECKLIST_KEY);
    const readSectionsRaw = readStoredJson(GUIDE_SECTIONS_KEY);
    const payload: BackupPayload = {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      progress: {
        lessons: progress.lessons.filter(id => knownLessons.has(id)),
        projects: progress.projects.filter(id => knownProjects.has(id)),
        completedProjects: progress.completedProjects.filter(id => knownProjects.has(id)),
        completedStages: progress.completedStages.filter(id => knownStages.has(id)),
      },
      practiceProgress:exportWoodcraftProgress(),
      lessonStudy: sanitizeStudyState(readStoredJson(STUDY_KEY), knownLessons),
      workshopChecklist: Array.isArray(checklistRaw) ? checklistRaw.map(value => value === true).slice(0, 20) : [],
      guideReadSections: Array.isArray(readSectionsRaw)
        ? readSectionsRaw.filter((id): id is string => typeof id === 'string' && GUIDE_SECTION_IDS.has(id))
        : [],
      completedOffcutExercises: completedOffcutExercises.filter(id => knownExercises.has(id)),
      roadmapQuizProgress: sanitizeRoadmapQuizProgress(roadmapQuizProgress, knownStages),
    };
    const file = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = `masterskaya-progress-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setStatus('Резервная копия обучения скачана.');
  };

  const importProgress = async (file?: File) => {
    if (!file) return;
    try {
      if (file.size > 512_000) throw new Error('Файл слишком большой для резервной копии.');
      const parsed: unknown = JSON.parse(await file.text());
      if (!isRecord(parsed) || parsed.format !== BACKUP_FORMAT || parsed.version !== BACKUP_VERSION || !isRecord(parsed.progress)) {
        throw new Error('Файл не похож на резервную копию обучения «Мастерской».');
      }
      const source = parsed.progress;
      const readIds = (key: keyof LearnerProgress, allowed: Set<string>) => {
        const value = source[key];
        if (value === undefined) return [];
        if (!Array.isArray(value) || value.some(id => typeof id !== 'string')) throw new Error('В файле повреждён список прогресса.');
        return [...new Set(value.filter((id): id is string => typeof id === 'string' && allowed.has(id)))];
      };
      const restored: LearnerProgress = {
        lessons: readIds('lessons', knownLessons),
        projects: readIds('projects', knownProjects),
        completedProjects: readIds('completedProjects', knownProjects),
        completedStages: readIds('completedStages', knownStages),
      };
      const hasPracticeProgress = parsed.practiceProgress !== undefined;
      const restoredPracticeProgress = hasPracticeProgress
        ? restoreWoodcraftProgress(parsed.practiceProgress, {
          lessonIds:knownLessons,
          projectIds:knownProjects,
          toolIds:new Set(workshopToolsData.map(tool => tool.id)),
          exerciseIds:knownExercises,
        })
        : null;
      if (hasPracticeProgress && !restoredPracticeProgress) {
        throw new Error('В резервной копии повреждены игровые отметки.');
      }
      const study = sanitizeStudyState(parsed.lessonStudy, knownLessons);
      const checklist = Array.isArray(parsed.workshopChecklist)
        ? parsed.workshopChecklist.filter((value): value is boolean => typeof value === 'boolean').slice(0, 20)
        : [];
      const sections = Array.isArray(parsed.guideReadSections)
        ? parsed.guideReadSections.filter((id): id is string => typeof id === 'string' && GUIDE_SECTION_IDS.has(id))
        : [];
      const restoredExercises = Array.isArray(parsed.completedOffcutExercises)
        ? [...new Set(parsed.completedOffcutExercises.filter((id): id is string => typeof id === 'string' && knownExercises.has(id)))]
        : [];
      const restoredRoadmapQuizzes = sanitizeRoadmapQuizProgress(parsed.roadmapQuizProgress, knownStages);

      let extraStateStored = true;
      try {
        window.localStorage.setItem(STUDY_KEY, JSON.stringify(study));
        window.localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklist));
        window.localStorage.setItem(GUIDE_SECTIONS_KEY, JSON.stringify(sections));
        window.localStorage.setItem(OFFCUT_EXERCISES_STORAGE_KEY, JSON.stringify(restoredExercises));
        window.localStorage.setItem(ROADMAP_QUIZ_STORAGE_KEY, JSON.stringify(restoredRoadmapQuizzes));
      } catch {
        extraStateStored = false;
      }
      onRestoreProgress(restored);
      onRestoreOffcutExercises(restoredExercises);
      onRestoreRoadmapQuizProgress(restoredRoadmapQuizzes);
      setStatus(extraStateStored
        ? hasPracticeProgress
          ? 'Прогресс уроков, проектов, маршрута и игрового пути восстановлен.'
          : 'Основной прогресс восстановлен. В этой старой копии нет игровых отметок — текущие игровые данные сохранены.'
        : 'Основной прогресс восстановлен, но браузер не сохранил дополнительные отметки.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Не удалось прочитать файл прогресса.');
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return <section className="progress-backup" aria-labelledby="progress-backup-title" data-testid="progress-backup">
    <div>
      <h4 id="progress-backup-title">Резервная копия обучения</h4>
      <p>Скачайте JSON-файл с отметками уроков, маршрута, игровых достижений, чек-листов и проверочных ответов, чтобы перенести их на другое устройство.</p>
    </div>
    <div className="progress-backup-actions">
      <button type="button" className="button-quiet" onClick={exportProgress} aria-label="Скачать резервную копию прогресса в JSON" data-testid="progress-export">
        <Download size={16} aria-hidden="true"/> Скачать копию
      </button>
      <button type="button" className="button-quiet" onClick={() => inputRef.current?.click()} aria-label="Выбрать файл резервной копии прогресса" data-testid="progress-import-trigger">
        <Upload size={16} aria-hidden="true"/> Восстановить
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        aria-label="Файл резервной копии прогресса"
        className="progress-backup-file"
        onChange={event => importProgress(event.currentTarget.files?.[0])}
        data-testid="progress-import-file"
      />
    </div>
    <p className="progress-backup-status" role="status" aria-live="polite">{status}</p>
  </section>;
}
