const http = require('http');
const fs = require('fs');
const path = require('path');
const { createStore } = require('./store');

const PUBLIC = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

function createServer(store) {
  const send = (res, code, body) => {
    res.writeHead(code, { 'Content-Type': 'application/json' });
    res.end(body === undefined ? '' : JSON.stringify(body));
  };
  const readBody = (req) => new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => {
      data += c;
      if (data.length > 1e6) { reject(new Error('Body too large')); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error('Invalid JSON')); }
    });
  });

  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');
    const m = pathname.match(/^\/api\/recipes(?:\/([\w-]+))?$/);
    if (m) {
      const id = m[1];
      try {
        if (req.method === 'GET' && !id) return send(res, 200, store.all());
        if (req.method === 'GET') {
          const r = store.get(id);
          return r ? send(res, 200, r) : send(res, 404, { error: 'Not found' });
        }
        if (req.method === 'POST' && !id) return send(res, 201, store.create(await readBody(req)));
        if (req.method === 'PUT' && id) {
          const r = store.update(id, await readBody(req));
          return r ? send(res, 200, r) : send(res, 404, { error: 'Not found' });
        }
        if (req.method === 'DELETE' && id) {
          return store.remove(id) ? send(res, 204) : send(res, 404, { error: 'Not found' });
        }
        return send(res, 405, { error: 'Method not allowed' });
      } catch (e) {
        return send(res, 400, { error: e.message });
      }
    }
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    const full = path.join(PUBLIC, file);
    if (!full.startsWith(PUBLIC + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
      return send(res, 404, { error: 'Not found' });
    }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(full)] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  });
}

if (require.main === module) {
  const store = createStore(path.join(__dirname, 'data', 'recipes.json'));
  const port = process.env.PORT || 3000;
  createServer(store).listen(port, () => console.log(`Family recipes at http://localhost:${port}`));
}

module.exports = { createServer };
