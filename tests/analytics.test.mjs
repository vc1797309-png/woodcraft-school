import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function loadSource(relativePath, dependencies = {}, globals = {}) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8')
    .replaceAll('import.meta.env.SSR', 'false');
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const exports = {};
  runInNewContext(compiled, {
    exports,
    require(name) {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
      return dependencies[name];
    },
    ...globals,
  });
  return exports;
}

const { connectionLessons } = loadSource('../src/data/connectionLessons.ts');
const { measuringLessons } = loadSource('../src/data/measuringLessons.ts');
const cncMachineLessonData = JSON.parse(readFileSync(new URL('../src/data/cnc-machine-lesson.json', import.meta.url), 'utf8'));
const machineEquipmentLessonsData = JSON.parse(readFileSync(new URL('../src/data/machine-equipment-lessons.json', import.meta.url), 'utf8'));
const manualToolLessonsData = JSON.parse(readFileSync(new URL('../src/data/manual-tool-lessons.json', import.meta.url), 'utf8'));
const restorationLessonsData = JSON.parse(readFileSync(new URL('../src/data/restoration-lessons.json', import.meta.url), 'utf8'));
const lessonTypesData = JSON.parse(readFileSync(new URL('../src/data/lesson-types.json', import.meta.url), 'utf8'));
const { machineLessons } = loadSource('../src/data/machineLessons.ts', {
  './cnc-machine-lesson.json': { default:cncMachineLessonData },
  './machine-equipment-lessons.json': { default:machineEquipmentLessonsData },
});
const { additionalFaq } = loadSource('../src/data/additionalFaq.ts');
const { additionalProjects } = loadSource('../src/data/advancedProjects.ts');
const materialLinks = loadSource('../src/data/links.ts');
const newProjectsData = JSON.parse(readFileSync(new URL('../src/data/new-projects.json', import.meta.url), 'utf8'));
const projectGuidesData = JSON.parse(readFileSync(new URL('../src/data/project-guides.json', import.meta.url), 'utf8'));
const lessonInteractionsData = JSON.parse(readFileSync(new URL('../src/data/lesson-interactions.json', import.meta.url), 'utf8'));
const lessonCatalogData = JSON.parse(readFileSync(new URL('../src/data/lesson-catalog.json', import.meta.url), 'utf8'));
const offcutData = loadSource('../src/data/offcutExercises.ts');
const offcutStorageKey = offcutData.OFFCUT_EXERCISES_STORAGE_KEY;
const offcutExercises = offcutData.offcutExercises;
const workshopSetupLessonsData = JSON.parse(readFileSync(new URL('../src/data/workshop-setup-lessons.json', import.meta.url), 'utf8'));
const lessonDetailsData = JSON.parse(readFileSync(new URL('../src/data/lesson-details.json', import.meta.url), 'utf8'));
const projectCatalogData = JSON.parse(readFileSync(new URL('../src/data/project-catalog.json', import.meta.url), 'utf8'));
const projectWoodSpeciesData = JSON.parse(readFileSync(new URL('../src/data/project-wood-species.json', import.meta.url), 'utf8'));
const woodSpeciesData = JSON.parse(readFileSync(new URL('../src/data/wood-species.json', import.meta.url), 'utf8'));
const projectDetailsData = JSON.parse(readFileSync(new URL('../src/data/project-details.json', import.meta.url), 'utf8'));
const projectProductIllustrationsData = JSON.parse(readFileSync(new URL('../src/data/project-product-illustrations.json', import.meta.url), 'utf8'));
const beginnerMistakesData = JSON.parse(readFileSync(new URL('../src/data/beginner-mistakes.json', import.meta.url), 'utf8'));
const workshopToolsData = JSON.parse(readFileSync(new URL('../src/data/workshop-tools.json', import.meta.url), 'utf8'));
const roadmapData = JSON.parse(readFileSync(new URL('../src/data/roadmap.json', import.meta.url), 'utf8'));
const roadmapQuizData = loadSource('../src/data/roadmapQuiz.ts');
const fullLessonCatalog = lessonCatalogData.map(lesson => ({ ...lesson, ...lessonDetailsData[lesson.id] }));
const fullProjectCatalog = projectCatalogData.map(project => ({ ...project, ...projectDetailsData[project.id] }));

test('tracking is safe without a browser, or before the tracker loads', () => {
  assert.doesNotThrow(() => loadSource('../src/lib/analytics.ts').trackEvent('lesson_opened'));
  assert.doesNotThrow(() => loadSource('../src/lib/analytics.ts', {}, { window: {} }).trackEvent('lesson_opened'));
});

test('tracking passes the event and flat properties through exactly once', () => {
  const calls = [];
  const window = { umami: { track: (...args) => calls.push(args) } };
  const { trackEvent } = loadSource('../src/lib/analytics.ts', {}, { window });
  const data = { lesson_id: 'bench', completed: true, duration_minutes: 12 };
  trackEvent('lesson_progress_changed', data);
  assert.deepEqual(calls, [['lesson_progress_changed', data]]);
});

test('tracking absorbs synchronous failures and rejected promises', async () => {
  for (const track of [
    () => { throw new Error('Tracker blocked'); },
    () => Promise.reject(new Error('Network unavailable')),
  ]) {
    const { trackEvent } = loadSource('../src/lib/analytics.ts', {}, { window: { umami: { track } } });
    assert.doesNotThrow(() => trackEvent('lesson_opened'));
  }
  await new Promise(resolve => setImmediate(resolve));
});

test('global search returns linked matches from lessons, projects, FAQ, wood species and glossary', () => {
  const jsx = (type, props) => ({ type, props });
  const { GlobalSearch } = loadSource('../src/components/GlobalSearch.tsx', {
    react: { useMemo: compute => compute() },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': new Proxy({}, { get: (_, name) => name }),
    '../lib/materialRoutes': {
      lessonPath: id => `/lessons/${id}`,
      projectPath: id => `/projects/${id}`,
    },
    '../data/glossary': { glossaryTerms:[{ id:'oak-term', term:'Дуб', definition:'Твёрдая древесина.' }] },
    './global-search.css': {},
  });
  const tree = GlobalSearch({
    value: 'дуб',
    onValueChange: () => {},
    lessons: [{ id:'oak-lesson', title:'Соединение дубовых деталей', summary:'Практика стамеской' }],
    projects: [{ id:'oak-shelf', name:'Полка из дуба', desc:'Простой проект', tools:'Ручная пила' }],
    faqs: [{ id:'oak-faq', question:'Как выбрать дуб?', answer:'Сверьте влажность.', category:'Материал и отделка' }],
    species: [{ id:'oak', name:'Дуб', shortDescription:'Твёрдая древесина.' }],
  });
  const anchors = [];
  const visit = node => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node?.props) return;
    if (node.type === 'a') anchors.push(node);
    visit(node.props.children);
  };
  visit(tree);
  assert.deepEqual(anchors.map(node => node.props.href).sort(), [
    '/knowledge#faq-oak-faq',
    '/knowledge#glossary-oak-term',
    '/knowledge#wood-species-oak',
    '/lessons/oak-lesson',
    '/projects/oak-shelf',
  ]);
});

