import { useEffect, useMemo, useState } from 'react';
import speciesData from '../data/wood-species.json';
import type { WoodSpeciesRecord } from '../data/woodSpeciesTypes';
import { lessonPath, projectPath } from '../lib/materialRoutes';
import { WoodSpeciesPicker } from './MaterialPickers';
import { WoodTexture } from './WoodTexture';
import './wood-species-guide.css';

type ProjectOption = { id:string; name:string };

const speciesLearningLinks: Record<string, { id:string; label:string }> = {
  linden: { id:'wood-carving', label:'Резьба по дереву' },
  hornbeam: { id:'sharpening', label:'Заточка стамесок и ножей рубанка' },
  walnut: { id:'oil', label:'Масло: подчёркнутый рисунок древесины' },
};

const speciesGroups = [
  { category:'Хвойная', title:'Хвойные', ids:['pine','spruce','larch','fir','cedar'], tone:'conifer' },
  { category:'Лиственная (твёрдая)', title:'Лиственные: твёрдые', ids:['birch','oak','ash','beech','maple','elm','hornbeam'], tone:'hardwood' },
  { category:'Лиственная (мягкая)', title:'Лиственные: мягкие', ids:['alder','linden','aspen'], tone:'softwood' },
  { category:'Лиственная (ценная)', title:'Лиственные: ценные', ids:['walnut','cherry','apple','rowan','karelian_birch'], tone:'valuable' },
];
const speciesExpandStorageKey = 'masterskaya-wood-species-expanded-v1';
const comparisonPairs = [
  { first:'oak', second:'ash', text:'Дуб плотнее и заметнее по порам и лучам; ясень светлее, упругий, с широкими языками волокон.' },
  { first:'pine', second:'spruce', text:'У сосны обычно контрастнее слои и чаще смола; ель светлее, с более спокойным рисунком.' },
  { first:'beech', second:'maple', text:'Бук розоватый и равномерный, но чувствителен к влаге; клён светлее и может прижигаться тупым инструментом.' },
  { first:'linden', second:'aspen', text:'Липа особенно удобна для резьбы; осина светлее, но может сильнее ворситься.' },
];

