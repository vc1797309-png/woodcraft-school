import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function load(path, dependencies = {}) {
  const exports = {};
  const code = ts.transpileModule(readFileSync(new URL(path, import.meta.url), 'utf8'), {
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX},
  }).outputText;
  runInNewContext(code, {exports,URL,require(name) {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  }});
  return exports;
}
const links = load('../src/data/links.ts');
const routes = load('../src/lib/materialRoutes.ts');
const lessonCatalog = JSON.parse(readFileSync(new URL('../src/data/lesson-catalog.json', import.meta.url), 'utf8'));
const lessonDetails = JSON.parse(readFileSync(new URL('../src/data/lesson-details.json', import.meta.url), 'utf8'));
const projectCatalog = JSON.parse(readFileSync(new URL('../src/data/project-catalog.json', import.meta.url), 'utf8'));
const projectDetails = JSON.parse(readFileSync(new URL('../src/data/project-details.json', import.meta.url), 'utf8'));
const projectWoodSpecies = JSON.parse(readFileSync(new URL('../src/data/project-wood-species.json', import.meta.url), 'utf8'));
const woodSpeciesCatalog = JSON.parse(readFileSync(new URL('../src/data/wood-species.json', import.meta.url), 'utf8'));
const lessons = lessonCatalog.map(lesson => ({ ...lesson, ...lessonDetails[lesson.id] }));
const projects = projectCatalog.map(project => ({ ...project, ...projectDetails[project.id] }));
const schema = load('../src/lib/structuredData.ts', {'../data/links':links,'./materialRoutes':routes});
const level = lesson => ['Новичок','Средний','Продвинутый'].includes(lesson.level)
  ? lesson.level : lessons.indexOf(lesson) < 14 ? 'Новичок' : lessons.indexOf(lesson) < 22 ? 'Средний' : 'Продвинутый';

test('all real lessons, projects and species have valid contextual links', () => {
  assert.equal(lessons.length, 78);
  assert.equal(projects.length, 16);
  assert.deepEqual(Object.keys(links.lessonLinks).sort(), lessons.map(l => l.id).sort());
  assert.deepEqual(Object.keys(links.projectLinks).sort(), projects.map(p => p.id).sort());
  assert.equal(woodSpeciesCatalog.length, 20);
  for (const lesson of lessons) {
    const relation = links.lessonLinks[lesson.id];
    assert.deepEqual([...lesson.relatedProjects], [...relation.projectIds], `${lesson.id} exports its project links into the catalog`);
    assert.ok(relation.projectIds.length >= 1 && relation.projectIds.length <= 2);
    assert.ok(relation.lessonIds.length >= 1 && relation.lessonIds.length <= 2);
    assert.ok(!relation.lessonIds.includes(lesson.id));
    assert.equal(links.resolveLinks(relation, lessons, projects).length, relation.projectIds.length + relation.lessonIds.length);
  }
  for (const project of projects) {
    assert.deepEqual([...project.requiredLessons], [...links.projectLinks[project.id].lessonIds], `${project.id} exports prerequisite lessons into the catalog`);
    assert.deepEqual([...project.woodSpeciesIds], [...projectWoodSpecies[project.id]], `${project.id} exports explicit wood species IDs into the catalog`);
    assert.ok(project.woodSpeciesIds.length > 0);
    assert.ok(project.woodSpeciesIds.every(id => ['pine','spruce','larch','birch','oak','ash','beech','alder','maple','linden','walnut','cherry','elm','aspen','fir','cedar','hornbeam','apple','rowan','karelian_birch'].includes(id)));
    const resolved = links.resolveLinks(links.projectLinks[project.id], lessons, projects);
    assert.ok(resolved.some(l => l.group === 'Уроки'));
    assert.ok(resolved.some(l => l.group === 'Инструменты'));
  }
  for (const species of woodSpeciesCatalog) {
    assert.ok(species.detailedDescription.typicalProjects.every(name => projects.some(project => project.name === name)));
  }
});

test('structured data uses real content, valid durations and honest project time', () => {
  const graph = schema.buildLearningGraph(lessons, projects, level)['@graph'];
  assert.equal(graph.length, (78 + 16) * 2 + 12);
  for (const lesson of lessons) {
    const node = graph.find(n => n['@id'].endsWith(`#resource-lesson-${lesson.id}`));
    assert.equal(node.name, lesson.title);
    assert.equal(node.educationalLevel, level(lesson));
    assert.equal(node.inLanguage, 'ru');
    assert.match(node.timeRequired, /^PT(?:(?:\d+)H)?(?:(?:\d+)M)?$/);
    if (node['@type'] === 'HowTo') {
      assert.ok(node.tool.length > 0);
      assert.equal(node.step.length, lesson.steps.length);
    } else {
      assert.equal(node['@type'], 'LearningResource');
      assert.ok(node.mentions.length > 0);
    }
  }
  const overview = graph.find(n => n['@id'].endsWith('#resource-lesson-joint-dovetail'));
  assert.equal(overview['@type'], 'LearningResource');
  assert.equal(overview.step, undefined);
  for (const project of projects) {
    const node = graph.find(n => n['@id'].endsWith(`#resource-project-${project.id}`));
    assert.equal(node['@type'], 'HowTo');
    assert.equal(node.name, project.name);
    assert.equal(node.tool.length, project.requiredTools.length);
    assert.equal(node.step.length, project.steps.length);
    assert.match(node.performTime, /^PT/);
    assert.equal(node.totalTime, undefined, 'Unknown drying time must not become a fabricated total');
    assert.equal(node.image, undefined, 'Inline diagrams must not turn into invented photo URLs');
  }
  const crumbs = graph.filter(n => n['@type'] === 'BreadcrumbList');
  assert.equal(crumbs.length, 100);
  assert.ok(crumbs.filter(n => n['@id'].includes('#breadcrumbs-section-')).every(n => n.itemListElement.length === 2));
  assert.ok(crumbs.filter(n => !n['@id'].includes('#breadcrumbs-section-')).every(n => n.itemListElement.length === 3));
  const statisticsPage = schema.buildLearningGraph(lessons, projects, level, { kind:'statistics', id:'woodworking' })['@graph'];
  assert.equal(statisticsPage.length, 2);
  assert.ok(statisticsPage.some(node => node['@type'] === 'WebPage' && node.url.endsWith('/statistics')));
  for (const id of ['lessons','projects','knowledge','growth']) {
    const sectionPage = schema.buildLearningGraph(lessons, projects, level, { kind:'section', id })['@graph'];
    assert.equal(sectionPage.length, 2);
    assert.ok(sectionPage.some(node => node['@type'] === 'WebPage' && node.url.endsWith(`/${id}`)));
  }
});

test('JSON-LD serialization cannot close its script and durations reject invalid input', () => {
  assert.equal(schema.isoDuration(90), 'PT1H30M');
  assert.equal(schema.isoDuration(360), 'PT6H');
  assert.throws(() => schema.isoDuration(NaN));
  assert.throws(() => schema.isoDuration(0));
  const data = {name:'</script><script>alert(1)</script>'};
  const serialized = schema.serializeStructuredData(data);
  assert.ok(!serialized.includes('<'));
  assert.deepEqual(JSON.parse(serialized), data);
});
