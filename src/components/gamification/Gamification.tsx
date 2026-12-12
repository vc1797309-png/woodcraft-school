import type { ReactNode } from 'react';
import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown } from 'lucide-react';
import './gamification.css';

export type ProgressBarProps = {
  completed: number;
  total: number;
  label: string;
  remainingTasks?: number;
};

export function ProgressBar({ completed, total, label, remainingTasks }: ProgressBarProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(safeTotal, Math.max(0, completed));
  const percent = safeTotal === 0 ? 0 : Math.round((safeCompleted / safeTotal) * 100);
  return (
    <section className="gc gc-progress" aria-label={label} data-testid="gamification-progress">
      <div className="gc-progress-top">
        <span className="gc-progress-label">{label}</span>
        <span className="gc-progress-count">{safeCompleted} из {safeTotal}</span>
      </div>
      <div
        className="gc-progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={safeCompleted}
        aria-valuetext={`${safeCompleted} из ${safeTotal}, ${percent}%`}
        data-testid="gamification-progress-bar"
      >
        <span className="gc-progress-fill" style={{ transform: `scaleX(${percent / 100})` }} />
      </div>
      {remainingTasks !== undefined && (
        <div className="gc-progress-bottom" aria-live="polite">
          <span>{remainingTasks > 0 ? `Осталось заданий: ${remainingTasks}` : 'Все задания выполнены'}</span>
          <span>{percent}%</span>
        </div>
      )}
    </section>
  );
}

export type AchievementBadgeProps = {
  title: string;
  description: string;
  icon: ReactNode;
  unlocked: boolean;
  progress?: { current: number; target: number; unit: string };
};

export function AchievementBadge({ title, description, icon, unlocked, progress }: AchievementBadgeProps) {
  const target = progress ? Math.max(0, progress.target) : 0;
  const current = progress ? Math.min(target, Math.max(0, progress.current)) : 0;
  const percent = target === 0 ? 0 : Math.round(current / target * 100);
  return (
    <article
      className={`gc gc-badge ${unlocked ? 'is-unlocked' : 'is-locked'}`}
      aria-label={`${title}. ${unlocked ? 'Получено.' : 'Пока не получено.'} ${description}`}
      data-testid={`achievement-badge-${slug(title)}`}
      data-unlocked={unlocked}
    >
      <span className="gc-badge-icon" aria-hidden="true">{icon}</span>
      <div className="gc-badge-copy">
        <h3 className="gc-badge-title">{title}</h3>
        <p className="gc-badge-description">{description}</p>
        <span className="gc-badge-status">
          {unlocked ? 'Получено' : progress && target > 0 ? `${current} из ${target} · ${progress.unit}` : 'Впереди'}
        </span>
        {!unlocked && progress && target > 0 && (
          <div
            className="gc-badge-progress"
            role="progressbar"
            aria-label={`Прогресс достижения «${title}»`}
            aria-valuemin={0}
            aria-valuemax={target}
            aria-valuenow={current}
            aria-valuetext={`${current} из ${target} ${progress.unit}`}
            data-testid={`achievement-progress-${slug(title)}`}
          >
            <span style={{ transform:`scaleX(${percent / 100})` }}/>
          </div>
        )}
      </div>
    </article>
  );
}

export type LevelProgress = {
  completedLessons: number;
  totalLessons: number;
  completedTasks: number;
  actionsToNextLevel: number;
};

export type LevelCardProps = {
  level: string | number;
  points: number;
  progress: LevelProgress;
  achievements: AchievementBadgeProps[];
};

export function LevelCard({ level, points, progress, achievements }: LevelCardProps) {
  const lessonTotal = Math.max(0, progress.totalLessons);
  const lessonDone = Math.min(lessonTotal, Math.max(0, progress.completedLessons));
  const actionCount = Math.max(0, progress.actionsToNextLevel);
  return (
    <section className="gc gc-level" aria-labelledby="gc-level-title" data-testid="level-card">
      <header className="gc-level-head">
        <div>
          <span className="gc-level-kicker">Ваш путь в мастерской</span>
          <h2 id="gc-level-title">Уровень {level}</h2>
        </div>
        <div className="gc-points" aria-label={`${points} баллов`}>
          <strong>{points}</strong>
          <span>баллов</span>
        </div>
      </header>
      <div className="gc-level-progress" aria-label="Сводка прогресса">
        <div className="gc-level-stat"><strong>{lessonDone}/{lessonTotal}</strong><span>уроков пройдено</span></div>
        <div className="gc-level-stat"><strong>{Math.max(0, progress.completedTasks)}</strong><span>заданий выполнено</span></div>
      </div>
      <p className="gc-level-next" role="status">
        {actionCount > 0
          ? <>До следующего уровня: <strong>{actionCount} {pluralize(actionCount, 'шаг', 'шага', 'шагов')}</strong></>
          : 'Следующий уровень открыт'}
      </p>
      {achievements.length > 0 && (
        <div className="gc-level-achievements" aria-label="Достижения">
          <p>Отметки пути</p>
          {achievements.map((achievement, index) => (
            <AchievementBadge key={`${achievement.title}-${index}`} {...achievement} />
          ))}
        </div>
      )}
    </section>
  );
}

