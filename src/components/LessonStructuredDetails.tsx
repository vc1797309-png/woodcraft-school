import type { Lesson } from '../App';
import './lesson-structured-details.css';

type StructuredLesson = Pick<Lesson, 'id' | 'types' | 'typesHeading' | 'applications' | 'pros' | 'cons'>;

export function LessonStructuredDetails({ lesson }: { lesson: StructuredLesson }) {
  const hasProsAndCons = Boolean(lesson.pros?.length || lesson.cons?.length);
  if (!lesson.types?.length && !lesson.applications && !hasProsAndCons) return null;

  return <div className="lesson-structured-details" data-testid={`structured-details-${lesson.id}`}>
    {lesson.types?.length ? <section aria-labelledby={`lesson-types-${lesson.id}`}>
      <h3 id={`lesson-types-${lesson.id}`}>{lesson.typesHeading ?? 'Виды'}</h3>
      <div className="lesson-type-grid">
        {lesson.types.map(type => <article className="lesson-type-card" key={type.name}>
          <h4>{type.name}</h4>
          <p>{type.description}</p>
        </article>)}
      </div>
    </section> : null}
    {lesson.applications ? <section className="lesson-applications" aria-labelledby={`lesson-applications-${lesson.id}`}>
      <h3 id={`lesson-applications-${lesson.id}`}>Где применяют</h3>
      <p>{lesson.applications}</p>
    </section> : null}
    {hasProsAndCons ? <div className="lesson-pros-cons">
      {lesson.pros?.length ? <section aria-labelledby={`lesson-pros-${lesson.id}`}>
        <h3 id={`lesson-pros-${lesson.id}`}>Преимущества</h3>
        <ul>{lesson.pros.map(item => <li key={item}>{item}</li>)}</ul>
      </section> : null}
      {lesson.cons?.length ? <section aria-labelledby={`lesson-cons-${lesson.id}`}>
        <h3 id={`lesson-cons-${lesson.id}`}>Ограничения</h3>
        <ul>{lesson.cons.map(item => <li key={item}>{item}</li>)}</ul>
      </section> : null}
    </div> : null}
  </div>;
}
