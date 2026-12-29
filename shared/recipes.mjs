// Shared recipe logic: used by the browser demo and the Express API,
// so scaling, searching and shopping lists behave identically everywhere.

export const TAGS = ['breakfast', 'dinner', 'vegetarian', 'quick', 'baking', 'soup', 'pasta', 'dessert'];

const r = (id, title, emoji, hue, minutes, servings, difficulty, tags, ingredients, steps, cookedCount = 0) =>
  ({ id, title, emoji, hue, minutes, servings, difficulty, tags, ingredients, steps, cookedCount, favourite: false });
const ing = (name, qty, unit, group) => ({ name, qty, unit, group });
const step = (text, timerMinutes = 0) => ({ text, timerMinutes });

// Per-serving nutrition estimates for the sample recipes (generic values).
export const NUTRITION = {
  'lemon-pasta':     { calories: 620, protein: 18, carbs: 78, fat: 26, fiber: 5 },
  'tomato-soup':     { calories: 240, protein: 6,  carbs: 28, fat: 12, fiber: 6 },
  'berry-pancakes':  { calories: 480, protein: 11, carbs: 72, fat: 16, fiber: 4 },
  'chickpea-curry':  { calories: 540, protein: 17, carbs: 74, fat: 19, fiber: 14 },
  'banana-bread':    { calories: 310, protein: 5,  carbs: 52, fat: 10, fiber: 3 },
  'veggie-stirfry':  { calories: 390, protein: 9,  carbs: 58, fat: 13, fiber: 8 },
  'mushroom-risotto':{ calories: 560, protein: 14, carbs: 82, fat: 19, fiber: 4 },
  'choc-mug-cake':   { calories: 420, protein: 7,  carbs: 58, fat: 19, fiber: 3 }
};
export const DAILY_REFERENCE = { calories: 2000, protein: 50, carbs: 275, fat: 78, fiber: 28 };

