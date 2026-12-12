import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const projectGuides = JSON.parse(readFileSync(new URL('../src/data/project-guides.json', import.meta.url), 'utf8'));
const projectProductIllustrations = JSON.parse(readFileSync(new URL('../src/data/project-product-illustrations.json', import.meta.url), 'utf8'));
const newProjects = JSON.parse(readFileSync(new URL('../src/data/new-projects.json', import.meta.url), 'utf8'));
const woodworkProducts = JSON.parse(readFileSync(new URL('../src/data/woodwork-products.json', import.meta.url), 'utf8'));
const woodSpeciesCatalog = JSON.parse(readFileSync(new URL('../src/data/wood-species.json', import.meta.url), 'utf8'));
const lessonInteractions = JSON.parse(readFileSync(new URL('../src/data/lesson-interactions.json', import.meta.url), 'utf8'));
const restorationLessons = JSON.parse(readFileSync(new URL('../src/data/restoration-lessons.json', import.meta.url), 'utf8'));
const restorationCrossReferences = JSON.parse(readFileSync(new URL('../src/data/restoration-cross-references.json', import.meta.url), 'utf8'));
const lessonContentSections = JSON.parse(readFileSync(new URL('../src/data/lesson-content-sections.json', import.meta.url), 'utf8'));
const lessonQuestionBank = JSON.parse(readFileSync(new URL('../src/data/lesson-questions.json', import.meta.url), 'utf8'));
const glossarySource = readFileSync(new URL('../src/data/glossary.ts', import.meta.url), 'utf8');
const glossaryCompiled = ts.transpileModule(glossarySource, {
  compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020 },
}).outputText;
const glossaryExports = {};
runInNewContext(glossaryCompiled, { exports:glossaryExports });
const glossaryGroups = glossaryExports.glossaryGroups;
const glossaryTerms = glossaryExports.glossaryTerms;
const offcutSource = readFileSync(new URL('../src/data/offcutExercises.ts', import.meta.url), 'utf8');
const offcutCompiled = ts.transpileModule(offcutSource, {
  compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020 },
}).outputText;
const offcutExports = {};
runInNewContext(offcutCompiled, { exports:offcutExports });
const offcutExercises = offcutExports.offcutExercises;
const roadmapQuizSource = readFileSync(new URL('../src/data/roadmapQuiz.ts', import.meta.url), 'utf8');
const roadmapQuizCompiled = ts.transpileModule(roadmapQuizSource, {
  compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020 },
}).outputText;
const roadmapQuizExports = {};
runInNewContext(roadmapQuizCompiled, { exports:roadmapQuizExports });
const pickerSource = readFileSync(new URL('../src/components/MaterialPickers.tsx', import.meta.url), 'utf8');
const pickerCompiled = ts.transpileModule(pickerSource, {
  compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020, jsx:ts.JsxEmit.ReactJSX },
}).outputText;
const pickerExports = {};
runInNewContext(pickerCompiled, {
  exports:pickerExports,
  require(name) {
    if (name === 'react') return { useMemo:callback => callback(), useState:initial => [initial, () => {}] };
    if (name === 'react/jsx-runtime') return { jsx:() => null, jsxs:() => null };
    if (name === '../data/wood-species.json') return { default:JSON.parse(readFileSync(new URL('../src/data/wood-species.json', import.meta.url), 'utf8')) };
    if (name === '../lib/materialRoutes') return { lessonPath:id => `/lessons/${id}` };
    if (name === './material-pickers.css') return {};
    throw new Error(`Unexpected import ${name}`);
  },
});
const lessonHistoryIllustrations = JSON.parse(readFileSync(new URL('../src/data/lesson-history-illustrations.json', import.meta.url), 'utf8'));
const lessonToolIllustrations = JSON.parse(readFileSync(new URL('../src/data/lesson-tool-illustrations.json', import.meta.url), 'utf8'));
const joineryIllustrations = JSON.parse(readFileSync(new URL('../src/data/joinery-illustrations.json', import.meta.url), 'utf8'));
const safetyInfographic = JSON.parse(readFileSync(new URL('../src/data/safety-infographic.json', import.meta.url), 'utf8'));
const lessonCatalog = JSON.parse(readFileSync(new URL('../src/data/lesson-catalog.json', import.meta.url), 'utf8'));
const workshopSetupLessons = JSON.parse(readFileSync(new URL('../src/data/workshop-setup-lessons.json', import.meta.url), 'utf8'));
const machineEquipmentLessons = JSON.parse(readFileSync(new URL('../src/data/machine-equipment-lessons.json', import.meta.url), 'utf8'));
const manualToolLessons = JSON.parse(readFileSync(new URL('../src/data/manual-tool-lessons.json', import.meta.url), 'utf8'));
const lessonTypes = JSON.parse(readFileSync(new URL('../src/data/lesson-types.json', import.meta.url), 'utf8'));
const projectCatalog = JSON.parse(readFileSync(new URL('../src/data/project-catalog.json', import.meta.url), 'utf8'));
const projectWoodSpecies = JSON.parse(readFileSync(new URL('../src/data/project-wood-species.json', import.meta.url), 'utf8'));
const lessonDetails = JSON.parse(readFileSync(new URL('../src/data/lesson-details.json', import.meta.url), 'utf8'));
const projectDetails = JSON.parse(readFileSync(new URL('../src/data/project-details.json', import.meta.url), 'utf8'));

test('homepage uses a compact responsive, eagerly prioritized hero image', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  const mobileImageBytes = statSync(new URL('../public/workshop-bench-400.webp', import.meta.url)).size;
  const tabletImageBytes = statSync(new URL('../public/workshop-bench-640.webp', import.meta.url)).size;
  assert.match(app, /srcSet="\/workshop-bench-400\.webp 400w, \/workshop-bench-640\.webp 640w, \/workshop-bench\.webp 1024w"/);
  assert.match(app, /loading="eager"[\s\S]{0,80}fetchPriority="high"/);
  assert.match(css, /\.hero h1 \{font-size:clamp\(38px,11vw,48px\);line-height:1\.02/);
  assert.ok(mobileImageBytes < 25_000, `400px hero image is ${mobileImageBytes} bytes`);
  assert.ok(tabletImageBytes < 45_000, `640px hero image is ${tabletImageBytes} bytes`);
});

test('lesson and project details stay out of the initial app module', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const lessonModal = readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8');
  const projectModal = readFileSync(new URL('../src/components/ProjectModal.tsx', import.meta.url), 'utf8');
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  assert.match(app, /lesson-catalog\.json/);
  assert.match(app, /project-catalog\.json/);
  assert.doesNotMatch(app, /lesson-details\.json|project-details\.json/);
  assert.match(lessonModal, /lesson-details\.json/);
  assert.match(projectModal, /project-details\.json/);
  assert.match(materialPage, /lesson-details\.json/);
  assert.match(materialPage, /project-details\.json/);
  assert.equal(lessonCatalog.length, 78);
  assert.equal(projectCatalog.length, 16);
  assert.ok(lessonCatalog.filter(lesson => lesson.id !== 'cnc-machines').every(lesson => Array.isArray(lesson.typicalMistakes)
    && lesson.typicalMistakes.length >= 2 && lesson.typicalMistakes.length <= 3));
  assert.equal(lessonCatalog.find(lesson => lesson.id === 'cnc-machines')?.typicalMistakes.length, 3);
  assert.ok(lessonCatalog.every(lesson => !('steps' in lesson) && !('intro' in lesson)));
  assert.ok(projectCatalog.every(project => !('materials' in project) && !('steps' in project)));
  assert.deepEqual(Object.keys(lessonDetails).sort(), lessonCatalog.map(lesson => lesson.id).sort());
  assert.deepEqual(Object.keys(projectDetails).sort(), projectCatalog.map(project => project.id).sort());
});

