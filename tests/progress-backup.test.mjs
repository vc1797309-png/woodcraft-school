import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

test('learning backups are versioned, bounded, and include route and study state', () => {
  const source = readFileSync(new URL('../src/components/ProgressBackupControls.tsx', import.meta.url), 'utf8');
  assert.match(source, /const BACKUP_FORMAT = 'masterskaya-learning-progress'/);
  assert.match(source, /const BACKUP_VERSION = 1/);
  assert.match(source, /file\.size > 512_000/);
  assert.match(source, /completedStages: progress\.completedStages\.filter/);
  assert.match(source, /masterskaya-lesson-study-v1/);
  assert.match(source, /masterskaya-workshop-setup-checklist-v1/);
  assert.match(source, /OFFCUT_EXERCISES_STORAGE_KEY/);
  assert.match(source, /completedOffcutExercises/);
  assert.match(source, /roadmapQuizProgress/);
  assert.match(source, /practiceProgress:exportWoodcraftProgress\(\)/);
  assert.match(source, /restoreWoodcraftProgress/);
  assert.match(source, /quizVersion/);
  assert.match(source, /onRestoreProgress\(restored\)/);
  assert.match(source, /onRestoreOffcutExercises\(restoredExercises\)/);
  assert.match(source, /progress-import-file/);
  assert.match(source, /progress-export/);
});

