import { ChevronDown, ExternalLink } from 'lucide-react';
import lessonCatalogData from '../data/lesson-catalog.json';
import projectCatalogData from '../data/project-catalog.json';
import { glossaryTerms, type GlossaryTerm } from '../data/glossary';
import { lessonPath, projectPath } from '../lib/materialRoutes';
import { JointDiagram } from './JointDiagram';

type LessonRecord = { id: string; title: string };
type ProjectRecord = { id: string; name: string };
type Props = {
  item: GlossaryTerm;
  categoryId: string;
  query: string;
  isOpen: boolean;
  letterAnchor?: string;
  onToggle: () => void;
  onRelated: (id: string) => void;
};

const lessons = lessonCatalogData as LessonRecord[];
const projects = projectCatalogData as ProjectRecord[];

export function previewDefinition(definition: string) {
  const trimmed = definition.trim();
  const sentence = trimmed.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim() || trimmed;
  if (sentence.length <= 90) return sentence;
  const cut = sentence.slice(0, 89);
  const wordEnd = cut.lastIndexOf(' ');
  return `${cut.slice(0, wordEnd > 55 ? wordEnd : 86).replace(/[,:;—-]+$/, '')}…`;
}

function Highlight({ text, query }: { text: string; query: string }) {
  const needle = query.trim();
  if (!needle) return <>{text}</>;
  const index = text.toLocaleLowerCase('ru-RU').indexOf(needle.toLocaleLowerCase('ru-RU'));
  if (index < 0) return <>{text}</>;
  return <>{text.slice(0, index)}<mark>{text.slice(index, index + needle.length)}</mark>{text.slice(index + needle.length)}</>;
}

function getTarget(term: GlossaryTerm) {
  if (term.target.kind === 'lesson') {
    const lesson = lessons.find(item => item.id === term.target.id);
    if (lesson) return { label: `Урок: ${lesson.title}`, href: lessonPath(lesson.id) };
  } else {
    const project = projects.find(item => item.id === term.target.id);
    if (project) return { label: `Проект: ${project.name}`, href: projectPath(project.id) };
  }
  return null;
}

export function TermCard({ item, categoryId, query, isOpen, letterAnchor, onToggle, onRelated }: Props) {
  const destination = getTarget(item);
  const preview = previewDefinition(item.definition);
  const levelClass = item.level.toLowerCase().replaceAll(' ', '-');

  return <article className={`glossary-card${isOpen ? ' is-open' : ''}`} id={`glossary-${item.id}`} data-testid={`glossary-term-${item.id}`}>
    {letterAnchor && <span className="glossary-letter-anchor" id={`term-${letterAnchor}`} aria-hidden="true"/>}
    <button className="glossary-trigger" type="button" aria-expanded={isOpen} aria-controls={`glossary-panel-${item.id}`} onClick={onToggle} data-testid={`toggle-glossary-term-${item.id}`}>
      <span className="glossary-trigger-copy">
        <span className={`glossary-term-title glossary-category-${categoryId}`}><span className="glossary-category-dot" aria-hidden="true"/><Highlight text={item.term} query={query}/></span>
        <span className="glossary-preview"><Highlight text={preview} query={query}/></span>
        <span className="glossary-badges">
          <span className={`glossary-category-badge glossary-category-${categoryId}`}>{item.category}</span>
          <span className={`glossary-level-badge glossary-level-${levelClass}`}>{item.level}</span>
        </span>
      </span>
      <ChevronDown className="glossary-chevron" size={17} aria-hidden="true"/>
    </button>
    <div className="glossary-panel" id={`glossary-panel-${item.id}`} aria-hidden={!isOpen} inert={!isOpen}>
      <div className="glossary-panel-inner">
        <p className="glossary-definition">{item.definition}</p>
        {item.notConfuse && <aside className="glossary-not-confuse"><span>Не путать с</span><p>{item.notConfuse}</p></aside>}
        {item.diagram && <JointDiagram type={item.diagram} title={item.term}/>}
        {item.related.length > 0 && <div className="glossary-related">
          <span className="glossary-detail-label">Связанные термины</span>
          <div className="glossary-chips">{item.related.map(id => {
            const related = glossaryTerms.find(term => term.id === id);
            return related && <button type="button" key={id} aria-label={`Перейти к термину «${related.term}»`} onClick={() => onRelated(id)} data-testid={`related-term-${item.id}-${id}`}>{related.term}</button>;
          })}</div>
        </div>}
        {destination && <a className="glossary-destination" href={destination.href} data-testid={`link-glossary-target-${item.id}`}>
          <span className="glossary-destination-label">Где встречается</span><strong>{destination.label}</strong><ExternalLink size={15} aria-hidden="true"/>
        </a>}
        {item.fallbackLink && <a className="glossary-destination glossary-fallback" href={item.fallbackLink.href} data-testid={`link-glossary-fallback-${item.id}`}>
          <span className="glossary-destination-label">См. также</span><strong>{item.fallbackLink.label}</strong><ExternalLink size={15} aria-hidden="true"/>
        </a>}
      </div>
    </div>
  </article>;
}
