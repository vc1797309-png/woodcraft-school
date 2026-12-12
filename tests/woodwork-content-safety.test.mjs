import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const dataPath = new URL('../src/data/', import.meta.url);
const readJson = (name) => JSON.parse(readFileSync(new URL(name, dataPath), 'utf8'));

const lessonDetails = readJson('lesson-details.json');
const projectDetails = readJson('project-details.json');
const newProjects = readJson('new-projects.json');
const woodworkProducts = readJson('woodwork-products.json');
const restorationLessons = readJson('restoration-lessons.json');
const advancedProjectsSource = readFileSync(new URL('../src/data/advancedProjects.ts', import.meta.url), 'utf8');

test('grain direction and butt-joint reinforcement are explained without overpromising', () => {
  assert.match(lessonDetails.plane.mistakes.join(' '), /направление может меняться по длине доски/i);
  assert.match(lessonDetails['hand-planer'].mistakes.join(' '), /пробный проход гарантией от вырывов/i);
  assert.match(lessonDetails['joint-butt'].steps.join(' '), /кондуктором/i);
  assert.match(lessonDetails['joint-butt'].safety, /не.*несущее соединение/i);
});

test('birdhouse plan names outdoor adhesive and drills drainage before assembly', () => {
  const birdhouse = projectDetails.birdhouse;
  assert.match(birdhouse.materials.join(' '), /клей.*наружное применение/i);
  const drainageStep = birdhouse.steps.findIndex((step) => /дренажных отверстий/i.test(step));
  const assemblyStep = birdhouse.steps.findIndex((step) => /соберите короб/i.test(step));
  assert.notEqual(drainageStep, -1);
  assert.ok(drainageStep < assemblyStep, 'drainage holes should be drilled before the box is assembled');
});

test('unrated seating and sleeping projects state their usage limits', () => {
  for (const [id, subject] of [['stool', 'грузоподъёмность'], ['storage-bench', 'грузоподъёмность']]) {
    assert.match(projectDetails[id].steps.join(' '), new RegExp(`${subject}.*не заявлена`, 'i'));
  }
  assert.match(projectDetails.bed.steps.join(' '), /до этой проверки кровать использовать нельзя/i);
  for (const [id, word] of [['chair', 'стул'], ['armchair', 'кресло']]) {
    assert.match(projectDetails[id].steps.join(' '), new RegExp(`не используйте.*${word}.*пока.*мебельщик`, 'i'));
  }
  assert.match(advancedProjectsSource, /Это учебная схема без испытаний на нагрузку: не используйте стул для сидения/i);
  assert.match(advancedProjectsSource, /Это учебная схема без испытаний на нагрузку: не используйте кресло для сидения/i);
});

test('cutting-board glue and machine guidance distinguish food contact and end grain', () => {
  const board = newProjects.find((project) => project.id === 'end-grain-board');
  const product = woodworkProducts.find((item) => item.id === 'end-grain-board');
  assert.ok(board);
  assert.match(board.materials.join(' '), /D3.*не подтверждает пищевую безопасность/i);
  assert.match(board.blueprint.cutList.join(' '), /прямой маркировкой.*контакте с пищей/i);
  assert.match(product.machines.join(' '), /торцевую доску нельзя пропускать через обычный рейсмус/i);
});

test('restoration advice treats wax as a finish-adhesion risk', () => {
  const lesson = restorationLessons.find((item) => item.id === 'restoration_finishes');
  assert.ok(lesson);
  assert.match(lesson.content.safety.join(' '), /остатки воска могут ухудшить сцепление/i);
  assert.match(lesson.content.typicalMistakes.join(' '), /совместимую очистку/i);
});
