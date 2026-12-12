import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

function loadTs(relativePath) {
  const source = readFileSync(new URL(relativePath, import.meta.url), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions:{ module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022 },
  }).outputText;
  const exports = {};
  runInNewContext(code, { exports });
  return exports;
}

test('area, linear and fastener calculations validate inputs and apply a 10% reserve', () => {
  const { calculateSurfaceArea, calculateLinearLength, calculateFastenerCount } = loadTs('../src/lib/projectMaterialMath.ts');
  const area = calculateSurfaceArea('1000', '500', '2');
  assert.equal(area.status, 'ready');
  assert.ok(Math.abs(area.value - 1) < 1e-12);
  assert.ok(Math.abs(area.withReserve - 1.1) < 1e-12);

  const linear = calculateLinearLength('1200', '3');
  assert.equal(linear.status, 'ready');
  assert.equal(linear.value, 3.6);
  assert.ok(Math.abs(linear.withReserve - 3.96) < 1e-12);

  assert.deepEqual(JSON.parse(JSON.stringify(calculateFastenerCount('5', '2'))), { status:'ready', total:10, withReserve:11 });
  assert.equal(calculateSurfaceArea('', '', '').status, 'empty');
  assert.equal(calculateLinearLength('400', '').status, 'incomplete');
  assert.equal(calculateFastenerCount('2.5', '2').status, 'invalid');
});

test('sheet estimate reports a lower bound and detects parts too large for the sheet', () => {
  const { estimateSheetCount } = loadTs('../src/lib/projectMaterialMath.ts');
  const parts = [{ lengthMm:1000, widthMm:500, quantity:2 }];
  const result = estimateSheetCount(parts, '1525', '1525');
  assert.equal(result.status, 'ready');
  assert.equal(result.lowerBoundSheets, 1);
  assert.equal(result.cannotFit, false);
  assert.ok(Math.abs(result.totalArea - 1) < 1e-12);
  assert.equal(estimateSheetCount([{ lengthMm:1600, widthMm:500, quantity:1 }], '1525', '1525').cannotFit, true);
  assert.equal(estimateSheetCount([], '1525', '1525').status, 'unavailable');
});

test('project materials tab integrates the existing volume calculator and cautious material estimates', () => {
  const tabs = readFileSync(new URL('../src/components/ProjectDetailsTabs.tsx', import.meta.url), 'utf8');
  const calculators = readFileSync(new URL('../src/components/ProjectMaterialCalculators.tsx', import.meta.url), 'utf8');
  assert.match(tabs, /<ProjectVolumeCalculator projectId=\{project\.id\}\/>/);
  assert.match(tabs, /<ProjectMaterialCalculators projectId=\{project\.id\} materials=\{project\.materials\} cutRows=\{cutRows\}\/>/);
  assert.match(calculators, /useState\('1525'\)/);
  assert.match(calculators, /нижняя оценка по суммарной площади, не карта раскроя/);
  assert.match(calculators, /materials\.some/);
});
