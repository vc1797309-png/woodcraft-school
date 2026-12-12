import { useMemo } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { lessonPath, projectPath } from '../lib/materialRoutes';
import { glossaryTerms } from '../data/glossary';
import './global-search.css';

type LessonSearchItem = { id: string; title: string; summary: string; category?: string };
type ProjectSearchItem = { id: string; name: string; desc: string; tools?: string };
type FaqSearchItem = { id: string; question: string; answer: string; category: string };
type SpeciesSearchItem = { id: string; name: string; shortDescription: string };

type SearchResult = { id: string; title: string; description: string; href: string };
type SearchGroup = { label: string; items: SearchResult[] };

function normalize(value: string) {
  return value.toLocaleLowerCase('ru-RU').replace(/ё/g, 'е').trim();
}

function matches<T>(items: T[], query: string, textOf: (item: T) => string) {
  return items.filter(item => normalize(textOf(item)).includes(query));
}

/**
  * One local, no-network search across lessons, projects, FAQ, wood species, and glossary terms.
 * Search text is built from the existing records, so new content is indexed automatically.
 */
export function GlobalSearch({
  value,
  onValueChange,
  lessons,
  projects,
  faqs,
  species,
}: {
  value: string;
  onValueChange: (value: string) => void;
  lessons: LessonSearchItem[];
  projects: ProjectSearchItem[];
  faqs: FaqSearchItem[];
  species: SpeciesSearchItem[];
}) {
  const query = normalize(value);
  const groups = useMemo<SearchGroup[]>(() => {
    if (query.length < 2) return [];
    return [
      {
        label: 'Уроки',
        items: matches(lessons, query, item => `${item.title} ${item.category ?? ''} ${JSON.stringify(item)}`)
          .slice(0, 3)
          .map(item => ({ id: item.id, title: item.title, description: item.summary, href: lessonPath(item.id) })),
      },
      {
        label: 'Проекты',
        items: matches(projects, query, item => `${item.name} ${JSON.stringify(item)}`)
          .slice(0, 3)
          .map(item => ({ id: item.id, title: item.name, description: item.desc, href: projectPath(item.id) })),
      },
      {
        label: 'Частые вопросы',
        items: matches(faqs, query, item => JSON.stringify(item))
          .slice(0, 3)
          .map(item => ({ id: item.id, title: item.question, description: item.answer, href: `/knowledge#faq-${item.id}` })),
      },
      {
        label: 'Породы дерева',
        items: matches(species, query, item => JSON.stringify(item))
          .slice(0, 3)
          .map(item => ({ id: item.id, title: item.name, description: item.shortDescription, href: `/knowledge#wood-species-${item.id}` })),
      },
      {
        label: 'Глоссарий',
        items: matches(glossaryTerms, query, item => JSON.stringify(item))
          .slice(0, 3)
          .map(item => ({ id: item.id, title: item.term, description: item.definition, href: `/knowledge#glossary-${item.id}` })),
      },
    ].filter(group => group.items.length > 0);
  }, [faqs, lessons, projects, query, species]);

  const expanded = query.length >= 2;
  const resultCount = groups.reduce((total, group) => total + group.items.length, 0);

  return <section className="global-search" id="global-search" aria-labelledby="global-search-title" data-testid="global-search">
    <div className="global-search-heading">
      <span className="section-kicker">По всей мастерской</span>
      <h2 id="global-search-title">Найдите нужную тему</h2>
      <p>Ищет по урокам, проектам, частым вопросам, породам дерева и глоссарию.</p>
    </div>
    <div className="global-search-main">
      <label className="global-search-field">
        <Search size={19} aria-hidden="true"/>
        <input
          type="search"
          value={value}
          onChange={event => onValueChange(event.target.value)}
          placeholder="Например: стамеска, дуб, полка"
          aria-label="Поиск по урокам, проектам, вопросам, породам дерева и глоссарию"
          aria-controls="global-search-results"
          data-testid="input-search"
        />
      </label>
      <div id="global-search-results" className="global-search-results" aria-live="polite">
        {query.length > 0 && query.length < 2 && <p className="global-search-hint">Введите хотя бы две буквы.</p>}
        {expanded && resultCount === 0 && <p className="global-search-empty" role="status">Ничего не найдено. Попробуйте «угол», «дуб» или «шкант».</p>}
        {expanded && resultCount > 0 && <div className="global-search-groups" data-testid="global-search-results-list">
          {groups.map(group => <section className="global-search-group" key={group.label} aria-label={group.label}>
            <h3>{group.label}</h3>
            <ul>{group.items.map(item => <li key={item.id}>
              <a href={item.href}>
                <span><strong>{item.title}</strong><small>{item.description}</small></span>
                <ArrowRight size={15} aria-hidden="true"/>
              </a>
            </li>)}</ul>
          </section>)}
        </div>}
      </div>
    </div>
  </section>;
}
