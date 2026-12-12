import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

const statistics = JSON.parse(readFileSync(new URL('../src/data/statistics.json', import.meta.url), 'utf8'));

function createHarness() {
  const state = [];
  let cursor = 0;
  const jsx = (type, props) => ({ type, props });
  const source = readFileSync(new URL('../src/pages/StatisticsPage.tsx', import.meta.url), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  runInNewContext(code, {
    exports,
    Number,
    Intl,
    require(name) {
      if (name === 'react') return {
        useState(initial) {
          const index = cursor++;
          if (!(index in state)) state[index] = initial;
          return [state[index], value => { state[index] = typeof value === 'function' ? value(state[index]) : value; }];
        },
      };
      if (name === 'react/jsx-runtime') return { jsx, jsxs:jsx, Fragment:'fragment' };
      if (name === '../data/statistics.json') return { default:statistics };
      if (name === '../lib/siteConfig') return { CONTACT_EMAIL:'tsf@chvladisl.ru' };
      if (name === './statistics-page.css') return {};
      if (name === 'lucide-react') return new Proxy({}, { get:(_, icon) => icon });
      throw new Error(`Unexpected dependency: ${name}`);
    },
  });
  const render = () => {
    cursor = 0;
    return exports.StatisticsPage();
  };
  const nodes = () => {
    const result = [];
    const visit = node => {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node || typeof node !== 'object' || !node.props) return;
      result.push(node);
      visit(node.props.children);
    };
    visit(render());
    return result;
  };
  return { nodes };
}

function text(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(text).join('');
  return node.props ? text(node.props.children) : '';
}

test('statistics JSON has six sourced, qualified indicators and regional wood data', () => {
  assert.equal(statistics.metrics.length, 6);
  assert.equal(new Set(statistics.metrics.map(item => item.id)).size, 6);
  assert.ok(statistics.metrics.every(item => item.value && item.note && item.icon));
  assert.match(statistics.metrics.find(item => item.id === 'harvest-volume').note, /91,5 млн м³/);
  assert.match(statistics.sourceNote, /Интерфакс/);
  assert.match(statistics.sourceNote, /ориентир/);
  assert.equal(statistics.regions.length, 7);
  assert.ok(statistics.regions.every(region => region.name && region.species.length >= 3 && region.note));
  assert.ok(statistics.speciesPrices.length >= 6);
  assert.ok(statistics.speciesPrices.every(item => item.rublesPerCubicMeter > 0));
});

test('statistics page shows metric cards and updates the map with pointer and keyboard focus', () => {
  const app = createHarness();
  assert.ok(app.nodes().some(node => node.type === 'a' && node.props['data-testid'] === 'topbar-search-link' && node.props.href === '/#global-search'));
  assert.ok(app.nodes().some(node => node.type === 'a' && node.props['data-testid'] === 'statistics-footer-email' && node.props.href === 'mailto:tsf@chvladisl.ru'));
  const find = id => app.nodes().find(node => node.props['data-testid'] === id);
  let nodes = app.nodes();
  assert.equal(nodes.filter(node => String(node.props['data-testid'] ?? '').startsWith('metric-')).length, 6);
  assert.equal(nodes.filter(node => String(node.props['data-testid'] ?? '').startsWith('region-control-')).length, 7);
  assert.equal(find('region-panel').props['aria-live'], 'polite');
  assert.equal(find('region-control-north-west').props['aria-controls'], 'statistics-region-panel');
  find('region-control-far-east').props.onMouseEnter();
  nodes = app.nodes();
  assert.match(text(find('region-panel')), /Дальний Восток/);
  assert.match(text(find('region-panel')), /Лиственница/);
  find('region-control-south').props.onFocus();
  assert.match(text(find('region-panel')), /Юг России/);
});

test('wood calculator converts millimetres to cubic metres, prices, rejects fractions and resets', () => {
  const app = createHarness();
  const find = id => app.nodes().find(node => node.props['data-testid'] === id);
  const resultText = () => text(find('calculator-result'));
  assert.match(resultText(), /0,0024 м³/);
  assert.match(resultText(), /≈86 ₽/);

  find('calculator-length').props.onChange({ target:{ value:'1000' } });
  find('calculator-width').props.onChange({ target:{ value:'100' } });
  find('calculator-thickness').props.onChange({ target:{ value:'50' } });
  find('calculator-quantity').props.onChange({ target:{ value:'2' } });
  find('calculator-species').props.onChange({ target:{ value:'oak' } });
  assert.match(resultText(), /0,01 м³/);
  assert.match(resultText(), /≈1\s000 ₽/);

  find('calculator-quantity').props.onChange({ target:{ value:'1.5' } });
  assert.match(resultText(), /Заполните размеры/);
  assert.equal(find('calculator-quantity').props['aria-invalid'], true);

  find('calculator-reset').props.onClick();
  assert.match(resultText(), /0,0024 м³/);
  assert.match(resultText(), /≈86 ₽/);
});
