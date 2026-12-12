import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function loadSource(relativePath, dependencies = {}, globals = {}) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX },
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

function flatten(node, result = []) {
  if (Array.isArray(node)) return node.forEach(child => flatten(child, result)), result;
  if (!node || typeof node !== 'object' || !('props' in node)) return result;
  result.push(node);
  flatten(node.props.children, result);
  return result;
}

function loadTemplates(printModes) {
  const jsx = (type, props) => typeof type === 'function' ? type(props) : ({ type, props:props ?? {} });
  return loadSource('../src/components/ProjectTemplates.tsx', {
    react: { useEffect:() => {}, useState:() => [true,() => {}] },
    'react/jsx-runtime': { jsx, jsxs:jsx, Fragment:'fragment' },
    'react-dom': { createPortal:content => content },
    'lucide-react': { Printer:'Printer' },
    '../lib/printing': { printWithBodyClass:mode => printModes.push(mode) },
    '../lib/woodcraftProgress': { recordTemplateDownload:() => {} },
    './project-templates.css': {},
  }, { document:{ body:{} } }).ProjectTemplates;
}

test('chair and armchair patterns print full-size part profiles in registered A4 tiles', () => {
  const printModes = [];
  const ProjectTemplates = loadTemplates(printModes);
  const expected = [
    { id:'chair', stockWidth:110, stockLength:850, pages:6, profile:/L55 433\.6 L108\.8 817\.2/ },
    { id:'armchair', stockWidth:220, stockLength:800, pages:6, profile:/L62\.5 297 L190\.7 774\.2/ },
  ];
  for (const entry of expected) {
    const nodes = flatten(ProjectTemplates({ projectId:entry.id }));
    const button = nodes.find(node => node.type === 'button');
    button.props.onClick();
    assert.equal(button.props['aria-label'], `Распечатать полноразмерный шаблон проекта, ${entry.pages} листов A4`);
    const printRoot = nodes.find(node => node.props.className === 'project-template-print');
    const pages = flatten(printRoot).filter(node => node.props.className === 'project-template-page');
    assert.equal(pages.length, entry.pages);
    assert.equal(pages[0].props['aria-label'], 'Лист проверки масштаба');
    const stock = flatten(printRoot).find(node => node.props.className === 'template-stock-outline');
    assert.equal(stock.props.width, entry.stockWidth);
    assert.equal(stock.props.height, entry.stockLength);
    const profile = flatten(printRoot).find(node => node.props.className === 'template-cut-profile');
    assert.match(profile.props.d, entry.profile);
    assert.match(flatten(printRoot).map(node => node.props.children).join(' '), /Контроль масштаба/);
  }
  assert.deepEqual(printModes, ['printing-template','printing-template']);
});

test('bed layout tiles all slat and center-support marks at full measured spacing', () => {
  const printModes = [];
  const ProjectTemplates = loadTemplates(printModes);
  const nodes = flatten(ProjectTemplates({ projectId:'bed' }));
  const button = nodes.find(node => node.type === 'button');
  assert.match(button.props.children.join(''), /13 листов/);
  button.props.onClick();
  const printRoot = nodes.find(node => node.props.className === 'project-template-print');
  const pages = flatten(printRoot).filter(node => node.props.className === 'project-template-page');
  assert.equal(pages.length, 13);
  assert.equal(flatten(printRoot).filter(node => node.props.className === 'template-bed-slat').length, 18 * 12);
  const feet = flatten(printRoot).filter(node => node.props.className === 'template-bed-foot');
  assert.equal(feet.length, 24);
  assert.ok(feet.some(node => Number(node.props.y) === 630));
  assert.ok(feet.some(node => Number(node.props.y) === 1300));
  const holeGuides = flatten(printRoot).filter(node => node.props.className === 'template-hole-centerline');
  assert.equal(holeGuides.length, 2);
  assert.deepEqual(holeGuides.map(node => node.props.d), ['M140 40h30M140 140h30','M190 60h30M190 120h30']);
  assert.match(flatten(nodes).map(node => node.props.children).join(' '), /шаблоном выбранной фурнитуры/);
  assert.deepEqual(printModes, ['printing-template']);
});

test('print rules use landscape A4 tiles and keep the scale check visible', () => {
  const css = readFileSync(new URL('../src/components/project-templates.css', import.meta.url), 'utf8');
  const component = readFileSync(new URL('../src/components/ProjectDetailsTabs.tsx', import.meta.url), 'utf8');
  assert.match(css, /@page projectTemplate\s*\{\s*size:A4 landscape;\s*margin:10mm/);
  assert.match(css, /body\.printing-template #root\s*\{\s*display:none!important/);
  assert.match(css, /width:277mm;\s*height:190mm/);
  assert.match(css, /width:277mm;\s*height:180mm/);
  assert.match(component, /ProjectTemplates projectId=\{project\.id as ProjectTemplateId\}/);
});