export type MiniTaskCardProps = {
  title: string;
  action: string;
  durationMinutes: number;
  criteria: string[];
  saveHint: string;
  completed: boolean;
  onToggle: () => void;
};

export function MiniTaskCard({ title, action, durationMinutes, criteria, saveHint, completed, onToggle }: MiniTaskCardProps) {
  const titleId = `mini-task-${slug(title)}`;
  return (
    <article className={`gc gc-task ${completed ? 'is-complete' : ''}`} aria-labelledby={titleId} data-testid={`mini-task-${slug(title)}`}>
      <div className="gc-task-head">
        <h3 id={titleId}>{title}</h3>
        <span className="gc-task-time">{durationMinutes} мин</span>
      </div>
      <p className="gc-task-action">{action}</p>
      <h4>Проверьте результат</h4>
      <ul className="gc-task-criteria">
        {criteria.map((criterion, index) => <li key={`${criterion}-${index}`}>{criterion}</li>)}
      </ul>
      <p className="gc-save-hint">{saveHint}</p>
      <button
        className="gc-task-toggle"
        type="button"
        aria-pressed={completed}
        aria-label={completed ? `Выполнено: ${title}` : `Отметить выполненным: ${title}`}
        disabled={completed}
        onClick={onToggle}
        data-testid={`mini-task-toggle-${slug(title)}`}
      >
        {completed && <Check aria-hidden="true" />}
        {completed ? 'Выполнено' : 'Отметить выполненным'}
      </button>
    </article>
  );
}

export type ChallengeStep = {
  title: string;
  href: string;
  completed?: boolean;
  onComplete?: () => void;
};
export type ChallengeBlockProps = { title: string; description: string; steps: ChallengeStep[]; rewardPoints?: number };

export function ChallengeBlock({ title, description, steps, rewardPoints = 0 }: ChallengeBlockProps) {
  const titleId = `challenge-${slug(title)}`;
  const completed = steps.filter(step => step.completed).length;
  const percent = steps.length ? Math.round(completed / steps.length * 100) : 0;
  return (
    <section className="gc gc-challenge" aria-labelledby={titleId} data-testid={`challenge-${slug(title)}`}>
      <span className="gc-challenge-label">Практика по шагам</span>
      <h3 id={titleId}>{title}</h3>
      <p>{description}</p>
      {steps.length > 0 && (
        <div className="gc-challenge-progress">
          <div className="gc-challenge-progress-top">
            <span>Отмечено шагов</span><strong>{completed} из {steps.length}</strong>
          </div>
          <div
            className="gc-challenge-track"
            role="progressbar"
            aria-label={`Прогресс: ${title}`}
            aria-valuemin={0}
            aria-valuemax={steps.length}
            aria-valuenow={completed}
            aria-valuetext={`${completed} из ${steps.length} шагов`}
          >
            <span style={{ transform:`scaleX(${percent / 100})` }}/>
          </div>
        </div>
      )}
      <ol aria-label="Шаги практики">
        {steps.map((step, index) => (
          <li className={step.completed ? 'is-complete' : ''} key={`${step.href}-${index}`}>
            <a href={step.href} data-testid={`challenge-step-${slug(title)}-${index + 1}`}>
              <span>{step.title}</span><ArrowUpRight aria-hidden="true" />
            </a>
            {step.onComplete && (
              <button
                className="gc-challenge-mark"
                type="button"
                aria-pressed={Boolean(step.completed)}
                aria-label={step.completed ? `Шаг выполнен: ${step.title}` : `Отметить выполненным: ${step.title}`}
                disabled={step.completed}
                onClick={step.onComplete}
                data-testid={`challenge-mark-${slug(title)}-${index + 1}`}
              >
                {step.completed ? <><Check aria-hidden="true"/> Выполнено</> : 'Отметить шаг'}
              </button>
            )}
          </li>
        ))}
      </ol>
      {completed === steps.length && steps.length > 0 && (
        <p className="gc-challenge-complete" role="status">
          Маршрут пройден.{rewardPoints > 0 ? ` +${rewardPoints} баллов за завершение.` : ''} Теперь можно отметить готовый проект.
        </p>
      )}
    </section>
  );
}

