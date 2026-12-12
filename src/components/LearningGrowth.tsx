import './learning-growth.css';

const directions = [
  {
    id:'joinery',
    title:'Точность и соединения',
    description:'От уверенной разметки и острой кромки переходите к прочным соединениям и точной подгонке.',
    links:[
      { label:'Шиповое соединение', href:'/lessons/joint-tenon' },
      { label:'Ласточкин хвост', href:'/lessons/joint-dovetail' },
      { label:'Табурет на шкантах', href:'/projects/stool' },
    ],
  },
  {
    id:'furniture',
    title:'Мебель и крупные проекты',
    description:'Планируйте последовательность, проверяйте размерные цепочки и сухую сборку прежде, чем переходить к корпусной мебели.',
    links:[
      { label:'Скамья-сундук', href:'/projects/storage-bench' },
      { label:'Кровать', href:'/projects/bed' },
      { label:'Шкаф', href:'/projects/wardrobe' },
    ],
  },
  {
    id:'machines',
    title:'Станки и мастерская',
    description:'Изучайте оборудование по одному: сначала назначение и защита, затем настройка и пробный рез на обрезке.',
    links:[
      { label:'Настольная пила', href:'/lessons/table-saw' },
      { label:'Фрезер по дереву', href:'/lessons/router' },
      { label:'Пылеудаление', href:'/lessons/dust-extraction' },
    ],
  },
  {
    id:'carving',
    title:'Резьба и ручная работа',
    description:'Разберите виды резцов, направление волокон и фиксацию заготовки; начинайте с простых форм на мягкой древесине.',
    links:[
      { label:'Резьба по дереву', href:'/lessons/wood-carving' },
      { label:'Стамески и резцы', href:'/lessons/chisels' },
      { label:'Выбор доски и волокна', href:'/lessons/grain' },
    ],
  },
  {
    id:'restoration',
    title:'Реставрация и уход',
    description:'Учитесь сначала оценивать состояние и документировать предмет, а затем подбирать минимально необходимое вмешательство.',
    links:[
      { label:'Оценка состояния предмета', href:'/lessons/restoration_assessment' },
      { label:'Соединения и старый крепёж', href:'/lessons/restoration_joints_hardware' },
      { label:'Уход за древесиной', href:'/lessons/restoration_care_prevention' },
    ],
  },
];

export function LearningGrowth() {
  return <section className="section learning-growth" id="growth-next-steps" aria-labelledby="learning-growth-title" data-testid="learning-growth">
    <div className="section-head">
      <div><div className="section-kicker">Следующий этап обучения</div><h2 id="learning-growth-title">Выберите направление, которое интересно вам</h2></div>
      <p className="section-intro">Базовый маршрут — опора, а не экзамен. Продолжайте постепенно: проверьте необходимые навыки, потренируйтесь на обрезке и выберите один следующий проект.</p>
    </div>
    <div className="learning-growth-grid">
      {directions.map((direction, index) => <article className="learning-growth-card" key={direction.id} data-testid={`learning-growth-${direction.id}`}>
        <span className="learning-growth-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h3>{direction.title}</h3>
        <p>{direction.description}</p>
        <ul>{direction.links.map(link => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
      </article>)}
    </div>
    <p className="learning-growth-note">Перед сложной или нагруженной конструкцией сверяйтесь с чертежом, инструкциями производителей и требованиями к конкретному изделию. Учебные материалы не заменяют профессиональный расчёт.</p>
  </section>;
}
