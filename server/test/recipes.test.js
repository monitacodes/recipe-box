const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

let shared;
test.before(async () => { shared = await import(path.join(__dirname, '..', '..', 'shared', 'recipes.mjs')); });

test('sample box has 8 valid recipes', () => {
  assert.equal(shared.SAMPLE_RECIPES.length, 8);
  for (const recipe of shared.SAMPLE_RECIPES) assert.deepEqual(shared.validateRecipe(recipe), []);
});

test('fractions format nicely', () => {
  assert.equal(shared.formatQty(1.5), '1½');
  assert.equal(shared.formatQty(0.25), '¼');
  assert.equal(shared.formatQty(2), '2');
  assert.equal(shared.formatQty(0.75), '¾');
});

test('scaling recalculates quantities', () => {
  const pasta = shared.SAMPLE_RECIPES[0];
  const doubled = shared.scaleIngredients(pasta, 2);
  assert.equal(doubled[0].display, '800');
  assert.equal(shared.scaleIngredients(pasta, 0.5).find((i) => i.name === 'lemon').display, '½');
});

test('search by ingredient, tag and time', () => {
  assert.ok(shared.searchRecipes(shared.SAMPLE_RECIPES, { query: 'lemon' }).length >= 1);
  assert.ok(shared.searchRecipes(shared.SAMPLE_RECIPES, { tag: 'soup' }).every((r) => r.tags.includes('soup')));
  assert.ok(shared.searchRecipes(shared.SAMPLE_RECIPES, { maxMinutes: 10 }).every((r) => r.minutes <= 10));
});

test('shopping list merges duplicates and groups', () => {
  const groups = shared.buildShoppingList(shared.SAMPLE_RECIPES, { Mon: 'lemon-pasta', Tue: 'mushroom-risotto' });
  const parmesan = groups.dairy.find((i) => i.name === 'parmesan');
  assert.equal(parmesan.qty, 110);
  assert.ok(groups.produce.length > 0);
});

test('validation rejects empty recipes', () => {
  assert.ok(shared.validateRecipe({ title: '', ingredients: [], steps: [] }).length >= 3);
});

test('nutrition per serving and whole batch with scaler', () => {
  const pasta = shared.SAMPLE_RECIPES[0];
  assert.ok(pasta.nutrition.calories > 0);
  assert.equal(shared.nutritionValues(pasta, 1, 'serving').calories, pasta.nutrition.calories);
  assert.equal(shared.nutritionValues(pasta, 2, 'batch').calories, pasta.nutrition.calories * pasta.servings * 2);
  const shares = shared.macroShares(pasta.nutrition);
  assert.ok(Math.abs(shares.protein + shares.carbs + shares.fat - 1) < 0.001);
  assert.ok(shared.nutritionBalance(shared.SAMPLE_RECIPES) > 0);
});

test('pantry status, category chart and shopping annotation', () => {
  const today = new Date('2026-12-16T12:00:00');
  const pantry = shared.makeSamplePantry(today);
  assert.equal(pantry.length, 12);
  assert.equal(shared.pantryStatus(pantry.find((i) => i.name === 'honey'), today).state, 'expired');
  assert.equal(shared.pantryStatus(pantry.find((i) => i.name === 'lemon'), today).state, 'expiring');
  assert.equal(shared.pantryStatus(pantry.find((i) => i.name === 'eggs'), today).state, 'low');
  assert.equal(shared.pantryStatus(pantry.find((i) => i.name === 'spaghetti'), today).state, 'ok');
  assert.ok(shared.pantryByCategory(pantry, today).some((r) => r.category === 'pantry' && r.count >= 5));
  const groups = shared.annotateShoppingList(
    shared.buildShoppingList(shared.SAMPLE_RECIPES, { Mon: 'lemon-pasta' }), pantry);
  assert.equal(groups.pantry.find((i) => i.name === 'spaghetti').inPantry, true);
  assert.equal(groups.dairy.find((i) => i.name === 'double cream').inPantry, false);
  assert.ok(shared.validatePantryItem({ name: '' }).length >= 1);
  assert.equal(shared.normalizePantryItem({ name: ' Oats ', qty: -2, category: 'nope' }).category, 'other');
});