test('the workshop setup guide has thirteen linked sections, three diagrams and a persistent route checklist', () => {
  assert.equal(workshopSetupLessons.length, 1);
  assert.equal(workshopSetupLessons[0].id, 'workshop_setup_guide');
  const guideSummary = lessonCatalog.find(lesson => lesson.id === 'workshop_setup_guide');
  assert.equal(guideSummary.category, 'Мастерская');
  assert.equal(guideSummary.title, 'Мастерская столяра: от уголка в гараже до цеха');
  assert.equal(lessonDetails.workshop_setup_guide.workshopGuide.history, workshopSetupLessons[0].content.history);

  const react = {
    useState: initial => [typeof initial === 'function' ? initial() : initial, () => {}],
    useEffect: () => {},
  };
  const icons = new Proxy({}, { get: (_, name) => name });
  const dependencies = {
    react,
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': icons,
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    './ChecklistPrintButton': { ChecklistPrintButton:'ChecklistPrintButton' },
    './workshop-setup-guide.css': {},
  };
  const { WorkshopSetupGuideArticle } = loadTsx('../src/components/WorkshopSetupGuide.tsx', dependencies);
  const content = lessonDetails.workshop_setup_guide.workshopGuide;
  const renderFlatten = (node, result = []) => {
    if (Array.isArray(node)) return node.forEach(child => renderFlatten(child, result)), result;
    if (!node?.props) return result;
    if (typeof node.type === 'function') return renderFlatten(node.type(node.props), result);
    result.push(node);
    return renderFlatten(node.props.children, result);
  };
  const nodes = renderFlatten(WorkshopSetupGuideArticle({ content, completed:false, onCompleteStage:() => {} }));
  assert.ok(nodes.some(node => node.type === 'nav' && node.props['aria-label'] === 'Оглавление руководства'));
  const toc = nodes.find(node => node.type === 'nav' && node.props['aria-label'] === 'Оглавление руководства');
  const tocLinks = flatten(toc).filter(node => node.type === 'a' && node.props.href?.startsWith('#guide-'));
  assert.equal(tocLinks.length, 13);
  const sectionIds = ['guide-history','guide-zones','guide-lighting','guide-electrical','guide-dust','guide-workbench','guide-storage','guide-winter','guide-equipment','guide-safety','guide-mistakes','guide-checklist','guide-next'];
  for (const id of sectionIds) {
    assert.ok(nodes.some(node => node.props.id === id), `Missing article section ${id}`);
    assert.ok(tocLinks.some(link => link.props.href === `#${id}`), `Missing TOC link ${id}`);
  }
  assert.equal(nodes.filter(node => node.type === 'h2').length, 13);
  assert.equal(nodes.filter(node => node.type === 'svg' && node.props.role === 'img').length, 3);
  assert.equal(nodes.filter(node => node.type === 'input' && node.props.type === 'checkbox').length, 10);
  assert.ok(nodes.some(node => node.props['data-testid'] === 'guide-checklist-9'));
  assert.ok(!nodes.some(node => node.props['data-testid'] === 'guide-complete-stage'), 'The route-completion button stays hidden until every item is checked.');
  assert.ok(nodes.some(node => node.props.role === 'progressbar' && node.props['aria-valuemax'] === 10 && node.props['aria-valuenow'] === 0));
  assert.ok(nodes.some(node => node.type === 'table' && node.props.className === 'workshop-guide-budget-table'));
  const firstStageBadges = nodes.find(node => node.props.className === 'workshop-guide-stage-badges');
  assert.deepEqual(flatten(firstStageBadges).filter(node => node.type === 'small').map(node => node.props.children), ['Срок', 'Бюджет']);
  assert.equal(firstStageBadges.props.children[0].props['aria-label'], 'Срок: месяц 1');
  assert.equal(firstStageBadges.props.children[1].props['aria-label'], 'Бюджет: 25 000–60 000 ₽');
  const hrefs = nodes.filter(node => node.type === 'a').map(node => node.props.href);
  for (const href of ['/lessons/dust-extraction','/knowledge#dust-extraction','/knowledge#faq-dust','/lessons/grain','/knowledge#finishes','/lessons/bench','/projects/storage-bench','/lessons#machines']) {
    assert.ok(hrefs.includes(href), `Missing contextual guide link ${href}`);
  }
  assert.equal(content.checklist.length, 10);
  assert.equal(content.equipmentLadder.stages[4].title, 'Станочная база');
  assert.equal(content.equipmentLadder.stages[4].period, 'когда проекты требуют');
  assert.equal(content.budgetAdvice.goals.length, 5);
  assert.doesNotMatch(content.electrical.description, /квалифицированным электриком/i);
  assert.doesNotMatch(JSON.stringify(content.electrical), /квалифицированным электриком/i);
  assert.match(content.electrical.tips.join(' '), /проектом электрики/);
  assert.doesNotMatch(content.electrical.description, /220\s*В|380\s*В|\bмА\b|сечени[ея]/i);
  assert.equal(content.zones.list[2].details.includes('костяшки пальцев опущенной руки'), true);
  assert.equal(content.workbench.tips.some(tip => tip.includes('костяшки пальцев опущенной руки')), false);
  assert.doesNotMatch(JSON.stringify(content), /ящикаҳ/);
  assert.ok(content.typicalMistakes.every(item => item.solution.startsWith('Вместо этого:')));

  const storedChecklist = new Map([['masterskaya-workshop-setup-checklist-v1', JSON.stringify(Array(10).fill(true))]]);
  const { WorkshopSetupGuideArticle: completedGuide } = loadTsx('../src/components/WorkshopSetupGuide.tsx', dependencies, {
    window: { localStorage: { getItem:key => storedChecklist.get(key) ?? null, setItem:(key,value) => storedChecklist.set(key,value) } },
  });
  let stageCompletions = 0;
  const completedNodes = renderFlatten(completedGuide({ content, completed:false, onCompleteStage:() => stageCompletions++ }));
  const completionButton = completedNodes.find(node => node.props['data-testid'] === 'guide-complete-stage');
  assert.ok(completionButton);
  assert.equal(completedNodes.find(node => node.props.role === 'progressbar').props['aria-valuenow'], 10);
  completionButton.props.onClick();
  assert.equal(stageCompletions, 1);

  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const lessonModal = readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8');
  const roadmap = readFileSync(new URL('../src/components/WorkshopRoadmap.tsx', import.meta.url), 'utf8');
  const benchPage = readFileSync(new URL('../src/components/WorkshopSetupGuide.tsx', import.meta.url), 'utf8');
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  const statisticsPage = readFileSync(new URL('../src/pages/StatisticsPage.tsx', import.meta.url), 'utf8');
  const siteConfig = readFileSync(new URL('../src/lib/siteConfig.ts', import.meta.url), 'utf8');
  assert.match(app, /filters = \[[^\]]*'Мастерская'/);
  assert.match(app, /lessonIds:\['workshop_setup_guide','bench'/);
  assert.match(app, /group\.lessonIds\.indexOf\(a\.id\) - group\.lessonIds\.indexOf\(b\.id\)/);
  assert.doesNotMatch(app, /workshop-guide-promo/);
  assert.match(app, /GlobalSearch value=\{query\}/);
  assert.match(app, /topbar-search-link/);
  assert.doesNotMatch(app, /nav-link-global-search|mobile-nav-global-search/);
  assert.match(materialPage, /href="\/#global-search".*topbar-search-link/);
  assert.match(materialPage, /href=\{`mailto:\$\{CONTACT_EMAIL\}`\}/);
  assert.match(statisticsPage, /href="\/#global-search".*topbar-search-link/);
  assert.match(statisticsPage, /href=\{`mailto:\$\{CONTACT_EMAIL\}`\}/);
  assert.match(siteConfig, /CONTACT_EMAIL = 'tsf@chvladisl\.ru'/);
  assert.equal([...benchPage.matchAll(/квалифицированному электрику/g)].length, 1);
  assert.match(app, /lessonPairIds/);
  assert.match(app, /section-jumps/);
  assert.match(app, /home-lesson-progress/);
  assert.match(app, /back-to-top/);
  assert.match(app, /13 разделов · 5–10 минут каждый/);
  assert.match(app, /lessonPath\(lesson\.id\)/);
  assert.equal(workshopSetupLessons[0].content.checklist.length, 10);
  assert.match(workshopSetupLessons[0].content.safety.join(' '), /закрытой металлической таре/);
  assert.match(app, /Руководство по мастерской/);
  assert.match(app, /lesson-guide-badge/);
  assert.match(lessonModal, /onCompleteStage=\{onCompleteStage \?\? \(\(\) => \{ if \(!completed\) onToggleProgress\(\); \}\)\}/);
  assert.match(lessonModal, /13 разделов · 5–10 минут каждый · итоговый чек-лист/);
  assert.match(lessonModal, /\{!fullLesson\.workshopGuide && <ChecklistPrintButton\/>\}/);
  const roadmapData = JSON.parse(readFileSync(new URL('../src/data/roadmap.json', import.meta.url), 'utf8'));
  assert.deepEqual(roadmapData.stages[0].lessonIds, ['bench']);
  assert.match(app, /stageCompleted=\{selectedLesson\.id === 'workshop_setup_guide'/);
  assert.match(app, /onCompleteStage=\{completeWorkshopGuide\}/);
  assert.match(lessonModal, /stageCompleted=\{stageCompleted\}/);
  assert.match(lessonModal, /\{!fullLesson\.workshopGuide && <button className="button-primary"/);
  assert.match(roadmap, /Подробное руководство по мастерской/);
  assert.match(benchPage, /См\. также:/);
  const guideCss = readFileSync(new URL('../src/components/workshop-setup-guide.css', import.meta.url), 'utf8');
  assert.match(guideCss, /position:sticky/);
  assert.match(guideCss, /@media\(max-width:680px\)/);
  assert.match(guideCss, /overflow-x:auto/);
});

test('the direct workshop guide page stores its checklist completion in the route and lesson progress', () => {
  const values = new Map();
  let progress;
  const icons = new Proxy({}, { get: () => 'Icon' });
  const { MaterialPage } = loadTsx('../src/pages/MaterialPage.tsx', {
    react: {
      useEffect: () => {},
      useRef: initial => ({ current:initial }),
      useState(initial) {
        progress = typeof initial === 'function' ? initial() : initial;
        return [progress, update => { progress = typeof update === 'function' ? update(progress) : update; }];
      },
    },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': icons,
    '../components/ConnectionLessonContent': { ConnectionLessonContent:'ConnectionLessonContent' },
    '../components/RestorationLessonBody': { RestorationLessonBody:'RestorationLessonBody' },
    '../components/RestorationSeeAlso': { RestorationSeeAlso:'RestorationSeeAlso' },
    '../components/LessonSteps': { LessonSteps:'LessonSteps' },
    '../components/LessonTakeaways': { LessonTakeaways:'LessonTakeaways' },
    '../components/CncLessonContent': { CncLessonContent:'CncLessonContent' },
    '../components/LessonStructuredDetails': { LessonStructuredDetails:'LessonStructuredDetails' },
    '../components/LessonStudyTools': {
      LessonHistoryDisclosure:'LessonHistoryDisclosure',
      LessonStudyTools:'LessonStudyTools',
      LessonTopicIllustration:'LessonTopicIllustration',
    },
    '../components/LessonMistakes': { LessonMistakes:'LessonMistakes' },
    '../components/ChecklistPrintButton': { ChecklistPrintButton:'ChecklistPrintButton' },
    '../components/LessonPrintButton': { LessonPrintButton:'LessonPrintButton' },
    '../components/LessonCrossReferences': { LessonCrossReferences:'LessonCrossReferences' },
    '../components/RelatedMaterials': { MaterialBreadcrumbs:'MaterialBreadcrumbs', RelatedMaterials:'RelatedMaterials' },
    '../components/ProjectDetailsTabs': { ProjectDetailsTabs:'ProjectDetailsTabs' },
    '../components/WorkpieceGallery': { WorkpieceGallery:'WorkpieceGallery' },
    '../components/WorkshopSetupGuide': { LessonWorkshopGuideLink:'LessonWorkshopGuideLink', WorkshopSetupGuideArticle:'WorkshopSetupGuideArticle' },
    '../components/gamification': { ProgressBar:'ProgressBar', MiniTaskCard:'MiniTaskCard' },
    '../hooks/useWoodcraftProgress': {
      useWoodcraftProgress:() => ({ progress:{
        creditedLessons:[], legacyLessons:[], completedMiniTasks:[], completedChallengeSteps:[], completedChallenges:[], downloadedTemplates:[], calculationSignatures:[],
        currentLevel:'Новичок', lastLevelUpAt:0, ownedToolIds:[], readingPositions:{},
      }, levelUpNotice:null }),
    },
    '../lib/woodcraftProgress': {
      announceProgressChange:() => {},
      completeMiniTask:() => {},
      creditLesson:() => {},
      lessonActionsForProgress:progress => progress.creditedLessons.length + (progress.legacyLessons?.length ?? 0),
      levelForActions:() => 'Новичок',
      pointsForProgress:() => 0,
      saveReadingPosition:() => {},
    },
    '../lib/lessonMiniTask': { getLessonMiniTask:lesson => ({ id:`lesson:${lesson.id}`, title:'Проба', description:'Проверка навыка', steps:['Сделайте пробу.'], estimatedMinutes:8, criteria:['Проверьте результат.'] }) },
    '../data/lesson-content-sections.json': { default:lessonContentSections },
    '../data/lesson-details.json': { default:lessonDetails },
    '../data/project-details.json': { default:projectDetails },
    '../data/lesson-catalog.json': { default:lessonCatalog },
    '../lib/analytics': { trackEvent: () => {} },
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    '../lib/siteConfig': { CONTACT_EMAIL:'tsf@chvladisl.ru' },
    './material-page.css': {},
  }, {
    localStorage: {
      getItem:key => values.get(key) ?? null,
      setItem:(key,value) => values.set(key,value),
    },
  });
  const guide = lessonCatalog.find(item => item.id === 'workshop_setup_guide');
  const nodes = flatten(MaterialPage({ kind:'lesson', lesson:guide, level:'Новичок', links:[], nextStep:null }));
  const article = nodes.find(node => node.type === 'WorkshopSetupGuideArticle');
  assert.ok(article);
  assert.ok(nodes.some(node => node.type === 'a' && node.props['data-testid'] === 'topbar-search-link' && node.props.href === '/#global-search'));
  assert.ok(nodes.some(node => node.type === 'a' && node.props.href === 'mailto:tsf@chvladisl.ru'));
  assert.equal(article.props.content.checklist.length, 10);
  assert.equal(article.props.stageCompleted, false);
  assert.ok(nodes.some(node => node.type === 'p' && node.props.className === 'material-time'
    && node.props.children === '13 разделов · 5–10 минут каждый · итоговый чек-лист'));
  assert.ok(!nodes.some(node => node.type === 'ChecklistPrintButton'));
  assert.ok(!nodes.some(node => node.type === 'RelatedMaterials'));
  assert.ok(!nodes.some(node => node.props.className === 'material-progress-button'));
  article.props.onCompleteStage();
  const stored = JSON.parse(values.get('masterskaya-progress-v1'));
  assert.ok(stored.completedStages.includes('workplace'));
  assert.ok(stored.lessons.includes('workshop_setup_guide'));
});

test('restoration is a complete, separate lesson group with contextual links and safety guidance', () => {
  const expectedIds = [
    'restoration_assessment',
    'restoration_disassembly_marking',
    'restoration_cleaning_stripping',
    'restoration_cracks_chips',
    'restoration_joints_hardware',
    'restoration_wood_loss',
    'restoration_veneer',
    'restoration_finishes',
    'restoration_patina_toning',
    'restoration_care_prevention',
  ];
  assert.deepEqual(restorationLessons.map(lesson => lesson.id), expectedIds);
  assert.ok(restorationLessons.every(lesson => lesson.category === 'Реставрация и уход'
    && ['Средний', 'Продвинутый'].includes(lesson.level)
    && lesson.content.principles.length >= 3
    && lesson.content.toolsMaterials.length >= 2
    && lesson.content.steps.length >= 5
    && lesson.content.safety.length >= 2
    && lesson.content.typicalMistakes.length >= 2
    && lesson.content.typicalMistakes.length <= 3
    && lesson.content.tips.length >= 2));
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const roadmap = JSON.parse(readFileSync(new URL('../src/data/roadmap.json', import.meta.url), 'utf8'));
  assert.match(app, /id:'restoration', title:'Реставрация и уход'/);
  assert.match(app, /if \(group\.id !== 'restoration'\)/, 'The new section should not be inserted into the ordinary next-step route');
  assert.match(app, /#lesson-group-restoration/, 'The footer should link to the new lesson group');
  assert.ok(!JSON.stringify(roadmap).includes('restoration_'), 'Restoration remains outside the main student roadmap');
  assert.equal(lessonCatalog.filter(lesson => lesson.category === 'Реставрация и уход').length, 10);
  assert.ok(lessonCatalog.filter(lesson => lesson.category === 'Реставрация и уход')
    .every(lesson => Array.isArray(lesson.typicalMistakes) && lesson.typicalMistakes.length >= 2));
  assert.deepEqual(restorationCrossReferences.glue, ['restoration_cracks_chips', 'restoration_joints_hardware']);
  assert.deepEqual(restorationCrossReferences.varnish, ['restoration_cleaning_stripping', 'restoration_finishes']);
  assert.deepEqual(restorationCrossReferences.oil, ['restoration_patina_toning', 'restoration_care_prevention']);
  assert.deepEqual(restorationCrossReferences.wax, ['restoration_patina_toning', 'restoration_care_prevention']);
  assert.deepEqual(restorationCrossReferences['joint-tenon'], ['restoration_joints_hardware']);
  assert.ok(expectedIds.every(id => lessonInteractions.lessonHistoryById[id]));
  assert.ok(lessonInteractions.categories['Реставрация и уход'].quiz.length >= 3);
  const safety = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(safety, /restoration-safety-warning/);
  assert.match(safety, /restoration_cleaning_stripping/);
  assert.match(safety, /restoration_assessment/);
  const speciesGuide = readFileSync(new URL('../src/components/WoodSpeciesGuide.tsx', import.meta.url), 'utf8');
  assert.match(speciesGuide, /restoration_care_prevention/);
  assert.match(speciesGuide, /restoration_assessment/);
});

test('restoration assessment text stays readable and its safety advice renders as a list', () => {
  const source = restorationLessons.find(lesson => lesson.id === 'restoration_assessment').content;
  const details = lessonDetails.restoration_assessment;
  const expectedMistakes = [
    'Сразу разбирать или шлифовать вещь без фотофиксации.',
    'Выбрасывать старый крепёж и фрагменты, которые могут помочь восстановить конструкцию.',
    'Применять агрессивную химию к патине или покрытию без пробы.',
  ];
  const expectedTips = [
    'Начинай с осмотра и фотографий, а не с очистки.',
    'Любую пробу делай на малозаметном участке и фиксируй результат.',
    'Сохраняй честные следы возраста, если они не мешают безопасности и использованию.',
  ];
  assert.deepEqual(source.typicalMistakes, expectedMistakes);
  assert.deepEqual(details.mistakes, expectedMistakes);
  assert.deepEqual(source.tips, expectedTips);
  assert.deepEqual(details.tips, expectedTips);

  const dataDirectory = new URL('../src/data/', import.meta.url);
  for (const file of readdirSync(dataDirectory).filter(name => /\.(json|ts)$/.test(name))) {
    const text = readFileSync(new URL(`../src/data/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /[\u00c0-\u00ff]{2,}|\uFFFD|[\uF000-\uF8FF]/, `Unexpected garbled text or private-use icon in ${file}`);
  }

  const { RestorationLessonBody } = loadTsx('../src/components/RestorationLessonBody.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../App': {},
    './LessonMistakes': { LessonMistakes:'LessonMistakes' },
    './LessonStudyTools': { LessonTopicIllustration:'LessonTopicIllustration' },
    './LessonSteps': { LessonSteps:'LessonSteps' },
    './restoration-lesson-body.css': {},
  });
  const nodes = flatten(RestorationLessonBody({ lesson:details }));
  const safetySection = nodes.find(node => node.type === 'section' && node.props.className === 'material-safety restoration-safety');
  assert.ok(safetySection);
  assert.ok(flatten(safetySection).some(node => node.type === 'ul'));
  assert.equal(flatten(safetySection).filter(node => node.type === 'li').length, source.safety.length);
  assert.match(readFileSync(new URL('../src/components/restoration-lesson-body.css', import.meta.url), 'utf8'), />ul\{list-style:disc\}/);
});

function loadTsx(relativePath, dependencies, globals = {}) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8')
    .replaceAll('import.meta.env.SSR', 'false');
  const code = ts.transpileModule(source, {
    compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  const addedLessonMocks = {
    '../components/gamification': { ProgressBar:'ProgressBar', MiniTaskCard:'MiniTaskCard' },
    '../hooks/useWoodcraftProgress': {
      useWoodcraftProgress:() => ({ progress:{
        creditedLessons:[], legacyLessons:[], completedMiniTasks:[], completedChallengeSteps:[], completedChallenges:[], downloadedTemplates:[], calculationSignatures:[],
        currentLevel:'Новичок', lastLevelUpAt:0, ownedToolIds:[], readingPositions:{},
      }, levelUpNotice:null }),
    },
    '../lib/woodcraftProgress': {
      announceProgressChange:() => {},
      completeMiniTask:() => {},
      creditLesson:() => {},
      lessonActionsForProgress:progress => progress.creditedLessons.length + (progress.legacyLessons?.length ?? 0),
      levelForActions:() => 'Новичок',
      pointsForProgress:() => 0,
      saveReadingPosition:() => {},
    },
    '../lib/lessonMiniTask': {
      getLessonMiniTask:lesson => ({
        id:`lesson:${lesson.id}`, title:'Проба', action:'Сделайте короткую пробу.',
        durationMinutes:8, criteria:['Проверьте результат.'], saveHint:'Сохраните заметку.',
      }),
    },
    '../data/lesson-catalog.json': { default:lessonCatalog },
  };
  runInNewContext(code, {
    exports,
    require(name) {
      if (name in dependencies) return dependencies[name];
      assert.ok(name in addedLessonMocks, `Unexpected dependency: ${name}`);
      return addedLessonMocks[name];
    },
    ...globals,
  });
  return exports;
}

function jsx(type, props) {
  return { type, props:props ?? {} };
}

function jsxs(type, props) {
  return jsx(type, props);
}

function flatten(node, result = []) {
  if (Array.isArray(node)) return node.forEach(child => flatten(child, result)), result;
  if (!node || typeof node !== 'object' || !('props' in node)) return result;
  result.push(node);
  flatten(node.props.children, result);
  return result;
}

function assertImageAsset(bytes, lessonId, limit) {
  const isWebp = bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  const isSvg = bytes.toString('utf8').trimStart().startsWith('<svg');
  assert.ok(isWebp || isSvg, `${lessonId} should use an optimized WebP or vector SVG illustration`);
  assert.ok(bytes.byteLength < limit, `${lessonId} illustration should stay optimized`);
}

function byTestId(nodes, id) {
  const node = nodes.find(item => item.props['data-testid'] === id);
  assert.ok(node, `Missing element ${id}`);
  return node;
}

function byId(nodes, id) {
  const node = nodes.find(item => item.props.id === id);
  assert.ok(node, `Missing element ${id}`);
  return node;
}

test('all 78 lessons show caution notes only inside the opened lesson', () => {
  assert.equal(lessonCatalog.length, 78);
  assert.ok(lessonCatalog.filter(lesson => lesson.id !== 'cnc-machines').every(lesson => lesson.typicalMistakes.length >= 2 && lesson.typicalMistakes.length <= 3));
  assert.equal(lessonCatalog.find(lesson => lesson.id === 'cnc-machines')?.typicalMistakes.length, 3);
  const { LessonMistakes } = loadTsx('../src/components/LessonMistakes.tsx', {
    react: { useEffect:()=>{}, useRef:()=>({current:null}) },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': { AlertTriangle:'AlertTriangle', ChevronDown:'ChevronDown' },
    './lesson-mistakes.css': {},
  });
  const nodes = flatten(LessonMistakes({ items:lessonCatalog[0].typicalMistakes }));
  assert.ok(nodes.some(node => node.type === 'details'));
  assert.ok(nodes.some(node => node.type === 'summary'));
  assert.ok(nodes.some(node => node.type === 'AlertTriangle'));
  assert.equal(nodes.filter(node => node.type === 'li').length, lessonCatalog[0].typicalMistakes.length);
  assert.match(readFileSync(new URL('../src/components/LessonMistakes.tsx', import.meta.url), 'utf8'), /matchMedia\('\(min-width: 761px\)'\)/);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const modal = readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8');
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /<LessonMistakes/);
  assert.match(modal, /<LessonMistakes items=\{fullLesson\.typicalMistakes/);
  assert.match(materialPage, /<LessonMistakes items=\{fullProps\.lesson\.typicalMistakes/);
  assert.doesNotMatch(readFileSync(new URL('../src/components/lesson-mistakes.css', import.meta.url), 'utf8'), /lesson-mistakes-compact/);
});

test('CNC lesson includes machine types, real applications, tradeoffs and safety', () => {
  const summary = lessonCatalog.find(lesson => lesson.id === 'cnc-machines');
  const content = lessonDetails['cnc-machines']?.cncContent;
  assert.ok(summary);
  assert.equal(summary.category, 'Станки');
  assert.equal(summary.level, 'Средний');
  assert.match(summary.title, /ЧПУ-станки/);
  assert.equal(content.types.length, 4);
  assert.ok(content.whatIsCnc.includes('G-код'));
  assert.ok(content.applications.includes('шаблонов'));
  assert.equal(content.pros.length, 5);
  assert.equal(content.cons.length, 6);
  assert.equal(content.safety.length, 6);
  assert.equal(content.takeaways.length, 4);
  assert.ok(content.takeaways[0].includes('ЧПУ'));
  assert.ok(summary.typicalMistakes[0].includes('dogbone-выемку (специальный скруглённый вырез'));
  assert.ok(content.safety.every(item => !/^\s*[□☐o•-]\s+/.test(item)), 'Safety points use native list markers, not mixed typed symbols');
  const { CncLessonContent } = loadTsx('../src/components/CncLessonContent.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': new Proxy({}, { get:(_, name) => name }),
    './cnc-lesson-content.css': {},
  });
  const nodes = flatten(CncLessonContent({ content }));
  assert.equal(nodes.filter(node => node.type === 'article' && node.props.className === 'cnc-type-card').length, 4);
  assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Преимущества'));
  assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Ограничения'));
  assert.ok(nodes.some(node => node.type === 'h3' && node.props.id === 'cnc-safety-title'));
  assert.ok(nodes.some(node => node.type === 'Cog'), 'The desktop CNC router card should use a machine/tool icon, not a drill icon');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /id:'cnc-machines',name:'ЧПУ-станки'/);
  assert.match(app, /Переносной электроинструмент<\/p><span>07 уроков/);
  assert.match(app, /Станки и настольное оборудование<\/p><span>12 уроков/);
  assert.match(readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8'), /<CncLessonContent/);
  assert.match(readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8'), /<CncLessonContent/);
  assert.ok(lessonInteractions.lessonHistoryById['cnc-machines']);
  assert.ok(lessonToolIllustrations['cnc-machines']);
  assert.ok(lessonHistoryIllustrations['cnc-machines']);
});

test('CNC takeaways render at lesson end and long step sequences remain numbered and collapsible', () => {
  const { LessonSteps } = loadTsx('../src/components/LessonSteps.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    './lesson-steps.css': {},
  });
  const short = flatten(LessonSteps({ steps:['Проверить чертёж.','Закрепить заготовку.'] }));
  assert.ok(short.some(node => node.type === 'ol' && node.props.className === 'lesson-step-list'));
  assert.equal(short.some(node => node.type === 'details'), false);
  const long = flatten(LessonSteps({ steps:Array.from({ length: 22 }, (_, index) => `Шаг ${index + 1}`) }));
  const disclosure = long.find(node => node.type === 'details');
  assert.ok(disclosure, 'More than seven steps should be collapsible');
  assert.equal(flatten(disclosure).filter(node => node.type === 'li').length, 22);
  const summaryText = (node) => {
    if (node == null || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(summaryText).join('');
    return summaryText(node.props?.children);
  };
  assert.ok(flatten(disclosure).some(node => node.type === 'summary' && summaryText(node).includes('22 шага')));
  assert.match(readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8'), /<LessonTakeaways lessonId=\{fullLesson\.id\}/);
  assert.match(readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8'), /<LessonTakeaways lessonId=\{fullProps\.lesson\.id\}/);
  const component = loadTsx('../src/components/LessonTakeaways.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    './lesson-takeaways.css': {},
  }).LessonTakeaways;
  const takeaways = flatten(component({ lessonId:'cnc-machines', items:lessonDetails['cnc-machines'].cncContent.takeaways }));
  assert.ok(takeaways.some(node => node.type === 'h3' && node.props.children === 'Главное'));
  assert.equal(takeaways.filter(node => node.type === 'li').length, 4);
});

test('new machine and power-tool lessons render in the catalog and full article sections', () => {
  const expected = [
    ['tenoning-machine','Станки','Продвинутый'],
    ['combined-machines','Станки','Средний'],
    ['sanding-machines','Станки','Средний'],
    ['hand-planer','Электроинструмент','Новичок'],
    ['dust-extraction','Электроинструмент','Новичок'],
  ];
  assert.deepEqual(machineEquipmentLessons.map(lesson => [lesson.id,lesson.category,lesson.level]), expected);
  const { CncLessonContent } = loadTsx('../src/components/CncLessonContent.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': new Proxy({}, { get:(_, name) => name }),
    './cnc-lesson-content.css': {},
  });
  for (const [id,category,level] of expected) {
    const summary = lessonCatalog.find(lesson => lesson.id === id);
    const detail = lessonDetails[id];
    const source = machineEquipmentLessons.find(lesson => lesson.id === id);
    assert.ok(summary, `${id} should appear in the lesson catalog`);
    assert.equal(summary.category, category);
    assert.equal(summary.level, level);
    assert.equal(summary.duration, source.duration);
    assert.equal(summary.summary, source.summary);
    assert.equal(summary.typicalMistakes.length, 3);
    assert.ok(detail.machineContent.types.length >= 2);
    assert.ok(detail.machineContent.pros.length >= 2);
    assert.ok(detail.machineContent.cons.length >= 2);
    assert.ok(detail.safety.length > 100);
    const nodes = flatten(CncLessonContent({
      content:detail.machineContent,
      whatIsHeading:'Что это за оборудование',
      typesHeading:'Виды и применение',
      applicationsHeading:'Где используют в столярном деле',
    }));
    assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Что это за оборудование'));
    assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Виды и применение'));
    assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Где используют в столярном деле'));
    assert.equal(nodes.filter(node => node.type === 'article' && node.props.className === 'cnc-type-card').length, detail.machineContent.types.length);
    assert.ok(lessonToolIllustrations[id]?.src && lessonHistoryIllustrations[id]?.src);
  }
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const modal = readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8');
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  for (const id of expected.map(([id]) => id)) assert.match(app, new RegExp(`id:'${id}'`));
  assert.match(modal, /fullLesson\.machineContent/);
  assert.match(materialPage, /fullProps\.lesson\.machineContent/);
});

test('six hand-tool lessons and two type guides render structured, mobile-friendly sections', () => {
  const expectedIds = ['mallet-hammer','files-rasps','cabinet-scraper','miter-box','level-plumb','hand-tool-care'];
  assert.deepEqual(manualToolLessons.map(lesson => lesson.id), expectedIds);
  for (const lesson of manualToolLessons) {
    const summary = lessonCatalog.find(item => item.id === lesson.id);
    const detail = lessonDetails[lesson.id];
    assert.equal(summary.category, 'Ручной инструмент');
    assert.equal(summary.level, lesson.level);
    assert.equal(summary.summary, lesson.summary);
    assert.equal(summary.typicalMistakes.length, 3);
    assert.ok(detail.steps.length >= 6);
    assert.ok(detail.safety.length > 100);
    assert.ok(detail.types.length >= 3);
    assert.ok(detail.applications.length > 80);
    assert.ok(detail.pros.length >= 2 && detail.cons.length >= 2);
  }
  for (const id of ['sawing','planing']) assert.deepEqual(lessonDetails[id].types, lessonTypes[id]);
  assert.deepEqual(lessonDetails.sawing.types.map(item => item.name), ['Ножовка','Обушковая пила','Лучковая пила','Наградка']);
  assert.deepEqual(lessonDetails.planing.types.map(item => item.name), ['Шерхебель','Фуганок','Торцовый рубанок','Цинубель']);

  const { LessonStructuredDetails } = loadTsx('../src/components/LessonStructuredDetails.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    './lesson-structured-details.css': {},
  });
  for (const id of [...expectedIds,'sawing','planing']) {
    const lesson = { id, ...lessonDetails[id] };
    const nodes = flatten(LessonStructuredDetails({ lesson }));
    assert.equal(nodes.filter(node => node.type === 'article' && node.props.className === 'lesson-type-card').length, lesson.types.length);
    for (const type of lesson.types) {
      assert.ok(nodes.some(node => node.type === 'h4' && node.props.children === type.name));
      assert.ok(nodes.some(node => node.type === 'p' && node.props.children === type.description));
    }
    if (lesson.pros?.length) assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Преимущества'));
    if (lesson.cons?.length) assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Ограничения'));
  }
  const careNodes = flatten(LessonStructuredDetails({ lesson: { id:'hand-tool-care', ...lessonDetails['hand-tool-care'] } }));
  assert.ok(careNodes.some(node => node.type === 'h3' && node.props.children === 'Основные этапы ухода'));
  const css = readFileSync(new URL('../src/components/lesson-structured-details.css', import.meta.url), 'utf8');
  assert.match(css, /@media\(max-width:680px\)[\s\S]*?\.lesson-type-grid,.lesson-pros-cons\{grid-template-columns:minmax\(0,1fr\)/);
  const modal = readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8');
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  assert.match(modal, /<LessonStructuredDetails lesson=\{fullLesson\}/);
  assert.match(materialPage, /<LessonStructuredDetails lesson=\{fullProps\.lesson\}/);
  assert.match(modal, /<RestorationLessonBody lesson=\{fullLesson\}/);
  assert.match(materialPage, /<RestorationLessonBody lesson=\{fullProps\.lesson\}/);
  assert.match(modal, /<RestorationSeeAlso lessonId=\{fullLesson\.id\}/);
  assert.match(materialPage, /<RestorationSeeAlso lessonId=\{fullProps\.lesson\.id\}/);
});

test('the workbench lesson renders detailed construction, fixture and build sections', () => {
  const icons = new Proxy({}, { get: () => 'Icon' });
  const { MaterialPage } = loadTsx('../src/pages/MaterialPage.tsx', {
    react: {
      useEffect: () => {},
      useRef: initial => ({ current:initial }),
      useState: initial => [typeof initial === 'function' ? initial() : initial, () => {}],
    },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': icons,
    '../components/ConnectionLessonContent': { ConnectionLessonContent:'ConnectionLessonContent' },
    '../components/RestorationLessonBody': { RestorationLessonBody:'RestorationLessonBody' },
    '../components/RestorationSeeAlso': { RestorationSeeAlso:'RestorationSeeAlso' },
    '../components/LessonSteps': { LessonSteps:'LessonSteps' },
    '../components/LessonTakeaways': { LessonTakeaways:'LessonTakeaways' },
    '../components/CncLessonContent': { CncLessonContent:'CncLessonContent' },
    '../components/LessonStructuredDetails': { LessonStructuredDetails:'LessonStructuredDetails' },
    '../components/LessonStudyTools': {
      LessonHistoryDisclosure:'LessonHistoryDisclosure',
      LessonStudyTools:'LessonStudyTools',
      LessonTopicIllustration:'LessonTopicIllustration',
    },
    '../components/LessonMistakes': { LessonMistakes:'LessonMistakes' },
    '../components/ChecklistPrintButton': { ChecklistPrintButton:'ChecklistPrintButton' },
    '../components/LessonPrintButton': { LessonPrintButton:'LessonPrintButton' },
    '../components/LessonCrossReferences': { LessonCrossReferences:'LessonCrossReferences' },
    '../components/RelatedMaterials': { MaterialBreadcrumbs:'MaterialBreadcrumbs', RelatedMaterials:'RelatedMaterials' },
    '../components/ProjectDetailsTabs': { ProjectDetailsTabs:'ProjectDetailsTabs' },
    '../components/WorkpieceGallery': { WorkpieceGallery:'WorkpieceGallery' },
    '../components/WorkshopSetupGuide': { LessonWorkshopGuideLink:'LessonWorkshopGuideLink', WorkshopSetupGuideArticle:'WorkshopSetupGuideArticle' },
    '../data/lesson-content-sections.json': { default:lessonContentSections },
    '../data/lesson-details.json': { default:lessonDetails },
    '../data/project-details.json': { default:projectDetails },
    '../lib/analytics': { trackEvent: () => {} },
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    '../lib/siteConfig': { CONTACT_EMAIL:'tsf@chvladisl.ru' },
    './material-page.css': {},
  }, { localStorage:{ getItem:() => null } });
  const lesson = {
    id:'bench', category:'Мастерская', title:'Первое знакомство с верстаком', summary:'Устойчивое рабочее место.',
    duration:'12 мин', level:'Начало', intro:'Верстак — база ручной работы.', steps:['Закрепите пробную доску.'],
    safety:'Закрепите деталь до начала реза.',
  };
  const nodes = flatten(MaterialPage({ kind:'lesson', lesson, level:'Начальный', links:[] }));
  assert.ok(nodes.some(node => node.type === 'LessonHistoryDisclosure'), 'Historical notes stay on lesson detail pages');
  const headings = nodes.filter(node => node.type === 'h2').map(node => node.props.children);
  assert.deepEqual(headings, [
    'Почему верстак важен при ручной работе',
    'Основные части верстака',
    'Тиски, валеты и приспособления',
    'Как мастера выбирают конструкцию',
    'Кратко: как делают верстак',
    'Порядок работы',
    'Безопасность',
  ]);
  const content = JSON.stringify(lessonContentSections.bench);
  assert.doesNotMatch(content, /rubankov|рубankов|руб[а-яё]*ков/i);
  assert.ok(!nodes.some(node => node.type === 'a' && /rubankov/i.test(node.props.href ?? '')));
  for (const term of ['столешница', 'передние тиски', 'валет', 'упор', 'сезонное изменение']) {
    assert.ok(content.toLowerCase().includes(term.toLowerCase()), `Workbench chapter should cover ${term}`);
  }
});

test('project tabs expose accessible panels and show the drawing and material tables', () => {
  const hookValues = [];
  let hookIndex = 0;
  const printModes = [];
  const ProjectBlueprint = props => jsx('ProjectBlueprint', props);
  const ProjectDrawing = props => jsx('ProjectDrawing', props);
  const ProjectTemplates = props => jsx('ProjectTemplates', props);
  const { ProjectDetailsTabs } = loadTsx('../src/components/ProjectDetailsTabs.tsx', {
    react: {
      useState(initial) {
        const index = hookIndex++;
        if (!(index in hookValues)) hookValues[index] = typeof initial === 'function' ? initial() : initial;
        return [hookValues[index], value => { hookValues[index] = typeof value === 'function' ? value(hookValues[index]) : value; }];
      },
      useRef: initial => ({ current:initial }),
      useEffect: () => {},
    },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': new Proxy({}, { get:(_, name) => name }),
    '../data/project-guides.json': { default:projectGuides },
    '../data/project-product-illustrations.json': { default:projectProductIllustrations },
    './ProjectBlueprint': { ProjectBlueprint },
    './ProjectDrawing': { ProjectDrawing },
    './ProjectTemplates': { ProjectTemplates },
    './ProjectVolumeCalculator': { ProjectVolumeCalculator:'ProjectVolumeCalculator' },
    './ProjectMaterialCalculators': { ProjectMaterialCalculators:'ProjectMaterialCalculators' },
    './WoodSpeciesText': { WoodSpeciesText: props => jsx('WoodSpeciesText', props) },
    '../lib/printing': { printWithBodyClass:(mode,afterPrint)=>{ printModes.push(mode); afterPrint?.(); } },
    './project-details-tabs.css': {},
  }, { document:{ activeElement:{} }, HTMLElement:class HTMLElement {} });
  const project = newProjects[0];
  const requiredLessonLinks = [{ id:'grain', label:'Читаем волокна и выбираем доску', href:'/lessons/grain', kind:'lesson' }];
  const render = (projectToRender = project) => { hookIndex = 0; return flatten(ProjectDetailsTabs({ project:projectToRender, requiredLessonLinks })); };

  let nodes = render();
  const descriptionPanel = byId(nodes, 'project-end-grain-board-panel-description');
  assert.equal(descriptionPanel.props.hidden, false);
  assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Для этого проекта нужно освоить:'));
  assert.ok(nodes.some(node => node.type === 'a' && node.props.href === '/lessons/grain'));
  byTestId(nodes, 'project-product-illustration-end-grain-board');
  const productImage = nodes.find(node => node.type === 'img' && node.props.src === projectProductIllustrations['end-grain-board'].src);
  assert.ok(productImage);
  assert.equal(productImage.props.alt, projectProductIllustrations['end-grain-board'].alt);
  assert.equal(productImage.props.loading, 'lazy');
  assert.ok(nodes.some(node => node.type === 'figcaption' && node.props.children === projectProductIllustrations['end-grain-board'].caption));
  const toolCheckbox = nodes.find(node => node.type === 'input' && node.props['data-testid'] === 'project-tool-check-end-grain-board-required-0');
  assert.equal(toolCheckbox.props.type, 'checkbox');
  assert.equal(toolCheckbox.props.checked, false);
  toolCheckbox.props.onChange();
  nodes = render();
  assert.equal(nodes.find(node => node.type === 'input' && node.props['data-testid'] === 'project-tool-check-end-grain-board-required-0').props.checked, true);

  const drawingTab = byTestId(nodes, 'project-tab-end-grain-board-drawing');
  assert.equal(drawingTab.props.role, 'tab');
  drawingTab.props.onClick();
  nodes = render();
  assert.equal(byTestId(nodes, 'project-tab-end-grain-board-drawing').props['aria-selected'], true);
  assert.equal(byId(nodes, 'project-end-grain-board-panel-drawing').props.hidden, false);
  assert.ok(nodes.some(node => node.type === 'img' && node.props.src === '/images/end-grain-board.svg' && node.props.alt));
  const pdfLink = nodes.find(node => node.props['data-testid'] === 'project-scheme-download-end-grain-board');
  assert.equal(pdfLink.props.href, '/project-schemes/end-grain-board.pdf');
  assert.equal(pdfLink.props.download, 'end-grain-board-scheme.pdf');

  byTestId(nodes, 'project-tab-end-grain-board-materials').props.onClick();
  nodes = render();
  assert.equal(byId(nodes, 'project-end-grain-board-panel-materials').props.hidden, false);
  assert.ok(nodes.some(node => node.type === 'table'));
  assert.ok(nodes.some(node => node.type === 'th' && node.props.scope === 'col' && node.props.children === 'Количество'));
  assert.ok(nodes.some(node => node.type === 'th' && node.props.scope === 'col' && node.props.children === 'Где купить'));
  assert.ok(nodes.some(node => node.type === 'ProjectVolumeCalculator' && node.props.projectId === 'end-grain-board'));
  assert.ok(nodes.some(node => node.props['data-testid'] === 'project-time-breakdown-end-grain-board'));

  const active = byTestId(nodes, 'project-tab-end-grain-board-materials');
  active.props.onKeyDown({ key:'ArrowLeft', preventDefault() {} });
  nodes = render();
  assert.equal(byTestId(nodes, 'project-tab-end-grain-board-drawing').props['aria-selected'], true);

  const printButtons = nodes.filter(node => node.props.className === 'button-outline project-print-button');
  assert.equal(printButtons.length, 2, 'Drawing and materials tabs should both offer printing');
  printButtons[0].props.onClick();
  assert.deepEqual(printModes, ['printing-project']);
  const zoomTrigger = nodes.find(node => node.type === ProjectBlueprint && typeof node.props.onEnlarge === 'function');
  assert.ok(zoomTrigger, 'The drawing should expose an accessible zoom trigger');
  zoomTrigger.props.onEnlarge();
  nodes = render();
  const lightbox = nodes.find(node => node.props.className === 'blueprint-lightbox');
  assert.equal(lightbox.props['aria-label'], `Увеличенный чертёж проекта «${project.name}»`);
  assert.ok(nodes.some(node => node.props['aria-label'] === 'Закрыть увеличенный чертёж'));
  assert.ok(nodes.some(node => node.props['aria-label'] === 'Увеличить чертёж'));
  assert.ok(nodes.some(node => node.props['aria-label'] === 'Уменьшить чертёж'));
  const closeButton = nodes.find(node => node.props['aria-label'] === 'Закрыть увеличенный чертёж');
  closeButton.props.onClick();
  assert.ok(!render().some(node => node.props.className === 'blueprint-lightbox'));

  const storageBenchSummary = projectCatalog.find(item => item.id === 'storage-bench');
  const storageBench = storageBenchSummary && { ...storageBenchSummary, ...projectDetails['storage-bench'] };
  assert.ok(storageBench, 'The additional project list should include the storage bench.');
  let benchNodes = render(storageBench);
  byTestId(benchNodes, 'project-tab-storage-bench-materials').props.onClick();
  benchNodes = render(storageBench);
  for (const group of ['Фурнитура','Крепёж','Клей','Расходники']) {
    assert.ok(benchNodes.some(node => node.type === 'th' && node.props.scope === 'row' && node.props.children === group), `Storage-bench materials should have a separate ${group} row.`);
  }
});

test('wood species in project materials link to their matching reference cards', () => {
  const { WoodSpeciesText } = loadTsx('../src/components/WoodSpeciesText.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx },
    './wood-species-text.css': {},
  });
  const nodes = flatten(WoodSpeciesText({ text:'Дубовая рейка и Клёновая доска.', speciesIds:['oak','maple'] }));
  assert.ok(nodes.some(node => node.type === 'a' && node.props.href === '/knowledge#wood-species-oak' && node.props.children === 'Дубовая'));
  assert.ok(nodes.some(node => node.type === 'a' && node.props.href === '/knowledge#wood-species-maple' && node.props.children === 'Клёновая'));
  const restrictedNodes = flatten(WoodSpeciesText({ text:'Дубовая рейка и Клёновая доска.', speciesIds:['oak'] }));
  assert.ok(restrictedNodes.some(node => node.type === 'a' && node.props.href === '/knowledge#wood-species-oak'));
  assert.ok(!restrictedNodes.some(node => node.type === 'a' && node.props.href === '/knowledge#wood-species-maple'));
  const newSpeciesNodes = flatten(WoodSpeciesText({ text:'Вишнёвая вставка и карельская берёза.', speciesIds:['cherry','karelian_birch'] }));
  assert.ok(newSpeciesNodes.some(node => node.type === 'a' && node.props.href === '/knowledge#wood-species-cherry'));
  assert.ok(newSpeciesNodes.some(node => node.type === 'a' && node.props.href === '/knowledge#wood-species-karelian_birch'));
  for (const project of projectCatalog) {
    assert.deepEqual(project.woodSpeciesIds, projectWoodSpecies[project.id], `${project.id} exposes its wood species IDs in JSON`);
    const linkedIds = new Set(projectDetails[project.id].materials.flatMap(material =>
      flatten(WoodSpeciesText({ text:material, speciesIds:project.woodSpeciesIds }))
        .filter(node => node.type === 'a')
        .map(node => node.props.href.replace('/knowledge#wood-species-', '')),
    ));
    assert.ok(project.woodSpeciesIds.every(id => linkedIds.has(id)), `${project.id} links every listed species from its materials`);
  }
  const guide = readFileSync(new URL('../src/components/WoodSpeciesGuide.tsx', import.meta.url), 'utf8');
  assert.match(guide, /id=\{`wood-species-\$\{item\.id\}`\}/);
});

test('wood species point to the most relevant skill lesson before general care', () => {
  const { WoodSpeciesGuide } = loadTsx('../src/components/WoodSpeciesGuide.tsx', {
    react:{ useEffect:() => {}, useMemo:callback => callback(), useState:initial => [typeof initial === 'function' ? initial() : initial, () => {}] },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../data/wood-species.json': { default:woodSpeciesCatalog },
    './MaterialPickers': { WoodSpeciesPicker:'WoodSpeciesPicker' },
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    './WoodTexture': { WoodTexture:() => jsx('svg', {}) },
    './wood-species-guide.css': {},
  }, { localStorage:{getItem:() => '[]',setItem:() => {}}, window:{addEventListener:() => {},removeEventListener:() => {},setTimeout:() => {}}, document:{getElementById:() => null} });
  const nodes = flatten(WoodSpeciesGuide({ projects:projectCatalog.map(project => ({ id:project.id, name:project.name })) }));
  for (const [speciesId, expectedIds] of Object.entries({
    linden:['wood-carving','restoration_care_prevention'],
    hornbeam:['sharpening','restoration_care_prevention'],
    walnut:['oil','restoration_care_prevention','restoration_assessment'],
  })) {
    const card = nodes.find(node => node.type === 'article' && node.props.id === `wood-species-${speciesId}`);
    assert.ok(card, `Missing species card ${speciesId}`);
    const lessonIds = flatten(card)
      .filter(node => node.type === 'a' && node.props.href?.startsWith('/lessons/'))
      .map(node => node.props.href.replace('/lessons/', ''));
    assert.deepEqual(lessonIds, expectedIds, `${speciesId} should list its practical lesson before general care`);
  }
});

test('global search announces an empty result state instead of showing a blank panel', () => {
  const { GlobalSearch } = loadTsx('../src/components/GlobalSearch.tsx', {
    react: { useMemo:callback => callback() },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': new Proxy({}, { get:(_, name) => name }),
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    '../data/glossary': { glossaryTerms },
    './global-search.css': {},
  });
  const nodes = flatten(GlobalSearch({ value:'qzx-no-match', onValueChange:() => {}, lessons:[], projects:[], faqs:[], species:[] }));
  const emptyState = nodes.find(node => node.props.className === 'global-search-empty');
  assert.ok(emptyState);
  assert.equal(emptyState.props.role, 'status');
  assert.match(emptyState.props.children, /Ничего не найдено/);
});

test('storage bench instructions separate fittings from fasteners and list all screw quantities', () => {
  const bench = projectDetails['storage-bench'];
  assert.ok(bench);
  assert.ok(bench.materials.some(item => /Рояльная петля 960 мм/.test(item)));
  assert.ok(bench.materials.some(item => /ограничителя крышки/.test(item)));
  assert.ok(bench.materials.some(item => /4 × 45 мм — 12 шт/.test(item)));
  assert.ok(bench.materials.some(item => /4 × 35 мм — 12 шт/.test(item)));
  assert.ok(bench.materials.some(item => /4 × 30 мм — 8 шт/.test(item)));
  assert.ok(bench.steps.some(item => /по 4 на длинный и по 2 на короткий брусок/.test(item)));
  assert.ok(bench.steps.some(item => /8 шурупами 4 × 30 мм/.test(item)));
  assert.doesNotMatch(bench.steps[0], /^Формулы:/);
});

test('all 20 wood species have detailed data, linked projects and accessible custom SVG cuts', () => {
  const expectedIds = ['pine','spruce','larch','birch','oak','ash','beech','alder','maple','linden','walnut','cherry','elm','aspen','fir','cedar','hornbeam','apple','rowan','karelian_birch'];
  assert.equal(woodSpeciesCatalog.length, 20);
  assert.deepEqual(woodSpeciesCatalog.map(item => item.id), expectedIds);
  const projectNames = new Set(projectCatalog.map(project => project.name));
  const speciesDisplayData = JSON.parse(readFileSync(new URL('../src/data/wood-species.json', import.meta.url), 'utf8'));
  for (const species of woodSpeciesCatalog) {
    assert.equal(species.illustration, species.id);
    assert.ok(['Хвойная','Лиственная (твёрдая)','Лиственная (мягкая)','Лиственная (ценная)'].includes(species.category));
    assert.ok(species.shortDescription.trim());
    assert.ok(species.detailedDescription.properties.length > 40);
    assert.ok(species.detailedDescription.working.length > 60);
    assert.ok(species.detailedDescription.typicalProjects.length > 0);
    assert.ok(species.detailedDescription.pros.length >= 2 && species.detailedDescription.cons.length >= 2 && species.detailedDescription.tips.length >= 2);
    assert.ok(species.detailedDescription.typicalProjects.every(name => projectNames.has(name)), `${species.id} should only link to real projects`);
    assert.ok(species.applications.length >= 1 && species.applications.length <= 2, `${species.id} needs 1–2 concrete applications`);
    assert.ok(species.similar && woodSpeciesCatalog.some(item => item.name === species.similar), `${species.id} needs a real comparison species`);
    assert.ok(species.hardness >= 1 && species.hardness <= 5);
    assert.match(species.color, /^#[0-9a-f]{6}$/i);
    assert.ok(species.texture.trim().length > 20);
    assert.ok(['annual','diffuse','ringPorous','waves','figured'].includes(species.textureProfile?.pattern), `${species.id} needs a texture drawing preset`);
    assert.ok(['tangential','radial'].includes(species.textureProfile?.cut), `${species.id} needs a labelled cut direction`);
    assert.ok(species.textureProfile.layers >= 5 && species.textureProfile.layers <= 14);
    assert.ok(species.textureProfile.contrast >= 0 && species.textureProfile.contrast <= 1);
    assert.ok(species.textureProfile.pores >= 0 && species.textureProfile.pores <= 30);
    assert.match(species.textureProfile.grainColor, /^#[0-9a-f]{6}$/i);
  }

  const mockTexture = props => jsx('mock-wood-texture', props);
  const { WoodSpeciesGuide } = loadTsx('../src/components/WoodSpeciesGuide.tsx', {
    react:{ useEffect:() => {}, useMemo:callback => callback(), useState:initial => [typeof initial === 'function' ? initial() : initial, () => {}] },
    '../data/wood-species.json': { default:woodSpeciesCatalog },
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    './WoodTexture': { WoodTexture:mockTexture },
    './MaterialPickers': { WoodSpeciesPicker:'WoodSpeciesPicker' },
    './wood-species-guide.css': {},
    'react/jsx-runtime': { jsx, jsxs:jsx },
  }, { localStorage:{getItem:() => '[]',setItem:() => {}}, window:{ addEventListener:() => {}, removeEventListener:() => {}, setTimeout:() => {} }, document:{getElementById:() => null} });
  const guideNodes = flatten(WoodSpeciesGuide({ projects:projectCatalog.map(({ id, name }) => ({ id, name })) }));
  assert.equal(guideNodes.filter(node => node.type === 'article' && String(node.props.className).includes('wood-card species-card')).length, 20);
  assert.equal(guideNodes.filter(node => node.type === 'details' && node.props.className === 'species-details').length, 20);
  const projectLinks = guideNodes.filter(node => node.type === 'a' && node.props.href.startsWith('/projects/'));
  assert.equal(projectLinks.length, woodSpeciesCatalog.reduce((total, item) => total + item.detailedDescription.typicalProjects.length, 0));
  assert.ok(guideNodes.some(node => node.type === 'summary' && node.props['aria-label'] === 'Подробное описание породы Карельская берёза'));
  assert.ok(guideNodes.some(node => node.type === mockTexture && node.props.species.id === 'cherry'));
  assert.equal(speciesDisplayData.find(item => item.id === 'oak')?.textureProfile.cut, 'radial');
  const groupCounts = guideNodes.filter(node => node.type === 'section' && String(node.props.className).includes('species-group-'));
  assert.equal(groupCounts.length, 4);
  assert.deepEqual(woodSpeciesCatalog.reduce((counts, item) => ({...counts,[item.category]:(counts[item.category] ?? 0) + 1}), {}), {
    'Хвойная':5,'Лиственная (твёрдая)':7,'Лиственная (мягкая)':3,'Лиственная (ценная)':5,
  });

  const { WoodIllustration } = loadTsx('../src/components/WoodIllustration.tsx', {
    react: { useId:() => ':test-id:' },
    '../data/wood-species.json': { default:woodSpeciesCatalog },
    './wood-illustration.css': {},
    'react/jsx-runtime': { jsx, jsxs:jsx },
  });
  for (const species of woodSpeciesCatalog) {
    const nodes = flatten(WoodIllustration({ type:species.illustration }));
    const svg = nodes.find(node => node.type === 'svg');
    assert.equal(svg?.props.viewBox, '0 0 120 120');
    assert.equal(svg?.props.width, '100%');
    assert.equal(svg?.props.height, undefined);
    assert.equal(svg?.props.role, 'img');
    assert.ok(svg?.props['aria-labelledby']);
    assert.ok(nodes.some(node => node.type === 'title' && String(node.props.children).includes(species.name)));
  }
  const guideCss = readFileSync(new URL('../src/components/wood-species-guide.css', import.meta.url), 'utf8');
  assert.match(guideCss, /\.species-card-intro\s*\{[^}]*grid-template-columns:minmax\(180px/);
  assert.match(guideCss, /@media \(max-width:760px\)[\s\S]*\.species-grid\s*\{[^}]*grid-template-columns:1fr/);
  assert.match(readFileSync(new URL('../src/components/WoodTexture.tsx', import.meta.url), 'utf8'), /aria-labelledby=/);
  const woodTextureSource = readFileSync(new URL('../src/components/WoodTexture.tsx', import.meta.url), 'utf8');
  assert.match(woodTextureSource, /const GRAPHITE =/);
  assert.match(woodTextureSource, /const BOARD_SHADE =/);
  assert.ok(speciesDisplayData.every(item => item.applications?.length && item.texture && item.hardness && item.color && item.textureProfile));
});

test('wood species images render distinct pencil grain and labelled tangential or radial cuts', () => {
  const { WoodTexture } = loadTsx('../src/components/WoodTexture.tsx', {
    react:{useId:() => ':species-test:'},
    'react/jsx-runtime':{jsx,jsxs:jsx},
  });
  for (const species of woodSpeciesCatalog) {
    const nodes = flatten(WoodTexture({species}));
    const svg = nodes.find(node => node.type === 'svg');
    assert.equal(svg.props.viewBox, '0 0 280 170');
    assert.equal(svg.props.role, 'img');
    assert.equal(svg.props['data-species'], species.id);
    assert.equal(svg.props['data-pattern'], species.textureProfile.pattern);
    assert.equal(svg.props['data-cut'], species.textureProfile.cut);
    assert.ok(nodes.some(node => node.type === 'path' && node.props.d === 'M 23 23 L 246 21 L 251 119 L 28 124 Z'),
      `${species.id} should show the broad board face toward the viewer`);
    const title = nodes.find(node => node.type === 'title');
    assert.equal(typeof title?.props.children, 'string');
    assert.ok(title.props.children.includes(species.name));
    assert.ok(nodes.some(node => node.type === 'desc' && String(node.props.children).includes(species.texture)));
    assert.ok(nodes.some(node => node.type === 'figcaption' && String(node.props.children).includes(species.textureProfile.cut === 'radial' ? 'Радиальный распил' : 'Тангенциальный распил')));
    const grainKinds = new Set(nodes.filter(node => node.props?.['data-grain-kind']).map(node => node.props['data-grain-kind']));
    if (species.textureProfile.pattern === 'annual' || species.textureProfile.pattern === 'ringPorous') {
      assert.ok(grainKinds.has('growth-ring'), `${species.id} should have visible annual-ring bands`);
    }
    if (species.textureProfile.pattern === 'waves') assert.ok(grainKinds.has('interlocked-grain'), `${species.id} should have visibly wavy grain`);
    if (species.textureProfile.pattern === 'figured') assert.ok(grainKinds.has('figure-grain'), `${species.id} should have figured grain`);
    if (species.textureProfile.cut === 'radial') assert.ok(nodes.some(node => node.props?.['data-feature'] === 'radial-ray'), `${species.id} should show radial rays`);
    if (species.textureProfile.knots) assert.ok(nodes.some(node => node.props?.['data-feature'] === (species.textureProfile.pattern === 'figured' ? 'figure-eye' : 'knot')), `${species.id} should show its knots or eyes`);
    if (species.textureProfile.resin) assert.ok(nodes.some(node => node.props?.['data-feature'] === 'resin-pocket'), `${species.id} should show its resin pockets`);
    const pencilStrokes = nodes.map(node => node.props?.stroke).filter(value => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value));
    assert.ok(pencilStrokes.length > 0, `${species.id} should have visible pencil strokes`);
    assert.ok(pencilStrokes.every(color => {
      const channels = color.match(/[\da-f]{2}/gi)?.map(channel => Number.parseInt(channel, 16)) ?? [];
      return channels.length === 3 && channels[0] === channels[1] && channels[1] === channels[2];
    }), `${species.id} should use a consistent graphite palette`);
    assert.ok(nodes.filter(node => node.type === 'path' && node.props?.stroke && node.props.stroke !== 'none').length >= species.textureProfile.layers,
      `${species.id} should retain enough distinct grain lines`);
  }
});

test('all seven joinery drawings use distinct graphite images with matching descriptions', () => {
  const { JoinerySketch } = loadTsx('../src/components/JoinerySketch.tsx', {
    'react/jsx-runtime': { jsx, jsxs:jsx, Fragment:'fragment' },
    '../data/joinery-illustrations.json': { default:joineryIllustrations },
  });
  const kinds = ['butt','lap','dowels','groove','tenon','finger','dovetail'];
  const captions = [];
  const sources = [];
  assert.deepEqual(Object.keys(joineryIllustrations).sort(), [...kinds].sort());
  for (const kind of kinds) {
    const nodes = flatten(JoinerySketch({ kind, instance:'table' }));
    const image = nodes.find(node => node.type === 'img');
    assert.ok(image.props.alt, `${kind} needs meaningful alternative text`);
    assert.equal(image.props.src, joineryIllustrations[kind].src);
    assert.equal(image.props.width, '1024');
    assert.equal(image.props.height, '683');
    assert.equal(image.props.loading, 'lazy');
    assert.equal(image.props.decoding, 'async');
    sources.push(image.props.src);
    const caption = nodes.find(node => node.type === 'figcaption').props.children;
    assert.equal(caption, joineryIllustrations[kind].caption);
    captions.push(caption);
    const bytes = readFileSync(new URL(`../public${image.props.src}`, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    const mobileNodes = flatten(JoinerySketch({ kind, instance:'mobile' }));
    assert.equal(mobileNodes.find(node => node.type === 'img').props.src, image.props.src);
    assert.equal(mobileNodes.find(node => node.props['data-instance'] === 'mobile')?.props['data-instance'], 'mobile');
  }
  assert.equal(new Set(captions).size, 7);
  assert.equal(new Set(sources).size, 7);
  assert.match(readFileSync(new URL('../src/index.css', import.meta.url), 'utf8'), /\.joinery-sketch img \{[^}]*width:100%/);
});

test('all 16 project descriptions render their own finished-product illustration', () => {
  const projectIds = projectCatalog.map(project => project.id);
  assert.equal(projectIds.length, 16);
  assert.equal(new Set(projectIds).size, 16);
  assert.deepEqual(Object.keys(projectProductIllustrations).sort(), [...projectIds].sort());

  const jsx = (type, props) => ({ type, props:props ?? {} });
  const { ProjectDetailsTabs } = loadTsx('../src/components/ProjectDetailsTabs.tsx', {
    react: { useState:initial => [typeof initial === 'function' ? initial() : initial,()=>{}], useRef:()=>({current:[]}), useEffect:()=>{} },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': new Proxy({}, { get:(_, name) => name }),
    '../data/project-guides.json': { default:projectGuides },
    '../data/project-product-illustrations.json': { default:projectProductIllustrations },
    './ProjectBlueprint': { ProjectBlueprint:'ProjectBlueprint' },
    './ProjectDrawing': { ProjectDrawing:'ProjectDrawing' },
    './ProjectTemplates': { ProjectTemplates:'ProjectTemplates' },
    './ProjectVolumeCalculator': { ProjectVolumeCalculator:'ProjectVolumeCalculator' },
    './ProjectMaterialCalculators': { ProjectMaterialCalculators:'ProjectMaterialCalculators' },
    './WoodSpeciesText': { WoodSpeciesText: props => jsx('WoodSpeciesText', props) },
    '../lib/printing': { printWithBodyClass:()=>{} },
    './project-details-tabs.css': {},
  });
  const imageDigests = [];
  for (const id of projectIds) {
    const illustration = projectProductIllustrations[id];
    assert.ok(illustration.alt && illustration.caption, `${id} should have descriptive image text`);
    const bytes = readFileSync(new URL(`../public${illustration.src}`, import.meta.url));
    if (illustration.src.endsWith('.webp')) {
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', `${id} should be WebP`);
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', `${id} should be WebP`);
      assert.ok(bytes.byteLength < 300_000, `${id} should stay optimized`);
    } else {
      assert.equal(id, 'carved-panel', 'Only the new line-art project uses an SVG illustration.');
      assert.match(bytes.toString('utf8'), /<svg\b/);
      assert.ok(bytes.byteLength < 20_000, `${id} SVG should stay small`);
    }
    imageDigests.push(createHash('sha256').update(bytes).digest('hex'));
    const project = {
      id, name:id, desc:'Описание учебного проекта.', hint:'Подсказка для сборки.',
      time:'1–2 ч', level:'Новичок', requiredTools:[], optionalTools:[], materials:[], steps:[],
      safety: id === 'carved-panel' ? 'Закрепите заготовку струбцинами и держите свободную руку вне траектории резца.' : undefined,
    };
    const nodes = flatten(ProjectDetailsTabs({ project }));
    const panel = byId(nodes, `project-${id}-panel-description`);
    assert.equal(panel.props.hidden, false, `${id} should show its description by default`);
    const figure = byTestId(nodes, `project-product-illustration-${id}`);
    const image = figure.props.children[0];
    assert.equal(image.props.src, illustration.src);
    assert.equal(image.props.alt, illustration.alt);
    assert.equal(image.props.width, '1024');
    assert.equal(image.props.height, '1024');
    assert.equal(image.props.loading, 'lazy');
    assert.ok(nodes.some(node => node.type === 'figcaption' && node.props.children === illustration.caption));
    if (id === 'carved-panel') {
      const safety = byTestId(nodes, 'project-safety-carved-panel');
      assert.ok(JSON.stringify(safety).includes('держите свободную руку вне траектории резца'));
    }
  }
  assert.equal(new Set(imageDigests).size, 16, 'Every project should have a distinct finished-product illustration');
});

test('lesson checklists and three-question self-tests save answers locally', () => {
  const values = new Map();
  const localStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
  let savedState = { checked:[], answers:{}, submitted:false };
  const { LessonStudyTools } = loadTsx('../src/components/LessonStudyTools.tsx', {
    react: {
      useState(initial) {
        if (savedState === undefined) savedState = initial;
        return [savedState, value => { savedState = value; }];
      },
      useEffect(effect) { effect(); },
    },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../data/lesson-interactions.json': { default:lessonInteractions },
    '../data/lesson-questions.json': { default:lessonQuestionBank },
    '../data/lesson-history-illustrations.json': { default:lessonHistoryIllustrations },
    '../data/lesson-tool-illustrations.json': { default:lessonToolIllustrations },
    './lesson-study-tools.css': {},
  }, { localStorage });
  const lesson = { id:'bench', category:'Мастерская' };
  const render = () => flatten(LessonStudyTools({ lesson }));

  let nodes = render();
  assert.equal(byTestId(nodes, 'lesson-checklist-count-bench').props.children, '0');
  byTestId(nodes, 'lesson-check-bench-0').props.onChange();
  nodes = render();
  assert.equal(byTestId(nodes, 'lesson-checklist-count-bench').props.children, '1');
  assert.equal(byTestId(nodes, 'lesson-check-bench-0').props.checked, true);

  for (let question = 0; question < 3; question++) {
    nodes = render();
    byTestId(nodes, `lesson-answer-bench-${question}-0`).props.onChange();
  }
  nodes = render();
  assert.equal(byTestId(nodes, 'lesson-check-quiz-bench').props.disabled, false);
  byTestId(nodes, 'lesson-check-quiz-bench').props.onClick();
  nodes = render();
  assert.ok(byTestId(nodes, 'lesson-quiz-result-bench'));

  const saved = JSON.parse(values.get('masterskaya-lesson-study-v1'));
  assert.deepEqual(Array.from(saved.bench.checked), [0]);
  assert.equal(Object.keys(saved.bench.answers).length, 3);
  assert.equal(saved.bench.submitted, true);
});

test('safety and lesson history illustrations have descriptive assets', () => {
  assert.match(safetyInfographic.illustration.imagePrompt, /wooden board is securely held/);
  assert.ok(safetyInfographic.illustration.alt);
  assert.equal(safetyInfographic.illustration.src, '/images/safety-clamping.webp');
  const safetyIllustration = readFileSync(new URL(`../public${safetyInfographic.illustration.src}`, import.meta.url));
  assert.equal(safetyIllustration.toString('ascii', 0, 4), 'RIFF');
  assert.equal(safetyIllustration.toString('ascii', 8, 12), 'WEBP');
  assert.ok(safetyIllustration.byteLength < 200_000);

  const exports = loadTsx('../src/components/LessonStudyTools.tsx', {
    react: { useState: initial => [initial, () => {}], useEffect: () => {} },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../data/lesson-interactions.json': { default:lessonInteractions },
    '../data/lesson-questions.json': { default:lessonQuestionBank },
    '../data/lesson-history-illustrations.json': { default:lessonHistoryIllustrations },
    '../data/lesson-tool-illustrations.json': { default:lessonToolIllustrations },
    './lesson-study-tools.css': {},
  });
  assert.equal(Object.keys(lessonHistoryIllustrations).length, 77);
  assert.equal(new Set(Object.values(lessonHistoryIllustrations).map(image => image.src)).size, 77);
  assert.equal(new Set(Object.values(lessonHistoryIllustrations).map(image => image.alt)).size, 77);
  const imageDigests = [];
  for (const [lessonId, illustration] of Object.entries(lessonHistoryIllustrations)) {
    const imageBytes = readFileSync(new URL(`../public${illustration.src}`, import.meta.url));
    assertImageAsset(imageBytes, lessonId, 300_000);
    imageDigests.push(createHash('sha256').update(imageBytes).digest('hex'));
    assert.ok(illustration.caption.trim(), `${lessonId} should have a caption`);
    const nodes = flatten(exports.LessonHistoryDisclosure({ lesson:{ id:lessonId, category:'Соединения' } }));
    const image = nodes.find(node => node.type === 'img');
    assert.equal(image?.props.src, illustration.src);
    assert.equal(image?.props.alt, illustration.alt);
    assert.equal(image?.props.width, String(illustration.width ?? 1024));
    assert.equal(image?.props.height, String(illustration.height ?? 683));
    assert.equal(image?.props.loading, 'lazy');
    assert.equal(image?.props.decoding, 'async');
    assert.ok(nodes.some(node => node.type === 'figcaption' && node.props.children === illustration.caption));
  }
  assert.equal(new Set(imageDigests).size, 77, 'No lesson should reuse another lesson’s image file');
});

test('modern topic illustrations render as unique, optimized images for all lessons', () => {
  const { LessonTopicIllustration } = loadTsx('../src/components/LessonStudyTools.tsx', {
    react: { useState: initial => [initial, () => {}], useEffect: () => {} },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../data/lesson-interactions.json': { default:lessonInteractions },
    '../data/lesson-questions.json': { default:lessonQuestionBank },
    '../data/lesson-history-illustrations.json': { default:lessonHistoryIllustrations },
    '../data/lesson-tool-illustrations.json': { default:lessonToolIllustrations },
    './lesson-study-tools.css': {},
  });
  assert.equal(Object.keys(lessonToolIllustrations).length, 77);
  assert.equal(new Set(Object.values(lessonToolIllustrations).map(image => image.src)).size, 77);
  assert.equal(new Set(Object.values(lessonToolIllustrations).map(image => image.alt)).size, 77);
  const imageDigests = [];
  for (const [lessonId, illustration] of Object.entries(lessonToolIllustrations)) {
    const imageBytes = readFileSync(new URL(`../public${illustration.src}`, import.meta.url));
    assertImageAsset(imageBytes, lessonId, 300_000);
    imageDigests.push(createHash('sha256').update(imageBytes).digest('hex'));
    assert.ok(illustration.caption.trim(), `${lessonId} should have a caption`);
    const nodes = flatten(LessonTopicIllustration({ lesson:{ id:lessonId } }));
    const image = nodes.find(node => node.type === 'img');
    assert.equal(image?.props.src, illustration.src);
    assert.equal(image?.props.alt, illustration.alt);
    assert.equal(image?.props.width, String(illustration.width ?? 960));
    assert.equal(image?.props.height, String(illustration.height ?? 960));
    assert.equal(image?.props.loading, 'lazy');
    assert.equal(image?.props.decoding, 'async');
    assert.ok(nodes.some(node => node.type === 'figcaption' && node.props.children === illustration.caption));
  }
  assert.equal(new Set(imageDigests).size, 77, 'No lesson should reuse another lesson’s image file');
  const css = readFileSync(new URL('../src/components/lesson-study-tools.css', import.meta.url), 'utf8');
  assert.match(css, /\.lesson-topic-overview\s*\{[^}]*grid-template-columns:minmax\(0,1fr\) minmax\(220px,\.82fr\)/);
  assert.match(css, /@media \(max-width:760px\)[\s\S]*\.lesson-topic-overview\s*\{[^}]*grid-template-columns:minmax\(0,1fr\)/);
});

test('the woodwork overview shows 25 distinct illustrated products and their tool levels', () => {
  const { WorkpieceGallery, WorkpieceSketch } = loadTsx('../src/components/WorkpieceGallery.tsx', {
    '../data/woodwork-products.json': { default:woodworkProducts },
    './workpiece-gallery.css': {},
    'react/jsx-runtime': { jsx, jsxs:jsx },
  });
  assert.equal(woodworkProducts.length, 25);
  assert.equal(new Set(woodworkProducts.map(product => product.id)).size, 25);
  assert.equal(new Set(woodworkProducts.map(product => product.illustration)).size, 25);
  assert.ok(woodworkProducts.every(product => ['Новичок','Средний','Продвинутый'].includes(product.level)));
  assert.ok(woodworkProducts.every(product => product.tools.length > 0 && product.machines.length > 0 && product.description.trim()));
  const nodes = flatten(WorkpieceGallery());
  const cards = nodes.filter(node => node.type === 'article' && node.props.className === 'workpiece-card');
  const sketchComponents = nodes.filter(node => node.type === WorkpieceSketch);
  const drawings = sketchComponents.flatMap(node => flatten(WorkpieceSketch({ product:node.props.product })))
    .filter(node => node.type === 'svg' && node.props.className === 'workpiece-sketch');
  const titles = nodes.filter(node => node.type === 'h3').map(node => node.props.children);
  assert.ok(nodes.some(node => node.type === 'h2' && node.props.children === '25 примеров столярных и плотницких изделий'));
  assert.equal(cards.length, 25);
  assert.equal(drawings.length, 25);
  assert.deepEqual(titles, woodworkProducts.map(product => product.name));
  assert.deepEqual(drawings.map(node => node.props['aria-label']), woodworkProducts.map(product => `Эскиз изделия: ${product.name}`));
  const css = readFileSync(new URL('../src/components/workpiece-gallery.css', import.meta.url), 'utf8');
  assert.match(css, /\.workpiece-grid\s*\{[^}]*grid-template-columns:repeat\(3/);
  assert.match(css, /@media \(max-width:900px\)[\s\S]*\.workpiece-grid\s*\{[^}]*grid-template-columns:repeat\(2/);
  const materialPage = readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8');
  assert.match(materialPage, /fullProps\.lesson\.id === 'woodwork-overview' && <WorkpieceGallery\/>/);
});

test('deep links align after lazy layout, then restore offscreen section rendering', () => {
  const css = readFileSync(new URL('../src/index.css', import.meta.url), 'utf8');
  assert.match(css, /@supports \(content-visibility:auto\)[\s\S]*\.lesson-section[\s\S]*\.machines-section[\s\S]*\.knowledge-library[\s\S]*content-visibility:auto/);
  assert.match(css, /\.project-band\s*\{[^}]*contain-intrinsic-size:auto 3600px/);
  assert.match(css, /\.project-card\s*\{[^}]*contain-intrinsic-size:auto 480px/);
  assert.match(css, /\.wr-root\s*\{[^}]*contain-intrinsic-size:auto 4800px/);
  assert.match(css, /html\.hash-target-active[\s\S]*content-visibility:visible/);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /window\.location\.hash[\s\S]*hash-target-active/);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /requestAnimationFrame\(monitor\)/);
  assert.match(app, /getComputedStyle\(target\)\.scrollMarginTop/);
  assert.match(app, /lazyLayoutReleaseAttempted/);
  assert.match(app, /classList\.remove\('hash-target-active'\)/);
});

test('beginner mistake guides have complete correction steps and accessible illustrations', () => {
  const mistakes = JSON.parse(readFileSync(new URL('../src/data/beginner-mistakes.json', import.meta.url), 'utf8'));
  assert.equal(mistakes.length, 11);
  assert.ok(mistakes.every(mistake => mistake.title && mistake.description && mistake.steps.length >= 3 && mistake.steps.length <= 5
    && mistake.prevention.length >= 2 && mistake.prevention.length <= 3
    && lessonCatalog.some(lesson => lesson.id === mistake.relatedLessonId)));
  const mobileKnowledgeUrl = new URL('../../woodcraft-mobile/src/data/knowledge.json', import.meta.url);
  if (existsSync(mobileKnowledgeUrl)) {
    const mobileKnowledge = JSON.parse(readFileSync(mobileKnowledgeUrl, 'utf8'));
    assert.deepEqual(mobileKnowledge.mistakes.map(mistake => mistake.id), mistakes.map(mistake => mistake.id));
    assert.ok(mobileKnowledge.mistakes.every(mistake => mistake.steps.length >= 3 && mistake.prevention.length >= 2));
  }

  const { BeginnerMistakes, MistakeIllustration } = loadTsx('../src/components/BeginnerMistakes.tsx', {
    '../data/beginner-mistakes.json': { default:mistakes },
    '../data/lesson-catalog.json': { default:lessonCatalog },
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}` },
    './beginner-mistakes.css': {},
    'react/jsx-runtime': { jsx, jsxs:jsx },
  });
  const nodes = flatten(BeginnerMistakes());
  const cards = nodes.filter(node => node.type === 'article' && String(node.props.className).includes('beginner-mistake-card'));
  assert.equal(cards.length, 11);
  const illustrations = nodes.filter(node => node.type === MistakeIllustration);
  assert.equal(illustrations.length, 11);
  const illustrationImages = illustrations.map(node => MistakeIllustration(node.props)).flat();
  const images = illustrationImages.filter(node => node.type === 'img');
  const inlineDrawings = illustrationImages.filter(node => node.type === 'svg');
  assert.equal(images.length, 11);
  assert.equal(inlineDrawings.length, 0);
  assert.equal(images.filter(node => node.props.alt
    && node.props.loading === 'lazy'
    && node.props.decoding === 'async'
    && node.props.width === '1024'
    && node.props.height === '1024').length, 11);
  assert.ok(images.every(node => node.props.src.startsWith('/images/beginner-mistakes/') && /\.webp$/.test(node.props.src)));
  for (const image of images) {
    const name = image.props.src.split('/').at(-1);
    const asset = readFileSync(new URL(`../public/images/beginner-mistakes/${name}`, import.meta.url));
    if (name.endsWith('.webp')) assert.equal(asset.toString('ascii', 8, 12), 'WEBP');
    else assert.match(asset.toString('utf8'), /<svg[\s>]/);
    assert.ok(asset.byteLength < 300_000, `${name} should stay optimized`);
  }
  assert.equal(nodes.filter(node => node.type === 'ol').length, 11);
  assert.equal(nodes.filter(node => node.type === 'aside').length, 11);
  assert.equal(nodes.filter(node => node.type === 'a' && node.props.className === 'mistake-lesson-link').length, mistakes.length);
  for (const mistake of mistakes) {
    const card = cards.find(node => node.props['data-testid'] === `beginner-mistake-${mistake.id}`);
    assert.equal(card.props.id, `beginner-mistake-${mistake.id}`);
    assert.equal(flatten(card).filter(node => node.type === 'li').length, mistake.steps.length + mistake.prevention.length);
    const lessonLink = flatten(card).find(node => node.type === 'a' && node.props.className === 'mistake-lesson-link');
    assert.ok(lessonLink && lessonCatalog.some(lesson => `/lessons/${lesson.id}` === lessonLink.props.href), `${mistake.id} should link a real lesson`);
  }
});

test('mobile knowledge snapshot includes the remaining structured workshop and practice sections', { skip: !existsSync(new URL('../../woodcraft-mobile/src/data/knowledge.json', import.meta.url)) }, () => {
  const mobileKnowledge = JSON.parse(readFileSync(new URL('../../woodcraft-mobile/src/data/knowledge.json', import.meta.url), 'utf8'));
  const mobileLessons = JSON.parse(readFileSync(new URL('../../woodcraft-mobile/src/data/lessons.json', import.meta.url), 'utf8'));
  const workshopGuide = JSON.parse(readFileSync(new URL('../src/data/workshop-setup-lessons.json', import.meta.url), 'utf8'))[0];
  const workshopTools = JSON.parse(readFileSync(new URL('../src/data/workshop-tools.json', import.meta.url), 'utf8'));
  const practicalArticles = JSON.parse(readFileSync(new URL('../src/data/practical-articles.json', import.meta.url), 'utf8'));
  const practiceTemplates = JSON.parse(readFileSync(new URL('../src/data/practice-templates.json', import.meta.url), 'utf8'));
  const roadmap = JSON.parse(readFileSync(new URL('../src/data/roadmap.json', import.meta.url), 'utf8'));
  const productIdeas = JSON.parse(readFileSync(new URL('../src/data/woodwork-products.json', import.meta.url), 'utf8'));
  const referencesSource = readFileSync(new URL('../src/data/workshopReference.ts', import.meta.url), 'utf8');
  const referencesCompiled = ts.transpileModule(referencesSource, {
    compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2020 },
  }).outputText;
  const referencesExports = {};
  runInNewContext(referencesCompiled, { exports:referencesExports });
  const references = referencesExports.referenceSections;

  assert.equal(mobileKnowledge.workshopGuide.id, workshopGuide.id);
  assert.notEqual(mobileKnowledge.workshopGuide.title, workshopGuide.title);
  assert.equal('description' in mobileKnowledge.workshopGuide, false);
  assert.deepEqual(mobileKnowledge.workshopTools.map(item => item.id), workshopTools.map(item => item.id));
  assert.deepEqual(mobileKnowledge.practicalArticles.map(item => item.id), practicalArticles.map(item => item.id));
  assert.deepEqual(mobileKnowledge.practiceTemplates.map(item => item.id), practiceTemplates.map(item => item.id));
  assert.deepEqual(mobileKnowledge.offcutExercises.map(item => item.id), Array.from(offcutExercises, item => item.id));
  assert.deepEqual(mobileKnowledge.roadmap.stages.map(item => item.id), roadmap.stages.map(item => item.id));
  assert.deepEqual(mobileKnowledge.productIdeas.map(item => item.id), productIdeas.map(item => item.id));
  assert.deepEqual(mobileKnowledge.workshopReferences.map(item => item.id), Array.from(references, item => item.id));
  assert.equal(mobileKnowledge.productIdeas.length, 25);
  assert.ok(mobileLessons.every(lesson => !Array.isArray(lesson.mistakes)
    || !Array.isArray(lesson.typicalMistakes)
    || JSON.stringify(lesson.mistakes) !== JSON.stringify(lesson.typicalMistakes)),
  'mobile lessons should not export the same mistake list under two names');
  const workshopLesson = mobileLessons.find(lesson => lesson.id === workshopGuide.id);
  assert.deepEqual(Object.keys(mobileKnowledge.workshopGuide.content), ['checklist']);
  assert.ok(workshopLesson && !('intro' in workshopLesson) && !('safety' in workshopLesson) && !('typicalMistakes' in workshopLesson));
  assert.ok(workshopLesson && !('checklist' in workshopLesson.workshopGuide));
});

test('post-route learning page links real lesson and project directions from route, footer, FAQ and notes', () => {
  const { LearningGrowth } = loadTsx('../src/components/LearningGrowth.tsx', {
    './learning-growth.css': {},
    'react/jsx-runtime': { jsx, jsxs:jsx },
  });
  const pageNodes = flatten(LearningGrowth());
  assert.equal(pageNodes.filter(node => node.type === 'article' && node.props.className === 'learning-growth-card').length, 5);
  const hrefs = pageNodes.filter(node => node.type === 'a').map(node => node.props.href);
  for (const href of [
    '/lessons/joint-tenon','/projects/stool','/projects/bed',
    '/lessons/table-saw','/lessons/wood-carving','/lessons/restoration_assessment',
  ]) assert.ok(hrefs.includes(href), `Missing learning direction link ${href}`);

  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /href="\/growth" data-testid="learning-growth-footer-link"/);
  assert.match(app, /nav-link-contact/);
  assert.match(app, /masterNotes\[quoteIndex\]\.links\.map/);
  assert.match(app, /'after-route': \[\{ label:'Куда расти после курса', href:'\/growth' \}\]/);
  const roadmap = readFileSync(new URL('../src/components/WorkshopRoadmap.tsx', import.meta.url), 'utf8');
  assert.match(roadmap, /href="\/growth" data-testid="roadmap-learning-growth-link"/);

  const { additionalFaq } = loadTsx('../src/data/additionalFaq.ts');
  const newFaqIds = ['offcut-practice','material-reserve','sheet-estimate','after-route'];
  for (const id of newFaqIds) assert.ok(additionalFaq.some(item => item.id === id), `Missing FAQ ${id}`);
});

test('the joinery gallery opens three accessible 3D models only after selection', () => {
  let selected = null;
  const { JoineryComparison } = loadTsx('../src/components/JoineryComparison.tsx', {
    react: {
      lazy:() => 'LazyJoineryViewer',
      Suspense:'Suspense',
      useState:() => [selected, update => { selected = typeof update === 'function' ? update(selected) : update; }],
    },
    './JoinerySketch': { JoinerySketch:props => jsx('JoinerySketch',props) },
    'react/jsx-runtime': { jsx, jsxs:jsx },
  });
  const render = () => flatten(JoineryComparison());
  let nodes = render();
  const choices = nodes.filter(node => /^joinery-model-select-/.test(node.props['data-testid'] ?? ''));
  assert.equal(choices.length, 3);
  assert.ok(!nodes.some(node => node.type === 'LazyJoineryViewer'), 'The Three.js chunk should remain unloaded until requested');
  choices.find(node => node.props['data-testid'] === 'joinery-model-select-dovetail').props.onClick();
  nodes = render();
  assert.ok(nodes.some(node => node.type === 'LazyJoineryViewer' && node.props.kind === 'dovetail'));
  assert.equal(nodes.find(node => node.props['data-testid'] === 'joinery-model-select-dovetail').props['aria-pressed'], true);
  const viewer = readFileSync(new URL('../src/components/JoineryViewer.tsx', import.meta.url), 'utf8');
  assert.match(viewer, /GLTFLoader/);
  assert.match(viewer, /OrbitControls/);
  assert.match(viewer, /mode === 'exploded'/);
  assert.match(viewer, /aria-label="Увеличить модель"/);
});

test('each project has a real downloadable PDF scheme and compact glTF joint models', () => {
  const pdfDirectory = new URL('../public/project-schemes/', import.meta.url);
  const pdfFiles = readdirSync(pdfDirectory).filter(name => name.endsWith('.pdf'));
  assert.equal(pdfFiles.length, projectCatalog.length);
  for (const project of projectCatalog) {
    const bytes = readFileSync(new URL(`../public/project-schemes/${project.id}.pdf`, import.meta.url));
    assert.equal(bytes.toString('ascii', 0, 5), '%PDF-');
    assert.ok(bytes.length < 100_000, `${project.id} PDF should remain lightweight (${bytes.length} bytes)`);
  }

  const modelFiles = readdirSync(new URL('../public/models/joinery/', import.meta.url)).filter(name => name.endsWith('.glb'));
  assert.deepEqual(modelFiles.sort(), ['dovetail.glb','finger-joint.glb','mortise-tenon.glb']);
  for (const filename of modelFiles) {
    const bytes = readFileSync(new URL(`../public/models/joinery/${filename}`, import.meta.url));
    assert.equal(bytes.toString('ascii',0,4), 'glTF');
    assert.equal(bytes.readUInt32LE(4), 2);
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    const jsonLength = bytes.readUInt32LE(12);
    const model = JSON.parse(bytes.toString('utf8',20,20+jsonLength).trim());
    assert.ok(model.nodes.some(node => node.name.startsWith('male-')));
    assert.ok(model.nodes.some(node => node.name.startsWith('female-')));
    assert.ok(bytes.length < 40_000, `${filename} should stay small for on-demand loading`);
  }
});

test('all lesson histories are unique and immediately visible without disclosure pluses', () => {
  const exports = loadTsx('../src/components/LessonStudyTools.tsx', {
    react: { useState: initial => [initial, () => {}], useEffect: () => {} },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../data/lesson-interactions.json': { default:lessonInteractions },
    '../data/lesson-questions.json': { default:lessonQuestionBank },
    '../data/lesson-history-illustrations.json': { default:lessonHistoryIllustrations },
    '../data/lesson-tool-illustrations.json': { default:lessonToolIllustrations },
    './lesson-study-tools.css': {},
  });
  const lessons = lessonCatalog;
  const lessonIds = lessons.map(lesson => lesson.id);
  const historyById = lessonInteractions.lessonHistoryById;
  assert.equal(lessons.length, 78);
  assert.equal(new Set(lessonIds).size, lessonIds.length, 'Lesson IDs should be unique');
  const articleLessons = lessons.filter(lesson => lesson.id !== 'workshop_setup_guide');
  assert.deepEqual(Object.keys(historyById).sort(), articleLessons.map(lesson => lesson.id).sort(), 'Standard lessons retain their custom history');
  assert.deepEqual(Object.keys(lessonHistoryIllustrations).sort(), articleLessons.map(lesson => lesson.id).sort(), 'Standard lessons retain their matching history illustration');
  assert.deepEqual(Object.keys(lessonToolIllustrations).sort(), articleLessons.map(lesson => lesson.id).sort(), 'Standard lessons retain their matching modern illustration');
  assert.ok(lessonDetails.workshop_setup_guide.workshopGuide.history, 'The guide contains its own history section');
  const normalize = value => value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru');
  assert.equal(new Set(Object.values(historyById).map(normalize)).size, articleLessons.length, 'No lesson history may be repeated');
  for (const lesson of articleLessons) {
    const nodes = flatten(exports.LessonHistoryDisclosure({ lesson }));
    const paragraph = nodes.find(node => node.type === 'p')?.props.children;
    assert.equal(paragraph, historyById[lesson.id], `${lesson.id} should render its own history`);
    assert.ok(nodes.some(node => node.type === 'h3' && node.props.children === 'Историческая справка'));
    assert.ok(nodes.some(node => node.type === 'p'));
    assert.ok(!nodes.some(node => node.type === 'details' || node.type === 'summary'));
    assert.ok(!nodes.some(node => node.props.children === '+'));
  }
});

test('pneumatic fastening is a standalone power-tool lesson, not a fasteners article', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const reference = readFileSync(new URL('../src/data/workshopReference.ts', import.meta.url), 'utf8');
  const lesson = app.match(/\{\s*id:'pneumatic-fasteners',\s*category:'Электроинструмент'[\s\S]*?safety:'([^']+)'/);
  assert.ok(lesson, 'The lesson belongs to the power-tool catalog');
  assert.match(lesson[0], /Пневмонейлер и скобозабиватель/);
  assert.match(lesson[0], /скобы не взаимозаменяемы/);
  assert.match(lesson[0], /сбросьте остаточное давление/);
  assert.match(app, /lessonIds:\[[^\]]*'pneumatic-fasteners'[^\]]*\]/);
  assert.ok(lessonInteractions.lessonOverrides['pneumatic-fasteners'].checklist.length >= 4);
  assert.equal(lessonInteractions.lessonOverrides['pneumatic-fasteners'].quiz.length, 3);
  assert.ok(lessonInteractions.lessonHistoryById['pneumatic-fasteners']);
  assert.ok(!reference.includes("title: 'Пневмонейлер и скобозабивной пистолет'"));
  assert.doesNotMatch(reference, /alt:.*пневмонейлер/i);
  assert.doesNotMatch(reference, /caption:.*пневмонейлер/i);
  assert.match(reference, /href: '\/lessons\/pneumatic-fasteners'/);
  assert.match(lessonToolIllustrations['pneumatic-fasteners'].alt, /пневмонейлер.*скобозабиватель/i);
  assert.match(lessonHistoryIllustrations['pneumatic-fasteners'].alt, /молотком/i);
});

