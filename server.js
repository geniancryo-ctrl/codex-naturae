import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.dirname(__filename);

const host = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';
const port = Number(process.env.PORT) || 8080;

const CLEAN_ALIASES = new Map([
  ['/', '/index.html'],
  ['/viruses', '/viruses.html'],
  ['/bacteria', '/bacteria.html'],
  ['/minerals', '/minerals.html'],
  ['/exoplanets', '/exoplanets.html'],
  ['/early-life', '/early-life.html'],
  ['/trilobites', '/trilobites.html'],
  ['/cephalopods', '/cephalopods.html'],
  ['/jellyfish', '/jellyfish.html'],
  ['/felidae', '/felidae.html'],
]);

const BLOCKED_FILES = new Set(['/server.js', '/package.json']);
const BLOCKED_PREFIXES = ['/scripts/'];

const MIME_TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'application/javascript; charset=utf-8'],
  ['.mjs', 'application/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml; charset=utf-8'],
  ['.webp', 'image/webp'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.ico', 'image/x-icon'],
  ['.woff2', 'font/woff2'],
  ['.spz', 'application/octet-stream'],
  ['.ply', 'application/octet-stream'],
  ['.splat', 'application/octet-stream'],
  ['.glb', 'model/gltf-binary'],
  ['.wasm', 'application/wasm'],
]);

function sendError(res, statusCode, message) {
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
  });
  res.end(message);
}

const server = http.createServer((req, res) => {
  const method = req.method || 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Allow': 'GET, HEAD',
      'X-Content-Type-Options': 'nosniff',
    });
    res.end('Method Not Allowed');
    return;
  }

  let rawPath;
  try {
    const parsedUrl = new URL(req.url || '/', `http://localhost:${port}`);
    rawPath = decodeURIComponent(parsedUrl.pathname);
  } catch {
    sendError(res, 400, 'Bad Request');
    return;
  }

  if (rawPath.includes('\0')) {
    sendError(res, 400, 'Bad Request');
    return;
  }

  const normalizedRoute =
    rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;
  const targetPath = CLEAN_ALIASES.get(normalizedRoute) || rawPath;

  const segments = targetPath.split('/').filter(Boolean);
  if (
    segments.some((seg) => seg.startsWith('.') || seg === '..') ||
    BLOCKED_FILES.has(targetPath) ||
    BLOCKED_PREFIXES.some((prefix) => targetPath.startsWith(prefix))
  ) {
    sendError(res, 404, 'Not Found');
    return;
  }

  const resolvedPath = path.resolve(ROOT_DIR, `.${targetPath}`);
  if (!resolvedPath.startsWith(ROOT_DIR + path.sep)) {
    sendError(res, 404, 'Not Found');
    return;
  }

  fs.stat(resolvedPath, (statErr, stats) => {
    if (statErr || !stats.isFile()) {
      sendError(res, 404, 'Not Found');
      return;
    }

    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES.get(ext) || 'application/octet-stream';
    const isImmutable = targetPath.startsWith('/assets/') || targetPath.startsWith('/js/vendor/');
    const cacheControl = isImmutable
      ? 'public, max-age=86400, immutable'
      : 'no-cache';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': stats.size,
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    });

    if (method === 'HEAD') {
      res.end();
      return;
    }

    const stream = fs.createReadStream(resolvedPath);
    stream.on('error', () => {
      if (!res.headersSent) {
        sendError(res, 500, 'Internal Server Error');
      } else {
        res.destroy();
      }
    });
    stream.pipe(res);
  });
});

server.listen(port, host, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
