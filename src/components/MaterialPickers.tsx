import { useMemo, useState } from 'react';
import speciesData from '../data/wood-species.json';
import type { WoodSpeciesRecord } from '../data/woodSpeciesTypes';
import { lessonPath } from '../lib/materialRoutes';
import './material-pickers.css';

export type WoodChoiceKey = 'use' | 'priority' | 'appearance' | 'experience';
export type WoodChoices = Record<WoodChoiceKey, string>;
type WoodTag = 'practice' | 'furniture' | 'outdoor' | 'carving' | 'decorative' | 'easy' | 'wear' | 'grain' | 'light' | 'warm' | 'marked' | 'beginner' | 'experienced';

export const woodQuestions: { key: WoodChoiceKey; label: string; options: { value: string; label: string }[] }[] = [
  { key:'use', label:'Для какой задачи выбираете древесину?', options:[
    { value:'practice', label:'Первые упражнения' }, { value:'furniture', label:'Мебель для дома' },
    { value:'outdoor', label:'Изделие для улицы' }, { value:'carving', label:'Резьба и небольшая модель' },
    { value:'decorative', label:'Декоративная небольшая деталь' },
  ]},
  { key:'priority', label:'Что важнее в работе с материалом?', options:[
    { value:'easy', label:'Лёгкая ручная обработка' }, { value:'wear', label:'Твёрдость и износостойкость' },
    { value:'grain', label:'Выразительный рисунок' },
  ]},
  { key:'appearance', label:'Какой внешний вид ближе?', options:[
    { value:'light', label:'Светлый и спокойный' }, { value:'warm', label:'Тёплый или тёмный' },
    { value:'marked', label:'Заметные волокна или узор' }, { value:'any', label:'Не принципиально' },
  ]},
  { key:'experience', label:'Насколько вы знакомы с ручной обработкой?', options:[
    { value:'beginner', label:'Только начинаю' }, { value:'experienced', label:'Уже есть опыт' },
  ]},
];

const speciesTags: Record<string, WoodTag[]> = {
  pine:['practice','easy','light','beginner','furniture','outdoor'],
  spruce:['practice','easy','light','beginner','furniture','outdoor'],
  larch:['outdoor','furniture','wear','grain','experienced'],
  birch:['practice','furniture','wear','light','beginner'],
  oak:['furniture','wear','grain','marked','experienced'],
  ash:['furniture','wear','grain','marked','experienced'],
  beech:['furniture','wear','light','experienced'],
  alder:['practice','easy','carving','light','beginner'],
  maple:['furniture','wear','light','beginner'],
  linden:['carving','easy','light','beginner','decorative'],
  walnut:['furniture','decorative','grain','marked','warm','experienced'],
  cherry:['furniture','decorative','grain','warm'],
  elm:['furniture','wear','grain','marked','experienced'],
  aspen:['practice','easy','carving','light','beginner'],
  fir:['practice','easy','light','beginner'],
  cedar:['practice','easy','light'],
  hornbeam:['furniture','wear','light','experienced'],
  apple:['decorative','wear','grain','warm','experienced'],
  rowan:['decorative','grain','warm','experienced'],
  karelian_birch:['decorative','grain','marked','light','experienced'],
};

const woodUseTags: Record<string, WoodTag[]> = {
  practice:['practice'], furniture:['furniture'], outdoor:['outdoor'], carving:['carving'], decorative:['decorative'],
};
const woodPriorityTags: Record<string, WoodTag[]> = { easy:['easy'], wear:['wear'], grain:['grain'] };
const woodAppearanceTags: Record<string, WoodTag[]> = { light:['light'], warm:['warm'], marked:['marked'] };

export type FinishChoices = { use:string; surface:string; maintenance:string; trial:string };
type FinishChoiceKey = keyof FinishChoices;

