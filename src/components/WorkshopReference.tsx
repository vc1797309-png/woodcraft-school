import { referenceSections, materialPicks, type RefLevel } from '../data/workshopReference';
import { FinishPicker } from './MaterialPickers';
import './workshop-reference.css';

const levelClass: Record<RefLevel, string> = {
  'Новичок': 'level-beginner',
  'Средний': 'level-intermediate',
  'Продвинутый': 'level-advanced',
};

function ShelfSketch() {
  // масштаб: 1 мм = 0.8 px по фронту
  const s = 0.8;
  const x0 = 60, y0 = 50;
  const W = 600 * s, H = 200 * s, T = 18 * s;
  return <figure className="wr-sketch">
    <svg viewBox="0 0 620 300" role="img" aria-labelledby="wr-shelf-title wr-shelf-desc">
      <title id="wr-shelf-title">Размерный эскиз простой полки, вид спереди</title>
      <desc id="wr-shelf-desc">Верх 600 на 200 на 18 миллиметров лежит на двух боковинах 182 на 200 на 18. Общая высота 200, внутренний просвет 564. Цепочка по ширине: 18 плюс 564 плюс 18 равно 600. По высоте: 18 плюс 182 равно 200.</desc>
      <g className="wr-part">
        <rect x={x0} y={y0} width={W} height={T}/>
        <rect x={x0} y={y0 + T} width={T} height={H - T}/>
        <rect x={x0 + W - T} y={y0 + T} width={T} height={H - T}/>
      </g>
      <g className="wr-grain">
        <line x1={x0 + 20} y1={y0 + T / 2} x2={x0 + 80} y2={y0 + T / 2}/>
        <line x1={x0 + T / 2} y1={y0 + T + 30} x2={x0 + T / 2} y2={y0 + T + 90}/>
      </g>
      <g className="wr-dim">
        {/* общий габарит */}
        <line x1={x0} y1={22} x2={x0 + W} y2={22}/>
        <line x1={x0} y1={16} x2={x0} y2={y0}/><line x1={x0 + W} y1={16} x2={x0 + W} y2={y0}/>
        <text x={x0 + W / 2} y={18}>600</text>
        {/* цепочка снизу */}
        <line x1={x0} y1={y0 + H + 30} x2={x0 + W} y2={y0 + H + 30}/>
        {[x0, x0 + T, x0 + W - T, x0 + W].map(x => <line key={x} x1={x} y1={y0 + H + 4} x2={x} y2={y0 + H + 36}/>)}
        <text x={x0 + T / 2} y={y0 + H + 52}>18</text>
        <text x={x0 + W / 2} y={y0 + H + 24}>564 просвет</text>
        <text x={x0 + W - T / 2} y={y0 + H + 52}>18</text>
        {/* высота */}
        <line x1={x0 + W + 40} y1={y0} x2={x0 + W + 40} y2={y0 + H}/>
        <line x1={x0 + W + 4} y1={y0 + H} x2={x0 + W + 46} y2={y0 + H}/>
        <text x={x0 + W + 54} y={y0 + H / 2} className="wr-dim-v">200</text>
        <line x1={x0 - 26} y1={y0} x2={x0 - 26} y2={y0 + H}/>
        <line x1={x0 - 32} y1={y0 + T} x2={x0} y2={y0 + T}/>
        <line x1={x0 - 32} y1={y0} x2={x0} y2={y0}/>
        <line x1={x0 - 32} y1={y0 + H} x2={x0} y2={y0 + H}/>
        <text x={x0 - 34} y={y0 + T / 2 + 4} className="wr-dim-l">18</text>
        <text x={x0 - 34} y={y0 + H / 2 + 14} className="wr-dim-l">182</text>
      </g>
      <text x={x0 + W / 2} y={y0 + 100} className="wr-label">глубина всех деталей 200</text>
    </svg>
    <figcaption>
      <table className="wr-cut">
        <caption>Спецификация, мм</caption>
        <thead><tr><th scope="col">Деталь</th><th scope="col">Кол-во</th><th scope="col">Д × Ш × Т</th></tr></thead>
        <tbody>
          <tr><td>Верх</td><td>1</td><td>600 × 200 × 18</td></tr>
          <tr><td>Боковина</td><td>2</td><td>182 × 200 × 18</td></tr>
        </tbody>
      </table>
      <p>Проверка: 18 + 564 + 18 = 600; 18 + 182 = 200. Штрих на детали — направление волокон. Учебная разметка, не сертифицированная конструкция; нагрузку не рассчитывали.</p>
    </figcaption>
  </figure>;
}

