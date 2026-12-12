import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function loadProgressModule(window) {
  const source = readFileSync(new URL('../src/lib/woodcraftProgress.ts', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  class TestCustomEvent {
    constructor(type, init) { this.type = type; this.detail = init?.detail; }
  }
  runInNewContext(compiled, { exports, window, CustomEvent:TestCustomEvent });
  return exports;
}

test('practice rewards are unique, persist separately, and preserve existing lesson progress', () => {
  const values = new Map();
  const events = [];
  const oldSnapshot = JSON.stringify({ lessons:['bench','measure'], projects:['shelf'] });
  values.set('masterskaya-progress-v1', oldSnapshot);
  const window = {
    localStorage:{
      getItem:key => values.get(key) ?? null,
      setItem:(key,value) => values.set(key,value),
    },
    dispatchEvent:event => events.push(event),
  };
  const progress = loadProgressModule(window);
  let state = progress.readWoodcraftProgress();
  assert.deepEqual(Array.from(state.creditedLessons), []);
  assert.deepEqual(Array.from(state.legacyLessons), ['bench','measure']);
  assert.equal(progress.pointsForProgress(state), 20);
  assert.equal(values.get('masterskaya-progress-v1'), oldSnapshot);
  assert.equal(values.has('woodcraft_progress'), false, 'Existing progress is read in place, not migrated');

  state = progress.creditLesson('saw');
  state = progress.creditLesson('saw');
  assert.equal(progress.pointsForProgress(state), 30);

  state = progress.completeMiniTask('lesson:bench');
  state = progress.completeMiniTask('lesson:bench');
  state = progress.recordTemplateDownload('measure-sheet');
  state = progress.recordTemplateDownload('measure-sheet');
  const calculation = {
    projectId:'shelf',
    productType:'shelf',
    lengthMm:600,
    widthMm:200,
    thicknessMm:20,
    quantity:2,
    reservePercent:15,
    pricePerCubicMeter:120000,
    netCubicMeters:0.0048,
    reserveCubicMeters:0.00552,
    estimatedCost:662.4,
  };
  state = progress.saveCalculation(calculation, 'calc-shelf-1');
  state = progress.saveCalculation(calculation, 'calc-shelf-1');
  state = progress.completeMiniTask('offcut:saw-line');

  assert.equal(progress.pointsForProgress(state), 110);
  assert.equal(state.currentLevel, 'Подмастерье');
  assert.equal(progress.levelForActions(4), 'Новичок');
  assert.equal(progress.levelForActions(5), 'Подмастерье');
  assert.equal(progress.levelForActions(15), 'Мастер');
  assert.ok(events.length >= 6, 'Each newly earned reward is persisted and announced once');

  const saved = JSON.parse(values.get('woodcraft_progress'));
  assert.deepEqual(saved.creditedLessons, ['saw']);
  assert.equal(Object.hasOwn(saved, 'legacyLessons'), false, 'Legacy progress is never copied into the reward ledger');
  assert.deepEqual(saved.completedMiniTasks, ['lesson:bench','offcut:saw-line']);
  assert.deepEqual(saved.downloadedTemplates, ['measure-sheet']);
  assert.deepEqual(saved.calculationSignatures, ['calc-shelf-1']);
  assert.equal(saved.lastCalculation.projectId, 'shelf');

  progress.toggleOwnedTool('clamps');
  progress.saveReadingPosition('bench', 920);
  const updated = progress.readWoodcraftProgress();
  assert.equal(Array.from(updated.ownedTools).join(','), 'clamps');
  assert.equal(updated.readingPositions.bench, 920);
});

test('the shelf challenge saves step progress and awards one completion reward', () => {
  const values = new Map();
  const progress = loadProgressModule({
    localStorage:{
      getItem:key => values.get(key) ?? null,
      setItem:(key,value) => values.set(key,value),
    },
    dispatchEvent:() => {},
  });
  const [firstStep, secondStep, thirdStep] = progress.SHELF_CHALLENGE_STEP_IDS;
  const challengeId = progress.SHELF_CHALLENGE_ID;
  let state = progress.completeChallengeStep(firstStep, challengeId, progress.SHELF_CHALLENGE_STEP_IDS);
  state = progress.completeChallengeStep(firstStep, challengeId, progress.SHELF_CHALLENGE_STEP_IDS);
  assert.deepEqual(Array.from(state.completedChallengeSteps), [firstStep]);
  assert.equal(progress.pointsForProgress(state), 0, 'Individual checklist steps do not duplicate mini-task rewards');
  state = progress.completeChallengeStep(secondStep, challengeId, progress.SHELF_CHALLENGE_STEP_IDS);
  assert.equal(progress.pointsForProgress(state), 0);
  state = progress.completeChallengeStep(thirdStep, challengeId, progress.SHELF_CHALLENGE_STEP_IDS);
  state = progress.completeChallengeStep(thirdStep, challengeId, progress.SHELF_CHALLENGE_STEP_IDS);
  assert.equal(state.completedChallengeSteps.length, 3);
  assert.deepEqual(Array.from(state.completedChallenges), [challengeId]);
  assert.equal(progress.pointsForProgress(state), 30);

  const component = readFileSync(new URL('../src/components/gamification/Gamification.tsx', import.meta.url), 'utf8');
  assert.match(component, /gc-challenge-track/);
  assert.match(component, /aria-valuetext=\{\`\$\{completed\} из \$\{steps\.length\} шагов\`\}/);
  assert.match(component, /Отметить выполненным: \$\{step\.title\}/);
});

test('the birdhouse challenge has separate steps and preserves completed shelf progress', () => {
  const values = new Map([['woodcraft_progress', JSON.stringify({
    version:1,
    completedChallengeSteps:['challenge:shelf:evening-1'],
    completedChallenges:['shelf-three-evenings'],
  })]]);
  const progress = loadProgressModule({
    localStorage:{
      getItem:key => values.get(key) ?? null,
      setItem:(key,value) => values.set(key,value),
    },
    dispatchEvent:() => {},
  });
  const oldShelfStep = 'challenge:shelf:evening-1';
  const challengeId = progress.BIRDHOUSE_CHALLENGE_ID;
  const stepIds = progress.BIRDHOUSE_CHALLENGE_STEP_IDS;
  let state = progress.readWoodcraftProgress();
  assert.deepEqual(Array.from(state.completedChallengeSteps), [oldShelfStep]);
  assert.deepEqual(Array.from(state.completedChallenges), ['shelf-three-evenings']);

  state = progress.completeChallengeStep(stepIds[0], challengeId, stepIds);
  state = progress.completeChallengeStep(stepIds[1], challengeId, stepIds);
  state = progress.completeChallengeStep(stepIds[2], challengeId, stepIds);
  assert.deepEqual(Array.from(state.completedChallengeSteps), [oldShelfStep, ...stepIds]);
  assert.deepEqual(Array.from(state.completedChallenges), ['shelf-three-evenings', challengeId]);

  const invalid = progress.completeChallengeStep(stepIds[0], challengeId, progress.SHELF_CHALLENGE_STEP_IDS);
  assert.deepEqual(Array.from(invalid.completedChallengeSteps), [oldShelfStep, ...stepIds]);
});

test('practice content has unique templates, practical guides and clearly labelled examples', () => {
  const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
  const articles = readJson('../src/data/practical-articles.json');
  const templates = readJson('../src/data/practice-templates.json');
  const tools = readJson('../src/data/workshop-tools.json');
  const scenarios = readJson('../src/data/learning-scenarios.json');

  assert.equal(articles.length, 5);
  assert.ok(articles.every(article => article.title && article.whenToUse && article.tools && article.example && article.commonMistakes
    && article.body.length >= 600 && article.body.length <= 900));
  assert.equal(templates.length, 7);
  assert.equal(new Set(templates.map(template => template.id)).size, templates.length);
  assert.ok(templates.every(template => template.title && template.content.length >= 5));
  assert.equal(templates.find(template => template.id === 'bonus-five-mistakes').requiresPoints, 100);
  assert.equal(tools.length, 10);
  assert.ok(tools.every(tool => tool.name && tool.purpose && tool.whenNeeded.length && tool.commonMistakes.length));
  assert.equal(scenarios.length, 3);

  const scenarioComponent = readFileSync(new URL('../src/components/LearningScenarios.tsx', import.meta.url), 'utf8');
  assert.match(scenarioComponent, /учебные примеры/i);
  assert.match(scenarioComponent, /не отзывы/);
  assert.match(readFileSync(new URL('../src/components/TemplateLibrary.tsx', import.meta.url), 'utf8'), /data-testid=\{`download-template-/);
  assert.match(readFileSync(new URL('../src/components/PracticalKnowledgeArticles.tsx', import.meta.url), 'utf8'), /<details/);
});

test('game progress backups exclude legacy data and restore only current catalog IDs', () => {
  const values = new Map([
    ['masterskaya-progress-v1', JSON.stringify({ lessons:['bench','measure'] })],
  ]);
  const events = [];
  const window = {
    localStorage:{
      getItem:key => values.get(key) ?? null,
      setItem:(key,value) => values.set(key,value),
    },
    dispatchEvent:event => events.push(event),
  };
  const progress = loadProgressModule(window);
  const exported = progress.exportWoodcraftProgress();
  assert.equal(Object.hasOwn(exported, 'legacyLessons'), false);

  const restored = progress.restoreWoodcraftProgress({
    version:1,
    creditedLessons:['bench','unknown'],
    completedMiniTasks:['lesson:bench','lesson:unknown','offcut:saw-line','offcut:missing'],
    completedChallengeSteps:['challenge:shelf:evening-1','challenge:shelf:unknown'],
    completedChallenges:['shelf-three-evenings','unknown-challenge'],
    downloadedTemplates:['safety'],
    calculationSignatures:['calc-shelf'],
    ownedTools:['clamps','unknown'],
    readingPositions:{ bench:320, unknown:840 },
    lastCalculation:{
      projectId:'shelf', productType:'shelf', lengthMm:600, widthMm:200, thicknessMm:20, quantity:2,
      reservePercent:15, pricePerCubicMeter:120000, netCubicMeters:0.0048,
      reserveCubicMeters:0.00552, estimatedCost:662.4, savedAt:10,
    },
    currentLevel:'Подмастерье',
    lastLevelUpAt:10,
    lastLevelUpMessage:'Уровень открыт',
  }, {
    lessonIds:new Set(['bench','measure']),
    projectIds:new Set(['shelf']),
    toolIds:new Set(['clamps']),
    exerciseIds:new Set(['saw-line']),
  });

  assert.deepEqual(Array.from(restored.creditedLessons), ['bench']);
  assert.deepEqual(Array.from(restored.legacyLessons), ['measure']);
  assert.deepEqual(Array.from(restored.completedMiniTasks), ['lesson:bench','offcut:saw-line']);
  assert.deepEqual(Array.from(restored.completedChallengeSteps), ['challenge:shelf:evening-1']);
  assert.deepEqual(Array.from(restored.completedChallenges), ['shelf-three-evenings']);
  assert.deepEqual(Array.from(restored.ownedTools), ['clamps']);
  assert.deepEqual(JSON.parse(JSON.stringify(restored.readingPositions)), { bench:320 });
  const saved = JSON.parse(values.get('woodcraft_progress'));
  assert.equal(Object.hasOwn(saved, 'legacyLessons'), false);
  assert.deepEqual(saved.creditedLessons, ['bench']);
  assert.deepEqual(JSON.parse(values.get('masterskaya-progress-v1')), { lessons:['bench','measure'] });
  assert.equal(events.length, 1);
});