test('backup import filters unknown IDs, restores checklists, and export preserves the snapshot', async () => {
  const source = readFileSync(new URL('../src/components/ProgressBackupControls.tsx', import.meta.url), 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX },
  }).outputText;
  const storage = new Map();
  let restored;
  let restoredExercises;
  let restoredRoadmapQuizzes;
  let restoredPracticeProgress;
  let downloaded;
  const jsx = (type, props) => ({ type, props });
  class TestBlob {
    constructor(parts, options) { this.parts = parts; this.options = options; }
    async text() { return this.parts.join(''); }
  }
  const exports = {};
  runInNewContext(compiled, {
    exports,
    require(name) {
      if (name === 'react') return { useRef:initial => ({ current:initial }), useState:initial => [initial, () => {}] };
      if (name === 'react/jsx-runtime') return { jsx, jsxs:jsx };
      if (name === 'lucide-react') return { Download:'Download', Upload:'Upload' };
      if (name === '../data/offcutExercises') return {
        OFFCUT_EXERCISES_STORAGE_KEY:'masterskaya-offcut-exercises-v1',
        offcutExercises:[{ id:'saw-line' }, { id:'drill-exit' }],
      };
      if (name === '../data/roadmapQuiz') return {
        ROADMAP_QUIZ_STORAGE_KEY:'masterskaya-roadmap-quiz-v1',
        roadmapStageQuestions:{ workplace:[{ answers:['a','b'] },{ answers:['a','b'] }] },
      };
      if (name === '../data/workshop-tools.json') return { default:[{ id:'clamps' }] };
      if (name === '../lib/woodcraftProgress') return {
        exportWoodcraftProgress:() => ({ version:1, creditedLessons:['bench'], completedMiniTasks:[], completedChallengeSteps:[], completedChallenges:[], downloadedTemplates:[], calculationSignatures:[], ownedTools:[], readingPositions:{}, lastCalculation:null, currentLevel:'Новичок', lastLevelUpAt:0, lastLevelUpMessage:'' }),
        restoreWoodcraftProgress:value => { restoredPracticeProgress = value; return value?.version === 1 ? value : null; },
      };
      if (name === './progress-backup-controls.css') return {};
      throw new Error(`Unexpected import ${name}`);
    },
    window: { localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    } },
    document: { createElement: () => ({ click() {} }) },
    URL: {
      createObjectURL: blob => { downloaded = blob; return 'blob:test'; },
      revokeObjectURL: () => {},
    },
    Blob: TestBlob,
  });
  const tree = exports.ProgressBackupControls({
    progress:{ lessons:[], projects:[], completedProjects:[], completedStages:[] },
    lessonIds:['bench'],
    projectIds:['shelf'],
    stageIds:['workplace'],
    completedOffcutExercises:['saw-line','unknown'],
    roadmapQuizProgress:{ workplace:{ answers:{ 0:1 }, submitted:true } },
    onRestoreProgress:value => { restored = value; },
    onRestoreOffcutExercises:value => { restoredExercises = value; },
    onRestoreRoadmapQuizProgress:value => { restoredRoadmapQuizzes = value; },
  });
  const nodes = [];
  const visit = node => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node?.props) return;
    nodes.push(node);
    visit(node.props.children);
  };
  visit(tree);
  const input = nodes.find(node => node.props['data-testid'] === 'progress-import-file');
  const backup = {
    format:'masterskaya-learning-progress',
    version:1,
    progress:{ lessons:['bench','unknown'], projects:['shelf'], completedProjects:['shelf'], completedStages:['workplace','unknown'] },
    lessonStudy:{ bench:{ checked:[0,2], answers:{ 0:1 }, submitted:true, quizVersion:'lesson-specific-v1' } },
    workshopChecklist:[true,false],
    guideReadSections:['guide-history','invalid'],
    completedOffcutExercises:['saw-line','unknown'],
    practiceProgress:{
      version:1, creditedLessons:['bench'], completedMiniTasks:[], completedChallengeSteps:[], completedChallenges:[], downloadedTemplates:[],
      calculationSignatures:[], ownedTools:[], readingPositions:{}, lastCalculation:null,
      currentLevel:'Новичок', lastLevelUpAt:0, lastLevelUpMessage:'',
    },
    roadmapQuizProgress:{ workplace:{ answers:{ 0:1 }, submitted:true }, invalid:{ answers:{ 0:1 }, submitted:true } },
  };
  await input.props.onChange({ currentTarget:{ files:[{ size:50, text:async () => JSON.stringify(backup) }], value:'progress.json' } });
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), { lessons:['bench'], projects:['shelf'], completedProjects:['shelf'], completedStages:['workplace'] });
  assert.deepEqual(JSON.parse(storage.get('masterskaya-workshop-setup-checklist-v1')), [true,false]);
  assert.deepEqual(JSON.parse(storage.get('masterskaya-workshop-guide-read-sections-v1')), ['guide-history']);
  assert.deepEqual(JSON.parse(storage.get('masterskaya-offcut-exercises-v1')), ['saw-line']);
  assert.deepEqual(JSON.parse(storage.get('masterskaya-roadmap-quiz-v1')), { workplace:{ answers:{ 0:1 }, submitted:true } });
  assert.equal(JSON.parse(storage.get('masterskaya-lesson-study-v1')).bench.quizVersion, 'lesson-specific-v1');
  assert.deepEqual(JSON.parse(JSON.stringify(restoredExercises)), ['saw-line']);
  assert.deepEqual(JSON.parse(JSON.stringify(restoredRoadmapQuizzes)), { workplace:{ answers:{ 0:1 }, submitted:true } });
  assert.deepEqual(JSON.parse(JSON.stringify(restoredPracticeProgress)), backup.practiceProgress);
  nodes.length = 0;
  visit(exports.ProgressBackupControls({
    progress:restored,
    lessonIds:['bench'],
    projectIds:['shelf'],
    stageIds:['workplace'],
    completedOffcutExercises:restoredExercises,
    roadmapQuizProgress:restoredRoadmapQuizzes,
    onRestoreProgress:value => { restored = value; },
    onRestoreOffcutExercises:value => { restoredExercises = value; },
    onRestoreRoadmapQuizProgress:value => { restoredRoadmapQuizzes = value; },
  }));
  nodes.find(node => node.props['data-testid'] === 'progress-export').props.onClick();
  const exported = JSON.parse(await downloaded.text());
  assert.equal(exported.format, 'masterskaya-learning-progress');
  assert.deepEqual(exported.progress, JSON.parse(JSON.stringify(restored)));
  assert.equal(exported.lessonStudy.bench.submitted, true);
  assert.deepEqual(exported.completedOffcutExercises, ['saw-line']);
  assert.deepEqual(exported.roadmapQuizProgress, { workplace:{ answers:{ 0:1 }, submitted:true } });
  assert.deepEqual(exported.practiceProgress, backup.practiceProgress);

  restoredPracticeProgress = 'current game data';
  const oldBackup = { ...backup };
  delete oldBackup.practiceProgress;
  await input.props.onChange({ currentTarget:{ files:[{ size:50, text:async () => JSON.stringify(oldBackup) }], value:'older-progress.json' } });
  assert.equal(restoredPracticeProgress, 'current game data', 'An older backup leaves the current game record untouched');
});

test('older learning backups remain compatible with the extended format', async () => {
  const source = readFileSync(new URL('../src/components/ProgressBackupControls.tsx', import.meta.url), 'utf8');
  assert.match(source, /parsed\.practiceProgress !== undefined/);
  assert.match(source, /текущие игровые данные сохранены/);
});
