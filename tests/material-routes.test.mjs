import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function load(relativePath, dependencies = {}) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},
  }).outputText;
  const exports = {};
  runInNewContext(code, { exports, require(name) {
    assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
    return dependencies[name];
  }});
  return exports;
}

const routes = load('../src/lib/materialRoutes.ts');
const links = load('../src/data/links.ts');
const metadata = load('../src/lib/seoMetadata.ts', { './materialRoutes':routes });
const searchIntentMap = JSON.parse(readFileSync(new URL('../seo/search-intents.json', import.meta.url), 'utf8'));

test('every lesson and project has a stable readable route', () => {
  const lessonIds = Object.keys(links.lessonLinks);
  const projectIds = Object.keys(links.projectLinks);
  assert.equal(lessonIds.length, 78);
  assert.equal(projectIds.length, 16);
  for (const id of lessonIds) {
    const path = routes.lessonPath(id);
    assert.equal(path, `/lessons/${id}`);
    assert.equal(JSON.stringify(routes.parseMaterialPath(path)), JSON.stringify({kind:'lesson',id}));
  }
  for (const id of projectIds) {
    const path = routes.projectPath(id);
    assert.equal(path, `/projects/${id}`);
    assert.equal(JSON.stringify(routes.parseMaterialPath(path)), JSON.stringify({kind:'project',id}));
  }
  assert.equal(JSON.stringify(routes.parseMaterialPath('/lessons/not-real')), JSON.stringify({kind:'lesson',id:'not-real'}));
  assert.equal(JSON.stringify(routes.parseMaterialPath('/safety-infographic')), JSON.stringify({kind:'safety',id:'infographic'}));
  assert.equal(JSON.stringify(routes.parseMaterialPath('/safety-infographic/')), JSON.stringify({kind:'safety',id:'infographic'}));
  assert.equal(JSON.stringify(routes.parseMaterialPath('/statistics')), JSON.stringify({kind:'statistics',id:'woodworking'}));
  assert.equal(JSON.stringify(routes.parseMaterialPath('/statistics/')), JSON.stringify({kind:'statistics',id:'woodworking'}));
  for (const id of ['lessons','projects','knowledge','growth']) {
    assert.equal(JSON.stringify(routes.parseMaterialPath(`/${id}`)), JSON.stringify({kind:'section',id}));
    assert.equal(JSON.stringify(routes.parseMaterialPath(`/${id}/`)), JSON.stringify({kind:'section',id}));
  }
  assert.equal(JSON.stringify(routes.parseMaterialPath('/lessons/bench/')), JSON.stringify({kind:'lesson',id:'bench'}));
  assert.equal(routes.parseMaterialPath('/lessons/%E0%A4%A'), null);
  assert.equal(routes.parseMaterialPath('/projects/bench/extra'), null);
});

test('route metadata is unique, descriptive and points to its canonical page', () => {
  const lesson = {
    id:'bench',title:'Первое знакомство с верстаком',summary:'Как организовать место, чтобы работать спокойно и точно.',
    intro:'Устойчивый верстак, свободный проход и понятный порядок помогают держать внимание на заготовке.',
    level:'Начало',duration:'12 мин',
  };
  const project = {
    id:'shelf',name:'Полка для мелочей',desc:'Прямые резы, разметка угольником, простое соединение.',
    hint:'Начните с разметки и проверьте размер перед распилом.',steps:Array(7).fill('Проверьте заготовку.'),
  };
  const lessonMeta = metadata.getMaterialMetadata({kind:'lesson',id:'bench'}, lesson, undefined, 'Новичок');
  const projectMeta = metadata.getMaterialMetadata({kind:'project',id:'shelf'}, undefined, project);
  const vaseMeta = metadata.getMaterialMetadata(
    {kind:'project',id:'turned-vase'},
    undefined,
    { ...project, id:'turned-vase', name:'Точение на станке: деревянная ваза / подсвечник' },
  );
  const safetyMeta = metadata.getMaterialMetadata({kind:'safety',id:'infographic'});
  const statisticsMeta = metadata.getMaterialMetadata({kind:'statistics',id:'woodworking'});
  const sectionMetadata = ['lessons','projects','knowledge','growth'].map(id => metadata.getMaterialMetadata({kind:'section',id}));
  assert.notEqual(lessonMeta.title, projectMeta.title);
  assert.ok(lessonMeta.title.includes('Рабочее место столяра'));
  assert.ok(projectMeta.title.includes('чертёж'));
  assert.match(vaseMeta.title, /Точение вазы на станке/);
  assert.ok(vaseMeta.title.length <= 60);
  assert.ok(lessonMeta.description.length >= 150 && lessonMeta.description.length <= 160);
  assert.ok(projectMeta.description.length >= 150 && projectMeta.description.length <= 160);
  assert.equal(lessonMeta.url, '/lessons/bench');
  assert.equal(projectMeta.url, '/projects/shelf');
  assert.equal(safetyMeta.url, '/safety-infographic');
  assert.ok(safetyMeta.description.length >= 150 && safetyMeta.description.length <= 160);
  assert.equal(statisticsMeta.url, '/statistics');
  for (const item of sectionMetadata) {
    assert.ok(item.title.length >= 50 && item.title.length <= 60);
    assert.ok(item.description.length >= 150 && item.description.length <= 160);
    assert.equal(routes.parseMaterialPath(item.url)?.kind, 'section');
  }
  assert.match(statisticsMeta.title, /Древесина: цены и калькулятор/);
  assert.ok(statisticsMeta.description.length >= 150 && statisticsMeta.description.length <= 160);
  assert.throws(() => metadata.getMaterialMetadata({kind:'lesson',id:'other'}, lesson));
});

test('search intent map assigns each real canonical route once and keeps reference anchors supplemental', () => {
  const paths = [
    '/',
    '/lessons',
    '/projects',
    '/knowledge',
    '/growth',
    ...Object.keys(links.lessonLinks).map(id => `/lessons/${id}`),
    ...Object.keys(links.projectLinks).map(id => `/projects/${id}`),
    '/safety-infographic',
    '/statistics',
  ];
  const owners = searchIntentMap.canonicalRouteOwnership;
  const matches = path => owners.filter(owner =>
    owner.pattern === path ||
    (owner.pattern === '/lessons/{lessonId}' && /^\/lessons\/[a-z0-9_-]+$/.test(path)) ||
    (owner.pattern === '/projects/{projectId}' && /^\/projects\/[a-z0-9-]+$/.test(path))
  );
  for (const path of paths) assert.equal(matches(path).length, 1, `${path} must have exactly one search-intent owner`);
  assert.equal(searchIntentMap.searchVolume, null, 'do not invent demand estimates');
  assert.ok(searchIntentMap.marketEvidence.includes('HTTP 402'));
  for (const section of searchIntentMap.referenceSectionPolicy) {
    assert.equal(section.canonicalPath, '/knowledge');
    assert.ok(section.sectionAnchor.startsWith('/knowledge#'));
    assert.ok(section.supportingPaths.length > 0);
    assert.ok(section.supportingPaths.every(path => paths.includes(path)));
  }
});

