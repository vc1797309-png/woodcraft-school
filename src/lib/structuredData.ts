import type { Lesson, WorkshopProject } from '../App';
import { lessonTools } from '../data/links';
import { lessonPath, projectPath, type MaterialRoute } from './materialRoutes';

export const SITE_URL = 'https://woodcraft-academy--vladislavb5.replit.app/';

export function isoDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) throw new Error('Duration must be positive');
  const whole = Math.round(minutes);
  const hours = Math.floor(whole / 60);
  const rest = whole % 60;
  return `PT${hours ? `${hours}H` : ''}${rest ? `${rest}M` : ''}`;
}

function breadcrumbs(kind: MaterialRoute['kind'], id: string, name: string) {
  if (kind === 'section') {
    return {
      '@type':'BreadcrumbList',
      '@id':`${SITE_URL}#breadcrumbs-section-${id}`,
      itemListElement:[
        {'@type':'ListItem',position:1,name:'Главная',item:SITE_URL},
        {'@type':'ListItem',position:2,name,item:new URL(`/${id}`, SITE_URL).href},
      ],
    };
  }
  const sectionName = kind === 'lesson' ? 'Уроки'
    : kind === 'project' ? 'Проекты'
    : kind === 'safety' ? 'Безопасность'
    : 'Отрасль в цифрах';
  const sectionUrl = kind === 'lesson' ? `${SITE_URL}lessons`
    : kind === 'project' ? `${SITE_URL}projects`
    : kind === 'safety' ? `${SITE_URL}knowledge#safety`
    : SITE_URL;
  const itemUrl = kind === 'lesson' ? lessonPath(id)
    : kind === 'project' ? projectPath(id)
    : kind === 'safety' ? '/safety-infographic'
    : '/statistics';
  return {
    '@type':'BreadcrumbList',
    '@id':`${SITE_URL}#breadcrumbs-${kind}-${id}`,
    itemListElement:[
      {'@type':'ListItem',position:1,name:'Главная',item:SITE_URL},
      {'@type':'ListItem',position:2,name:sectionName,item:sectionUrl},
      {'@type':'ListItem',position:3,name,item:new URL(itemUrl, SITE_URL).href},
    ],
  };
}

function steps(texts: string[]) {
  return texts.map((text, index) => ({'@type':'HowToStep',position:index + 1,name:`Шаг ${index + 1}`,text}));
}

