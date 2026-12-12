import type { Lesson, WorkshopProject } from '../App';
import { lessonPath, projectPath, type MaterialRoute } from './materialRoutes';

export type MaterialMetadata = { title: string; description: string; url: string };

const lessonSearchTitles: Record<string, string> = {
  workshop_setup_guide: 'Как обустроить свою столярную мастерскую',
  bench: 'Рабочее место столяра: подготовка верстака',
  measure: 'Разметка дерева: рулетка, угольник и карандаш',
  grain: 'Как выбрать доску: волокна, сучки и влажность',
  'species-guide': 'Породы дерева: свойства и выбор для проекта',
  saw: 'Ручная пила по дереву: как пилить ровно',
  plane: 'Рубанок по дереву: настройка и строгание',
  chisels: 'Стамески по дереву: виды и работа с пазами',
  'wood-carving': 'Резьба по дереву: виды резцов и приёмы',
  'dowel-joiner': 'Присадочный фрезер под шканты: виды и настройка',
  adhesives: 'Клей для дерева: типы и время склеивания',
  'epoxy-slab': 'Эпоксидная смола и столы из слэба: заливка',
  sharpening: 'Заточка стамесок и ножей рубанка: камни и угол',
  'grinding-machines': 'Точильные станки: сухая и влажная заточка',
  'drum-sander': 'Барабанно-шлифовальный станок: виды и применение',
  'woodwork-overview': 'Какие изделия делают столяры и плотники: обзор',
  clamps: 'Струбцины и ваймы: виды, выбор и применение',
  'pneumatic-fasteners': 'Пневмонейлер и скобозабиватель: применение',
  drill: 'Дрель по дереву: сверление и безопасность',
  joint: 'Соединение на шкантах: разметка и сборка',
  drying: 'Сушка древесины: влажность и акклиматизация',
  sawing: 'Пиление древесины: продольный и поперечный рез',
  planing: 'Строгание дерева: рубанок и контроль плоскости',
  drilling: 'Сверление дерева: точные отверстия без сколов',
  glue: 'Склеивание древесины: сухая сборка и струбцины',
  finish: 'Шлифование дерева: подготовка поверхности',
  varnish: 'Лак для дерева: подготовка и нанесение',
  oil: 'Масло для дерева: защита поверхности и уход',
  wax: 'Воск для дерева: выбор, нанесение и уход',
  'joint-butt': 'Соединение встык: клей, крепёж и назначение',
  'joint-lap': 'Соединение вполдерева: разметка и сборка',
  'joint-dowels': 'Шкантовое соединение: отверстия и посадка',
  'joint-groove': 'Паз и гребень: поперечный и продольный пазы',
  'joint-tenon': 'Шиповое соединение: разметка шипа и гнезда',
  'joint-finger': 'Ящичное соединение: разметка пальцевого шипа',
  'joint-dovetail': 'Соединение ласточкин хвост: устройство',
  driver: 'Дрель-шуруповёрт: сверление и крепление дерева',
  jigsaw: 'Электролобзик по дереву: криволинейный рез',
  'circular-saw': 'Циркулярная пила по дереву: прямой раскрой',
  router: 'Фрезер по дереву: пазы, кромки, шаблоны',
  'random-orbit': 'Эксцентриковая шлифмашина: подготовка древесины',
  'table-saw': 'Настольная пила: безопасный прямой рез',
  'band-saw': 'Ленточная пила по дереву: настройка и рез',
  'drill-press': 'Сверлильный станок по дереву: отверстия',
  'jointers-planer': 'Фуганок и рейсмус: строгание и калибровка',
  'measuring-rule': 'Рулетка и линейка: точные размеры деталей',
  'measuring-square': 'Столярный угольник: поверка прямого угла',
  'measuring-bevel': 'Малка и транспортир: точный перенос углов',
  'measuring-gauge': 'Разметочный рейсмус: параллельные линии',
  'measuring-knife': 'Разметочный нож: точный перенос размеров',
  'measuring-caliper': 'Штангенциркуль: размеры и посадка деталей',
  'wood-lathe': 'Токарный станок по дереву: основы точения',
  'miter-saw': 'Торцовочная пила: рез и установка угла',
  'scroll-saw': 'Лобзиковый станок: выпиливание контуров',
  mortiser: 'Долбёжный станок: выборка прямого гнезда',
  'tenoning-machine': 'Шипорезный станок: шипы и проушины для рам',
  'combined-machines': 'Комбинированные станки по дереву: виды и выбор',
  'sanding-machines': 'Шлифовальные станки по дереву: виды и выбор',
  'hand-planer': 'Электрорубанок по дереву: безопасная работа',
  'dust-extraction': 'Стружкоотсос в мастерской: выбор и фильтрация',
  'mallet-hammer': 'Киянка и молоток: выбор для столярной сборки',
  'files-rasps': 'Напильники и рашпили по дереву: формы и работа',
  'cabinet-scraper': 'Цикля и скребок: чистовая обработка древесины',
  'miter-box': 'Стусло и ручная пила: точные угловые резы',
  'level-plumb': 'Уровень и отвес столяра: контроль геометрии',
  'hand-tool-care': 'Уход за ручным инструментом: чистка и хранение',
  restoration_assessment: 'Оценка старой мебели: состояние и ценность',
  restoration_disassembly_marking: 'Разборка старой мебели: маркировка и сборка',
  restoration_cleaning_stripping: 'Очистка старой мебели: покрытия и безопасность',
  restoration_cracks_chips: 'Ремонт трещин и сколов в деревянной мебели',
  restoration_joints_hardware: 'Ремонт мебельных соединений и фурнитуры',
  restoration_wood_loss: 'Вставки в древесину: восстановление утрат',
  restoration_veneer: 'Ремонт шпона и фанеровки: порядок работы',
  restoration_finishes: 'Финиш старой мебели: воск, масло, шеллак и лак',
  restoration_patina_toning: 'Патина и тонировка: сохранить возраст мебели',
  restoration_care_prevention: 'Уход за деревянной мебелью: профилактика',
};

