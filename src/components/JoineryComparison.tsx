import { lazy, Suspense, useState } from 'react';
import { JoinerySketch } from './JoinerySketch';
import type { JoineryModelId } from './JoineryViewer';

const LazyJoineryViewer = lazy(() => import('./JoineryViewer').then(module => ({ default: module.JoineryViewer })));

const rows = [
  { id:'butt', name:'Встык', strength:'низкая', difficulty:'легко', tools:'Угольник, пила, струбцины, дрель-шуруповёрт', uses:'Каркасы с крепежом, невидимые места' },
  { id:'lap', name:'Вполдерева', strength:'средняя', difficulty:'легко', tools:'Пила, стамеска, угольник, струбцины', uses:'Рамки, каркасы, пересечения реек' },
  { id:'dowels', name:'Шканты', strength:'средняя', difficulty:'легко', tools:'Дрель, кондуктор, струбцины', uses:'Мебельные каркасы, столешницы, рамки' },
  { id:'groove', name:'Паз', strength:'высокая', difficulty:'средняя', tools:'Пила и стамеска или фрезер', uses:'Полки, днища ящиков, задние стенки' },
  { id:'tenon', name:'Шип-паз', strength:'очень высокая', difficulty:'средне-сложно', tools:'Пила, дрель, стамеска, струбцины', uses:'Столы, стулья, рамы, кровати' },
  { id:'finger', name:'Ящичный шип', strength:'высокая', difficulty:'средне', tools:'Пила, стамеска; кондуктор для повторения шага', uses:'Коробки, ящики, шкатулки' },
  { id:'dovetail', name:'Ласточкин хвост', strength:'очень высокая', difficulty:'сложно', tools:'Ножовка с мелким зубом, стамески', uses:'Ящики; здесь — только обзор без практики' },
] as const;

const threeDimensionalExamples: Array<{ id: JoineryModelId; title: string; detail: string }> = [
  { id:'mortise-tenon', title:'Шип-паз', detail:'Как шип входит в гнездо рамного соединения.' },
  { id:'dovetail', title:'Ласточкин хвост', detail:'Трапециевидная форма удерживает угол ящика.' },
  { id:'finger-joint', title:'Ящичный шип', detail:'Равные прямые выступы увеличивают площадь склейки.' },
];

export function JoineryComparison() {
  const [activeModel, setActiveModel] = useState<JoineryModelId | null>(null);
  return <section className="joinery-comparison" id="joinery-comparison" aria-labelledby="joinery-comparison-title">
    <h3 id="joinery-comparison-title">Как выбирать соединение</h3>
    <div className="joinery-table-scroll" role="region" aria-label="Сравнение соединений" tabIndex={0}>
      <table>
        <thead><tr>{['Соединение','Схема','Прочность','Сложность','Инструменты','Типичное применение'].map(heading => <th scope="col" key={heading}>{heading}</th>)}</tr></thead>
        <tbody>{rows.map(row => <tr key={row.id}>
          <th scope="row">{row.name}</th>
          <td><JoinerySketch kind={row.id} instance="table"/></td>
          <td>{row.strength}</td><td>{row.difficulty}</td><td>{row.tools}</td><td>{row.uses}</td>
        </tr>)}</tbody>
      </table>
    </div>
    <ul className="joinery-mobile-list" aria-label="Сравнение соединений">
      {rows.map(row => <li key={row.id}>
        <h4>{row.name}</h4>
        <JoinerySketch kind={row.id} instance="mobile"/>
        <p><strong>Прочность:</strong> {row.strength} · <strong>Сложность:</strong> {row.difficulty}</p>
        <p><strong>Инструменты:</strong> {row.tools}</p>
        <p><strong>Применение:</strong> {row.uses}</p>
      </li>)}
    </ul>
    <section className="joinery-model-gallery" aria-labelledby="joinery-model-gallery-title">
      <div className="joinery-model-gallery-head">
        <div><span className="section-kicker">Интерактивная схема</span><h4 id="joinery-model-gallery-title">Рассмотрите сложные узлы в объёме</h4></div>
        <p>Выберите соединение. Модель загружается только после нажатия.</p>
      </div>
      <div className="joinery-model-choices" role="group" aria-label="Выбор 3D-соединения">
        {threeDimensionalExamples.map(item => <button
          key={item.id}
          type="button"
          aria-pressed={activeModel === item.id}
          onClick={() => setActiveModel(current => current === item.id ? null : item.id)}
          data-testid={`joinery-model-select-${item.id}`}
        ><strong>{item.title}</strong><span>{item.detail}</span><small>{activeModel === item.id ? 'Скрыть модель' : 'Открыть 3D'}</small></button>)}
      </div>
      {activeModel && <Suspense fallback={<p className="joinery-model-loading" role="status">Загружаем интерактивную модель…</p>}>
        <LazyJoineryViewer kind={activeModel}/>
      </Suspense>}
    </section>
  </section>;
}
