require('dotenv').config();
const path = require('path');
const { createStore } = require('./store');
const { createApp } = require('./app');

(async () => {
  const shared = await import(path.join(__dirname, '..', '..', 'shared', 'recipes.mjs'));
  const store = await createStore();
  const port = process.env.PORT || 4000;
  createApp(store, shared).listen(port, () => console.log(`Recipe Box API on http://localhost:${port}`));
})();