export const SAMPLE_RECIPES = [
  r('lemon-pasta', 'Creamy Lemon Pasta', '🍋', 45, 25, 4, 'Easy', ['dinner', 'pasta', 'quick'],
    [ing('spaghetti', 400, 'g', 'pantry'), ing('lemon', 1, 'whole', 'produce'), ing('garlic cloves', 3, '', 'produce'),
     ing('double cream', 200, 'ml', 'dairy'), ing('parmesan', 50, 'g', 'dairy'), ing('baby spinach', 100, 'g', 'produce'),
     ing('olive oil', 2, 'tbsp', 'pantry'), ing('chilli flakes', 0.5, 'tsp', 'pantry')],
    [step('Boil salted water and cook the spaghetti until just tender.', 10),
     step('Sizzle sliced garlic and chilli flakes in olive oil for one minute.', 1),
     step('Add cream, lemon zest and juice. Simmer until slightly thick.', 3),
     step('Toss pasta through with a splash of pasta water and the spinach.'),
     step('Shower with parmesan and serve straight away.')], 6),
  r('tomato-soup', 'Roasted Tomato Soup', '🍅', 8, 45, 6, 'Easy', ['soup', 'vegetarian', 'dinner'],
    [ing('tomatoes', 1000, 'g', 'produce'), ing('onion', 1, 'whole', 'produce'), ing('garlic bulb', 1, 'whole', 'produce'),
     ing('vegetable stock', 500, 'ml', 'pantry'), ing('olive oil', 3, 'tbsp', 'pantry'), ing('sugar', 1, 'tsp', 'pantry'),
     ing('cream', 100, 'ml', 'dairy'), ing('basil leaves', 10, '', 'produce')],
    [step('Roast tomatoes, onion and garlic at 200°C until jammy at the edges.', 30),
     step('Blend with stock and sugar until silky.', 2),
     step('Simmer, swirl in cream, and season well.', 5),
     step('Serve with basil and grilled cheese for dunking.')], 4),
  r('berry-pancakes', 'Berry Buttermilk Pancakes', '🫐', 330, 20, 4, 'Easy', ['breakfast', 'quick'],
    [ing('plain flour', 250, 'g', 'pantry'), ing('baking powder', 2, 'tsp', 'pantry'), ing('sugar', 2, 'tbsp', 'pantry'),
     ing('buttermilk', 300, 'ml', 'dairy'), ing('eggs', 2, '', 'dairy'), ing('butter', 40, 'g', 'dairy'),
     ing('mixed berries', 200, 'g', 'produce'), ing('maple syrup', 4, 'tbsp', 'pantry')],
    [step('Whisk flour, baking powder and sugar in a big bowl.'),
     step('Whisk in buttermilk and eggs until just combined. Lumps are fine.'),
     step('Rest the batter while a pan warms over medium heat.', 5),
     step('Ladle, dot with berries, flip when bubbles pop on top.', 3),
     step('Stack high, butter, maple syrup, more berries.')], 9),
  r('chickpea-curry', 'Golden Chickpea Curry', '🍛', 35, 35, 4, 'Medium', ['dinner', 'vegetarian'],
    [ing('chickpeas (tins)', 2, '', 'pantry'), ing('onion', 1, 'whole', 'produce'), ing('ginger', 20, 'g', 'produce'),
     ing('curry powder', 2, 'tbsp', 'pantry'), ing('coconut milk', 400, 'ml', 'pantry'), ing('chopped tomatoes', 400, 'g', 'pantry'),
     ing('spinach', 150, 'g', 'produce'), ing('rice', 300, 'g', 'pantry')],
    [step('Soften onion and ginger in oil until sweet.', 6),
     step('Stir in curry powder until fragrant.', 1),
     step('Add chickpeas, tomatoes and coconut milk. Simmer.', 15),
     step('Wilt in spinach, season, and serve over rice.')], 3),
  r('banana-bread', 'Honey Banana Bread', '🍌', 50, 65, 8, 'Easy', ['baking', 'breakfast', 'dessert'],
    [ing('ripe bananas', 3, '', 'produce'), ing('plain flour', 250, 'g', 'pantry'), ing('honey', 100, 'g', 'pantry'),
     ing('eggs', 2, '', 'dairy'), ing('butter', 80, 'g', 'dairy'), ing('baking soda', 1, 'tsp', 'pantry'),
     ing('cinnamon', 1, 'tsp', 'pantry'), ing('walnuts', 60, 'g', 'pantry')],
    [step('Heat oven to 175°C and line a loaf tin.'),
     step('Mash bananas, whisk in honey, eggs and melted butter.'),
     step('Fold in flour, soda, cinnamon and walnuts.'),
     step('Bake until a skewer comes out clean.', 50),
     step('Cool ten minutes before slicing, if you can wait.', 10)], 7),
  r('veggie-stirfry', 'Rainbow Veggie Stir-Fry', '🥦', 140, 18, 3, 'Easy', ['dinner', 'vegetarian', 'quick'],
    [ing('broccoli', 200, 'g', 'produce'), ing('bell peppers', 2, '', 'produce'), ing('carrots', 2, '', 'produce'),
     ing('soy sauce', 3, 'tbsp', 'pantry'), ing('honey', 1, 'tbsp', 'pantry'), ing('sesame oil', 1, 'tbsp', 'pantry'),
     ing('noodles', 250, 'g', 'pantry'), ing('sesame seeds', 1, 'tbsp', 'pantry')],
    [step('Slice everything thin so it cooks fast and evenly.'),
     step('Stir-fry carrots and broccoli in a hot wok.', 3),
     step('Add peppers, then noodles and the soy-honey sauce.', 3),
     step('Finish with sesame oil and seeds.')], 2),
  r('mushroom-risotto', 'Mushroom Risotto', '🍄', 25, 40, 4, 'Medium', ['dinner', 'vegetarian'],
    [ing('arborio rice', 300, 'g', 'pantry'), ing('mushrooms', 400, 'g', 'produce'), ing('onion', 1, 'whole', 'produce'),
     ing('vegetable stock', 1000, 'ml', 'pantry'), ing('white wine', 125, 'ml', 'pantry'), ing('parmesan', 60, 'g', 'dairy'),
     ing('butter', 50, 'g', 'dairy'), ing('thyme sprigs', 4, '', 'produce')],
    [step('Brown mushrooms in butter until golden. Set aside.', 6),
     step('Soften onion, stir in rice until pearly.', 3),
     step('Add wine, then stock a ladle at a time, stirring.', 18),
     step('Fold mushrooms back with parmesan and rest.', 2)], 1),
  r('choc-mug-cake', 'Chocolate Mug Cake', '🍫', 20, 8, 1, 'Easy', ['dessert', 'quick', 'baking'],
    [ing('plain flour', 4, 'tbsp', 'pantry'), ing('cocoa powder', 2, 'tbsp', 'pantry'), ing('sugar', 3, 'tbsp', 'pantry'),
     ing('milk', 3, 'tbsp', 'dairy'), ing('oil', 2, 'tbsp', 'pantry'), ing('chocolate chips', 2, 'tbsp', 'pantry'),
     ing('vanilla extract', 0.25, 'tsp', 'pantry')],
    [step('Stir everything except chips in a big mug.'),
     step('Fold in chocolate chips.'),
     step('Microwave until just set on top.', 1),
     step('Rest one minute. Eat warm with a spoon.', 1)], 12)
].map((recipe) => ({ ...recipe, nutrition: NUTRITION[recipe.id] }));

