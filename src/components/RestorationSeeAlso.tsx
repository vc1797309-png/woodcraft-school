import lessonCatalogData from '../data/lesson-catalog.json';
import crossReferences from '../data/restoration-cross-references.json';
import { lessonPath } from '../lib/materialRoutes';
import './restoration-see-also.css';

type LessonLinkInfo = { id: string; title: string };

const lessonCatalog = lessonCatalogData as LessonLinkInfo[];
const linksByLesson = crossReferences as Record<string, string[]>;

export function RestorationSeeAlso({ lessonId }: { lessonId: string }) {
  const targetIds = linksByLesson[lessonId] ?? [];
  if (targetIds.length === 0) return null;
  const links = targetIds.map(id => {
    const lesson = lessonCatalog.find(item => item.id === id);
    if (!lesson) throw new Error(`Unknown restoration cross-reference lesson "${id}".`);
    return lesson;
  });

  return <aside className="restoration-see-also" aria-label="См. также: уроки по реставрации">
    <h3>См. также</h3>
    <ul>{links.map(lesson => <li key={lesson.id}>
      <a href={lessonPath(lesson.id)} aria-label={`Открыть урок «${lesson.title}»`}>
        {lesson.title}
      </a>
    </li>)}</ul>
  </aside>;
}
