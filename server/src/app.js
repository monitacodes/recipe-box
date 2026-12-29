const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'dev-only-change-me';

function createApp(store, shared) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  const auth = (req, res, next) => {
    const token = (req.headers.authorization || '').replace('Bearer ', '');
    try { req.userId = jwt.verify(token, SECRET).sub; next(); }
    catch { res.status(401).json({ error: 'Please log in first.' }); }
  };
  const issue = (user) => jwt.sign({ sub: user.id }, SECRET, { expiresIn: '30d' });

  app.get('/api/health', (req, res) => res.json({ ok: true, store: store.kind }));
  app.get('/api/sample', (req, res) => res.json({ recipes: shared.SAMPLE_RECIPES, pantry: shared.makeSamplePantry() }));

  app.post('/api/auth/register', async (req, res) => {
    const { name, email, password } = req.body || {};
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Name, email and a 6+ character password, please.' });
    }
    if (await store.findUserByEmail(email.toLowerCase())) return res.status(409).json({ error: 'That email already has an account.' });
    const user = await store.createUser({
      id: `user-${Date.now()}`, name, email: email.toLowerCase(),
      passwordHash: await bcrypt.hash(password, 10)
    });
    res.status(201).json({ token: issue(user), user: { id: user.id, name: user.name, email: user.email } });
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body || {};
    const user = email && await store.findUserByEmail(email.toLowerCase());
    if (!user || !(await bcrypt.compare(password || '', user.passwordHash))) {
      return res.status(401).json({ error: 'Email or password did not match.' });
    }
    res.json({ token: issue(user), user: { id: user.id, name: user.name, email: user.email } });
  });

  app.get('/api/recipes', auth, async (req, res) => {
    let recipes = await store.listRecipes(req.userId);
    // Query by tag/time/search happens in shared code here; with MongoDB
    // the same filters map to find({ tags, minutes: { $lte } }) — LEARN.md.
    recipes = shared.searchRecipes(recipes, {
      query: req.query.q || '', tag: req.query.tag || 'all',
      maxMinutes: Number(req.query.maxMinutes) || 0,
      favouritesOnly: req.query.favourites === '1'
    });
    res.json({ recipes });
  });

  app.post('/api/recipes', auth, async (req, res) => {
    const errors = shared.validateRecipe(req.body);
    if (errors.length) return res.status(400).json({ error: errors[0] });
    const recipe = shared.normalizeRecipe(req.body);
    if (store.kind === 'mongodb') delete recipe.id;
    recipe.user = req.userId;
    res.status(201).json({ recipe: await store.createRecipe(recipe) });
  });

  app.patch('/api/recipes/:id', auth, async (req, res) => {
    const patch = {};
    for (const key of ['favourite', 'cookedCount', 'title', 'minutes', 'servings', 'tags']) {
      if (key in (req.body || {})) patch[key] = req.body[key];
    }
    const recipe = await store.updateRecipe(req.userId, req.params.id, patch);
    if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
    res.json({ recipe });
  });

  app.delete('/api/recipes/:id', auth, async (req, res) => {
    if (!(await store.deleteRecipe(req.userId, req.params.id))) return res.status(404).json({ error: 'Recipe not found.' });
    res.json({ ok: true });
  });

  app.get('/api/plan', auth, async (req, res) => res.json({ days: await store.getPlan(req.userId) }));
  app.put('/api/plan', auth, async (req, res) => {
    const days = {};
    for (const day of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
      if (typeof req.body?.days?.[day] === 'string') days[day] = req.body.days[day];
    }
    res.json({ days: await store.setPlan(req.userId, days) });
  });

  // Pantry inventory CRUD, per user.
  app.get('/api/pantry', auth, async (req, res) => res.json({ items: await store.listPantry(req.userId) }));
  app.post('/api/pantry', auth, async (req, res) => {
    const errors = shared.validatePantryItem(req.body);
    if (errors.length) return res.status(400).json({ error: errors[0] });
    const item = shared.normalizePantryItem(req.body);
    if (store.kind === 'mongodb') delete item.id;
    item.user = req.userId;
    res.status(201).json({ item: await store.createPantryItem(item) });
  });
  app.patch('/api/pantry/:id', auth, async (req, res) => {
    const errors = shared.validatePantryItem({ name: 'x', ...req.body });
    if (errors.length) return res.status(400).json({ error: errors[0] });
    const patch = shared.normalizePantryItem({ name: 'x', ...req.body });
    delete patch.id; delete patch.name;
    if (req.body?.name) patch.name = String(req.body.name).trim().slice(0, 60);
    const item = await store.updatePantryItem(req.userId, req.params.id, patch);
    if (!item) return res.status(404).json({ error: 'Pantry item not found.' });
    res.json({ item });
  });
  app.delete('/api/pantry/:id', auth, async (req, res) => {
    if (!(await store.deletePantryItem(req.userId, req.params.id))) return res.status(404).json({ error: 'Pantry item not found.' });
    res.json({ ok: true });
  });

  app.get('/api/stats/most-cooked', auth, async (req, res) => res.json({ recipes: await store.mostCooked(req.userId) }));

  return app;
}

module.exports = { createApp };
