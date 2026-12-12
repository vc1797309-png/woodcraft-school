import { ArrowRight } from 'lucide-react';
import type { MaterialLink } from '../data/links';
import './lesson-cross-references.css';

export type LessonNextStep = {
  href: string;
  label: string;
  kind: 'lesson' | 'project';
};

export function LessonCrossReferences({
  relatedProjects,
  nextStep,
}: {
  relatedProjects: MaterialLink[];
  nextStep: LessonNextStep | null;
}) {
  return <div className="lesson-cross-references">
    {relatedProjects.length > 0 && <section className="lesson-related-projects" aria-labelledby="lesson-related-projects-title">
      <h3 id="lesson-related-projects-title">Закрепите навык в проекте:</h3>
      <ul>{relatedProjects.map(project => <li key={project.id}>
        <a href={project.href}>{project.label}<ArrowRight size={14} aria-hidden="true"/></a>
      </li>)}</ul>
    </section>}
    {nextStep && <a className="lesson-next-step" href={nextStep.href}>
      <span>{nextStep.kind === 'lesson' ? 'Следующий шаг · урок' : 'Следующий шаг · проект'}</span>
      <strong>{nextStep.label}</strong>
      <ArrowRight size={20} aria-hidden="true"/>
    </a>}
  </div>;
}
