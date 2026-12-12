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

function makeBrowser() {
  const classes = new Set();
  const listeners = new Map();
  const timers = new Map();
  let timerId = 0;
  let printCount = 0;
  const body = { classList: {
    add: name => classes.add(name),
    remove: name => classes.delete(name),
  } };
  const window = {
    addEventListener: (name, listener) => listeners.set(name, listener),
    removeEventListener: (name, listener) => { if (listeners.get(name) === listener) listeners.delete(name); },
    setTimeout: callback => { const id = ++timerId; timers.set(id, callback); return id; },
    clearTimeout: id => timers.delete(id),
    print: () => { printCount++; },
  };
  const helper = loadSource('../src/lib/printing.ts', {}, { window, document:{ body } }).printWithBodyClass;
  return { helper, body, classes, listeners, timers, printCount:() => printCount };
}

test('print modes call the browser printer and clear their body class afterward', () => {
  const browser = makeBrowser();
  let restoredProjectPanels = 0;
  browser.helper('printing-project', () => { restoredProjectPanels++; });
  assert.equal(browser.printCount(), 1);
  assert.ok(browser.classes.has('printing-project'));
  assert.ok(browser.listeners.has('afterprint'));
  const fallback = [...browser.timers.values()][0];
  browser.listeners.get('afterprint')();
  assert.ok(!browser.classes.has('printing-project'));
  assert.equal(restoredProjectPanels, 1);
  fallback?.();
  assert.equal(restoredProjectPanels, 1);
  assert.equal(browser.timers.size, 0);

  browser.helper('printing-checklist');
  assert.ok(browser.classes.has('printing-checklist'));
  const timer = [...browser.timers.values()][0];
  timer();
  assert.ok(!browser.classes.has('printing-checklist'));

  browser.helper('printing-template');
  assert.ok(browser.classes.has('printing-template'));
  browser.listeners.get('afterprint')();
  assert.ok(!browser.classes.has('printing-template'));

  browser.helper('printing-lesson');
  assert.ok(browser.classes.has('printing-lesson'));
  browser.listeners.get('afterprint')();
  assert.ok(!browser.classes.has('printing-lesson'));
});