const FRACTIONS = [[0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']];
// Turn 1.5 into "1½", 0.25 into "¼", 2.4 into "2.4".
export function formatQty(value) {
  if (!Number.isFinite(value) || value <= 0) return '';
  const whole = Math.floor(value);
  const rest = value - whole;
  for (const [amount, glyph] of FRACTIONS) {
    if (Math.abs(rest - amount) < 0.04) return whole ? `${whole}${glyph}` : glyph;
  }
  if (rest < 0.04) return String(whole);
  return String(Math.round(value * 10) / 10);
}

export function scaleIngredients(recipe, factor) {
  return recipe.ingredients.map((item) => ({ ...item, scaledQty: item.qty * factor, display: formatQty(item.qty * factor) }));
}

export function searchRecipes(recipes, { query = '', tag = 'all', maxMinutes = 0, favouritesOnly = false } = {}) {
  const q = query.trim().toLowerCase();
  return recipes.filter((recipe) => {
    if (favouritesOnly && !recipe.favourite) return false;
    if (tag !== 'all' && !recipe.tags.includes(tag)) return false;
    if (maxMinutes && recipe.minutes > maxMinutes) return false;
    if (!q) return true;
    return recipe.title.toLowerCase().includes(q) ||
      recipe.ingredients.some((item) => item.name.toLowerCase().includes(q));
  });
}

// Combine a week plan { Mon: recipeId, ... } into a grouped shopping list,
// merging the same ingredient+unit across recipes.
export function buildShoppingList(recipes, plan) {
  const byId = new Map(recipes.map((recipe) => [recipe.id, recipe]));
  const merged = new Map();
  for (const recipeId of Object.values(plan || {})) {
    const recipe = byId.get(recipeId);
    if (!recipe) continue;
    for (const item of recipe.ingredients) {
      const key = `${item.name}|${item.unit}`;
      const existing = merged.get(key);
      if (existing) existing.qty += item.qty;
      else merged.set(key, { ...item, key });
    }
  }
  const groups = {};
  for (const item of merged.values()) {
    (groups[item.group] ||= []).push({ ...item, display: formatQty(item.qty) });
  }
  for (const list of Object.values(groups)) list.sort((a, b) => a.name.localeCompare(b.name));
  return groups;
}

export function pickRandom(recipes, random = Math.random) {
  if (!recipes.length) return null;
  return recipes[Math.floor(random() * recipes.length)];
}

export function validateRecipe(input) {
  const errors = [];
  if (!input?.title?.trim()) errors.push('Give the recipe a title.');
  if (!Array.isArray(input?.ingredients) || input.ingredients.length === 0) errors.push('Add at least one ingredient.');
  if (!Array.isArray(input?.steps) || input.steps.length === 0) errors.push('Add at least one step.');
  if (input?.minutes != null && (input.minutes < 1 || input.minutes > 600)) errors.push('Time must be 1 to 600 minutes.');
  if (input?.servings != null && (input.servings < 1 || input.servings > 50)) errors.push('Servings must be 1 to 50.');
  return errors;
}

export function normalizeRecipe(input, id) {
  return {
    id: id || input.id || `recipe-${Date.now()}`,
    title: String(input.title).trim().slice(0, 90),
    emoji: input.emoji || '🍽️',
    hue: Number.isFinite(input.hue) ? input.hue : 340,
    minutes: Math.min(600, Math.max(1, Number(input.minutes) || 30)),
    servings: Math.min(50, Math.max(1, Number(input.servings) || 4)),
    difficulty: ['Easy', 'Medium', 'Hard'].includes(input.difficulty) ? input.difficulty : 'Easy',
    tags: Array.isArray(input.tags) ? input.tags.filter((t) => TAGS.includes(t)).slice(0, 5) : [],
    ingredients: (input.ingredients || []).slice(0, 40).map((item) => ({
      name: String(item.name || '').trim().slice(0, 60),
      qty: Math.max(0, Number(item.qty) || 0),
      unit: String(item.unit || '').slice(0, 12),
      group: ['produce', 'dairy', 'pantry', 'other'].includes(item.group) ? item.group : 'other'
    })).filter((item) => item.name),
    steps: (input.steps || []).slice(0, 30).map((item) => ({
      text: String(item.text || item || '').trim().slice(0, 400),
      timerMinutes: Math.min(240, Math.max(0, Number(item.timerMinutes) || 0))
    })).filter((item) => item.text),
    nutrition: normalizeNutrition(input.nutrition),
    favourite: Boolean(input.favourite),
    cookedCount: Math.max(0, Number(input.cookedCount) || 0)
  };
}

// ---------- Nutrition ----------
export function normalizeNutrition(input) {
  const n = input || {};
  const clamp = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
  return {
    calories: clamp(n.calories, 5000), protein: clamp(n.protein, 500),
    carbs: clamp(n.carbs, 1000), fat: clamp(n.fat, 500), fiber: clamp(n.fiber, 200)
  };
}

// Values for the chart. Per serving stays honest; the whole batch grows
// with the serving scaler, so the chart animates when scale changes.
export function nutritionValues(recipe, factor = 1, mode = 'serving') {
  const base = normalizeNutrition(recipe?.nutrition);
  const multiplier = mode === 'batch' ? (recipe?.servings || 1) * factor : 1;
  return Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.round(v * multiplier)]));
}