export const finishQuestions: { key:FinishChoiceKey; label:string; options:{value:string; label:string}[] }[] = [
  { key:'use', label:'Где будет использоваться изделие?', options:[
    { value:'dry-interior', label:'Внутри, в сухом помещении' },
    { value:'wet-or-outdoor', label:'На улице или при частом увлажнении' },
    { value:'contact', label:'Игрушка или поверхность с контактом с пищей' },
  ]},
  { key:'surface', label:'Какой результат поверхности важнее?', options:[
    { value:'grain', label:'Подчеркнуть рисунок и ощущение дерева' },
    { value:'film', label:'Получить сплошную защитную плёнку' },
    { value:'undecided', label:'Пока не решил' },
  ]},
  { key:'maintenance', label:'Какой уход вам удобнее?', options:[
    { value:'local', label:'Периодически обновлять участок локально' },
    { value:'film-care', label:'Следить за целостностью плёночного покрытия' },
    { value:'unsure', label:'Нужна простая рекомендация' },
  ]},
  { key:'trial', label:'Сможете сначала проверить покрытие на обрезке?', options:[
    { value:'yes', label:'Да, сделаю пробу' }, { value:'no', label:'Пока нет' },
  ]},
];

function SelectQuestion({ id, label, value, options, onChange }: {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return <label className="material-picker-question" htmlFor={id}>
    <span>{label}</span>
    <select id={id} value={value} onChange={event => onChange(event.target.value)}>
      <option value="">Выберите ответ</option>
      {options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  </label>;
}

export function getWoodSpeciesRecommendations(choices: WoodChoices, species = speciesData as WoodSpeciesRecord[]) {
  if (Object.values(choices).some(value => !value)) return [];
  const taskTags = woodUseTags[choices.use] ?? [];
  const priorityTags = woodPriorityTags[choices.priority] ?? [];
  const appearanceTags = woodAppearanceTags[choices.appearance] ?? [];
  const experienceTag = choices.experience as WoodTag;
  return species
    .map(item => {
      const tags = speciesTags[item.id] ?? [];
      const score = taskTags.reduce((total, tag) => total + (tags.includes(tag) ? 3 : 0), 0)
        + priorityTags.reduce((total, tag) => total + (tags.includes(tag) ? 2 : 0), 0)
        + appearanceTags.reduce((total, tag) => total + (tags.includes(tag) ? 1 : 0), 0)
        + (tags.includes(experienceTag) ? 1 : 0);
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name, 'ru-RU'))
    .slice(0, 3);
}

export function WoodSpeciesPicker() {
  const species = speciesData as WoodSpeciesRecord[];
  const [choices, setChoices] = useState<WoodChoices>({ use:'', priority:'', appearance:'', experience:'' });
  const [submitted, setSubmitted] = useState(false);
  const recommendations = useMemo(() => getWoodSpeciesRecommendations(choices, species), [choices, species]);
  const complete = Object.values(choices).every(Boolean);
  const showRecommendations = () => {
    if (!complete) return;
    setSubmitted(true);
    window.dispatchEvent(new CustomEvent('wood-species-recommendations', { detail:recommendations.map(({item}) => item.id) }));
  };

  return <section className="material-picker species-picker" aria-labelledby="species-picker-title" data-testid="species-picker">
    <div className="material-picker-heading">
      <span className="section-kicker">Подбор по задаче</span>
      <h3 id="species-picker-title">Какая порода подойдёт?</h3>
      <p>Ответьте на четыре вопроса. Подбор использует свойства и советы из справочника, а не обещает одинаковый результат для любой доски.</p>
    </div>
    <div className="material-picker-questions">
      {woodQuestions.map((question, index) => <div className="wood-choice-step" key={question.key}>
        <span className="wood-choice-step-number" aria-hidden="true">{index + 1}</span>
        <SelectQuestion
        key={question.key}
        id={`wood-choice-${question.key}`}
        label={question.label}
        value={choices[question.key]}
        options={question.options}
        onChange={value => setChoices(current => ({ ...current, [question.key]:value }))}
        />
      </div>)}
    </div>
    <button className="species-picker-submit" type="button" disabled={!complete} onClick={showRecommendations}>Подобрать</button>
    {submitted && recommendations.length > 0 && <div className="material-picker-results" aria-live="polite" data-testid="species-picker-results">
      <h4>Три варианта для сравнения</h4>
      <div className="material-picker-result-grid">
        {recommendations.map(({ item, score }) => <article className="material-picker-result" key={item.id}>
          <a href={`#wood-species-${item.id}`}>{item.name}</a>
          <p>{item.shortDescription}</p>
          <small>{item.detailedDescription.pros[0]}{score === 0 ? ' Сравните с задачей и состоянием конкретной заготовки.' : ''}</small>
        </article>)}
      </div>
      <p className="material-picker-caution">Перед покупкой осмотрите сорт, влажность, волокна и дефекты. Для улицы одной породы недостаточно: важны конструкция и покрытие, рассчитанное на условия эксплуатации.</p>
    </div>}
  </section>;
}

export function getFinishRecommendation(choices: FinishChoices) {
  const complete = Object.values(choices).every(Boolean);
  const requiresRatedProduct = choices.use === 'wet-or-outdoor' || choices.use === 'contact';
  const oilScore = (choices.surface === 'grain' ? 2 : 0) + (choices.maintenance === 'local' ? 1 : 0);
  const varnishScore = (choices.surface === 'film' ? 2 : 0) + (choices.maintenance === 'film-care' ? 1 : 0);
  const title = requiresRatedProduct
    ? 'Сначала проверьте назначение продукта'
    : oilScore === varnishScore
      ? 'Сравните оба варианта'
      : oilScore > varnishScore
        ? 'Ориентир: масло'
        : 'Ориентир: лак';
  const description = requiresRatedProduct
    ? 'Не выбирайте покрытие только по названию. Нужен продукт, прямо предназначенный для улицы, влажной среды или контакта с пищей/игрушками — это должно быть указано производителем.'
    : oilScore > varnishScore
      ? 'Скорее подойдёт масло: оно подчёркивает рисунок древесины и часто допускает локальное обновление. Степень защиты зависит от состава и ухода.'
      : varnishScore > oilScore
        ? 'Скорее подойдёт лак: он образует плёнку. Стойкость и ремонтопригодность зависят от конкретной системы.'
        : 'По ответам нет явного победителя. Сравните масло и лак на обрезке той же древесины и выберите по маркировке конкретного продукта.';
  return { complete, requiresRatedProduct, title, description };
}

export function FinishPicker() {
  const [choices, setChoices] = useState<FinishChoices>({ use:'', surface:'', maintenance:'', trial:'' });
  const recommendation = getFinishRecommendation(choices);

  return <section className="material-picker finish-picker" aria-labelledby="finish-picker-title" data-testid="finish-picker">
    <div className="material-picker-heading">
      <span className="section-kicker">Короткий выбор покрытия</span>
      <h3 id="finish-picker-title">Масло или лак?</h3>
      <p>Это ориентир для выбора направления, а не инструкция к конкретному продукту: совместимость и защитные свойства проверяйте по маркировке.</p>
    </div>
    <div className="material-picker-questions">
      {finishQuestions.map(question => <SelectQuestion
        key={question.key}
        id={`finish-choice-${question.key}`}
        label={question.label}
        value={choices[question.key]}
        options={question.options}
        onChange={value => setChoices(current => ({ ...current, [question.key]:value }))}
      />)}
    </div>
    {recommendation.complete && <div className="material-picker-result-summary" aria-live="polite" data-testid="finish-picker-result">
      <strong>{recommendation.title}</strong>
      <p>{recommendation.description}</p>
      {choices.trial === 'no' && <p className="material-picker-caution">Перед отделкой изделия найдите обрезок той же породы для пробы: оттенок и впитывание могут отличаться.</p>}
      <div className="material-picker-links">
        <a href={lessonPath('oil')}>Урок: масло</a>
        <a href={lessonPath('varnish')}>Урок: лак</a>
      </div>
    </div>}
  </section>;
}