export type WorkshopTool = {
  id: string;
  name: string;
  category: string;
  purpose: string;
  whenNeeded: string[];
  commonMistakes: string[];
  substitute: string;
};

export type ToolLibraryProps<T extends WorkshopTool = WorkshopTool> = {
  tools: T[];
  categories: string[];
  ownedToolIds: string[];
  onToggleOwned: (id: string) => void;
};

export function ToolLibrary<T extends WorkshopTool = WorkshopTool>({
  tools,
  categories,
  ownedToolIds,
  onToggleOwned,
}: ToolLibraryProps<T>) {
  const [activeCategory, setActiveCategory] = useState('Все инструменты');
  const [query, setQuery] = useState('');
  const categoryOptions = ['Все инструменты', ...categories.filter(category => category !== 'Все инструменты')];
  const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
  const visibleTools = tools.filter(tool =>
    (activeCategory === 'Все инструменты' || tool.category === activeCategory)
    && (!normalizedQuery || `${tool.name} ${tool.purpose} ${tool.whenNeeded.join(' ')}`.toLocaleLowerCase('ru-RU').includes(normalizedQuery)),
  );

  return (
    <section className="gc gc-library" aria-labelledby="gc-library-title" data-testid="tool-library">
      <div className="gc-library-head">
        <h2 className="gc-library-title" id="gc-library-title">Инструменты мастерской</h2>
        <label className="gc-tool-search">
          <span className="sr-only">Поиск инструмента</span>
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Найти инструмент"
            aria-label="Найти инструмент по названию или задаче"
            data-testid="tool-library-search"
          />
        </label>
        <div className="gc-categories" role="group" aria-label="Фильтр по категории">
          {categoryOptions.map(category => (
            <button
              className="gc-category"
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              data-testid={`tool-category-${slug(category)}`}
            >{category}</button>
          ))}
        </div>
      </div>
      <p className="gc-tool-count" aria-live="polite">{visibleTools.length} из {tools.length} инструментов</p>
      {visibleTools.length ? (
        <div className="gc-tool-list" aria-live="polite">
          {visibleTools.map(tool => {
            const owned = ownedToolIds.includes(tool.id);
            const detailId = `tool-details-${slug(tool.id)}`;
            return (
              <article className="gc-tool" key={tool.id} data-owned={owned} data-testid={`tool-card-${slug(tool.id)}`}>
                <div className="gc-tool-top">
                  <div>
                    <span className="gc-tool-category">{tool.category}</span>
                    <h3>{tool.name}</h3>
                    <p className="gc-tool-purpose">{tool.purpose}</p>
                  </div>
                  <button
                    className="gc-owned-toggle"
                    type="button"
                    aria-pressed={owned}
                    aria-label={`${owned ? 'Убрать из' : 'Добавить в'} списка моих инструментов: ${tool.name}`}
                    onClick={() => onToggleOwned(tool.id)}
                    data-testid={`tool-owned-${slug(tool.id)}`}
                  >{owned ? 'Есть в мастерской' : 'У меня есть'}</button>
                </div>
                <details data-testid={`tool-detail-${slug(tool.id)}`}>
                  <summary aria-controls={detailId} data-testid={`tool-detail-toggle-${slug(tool.id)}`}>
                    Когда пригодится и чего избегать
                    <ChevronDown aria-hidden="true" />
                  </summary>
                  <div className="gc-tool-details" id={detailId}>
                    <div>
                      <h4>Когда нужен</h4>
                      <ul>{tool.whenNeeded.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
                    </div>
                    <div>
                      <h4>Частые ошибки</h4>
                      <ul>{tool.commonMistakes.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ul>
                    </div>
                    <p className="gc-substitute"><strong>Замена:</strong> {tool.substitute}</p>
                  </div>
                </details>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="gc-library-empty" role="status">В этой категории пока нет инструментов.</p>
      )}
    </section>
  );
}

function slug(value: string): string {
  return value
    .toLocaleLowerCase('ru-RU')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9а-яё]+/gi, '-')
    .replace(/^-|-$/g, '') || 'item';
}

function pluralize(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