export function buildLearningGraph(
  lessons: Lesson[],
  projects: WorkshopProject[],
  getLevel: (lesson: Lesson) => string,
  route?: MaterialRoute | null,
) {
  const lessonNodes = lessons.map(lesson => {
    const tools = lessonTools[lesson.id];
    if (!tools?.length) throw new Error(`Tools are not specified for lesson ${lesson.id}`);
    const minutes = Number.parseInt(lesson.duration, 10);
    // Overview-only joinery material must not become a practical HowTo.
    const procedural = !lesson.whenToUse || lesson.manualSteps === true;
    return {
      '@type':procedural ? 'HowTo' : 'LearningResource',
      '@id':`${SITE_URL}#resource-lesson-${lesson.id}`,
      url:new URL(lessonPath(lesson.id), SITE_URL).href,
      name:lesson.title,
       description:`${lesson.summary} ${Array.isArray(lesson.safety) ? lesson.safety.join(' ') : lesson.safety}`,
      educationalLevel:getLevel(lesson),
      timeRequired:isoDuration(minutes),
      inLanguage:'ru',
      publisher:{'@id':`${SITE_URL}#school`},
      isPartOf:{'@id':`${SITE_URL}#website`},
      ...(procedural ? {
        tool:tools.map(name => ({'@type':'HowToTool',name})),
        step:steps(lesson.steps),
      } : {
        learningResourceType:'Обзор столярного соединения',
        mentions:tools.map(name => ({'@type':'HowToTool',name})),
      }),
    };
  });
  const projectNodes = projects.map(project => {
    const hours = project.time.match(/\d+(?:[.,]\d+)?/g);
    if (!hours?.length || !project.time.includes('ч')) throw new Error(`Unrecognized project duration: ${project.id}`);
    const activeMinutes = Number(hours[hours.length - 1].replace(',', '.')) * 60;
    return {
      '@type':'HowTo',
      '@id':`${SITE_URL}#resource-project-${project.id}`,
      url:new URL(projectPath(project.id), SITE_URL).href,
      name:project.name,
      description:`${project.desc} Активная работа: ${project.time}. Сушка клея и покрытия добавляется по инструкции производителя.`,
      educationalLevel:project.level,
      inLanguage:'ru',
      // Only active work is known. Do not falsely call it total elapsed time.
      performTime:isoDuration(activeMinutes),
      tool:project.requiredTools.map(name => ({'@type':'HowToTool',name})),
      supply:project.materials.map(name => ({'@type':'HowToSupply',name})),
      step:steps(project.steps),
      publisher:{'@id':`${SITE_URL}#school`},
      isPartOf:{'@id':`${SITE_URL}#website`},
    };
  });
  const safetyNodes = [
    {
      '@type':'WebPage',
      '@id':`${SITE_URL}#resource-safety-infographic`,
      url:new URL('/safety-infographic', SITE_URL).href,
      name:'Инфографика по безопасности',
      description:'Памятка о защите глаз, фиксации заготовки и порядке на рабочем месте.',
      inLanguage:'ru',
      isPartOf:{'@id':`${SITE_URL}#website`},
      publisher:{'@id':`${SITE_URL}#school`},
    },
    breadcrumbs('safety', 'infographic', 'Инфографика по безопасности'),
  ];
  const statisticsNodes = [
    {
      '@type':'WebPage',
      '@id':`${SITE_URL}#resource-statistics-woodworking`,
      url:new URL('/statistics', SITE_URL).href,
      name:'Отрасль в цифрах',
      description:'Ориентиры по ценам и породам древесины, регионам произрастания и стоимости учебных проектов.',
      inLanguage:'ru',
      isPartOf:{'@id':`${SITE_URL}#website`},
      publisher:{'@id':`${SITE_URL}#school`},
    },
    breadcrumbs('statistics', 'woodworking', 'Отрасль в цифрах'),
  ];
  const sectionNodes = [
    {
      id:'lessons',
      name:'Уроки столярного дела',
      description:'Уроки для начинающих по ручному инструменту, станкам, соединениям и безопасным приёмам столярной работы.',
    },
    {
      id:'projects',
      name:'Проекты для мастерской',
      description:'Практические столярные проекты с чертежами, размерами, списками материалов и инструментов.',
    },
    {
      id:'knowledge',
      name:'База знаний мастерской',
      description:'Справочник по древесине, безопасности, инструментам, частым ошибкам и вопросам начинающих столяров.',
    },
    {
      id:'growth',
      name:'Куда расти после базового маршрута',
      description:'Направления дальнейшего обучения столярному делу: точные соединения, мебель, станки, резьба и реставрация.',
    },
  ].flatMap(page => [
    {
      '@type':'WebPage',
      '@id':`${SITE_URL}#resource-section-${page.id}`,
      url:new URL(`/${page.id}`, SITE_URL).href,
      name:page.name,
      description:page.description,
      inLanguage:'ru',
      isPartOf:{'@id':`${SITE_URL}#website`},
      publisher:{'@id':`${SITE_URL}#school`},
    },
    breadcrumbs('section', page.id, page.name),
  ]);
  const graph = [
    ...lessonNodes,
    ...projectNodes,
    ...lessons.map(lesson => breadcrumbs('lesson', lesson.id, lesson.title)),
    ...projects.map(project => breadcrumbs('project', project.id, project.name)),
    ...safetyNodes,
    ...statisticsNodes,
    ...sectionNodes,
  ];
  const selectedGraph = route
    ? graph.filter(node => node['@id'] === `${SITE_URL}#resource-${route.kind}-${route.id}` || node['@id'] === `${SITE_URL}#breadcrumbs-${route.kind}-${route.id}`)
    : graph;
  if (route && selectedGraph.length !== 2) throw new Error(`Structured data is missing for ${route.kind} ${route.id}`);
  return {
    '@context':'https://schema.org',
    '@graph':selectedGraph,
  };
}

export function serializeStructuredData(data: unknown): string {
  // JSON-LD is data, never executable HTML even if future copy contains </script>.
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}