test('corded and cordless lesson compares real use and renders its own study data', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const lesson = app.match(/\{\s*id:'corded-vs-cordless'[\s\S]*?\n  \},/);
  assert.ok(lesson, 'A standalone lesson should be present in the catalog');
  assert.match(lesson[0], /category:'Электроинструмент'/);
  assert.match(lesson[0], /Сетевой и аккумуляторный электроинструмент/);
  assert.match(lesson[0], /напряжение.*ватт-часах/);
  assert.match(lesson[0], /мобильность и обращение/);
  assert.match(lesson[0], /Кабель.*вне траектории/);
  assert.match(app, /lessonIds:\[[^\]]*'corded-vs-cordless'[^\]]*\]/);
  const interaction = lessonInteractions.lessonOverrides['corded-vs-cordless'];
  assert.equal(interaction.checklist.length, 5);
  assert.equal(interaction.quiz.length, 3);
  assert.ok(lessonInteractions.lessonHistoryById['corded-vs-cordless']);
  assert.match(lessonToolIllustrations['corded-vs-cordless'].alt, /сетевая.*проводом.*аккумуляторный.*батареей/i);
  assert.match(lessonHistoryIllustrations['corded-vs-cordless'].alt, /кабелем.*аккумуляторным/i);
});

test('corded and cordless comparison is an accessible, horizontally scrollable table', () => {
  const icons = new Proxy({}, { get: () => 'Icon' });
  const { MaterialPage } = loadTsx('../src/pages/MaterialPage.tsx', {
    react: {
      useEffect: () => {},
      useRef: initial => ({ current:initial }),
      useState: initial => [initial, () => {}],
    },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    'lucide-react': icons,
    '../components/ConnectionLessonContent': { ConnectionLessonContent:'ConnectionLessonContent' },
    '../components/RestorationLessonBody': { RestorationLessonBody:'RestorationLessonBody' },
    '../components/RestorationSeeAlso': { RestorationSeeAlso:'RestorationSeeAlso' },
    '../components/LessonSteps': { LessonSteps:'LessonSteps' },
    '../components/LessonTakeaways': { LessonTakeaways:'LessonTakeaways' },
    '../components/CncLessonContent': { CncLessonContent:'CncLessonContent' },
    '../components/LessonStructuredDetails': { LessonStructuredDetails:'LessonStructuredDetails' },
    '../components/LessonStudyTools': {
      LessonHistoryDisclosure:'LessonHistoryDisclosure',
      LessonStudyTools:'LessonStudyTools',
      LessonTopicIllustration:'LessonTopicIllustration',
    },
    '../components/LessonMistakes': { LessonMistakes:'LessonMistakes' },
    '../components/ChecklistPrintButton': { ChecklistPrintButton:'ChecklistPrintButton' },
    '../components/LessonPrintButton': { LessonPrintButton:'LessonPrintButton' },
    '../components/LessonCrossReferences': { LessonCrossReferences:'LessonCrossReferences' },
    '../components/RelatedMaterials': { MaterialBreadcrumbs:'MaterialBreadcrumbs', RelatedMaterials:'RelatedMaterials' },
    '../components/ProjectDetailsTabs': { ProjectDetailsTabs:'ProjectDetailsTabs' },
    '../components/WorkpieceGallery': { WorkpieceGallery:'WorkpieceGallery' },
    '../components/WorkshopSetupGuide': { LessonWorkshopGuideLink:'LessonWorkshopGuideLink', WorkshopSetupGuideArticle:'WorkshopSetupGuideArticle' },
    '../data/lesson-content-sections.json': { default:lessonContentSections },
    '../data/lesson-details.json': { default:lessonDetails },
    '../data/project-details.json': { default:projectDetails },
    '../lib/analytics': { trackEvent: () => {} },
    '../lib/materialRoutes': { lessonPath:id => `/lessons/${id}`, projectPath:id => `/projects/${id}` },
    '../lib/siteConfig': { CONTACT_EMAIL:'tsf@chvladisl.ru' },
    './material-page.css': {},
  });
  const nodes = flatten(MaterialPage({
    kind:'lesson',
    lesson:{
      id:'corded-vs-cordless',category:'Электроинструмент',
      title:'Сетевой и аккумуляторный электроинструмент',summary:'Сравнение вариантов.',
      duration:'18 мин',intro:'Сравниваем два типа питания.',steps:[],safety:'Соблюдайте инструкции.',
    },
    level:'Средний',links:[],
  }));
  const region = nodes.find(node => node.type === 'div' && node.props.role === 'region'
    && node.props['aria-label'] === 'Как выбрать источник питания под работу в мастерской');
  const table = nodes.find(node => node.type === 'table' && node.props.className === 'lesson-comparison-table');
  assert.equal(region.props.tabIndex, 0);
  assert.ok(table);
  assert.equal(nodes.filter(node => node.type === 'th' && node.props.scope === 'col').length, 3);
  assert.equal(nodes.filter(node => node.type === 'th' && node.props.scope === 'row').length, 6);
  assert.ok(nodes.some(node => node.type === 'td' && node.props.children === 'Съёмная батарея; нужна совместимая заряженная батарея.'));
});