test('checklist printing shows one A4 page with seven handwritten checkboxes', () => {
  let portal;
  const printModes = [];
  const jsx = (type, props) => ({ type, props:props ?? {} });
  const { ChecklistPrintButton } = loadSource('../src/components/ChecklistPrintButton.tsx', {
    react: { useEffect:()=>{}, useState:()=>[true,()=>{}] },
    'react/jsx-runtime': { jsx, jsxs:jsx, Fragment:'fragment' },
    'react-dom': { createPortal:(content, target) => { portal = { content, target }; return content; } },
    '../lib/printing': { printWithBodyClass:mode => printModes.push(mode) },
    '../lib/woodcraftProgress': { recordTemplateDownload:() => {} },
    './printable-checklist.css': {},
  }, { document:{ body:{} } });
  const nodes = flatten(ChecklistPrintButton());
  const button = nodes.find(node => node.type === 'button');
  assert.equal(button.props['aria-label'], 'Скачать чек-лист перед началом работы через печать или сохранение в PDF');
  assert.ok(nodes.some(node => node.type === 'svg' && node.props['aria-hidden'] === 'true'), 'The button uses an actual inline SVG icon');
  button.props.onClick();
  assert.deepEqual(printModes, ['printing-checklist']);
  assert.ok(portal);
  assert.equal(portal.content.props.className, 'print-checklist-sheet');
  assert.ok(nodes.some(node => node.type === 'h1' && node.props.children === 'Чек-лист перед началом работы'));
  assert.equal(nodes.filter(node => node.type === 'li').length, 7);
  assert.ok(nodes.some(node => node.type === 'span' && node.props.children === 'Дата: __________________'));
  const checklistSource = readFileSync(new URL('../src/components/ChecklistPrintButton.tsx', import.meta.url), 'utf8');
  for (const phrase of ['надёжно зафиксирована', 'Защитные очки', 'Защита дыхания', 'Рукава убраны', 'Инструмент исправен', 'хорошо освещена', 'не спешу']) {
    assert.ok(checklistSource.toLowerCase().includes(phrase.toLowerCase()), `Checklist should include “${phrase}”`);
  }
  for (const file of ['../src/components/LessonModal.tsx', '../src/pages/MaterialPage.tsx', '../src/pages/SafetyInfographicPage.tsx']) {
    assert.match(readFileSync(new URL(file, import.meta.url), 'utf8'), /ChecklistPrintButton/);
  }
  const printCss = readFileSync(new URL('../src/components/printable-checklist.css', import.meta.url), 'utf8');
  assert.match(printCss, /@page\s*\{\s*size:\s*A4 portrait;\s*margin:\s*15mm/);
  assert.match(printCss, /body\.printing-checklist > #root\s*\{\s*display:\s*none/);
});

test('homepage joinery guide prints seven illustrated connection notes to PDF', () => {
  let portal;
  const printModes = [];
  const jsx = (type, props) => ({ type, props:props ?? {} });
  const joineryIllustrations = JSON.parse(readFileSync(new URL('../src/data/joinery-illustrations.json', import.meta.url), 'utf8'));
  const { JoineryGuidePrintButton } = loadSource('../src/components/JoineryGuidePrintButton.tsx', {
    react: { useEffect:()=>{}, useState:()=>[true,()=>{}] },
    'react/jsx-runtime': { jsx, jsxs:jsx, Fragment:'fragment' },
    'react-dom': { createPortal:(content, target) => { portal = { content, target }; return content; } },
    'lucide-react': { Download:'Download' },
    '../lib/printing': { printWithBodyClass:mode => printModes.push(mode) },
    '../lib/woodcraftProgress': { recordTemplateDownload:() => {} },
    '../data/joinery-illustrations.json': { default:joineryIllustrations },
    './joinery-guide-print.css': {},
  }, { document:{ body:{} } });
  const nodes = flatten(JoineryGuidePrintButton());
  const button = nodes.find(node => node.type === 'button');
  assert.equal(button.props['data-testid'], 'joinery-guide-print');
  button.props.onClick();
  assert.deepEqual(printModes, ['printing-joinery-guide']);
  assert.ok(portal);
  assert.equal(nodes.filter(node => node.type === 'article').length, 7);
  assert.equal(nodes.filter(node => node.type === 'img').length, 7);
  assert.ok(nodes.every(node => node.type !== 'img' || node.props.alt));
  const styles = readFileSync(new URL('../src/components/joinery-guide-print.css', import.meta.url), 'utf8');
  assert.match(styles, /@page\s*\{\s*size:A4 portrait/);
  assert.match(styles, /body\.printing-joinery-guide > #root\s*\{\s*display:none/);
});

test('workshop checklist and lessons have separate A4 print layouts', () => {
  const jsx = (type, props) => ({ type, props:props ?? {} });
  const printModes = [];
  const { LessonPrintButton } = loadSource('../src/components/LessonPrintButton.tsx', {
    'lucide-react': { Printer:'printer' },
    '../lib/printing': { printWithBodyClass:mode => printModes.push(mode) },
    './lesson-print.css': {},
    'react/jsx-runtime': { jsx, jsxs:jsx },
  });
  const lessonButton = LessonPrintButton();
  assert.equal(lessonButton.props['aria-label'], 'Распечатать урок или сохранить его в PDF');
  lessonButton.props.onClick();
  assert.deepEqual(printModes, ['printing-lesson']);

  let portal;
  const { ChecklistPrintButton } = loadSource('../src/components/ChecklistPrintButton.tsx', {
    react: { useEffect:()=>{}, useState:()=>[true,()=>{}] },
    'react/jsx-runtime': { jsx, jsxs:jsx, Fragment:'fragment' },
    'react-dom': { createPortal:(content, target) => { portal = { content, target }; return content; } },
    '../lib/printing': { printWithBodyClass:mode => printModes.push(mode) },
    '../lib/woodcraftProgress': { recordTemplateDownload:() => {} },
    './printable-checklist.css': {},
  }, { document:{ body:{} } });
  const customChecklist = ChecklistPrintButton({ kind:'workshop', items:['Вытяжка подключена','Проход свободен'] });
  const customNodes = flatten(customChecklist);
  const workshopButton = customNodes.find(node => node.type === 'button');
  workshopButton.props.onClick();
  assert.equal(portal.content.props['data-testid'], 'print-checklist-sheet-workshop');
  assert.equal(portal.content.props.children[0].props.children, 'Итоговый чек-лист готовности мастерской');
  assert.equal(flatten(portal.content).filter(node => node.type === 'li').length, 2);
  assert.deepEqual(printModes, ['printing-lesson','printing-checklist']);

  const workshopGuide = readFileSync(new URL('../src/components/WorkshopSetupGuide.tsx', import.meta.url), 'utf8');
  assert.match(workshopGuide, /ChecklistPrintButton kind="workshop" items=\{content\.checklist\}/);
  const lessonCss = readFileSync(new URL('../src/components/lesson-print.css', import.meta.url), 'utf8');
  assert.match(lessonCss, /@page\s*\{\s*size:A4 portrait;\s*margin:15mm/);
  assert.match(lessonCss, /body\.printing-lesson \.material-article/);
  assert.match(lessonCss, /body\.printing-lesson \.modal-backdrop/);
  assert.match(lessonCss, /body\.printing-lesson details:not\(\[open\]\)/);
  assert.match(readFileSync(new URL('../src/pages/MaterialPage.tsx', import.meta.url), 'utf8'), /<LessonPrintButton\/>/);
  assert.match(readFileSync(new URL('../src/components/LessonModal.tsx', import.meta.url), 'utf8'), /<LessonPrintButton\/>/);
});

test('project print layout includes only project sheets and preserves dimensions in grayscale', () => {
  const css = readFileSync(new URL('../src/components/project-details-tabs.css', import.meta.url), 'utf8');
  const component = readFileSync(new URL('../src/components/ProjectDetailsTabs.tsx', import.meta.url), 'utf8');
  assert.match(css, /@page\s*\{\s*size:A4 portrait;\s*margin:15mm/);
  assert.match(css, /\.project-tab-panel\[hidden\]\s*\{\s*display:block!important/);
  assert.match(css, /\.app-shell:not\(\.material-page\) > \*:not\(\.project-modal\)/);
  assert.match(css, /\.blueprint svg\s*\{\s*max-height:95mm;\s*filter:grayscale\(1\)/);
  assert.match(component, /project-print-button/);
  assert.match(component, /printWithBodyClass\('printing-project', \(\) => hiddenPanels\.forEach/);
  assert.match(component, /panel\.hidden = false/);
  assert.match(component, /panel\.hidden = true/);
});

test('blueprint lightbox supports keyboard dismissal, focus return and touch zoom', () => {
  const component = readFileSync(new URL('../src/components/ProjectDetailsTabs.tsx', import.meta.url), 'utf8');
  const blueprint = readFileSync(new URL('../src/components/ProjectBlueprint.tsx', import.meta.url), 'utf8');
  assert.match(blueprint, /aria-label=\{`Увеличить чертёж проекта/);
  assert.match(component, /event\.key === 'Escape'/);
  assert.match(component, /onCancel=\{event => \{ event\.preventDefault\(\); closeBlueprint\(\); \}\}/);
  assert.match(component, /requestAnimationFrame\(\(\) => opener\.focus\(\)\)/);
  assert.match(component, /onTouchStart=\{handlePinchStart\} onTouchMove=\{handlePinchMove\}/);
  assert.match(component, /aria-label="Увеличить чертёж"/);
  assert.match(component, /aria-label="Уменьшить чертёж"/);
});
