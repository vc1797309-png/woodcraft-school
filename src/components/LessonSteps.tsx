import './lesson-steps.css';

export function LessonSteps({ steps }: { steps: string[] }) {
  const list = <ol className="lesson-step-list">{steps.map((step, index) => <li key={`${index}-${step}`}>{step}</li>)}</ol>;
  if (steps.length <= 7) return list;

  const remainder100 = steps.length % 100;
  const remainder10 = steps.length % 10;
  const word = remainder100 >= 11 && remainder100 <= 14 ? 'шагов'
    : remainder10 === 1 ? 'шаг'
      : remainder10 >= 2 && remainder10 <= 4 ? 'шага' : 'шагов';
  return <details className="lesson-long-steps">
    <summary>Показать последовательность ({steps.length} {word})</summary>
    {list}
  </details>;
}