export function WorkshopReference({ onLessonLink }: { onLessonLink?: (id: string) => void } = {}) {
  return <div className="wr-root" id="workshop-reference">
    <nav className="wr-toc section" aria-label="Справочник мастерской">
      <div className="section-head"><div><div className="eyebrow">Справочник мастерской</div><h2 className="wr-toc-title">От эскиза до последнего слоя.</h2></div></div>
      <ol>
        {referenceSections.map((s, i) => <li key={s.id}><a href={`#${s.id}`}><span>0{i + 1}</span>{s.title}</a></li>)}
      </ol>
    </nav>

    {referenceSections.map((sec, i) => <section className={`section wr-section${i % 2 ? ' wr-alt' : ''}`} id={sec.id} key={sec.id} aria-labelledby={`${sec.id}-title`}>
      <div className="section-head">
        <div><div className="eyebrow">{sec.kicker}</div><h2 id={`${sec.id}-title`}>{sec.title}</h2></div>
        <p className="section-intro">{sec.intro}</p>
      </div>
      {sec.id === 'finishes' && <FinishPicker/>}
      <div className="wr-grid">
        <div className="wr-articles">
          {sec.blocks.map(b => <article className="wr-article" key={b.title}>
            <div className="wr-article-head"><h3>{b.title}</h3><span className={`level-badge ${levelClass[b.level]}`}>{b.level}</span></div>
            {b.paragraphs.map(p => <p key={p}>{p}</p>)}
            {b.points && <ul>{b.points.map(p => <li key={p}>{p}</li>)}</ul>}
          </article>)}
          {sec.id === 'drawings' && <ShelfSketch/>}
        </div>
        <aside className="wr-aside">
          <figure className="wr-figure">
            <img className="pencil-artwork" src={sec.image.src} alt={sec.image.alt} width={1024} height={1024} loading="lazy" decoding="async"/>
            <figcaption>{sec.image.caption}</figcaption>
          </figure>
          <p className="wr-warning"><strong>Важно.</strong> {sec.warning}</p>
          <div className="wr-links"><span>Связанные темы</span>
            <ul>{sec.links.map(l => <li key={l.href}><a href={l.href} onClick={() => { if (l.href.startsWith('#lesson-')) onLessonLink?.(l.href.slice(8)); }}>{l.label}</a></li>)}</ul>
          </div>
        </aside>
      </div>
    </section>)}

    <section className="section wr-picks" aria-labelledby="wr-picks-title">
      <div className="section-head">
        <div><div className="eyebrow">Материал под задачу</div><h2 id="wr-picks-title" className="wr-picks-title">Что взять для первой работы.</h2></div>
        <p className="section-intro">Ориентиры без брендов и магазинов. Решает конкретная заготовка: проверяйте её, а не название. Подробнее о породах — в разделе <a href="#materials">про древесину</a>.</p>
      </div>
      <div className="wr-picks-list">
        {materialPicks.map(m => <article key={m.task} className="wr-pick">
          <h3>{m.task}</h3>
          <p className="wr-pick-mat">{m.material}</p>
          <p>{m.why}</p>
          <p className="wr-pick-check"><b>Проверьте:</b> {m.check}</p>
        </article>)}
      </div>
    </section>
  </div>;
}
