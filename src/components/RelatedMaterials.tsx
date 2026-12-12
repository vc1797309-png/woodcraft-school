import type { MaterialLink } from '../data/links';
import './related-materials.css';

export function RelatedMaterials({ links, heading = 'Связанные материалы', note, onNavigate }: {
  links: MaterialLink[];
  heading?: string;
  note?: string;
  onNavigate?: (link: MaterialLink) => void;
}) {
  return <section className="related-materials" aria-label={heading}>
    <h3>{heading}</h3>
    {(['Проекты','Инструменты','Уроки'] as const).map(group => {
      const items = links.filter(link => link.group === group);
      return items.length > 0 && <div key={group}><h4>{group}</h4><ul>{items.map(link => <li key={`${link.kind}-${link.id}`}>
        <a href={link.href} onClick={onNavigate ? event => { event.preventDefault(); onNavigate(link); } : undefined}>{link.label}</a>
      </li>)}</ul></div>;
    })}
    {note && <p className="related-note">{note}</p>}
  </section>;
}

export function MaterialBreadcrumbs({ section, title, onLeave, homeHref = '#hero', sectionHref }: {
  section: 'Уроки' | 'Проекты';
  title: string;
  onLeave?: () => void;
  homeHref?: string;
  sectionHref?: string;
}) {
  const resolvedSectionHref = sectionHref ?? (section === 'Уроки' ? '#library' : '#projects');
  return <nav className="material-breadcrumbs" aria-label="Хлебные крошки"><ol>
    <li><a href={homeHref} onClick={onLeave}>Главная</a></li>
    <li><a href={resolvedSectionHref} onClick={onLeave}>{section}</a></li>
    <li aria-current="location">{title}</li>
  </ol></nav>;
}