export function WoodSpeciesGuide({ projects }: { projects:ProjectOption[] }) {
  const species = speciesData as WoodSpeciesRecord[];
  const projectsByName = new Map(projects.map(project => [project.name, project]));
  const [expandedGroups, setExpandedGroups] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(speciesExpandStorageKey) ?? '[]') as string[]; } catch { return []; }
  });
  const [highlighted, setHighlighted] = useState<string[]>([]);
  useEffect(() => {
    const onRecommendations = (event: Event) => {
      const ids = (event as CustomEvent<string[]>).detail;
      setHighlighted(ids);
      window.setTimeout(() => setHighlighted(current => current.filter(id => !ids.includes(id))), 2000);
      document.getElementById(`wood-species-${ids[0]}`)?.scrollIntoView({ behavior:'smooth', block:'center' });
    };
    window.addEventListener('wood-species-recommendations', onRecommendations);
    return () => window.removeEventListener('wood-species-recommendations', onRecommendations);
  }, []);
  const speciesById = useMemo(() => new Map(species.map(item => [item.id, item])), [species]);
  const toggleGroup = (tone: string) => setExpandedGroups(current => {
    const next = current.includes(tone) ? current.filter(item => item !== tone) : [...current, tone];
    try { localStorage.setItem(speciesExpandStorageKey, JSON.stringify(next)); } catch { /* storage may be unavailable */ }
    return next;
  });

  return <>
    <WoodSpeciesPicker/>
    <div className="species-groups" data-testid="wood-species-guide">
    {speciesGroups.map(group => {
      const items = group.ids.map(id => speciesById.get(id)).filter((item): item is WoodSpeciesRecord => Boolean(item));
      const isExpanded = expandedGroups.includes(group.tone);
      const shown = items.length > 8 && !isExpanded ? items.slice(0, 8) : items;
      return <section className={`species-group species-group-${group.tone}`} key={group.tone} aria-labelledby={`species-group-${group.tone}`}>
        <header className="species-group-heading"><div><span className="section-kicker">Справочник пород</span><h3 id={`species-group-${group.tone}`}>{group.title}</h3></div><span>{group.title} · {items.length} {items.length === 1 ? 'порода' : items.length < 5 ? 'породы' : 'пород'}</span></header>
        <div className="species-grid">
    {shown.map(item => {
      const display = item;
      return <article id={`wood-species-${item.id}`} className={`wood-card species-card ${highlighted.includes(item.id) ? 'species-card-highlight' : ''}`} key={item.id} data-testid={`wood-species-${item.id}`}>
      <small>{item.category}</small>
      <div className="species-card-intro">
        <WoodTexture species={item}/>
        <div className="species-card-summary">
          <h3>{item.name}</h3>
          <p>{item.shortDescription}</p>
          <p className="species-display-line"><strong>Чаще всего:</strong> {display.applications.map(application => application[0].toLocaleLowerCase('ru-RU') + application.slice(1)).join(' · ')}.</p>
          <p className="species-display-line"><strong>Похожа по работе на:</strong> {display.similar}.</p>
          <div className="species-material-indicators" aria-label={`Цветовой ориентир и твёрдость ${display.hardness} из 5`}>
            <span className="species-color-dot" style={{backgroundColor:display.color}} title={`Цветовой ориентир: ${display.color}`}/>
            <span className="hardness-meter" role="img" aria-label={`Условная твёрдость: ${display.hardness} из 5`}>{[1,2,3,4,5].map(value => <i key={value} className={value <= display.hardness ? 'filled' : ''}/>)}</span>
            <small>Твёрдость · {display.hardness}/5</small>
          </div>
        </div>
      </div>
      <details className="species-details">
        <summary aria-label={`Подробное описание породы ${item.name}`}>Подробнее о породе</summary>
        <div className="species-details-body">
          <section className="species-detail-block">
            <h4>Свойства</h4>
            <p>{item.detailedDescription.properties}</p>
          </section>
          <section className="species-detail-block">
            <h4>Обработка</h4>
            <p>{item.detailedDescription.working}</p>
          </section>
          <section className="species-detail-block">
            <h4>Типичные проекты</h4>
            <ul className="species-project-list">{item.detailedDescription.typicalProjects.map(name => {
              const project = projectsByName.get(name);
              if (!project) throw new Error(`Unknown project "${name}" in wood species "${item.id}".`);
              return <li key={project.id}><a href={projectPath(project.id)}>{project.name}</a></li>;
            })}</ul>
          </section>
          <div className="species-pros-cons">
            <section className="species-detail-block">
              <h4>Плюсы</h4>
              <ul>{item.detailedDescription.pros.map(point => <li key={point}>{point}</li>)}</ul>
            </section>
            <section className="species-detail-block">
              <h4>Минусы</h4>
              <ul>{item.detailedDescription.cons.map(point => <li key={point}>{point}</li>)}</ul>
            </section>
          </div>
          <section className="species-detail-block">
            <h4>Советы</h4>
            <ul>{item.detailedDescription.tips.map(point => <li key={point}>{point}</li>)}</ul>
          </section>
          <section className="species-detail-block species-restoration-links">
            <h4>Уход и подходящие уроки</h4>
            <ul className="species-project-list">
              {speciesLearningLinks[item.id] && <li><a href={lessonPath(speciesLearningLinks[item.id].id)} aria-label={`Открыть урок «${speciesLearningLinks[item.id].label}» для породы ${item.name}`}>{speciesLearningLinks[item.id].label}</a></li>}
              <li><a href={lessonPath('restoration_care_prevention')} aria-label={`Открыть урок «Уход за мебелью и профилактика» для породы ${item.name}`}>Уход за мебелью и профилактика</a></li>
              {item.category === 'Лиственная (ценная)' && <li><a href={lessonPath('restoration_assessment')} aria-label={`Открыть урок «Оценка состояния и исторической ценности» для породы ${item.name}`}>Оценка состояния и исторической ценности</a></li>}
            </ul>
          </section>
        </div>
      </details>
    </article>;
    })}
        </div>
        {items.length > 8 && <button className="species-expand-button" type="button" aria-expanded={isExpanded} onClick={() => toggleGroup(group.tone)}>{isExpanded ? 'Свернуть список' : `Показать все ${items.length} пород`}</button>}
      </section>;
    })}
    </div>
    <section className="species-comparisons" aria-labelledby="species-comparisons-title">
      <span className="section-kicker">Быстрое сравнение</span><h3 id="species-comparisons-title">Пары, которые путают</h3>
      <div>{comparisonPairs.map(pair => <article key={`${pair.first}-${pair.second}`}><p>{pair.text}</p><nav aria-label="Открыть карточки пород"><a href={`#wood-species-${pair.first}`}>{speciesById.get(pair.first)?.name}</a><span> / </span><a href={`#wood-species-${pair.second}`}>{speciesById.get(pair.second)?.name}</a></nav></article>)}</div>
    </section>
  </>;
}