function createAppHarness(savedProgress = { lessons: [], projects: [] }, savedAccordions = [], page = 'home') {
  const events = [];
  const states = [];
  const effectDependencies = [];
  let pendingEffects = [];
  let cursor = 0;
  let effectCursor = 0;
  const values = new Map([
    ['masterskaya-progress-v1', JSON.stringify(savedProgress)],
    ['masterskaya-content-accordions-v1', JSON.stringify(savedAccordions)],
  ]);
  const jsx = (type, props) => {
    if (type === 'GlobalSearch') {
      return { type: 'section', props: { 'data-testid': 'global-search', children: {
        type: 'input',
        props: { value: props.value, onChange: event => props.onValueChange(event.target.value), 'data-testid': 'input-search' },
      } } };
    }
    return { type, props };
  };
  const { default: App } = loadSource('../src/App.tsx', {
    react: {
      lazy: loader => {
        const source = loader.toString();
        const lazyComponents = [
          ['./components/ProjectModal', 'ProjectModal'],
          ['./components/LessonModal', 'LessonModal'],
          ['./components/KnowledgeLibrary', 'KnowledgeLibrary'],
          ['./components/ProjectBlueprint', 'ProjectBlueprint'],
          ['./components/ProjectDrawing', 'ProjectDrawing'],
          ['./components/WorkshopReference', 'WorkshopReference'],
          ['./components/FeedbackForm', 'FeedbackForm'],
          ['./components/WorkshopRoadmap', 'WorkshopRoadmap'],
          ['./components/BeginnerMistakes', 'BeginnerMistakes'],
        ];
        return lazyComponents.find(([path]) => source.includes(path))?.[1] ?? null;
      },
      memo: component => component,
      Suspense: 'Suspense',
      useState(initial) {
        const index = cursor++;
        if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
        return [states[index], update => {
          // Updaters may be replayed in React Strict Mode; tracking must stay outside them.
          if (typeof update === 'function') { update(states[index]); states[index] = update(states[index]); }
          else states[index] = update;
        }];
      },
      useMemo: compute => compute(),
      useCallback: callback => callback,
      useEffect(effect, dependencies) {
        const index = effectCursor++;
        const previous = effectDependencies[index];
        const changed = !dependencies || !previous || dependencies.length !== previous.length
          || dependencies.some((value, item) => !Object.is(value, previous[item]));
        if (changed) {
          if (dependencies) effectDependencies[index] = [...dependencies];
          pendingEffects.push(effect);
        }
      },
    },
    'react/jsx-runtime': { jsx, jsxs: jsx, Fragment: 'fragment' },
    'lucide-react': new Proxy({}, { get: (_, name) => name }),
    './lib/analytics': { trackEvent: (name, data) => events.push({ name, data }) },
    './components/ProjectModal': { ProjectModal: 'ProjectModal' },
    './components/LessonModal': { LessonModal: 'LessonModal' },
    './components/KnowledgeLibrary': { KnowledgeLibrary: 'KnowledgeLibrary' },
    './components/GlobalSearch': { GlobalSearch: 'GlobalSearch' },
    './components/LearningGrowth': { LearningGrowth:'LearningGrowth' },
    './components/LearningScenarios': { LearningScenarios:'LearningScenarios' },
    './components/PracticalKnowledgeArticles': { PracticalKnowledgeArticles:'PracticalKnowledgeArticles' },
    './components/gamification': {
      ProgressBar:'ProgressBar',
      LevelCard:'LevelCard',
      MiniTaskCard:'MiniTaskCard',
      ChallengeBlock:'ChallengeBlock',
      ToolLibrary:'ToolLibrary',
    },
    './hooks/useWoodcraftProgress': {
      useWoodcraftProgress: () => ({ progress:{
        creditedLessons:[], legacyLessons:[], completedMiniTasks:[], completedChallengeSteps:[], completedChallenges:[], downloadedTemplates:[], calculationSignatures:[],
        currentLevel:'Новичок', lastLevelUpAt:0, ownedToolIds:[], readingPositions:{},
      }, levelUpNotice:null }),
    },
    './lib/woodcraftProgress': {
      BIRDHOUSE_CHALLENGE_ID:'birdhouse-three-evenings',
      BIRDHOUSE_CHALLENGE_STEP_IDS:['challenge:birdhouse:evening-1','challenge:birdhouse:evening-2','challenge:birdhouse:evening-3'],
      SHELF_CHALLENGE_ID:'shelf-three-evenings',
      SHELF_CHALLENGE_STEP_IDS:['challenge:shelf:evening-1','challenge:shelf:evening-2','challenge:shelf:evening-3'],
      announceProgressChange:() => {},
      completeChallengeStep:() => {},
      completeMiniTask:() => {},
      creditLesson:() => {},
      lessonActionsForProgress:progress => progress.creditedLessons.length + (progress.legacyLessons?.length ?? 0),
      levelForActions:() => 'Новичок',
      pointsForProgress:() => 0,
      toggleOwnedTool:() => {},
    },
    './lib/lessonMiniTask': {
      getLessonMiniTask:lesson => ({
        id:`lesson:${lesson.id}`,
        title:`Практика: ${lesson.title}`,
        description:'Сделайте короткую пробу.',
        steps:['Выполните действие из первого шага урока.'],
        estimatedMinutes:8,
        criteria:['Зафиксируйте результат.'],
      }),
    },
    './lib/siteConfig': { CONTACT_EMAIL: 'contact@example.invalid' },
    './data/connectionLessons': { connectionLessons },
    './data/measuringLessons': { measuringLessons },
    './data/roadmap.json': { default:roadmapData },
    './data/machineLessons': { machineLessons },
    './data/machine-equipment-lessons.json': { default:machineEquipmentLessonsData },
    './data/workshop-setup-lessons.json': { default:workshopSetupLessonsData },
    './data/manual-tool-lessons.json': { default:manualToolLessonsData },
    './data/restoration-lessons.json': { default:restorationLessonsData },
    './data/lesson-types.json': { default:lessonTypesData },
    './data/additionalFaq': { additionalFaq },
    './data/advancedProjects': { additionalProjects },
    './components/ProjectBlueprint': { ProjectBlueprint: 'ProjectBlueprint' },
    './components/LessonMistakes': { LessonMistakes:'LessonMistakes' },
    './components/ProjectDrawing': { ProjectDrawing: 'ProjectDrawing' },
    './components/ChecklistPrintButton': { ChecklistPrintButton:'ChecklistPrintButton' },
    './components/JoineryGuidePrintButton': { JoineryGuidePrintButton:'JoineryGuidePrintButton' },
    './components/WorkshopReference': { WorkshopReference: 'WorkshopReference' },
    './components/FeedbackForm': { FeedbackForm: 'FeedbackForm' },
    './components/LessonStudyTools': { LessonHistoryDisclosure:'LessonHistoryDisclosure', LessonStudyTools:'LessonStudyTools' },
    './components/WorkshopRoadmap': { WorkshopRoadmap:'WorkshopRoadmap' },
    './pages/SafetyInfographicPage': { SafetyInfographicPage:'SafetyInfographicPage' },
    './components/project-tool-filter.css': {},
    './components/workshop-setup-guide.css': {},
    './components/RelatedMaterials': { RelatedMaterials:'RelatedMaterials', MaterialBreadcrumbs:'MaterialBreadcrumbs' },
    './pages/MaterialPage': { MaterialPage:'MaterialPage', MaterialNotFound:'MaterialNotFound' },
    './lib/materialRoutes': {
      lessonPath: id => `/lessons/${id}`,
      projectPath: id => `/projects/${id}`,
      parseMaterialPath: () => page === 'home' ? null : { kind:'section', id:page },
    },
    './data/links': materialLinks,
    './components/ConnectionLessonContent': { ConnectionLessonContent: 'ConnectionLessonContent' },
    './components/JoineryComparison': { JoineryComparison: 'JoineryComparison' },
    './data/new-projects.json': { default:newProjectsData },
    './data/project-guides.json': { default:projectGuidesData },
    './data/lesson-catalog.json': { default:lessonCatalogData },
    './data/offcutExercises': { OFFCUT_EXERCISES_STORAGE_KEY:offcutStorageKey, offcutExercises },
    './data/project-catalog.json': { default:projectCatalogData },
    './data/project-wood-species.json': { default:projectWoodSpeciesData },
    './data/project-product-illustrations.json': { default:projectProductIllustrationsData },
    './data/beginner-mistakes.json': { default:beginnerMistakesData },
    './data/workshop-tools.json': { default:workshopToolsData },
    './data/project-guides.json': { default:JSON.parse(readFileSync(new URL('../src/data/project-guides.json', import.meta.url), 'utf8')) },
    './data/wood-species.json': { default:woodSpeciesData },
    './components/site-enhancements.css': {},
  }, {
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
    },
    document: {
      body: { style: {} },
      getElementById: () => null,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  });
  function renderNodes() {
    cursor = 0;
    effectCursor = 0;
    const all = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      if (typeof node.type === 'function' && node.type.name === 'WorkshopHome') {
        visit(node.type(node.props));
        return;
      }
      all.push(node);
      visit(node.props.children);
    }
    visit(App(page === 'home' ? {} : { initialPath:`/${page}` }));
    return all;
  }
  function nodes() {
    let all = renderNodes();
    for (let pass = 0; pass < 5 && pendingEffects.length; pass++) {
      const effects = pendingEffects;
      pendingEffects = [];
      effects.forEach(effect => effect());
      all = renderNodes();
    }
    pendingEffects = [];
    return all;
  }
  function find(testId) {
    const node = nodes().find(item => item.props['data-testid'] === testId);
    assert.ok(node, `Missing control: ${testId}`);
    return node;
  }
  return { events, find, nodes };
}

test('restoring progress and open accordions sends no interaction events', () => {
  const app = createAppHarness({ lessons: ['bench'], projects: ['shelf'] }, ['project-shelf', 'faq-humidity']);
  app.nodes();
  assert.equal(app.events.length, 0);
});

test('opening lessons from the library and equipment records the right source', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  assert.equal(app.find('open-lesson-bench').props.href, '/lessons/bench');
  app.find('machine-open-jigsaw').props.onClick();
  assert.equal(app.events.length, 1);
  assert.equal(app.events[0].name, 'lesson_opened');
  assert.equal(app.events[0].data.lesson_id, 'jigsaw');
  assert.equal(app.events[0].data.source, 'equipment');
});

test('lesson completion and removal each send one event, including dialog actions', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  app.find('complete-bench').props.onClick();
  app.find('machine-open-jigsaw').props.onClick();
  const lessonModal = app.nodes().find(node => node.type === 'LessonModal');
  assert.equal(lessonModal.props.lesson.id, 'jigsaw');
  lessonModal.props.onToggleProgress();
  app.nodes().find(node => node.type === 'LessonModal').props.onToggleProgress();
  const events = app.events.filter(event => event.name === 'lesson_progress_changed');
  assert.equal(events.length, 3);
  assert.equal(events[0].data.completed, true);
  assert.equal(events[0].data.source, 'library');
  assert.equal(events[1].data.lesson_id, 'jigsaw');
  assert.equal(events[1].data.completed, true);
  assert.equal(events[1].data.source, 'lesson_dialog');
  assert.equal(events[2].data.completed, false);
});

test('project planning records add/remove from cards and the saved plans list', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'projects');
  app.find('project-start-shelf').props.onClick();
  app.find('plan-remove-shelf').props.onClick();
  app.find('project-start-box').props.onClick();
  app.find('project-start-box').props.onClick();
  assert.deepEqual(app.events.map(event => event.data.planned), [true, false, true, false]);
  assert.equal(app.events[1].data.source, 'plans_list');
  assert.ok(app.events.every(event => event.name === 'project_plan_changed'));
});

test('paired lesson cards link to the complementary lesson in both directions', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  for (const [lessonId, pairedId] of [
    ['saw','sawing'], ['sawing','saw'],
    ['plane','planing'], ['planing','plane'],
    ['joint','dowel-joiner'], ['dowel-joiner','joint'],
    ['drill','driver'], ['driver','drill'],
  ]) {
    assert.equal(app.find(`paired-lesson-${lessonId}`).props.href, `/lessons/${pairedId}`);
  }
});