// Macro calorie shares for the donut (protein/carbs 4 kcal/g, fat 9).
export function macroShares(nutrition) {
  const n = normalizeNutrition(nutrition);
  const parts = { protein: n.protein * 4, carbs: n.carbs * 4, fat: n.fat * 9 };
  const total = parts.protein + parts.carbs + parts.fat || 1;
  return Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, v / total]));
}

// Simple balance score 0-100: rewards protein+fiber, penalises fat share.
export function nutritionBalance(recipes) {
  const list = (recipes || []).filter((r) => r.nutrition);
  if (!list.length) return 0;
  const avg = (key) => list.reduce((sum, r) => sum + (r.nutrition[key] || 0), 0) / list.length;
  const proteinScore = Math.min(40, avg('protein') / 20 * 40);
  const fiberScore = Math.min(35, avg('fiber') / 10 * 35);
  const fatShare = macroShares({ protein: avg('protein'), carbs: avg('carbs'), fat: avg('fat') }).fat;
  const fatScore = Math.max(0, 25 - Math.max(0, fatShare - 0.35) * 80);
  return Math.round(proteinScore + fiberScore + fatScore);
}

// ---------- Pantry inventory ----------
export const PANTRY_CATEGORIES = ['produce', 'dairy', 'pantry', 'frozen', 'spices', 'other'];