const projectSearchTitles: Record<string, string> = {
  birdhouse: 'Скворечник: чертёж с размерами и сборка',
  'turned-vase': 'Точение вазы на станке: проект и чертёж',
  box: 'Коробка с крышкой: размеры, чертёж и сборка',
  shelf: 'Полка для мелочей: размеры, чертёж и сборка',
  stool: 'Табурет на шкантах: размеры, чертёж и сборка',
  wardrobe: 'Двустворчатый шкаф: размеры, чертёж и сборка',
};

function trimAtWord(value: string, limit: number): string {
  if (value.length <= limit) return value;
  const cut = value.slice(0, limit + 1).replace(/\s+\S*$/, '').trim();
  return cut || value.slice(0, limit).trim();
}

function fitDescription(value: string, extra: string): string {
  let result = value.replace(/\s+/g, ' ').trim();
  if (result.length < 150) result = `${result}${extra}`;
  if (result.length < 150) result = `${result} Материал для самостоятельного обучения столярному делу.`;
  if (result.length < 150) result = `${result} Сохраняйте его и возвращайтесь к практике.`;
  if (result.length > 160) {
    let shortened = trimAtWord(result, 160);
    if (shortened.length < 150) shortened = result.slice(0, 150);
    shortened = shortened.replace(/[ ,;:.—-]+$/, '');
    result = shortened.length < 150 ? `${result.slice(0, 149)}…` : shortened;
  }
  return result;
}

function fitTitle(name: string, suffix: string): string {
  const limit = 60;
  const available = limit - suffix.length;
  const prefix = name.length > available ? `${trimAtWord(name, available - 1).replace(/[ ,;:.—-]+$/, '')}…` : name;
  return `${prefix}${suffix}`;
}

export function getMaterialMetadata(
  route: MaterialRoute,
  lesson?: Lesson,
  project?: WorkshopProject,
  level?: string,
): MaterialMetadata {
  if (route.kind === 'section') {
    const pages = {
      lessons: {
        title:'Уроки по столярному делу для начинающих | Мастерская',
        description:'Уроки столярного дела для начинающих: ручной инструмент, станки, соединения и безопасность. Выберите тему, уровень и длительность, отмечайте свой прогресс.',
      },
      projects: {
        title:'Проекты для столярной мастерской: чертежи | Мастерская',
        description:'Чертежи столярных проектов с размерами, материалами и инструментами. Выберите изделие по уровню сложности и оборудованию, сохраните в планы мастерской.',
      },
      knowledge: {
        title:'База знаний столяра: справочник и безопасность | Мастерская',
        description:'Породы дерева, безопасность, ошибки новичков и ответы на вопросы о мастерской. Найдите объяснение и продолжите обучение с подходящим уроком или проектом.',
      },
      growth: {
        title:'Куда расти после базового курса столярного дела | Мастерская',
        description:'Маршруты дальнейшего обучения столярному делу: мебель и соединения, работа на станках, резьба и реставрация. Выберите направление и подходящие уроки и проекты.',
      },
    } satisfies Record<typeof route.id, Pick<MaterialMetadata, 'title' | 'description'>>;
    return { ...pages[route.id], url:`/${route.id}` };
  }
  if (route.kind === 'statistics') {
    return {
      title: 'Древесина: цены и калькулятор для мастерской | Мастерская',
      description: 'Ориентиры по ценам и породам древесины, схематичная карта регионов и калькулятор объёма и стоимости материалов для учебного столярного проекта для новичка.',
      url: '/statistics',
    };
  }
  if (route.kind === 'safety') {
    return {
      title: 'Безопасность столярной мастерской: чек-лист | Мастерская',
      description: 'Инфографика по безопасности в мастерской: защита глаз, надёжная фиксация заготовки и порядок на верстаке перед пилением, сверлением и обработкой дерева.',
      url: '/safety-infographic',
    };
  }
  if (route.kind === 'lesson') {
    if (!lesson || lesson.id !== route.id) throw new Error(`Lesson metadata does not match ${route.id}`);
    const searchTitle = lessonSearchTitles[lesson.id] ?? lesson.title;
    return {
      title:fitTitle(searchTitle, ' | Мастерская'),
      description:fitDescription(
        `${searchTitle}. ${lesson.summary} ${lesson.intro} Уровень: ${level ?? lesson.level}.`,
        ' В уроке — материалы, последовательность действий и правила безопасности.',
      ),
      url:lessonPath(lesson.id),
    };
  }
  if (!project || project.id !== route.id) throw new Error(`Project metadata does not match ${route.id}`);
  const projectTitle = projectSearchTitles[project.id] ?? `${project.name}: чертёж и сборка`;
  return {
    title:fitTitle(projectTitle, ' | Мастерская'),
    description:fitDescription(
      `Чертёж проекта «${project.name}». ${project.desc} ${project.hint} План включает ${project.steps.length} этапов, инструменты и материалы.`,
      ' Учебный проект с практическими размерами и безопасной последовательностью сборки.',
    ),
    url:projectPath(project.id),
  };
}