test('project tool availability filters the catalog and can be reset', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'projects');
  const cards = () => app.nodes().filter(node => node.type === 'article' && node.props.className === 'project-card');
  assert.equal(cards().length, 16);
  app.find('project-level-filter-1').props.onClick();
  assert.equal(cards().length, 5, 'Beginner level includes the four original beginner projects and the decorative panel');
  assert.deepEqual(cards().map(node => node.props.id).sort(), ['project-birdhouse','project-carved-panel','project-shelf','project-stool','project-storage-bench']);
  app.find('project-level-filter-0').props.onClick();
  app.find('project-tool-filter-manual').props.onChange();
  assert.equal(cards().length, 0, 'manual tools alone do not cover projects needing a drill or clamps');
  app.find('project-tool-filter-drill').props.onChange();
  assert.deepEqual(cards().map(node => node.props.id), ['project-shelf']);
  app.find('project-tool-filter-clamps').props.onChange();
  assert.equal(cards().length, 12);
  app.find('project-tool-filter-router').props.onChange();
  assert.equal(cards().length, 15);
  app.find('project-tool-filter-lathe').props.onChange();
  assert.equal(cards().length, 16);
  app.find('project-tool-filter-reset').props.onClick();
  assert.equal(cards().length, 16);
});

test('FAQ filters search grouped questions and link answers to relevant materials', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'knowledge');
  assert.equal(app.nodes().filter(node => node.props.className?.includes('faq-category')).length > 0, true);
  app.find('faq-category-filter-3').props.onClick();
  const questions = () => app.nodes().filter(node => node.type === 'details' && node.props['data-testid']?.startsWith('faq-'));
  assert.equal(questions().length, 5);
  app.find('faq-level-filter-продвинутый').props.onClick();
  assert.equal(questions().length, 1, 'level filtering composes with the selected FAQ category');
  app.find('faq-level-filter-все').props.onClick();
  assert.equal(questions().length, 5);
  app.find('input-faq-search').props.onChange({ target:{ value:'точению' } });
  assert.deepEqual(questions().map(node => node.props['data-testid']), ['faq-lathe-start']);
  assert.ok(app.nodes().some(node => node.type === 'a' && node.props.href === '/lessons/wood-lathe'));
});

test('lesson, project, and FAQ filters are keyboard-reachable native controls', () => {
  const contexts = [
    {
      app: createAppHarness({ lessons: [], projects: [] }, [], 'lessons'),
      prefixes: ['filter-', 'level-filter-', 'duration-filter-'],
    },
    {
      app: createAppHarness({ lessons: [], projects: [] }, [], 'projects'),
      prefixes: ['project-level-filter-'],
    },
    {
      app: createAppHarness({ lessons: [], projects: [] }, [], 'knowledge'),
      prefixes: ['faq-category-filter-', 'faq-level-filter-'],
    },
  ];
  const controls = contexts.flatMap(({ app, prefixes }) => app.nodes().filter(node =>
    prefixes.some(prefix => String(node.props['data-testid'] ?? '').startsWith(prefix)),
  ));
  assert.ok(controls.length >= 20, 'All catalog filter groups should render their controls.');
  for (const control of controls) {
    assert.equal(control.type, 'button', `${control.props['data-testid']} should use a native button.`);
    assert.equal(control.props.type, 'button');
    assert.equal(typeof control.props.onClick, 'function');
    assert.equal(typeof control.props['aria-pressed'], 'boolean');
    assert.ok(control.props.tabIndex === undefined || control.props.tabIndex >= 0, 'Filter buttons should remain in the normal Tab order.');
  }
  assert.match(readFileSync(new URL('../src/index.css', import.meta.url), 'utf8'), /:focus-visible\s*\{\s*outline:/);
});

test('project dialogs open from cards and plans; FAQ closing does not count as opening', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'projects');
  app.find('project-summary-shelf').props.onClick();
  const modal = app.nodes().find(node => node.type === 'ProjectModal');
  assert.equal(modal.props.project.id, 'shelf');
  modal.props.onClose();
  assert.ok(!app.nodes().some(node => node.type === 'ProjectModal'));
  app.find('project-start-box').props.onClick();
  app.find('plan-open-box').props.onClick();
  assert.equal(app.nodes().find(node => node.type === 'ProjectModal').props.project.id, 'box');
  const knowledge = createAppHarness({ lessons: [], projects: [] }, [], 'knowledge');
  knowledge.find('faq-humidity-summary').props.onClick();
  knowledge.find('faq-humidity').props.onToggle({ currentTarget: { open: true } });
  knowledge.find('faq-humidity-summary').props.onClick();
  assert.deepEqual(app.events.map(event => event.name), ['project_details_opened', 'project_plan_changed', 'project_details_opened']);
  assert.deepEqual(knowledge.events.map(event => event.name), ['faq_opened']);
});

test('filter changes exclude search text and do not count repeated selections', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  app.find('input-search').props.onChange({ target: { value: 'private search text' } });
  app.find('level-filter-1').props.onClick();
  app.find('level-filter-1').props.onClick();
  app.find('duration-filter-1').props.onClick();
  app.find('filter-1').props.onClick();
  assert.equal(app.events.length, 3);
  assert.ok(app.events.every(event => event.name === 'lesson_filter_changed'));
  assert.ok(!JSON.stringify(app.events).includes('private search text'));
});