export function makeSamplePantry(today = new Date()) {
  const inDays = (days) => {
    const d = new Date(today); d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const item = (id, name, qty, unit, category, expiryInDays, lowThreshold = 0) =>
    ({ id, name, qty, unit, category, expiry: inDays(expiryInDays), lowThreshold });
  return [
    item('pantry-spaghetti', 'spaghetti', 500, 'g', 'pantry', 240),
    item('pantry-olive-oil', 'olive oil', 1, 'bottle', 'pantry', 180),
    item('pantry-parmesan', 'parmesan', 80, 'g', 'dairy', 21),
    item('pantry-lemon', 'lemon', 1, 'whole', 'produce', 2),
    item('pantry-eggs', 'eggs', 2, '', 'dairy', 5, 4),
    item('pantry-flour', 'plain flour', 900, 'g', 'pantry', 120),
    item('pantry-rice', 'rice', 1, 'kg', 'pantry', 300),
    item('pantry-chickpeas', 'chickpeas (tins)', 3, '', 'pantry', 400),
    item('pantry-spinach', 'baby spinach', 1, 'bag', 'produce', 1),
    item('pantry-cinnamon', 'cinnamon', 1, 'jar', 'spices', 500),
    item('pantry-berries', 'mixed berries', 1, 'bag', 'frozen', 60),
    item('pantry-honey', 'honey', 1, 'jar', 'pantry', -2)
  ];
}

export function pantryStatus(item, today = new Date()) {
  const expiry = item.expiry ? new Date(item.expiry + 'T23:59:59') : null;
  const daysLeft = expiry ? Math.ceil((expiry - today) / 86400000) : Infinity;
  if (daysLeft < 0) return { state: 'expired', label: 'Expired', daysLeft };
  if (daysLeft <= 3) return { state: 'expiring', label: daysLeft === 0 ? 'Use today' : `Use in ${daysLeft}d`, daysLeft };
  if (Number(item.qty) <= (Number.isFinite(Number(item.lowThreshold)) && item.lowThreshold !== '' && item.lowThreshold != null ? Number(item.lowThreshold) : 1)) return { state: 'low', label: 'Low stock', daysLeft };
  return { state: 'ok', label: 'Stocked', daysLeft };
}

export function pantryByCategory(items, today = new Date()) {
  return PANTRY_CATEGORIES.map((category) => {
    const inCategory = (items || []).filter((i) => i.category === category);
    return {
      category, count: inCategory.length,
      attention: inCategory.filter((i) => pantryStatus(i, today).state !== 'ok').length
    };
  }).filter((row) => row.count > 0);
}

export function validatePantryItem(input) {
  const errors = [];
  if (!input?.name?.trim()) errors.push('Give the pantry item a name.');
  if (input?.qty != null && (Number.isNaN(Number(input.qty)) || Number(input.qty) < 0)) errors.push('Quantity cannot be negative.');
  if (input?.expiry && Number.isNaN(Date.parse(input.expiry))) errors.push('Expiry must be a valid date.');
  return errors;
}

export function normalizePantryItem(input, id) {
  return {
    id: id || input.id || `pantry-${Date.now()}`,
    name: String(input.name || '').trim().slice(0, 60),
    qty: Math.max(0, Number(input.qty) || 0),
    unit: String(input.unit || '').slice(0, 16),
    category: PANTRY_CATEGORIES.includes(input.category) ? input.category : 'other',
    expiry: input.expiry ? String(input.expiry).slice(0, 10) : '',
    lowThreshold: Math.max(0, Number.isFinite(Number(input.lowThreshold)) && input.lowThreshold !== '' && input.lowThreshold != null ? Number(input.lowThreshold) : 1)
  };
}

const nameKey = (name) => String(name || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').trim();

// Mark shopping items that are already in the pantry (name match either way).
export function annotateShoppingList(groups, pantry) {
  const pantryNames = (pantry || []).filter((i) => Number(i.qty) > 0).map((i) => nameKey(i.name));
  const result = {};
  for (const [group, items] of Object.entries(groups || {})) {
    result[group] = items.map((item) => {
      const key = nameKey(item.name);
      const inPantry = pantryNames.some((p) => p && (p === key || key.includes(p) || p.includes(key)));
      return { ...item, inPantry };
    });
  }
  return result;
}
