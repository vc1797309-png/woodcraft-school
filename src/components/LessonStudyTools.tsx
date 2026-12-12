import { useEffect, useState } from 'react';
import type { Lesson } from '../App';
import lessonInteractions from '../data/lesson-interactions.json';
import lessonQuestionsData from '../data/lesson-questions.json';
import lessonHistoryIllustrationsData from '../data/lesson-history-illustrations.json';
import lessonToolIllustrationsData from '../data/lesson-tool-illustrations.json';
import './lesson-study-tools.css';

type QuizQuestion = {
  question: string;
  answers: string[];
  correctIndex: number;
  explanation: string;
};

type LessonInteractionData = {
  history: string;
  checklist: string[];
  quiz: QuizQuestion[];
};

type LessonHistoryIllustration = { src: string; alt: string; caption: string; width?: number; height?: number };
type LessonToolIllustration = { src: string; alt: string; caption: string; width?: number; height?: number };

type SavedStudyState = {
  checked: number[];
  answers: Record<number, number>;
  submitted: boolean;
  quizVersion?: string;
};

const STORAGE_KEY = 'masterskaya-lesson-study-v1';
const QUIZ_VERSION = 'lesson-specific-v1';
const categories = lessonInteractions.categories as Record<string, LessonInteractionData>;
const lessonOverrides = lessonInteractions.lessonOverrides as Record<string, Partial<LessonInteractionData>>;
const lessonQuestions = lessonQuestionsData as Record<string, QuizQuestion[]>;
const lessonHistoryById = lessonInteractions.lessonHistoryById as Record<string, string>;
const lessonHistoryIllustrations = lessonHistoryIllustrationsData as Record<string, LessonHistoryIllustration>;
const lessonToolIllustrations = lessonToolIllustrationsData as Record<string, LessonToolIllustration>;
const emptyState: SavedStudyState = { checked: [], answers: {}, submitted: false };

function readStudyState(lessonId: string, questionCount: number): SavedStudyState {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, Partial<SavedStudyState>>;
    const value = stored[lessonId];
    const answersAreCurrent = value?.quizVersion === QUIZ_VERSION;
    return {
      checked: Array.isArray(value?.checked) ? value.checked.filter(Number.isInteger) : [],
      answers: answersAreCurrent && value?.answers && typeof value.answers === 'object'
        ? Object.fromEntries(Object.entries(value.answers).filter(([index, answer]) =>
          Number.isInteger(Number(index)) && Number(index) >= 0 && Number(index) < questionCount
          && Number.isInteger(answer) && Number(answer) >= 0 && Number(answer) < 3,
        )) as Record<number, number>
        : {},
      submitted: answersAreCurrent && value?.submitted === true,
      ...(answersAreCurrent ? { quizVersion: QUIZ_VERSION } : {}),
    };
  } catch {
    return emptyState;
  }
}

function saveStudyState(lessonId: string, state: SavedStudyState) {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, SavedStudyState>;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...stored, [lessonId]: state }));
  } catch {
    // The lesson remains usable when browser storage is disabled.
  }
}

function interactionFor(lesson: Lesson) {
  const base = categories[lesson.category] ?? categories['Мастерская'];
  const override = lessonOverrides[lesson.id];
  return { ...base, ...override, quiz: lessonQuestions[lesson.id] ?? override?.quiz ?? base.quiz };
}

export function LessonTopicIllustration({ lesson }: { lesson: Lesson }) {
  const illustration = lessonToolIllustrations[lesson.id];
  if (!illustration) throw new Error(`Missing modern tool illustration for lesson ${lesson.id}`);
  return <figure className="lesson-topic-illustration" data-testid={`topic-illustration-${lesson.id}`}>
    <img className="pencil-artwork" src={illustration.src} width={`${illustration.width ?? 960}`} height={`${illustration.height ?? 960}`} alt={illustration.alt} loading="lazy" decoding="async"/>
    <figcaption>{illustration.caption}</figcaption>
  </figure>;
}

