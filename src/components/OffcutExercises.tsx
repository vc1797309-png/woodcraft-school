import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { offcutExercises } from '../data/offcutExercises';
import './offcut-exercises.css';

export function OffcutExercises({ completedIds, onToggle }: {
  completedIds: string[];
  onToggle: (id: string) => void;
}) {
  const [selectedTool, setSelectedTool] = useState('Все инструменты');
  const tools = useMemo(() => [...new Set(offcutExercises.flatMap(exercise => exercise.tools))].sort((a, b) => a.localeCompare(b, 'ru-RU')), []);
  const visibleExercises = selectedTool === 'Все инструменты'
    ? offcutExercises
    : offcutExercises.filter(exercise => exercise.tools.includes(selectedTool));

  return <section className="section offcut-exercises" id="offcut-practice" aria-labelledby="offcut-practice-title" data-testid="offcut-practice">
    <div className="offcut-exercises-head">
      <div>
        <span className="section-kicker">Практика до чистовой детали</span>
        <h2 id="offcut-practice-title">Упражнения на обрезке</h2>
        <p>Проба на обрезке важнее скорости — здесь вы тренируете руки до того, как возьмёте чистовую заготовку. Для всей серии хватит одного обрезка примерно 400 × 100 мм.</p>
      </div>
      <div className="offcut-exercises-progress" role="status" aria-live="polite" data-testid="offcut-exercise-progress">
        <strong>{completedIds.length} из {offcutExercises.length}</strong>
        <span>упражнений выполнено</span>
      </div>
    </div>

    <div className="offcut-exercises-filter">
      <label htmlFor="offcut-tool-filter">Показать упражнения по инструменту</label>
      <select id="offcut-tool-filter" value={selectedTool} onChange={event => setSelectedTool(event.target.value)} data-testid="offcut-tool-filter">
        <option>Все инструменты</option>
        {tools.map(tool => <option key={tool}>{tool}</option>)}
      </select>
      <span aria-live="polite">{visibleExercises.length} из {offcutExercises.length}</span>
    </div>

    <div className="offcut-exercise-grid" aria-live="polite">
      {visibleExercises.map(exercise => {
        const done = completedIds.includes(exercise.id);
        return <article className={`offcut-exercise-card${done ? ' is-complete' : ''}`} id={`offcut-exercise-${exercise.id}`} key={exercise.id} data-testid={`offcut-exercise-${exercise.id}`}>
          <div className="offcut-exercise-card-head">
            <span className="offcut-exercise-number">{String(offcutExercises.indexOf(exercise) + 1).padStart(2, '0')}</span>
            <span className="offcut-exercise-stage">{exercise.stageId === 'workplace' ? 'Этап 1' : 'Этап 2'}</span>
          </div>
          <h3>{exercise.title}</h3>
          <p>{exercise.skill}</p>
          <div className="offcut-exercise-tools">
            <strong>Инструмент</strong>
            <span>{exercise.tools.join(' · ')}</span>
          </div>
          <div className="offcut-exercise-criteria">
            <strong>Считается выполненным, если…</strong>
            <p>{exercise.readyWhen}</p>
          </div>
          <label className="offcut-exercise-check" htmlFor={`offcut-check-${exercise.id}`}>
            <input
              id={`offcut-check-${exercise.id}`}
              type="checkbox"
              checked={done}
              onChange={() => onToggle(exercise.id)}
              data-testid={`offcut-check-${exercise.id}`}
            />
            <span className="offcut-exercise-check-icon" aria-hidden="true">{done && <Check size={14}/>}</span>
            <span>{done ? 'Выполнено' : 'Отметить выполненным'}</span>
          </label>
        </article>;
      })}
    </div>
  </section>;
}
