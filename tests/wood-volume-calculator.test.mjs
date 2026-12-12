import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function loadTs(relativePath, dependencies = {}) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX },
  }).outputText;
  const exports = {};
  runInNewContext(code, {
    exports,
    require(name) {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
      return dependencies[name];
    },
  });
  return exports;
}

function jsx(type, props) {
  return { type, props:props ?? {} };
}

function flatten(node, result = []) {
  if (Array.isArray(node)) return node.forEach(child => flatten(child, result)), result;
  if (!node || typeof node !== 'object' || !('props' in node)) return result;
  result.push(node);
  flatten(node.props.children, result);
  return result;
}

function collectText(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(collectText).join(' ');
  if (!node || typeof node !== 'object') return '';
  return collectText(node.props?.children);
}

test('wood volume math converts mm³ to m³ and rejects empty, incomplete and invalid values', () => {
  const { calculateWoodVolume } = loadTs('../src/lib/woodVolume.ts');
  const values = { length:'400', width:'300', thickness:'30', quantity:'1' };
  const result = calculateWoodVolume(values);
  assert.equal(result.status, 'ready');
  assert.ok(Math.abs(result.netCubicMeters - 0.0036) < 1e-12);
  assert.ok(Math.abs(result.reserveCubicMeters - 0.00414) < 1e-12);

  const twoPieces = calculateWoodVolume({ ...values, quantity:'2' });
  assert.equal(twoPieces.status, 'ready');
  assert.ok(Math.abs(twoPieces.netCubicMeters - 0.0072) < 1e-12);
  assert.ok(Math.abs(twoPieces.reserveCubicMeters - 0.00828) < 1e-12);

  assert.equal(calculateWoodVolume({ length:'', width:'', thickness:'', quantity:'' }).status, 'empty');
  assert.equal(calculateWoodVolume({ ...values, width:'' }).status, 'incomplete');

  const zeroLength = calculateWoodVolume({ ...values, length:'0' });
  assert.equal(zeroLength.status, 'invalid');
  assert.deepEqual(Array.from(zeroLength.invalidFields), ['length']);
  const negativeThickness = calculateWoodVolume({ ...values, thickness:'-20' });
  assert.equal(negativeThickness.status, 'invalid');
  assert.deepEqual(Array.from(negativeThickness.invalidFields), ['thickness']);
  const fractionalQuantity = calculateWoodVolume({ ...values, quantity:'1.5' });
  assert.equal(fractionalQuantity.status, 'invalid');
  assert.deepEqual(Array.from(fractionalQuantity.invalidFields), ['quantity']);
  assert.equal(calculateWoodVolume({ ...values, length:'1e308', width:'1e308', thickness:'1e308' }).status, 'invalid');
});

test('materials tab calculator has accessible labels, live results and no misleading partial totals', () => {
  let hookIndex = 0;
  const hookValues = [];
  const { ProjectVolumeCalculator } = loadTs('../src/components/ProjectVolumeCalculator.tsx', {
    react: {
      useState(initial) {
        const index = hookIndex++;
        if (!(index in hookValues)) hookValues[index] = initial;
        return [hookValues[index], value => { hookValues[index] = typeof value === 'function' ? value(hookValues[index]) : value; }];
      },
    },
    'react/jsx-runtime': { jsx, jsxs:jsx },
    '../lib/woodVolume': loadTs('../src/lib/woodVolume.ts'),
    '../hooks/useWoodcraftProgress': { useWoodcraftProgress:() => ({ progress:{ calculationSignatures:[], lastCalculation:null } }) },
    '../lib/woodcraftProgress': { calculationSignature:() => 'signature', saveCalculation:() => {} },
    'lucide-react': { ArrowDownToLine:'ArrowDownToLine', Save:'Save' },
    './project-volume-calculator.css': {},
  });
  const render = () => { hookIndex = 0; return flatten(ProjectVolumeCalculator({ projectId:'test-project' })); };
  const find = (nodes, id) => nodes.find(node => node.props['data-testid'] === id);
  const update = (field, value) => {
    const nodes = render();
    const input = find(nodes, `wood-volume-${field}`);
    assert.ok(input, `Missing ${field} input`);
    input.props.onChange({ target:{ value } });
  };

  let nodes = render();
  assert.equal(nodes.filter(node => node.type === 'input').length, 6);
  assert.ok(nodes.filter(node => node.type === 'label').every(label => label.props.htmlFor));
  assert.equal(find(nodes, 'wood-volume-length').props.min, '0');
  assert.equal(find(nodes, 'wood-volume-quantity').props.step, '1');
  assert.equal(nodes.find(node => node.props.role === 'status').props['aria-live'], 'polite');
  assert.match(collectText(find(nodes, 'wood-volume-result')), /Введите размеры/);

  update('length', '400');
  update('width', '300');
  update('thickness', '30');
  update('quantity', '1');
  nodes = render();
  assert.match(collectText(find(nodes, 'wood-volume-result')), /0,0036\s+м³/);
  assert.match(collectText(find(nodes, 'wood-volume-result')), /0,00414\s+м³/);

  update('length', '0');
  nodes = render();
  assert.equal(find(nodes, 'wood-volume-length').props['aria-invalid'], true);
  assert.match(collectText(find(nodes, 'wood-volume-result')), /должны быть больше нуля/);
  assert.doesNotMatch(collectText(find(nodes, 'wood-volume-result')), /м³/);

  update('length', '');
  nodes = render();
  assert.match(collectText(find(nodes, 'wood-volume-result')), /Заполните все четыре поля/);
  assert.doesNotMatch(collectText(find(nodes, 'wood-volume-result')), /0,0036/);

  const tabs = readFileSync(new URL('../src/components/ProjectDetailsTabs.tsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/components/project-volume-calculator.css', import.meta.url), 'utf8');
  const printCss = readFileSync(new URL('../src/components/project-details-tabs.css', import.meta.url), 'utf8');
  assert.match(tabs, /<ProjectVolumeCalculator projectId=\{project\.id\}\/>/);
  assert.match(css, /@media \(max-width:760px\)/);
  assert.match(printCss, /body\.printing-project \.project-volume-calculator/);
});
