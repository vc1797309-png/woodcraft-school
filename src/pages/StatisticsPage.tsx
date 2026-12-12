import { useState } from 'react';
import { ArrowLeft, Clock3, Compass, Hammer, Ruler, RotateCcw, Search, Sprout, Trees, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import statisticsData from '../data/statistics.json';
import { CONTACT_EMAIL } from '../lib/siteConfig';
import './statistics-page.css';

type Metric = { id: string; icon: string; label: string; value: string; unit: string; note: string };
type Region = { id: string; name: string; shortName: string; x: number; y: number; species: string[]; note: string };
type SpeciesPrice = { id: string; name: string; rublesPerCubicMeter: number };
type Statistics = {
  title: string;
  eyebrow: string;
  intro: string;
  metrics: Metric[];
  sourceNote: string;
  regions: Region[];
  speciesPrices: SpeciesPrice[];
  calculatorNote: string;
};

const data = statisticsData as Statistics;
const metricIcons: Record<string, LucideIcon> = {
  coins: Wallet,
  forest: Trees,
  hardness: Compass,
  time: Clock3,
  beginner: Sprout,
  furniture: Hammer,
};
const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });
const currencyFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

export function StatisticsPage() {
  const [selectedRegionId, setSelectedRegionId] = useState(data.regions[0]?.id ?? '');
  const [speciesId, setSpeciesId] = useState(data.speciesPrices[0]?.id ?? '');
  const [length, setLength] = useState('600');
  const [width, setWidth] = useState('200');
  const [thickness, setThickness] = useState('20');
  const [quantity, setQuantity] = useState('1');
  const [submitted, setSubmitted] = useState(true);

  const selectedRegion = data.regions.find(region => region.id === selectedRegionId) ?? data.regions[0];
  const selectedSpecies = data.speciesPrices.find(species => species.id === speciesId) ?? data.speciesPrices[0];
  const inputs = [length, width, thickness, quantity];
  const parsed = inputs.map(value => Number(value));
  const inputValuesValid = parsed.every(value => Number.isFinite(value) && value > 0)
    && parsed.slice(0, 3).every(value => value <= 10000)
    && parsed[3] <= 10000
    && Number.isInteger(parsed[3]);
  const volume = inputValuesValid ? (parsed[0] * parsed[1] * parsed[2] * parsed[3]) / 1_000_000_000 : 0;
  const volumeIsFinite = inputValuesValid && Number.isFinite(volume);
  const price = volumeIsFinite && selectedSpecies ? volume * selectedSpecies.rublesPerCubicMeter : 0;
  const valid = volumeIsFinite && Number.isFinite(price);
  const inputError = submitted && !valid;

  const metricCards = data.metrics.map(metric => ({
    ...metric,
    Icon: metricIcons[metric.icon] ?? Trees,
  }));

  const resetCalculator = () => {
    setSpeciesId(data.speciesPrices[0]?.id ?? '');
    setLength('600');
    setWidth('200');
    setThickness('20');
    setQuantity('1');
    setSubmitted(true);
  };

  return <div className="app-shell statistics-page">
    <div className="noise" aria-hidden="true" />
    <header className="topbar statistics-topbar">
      <a className="brand" href="/" aria-label="Мастерская — на главную" data-testid="link-statistics-brand">
        <span className="brand-mark"><Trees size={17} strokeWidth={1.5} aria-hidden="true" /></span>
        <span><span className="brand-name">Мастерская</span><span className="brand-sub">учимся делать руками</span></span>
      </a>
      <a className="topbar-search" href="/#global-search" aria-label="Перейти к поиску по сайту" data-testid="topbar-search-link"><Search size={16} aria-hidden="true"/><span>Поиск</span></a>
      <a className="button-secondary statistics-home-link" href="/" data-testid="link-statistics-home"><ArrowLeft size={15} aria-hidden="true" /> На главную</a>
    </header>

    <main className="statistics-main">
      <nav className="collection-breadcrumbs" aria-label="Хлебные крошки"><a href="/">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Отрасль в цифрах</span></nav>
      <header className="statistics-intro">
        <p className="section-kicker">{data.eyebrow}</p>
        <h1>{data.title}</h1>
        <p>{data.intro}</p>
      </header>

      <section className="statistics-section" aria-labelledby="metrics-heading">
        <div className="statistics-section-heading">
          <div><span className="statistics-overline">01 / ориентиры</span><h2 id="metrics-heading">Дерево в цифрах</h2></div>
          <p>Короткая справка перед выбором материала и планированием работы.</p>
        </div>
        <div className="metrics-grid">
          {metricCards.map(({ Icon, ...metric }, index) => <article className={`metric-card metric-card-${index + 1}`} key={metric.id} data-testid={`metric-${metric.id}`}>
            <div className="metric-card-top"><span className="metric-index">0{index + 1}</span><Icon size={19} strokeWidth={1.4} aria-hidden="true" /></div>
            <h3>{metric.label}</h3>
            <p className="metric-value">{metric.value}<span>{metric.unit}</span></p>
            <p className="metric-note">{metric.note}</p>
          </article>)}
        </div>
        <p className="statistics-source">{data.sourceNote}</p>
      </section>

      <section className="statistics-region-section" aria-labelledby="regions-heading">
        <div className="statistics-section-heading">
          <div><span className="statistics-overline">02 / география</span><h2 id="regions-heading">Что встречается рядом</h2></div>
          <p>Выберите область, чтобы посмотреть ориентир по породам и местным условиям.</p>
        </div>
        <div className="region-layout">
          <div className="region-map-wrap">
            <div className="region-map-title"><Compass size={15} aria-hidden="true" /> Схема регионов России</div>
            <div className="region-map" role="group" aria-label="Схематичная карта регионов России. Выберите регион">
              <svg className="region-map-art" viewBox="0 0 1000 500" aria-hidden="true" focusable="false">
                <path className="map-land" d="M83 141 130 96 196 109 230 78 307 93 348 66 426 89 468 59 546 86 595 60 658 87 723 74 764 104 831 91 889 131 925 174 899 217 924 248 881 274 858 316 811 310 778 347 729 327 683 366 626 348 584 378 531 350 477 367 436 329 386 349 351 313 301 319 267 278 218 286 193 244 144 245 128 203 87 192Z" />
                <path className="map-contour" d="M105 169c156 47 242-44 374 3s202 5 426 36M159 231c134 31 209-36 335 8s222-1 368 29M277 286c125-21 199 27 308 3s179-18 255 2" />
                <path className="map-route" d="M190 154C293 222 332 254 484 283S690 240 902 195" />
                <text x="512" y="438" className="map-caption">СХЕМА · НЕ КАРТА ПОСТАВОК</text>
              </svg>
              {data.regions.map(region => <button
                className={`region-marker${region.id === selectedRegionId ? ' is-selected' : ''}`}
                key={region.id}
                type="button"
                style={{ left: `${region.x}%`, top: `${region.y}%` }}
                aria-pressed={region.id === selectedRegionId}
                aria-label={`Выбрать регион: ${region.name}`}
                aria-controls="statistics-region-panel"
                data-testid={`region-control-${region.id}`}
                onMouseEnter={() => setSelectedRegionId(region.id)}
                onFocus={() => setSelectedRegionId(region.id)}
                onClick={() => setSelectedRegionId(region.id)}
              ><span className="region-dot" aria-hidden="true" /><span className="region-marker-label">{region.shortName}</span></button>)}
            </div>
            <p className="region-map-disclaimer">Схема расположения ориентировочная. Наличие пород, размеры заготовок и цены зависят от конкретного продавца и логистики.</p>
          </div>
          {selectedRegion && <aside className="region-info" id="statistics-region-panel" aria-live="polite" data-testid="region-panel">
            <span className="statistics-overline">Выбранный регион</span>
            <h3>{selectedRegion.name}</h3>
            <span className="region-species-label">Породы, которые могут встречаться</span>
            <ul className="region-species">{selectedRegion.species.map(species => <li key={species}>{species}</li>)}</ul>
            <p>{selectedRegion.note}</p>
            <p className="region-local-note">Это общий ориентир, а не гарантия наличия в вашем городе.</p>
          </aside>}
        </div>
      </section>

      <section className="statistics-calculator-section" aria-labelledby="calculator-heading">
        <div className="statistics-section-heading">
          <div><span className="statistics-overline">03 / расчёт проекта</span><h2 id="calculator-heading">Сколько понадобится?</h2></div>
          <p>Объём деталей и ориентировочная стоимость выбранной породы.</p>
        </div>
        <div className="calculator-layout">
          <form className="calculator-form" onSubmit={event => { event.preventDefault(); setSubmitted(true); }} noValidate>
            <label className="calculator-field calculator-species">
              <span>Порода дерева</span>
              <select data-testid="calculator-species" value={speciesId} onChange={event => setSpeciesId(event.target.value)}>
                {data.speciesPrices.map(species => <option key={species.id} value={species.id}>{species.name} — ≈{currencyFormat.format(species.rublesPerCubicMeter)} ₽/м³</option>)}
              </select>
            </label>
            <fieldset className="dimensions-fieldset">
              <legend>Размер одной детали, мм</legend>
              <label className="calculator-field">
                <span>Длина</span><input data-testid="calculator-length" type="number" min="1" max="10000" step="any" inputMode="decimal" value={length} aria-invalid={inputError && !(Number.isFinite(Number(length)) && Number(length) > 0 && Number(length) <= 10000)} onChange={event => setLength(event.target.value)} />
              </label>
              <span className="dimension-times" aria-hidden="true">×</span>
              <label className="calculator-field">
                <span>Ширина</span><input data-testid="calculator-width" type="number" min="1" max="10000" step="any" inputMode="decimal" value={width} aria-invalid={inputError && !(Number.isFinite(Number(width)) && Number(width) > 0 && Number(width) <= 10000)} onChange={event => setWidth(event.target.value)} />
              </label>
              <span className="dimension-times" aria-hidden="true">×</span>
              <label className="calculator-field">
                <span>Толщина</span><input data-testid="calculator-thickness" type="number" min="1" max="10000" step="any" inputMode="decimal" value={thickness} aria-invalid={inputError && !(Number.isFinite(Number(thickness)) && Number(thickness) > 0 && Number(thickness) <= 10000)} onChange={event => setThickness(event.target.value)} />
              </label>
            </fieldset>
            <label className="calculator-field calculator-quantity">
              <span>Количество деталей, шт.</span><input data-testid="calculator-quantity" type="number" min="1" max="10000" step="1" inputMode="numeric" value={quantity} aria-invalid={inputError && !(Number.isInteger(Number(quantity)) && Number(quantity) > 0 && Number(quantity) <= 10000)} onChange={event => setQuantity(event.target.value)} />
            </label>
            {inputError && <p className="calculator-error" role="alert">Введите размеры от 1 до 10 000 мм и целое количество деталей от 1 до 10 000.</p>}
            <div className="calculator-actions">
              <button className="button-primary" type="submit" data-testid="button-calculate-wood">Рассчитать</button>
              <button className="calculator-reset" type="button" data-testid="calculator-reset" onClick={resetCalculator}><RotateCcw size={14} aria-hidden="true" /> Сбросить</button>
            </div>
          </form>
          <div className="calculator-result" aria-live="polite" data-testid="calculator-result">
            <span className="statistics-overline">Предварительная оценка</span>
            <p className="result-species">{selectedSpecies?.name ?? 'Древесина'}</p>
            {valid ? <>
              <div className="result-row"><span>Общий объём</span><strong>{numberFormat.format(volume)} м³</strong></div>
              <div className="result-price"><span>Ориентировочная стоимость</span><strong>≈{currencyFormat.format(Math.round(price))} ₽</strong></div>
              <p className="result-calculation">{length} × {width} × {thickness} мм · {quantity} {Number(quantity) === 1 ? 'деталь' : 'деталей'}</p>
            </> : <p className="result-invalid">Заполните размеры и количество положительными числами, чтобы увидеть расчёт.</p>}
            <p className="calculator-note">{data.calculatorNote}</p>
          </div>
        </div>
      </section>
    </main>
    <footer className="statistics-footer"><span>Мастерская</span><span>Материал начинается с внимательного выбора.</span><a href="/lessons" data-testid="link-statistics-return">Вернуться к урокам</a><a href={`mailto:${CONTACT_EMAIL}`} aria-label={`Написать на ${CONTACT_EMAIL}`} data-testid="statistics-footer-email">{CONTACT_EMAIL}</a></footer>
  </div>;
}

export default StatisticsPage;
