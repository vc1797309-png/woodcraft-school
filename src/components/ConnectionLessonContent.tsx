import type { Lesson } from '../App';
import { LessonTopicIllustration } from './LessonStudyTools';

export function ConnectionLessonContent({ lesson }: { lesson: Lesson }) {
  return <div className="connection-lesson-content">
    <div className="lesson-topic-overview">
      <div className="lesson-topic-overview-copy">
        <h3>Суть</h3><p>{lesson.intro}</p>
        <h3>Когда использовать</h3><p>{lesson.whenToUse}</p>
      </div>
      <LessonTopicIllustration lesson={lesson}/>
    </div>
    <h3>{lesson.manualSteps ? 'Как сделать вручную' : 'Как сделать'}</h3>
    {lesson.steps.length > 0 && <ol>{lesson.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>}
    {lesson.stepNote && <p>{lesson.stepNote}</p>}
    <h3>Учтите</h3><div className="safety-inline">{lesson.safety}</div>
  </div>;
}
