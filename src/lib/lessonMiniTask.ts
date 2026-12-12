import type { Lesson } from '../App';

export type LessonMiniTask = {
  id: string;
  title: string;
  action: string;
  durationMinutes: number;
  criteria: string[];
  saveHint: string;
};

export function getLessonMiniTask(lesson: Pick<Lesson, 'id' | 'title' | 'steps' | 'summary'>): LessonMiniTask {
  const action = lesson.steps?.find(step => typeof step === 'string' && step.trim().length > 0)
    ?? `Сделайте короткую пробу по теме «${lesson.title}» на обрезке или в заметках.`;
  return {
    id: `lesson:${lesson.id}`,
    title: `Небольшая практика: ${lesson.title}`,
    action,
    durationMinutes: 8,
    criteria: [
      'Действие выполнено на тренировочной заготовке или разобрано на собственном примере.',
      'Результат можно проверить: есть проба, отметка на схеме или короткая запись.',
    ],
    saveHint: 'Если удобно, сохраните одну заметку или фото в личном дневнике проекта. Загружать материалы на сайт не нужно.',
  };
}
