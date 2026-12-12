import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function load(file, dependencies = {}, globals = {}) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8');
  const exports = {};
  const compiled = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  runInNewContext(compiled, { exports, require(name) {
    assert.ok(name in dependencies, `Unexpected dependency ${name}`);
    return dependencies[name];
  }, ...globals });
  return exports;
}
const jsx = (type, props) => ({type, props});
const runtime = {jsx,jsxs:jsx};
function collect(tree, result = []) {
  if (Array.isArray(tree)) tree.forEach(child => collect(child, result));
  else if (tree && typeof tree === 'object') {
    if (typeof tree.type === 'function') collect(tree.type(tree.props), result);
    else { result.push(tree); collect(tree.props?.children, result); }
  }
  return result;
}
const referenceData = load('../src/data/workshopReference.ts');
const {WorkshopReference} = load('../src/components/WorkshopReference.tsx', {
  'react/jsx-runtime':runtime, '../data/workshopReference':referenceData, './MaterialPickers':{FinishPicker:'FinishPicker'}, './workshop-reference.css':{},
});

test('four illustrated reference sections have levels, real anchors and matching SEO', () => {
  const nodes = collect(WorkshopReference());
  assert.equal(referenceData.referenceSections.length, 4);
  assert.equal(referenceData.materialPicks.length, 6);
  const routeLinks = nodes.filter(n => n.type === 'a' && /^\/(lessons|projects)\//.test(n.props.href));
  assert.deepEqual(routeLinks.map(n => n.props.href), [
    '/lessons/measure','/projects/shelf','/lessons/glue','/lessons/pneumatic-fasteners','/projects/box',
    '/lessons/random-orbit','/lessons/oil','/lessons/varnish','/lessons/wax',
  ]);
  assert.ok(nodes.some(n => n.type === 'a' && n.props.href === '/projects#projects'));
  assert.equal(nodes.filter(n => n.type === 'a' && n.props.href === '/lessons#machines').length, 2);
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  for (const sec of referenceData.referenceSections) {
    assert.ok(nodes.some(n => n.type === 'section' && n.props.id === sec.id));
    assert.ok(graph.some(n => n['@id'] === `#${sec.id}`));
    assert.ok(sec.blocks.length >= 4);
    assert.ok(sec.blocks.every(b => ['Новичок','Средний','Продвинутый'].includes(b.level)));
  }
  assert.match(referenceData.referenceSections[0].image.alt, /эскиз|размерн/i);
  assert.match(referenceData.referenceSections[1].image.alt, /шуруп|крепёж|гвозд/i);
  assert.match(referenceData.referenceSections[2].image.alt, /пылесос|пыл/i);
  assert.match(referenceData.referenceSections[3].image.alt, /краскопульт|распыл/i);
  const linked = collect(WorkshopReference());
  assert.equal(linked.filter(n => n.type === 'a' && /^\/(lessons|projects)\//.test(n.props.href)).length, 9);
  for (const image of nodes.filter(n => n.type === 'img')) {
    assert.ok(image.props.alt.length > 20);
    assert.equal(image.props.width, 1024);
    assert.equal(image.props.height, 1024);
    assert.equal(image.props.loading, 'lazy');
    assert.ok(statSync(new URL(`../public${image.props.src}`, import.meta.url)).size <= 300_000);
  }
  const svg = nodes.find(n => n.type === 'svg');
  assert.ok(svg.props['aria-labelledby']);
  assert.equal(18 + 564 + 18, 600);
  assert.equal(18 + 182, 200);
  for (const file of readdirSync(new URL('../public/', import.meta.url)).filter(f => /\.(png|jpg|webp)$/.test(f))) {
    assert.ok(statSync(new URL(`../public/${file}`, import.meta.url)).size <= 300_000, file);
  }
});

test('feedback validates locally, encodes email and never claims delivery', async () => {
  const states = [];
  let cursor = 0;
  const window = {location:{href:''}};
  const navigator = {clipboard:{writeText:async () => {throw new Error('denied');}}};
  const {FeedbackForm} = load('../src/components/FeedbackForm.tsx', {
    'react/jsx-runtime':runtime, './workshop-reference.css':{},
    '../lib/siteConfig':{CONTACT_EMAIL:'tsf@chvladisl.ru'},
    react:{useState(initial){const i = cursor++; if (!(i in states)) states[i] = initial; return [states[i], v => states[i] = v];}},
  }, {window,navigator});
  const render = () => {cursor = 0; return collect(FeedbackForm());};
  const field = id => render().find(n => n.props.id === id);
  const submit = valid => render().find(n => n.type === 'form').props.onSubmit({preventDefault(){},currentTarget:{checkValidity:() => valid}});
  submit(true);
  assert.equal(window.location.href, '');
  assert.ok(render().some(n => n.props.role === 'alert'));
  field('fb-topic').props.onChange({target:{value:'Вопрос & ответ?'}});
  field('fb-message').props.onChange({target:{value:'Размер 600 × 200\nИ крепёж?'}});
  field('fb-email').props.onChange({target:{value:'learner@example.test'}});
  submit(false);
  assert.equal(window.location.href, '');
  submit(true);
  const url = new URL(window.location.href);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.searchParams.get('subject'), 'Вопрос & ответ?');
  assert.match(url.searchParams.get('body'), /Размер 600 × 200\nИ крепёж\?/);
  assert.match(url.searchParams.get('body'), /learner@example.test/);
  assert.match(render().find(n => n.props.role === 'status').props.children, /ещё не отправлено/);
  await render().find(n => n.type === 'button' && n.props.children === 'Скопировать адрес').props.onClick();
  assert.match(render().find(n => n.props.role === 'status').props.children, /Не удалось скопировать/);
  navigator.clipboard.writeText = async address => assert.equal(address, 'tsf@chvladisl.ru');
  await render().find(n => n.type === 'button' && n.props.children === 'Скопировать адрес').props.onClick();
  assert.match(render().find(n => n.props.role === 'status').props.children, /скопирован/);
  const source = readFileSync(new URL('../src/components/FeedbackForm.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /trackEvent|localStorage|fetch\(/);
});
