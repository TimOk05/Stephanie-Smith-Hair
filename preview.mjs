import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./', import.meta.url));
const prefix = '/Stephanie-Smith-Hair/';
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8'
};
const port = Number(process.env.STEPHANIE_PREVIEW_PORT ?? 4196);

createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    const relative = decodeURIComponent(pathname.replace(/^\/Stephanie-Smith-Hair\//, '').replace(/^\//, '')) || 'index.html';
    const file = resolve(root, relative);
    if (!file.startsWith(resolve(root) + sep) || !Object.hasOwn(types, extname(file))) {
      response.writeHead(404).end();
      return;
    }
    const data = await readFile(file);
    response.writeHead(200, { 'Content-Type': types[extname(file)], 'X-Robots-Tag': 'noindex, nofollow' });
    response.end(data);
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}${prefix}`));
