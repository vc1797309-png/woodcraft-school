import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createStaticServer } from '../scripts/serve-static.mjs';

test('production static host compresses, caches fingerprinted files and revalidates HTML', async () => {
  const root = await mkdtemp(join(tmpdir(), 'woodcraft-static-'));
  await mkdir(join(root, 'assets'));
  await writeFile(join(root, 'index.html'), '<html lang="ru">' + 'Текст '.repeat(2000) + '</html>');
  await writeFile(join(root, 'assets/index-abc12345.js'), 'const lesson = 1;'.repeat(4000));
  await writeFile(join(root, 'sketch-tools.webp'), Buffer.from('image-placeholder'));
  const server = createStaticServer(root);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const html = await fetch(base);
    assert.equal(html.status, 200);
    assert.equal(html.headers.get('cache-control'), 'no-cache');
    assert.equal(html.headers.get('content-encoding'), 'gzip');
    assert.match(await html.text(), /<html lang="ru">/);
    const revalidated = await fetch(base, { headers:{ 'If-None-Match':html.headers.get('etag') } });
    assert.equal(revalidated.status, 304);
    const asset = await fetch(`${base}/assets/index-abc12345.js`, { headers:{'Accept-Encoding':'br'} });
    assert.equal(asset.headers.get('cache-control'), 'public, max-age=31536000, immutable');
    assert.equal(asset.headers.get('content-encoding'), 'br');
    assert.ok(Number(asset.headers.get('content-length')) < 1000);
    assert.match(asset.headers.get('content-type'), /^text\/javascript/);
    const image = await fetch(`${base}/sketch-tools.webp`, { method:'HEAD' });
    assert.equal(image.headers.get('cache-control'), 'public, max-age=86400, must-revalidate');
    assert.equal(image.headers.get('content-type'), 'image/webp');
    assert.equal((await image.arrayBuffer()).byteLength, 0);
    assert.equal((await fetch(`${base}/missing.jpg`)).status, 404);
    assert.equal((await fetch(`${base}/missing-page`)).status, 404);
    assert.equal((await fetch(`${base}/.env`)).status, 404);
    assert.equal((await fetch(`${base}/%2e%2e%2fpackage.json`)).status, 404);
    assert.equal((await fetch(`${base}/%ZZ`)).status, 400);
    assert.equal((await fetch(base, { method:'POST' })).status, 405);
    const uncompressed = await fetch(`${base}/assets/index-abc12345.js`, {headers:{'Accept-Encoding':'br;q=0, gzip;q=0'}});
    assert.equal(uncompressed.headers.get('content-encoding'), null);
  } finally {
    await new Promise(resolve => server.close(resolve));
    await rm(root, { recursive:true, force:true });
  }
});
