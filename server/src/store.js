// Two stores, one interface. With MONGO_URI set we use MongoDB via
// Mongoose; without it, a local JSON file so the app runs anywhere.
// The API code never knows which one it is talking to.
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { User, Recipe, MealPlan, PantryItem } = require('./models');

const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'db.json');

function jsonStore() {
  let db = { users: [], recipes: [], plans: {}, pantry: [] };
  try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { /* first run */ }
  const save = () => { fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true }); fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); };
  return {
    kind: 'json',
    async findUserByEmail(email) { return db.users.find((u) => u.email === email) || null; },
    async createUser(user) { db.users.push(user); save(); return user; },
    async listRecipes(userId) { return db.recipes.filter((r) => r.user === userId); },
    async createRecipe(recipe) { db.recipes.push(recipe); save(); return recipe; },
    async updateRecipe(userId, id, patch) {
      const recipe = db.recipes.find((r) => r.user === userId && r.id === id);
      if (!recipe) return null;
      Object.assign(recipe, patch); save(); return recipe;
    },
    async deleteRecipe(userId, id) {
      const before = db.recipes.length;
      db.recipes = db.recipes.filter((r) => !(r.user === userId && r.id === id));
      save(); return db.recipes.length < before;
    },
    async getPlan(userId) { return db.plans[userId] || {}; },
    async setPlan(userId, days) { db.plans[userId] = days; save(); return days; },
    async listPantry(userId) { return (db.pantry || []).filter((i) => i.user === userId); },
    async createPantryItem(item) { (db.pantry ||= []).push(item); save(); return item; },
    async updatePantryItem(userId, id, patch) {
      const item = (db.pantry || []).find((i) => i.user === userId && i.id === id);
      if (!item) return null;
      Object.assign(item, patch); save(); return item;
    },
    async deletePantryItem(userId, id) {
      const before = (db.pantry || []).length;
      db.pantry = (db.pantry || []).filter((i) => !(i.user === userId && i.id === id));
      save(); return db.pantry.length < before;
    },
    async mostCooked(userId) {
      return db.recipes.filter((r) => r.user === userId)
        .sort((a, b) => b.cookedCount - a.cookedCount).slice(0, 5)
        .map((r) => ({ title: r.title, cookedCount: r.cookedCount }));
    }
  };
}

function mongoStore() {
  const plain = (doc) => { const o = doc.toObject(); o.id = String(o._id); delete o._id; delete o.__v; o.user = String(o.user); return o; };
  return {
    kind: 'mongodb',
    async findUserByEmail(email) { const u = await User.findOne({ email }); return u ? { ...u.toObject(), id: String(u._id) } : null; },
    async createUser(user) { const u = await User.create(user); return { ...u.toObject(), id: String(u._id) }; },
    // Query example: filter by owner, newest first.
    async listRecipes(userId) { return (await Recipe.find({ user: userId }).sort({ createdAt: -1 })).map(plain); },
    async createRecipe(recipe) { return plain(await Recipe.create(recipe)); },
    async updateRecipe(userId, id, patch) {
      const doc = await Recipe.findOneAndUpdate({ _id: id, user: userId }, patch, { new: true, runValidators: true });
      return doc ? plain(doc) : null;
    },
    async deleteRecipe(userId, id) { return Boolean(await Recipe.findOneAndDelete({ _id: id, user: userId })); },
    async getPlan(userId) { const p = await MealPlan.findOne({ user: userId }); return p ? Object.fromEntries(p.days) : {}; },
    async setPlan(userId, days) {
      const p = await MealPlan.findOneAndUpdate({ user: userId }, { days }, { upsert: true, new: true });
      return Object.fromEntries(p.days);
    },
    // Sorted query: my pantry, expiring soonest first (uses the index).
    async listPantry(userId) { return (await PantryItem.find({ user: userId }).sort({ expiry: 1 })).map(plain); },
    async createPantryItem(item) { return plain(await PantryItem.create(item)); },
    async updatePantryItem(userId, id, patch) {
      const doc = await PantryItem.findOneAndUpdate({ _id: id, user: userId }, patch, { new: true, runValidators: true });
      return doc ? plain(doc) : null;
    },
    async deletePantryItem(userId, id) { return Boolean(await PantryItem.findOneAndDelete({ _id: id, user: userId })); },
    // Aggregation pipeline: match my recipes, sort by cookedCount, take 5.
    async mostCooked(userId) {
      return Recipe.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $sort: { cookedCount: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, title: 1, cookedCount: 1 } }
      ]);
    }
  };
}

async function createStore() {
  if (process.env.MONGO_URI) {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');
    return mongoStore();
  }
  console.log('No MONGO_URI set: using local JSON store (see LEARN.md exercise zero)');
  return jsonStore();
}

module.exports = { createStore };