test('woodworking glossary has required terms, real links, and searchable phrases', () => {
  const terms = glossaryGroups.flatMap(group => group.terms);
  const ids = terms.map(item => item.id);
  const sentenceCount = text => (text.match(/[.!?](?=\s|$)/g) ?? []).length;
  for (const item of terms) {
    const sentences = sentenceCount(item.definition);
    assert.ok(sentences >= 3 && sentences <= 4, `${item.term} should have three or four sentences, got ${sentences}`);
  }
  const requiredTerms = [
    'Царга', 'Филёнка', 'Горбыль', 'Обзол', 'Шип-паз', 'Ласточкин хвост', 'Шкант', 'Нагель',
    'Сухая сборка', 'Вполдерева', 'Заплечик', 'Рейсмус', 'Малка', 'Зенковка', 'Потай',
    'Шпунт', 'Гребёнка', 'Фуганок', 'Торцевой рез', 'Коробление', 'Усушка', 'Свилеватость',
    'Заболонь', 'Ядро', 'Лак', 'Масло', 'Олифа', 'Фрезер', 'Присадочный фрезер',
    'Кондуктор', 'Струбцина', 'Клин', 'Зенкование', 'Калибровка', 'Шлифовка', 'P-градация',
    'Верстак', 'Ножовка', 'Рулетка', 'Сверлильный станок', 'Торцовочная пила', 'Ленточная пила',
    'Эксцентриковая шлифмашина', 'Киянка', 'Шуруп', 'Столярный клей', 'Доска', 'Пиломатериал',
    'Сучок', 'Кромка', 'Ламель', 'Базовая кромка', 'Разметка', 'Раскрой', 'Пропил',
    'Стружка', 'Обрезок', 'Заготовка', 'Воск', 'Древесная пыль', 'Реставрация', 'Патина', 'Шеллак',
  ];

  assert.equal(terms.length, 83);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(Array.from(glossaryGroups, group => group.title), ['Инструменты', 'Соединения', 'Материал', 'Подготовка и обработка', 'Отделка', 'История ремесла']);
  for (const required of requiredTerms) {
    assert.ok(terms.some(item => item.term.toLocaleLowerCase('ru-RU') === required.toLocaleLowerCase('ru-RU')
      || item.searchTerms.some(searchTerm => searchTerm.toLocaleLowerCase('ru-RU') === required.toLocaleLowerCase('ru-RU'))), `Missing glossary term or alias: ${required}`);
  }

  for (const item of terms) {
    const targetIds = item.target.kind === 'lesson'
      ? lessonCatalog.map(lesson => lesson.id)
      : projectCatalog.map(project => project.id);
    assert.ok(targetIds.includes(item.target.id), `${item.term} points to missing ${item.target.kind} ${item.target.id}`);
    assert.equal(item.category, glossaryGroups.find(group => group.terms.some(term => term.id === item.id))?.title);
    assert.ok(['Первые уроки','Базовые','Продвинутые'].includes(item.level), `${item.term} needs a level`);
    assert.ok(item.related.length >= 1 && item.related.length <= 2, `${item.term} needs one or two related terms`);
    assert.ok(item.related.every(relatedId => ids.includes(relatedId) && relatedId !== item.id), `${item.term} has invalid related terms`);
  }

  const tsarga = terms.find(item => item.term === 'Царга');
  assert.ok(tsarga?.searchTerms.includes('что такое царга'));
  assert.equal(tsarga?.target.kind, 'project');
  assert.equal(tsarga?.target.id, 'bed');
  assert.equal(terms.filter(item => item.diagram).length, 8);
  assert.ok(terms.filter(item => item.diagram).every(item => ['mortise-tenon','tenon','mortise','shoulder','tongue-groove','finger-joint','half-lap','dovetail'].includes(item.diagram)));
  assert.ok(terms.find(item => item.id === 'wood-screw')?.fallbackLink?.href.includes('beginner-mistake-screw-split-near-edge'));
  assert.ok(terms.find(item => item.id === 'wood-dust')?.fallbackLink?.href === '#safety');
  assert.ok(terms.find(item => item.id === 'slab-edge')?.fallbackLink?.href === '#practical-article-choose-wood-for-first-project');
  const distinctionNotes = terms.map(item => item.notConfuse).filter(Boolean);
  assert.equal(new Set(distinctionNotes).size, distinctionNotes.length, 'glossary distinction notes should not repeat verbatim');
  assert.match(terms.find(item => item.id === 'tenon')?.notConfuse ?? '', /Шип формируют из конца самой детали/);
  assert.match(terms.find(item => item.id === 'varnish')?.notConfuse ?? '', /Лак после высыхания образует/);

  const search = readFileSync(new URL('../src/components/GlobalSearch.tsx', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const glossary = readFileSync(new URL('../src/components/GlossarySection.tsx', import.meta.url), 'utf8');
  const termCard = readFileSync(new URL('../src/components/TermCard.tsx', import.meta.url), 'utf8');
  const alphabet = readFileSync(new URL('../src/components/AlphabetIndex.tsx', import.meta.url), 'utf8');
  const diagrams = readFileSync(new URL('../src/components/JointDiagram.tsx', import.meta.url), 'utf8');
  const glossaryCss = readFileSync(new URL('../src/components/glossary.css', import.meta.url), 'utf8');
  const practicalArticles = readFileSync(new URL('../src/components/PracticalKnowledgeArticles.tsx', import.meta.url), 'utf8');
  assert.match(search, /matches\(glossaryTerms, query/);
  assert.match(search, /\/knowledge#glossary-\$\{item\.id\}/);
  assert.match(app, /\/knowledge#glossary','Глоссарий'/);
  assert.match(app, /\['glossary','\/knowledge'\]/);
  assert.match(app, /targetId\.startsWith\('glossary-'\)/);
  assert.match(glossary, /woodcraft_glossary_open/);
  assert.match(glossary, /<TermCard/);
  assert.match(termCard, /aria-expanded=\{isOpen\}/);
  assert.match(termCard, /term-\$\{letterAnchor\}/);
  assert.match(termCard, /glossary-category-\$\{categoryId\}/);
  assert.match(termCard, /link-glossary-fallback/);
  assert.match(alphabet, /disabled=\{!availableLetters\.has\(letter\)\}/);
  assert.match(glossaryCss, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); align-items: start/);
  assert.match(glossaryCss, /break-inside: avoid/);
  assert.match(glossaryCss, /\.dark \.glossary-section/);
  assert.match(glossaryCss, /grid-template-columns: minmax\(0, 1fr\) auto/);
  assert.match(practicalArticles, /id=\{`practical-article-\$\{article\.id\}`\}/);
  assert.match(diagrams, /M84 12h48m-8-5 8 5-8 5/);
  assert.match(diagrams, /partLabels/);

  const cardExports = loadTsx('../src/components/TermCard.tsx', {
    'lucide-react': { ChevronDown:'ChevronDown', ExternalLink:'ExternalLink' },
    '../data/lesson-catalog.json': { default:lessonCatalog },
    '../data/project-catalog.json': { default:projectCatalog },
    '../data/glossary': { glossaryTerms },
    '../lib/materialRoutes': { lessonPath:id => `/lesson/${id}`, projectPath:id => `/project/${id}` },
    './JointDiagram': { JointDiagram:'JointDiagram' },
    'react/jsx-runtime': { jsx, jsxs, Fragment:'Fragment' },
  });
  const screw = terms.find(item => item.id === 'wood-screw');
  let toggled = false;
  const cardNodes = flatten(cardExports.TermCard({
    item:screw,
    categoryId:'tools',
    query:'шуруп',
    isOpen:true,
    letterAnchor:'Ш',
    onToggle:() => { toggled = true; },
    onRelated:() => {},
  }));
  assert.ok(cardNodes.some(node => node.props.id === 'glossary-wood-screw'));
  assert.equal(byTestId(cardNodes, 'toggle-glossary-term-wood-screw').props['aria-expanded'], true);
  assert.equal(byTestId(cardNodes, 'link-glossary-fallback-wood-screw').props.href, screw.fallbackLink.href);
  assert.ok(cardNodes.some(node => node.props.id === 'term-Ш'));
  byTestId(cardNodes, 'toggle-glossary-term-wood-screw').props.onClick();
  assert.equal(toggled, true);
  assert.ok(cardExports.previewDefinition('Слово. '.repeat(40)).length <= 90);

  const alphabetExports = loadTsx('../src/components/AlphabetIndex.tsx', {
    'react/jsx-runtime': { jsx, jsxs, Fragment:'Fragment' },
  });
  const selectedLetters = [];
  const letterNodes = flatten(alphabetExports.AlphabetIndex({
    availableLetters:new Set(['А','Ш']),
    activeLetter:'Ш',
    onSelect:letter => selectedLetters.push(letter),
  }));
  assert.equal(byTestId(letterNodes, 'glossary-letter-Ъ').props.disabled, true);
  assert.equal(byTestId(letterNodes, 'glossary-letter-Ш').props['aria-current'], 'true');
  byTestId(letterNodes, 'glossary-letter-Ш').props.onClick();
  assert.deepEqual(selectedLetters, ['Ш']);
});

test('offcut exercises cover both route stages and keep separate local progress', () => {
  const roadmap = JSON.parse(readFileSync(new URL('../src/data/roadmap.json', import.meta.url), 'utf8'));
  const firstStage = roadmap.stages.find(stage => stage.id === 'workplace');
  const secondStage = roadmap.stages.find(stage => stage.id === 'measure-and-wood');
  const ids = Array.from(offcutExercises, exercise => exercise.id);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const component = readFileSync(new URL('../src/components/OffcutExercises.tsx', import.meta.url), 'utf8');

  assert.equal(offcutExercises.length, 10);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(offcutExercises.every(exercise => exercise.skill && exercise.tools.length > 0 && exercise.readyWhen));
  assert.deepEqual(Array.from(firstStage.exerciseIds), ids.slice(0, 4));
  assert.deepEqual(Array.from(secondStage.exerciseIds), ids.slice(4));
  assert.equal(offcutExports.OFFCUT_EXERCISES_STORAGE_KEY, 'masterskaya-offcut-exercises-v1');
  assert.match(component, /filter\(exercise => exercise\.tools\.includes\(selectedTool\)\)/);
  assert.match(component, /type="checkbox"/);
  assert.match(app, /localStorage\.setItem\(OFFCUT_EXERCISES_STORAGE_KEY/);
  assert.match(app, /LazyOffcutExercises completedIds=\{completedOffcutExercises\}/);
});

test('all lesson pages have three lesson-specific questions without changing main progress', () => {
  const lessons = JSON.parse(readFileSync(new URL('../src/data/lesson-catalog.json', import.meta.url), 'utf8'));
  const questionBank = JSON.parse(readFileSync(new URL('../src/data/lesson-questions.json', import.meta.url), 'utf8'));
  const interactions = JSON.parse(readFileSync(new URL('../src/data/lesson-interactions.json', import.meta.url), 'utf8'));
  const studyTools = readFileSync(new URL('../src/components/LessonStudyTools.tsx', import.meta.url), 'utf8');
  const lessonModal = readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8');

  assert.equal(lessons.length, 78);
  assert.equal(Object.keys(questionBank).length, 65);
  for (const lesson of lessons) {
    const questions = questionBank[lesson.id] ?? interactions.lessonOverrides[lesson.id]?.quiz;
    assert.ok(Array.isArray(questions), `missing a lesson quiz for ${lesson.id}`);
    assert.equal(questions.length, 3, `expected 3 questions for ${lesson.id}`);
    assert.equal(new Set(questions.map(item => item.question)).size, 3);
    for (const item of questions) {
      assert.equal(item.answers.length, 3, `${lesson.id}: expected 3 answer choices`);
      assert.ok(item.correctIndex >= 0 && item.correctIndex < item.answers.length, `${lesson.id}: invalid correct answer`);
      assert.ok(item.explanation && !/\[L\d+/.test(item.explanation), `${lesson.id}: missing or cited explanation`);
    }
  }
  assert.match(studyTools, /lessonQuestions\[lesson\.id\]/);
  assert.match(studyTools, /quizVersion: QUIZ_VERSION/);
  assert.match(lessonModal, /<LessonStudyTools lesson=\{fullLesson\}\/>/);
});

test('gamification achievements and the shelf challenge expose honest accessible progress', () => {
  const components = loadTsx('../src/components/gamification/Gamification.tsx', {
    react:{ useState:initial => [initial, () => {}] },
    'react/jsx-runtime':{ jsx, jsxs:jsx },
    'lucide-react':{ ArrowUpRight:'ArrowUpRight', Check:'Check', ChevronDown:'ChevronDown' },
    './gamification.css':{},
  });
  const badgeNodes = flatten(components.AchievementBadge({
    title:'Пять уроков',
    description:'Пройдите пять уроков.',
    icon:'book',
    unlocked:false,
    progress:{ current:2, target:5, unit:'уроков' },
  }));
  const badgeProgress = byTestId(badgeNodes, 'achievement-progress-пять-уроков');
  assert.equal(badgeProgress.props.role, 'progressbar');
  assert.equal(badgeProgress.props['aria-valuenow'], 2);
  assert.equal(badgeProgress.props['aria-valuetext'], '2 из 5 уроков');

  const challengeNodes = flatten(components.ChallengeBlock({
    title:'Маршрут полки',
    description:'Три небольших практических шага.',
    steps:[
      { title:'Разметить детали', href:'/lessons/measure', completed:true },
      { title:'Сделать пробный рез', href:'/lessons/saw', completed:false, onComplete:() => {} },
    ],
  }));
  const challengeProgress = challengeNodes.find(node => node.props.role === 'progressbar');
  assert.equal(challengeProgress.props['aria-valuenow'], 1);
  assert.equal(byTestId(challengeNodes, 'challenge-mark-маршрут-полки-2').props.disabled, false);
  assert.equal(challengeNodes.some(node => node.props['data-testid'] === 'challenge-mark-маршрут-полки-1'), false);
});

test('each route stage has five non-blocking questions with separate saved results', () => {
  const roadmap = JSON.parse(readFileSync(new URL('../src/data/roadmap.json', import.meta.url), 'utf8'));
  const questions = roadmapQuizExports.roadmapStageQuestions;
  const roadmapComponent = readFileSync(new URL('../src/components/WorkshopRoadmap.tsx', import.meta.url), 'utf8');
  const quizComponent = readFileSync(new URL('../src/components/RoadmapStageQuiz.tsx', import.meta.url), 'utf8');
  const backup = readFileSync(new URL('../src/components/ProgressBackupControls.tsx', import.meta.url), 'utf8');

  assert.equal(roadmapQuizExports.ROADMAP_QUIZ_STORAGE_KEY, 'masterskaya-roadmap-quiz-v1');
  assert.equal(Object.keys(questions).length, roadmap.stages.length);
  const routeAnswers = Object.values(questions).flatMap(stage => stage.flatMap(question => question.answers));
  const lessonAnswers = Object.values(lessonInteractions.categories).flatMap(category => category.quiz.flatMap(question => question.answers));
  assert.equal(routeAnswers.filter(answer => lessonAnswers.includes(answer)).length, 0, 'route and lesson quizzes should not repeat answer text verbatim');
  for (const stage of roadmap.stages) {
    const stageQuestions = questions[stage.quizId ?? stage.id];
    assert.equal(stageQuestions.length, 5, `expected 5 questions for ${stage.id}`);
    for (const question of stageQuestions) {
      assert.equal(question.answers.length, 3);
      assert.ok(question.correctIndex >= 0 && question.correctIndex < question.answers.length);
      assert.ok(question.explanation);
    }
  }
  assert.match(roadmapComponent, /localStorage\.setItem\(ROADMAP_QUIZ_STORAGE_KEY/);
  assert.match(roadmapComponent, /<RoadmapStageQuiz/);
  assert.match(quizComponent, /Result saves separately|Результат сохраняется отдельно/);
  assert.match(backup, /onRestoreRoadmapQuizProgress/);
});

test('material pickers return three species and keep finish advice conditional', () => {
  assert.equal(pickerExports.woodQuestions.length, 4);
  assert.equal(pickerExports.finishQuestions.length, 4);
  assert.equal(pickerExports.getWoodSpeciesRecommendations({use:'carving',priority:'',appearance:'light',experience:'beginner'}).length, 0);
  const carving = pickerExports.getWoodSpeciesRecommendations({ use:'carving', priority:'easy', appearance:'light', experience:'beginner' });
  assert.equal(carving.length, 3);
  assert.ok(carving.some(({ item }) => item.id === 'linden'));
  const outdoors = pickerExports.getWoodSpeciesRecommendations({ use:'outdoor', priority:'wear', appearance:'any', experience:'experienced' });
  assert.equal(outdoors.length, 3);
  assert.equal(outdoors[0].item.id, 'larch');
  assert.equal(pickerExports.getFinishRecommendation({ use:'wet-or-outdoor', surface:'film', maintenance:'film-care', trial:'yes' }).requiresRatedProduct, true);
  assert.equal(pickerExports.getFinishRecommendation({ use:'dry-interior', surface:'film', maintenance:'film-care', trial:'yes' }).title, 'Ориентир: лак');
  assert.equal(pickerExports.getFinishRecommendation({ use:'dry-interior', surface:'grain', maintenance:'local', trial:'yes' }).title, 'Ориентир: масло');
});

test('knowledge page has complete FAQ levels, recommendation focus, material cards and linked mistake categories', () => {
  const appSource = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const pickerSource = readFileSync(new URL('../src/components/MaterialPickers.tsx', import.meta.url), 'utf8');
  const speciesGuideSource = readFileSync(new URL('../src/components/WoodSpeciesGuide.tsx', import.meta.url), 'utf8');
  const mistakesSource = readFileSync(new URL('../src/components/BeginnerMistakes.tsx', import.meta.url), 'utf8');
  const additionalFaqSource = readFileSync(new URL('../src/data/additionalFaq.ts', import.meta.url), 'utf8');
  const faqAnswers = [...additionalFaqSource.matchAll(/answer:'([^']+)'/g)].map(match => match[1]);
  assert.equal(faqAnswers.length, 16);
  assert.ok(faqAnswers.every(answer => answer.trim().length > 20));
  assert.match(additionalFaqSource, /level:'Продвинутый'/);
  assert.match(appSource, /faqLevelFilter === 'Все' \|\| faqLevelOf\(item\) === faqLevelFilter/);
  assert.match(appSource, /faq-level-filters/);
  assert.match(appSource, /faqQuery/);
  assert.match(appSource, /faq-related-links/);
  assert.match(pickerSource, /disabled=\{!complete\}/);
  assert.match(pickerSource, /new CustomEvent\('wood-species-recommendations'/);
  assert.match(speciesGuideSource, /scrollIntoView\(\{ behavior:'smooth'/);
  assert.match(speciesGuideSource, /species-card-highlight/);
  assert.match(speciesGuideSource, /setTimeout\(\(\) => setHighlighted/);
  assert.match(mistakesSource, /const categoryTone/);
  assert.match(mistakesSource, /const lessonTitles = new Map\(lessonCatalogData\.map/);
  assert.equal(woodSpeciesCatalog.every(item => item.applications.length >= 1 && item.similar && item.hardness && item.color && item.texture), true);
  assert.match(appSource, /<h4>Массив<\/h4>/);
  assert.match(appSource, /<h4>Фанера<\/h4>/);
  assert.match(appSource, /<h4>ДСП и МДФ<\/h4>/);
  assert.match(appSource, /маркировку, пригодность для помещения\/улицы/);
  assert.match(appSource, /Влажность не угадывают/);
});
