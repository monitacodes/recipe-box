// Mongoose models: the MongoDB learning core of this repo.
// LEARN.md maps each concept below to a VS Code exercise.
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true });

// Validation lives in the schema: MongoDB itself rejects bad documents,
// so the API cannot save a recipe with no title or silly servings.
const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  qty: { type: Number, min: 0, default: 0 },
  unit: { type: String, maxlength: 12, default: '' },
  group: { type: String, enum: ['produce', 'dairy', 'pantry', 'other'], default: 'other' }
}, { _id: false });

const stepSchema = new mongoose.Schema({
  text: { type: String, required: true, maxlength: 400 },
  timerMinutes: { type: Number, min: 0, max: 240, default: 0 }
}, { _id: false });

const recipeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: [true, 'Give the recipe a title.'], trim: true, maxlength: 90 },
  emoji: { type: String, default: '🍽️' },
  hue: { type: Number, default: 340 },
  minutes: { type: Number, min: 1, max: 600, default: 30 },
  servings: { type: Number, min: 1, max: 50, default: 4 },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
  tags: [{ type: String, enum: ['breakfast', 'dinner', 'vegetarian', 'quick', 'baking', 'soup', 'pasta', 'dessert'] }],
  ingredients: { type: [ingredientSchema], validate: [(v) => v.length > 0, 'Add at least one ingredient.'] },
  steps: { type: [stepSchema], validate: [(v) => v.length > 0, 'Add at least one step.'] },
  // Embedded nutrition subdocument: per-serving estimates.
  nutrition: {
    calories: { type: Number, min: 0, max: 5000, default: 0 },
    protein: { type: Number, min: 0, max: 500, default: 0 },
    carbs: { type: Number, min: 0, max: 1000, default: 0 },
    fat: { type: Number, min: 0, max: 500, default: 0 },
    fiber: { type: Number, min: 0, max: 200, default: 0 }
  },
  favourite: { type: Boolean, default: false },
  cookedCount: { type: Number, min: 0, default: 0 }
}, { timestamps: true });

// Compound index: "my recipes with this tag, fastest first" stays fast.
recipeSchema.index({ user: 1, tags: 1, minutes: 1 });

const mealPlanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  days: { type: Map, of: String, default: {} } // { Mon: recipeId, Tue: recipeId, ... }
}, { timestamps: true });

// Pantry inventory: one document per item, owned by a user. The compound
// index makes "my items expiring soonest" a fast sorted query.
const pantryItemSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: [true, 'Give the pantry item a name.'], trim: true, maxlength: 60 },
  qty: { type: Number, min: 0, default: 1 },
  unit: { type: String, maxlength: 16, default: '' },
  category: { type: String, enum: ['produce', 'dairy', 'pantry', 'frozen', 'spices', 'other'], default: 'other' },
  expiry: { type: String, default: '' }, // ISO date yyyy-mm-dd
  lowThreshold: { type: Number, min: 0, default: 1 }
}, { timestamps: true });
pantryItemSchema.index({ user: 1, expiry: 1 });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Recipe: mongoose.models.Recipe || mongoose.model('Recipe', recipeSchema),
  MealPlan: mongoose.models.MealPlan || mongoose.model('MealPlan', mealPlanSchema),
  PantryItem: mongoose.models.PantryItem || mongoose.model('PantryItem', pantryItemSchema)
};