test('mobile lesson filters collapse accessibly and lesson cards show one title, summary and metadata line', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  const toggle = () => app.find('mobile-filter-toggle');
  const currentSummary = () => toggle().props.children.find(node => node?.props?.className === 'filter-panel-summary')?.props.children;
  assert.equal(toggle().props['aria-expanded'], false);
  assert.equal(currentSummary(), 'Все уроки');
  const lesson = lessonCatalogData.find(item => item.id === 'measure');
  const position = lessonCatalogData.findIndex(item => item.id === lesson.id) + 1;
  const level = ['Новичок','Средний','Продвинутый'].includes(lesson.level)
    ? lesson.level
    : position <= 14 ? 'Новичок' : position <= 22 ? 'Средний' : 'Продвинутый';
  const text = node => typeof node === 'string' || typeof node === 'number' ? String(node) : Array.isArray(node) ? node.map(text).join('') : node?.props ? text(node.props.children) : '';
  const measureCard = app.find('lesson-measure');
  const titleContent = measureCard.props.children.find(node => node?.props?.className === 'lesson-title-content');
  assert.equal(titleContent.props.children.filter(node => node?.type === 'h3').length, 1);
  assert.equal(titleContent.props.children.filter(node => node?.type === 'p').length, 1);
  assert.equal(titleContent.props.children.find(node => node?.type === 'h3').props.children.find(node => node?.type === 'a').props.children, lesson.title);
  assert.equal(titleContent.props.children.find(node => node?.type === 'p').props.children, lesson.summary);
  const metaLine = measureCard.props.children.find(node => node?.props?.className === 'lesson-row-meta').props.children;
  assert.equal(metaLine.props.className, 'lesson-meta-line');
  assert.equal(text(metaLine.props.children), `${lesson.category} · ${level} · ≈${lesson.duration}`);
  assert.equal(app.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row').length, 78);
  assert.ok(!app.nodes().some(node => node.props.className === 'lesson-preview'));
  toggle().props.onClick();
  assert.equal(toggle().props['aria-expanded'], true);
  app.find('filter-2').props.onClick();
  assert.notEqual(currentSummary(), 'Все уроки');
  app.find('lesson-filter-reset').props.onClick();
  assert.equal(currentSummary(), 'Все уроки');
  assert.equal(app.find('lesson-filter-count').props.children.join(''), `${lessonCatalogData.length} из ${lessonCatalogData.length} уроков`);
  assert.equal(app.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row').length, 78);

  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.match(css, /\.lesson-layout\s*\{[^}]*minmax\(0,1fr\)/);
  assert.match(css, /\.lesson-list\s*\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
  assert.match(css, /\.filter-panel:not\(\.is-open\) \.filter-panel-body\s*\{\s*display:none;/);
  assert.match(css, /\.lesson-row p\s*\{[^}]*-webkit-line-clamp:1/);
  assert.match(css, /@media \(max-width:680px\)[\s\S]*?\.lesson-row p\s*\{[^}]*-webkit-line-clamp:2/);
  assert.match(css, /\.lesson-meta-line\s*\{[^}]*white-space:normal/);
  assert.doesNotMatch(css, /\.lesson-preview/);
});

test('the learning route unlocks in order and keeps project completion separate from planned projects', () => {
  const { WorkshopRoadmap } = loadSource('../src/components/WorkshopRoadmap.tsx', {
    react: { useState: initial => [initial, () => {}], useEffect: () => {} },
    '../data/roadmap.json': { default:roadmapData },
    '../data/offcutExercises': { offcutExercises },
    '../data/roadmapQuiz': roadmapQuizData,
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    './ProgressBackupControls': { ProgressBackupControls:'ProgressBackupControls' },
    './RoadmapStageQuiz': { RoadmapStageQuiz:'RoadmapStageQuiz' },
    './workshop-roadmap.css': {},
    'react/jsx-runtime': { jsx:(type, props) => ({type,props}), jsxs:(type, props) => ({type,props}) },
  });
  const flattenTree = (node, result = []) => {
    if (Array.isArray(node)) return node.forEach(child => flattenTree(child,result)), result;
    if (!node?.props) return result;
    result.push(node);
    return flattenTree(node.props.children,result);
  };
  const progress = { lessons:[], projects:['shelf'], completedProjects:[] };
  const completed = [];
  const render = () => flattenTree(WorkshopRoadmap({
    progress, lessons:fullLessonCatalog, projects:fullProjectCatalog,
    completedExerciseIds:[], onRestoreProgress:()=>{}, onRestoreCompletedExercises:()=>{},
    onToggleProjectComplete:id => completed.push(id),
  }));
  let nodes = render();
  assert.ok(nodes.some(node => node.type === 'strong' && node.props.children.join('') === '0 из 5'));
  assert.ok(nodes.some(node => node.type === 'span' && node.props.children === 'этапов маршрута пройдено'));
  assert.equal(nodes.find(node => node.props['data-testid'] === 'roadmap-stage-workplace').props['data-status'], 'available');
  assert.equal(nodes.find(node => node.props['data-testid'] === 'roadmap-stage-measure-and-wood').props['data-status'], 'locked');
  assert.equal(nodes.find(node => node.props['data-testid'] === 'roadmap-stage-wardrobe').props['data-status'], 'locked');
  assert.equal(roadmapData.stages.at(-1).projectId, 'shelf');
  assert.equal(roadmapData.stages.at(-1).title, 'Полка для мелочей');
  progress.completedStages = ['workplace'];
  nodes = render();
  assert.equal(nodes.find(node => node.props['data-testid'] === 'roadmap-stage-workplace').props['data-status'], 'completed');
  progress.completedStages = [];
  progress.lessons = ['bench','measure','grain','saw','planing','drilling','joint','glue'];
  nodes = render();
  assert.equal(nodes.find(node => node.props['data-testid'] === 'roadmap-stage-wardrobe').props['data-status'], 'available');
  nodes.find(node => node.props['data-testid'] === 'roadmap-project-complete-shelf').props.onClick();
  assert.deepEqual(completed, ['shelf']);
  progress.completedProjects = ['shelf'];
  nodes = render();
  assert.equal(nodes.find(node => node.props['data-testid'] === 'roadmap-stage-wardrobe').props['data-status'], 'completed');
  assert.match(readFileSync(new URL('../src/components/workshop-roadmap.css', import.meta.url), 'utf8'), /\.is-completed[\s\S]*\.is-available[\s\S]*\.is-locked/);
});

test('SEO metadata and static structured data match all 22 FAQs and 78 lessons', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(html.includes('<html lang="ru">'));
  const title = 'Столярное дело с нуля: уроки и проекты | Мастерская';
  assert.ok(html.includes(`<title>${title}</title>`));
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1];
  assert.equal(description, 'Столярное дело с нуля: 78 уроков, 16 проектов с чертежами, породы дерева, крепёж, пылеудаление, реставрация и уход. Учитесь и работайте своими руками.');
  assert.ok(description.length >= 150 && description.length <= 160);
  assert.ok(html.includes(`property="og:title" content="${title}"`));
  assert.ok(html.includes(`property="og:description" content="${description}"`));
  assert.ok(html.includes('href="/favicon.svg"'));
  assert.ok(html.includes('property="og:image" content="https://woodcraft-academy--vladislavb5.replit.app/og-cover.jpg"'));
  assert.ok(html.includes('property="og:locale" content="ru_RU"'));
  assert.ok(html.includes('property="og:site_name" content="Мастерская"'));
  assert.ok(html.includes('rel="canonical" href="https://woodcraft-academy--vladislavb5.replit.app/"'));
  assert.ok(html.includes('name="twitter:image" content="https://woodcraft-academy--vladislavb5.replit.app/og-cover.jpg"'));
  assert.doesNotMatch(html, /kaspersky-labs\.com|replit[^"'<>]*feedback|feedback[^"'<>]*replit/i);
  assert.doesNotMatch(html, /fonts\.(?:googleapis|gstatic)\.com/);
  const styles = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.match(styles, /font-display:\s*optional/);
  assert.match(styles, /url\('\.\/fonts\/dm-sans-latin\.woff2'\)/);
  assert.ok(readFileSync(new URL('../public/favicon.svg', import.meta.url), 'utf8').includes('<svg'));
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok(html.indexOf('application/ld+json') < html.indexOf('</head>'));
  const organization = ld['@graph'].find(item => item['@type'] === 'EducationalOrganization');
  const website = ld['@graph'].find(item => item['@type'] === 'WebSite' && item.name === 'Мастерская' && item.description === description);
  assert.equal(organization.url, 'https://woodcraft-academy--vladislavb5.replit.app/');
  assert.equal(website.publisher['@id'], 'https://woodcraft-academy--vladislavb5.replit.app/#school');
  const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(appSource, /srcSet="\/workshop-bench-400\.webp 400w, \/workshop-bench-640\.webp 640w, \/workshop-bench\.webp 1024w"[\s\S]*?loading="eager"[\s\S]*?fetchPriority="high"/);
  const faq = ld['@graph'].find(item => item['@type'] === 'FAQPage').mainEntity;
  const courses = ld['@graph'].find(item => item['@type'] === 'ItemList').itemListElement;
  const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const ast = ts.createSourceFile('App.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function data(name) {
    if (name === 'lessons') return fullLessonCatalog;
    if (name === 'projects') return fullProjectCatalog;
    let text;
    ast.forEachChild(statement => {
      if (ts.isVariableStatement(statement)) for (const declaration of statement.declarationList.declarations) {
        if (declaration.name.getText(ast) === name) text = declaration.initializer.getText(ast);
      }
    });
      const expression = text.replace('...(newProjectsData as WorkshopProject[])', '...newProjectsData');
      return JSON.parse(JSON.stringify(runInNewContext(`(${expression})`, { connectionLessons, measuringLessons, machineLessons, machineEquipmentLessonsData, restorationLessonsData, additionalFaq, additionalProjects, newProjectsData, lessons:lessonCatalogData })));
  }
  const lessons = data('lessons');
  const faqs = data('faqItems');
  assert.equal(lessons.length, 78);
  assert.equal(faq.length, 22);
  assert.equal(courses.length, 78);
  assert.deepEqual(faq.map(item => [item.name, item.acceptedAnswer.text]), faqs.map(item => [item.question, item.answer]));
  assert.deepEqual(courses.map(item => [item.item['@id'], item.item.name, item.item.description]), lessons.map(item => [`#lesson-${item.id}`, item.title, item.summary]));
  const chiselLesson = lessons.find(lesson => lesson.id === 'chisels');
  assert.equal(chiselLesson.category, 'Ручной инструмент');
  assert.equal(chiselLesson.level, 'Новичок');
  assert.ok(chiselLesson.steps.length >= 5 && chiselLesson.mistakes.length >= 3);
  const chiselSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8')).chisels;
  const chiselContent = JSON.stringify(chiselSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['какие бывают стамески', 'новичка', 'долото', 'доводить паз']) assert.ok(chiselContent.includes(topic), `Chisel lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides.chisels.checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides.chisels.quiz.length, 3);
  const carvingLesson = lessons.find(lesson => lesson.id === 'wood-carving');
  assert.equal(carvingLesson.category, 'Ручной инструмент');
  assert.equal(carvingLesson.level, 'Новичок');
  assert.ok(carvingLesson.steps.length >= 6 && carvingLesson.mistakes.length >= 3);
  const carvingSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'))['wood-carving'];
  const carvingContent = JSON.stringify(carvingSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['нож-косяк', 'желобчатая', 'v-образный', 'наличники', 'фасадах шкафов', 'несущих нагрузку']) {
    assert.ok(carvingContent.includes(topic), `Wood-carving lesson should cover ${topic}`);
  }
  assert.equal(lessonInteractionsData.lessonOverrides['wood-carving'].checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides['wood-carving'].quiz.length, 3);
  const dowelLesson = lessons.find(lesson => lesson.id === 'dowel-joiner');
  assert.equal(dowelLesson.category, 'Электроинструмент');
  assert.equal(dowelLesson.level, 'Средний');
  assert.ok(dowelLesson.steps.length >= 5 && dowelLesson.mistakes.length >= 3);
  const dowelSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'))['dowel-joiner'];
  const dowelContent = JSON.stringify(dowelSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['многошпиндельные', 'ручная дрель', 'domino-фрезер', 'ламельный', 'тип соединения не меняется']) assert.ok(dowelContent.includes(topic), `Dowel joiner lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides['dowel-joiner'].checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides['dowel-joiner'].quiz.length, 3);
  const adhesivesLesson = lessons.find(lesson => lesson.id === 'adhesives');
  assert.equal(adhesivesLesson.category, 'Склеивание и отделка');
  assert.equal(adhesivesLesson.level, 'Средний');
  assert.ok(adhesivesLesson.steps.length >= 5 && adhesivesLesson.mistakes.length >= 3);
  const adhesiveSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8')).adhesives;
  const adhesiveContent = JSON.stringify(adhesiveSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['пва', 'полиуретановые', 'эпоксидные', 'контактные', 'время прижима', 'полное отверждение', '5–20 минут', '24–72 часов']) assert.ok(adhesiveContent.includes(topic), `Adhesives lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides.adhesives.checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides.adhesives.quiz.length, 3);
  assert.equal(lessonInteractionsData.lessonOverrides.glue.checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides.glue.quiz.length, 3);
  const clampsLesson = lessons.find(lesson => lesson.id === 'clamps');
  assert.equal(clampsLesson.category, 'Ручной инструмент');
  assert.equal(clampsLesson.level, 'Новичок');
  assert.ok(clampsLesson.steps.length >= 5 && clampsLesson.mistakes.length >= 3);
  const clampSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8')).clamps;
  const clampContent = JSON.stringify(clampSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['g-образная', 'c-образная', 'быстрозажимная', 'ленточная', 'вайма', 'диагонали', 'накладки']) assert.ok(clampContent.includes(topic), `Clamps lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides.clamps.checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides.clamps.quiz.length, 3);
  const epoxyLesson = lessons.find(lesson => lesson.id === 'epoxy-slab');
  assert.equal(epoxyLesson.category, 'Склеивание и отделка');
  assert.equal(epoxyLesson.level, 'Средний');
  assert.ok(epoxyLesson.steps.length >= 5 && epoxyLesson.mistakes.length >= 3);
  const epoxySections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'))['epoxy-slab'];
  const epoxyContent = JSON.stringify(epoxySections).toLocaleLowerCase('ru-RU');
  for (const topic of ['слэб', 'заливочная система', 'толщину слоя', 'экзотермическая реакция', 'контакта с пищей', 'паспорт безопасности', 'сезонное движение']) assert.ok(epoxyContent.includes(topic), `Epoxy lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides['epoxy-slab'].checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides['epoxy-slab'].quiz.length, 3);
  const sharpeningLesson = lessons.find(lesson => lesson.id === 'sharpening');
  assert.equal(sharpeningLesson.category, 'Ручной инструмент');
  assert.equal(sharpeningLesson.level, 'Новичок');
  assert.ok(sharpeningLesson.steps.length >= 5 && sharpeningLesson.mistakes.length >= 3);
  const sharpeningSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8')).sharpening;
  const sharpeningContent = JSON.stringify(sharpeningSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['водный камень', 'масляный камень', 'алмазная пластина', 'тележка', 'заусенец', 'кожаный ремень']) assert.ok(sharpeningContent.includes(topic), `Sharpening lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides.sharpening.checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides.sharpening.quiz.length, 3);
  const grindingLesson = lessons.find(lesson => lesson.id === 'grinding-machines');
  assert.equal(grindingLesson.category, 'Электроинструмент');
  assert.equal(grindingLesson.level, 'Средний');
  assert.ok(grindingLesson.steps.length >= 5 && grindingLesson.mistakes.length >= 3);
  const grindingSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'))['grinding-machines'];
  const grindingContent = JSON.stringify(grindingSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['сухой двухкруговой станок', 'мокрый станок', 'влажная заточка', 'ленточная заточная машина', 'электробезопасности']) assert.ok(grindingContent.includes(topic), `Grinding machine lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides['grinding-machines'].checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides['grinding-machines'].quiz.length, 3);
  const drumSanderLesson = lessons.find(lesson => lesson.id === 'drum-sander');
  assert.equal(drumSanderLesson.category, 'Станки');
  assert.equal(drumSanderLesson.level, 'Средний');
  assert.ok(drumSanderLesson.steps.length >= 5 && drumSanderLesson.mistakes.length >= 3);
  const drumSanderSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'))['drum-sander'];
  const drumSanderContent = JSON.stringify(drumSanderSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['вращающемся цилиндре', 'двухбарабанный', 'широколенточный', 'рейсмус', 'базовую пласть', 'пылеудаление']) assert.ok(drumSanderContent.includes(topic), `Drum sander lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides['drum-sander'].checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides['drum-sander'].quiz.length, 3);
  const overviewLesson = lessons.find(lesson => lesson.id === 'woodwork-overview');
  assert.equal(overviewLesson.category, 'Мастерская');
  assert.equal(overviewLesson.level, 'Новичок');
  assert.ok(overviewLesson.steps.length >= 5 && overviewLesson.mistakes.length >= 3);
  const overviewSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'))['woodwork-overview'];
  const overviewContent = JSON.stringify(overviewSections).toLocaleLowerCase('ru-RU');
  for (const topic of ['столярное и плотницкое дело', 'несущих конструкций', 'электроинструмент', 'ручные пилы']) assert.ok(overviewContent.includes(topic), `Workpiece overview lesson should cover ${topic}`);
  assert.equal(lessonInteractionsData.lessonOverrides['woodwork-overview'].checklist.length, 5);
  assert.equal(lessonInteractionsData.lessonOverrides['woodwork-overview'].quiz.length, 3);
  const groups = data('lessonGroups');
  assert.deepEqual(groups.map(group => group.title), ['Основы', 'Разметочный и измерительный инструмент', 'Ручной инструмент', 'Склеивание и отделка', 'Реставрация и уход', 'Электроинструмент', 'Станки', 'Соединения']);
  assert.deepEqual(groups.map(group => group.lessonIds.length), [6, 6, 17, 7, 10, 12, 13, 7]);
  assert.ok(!groups.find(group => group.id === 'hand-tools').lessonIds.includes('drill'));
  assert.ok(groups.find(group => group.id === 'power-tools').lessonIds.includes('drill'));
  assert.ok(groups.find(group => group.id === 'power-tools').lessonIds.includes('dowel-joiner'));
  assert.deepEqual(groups.flatMap(group => group.lessonIds).sort(), lessons.map(lesson => lesson.id).sort());
  assert.ok(groups.find(group => group.id === 'finishing').lessonIds.includes('glue'));
  assert.ok(groups.find(group => group.id === 'finishing').lessonIds.includes('adhesives'));
  assert.ok(groups.find(group => group.id === 'hand-tools').lessonIds.includes('clamps'));
  assert.ok(groups.find(group => group.id === 'finishing').lessonIds.includes('epoxy-slab'));
  assert.ok(groups.find(group => group.id === 'hand-tools').lessonIds.includes('sharpening'));
  assert.ok(groups.find(group => group.id === 'power-tools').lessonIds.includes('grinding-machines'));
  assert.ok(groups.find(group => group.id === 'machines').lessonIds.includes('drum-sander'));
  assert.ok(groups.find(group => group.id === 'basics').lessonIds.includes('woodwork-overview'));
  assert.ok(['tenoning-machine','combined-machines','sanding-machines'].every(id => groups.find(group => group.id === 'machines').lessonIds.includes(id)));
  assert.ok(['hand-planer','dust-extraction'].every(id => groups.find(group => group.id === 'power-tools').lessonIds.includes(id)));
  assert.equal(new Set(groups.flatMap(group => group.lessonIds)).size, 78);
  assert.equal(data('projects').length, 16);
  assert.ok(lessons.every(lesson => lessonInteractionsData.categories[lesson.category]));
  for (const interaction of Object.values(lessonInteractionsData.categories)) {
    assert.ok(interaction.checklist.length >= 3);
    assert.equal(interaction.quiz.length, 3);
    assert.ok(interaction.quiz.every(question => question.answers.length >= 3 && Number.isInteger(question.correctIndex)));
  }
  const lessonIds = new Set(lessons.map(lesson => lesson.id));
  assert.ok(data('projects').every(project => lessonIds.has(project.lessonId)));
  assert.ok(!data('projects').some(project => project.steps.length < 5 || project.steps.length > 8 || !project.time.endsWith(' ч')));
});

test('the two added projects have coherent sizes, cut lists and pencil illustrations', () => {
  assert.deepEqual(newProjectsData.map(project => project.id), ['end-grain-board','turned-vase']);
  const board = newProjectsData[0];
  assert.deepEqual([board.blueprint.width, board.blueprint.depth, board.blueprint.height], [400, 300, 30]);
  assert.equal(16 * 12, 192);
  assert.equal(96 * 2, 192);
  assert.ok(10 * 30 + 9 * 2 <= 400, 'ten 30 mm blocks with a 2 mm kerf fit each 400 mm blank');
  assert.equal(board.steps.length, 7);
  assert.ok(board.materials.some(item => item.includes('D3')));
  assert.ok(board.drawingImage.endsWith('.svg'));
  const vase = newProjectsData[1];
  assert.deepEqual([vase.blueprint.width, vase.blueprint.height, vase.blueprint.depth], [70, 200, 70]);
  assert.equal(vase.steps.length, 8);
  assert.ok(vase.blueprint.cutList.some(item => item.includes('Ø30')));
  assert.ok(vase.hint.includes('светодиодную свечу'));
  for (const project of newProjectsData) {
    const file = new URL(`../public${project.drawingImage}`, import.meta.url);
    assert.ok(readFileSync(file, 'utf8').includes('<svg'));
    assert.ok(project.drawingAlt && project.imagePrompt);
  }
});

test('all thirteen expanded projects open, add and remove plans without losing existing plans', () => {
  assert.equal(additionalProjects.length, 11);
  assert.equal(new Set(additionalProjects.map(project => project.id)).size, 11);
  const addedProjects = [...additionalProjects, ...newProjectsData];
  assert.equal(addedProjects.length, 13);
  assert.equal(new Set(addedProjects.map(project => project.level)).size, 3);
  const app = createAppHarness({ lessons:['bench'], projects:['shelf'] }, [], 'projects');
  for (const project of addedProjects) {
    app.find(`project-summary-${project.id}`).props.onClick();
    const modal = () => app.nodes().find(node => node.type === 'ProjectModal');
    assert.equal(modal().props.project.id, project.id);
    assert.equal(modal().props.planned, false);
    modal().props.onTogglePlan();
    assert.equal(modal().props.planned, true);
    app.find(`plan-open-${project.id}`).props.onClick();
    app.find(`plan-remove-${project.id}`).props.onClick();
    assert.equal(modal().props.planned, false);
    assert.ok(app.find('plan-open-shelf'));
    assert.ok(project.steps.length >= 7 && project.steps.length <= 8);
    assert.ok(project.steps.every(step => step.length > 45));
    assert.ok(project.requiredTools.length >= 3 && project.materials.length >= 3);
    assert.ok(project.blueprint.cutList.length >= 4 && project.blueprint.notes.length >= 3);
    for (const dimension of ['width','height','depth']) assert.ok(project.blueprint[dimension] > 0);
  }
});

test('every new project has a distinct accessible drawing and a mobile cut list', () => {
  const jsx = (type, props) => typeof type === 'function' ? type(props) : { type, props };
  const { ProjectBlueprint } = loadSource('../src/components/ProjectBlueprint.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../data/project-guides.json': { default:projectGuidesData },
    './project-blueprint.css': {},
  });
  const drawings = new Set();
  const starterProjects = ['shelf','box','birdhouse'].map(id => ({
    id, name:id, level:'Новичок', blueprint:projectGuidesData.fallbackBlueprints[id],
  }));
  const projects = [...starterProjects, ...additionalProjects, ...newProjectsData];
  for (const project of projects) {
    const nodes = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      nodes.push(node);
      visit(node.props.children);
    }
    visit(ProjectBlueprint({project}));
    const svg = nodes.find(node => node.type === 'svg');
    assert.equal(svg.props.role, 'img');
    for (const id of svg.props['aria-labelledby'].split(' ')) assert.ok(nodes.some(node => node.props.id === id));
    assert.equal(nodes.filter(node => node.type === 'li').length, project.blueprint.cutList.length + project.blueprint.notes.length);
    assert.ok(nodes.some(node => node.props.className === 'bp-dim-text'));
    drawings.add(JSON.stringify(nodes.filter(node => ['path','rect','circle'].includes(node.type))));
    assert.equal(ProjectBlueprint({project,compact:true}).props['data-testid'], `blueprint-compact-${project.id}`);
  }
  assert.equal(drawings.size, 16);
  for (const id of ['stool','storage-bench','table','bed']) {
    const project = projects.find(item => item.id === id);
    assert.ok(project, `Missing project blueprint: ${id}`);
    assert.ok(project.blueprint.width > 0 && project.blueprint.height > 0 && project.blueprint.depth > 0);
  }
});

test('project cut lists include material thickness, supports, fronts and hardware clearances', () => {
  const project = id => additionalProjects.find(item => item.id === id);
  const bed = project('bed');
  assert.equal(bed.blueprint.width, 1610 + 2 * 70);
  assert.equal(bed.blueprint.depth, 2010 + 2 * 70);
  assert.equal(252 + 18 + 80, 350);
  assert.ok(bed.blueprint.cutList.some(line => line.includes('252')));
  assert.ok(bed.blueprint.cutList.some(line => line.includes('16 шт.')));
  const dresser = project('dresser');
  assert.equal(dresser.blueprint.depth, 450 + 18);
  assert.equal(3 * 246 + 2 * 3 + 2 * 4, 832 - 80);
  assert.ok(dresser.blueprint.cutList.some(line => line.includes('796 × 246')));
  assert.ok(dresser.blueprint.cutList.some(line => line.includes('788 × 758')));
  const wardrobe = project('wardrobe');
  assert.equal(980, wardrobe.blueprint.width - 2 * 18 + 2 * 8);
  assert.equal(wardrobe.blueprint.depth, 550 + 18);
  assert.ok(wardrobe.blueprint.cutList.some(line => line.includes('988 × 1908')));
});

test('all 16 projects have consistent beginner instructions, drawings and hardware references', () => {
  assert.equal(fullProjectCatalog.length, 16);
  const projects = new Map(fullProjectCatalog.map(project => [project.id, project]));
  for (const project of fullProjectCatalog) {
    const blueprint = project.blueprint ?? projectGuidesData.fallbackBlueprints[project.id];
    assert.ok(project.steps.length >= 5 && project.steps.length <= 8, `${project.id} should fit the guided project format`);
    assert.ok(project.materials.length >= 3, `${project.id} should list its materials`);
    assert.ok(project.requiredTools.length >= 3, `${project.id} should name the required tools`);
    assert.ok(blueprint?.cutList?.length >= 4, `${project.id} should have a usable cut list`);
    assert.ok(blueprint?.notes?.length >= 3, `${project.id} should identify critical checks`);
  }

  const shelf = projects.get('shelf');
  assert.match(shelf.steps[1], /87, 191 и 295 мм/);
  assert.match(shelf.steps[4], /3 мм/);
  assert.match(projectGuidesData.fallbackBlueprints.shelf.notes.join(' '), /нагрузка не указана/);

  const box = projects.get('box');
  assert.match(box.steps.join(' '), /опорные рейки 10 × 10 × 176/);
  assert.equal(projectGuidesData.fallbackBlueprints.box.height, 92);
  assert.match(projectGuidesData.fallbackBlueprints.box.cutList.join(' '), /Шурупы 3,5 × 30 — 8 шт./);

  const birdhouse = projectGuidesData.fallbackBlueprints.birdhouse;
  assert.equal(birdhouse.depth, 160);
  assert.match(birdhouse.caption, /160 × 160/);
  assert.match(birdhouse.notes.join(' '), /220 мм/);

  const bed = projects.get('bed');
  assert.equal(bed.level, 'Продвинутый');
  assert.ok(bed.materials.some(item => item.includes('54 шурупа 4 × 30')));
  assert.match(bed.steps.join(' '), /попросите опытного мебельщика/);
  assert.match(bed.blueprint.cutList.join(' '), /4 × 30 — 54 шт./);

  const chair = projects.get('chair');
  assert.match(chair.steps.join(' '), /верхняя точка сместится примерно на 54 мм/);
  assert.match(chair.steps.join(' '), /четырьмя сухариками/);
  const armchair = projects.get('armchair');
  assert.match(armchair.steps.join(' '), /смещение около 129 мм/);
  assert.match(armchair.steps.join(' '), /к обеим опорам/);

  const door = projects.get('door');
  assert.match(door.materials.join(' '), /3 дверные петли/);
  assert.match(door.steps.join(' '), /подгоните его под фактическую коробку/);
  assert.match(projects.get('dresser').steps.join(' '), /подтвердите это в паспорте выбранной модели/);
  assert.match(projects.get('wardrobe').steps.join(' '), /1650 мм от пола и 280 мм/);

  const board = newProjectsData.find(project => project.id === 'end-grain-board');
  assert.match(board.materials.join(' '), /D3 само по себе/);
  assert.match(board.steps.join(' '), /обычный рейсмус/);
  const vase = newProjectsData.find(project => project.id === 'turned-vase');
  assert.match(vase.blueprint.notes.join(' '), /минимальная стенка — около 10 мм/);
});

test('new measurement and machine lessons combine levels, topics and instant search', () => {
  const measuring = createAppHarness({ lessons:['bench'], projects:[] }, [], 'lessons');
  measuring.find('filter-2').props.onClick();
  measuring.find('level-filter-2').props.onClick();
  const lessonCards = app => app.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row');
  assert.equal(lessonCards(measuring).length, 3);
  measuring.find('input-search').props.onChange({ target:{ value:'рейсмус' } });
  assert.deepEqual(lessonCards(measuring).map(node => node.props.id), ['lesson-measuring-gauge']);
  assert.equal(measuring.find('open-lesson-measuring-gauge').props.href, '/lessons/measuring-gauge');
  assert.equal(measuring.nodes().find(node => node.props['aria-label'] === 'Прогресс по урокам').props['aria-valuenow'], 1);
  const machines = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  machines.find('filter-7').props.onClick();
  machines.find('level-filter-2').props.onClick();
  assert.equal(lessonCards(machines).length, 6);
  machines.find('input-search').props.onChange({ target:{ value:'лобзик' } });
  assert.deepEqual(lessonCards(machines).map(node => node.props.id), ['lesson-scroll-saw']);
  for (const lesson of machineLessons) {
    const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
    app.find(`machine-open-${lesson.id}`).props.onClick();
    assert.equal(app.nodes().find(node => node.type === 'LessonModal').props.lesson.id, lesson.id);
    assert.equal(app.events.at(-1).data.source, 'equipment');
  }
  for (const lesson of [...measuringLessons, ...machineLessons]) {
    assert.ok(['Новичок','Средний','Продвинутый'].includes(lesson.level));
    assert.ok(lesson.steps.length >= 6 && lesson.steps.length <= 8);
    assert.ok(lesson.materials.length > 60 && lesson.safety.length > 80);
    assert.ok((lesson.mistakes ?? lesson.typicalMistakes).length >= 3);
  }
  for (const id of ['tenoning-machine','combined-machines','sanding-machines','hand-planer','dust-extraction']) {
    const summary = lessonCatalogData.find(lesson => lesson.id === id);
    const detail = lessonDetailsData[id];
    assert.ok(summary, `${id} should be in the searchable lesson catalog`);
    assert.ok(detail?.machineContent, `${id} should have its equipment content on the lesson page`);
    assert.ok(summary.typicalMistakes.length >= 2);
  }
  assert.ok(additionalFaq.every(item => ['Новичок','Средний','Продвинутый'].includes(item.level)));
});

test('the home page has one H1 and lesson groups render on their own route', () => {
  const app = createAppHarness();
  const headings = app.nodes().filter(node => node.type === 'h1');
  assert.equal(headings.length, 1);
  const text = node => typeof node === 'string' ? node : Array.isArray(node) ? node.map(text).join('') : node?.props ? text(node.props.children) : '';
  assert.equal(text(headings[0]), 'Школа столярного дела');
  const groups = app.nodes().filter(node => node.type === 'details' && node.props['data-testid']?.startsWith('lesson-group-'));
  assert.equal(groups.length, 0);
  const lessonsPage = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  const lessonGroups = lessonsPage.nodes().filter(node => node.type === 'details' && node.props['data-testid']?.startsWith('lesson-group-'));
  assert.equal(lessonGroups.length, 8);
  assert.deepEqual(lessonGroups.filter(group => group.props.open).map(group => group.props['data-testid']), ['lesson-group-basics']);
  assert.equal(lessonsPage.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row').length, 78);
  const knowledgePage = createAppHarness({ lessons: [], projects: [] }, [], 'knowledge');
  assert.equal(knowledgePage.nodes().filter(node => node.type === 'details' && node.props['data-testid']?.startsWith('faq-')).length, 22);
  const progress = app.nodes().find(node => node.props.role === 'progressbar');
  assert.equal(progress.props['aria-valuemax'], 78);
  assert.equal(progress.props['aria-valuenow'], 0);
});

test('all 78 lesson cards exist once in the eight closed/open groups and remain ordered', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  const nodes = app.nodes();
  const groups = nodes.filter(node => node.type === 'details' && node.props['data-testid']?.startsWith('lesson-group-'));
  const cards = nodes.filter(node => node.type === 'article' && node.props.className === 'lesson-row');
  const visit = (node, output = []) => {
    if (Array.isArray(node)) node.forEach(child => visit(child, output));
    else if (node?.props) { output.push(node); visit(node.props.children, output); }
    return output;
  };
  assert.equal(cards.length, 78);
  const cardIds = cards.map(card => card.props.id.replace(/^lesson-/, ''));
  assert.equal(new Set(cardIds).size, 78);
  assert.deepEqual([...cardIds].sort(), lessonCatalogData.map(lesson => lesson.id).sort());

  const groupRows = groups.map(group => {
    const panel = group.props.children.find(node => node?.props?.className === 'lesson-group-content');
    return visit(panel).filter(node => node.type === 'article' && node.props.className === 'lesson-row');
  });
  assert.deepEqual(groupRows.map(rows => rows.length), [6,6,17,7,10,12,13,7]);
  for (const rows of groupRows) {
    const numbers = rows.map(row => Number(row.props.children.find(node => node?.props?.className === 'lesson-num').props.children));
    assert.deepEqual(numbers, rows.map((_, index) => index + 1), 'lesson numbering restarts within each group');
  }
  const powerRows = groupRows[5].map(row => row.props.id.replace(/^lesson-/, ''));
  assert.deepEqual(powerRows, ['drill','driver','jigsaw','circular-saw','router','dowel-joiner','random-orbit','grinding-machines','pneumatic-fasteners','corded-vs-cordless','hand-planer','dust-extraction']);
});

test('pre-rendered pages hydrate from deterministic defaults before local browser data is restored', () => {
  const entry = readFileSync(new URL('../src/main.tsx', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  assert.match(entry, /hydrateRoot\(/);
  assert.doesNotMatch(entry, /createRoot\(/);
  assert.match(app, /const \[preferencesLoaded, setPreferencesLoaded\] = useState\(false\)/);
  assert.match(app, /setProgress\(readProgress\(\)\)/);
  assert.match(app, /if \(!preferencesLoaded\) return/);
  assert.match(materialPage, /setProgress\(readProgress\(\)\)/);
  assert.doesNotMatch(app, /Math\.random\(\)/);
});

test('level metadata matches each card and combines instantly with topic and search', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  const cards = () => app.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row');
  const text = node => typeof node === 'string' || typeof node === 'number' ? String(node) : Array.isArray(node) ? node.map(text).join('') : node?.props ? text(node.props.children) : '';
  const levelFor = lesson => {
    if (['Новичок','Средний','Продвинутый'].includes(lesson.level)) return lesson.level;
    const position = lessonCatalogData.findIndex(candidate => candidate.id === lesson.id) + 1;
    return position <= 14 ? 'Новичок' : position <= 22 ? 'Средний' : 'Продвинутый';
  };
  const cardMetadata = card => text(card.props.children.find(node => node?.props?.className === 'lesson-row-meta').props.children);
  assert.equal(cards().length, lessonCatalogData.length);
  for (const card of cards()) {
    const lesson = lessonCatalogData.find(item => `lesson-${item.id}` === card.props.id);
    assert.ok(lesson);
    const durationLabel = lesson.id === 'workshop_setup_guide'
      ? '13 разделов · 5–10 минут каждый'
      : `≈${lesson.duration}`;
    assert.equal(cardMetadata(card), `${lesson.category} · ${levelFor(lesson)} · ${durationLabel}`);
  }
  app.find('level-filter-1').props.onClick();
  assert.equal(cards().length, 33);
  assert.ok(cards().every(card => cardMetadata(card).includes('Новичок')));
  app.find('filter-6').props.onClick();
  assert.equal(cards().length, 3);
  app.find('input-search').props.onChange({ target: { value: 'Дрель' } });
  assert.equal(cards().length, 1);
  app.find('input-search').props.onChange({ target: { value: 'Фрезер' } });
  assert.equal(cards().length, 0);
});

test('the knowledge library uses accessible article accordions, headings and bullet lists', () => {
  const toggles = [];
  const events = [];
  const jsx = (type, props) => typeof type === 'function' ? type(props) : { type, props };
  const { KnowledgeLibrary } = loadSource('../src/components/KnowledgeLibrary.tsx', {
    react: { useState: initial => [initial, value => toggles.push(value)] },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    'lucide-react': { ChevronDown: 'ChevronDown' },
    '../lib/analytics': { trackEvent: (name, data) => events.push({ name, data }) },
    './GlossarySection': { GlossarySection:'GlossarySection' },
  });
  const nodes = [];
  function visit(node) {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node?.props) return;
    nodes.push(node);
    visit(node.props.children);
  }
  visit(KnowledgeLibrary());
  assert.deepEqual(nodes.filter(node => node.type === 'h2').map(node => node.props.children), [
    'Библиотека знаний', 'История ремесла', 'От бревна к доске',
    'Свойства и пороки древесины', 'Ручные инструменты подробнее',
  ]);
  assert.equal(nodes.filter(node => node.type === 'h3').length, 13);
  assert.equal(nodes.filter(node => node.type === 'li').length, 12);
  const articles = nodes.filter(node => node.type === 'details');
  assert.equal(articles.length, 4);
  assert.deepEqual(articles.map(node => node.props.open), [true, false, false, false]);
  for (const summary of nodes.filter(node => node.type === 'summary')) {
    assert.equal(typeof summary.props['aria-expanded'], 'boolean');
    assert.ok(nodes.some(node => node.props.id === summary.props['aria-controls']));
  }
  articles[0].props.onToggle({ currentTarget: { open: false } });
  assert.deepEqual(toggles, [false]);
  assert.equal(events.length, 0);
  const summaries = nodes.filter(node => node.type === 'summary');
  summaries[0].props.onClick();
  assert.equal(events.length, 0);
  summaries[1].props.onClick();
  assert.deepEqual(JSON.parse(JSON.stringify(events)), [{ name:'knowledge_article_opened', data:{ article_id:'timber' } }]);
  assert.ok(!nodes.some(node => node.props.role === 'progressbar' || node.type === 'button'));
});

test('lesson group openings and master note changes count only user actions', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  const group = () => app.find('lesson-group-joints');
  const summary = () => group().props.children.find(node => node?.type === 'summary');
  assert.equal(app.events.length, 0);
  summary().props.onClick();
  group().props.onToggle({ currentTarget: { open:true } });
  summary().props.onClick();
  group().props.onToggle({ currentTarget: { open:false } });
  assert.deepEqual(JSON.parse(JSON.stringify(app.events)), [{ name:'lesson_group_opened', data:{ group_id:'joints' } }]);
  const home = createAppHarness();
  home.find('button-note-next').props.onClick();
  home.find('button-note-previous').props.onClick();
  const notes = home.events.filter(event => event.name === 'master_note_changed');
  assert.equal(notes.length, 2);
  assert.equal(notes[0].data.direction, 'next');
  assert.equal(notes[1].data.direction, 'previous');
  assert.equal(notes[1].data.note_number, (notes[0].data.note_number + 2) % 4 + 1);
  assert.ok(notes.every(event => event.data.note_number >= 1 && event.data.note_number <= 4));
});

test('the three catalogs have separate routes and do not render each other on the home page', () => {
  const homeNodes = createAppHarness().nodes();
  assert.ok(!homeNodes.some(node => node.type === 'KnowledgeLibrary'));
  assert.ok(!homeNodes.some(node => node.props.id === 'projects'));
  for (const path of ['/lessons','/projects','/knowledge']) {
    assert.ok(homeNodes.some(node => node.type === 'a' && node.props.href === path));
  }
  const lessonsPage = createAppHarness({ lessons: [], projects: [] }, [], 'lessons').nodes();
  const projectsPage = createAppHarness({ lessons: [], projects: [] }, [], 'projects').nodes();
  const knowledgePage = createAppHarness({ lessons: [], projects: [] }, [], 'knowledge').nodes();
  assert.ok(lessonsPage.some(node => node.props.id === 'lessons'));
  assert.ok(!lessonsPage.some(node => node.props.id === 'projects'));
  assert.ok(projectsPage.some(node => node.props.id === 'projects'));
  assert.ok(!projectsPage.some(node => node.type === 'KnowledgeLibrary'));
  assert.ok(knowledgePage.some(node => node.type === 'KnowledgeLibrary'));
  assert.ok(!knowledgePage.some(node => node.props.id === 'projects'));
});

test('primary navigation has four clear destinations and four illustrated lesson previews', () => {
  const app = createAppHarness();
  const nodes = app.nodes();
  const desktopNav = nodes.find(node => node.type === 'nav' && node.props['aria-label'] === 'Главная навигация');
  const primaryDestinations = desktopNav.props.children.filter(node => node?.type === 'a');
  assert.equal(primaryDestinations.length, 4);
  assert.equal(primaryDestinations.map(node => node.props.children).join('|'), 'Уроки|Проекты|База знаний|Контакты');
  for (const testId of [
    'nav-link-lessons','nav-link-projects','nav-link-knowledge','nav-link-contact','topbar-search-link',
  ]) assert.ok(nodes.some(node => node.props['data-testid'] === testId), `Missing navigation destination ${testId}`);
  assert.equal(nodes.find(node => node.props['data-testid'] === 'topbar-search-link').props.href, '/#global-search');
  assert.equal(nodes.filter(node => node.props['data-testid'] === 'home-lesson-progress').length, 1);
  assert.ok(nodes.some(node => node.type === 'a' && node.props.href === 'mailto:contact@example.invalid'));
  assert.equal(nodes.find(node => node.props['data-testid'] === 'nav-link-lessons').props.href, '/lessons');
  assert.equal(nodes.find(node => node.props['data-testid'] === 'nav-link-projects').props.href, '/projects');
  assert.equal(nodes.find(node => node.props['data-testid'] === 'nav-link-knowledge').props.href, '/knowledge');
  assert.equal(nodes.find(node => node.props['data-testid'] === 'nav-link-contact').props.href, '/knowledge#feedback');

  const cards = nodes.filter(node => node.type === 'article' && /^quick-start-card-/.test(node.props['data-testid'] ?? ''));
  assert.equal(cards.length, 4);
  for (const card of cards) {
    const image = card.props.children.find(node => node.type === 'img');
    const heading = card.props.children.find(node => node.type === 'h3');
    const description = card.props.children.find(node => node.type === 'p');
    const action = card.props.children.find(node => node.type === 'a');
    assert.ok(image.props.alt);
    assert.equal(image.props.loading, 'lazy');
    assert.ok(heading.props.children);
    assert.ok(description.props.children.split(/[.!?]+/).filter(sentence => sentence.trim()).length >= 2);
    assert.equal(action.props.children[0].props.children, 'Начать урок');
    assert.match(action.props.href, /^\/lessons\/[a-z0-9_-]+$/);
  }

  app.find('button-menu').props.onClick();
  const mobileNodes = app.nodes();
  const mobileNav = mobileNodes.find(node => node.type === 'nav' && node.props['aria-label'] === 'Мобильная навигация');
  assert.equal(mobileNav.props.children.filter(node => node?.type === 'a').length, 4);
  assert.ok(mobileNodes.some(node => node.props['data-testid'] === 'mobile-nav-contact'));
  assert.ok(mobileNodes.some(node => node.props['data-testid'] === 'topbar-search-link'));
  assert.ok(!mobileNodes.some(node => node.props['data-testid'] === 'mobile-nav-global-search'));
  assert.equal(mobileNodes.find(node => node.props['data-testid'] === 'mobile-nav-projects').props.href, '/projects');
  app.find('mobile-nav-lessons').props.onClick();
  assert.ok(!app.nodes().some(node => node.type === 'nav' && node.props['aria-label'] === 'Мобильная навигация'));
});

test('homepage includes real project previews, mistake guides and practical tools', () => {
  const nodes = createAppHarness().nodes();
  const anchors = nodes.filter(node => node.type === 'a');
  assert.equal(nodes.find(node => node.props.id === 'home-practical')?.type, 'section');
  assert.equal(nodes.find(node => node.props.id === 'inspiration')?.type, 'section');
  assert.equal(nodes.find(node => node.props.id === 'home-beginner-mistakes')?.type, 'section');
  assert.equal(nodes.filter(node => /^home-inspiration-/.test(node.props['data-testid'] ?? '')).length, 6);
  assert.equal(nodes.filter(node => /^home-mistake-/.test(node.props['data-testid'] ?? '')).length, 3);
  assert.ok(anchors.some(node => node.props.href === '/projects#project-shelf'));
  assert.ok(anchors.some(node => node.props.href === '/knowledge#beginner-mistakes'));
  for (const id of ['shelf','box','birdhouse','stool','storage-bench','table']) {
    const illustration = projectProductIllustrationsData[id];
    const bytes = readFileSync(new URL(`../public${illustration.src}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
  }
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.match(css, /\.topbar\s*\{[^}]*position:sticky/);
  assert.match(css, /\.quick-start-image/);
  assert.match(css, /@media \(max-width:680px\)[\s\S]*\.home-practical-grid[\s\S]*grid-template-columns:1fr/);
});

test('connection lessons filter together, open and keep read progress alongside earlier lessons', () => {
  const app = createAppHarness({ lessons: ['bench', 'joint-butt'], projects: ['shelf'] }, [], 'lessons');
  app.find('lesson-group-joints').props.onToggle({ currentTarget:{ open:true } });
  const readingProgress = () => app.nodes().find(node => node.props['aria-label'] === 'Прочитано уроков о соединениях');
  assert.equal(readingProgress().props['aria-valuenow'], 1);
  assert.equal(readingProgress().props['aria-valuemax'], 7);
  app.find('filter-8').props.onClick();
  assert.equal(app.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row').length, 8);
  app.find('level-filter-3').props.onClick();
  app.find('duration-filter-1').props.onClick();
  app.find('input-search').props.onChange({ target: { value: 'ласточкин' } });
  assert.equal(app.nodes().filter(node => node.type === 'article' && node.props.className === 'lesson-row').length, 1);
  assert.equal(app.find('open-lesson-joint-dovetail').props.href, '/lessons/joint-dovetail');
  assert.equal(readingProgress().props['aria-valuenow'], 1);
  const overallProgress = app.nodes().find(node => node.props['aria-label'] === 'Прогресс по урокам');
  assert.equal(overallProgress.props['aria-valuenow'], 2);
  assert.equal(overallProgress.props['aria-valuemax'], 78);
});

test('connection content has all blocks and keeps the dovetail lesson an overview', () => {
  const jsx = (type, props) => ({ type, props });
  const { ConnectionLessonContent } = loadSource('../src/components/ConnectionLessonContent.tsx', {
    'react/jsx-runtime': { jsx, jsxs: jsx },
    './LessonStudyTools': { LessonTopicIllustration: props => jsx('LessonTopicIllustration', props) },
  });
  function nodes(root) {
    const result = [];
    function visit(node) {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node?.props) return;
      result.push(node);
      visit(node.props.children);
    }
    visit(root);
    return result;
  }
  for (const lesson of connectionLessons) {
    const content = nodes(ConnectionLessonContent({ lesson }));
    assert.deepEqual(content.filter(node => node.type === 'h3').map(node => node.props.children), [
      'Суть', 'Когда использовать', lesson.manualSteps ? 'Как сделать вручную' : 'Как сделать', 'Учтите',
    ]);
    assert.equal(content.filter(node => node.type === 'li').length, lesson.steps.length);
    assert.ok(content.some(node => node.props.children === lesson.safety));
  }
  assert.equal(connectionLessons[6].steps.length, 0);
  assert.ok(connectionLessons[6].safety.includes('потренируйтесь на обрезках или под руководством мастера'));
  const { JoineryComparison } = loadSource('../src/components/JoineryComparison.tsx', {
    react: { lazy:() => 'LazyJoineryViewer', Suspense:'Suspense', useState:initial => [initial,()=>{}] },
    'react/jsx-runtime': { jsx, jsxs: jsx },
    './JoinerySketch': { JoinerySketch:'JoinerySketch' },
  });
  const comparison = nodes(JoineryComparison());
  assert.equal(comparison.filter(node => node.type === 'tr').length, 8);
  assert.equal(comparison.filter(node => node.props.scope === 'col').length, 6);
  assert.equal(comparison.filter(node => node.type === 'JoinerySketch' && node.props.instance === 'table').length, 7);
  assert.equal(comparison.filter(node => node.type === 'JoinerySketch' && node.props.instance === 'mobile').length, 7);
  assert.ok(comparison.some(node => node.props.tabIndex === 0));
});

test('lesson cards have capitalized summaries and a single overall progress counter', () => {
  const app = createAppHarness({ lessons: [], projects: [] }, [], 'lessons');
  const nodes = app.nodes();
  const text = node => typeof node === 'string' || typeof node === 'number' ? String(node) : Array.isArray(node) ? node.map(text).join('') : node?.props ? text(node.props.children) : '';
  for (const card of nodes.filter(node => node.type === 'article' && node.props.className === 'lesson-row')) {
    const content = card.props.children.find(node => node?.props?.className === 'lesson-title-content');
    const summary = content.props.children.find(node => node.type === 'p').props.children;
    assert.match(summary, /^[А-ЯЁ]/);
    assert.ok(!content.props.children.some(node => node?.props?.className === 'lesson-history'));
    const rowMeta = card.props.children.find(node => node?.props?.className === 'lesson-row-meta');
    const details = rowMeta.props.children;
    assert.equal(details.props.className, 'lesson-meta-line');
    assert.ok(![].concat(details.props.children ?? []).some(node => node?.type === 'time'), 'Publication dates are not shown in the catalog');
    const heading = content.props.children.find(node => node.type === 'h3');
    const titleLink = [].concat(heading.props.children).find(node => node?.type === 'a');
    assert.ok(titleLink);
    assert.match(titleLink.props.href, /^\/lessons\/[a-z0-9_-]+$/);
  }
  assert.equal(nodes.filter(node => node.type === 'time' || node.props.className === 'lesson-published').length, 0);
  const lessonProgress = nodes.find(node => node.props['data-testid'] === 'catalog-lesson-progress');
  assert.ok(lessonProgress);
  assert.equal(text(lessonProgress.props.children), '0 из 78уроков пройдено');
  assert.ok(nodes.some(node => node.props.id === 'library'));
  assert.ok(createAppHarness().nodes().some(node => node.type === 'a' && node.props.href === '/lessons/bench' && text(node).startsWith('Начать с первого урока')));
  assert.ok(nodes.filter(node => node.type === 'img').every(node => node.props.alt && (node.props.fetchPriority === 'high' ? node.props.loading === 'eager' : node.props.loading === 'lazy') && Number(node.props.width) > 0 && Number(node.props.height) > 0));
  const robots = readFileSync(new URL('../public/robots.txt', import.meta.url), 'utf8');
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, /^Sitemap: https:\/\/woodcraft-academy--vladislavb5\.replit\.app\/sitemap\.xml$/m);
  const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, 101);
  for (const path of ['/lessons</loc>','/projects</loc>','/knowledge</loc>','/growth</loc>']) assert.ok(sitemap.includes(path));
  assert.ok(sitemap.includes('/lessons/dowel-joiner'));
  assert.ok(sitemap.includes('/lessons/adhesives'));
  assert.ok(sitemap.includes('/lessons/clamps'));
  assert.ok(sitemap.includes('/lessons/epoxy-slab'));
  assert.ok(sitemap.includes('/lessons/sharpening'));
  assert.ok(sitemap.includes('/lessons/grinding-machines'));
  assert.ok(sitemap.includes('/lessons/drum-sander'));
  assert.ok(sitemap.includes('/lessons/woodwork-overview'));
  for (const id of ['tenoning-machine','combined-machines','sanding-machines','hand-planer','dust-extraction']) {
    assert.ok(sitemap.includes(`/lessons/${id}</loc>`));
  }
  assert.ok(sitemap.includes('<loc>https://woodcraft-academy--vladislavb5.replit.app/lessons/chisels</loc>'));
  assert.ok(sitemap.includes('<loc>https://woodcraft-academy--vladislavb5.replit.app/statistics</loc>'));
  assert.ok(sitemap.includes('<loc>https://woodcraft-academy--vladislavb5.replit.app/</loc>'));
  for (const id of Object.keys(materialLinks.lessonLinks)) assert.ok(sitemap.includes(`/lessons/${id}</loc>`));
  for (const id of Object.keys(materialLinks.projectLinks)) assert.ok(sitemap.includes(`/projects/${id}</loc>`));
  assert.doesNotMatch(sitemap, /<lastmod>/);
});

test('the statistics page is reachable from the homepage footer', () => {
  const nodes = createAppHarness().nodes();
  assert.ok(nodes.some(node => node.type === 'a'
    && node.props.href === '/statistics'
    && node.props['data-testid'] === 'statistics-footer-link'));
});
