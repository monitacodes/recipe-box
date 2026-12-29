# Recipe Box

Recipes worth repeating, a week planned in minutes, and a shopping list
that writes itself. Pink and cream, playful kitchen style, recipe cards
with steaming CSS bowls.

**Live demo:** https://monitacodes.github.io/recipe-box/

![Demo: spinner, cooking mode and meal plan](screenshots/demo.gif)

| Desktop | Mobile |
| --- | --- |
| ![Desktop view](screenshots/desktop.png) | ![Mobile view](screenshots/mobile.png) |

## Features

- Eight sample recipes with CSS/SVG food illustrations (no external
  images), ingredients with quantities and units, steps, time, servings,
  tags and difficulty.
- Search by name or ingredient, filter by tag and maximum time,
  favourites with a heartbeat animation.
- Cooking mode: step by step with progress bar, ingredient check-off,
  per-step timers, confetti when you finish.
- Serving scaler 0.5x / 1x / 2x / 3x with quantities recalculated live
  and fractions formatted nicely (1½, ¼, ¾).
- Meal plan week board: drag recipe cards onto days, or tap Plan it.
- Auto shopping list from the week plan, duplicates merged, grouped by
  produce / dairy / pantry, tick items off, print it.
- "What's for dinner?" spinner for decision-free evenings.
- Animated nutrition chart per recipe: macro donut plus calorie/protein/
  carbs/fat/fiber bars vs daily reference, per serving or whole batch
  (batch values grow with the serving scaler).
- Animated progress rings: weekly cooking goal, pantry stocked, and
  nutrition balance across the week plan, with count-up numbers.
- Pantry inventory tracker: quantity, unit, category and expiry per
  item, low-stock and expiring-soon states, stock-by-category chart,
  add/edit/delete, and the shopping list marks items already in pantry.
- Accounts with hashed passwords and JWT; recipes, favourites, cooked
  counts, meal plans and pantry items saved per user.
- Works with or without a backend (see Two modes).

## Two modes

1. **Full-stack mode** — Express API reachable: auth, per-user recipes
   and meal plans in MongoDB (Mongoose) or a local JSON store.
2. **Standalone demo** (GitHub Pages) — sample recipes, everything saved
   in localStorage, so anyone can try it instantly.

## Tech stack

React + Vite frontend, Node/Express API, MongoDB with Mongoose,
shared recipe logic in `shared/recipes.mjs` used by both sides,
node:test test suite.

## Architecture

```
client/   React app (cards, cooking mode, planner, shopping list)
server/   Express API, Mongoose models, JSON fallback store
shared/   scaling, search, shopping-list merging, sample recipes
docs/     built site for GitHub Pages (main /docs)
```

## Run locally

```bash
npm install
npm run dev    # API :4000, web :5173
npm test
```

Copy `.env.example` to `.env` and set `MONGO_URI` to use MongoDB.
Without it the API uses a local JSON store. Honest note: the Mongoose
path mirrors the tested JSON store interface but has not been tested
against a real Atlas cluster yet — that is exercise zero in
[LEARN.md](LEARN.md).

## What I learned

Schema validation, CRUD done properly, queries by tag and time, and an
aggregation pipeline for most-cooked recipes. See
[LEARN.md](LEARN.md) for the MongoDB exercises.
