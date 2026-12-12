// Static hosting only: no API, accounts, message delivery or user data.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { brotliCompressSync, gzipSync, constants } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.xml':'application/xml; charset=utf-8', '.txt':'text/plain; charset=utf-8', '.woff2':'font/woff2' };

export function createStaticServer(root = fileURLToPath(new URL('../dist/public/', import.meta.url))) {
  const cache = new Map();
  root = resolve(root);
  return createServer(async (req, res) => {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { Allow:'GET, HEAD' }).end();
        return;
      }
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const relative = pathname === '/' ? 'index.html' : pathname.slice(1);
      let file = resolve(root, relative);
      if (!file.startsWith(root + sep) || relative.split('/').some(part => part.startsWith('.'))) {
        res.writeHead(404).end();
        return;
      }
      let info = await stat(file);
      if (info.isDirectory()) {
        file = resolve(file, 'index.html');
        info = await stat(file);
      }
      if (!info.isFile()) { res.writeHead(404).end(); return; }
      let entry = cache.get(file);
      if (!entry || entry.mtime !== info.mtimeMs || entry.size !== info.size) {
        const body = await readFile(file);
        const compress = /\.(?:html|js|css|svg|xml|txt)$/.test(file) && body.length > 1024;
        entry = { body, mtime:info.mtimeMs, size:info.size, etag:`W/"${createHash('sha256').update(body).digest('hex').slice(0, 24)}"`,
          br:compress ? brotliCompressSync(body, {params:{[constants.BROTLI_PARAM_QUALITY]:5}}) : null, gzip:compress ? gzipSync(body) : null };
        cache.set(file, entry);
      }
      const html = extname(file) === '.html';
      const fingerprinted = /^assets\/.+-[\w-]{8,}\.(js|css)$/.test(relative);
      res.setHeader('Cache-Control', html ? 'no-cache' : fingerprinted ? 'public, max-age=31536000, immutable' : 'public, max-age=86400, must-revalidate');
      res.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('ETag', entry.etag);
      res.setHeader('Vary', 'Accept-Encoding');
      if (req.headers['if-none-match']?.split(',').map(s => s.trim()).includes(entry.etag)) {
        res.writeHead(304).end();
        return;
      }
      const encodings = new Map((req.headers['accept-encoding'] ?? '').split(',').map(value => {
        const [name, q = 'q=1'] = value.trim().split(';').map(s => s.trim());
        return [name, Number(q.replace('q=', ''))];
      }));
      const encoding = entry.br && encodings.get('br') > 0 ? 'br' : entry.gzip && encodings.get('gzip') > 0 ? 'gzip' : null;
      const body = encoding ? entry[encoding] : entry.body;
      if (encoding) res.setHeader('Content-Encoding', encoding);
      res.setHeader('Content-Length', body.length);
      res.writeHead(200).end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      const status = error instanceof URIError ? 400 : ['ENOENT', 'ENOTDIR'].includes(error.code) ? 404 : 500;
      res.writeHead(status, { 'Cache-Control':'no-store' }).end();
      if (status === 500) console.error('Static file request failed', error.code);
    }
  });
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const port = Number(process.env.PORT);
  if (!Number.isInteger(port) || port <= 0) throw new Error('A valid PORT is required');
  createStaticServer().listen(port, '0.0.0.0', () => console.log(`Static site listening on ${port}`));
}
