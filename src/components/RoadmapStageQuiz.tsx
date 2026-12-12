import type { RoadmapQuizQuestion, RoadmapQuizState } from '../data/roadmapQuiz';
import './roadmap-stage-quiz.css';

export function RoadmapStageQuiz({ stageId, questions, state, onChange }: {
  stageId: string;
  questions: RoadmapQuizQuestion[];
  state: RoadmapQuizState;
  onChange: (state: RoadmapQuizState) => void;
}) {
  const answeredCount = Object.keys(state.answers).length;
  const correctCount = questions.reduce((total, question, index) =>
    total + (state.answers[index] === question.correctIndex ? 1 : 0), 0);

  return <details className="roadmap-stage-quiz" data-testid={`roadmap-quiz-${stageId}`}>
    <summary>
      <span>Проверить себя</span>
      <span>{state.submitted ? `${correctCount} из ${questions.length}` : `${answeredCount} из ${questions.length}`}</span>
    </summary>
    <div className="roadmap-stage-quiz-body">
      {questions.map((question, questionIndex) => {
        const selected = state.answers[questionIndex];
        const isCorrect = selected === question.correctIndex;
        return <fieldset className="roadmap-stage-quiz-question" key={question.question}>
          <legend>{questionIndex + 1}. {question.question}</legend>
          {question.answers.map((answer, answerIndex) => <label key={answer}>
            <input
              type="radio"
              name={`roadmap-${stageId}-${questionIndex}`}
              checked={selected === answerIndex}
              onChange={() => onChange({
                answers: { ...state.answers, [questionIndex]: answerIndex },
                submitted: false,
              })}
            />
            <span>{answer}</span>
          </label>)}
          {state.submitted && <p className={`roadmap-stage-quiz-explanation ${isCorrect ? 'is-correct' : 'is-incorrect'}`}>
            {isCorrect ? 'Верно. ' : 'Нужно проверить. '}{question.explanation}
          </p>}
        </fieldset>;
      })}
      <button
        type="button"
        className="button-outline"
        disabled={answeredCount !== questions.length}
        onClick={() => onChange({ ...state, submitted: true })}
        data-testid={`roadmap-quiz-submit-${stageId}`}
      >Проверить ответы</button>
      <p className="roadmap-stage-quiz-note">Результат сохраняется отдельно и не блокирует следующий этап.</p>
    </div>
  </details>;
}
