const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const url = require('node:url');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-cache' });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  if (parsed.pathname === '/api/chat') {
    return send(res, 200, 'application/json; charset=utf-8', JSON.stringify({
      ok: false,
      mode: 'client-wikipedia',
      message: 'Hans Dampf nutzt im Download-Modus die Wikipedia-Suche direkt im Browser. Für eine private LLM-Anbindung kann dieser Endpunkt serverseitig erweitert werden.'
    }));
  }

  let requested = decodeURIComponent(parsed.pathname === '/' ? '/index.html' : parsed.pathname);
  if (parsed.pathname === '/manus-routes.json') requested = '/public/manus-routes.json';
  requested = path.normalize(requested).replace(/^([.][.][/\\])+/, '');
  const file = path.join(root, requested);
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    return send(res, 404, 'text/plain; charset=utf-8', 'Nicht gefunden');
  }
  const ext = path.extname(file).toLowerCase();
  fs.createReadStream(file).on('error', () => send(res, 500, 'text/plain; charset=utf-8', 'Serverfehler'))
    .once('open', () => res.writeHead(200, { 'Content-Type': mime[ext] || 'application/octet-stream', 'Cache-Control': 'no-cache' }))
    .pipe(res);
});

server.listen(port, '0.0.0.0', () => console.log(`Hans Dampf läuft auf Port ${port}`));
