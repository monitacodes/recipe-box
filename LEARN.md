# Learn MongoDB with Recipe Box

This repo is a MongoDB learning project. The code is small and commented
in plain English. Work through these in VS Code.

## Exercise zero: connect a real cluster

1. Create a free MongoDB Atlas cluster.
2. Copy `.env.example` to `.env`, paste your connection string as
   `MONGO_URI`, run `npm run dev`.
3. Register in the app, then find your user document in Atlas.
   Until you do this, the API uses a local JSON store with the same
   interface (`server/src/store.js`).

## Concepts, and where they live

- **Schema validation** — `server/src/models.js`. Required title,
  servings 1–50, tag enum, at least one ingredient. Try saving a recipe
  with servings 500 through the API and read the error MongoDB returns.
- **CRUD done properly** — `server/src/app.js` + `store.js`. Create,
  list, patch (favourite / cookedCount), delete, always scoped to the
  logged-in user so nobody edits someone else's box.
- **Queries by tag and time** — the list endpoint filters with shared
  code; the compound index `{ user, tags, minutes }` in models.js is
  what makes the equivalent MongoDB query
  `find({ user, tags: 'quick', minutes: { $lte: 30 } })` fast.
- **Aggregation** — most-cooked recipes: `$match` my recipes, `$sort`
  by cookedCount, `$limit` 5, `$project` just title and count.
  See `mostCooked` in `server/src/store.js`.
- **Embedded subdocuments** — ingredients and steps live inside the
  recipe document. No joins needed to render a recipe card.

## Try it yourself

1. Add a `rating` field (1–5) to the recipe schema with validation.
2. Write a query for vegetarian recipes under 30 minutes in Atlas.
3. Extend the aggregation to average minutes per tag (`$group`).
4. Add a text index on title and search with `$text`.
5. Break validation on purpose and fix it from the error message.


## Pantry inventory (added later)

`PantryItem` is its own collection, one document per item, owned by a
user. Try it in VS Code:

1. Find the compound index `{ user: 1, expiry: 1 }` in
   `server/src/models.js`. Why does it make "expiring soonest" fast?
2. In `server/src/store.js`, compare the JSON and Mongo pantry methods.
   The API routes in `server/src/app.js` never change between stores.
3. Exercise: add an aggregation that groups pantry items by category
   and counts how many need attention, then compare it with the shared
   `pantryByCategory` helper in `shared/recipes.mjs`.
4. Nutrition is an embedded subdocument on Recipe. When would you
   embed, and when would you reference a separate collection?