export function LessonHistoryDisclosure({ lesson }: { lesson: Lesson }) {
  const content = interactionFor(lesson);
  const history = lessonHistoryById[lesson.id] ?? content.history;
  const illustration = lessonHistoryIllustrations[lesson.id];
  if (!illustration) throw new Error(`Missing historical illustration for lesson ${lesson.id}`);
  return <section className="lesson-history" aria-labelledby={`lesson-history-title-${lesson.id}`} data-testid={`history-${lesson.id}`}>
    <h3 id={`lesson-history-title-${lesson.id}`} className="lesson-history-title">Историческая справка</h3>
    <p>{history}</p>
    <figure className="lesson-history-illustration">
      <img className="pencil-artwork" src={illustration.src} width={`${illustration.width ?? 1024}`} height={`${illustration.height ?? 683}`} alt={illustration.alt} loading="lazy" decoding="async"/>
      <figcaption>{illustration.caption}</figcaption>
    </figure>
  </section>;
}

export function LessonStudyTools({ lesson }: { lesson: Lesson }) {
  const content = interactionFor(lesson);
  const [state, setState] = useState<SavedStudyState>(emptyState);

  useEffect(() => {
    setState(readStudyState(lesson.id, content.quiz.length));
  }, [lesson.id, content.quiz]);

  const update = (next: SavedStudyState) => {
    const current = { ...next, quizVersion: QUIZ_VERSION };
    setState(current);
    saveStudyState(lesson.id, current);
  };

  const toggleCheck = (index: number) => {
    const checked = state.checked.includes(index)
      ? state.checked.filter(value => value !== index)
      : [...state.checked, index];
    update({ ...state, checked });
  };

  const answerQuestion = (questionIndex: number, answerIndex: number) => {
    update({
      ...state,
      answers: { ...state.answers, [questionIndex]: answerIndex },
      submitted: false,
    });
  };

  const correctCount = content.quiz.reduce(
    (count, question, index) => count + (state.answers[index] === question.correctIndex ? 1 : 0),
    0,
  );
  const answeredCount = Object.keys(state.answers).length;
  const checkedCountLabel = String(state.checked.length);

  return <section className="lesson-study-tools" aria-labelledby={`study-tools-${lesson.id}`}>
    <h2 id={`study-tools-${lesson.id}`}>Проверьте себя</h2>

    <section className="lesson-checklist" aria-labelledby={`checklist-${lesson.id}`}>
      <h3 id={`checklist-${lesson.id}`}>Контрольный список перед началом</h3>
      <p className="lesson-tools-caption">Отмечено <span className="lesson-checklist-count" data-testid={`lesson-checklist-count-${lesson.id}`}>{checkedCountLabel}</span> из {content.checklist.length}. Состояние сохраняется в этом браузере.</p>
      <ul>
        {content.checklist.map((item, index) => <li key={item}>
          <label>
            <input
              type="checkbox"
              checked={state.checked.includes(index)}
              onChange={() => toggleCheck(index)}
              data-testid={`lesson-check-${lesson.id}-${index}`}
            />
            <span>{item}</span>
          </label>
        </li>)}
      </ul>
    </section>

    <section className="lesson-quiz" aria-labelledby={`quiz-${lesson.id}`}>
      <h3 id={`quiz-${lesson.id}`}>Мини-тест · {content.quiz.length} вопроса</h3>
      {content.quiz.map((question, questionIndex) => {
        const selected = state.answers[questionIndex];
        const isCorrect = selected === question.correctIndex;
        return <fieldset className="lesson-quiz-question" key={question.question}>
          <legend>{questionIndex + 1}. {question.question}</legend>
          {question.answers.map((answer, answerIndex) => <label key={answer}>
            <input
              type="radio"
              name={`quiz-${lesson.id}-${questionIndex}`}
              checked={selected === answerIndex}
              onChange={() => answerQuestion(questionIndex, answerIndex)}
              data-testid={`lesson-answer-${lesson.id}-${questionIndex}-${answerIndex}`}
            />
            <span>{answer}</span>
          </label>)}
          {state.submitted && <p className={`lesson-quiz-explanation ${isCorrect ? 'is-correct' : 'is-incorrect'}`}>
            {isCorrect ? 'Верно. ' : 'Проверьте этот ответ. '}{question.explanation}
          </p>}
        </fieldset>;
      })}
      <div className="lesson-quiz-actions">
        <button
          type="button"
          className="button-outline"
          disabled={answeredCount !== content.quiz.length}
          onClick={() => update({ ...state, submitted: true })}
          data-testid={`lesson-check-quiz-${lesson.id}`}
        >Проверить ответы</button>
        {state.submitted && <p aria-live="polite" data-testid={`lesson-quiz-result-${lesson.id}`}>
          Верно: {correctCount} из {content.quiz.length}. Разберите объяснения и при необходимости перечитайте урок.
        </p>}
      </div>
    </section>
  </section>;
}
