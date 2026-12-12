import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { glossaryGroups, glossaryTerms } from '../data/glossary';
import { AlphabetIndex } from './AlphabetIndex';
import { previewDefinition, TermCard } from './TermCard';
import './glossary.css';

const storageKey = 'woodcraft_glossary_open';
const allGroups = glossaryGroups;
const allTerms = glossaryTerms;

export function GlossarySection() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [level, setLevel] = useState('all');
  const [openIds, setOpenIds] = useState<Set<string>>(() => new Set());
  const [hydrated, setHydrated] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [activeLetter, setActiveLetter] = useState('');
  const pendingScrollId = useRef<string | null>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) {
        const valid = new Set(allTerms.map(term => term.id));
        setOpenIds(new Set(saved.filter((id): id is string => typeof id === 'string' && valid.has(id))));
      }
    } catch {
      setOpenIds(new Set());
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify([...openIds]));
    } catch {
      // The glossary remains usable when browser storage is disabled.
    }
  }, [openIds, hydrated]);

  useEffect(() => {
    if (!hydrated || !pendingScrollId.current) return;
    const id = pendingScrollId.current;
    pendingScrollId.current = null;
    requestAnimationFrame(() => document.getElementById(`glossary-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }, [openIds, hydrated]);

  const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
  const visibleGroups = useMemo(() => allGroups.map(group => ({
    ...group,
    terms: group.terms.filter(term => {
      const text = [term.term, previewDefinition(term.definition), ...(term.searchTerms || [])].join(' ').toLocaleLowerCase('ru-RU');
      return (!normalizedQuery || text.includes(normalizedQuery))
        && (category === 'all' || group.id === category)
        && (level === 'all' || (term.level || 'Базовые') === level);
    }),
  })).filter(group => group.terms.length), [normalizedQuery, category, level]);
  const visibleTerms = visibleGroups.flatMap(group => group.terms);
  const expandedCount = openIds.size;
  const availableLetters = new Set(visibleTerms.map(term => term.term.trim().charAt(0).toLocaleUpperCase('ru-RU')));
  const firstTermByLetter = new Map<string, string>();
  visibleTerms.forEach(term => {
    const letter = term.term.trim().charAt(0).toLocaleUpperCase('ru-RU');
    if (!firstTermByLetter.has(letter)) firstTermByLetter.set(letter, term.id);
  });

  const toggle = (id: string) => setOpenIds(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const setAll = (open: boolean) => setOpenIds(open ? new Set(allTerms.map(term => term.id)) : new Set());
  const resetFilters = () => { setQuery(''); setCategory('all'); setLevel('all'); setActiveLetter(''); };
  const openRelated = (id: string) => {
    if (!allTerms.some(term => term.id === id)) return;
    pendingScrollId.current = id;
    setQuery('');
    setCategory('all');
    setLevel('all');
    setOpenIds(current => new Set(current).add(id));
  };
  const jumpToLetter = (letter: string) => {
    if (!firstTermByLetter.has(letter)) return;
    setActiveLetter(letter);
    document.getElementById(`term-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return <section className="glossary-section" id="glossary" aria-labelledby="glossary-title" data-testid="glossary-section">
    <div className="glossary-heading">
      <span className="section-kicker">База знаний · карманный справочник</span>
      <h2 id="glossary-title">Глоссарий столярных терминов</h2>
      <p>Подробные, но понятные объяснения слов из мастерской. Найдите знакомое, откройте незнакомое — и переходите к практике.</p>
    </div>

    <div className="glossary-tools" aria-label="Поиск и фильтры глоссария">
      <div className="glossary-filter-top">
        <label className="glossary-search">
          <Search size={17} aria-hidden="true"/>
          <span className="sr-only">Поиск по терминам</span>
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Найти термин…" data-testid="input-glossary-search"/>
          {query && <button type="button" aria-label="Очистить поиск" onClick={() => setQuery('')} data-testid="clear-glossary-search"><X size={15}/></button>}
        </label>
        <button className="glossary-filter-toggle" type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(value => !value)} data-testid="toggle-glossary-filters">
          <SlidersHorizontal size={16} aria-hidden="true"/><span>Фильтры</span><ChevronDown size={15} aria-hidden="true"/>
        </button>
      </div>
      <div className={`glossary-filter-body${filtersOpen ? ' is-open' : ''}`}>
        <div className="glossary-filter-group" role="group" aria-label="Фильтр по разделу">
          <span className="glossary-filter-label">Раздел</span>
          {[
            { id:'all', title:'Все' },
            ...allGroups.map(group => ({ id:group.id, title:group.title })),
          ].map(option => <button key={option.id} type="button" className={category === option.id ? 'active' : ''} aria-pressed={category === option.id} onClick={() => setCategory(option.id)} data-testid={`glossary-category-${option.id}`}>{option.title}</button>)}
        </div>
        <div className="glossary-filter-group glossary-level-filter" role="group" aria-label="Фильтр по уровню">
          <span className="glossary-filter-label">Уровень</span>
          {[
            { id:'all', title:'Все уровни' },
            { id:'Первые уроки', title:'Первые уроки' },
            { id:'Базовые', title:'Базовые' },
            { id:'Продвинутые', title:'Продвинутые' },
          ].map(option => <button key={option.id} type="button" className={level === option.id ? 'active' : ''} aria-pressed={level === option.id} onClick={() => setLevel(option.id)} data-testid={`glossary-level-${option.id.toLowerCase().replaceAll(' ', '-')}`}>{option.title}</button>)}
        </div>
        {(query || category !== 'all' || level !== 'all') && <button className="glossary-reset" type="button" onClick={resetFilters} data-testid="reset-glossary-filters">Сбросить фильтры</button>}
      </div>
      <div className="glossary-status-row">
          <p className="glossary-count" aria-live="polite" data-testid="glossary-count"><strong>{allTerms.length}</strong> терминов <span>·</span> раскрыто: {expandedCount}{visibleTerms.length !== allTerms.length && <span> · найдено: {visibleTerms.length}</span>}</p>
        <div className="glossary-bulk-actions">
          <button type="button" onClick={() => setAll(true)} disabled={expandedCount === allTerms.length} data-testid="expand-all-glossary">Развернуть все</button>
          <i aria-hidden="true"/>
          <button type="button" onClick={() => setAll(false)} disabled={!expandedCount} data-testid="collapse-all-glossary">Свернуть все</button>
        </div>
      </div>
      <AlphabetIndex availableLetters={availableLetters} activeLetter={activeLetter} onSelect={jumpToLetter}/>
    </div>

    {visibleTerms.length === 0 ? <div className="glossary-empty" role="status" data-testid="glossary-empty">
      <span className="glossary-empty-mark" aria-hidden="true">∅</span><h3>Ничего не найдено</h3>
      <p>Попробуйте: шип, кромка, лак.</p><button type="button" onClick={resetFilters}>Показать весь справочник</button>
    </div> : <div className="glossary-groups">
      {visibleGroups.map(group => <section className="glossary-group" key={group.id} aria-labelledby={`glossary-group-${group.id}`}>
        <div className="glossary-group-heading"><h3 id={`glossary-group-${group.id}`}>{group.title}</h3><span>{group.terms.length.toString().padStart(2, '0')} терминов</span></div>
        <div className="glossary-grid">
          {group.terms.map(item => {
            const letter = item.term.trim().charAt(0).toLocaleUpperCase('ru-RU');
            return <TermCard
              key={item.id}
              item={item}
              categoryId={group.id}
              query={query}
              isOpen={openIds.has(item.id)}
              letterAnchor={firstTermByLetter.get(letter) === item.id ? letter : undefined}
              onToggle={() => toggle(item.id)}
              onRelated={openRelated}
            />;
          })}
        </div>
      </section>)}
    </div>}
    <span className="sr-only" aria-live="polite">{hydrated ? 'Состояние глоссария сохранено.' : ''}</span>
  </section>;
}
