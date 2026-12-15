const test = require('node:test');
const assert = require('node:assert');
const { createStore } = require('../store');
const { createServer } = require('../server');

test('recipe CRUD via API', async () => {
  const server = createServer(createStore(null));
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}`;
  const json = (method, url, body) => fetch(base + url, {
    method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body),
  });

  let res = await json('POST', '/api/recipes', { title: 'Apple Pie', ingredients: 'apples\nflour', steps: ['bake'] });
  assert.strictEqual(res.status, 201);
  const r = await res.json();
  assert.deepStrictEqual(r.ingredients, ['apples', 'flour']);

  assert.strictEqual((await json('POST', '/api/recipes', { title: ' ' })).status, 400);
  assert.strictEqual((await (await json('GET', '/api/recipes')).json()).length, 1);

  res = await json('PUT', `/api/recipes/${r.id}`, { title: 'Best Apple Pie', author: 'Grandma' });
  assert.strictEqual((await res.json()).title, 'Best Apple Pie');

  assert.strictEqual((await json('DELETE', `/api/recipes/${r.id}`)).status, 204);
  assert.strictEqual((await json('GET', `/api/recipes/${r.id}`)).status, 404);
  assert.strictEqual((await fetch(base + '/')).status, 200);
  assert.strictEqual((await fetch(base + '/..%2fserver.js')).status, 404);
  server.close();
});
