import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { createStaticServer } from '../scripts/serve-static.mjs';

test('static host serves direct material routes and returns 404 for missing pages', async t => {
  const root = await mkdtemp(join(tmpdir(), 'woodcraft-routes-'));
  await mkdir(join(root, 'lessons', 'bench'), { recursive:true });
  await mkdir(join(root, 'lessons'), { recursive:true });
  await mkdir(join(root, 'projects'), { recursive:true });
  await mkdir(join(root, 'knowledge'), { recursive:true });
  await writeFile(join(root, 'index.html'), '<h1>Главная</h1>');
  await writeFile(join(root, 'lessons', 'index.html'), '<h1>Уроки</h1>');
  await writeFile(join(root, 'projects', 'index.html'), '<h1>Проекты</h1>');
  await writeFile(join(root, 'knowledge', 'index.html'), '<h1>База знаний</h1>');
  await writeFile(join(root, 'lessons', 'bench', 'index.html'), '<h1>Урок: верстак</h1>');
  const server = createStaticServer(root);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(root, { recursive:true, force:true });
  });
  const { port } = server.address();
  const page = await fetch(`http://127.0.0.1:${port}/lessons/bench`);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Урок: верстак/);
  for (const [path, heading] of [['/lessons','Уроки'],['/projects','Проекты'],['/knowledge','База знаний']]) {
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    assert.equal(response.status, 200);
    assert.match(await response.text(), new RegExp(`<h1>${heading}</h1>`));
  }
  const missing = await fetch(`http://127.0.0.1:${port}/lessons/missing`);
  assert.equal(missing.status, 404);
});

