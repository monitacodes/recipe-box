const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

let server, base, token;
test.before(async () => {
  process.env.DATA_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'recipe-box-')), 'db.json');
  delete process.env.MONGO_URI;
  const shared = await import(path.join(__dirname, '..', '..', 'shared', 'recipes.mjs'));
  const { createStore } = require('../src/store');
  const { createApp } = require('../src/app');
  server = createApp(await createStore(), shared).listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const call = async (method, url, body, auth = true) => {
  const res = await fetch(base + url, {
    method, headers: { 'Content-Type': 'application/json', ...(auth && token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  return { status: res.status, data: await res.json() };
};

test('health and sample', async () => {
  assert.equal((await call('GET', '/api/health', null, false)).data.ok, true);
  const sample = await call('GET', '/api/sample', null, false);
  assert.equal(sample.data.recipes.length, 8);
  assert.ok(sample.data.recipes[0].nutrition.calories > 0);
  assert.equal(sample.data.pantry.length, 12);
});

test('auth guard', async () => {
  assert.equal((await call('GET', '/api/recipes', null, false)).status, 401);
});

test('register, CRUD, plan, stats', async () => {
  const reg = await call('POST', '/api/auth/register', { name: 'Test Cook', email: 'cook@example.com', password: 'secret1' }, false);
  assert.equal(reg.status, 201);
  token = reg.data.token;

  const created = await call('POST', '/api/recipes', {
    title: 'Test Toast', minutes: 5, servings: 1, tags: ['breakfast', 'quick'],
    ingredients: [{ name: 'bread', qty: 2, unit: 'slices', group: 'pantry' }],
    steps: [{ text: 'Toast it.', timerMinutes: 2 }]
  });
  assert.equal(created.status, 201);
  const id = created.data.recipe.id;

  assert.equal((await call('POST', '/api/recipes', { title: '' })).status, 400);
  assert.equal((await call('GET', '/api/recipes?tag=quick')).data.recipes.length, 1);

  const patched = await call('PATCH', `/api/recipes/${id}`, { favourite: true, cookedCount: 3 });
  assert.equal(patched.data.recipe.favourite, true);

  assert.equal((await call('PUT', '/api/plan', { days: { Mon: id, Funday: 'x' } })).data.days.Mon, id);
  assert.equal((await call('GET', '/api/stats/most-cooked')).data.recipes[0].cookedCount, 3);

  assert.equal((await call('DELETE', `/api/recipes/${id}`)).status, 200);
  assert.equal((await call('GET', '/api/recipes')).data.recipes.length, 0);
});

test('pantry CRUD per user', async () => {
  assert.equal((await call('GET', '/api/pantry', null, false)).status, 401);
  const created = await call('POST', '/api/pantry', { name: 'rolled oats', qty: 500, unit: 'g', category: 'pantry', expiry: '2027-06-01', lowThreshold: 100 });
  assert.equal(created.status, 201);
  const id = created.data.item.id;
  assert.equal((await call('POST', '/api/pantry', { name: '' })).status, 400);
  const patched = await call('PATCH', `/api/pantry/${id}`, { qty: 50 });
  assert.equal(patched.data.item.qty, 50);
  assert.equal(patched.data.item.name, 'rolled oats');
  assert.equal((await call('GET', '/api/pantry')).data.items.length, 1);
  assert.equal((await call('DELETE', `/api/pantry/${id}`)).status, 200);
  assert.equal((await call('GET', '/api/pantry')).data.items.length, 0);
});
