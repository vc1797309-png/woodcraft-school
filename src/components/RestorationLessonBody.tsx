import type { Lesson } from '../App';
import { LessonMistakes } from './LessonMistakes';
import { LessonTopicIllustration } from './LessonStudyTools';
import { LessonSteps } from './LessonSteps';
import './restoration-lesson-body.css';

export function RestorationLessonBody({ lesson, headingLevel = 'h2' }: {
  lesson: Lesson;
  headingLevel?: 'h2' | 'h3';
}) {
  const Heading = headingLevel === 'h3' ? 'h3' : 'h2';
  const safetyItems = Array.isArray(lesson.safety) ? lesson.safety : [lesson.safety];
  const id = lesson.id;

  return <div className="restoration-lesson-body" data-testid={`restoration-body-${id}`}>
    <div className="lesson-topic-overview">
      <div className="lesson-topic-overview-copy"><p>{lesson.intro}</p></div>
      <LessonTopicIllustration lesson={lesson}/>
    </div>
    {lesson.principles?.length ? <section aria-labelledby={`restoration-principles-${id}`}>
      <Heading id={`restoration-principles-${id}`}>Принципы</Heading>
      <ul>{lesson.principles.map(item => <li key={item}>{item}</li>)}</ul>
    </section> : null}
    {lesson.toolsMaterials?.length ? <section aria-labelledby={`restoration-materials-${id}`}>
      <Heading id={`restoration-materials-${id}`}>Инструменты и материалы</Heading>
      <ul>{lesson.toolsMaterials.map(item => <li key={item}>{item}</li>)}</ul>
    </section> : null}
    <section aria-labelledby={`restoration-steps-${id}`}>
      <Heading id={`restoration-steps-${id}`}>Шаги работы</Heading>
      <LessonSteps steps={lesson.steps}/>
    </section>
    <section className="material-safety restoration-safety" aria-labelledby={`restoration-safety-${id}`}>
      <Heading id={`restoration-safety-${id}`}>Безопасность</Heading>
      <ul>{safetyItems.map(item => <li key={item}>{item}</li>)}</ul>
    </section>
    <LessonMistakes items={lesson.typicalMistakes ?? lesson.mistakes}/>
    {lesson.tips?.length ? <section aria-labelledby={`restoration-tips-${id}`}>
      <Heading id={`restoration-tips-${id}`}>Советы</Heading>
      <ul>{lesson.tips.map(item => <li key={item}>{item}</li>)}</ul>
    </section> : null}
  </div>;
}
