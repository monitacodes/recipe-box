import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SAMPLE_RECIPES, TAGS, DAILY_REFERENCE, PANTRY_CATEGORIES, scaleIngredients, searchRecipes,
  buildShoppingList, annotateShoppingList, pickRandom, nutritionValues, macroShares, nutritionBalance,
  makeSamplePantry, pantryStatus, pantryByCategory, normalizePantryItem } from '../../shared/recipes.mjs';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function FoodArt({ recipe, big }) {
  // Pure CSS/SVG header visual: a steaming bowl in the recipe's hue.
  return (
    <div className={`food-art ${big ? 'big' : ''}`} style={{ '--hue': recipe.hue }} aria-hidden="true">
      <span className="steam s1" /><span className="steam s2" /><span className="steam s3" />
      <span className="food-emoji">{recipe.emoji}</span>
      <span className="bowl" />
    </div>
  );
}


const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Count a number up whenever it changes (instant if reduced motion).
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(reducedMotion() ? target : 0);
  useEffect(() => {
    if (reducedMotion()) { setValue(target); return; }
    let raf; const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

// Animated progress ring: stroke-dashoffset transitions, number counts up.
function ProgressRing({ value, max, label, sub, color }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  const [shown, setShown] = useState(reducedMotion() ? pct : 0);
  useEffect(() => { const id = requestAnimationFrame(() => setShown(pct)); return () => cancelAnimationFrame(id); }, [pct]);
  const count = useCountUp(pct);
  const r = 34, circumference = 2 * Math.PI * r;
  return (
    <div className="ring-card">
      <svg className="ring" viewBox="0 0 84 84" role="img" aria-label={`${label}: ${pct}%`}>
        <circle className="ring-track" cx="42" cy="42" r={r} />
        <circle className="ring-fill" cx="42" cy="42" r={r} stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - shown / 100)} />
        <text x="42" y="48" textAnchor="middle" className="ring-num">{count}%</text>
      </svg>
      <strong>{label}</strong>
      <span className="meta">{sub}</span>
    </div>
  );
}

// Animated nutrition chart: macro donut + bars vs daily reference.
// Per serving is honest; whole batch grows with the serving scaler.
function NutritionChart({ recipe, factor }) {
  const [mode, setMode] = useState('serving');
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    setAnimate(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    return () => cancelAnimationFrame(id);
  }, [recipe.id, factor, mode]);
  if (!recipe.nutrition) return null;
  const values = nutritionValues(recipe, factor, mode);
  const shares = macroShares(recipe.nutrition);
  const segments = [
    { key: 'protein', label: 'Protein', color: '#c2185b' },
    { key: 'carbs', label: 'Carbs', color: '#f6b352' },
    { key: 'fat', label: 'Fat', color: '#7cb342' }
  ];
  const r = 38, circumference = 2 * Math.PI * r;
  let offset = 0;
  const donut = segments.map((seg) => {
    const length = shares[seg.key] * circumference;
    const el = (
      <circle key={seg.key} className="donut-seg" cx="50" cy="50" r={r} stroke={seg.color}
        strokeDasharray={`${animate ? length : 0} ${circumference}`}
        strokeDashoffset={-offset} />
    );
    offset += length;
    return el;
  });
  const rows = [
    ['calories', 'Calories', 'kcal'], ['protein', 'Protein', 'g'], ['carbs', 'Carbs', 'g'],
    ['fat', 'Fat', 'g'], ['fiber', 'Fiber', 'g']
  ];
  return (
    <div className="nutrition" aria-label="Nutrition chart">
      <div className="nutrition-head">
        <h3>📊 Nutrition</h3>
        <div className="scaler" role="group" aria-label="Nutrition view">
          <button className={mode === 'serving' ? 'chip on' : 'chip'} onClick={() => setMode('serving')}>Per serving</button>
          <button className={mode === 'batch' ? 'chip on' : 'chip'} onClick={() => setMode('batch')}>Whole batch ({factor}×)</button>
        </div>
      </div>
      <div className="nutrition-body">
        <svg className="donut" viewBox="0 0 100 100" role="img" aria-label="Macro split donut chart">
          <circle className="donut-track" cx="50" cy="50" r={r} />
          {donut}
          <text x="50" y="47" textAnchor="middle" className="donut-cal">{values.calories}</text>
          <text x="50" y="61" textAnchor="middle" className="donut-sub">kcal</text>
        </svg>
        <div className="nutrition-bars">
          {rows.map(([key, label, unit]) => {
            const pct = Math.min(100, (values[key] / DAILY_REFERENCE[key]) * 100);
            const seg = segments.find((x) => x.key === key);
            return (
              <div className="nbar-row" key={key}>
                <span className="nbar-label">{label}</span>
                <span className="nbar"><span style={{ width: animate ? `${pct}%` : '0%', background: seg?.color || '#e75480' }} /></span>
                <span className="nbar-value">{values[key]}{unit}</span>
              </div>
            );
          })}
          <p className="meta legend">
            {segments.map((seg) => (
              <span key={seg.key}><i style={{ background: seg.color }} />{seg.label} {Math.round(shares[seg.key] * 100)}%</span>
            ))}
            <span>bars vs daily reference</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [recipes, setRecipes] = useState(() => load('recipe-box-recipes-v1', SAMPLE_RECIPES)
    .map((r) => r.nutrition ? r : { ...r, nutrition: SAMPLE_RECIPES.find((x) => x.id === r.id)?.nutrition }));
  const [plan, setPlan] = useState(() => load('recipe-box-plan-v1', { Mon: 'lemon-pasta', Wed: 'chickpea-curry', Fri: 'berry-pancakes' }));
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('all');
  const [maxMinutes, setMaxMinutes] = useState(0);
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [factor, setFactor] = useState(1);
  const [cooking, setCooking] = useState(null); // { recipeId, step, checked:Set, done }
  const [timer, setTimer] = useState(null); // seconds left
  const [spin, setSpin] = useState(null);
  const [assignDay, setAssignDay] = useState(null);
  const [ticked, setTicked] = useState(() => load('recipe-box-ticked-v1', {}));
  const [pantry, setPantry] = useState(() => load('recipe-box-pantry-v1', makeSamplePantry()));
  const [pantryForm, setPantryForm] = useState({ name: '', qty: 1, unit: '', category: 'pantry', expiry: '', lowThreshold: 1 });
  const [editingPantryId, setEditingPantryId] = useState(null);
  const [message, setMessage] = useState('');
  const [token, setToken] = useState(() => localStorage.getItem('recipe-box-token') || '');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [apiOnline, setApiOnline] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => { localStorage.setItem('recipe-box-recipes-v1', JSON.stringify(recipes)); }, [recipes]);
  useEffect(() => { localStorage.setItem('recipe-box-plan-v1', JSON.stringify(plan)); }, [plan]);
  useEffect(() => { localStorage.setItem('recipe-box-ticked-v1', JSON.stringify(ticked)); }, [ticked]);
  useEffect(() => { localStorage.setItem('recipe-box-pantry-v1', JSON.stringify(pantry)); }, [pantry]);
  useEffect(() => { fetch('/api/health').then((r) => r.ok && setApiOnline(true)).catch(() => {}); }, []);

  useEffect(() => {
    if (timer === null) return;
    if (timer <= 0) { setMessage('⏰ Timer done!'); return; }
    timerRef.current = setTimeout(() => setTimer(timer - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timer]);

  const visible = useMemo(() => searchRecipes(recipes, { query, tag, maxMinutes, favouritesOnly }),
    [recipes, query, tag, maxMinutes, favouritesOnly]);
  const open = recipes.find((r) => r.id === openId);
  const shopping = useMemo(() => annotateShoppingList(buildShoppingList(recipes, plan), pantry), [recipes, plan, pantry]);
  const inPantryCount = Object.values(shopping).flat().filter((i) => i.inPantry).length;
  const plannedRecipes = DAYS.map((d) => recipes.find((r) => r.id === plan[d])).filter(Boolean);
  const pantryOk = pantry.filter((i) => pantryStatus(i).state === 'ok').length;
  const pantryAttention = pantry.filter((i) => pantryStatus(i).state !== 'ok').length;
  const mostCooked = [...recipes].sort((a, b) => b.cookedCount - a.cookedCount).slice(0, 3);

  const api = async (method, url, body) => {
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Something went wrong');
    return data;
  };

  const toggleFavourite = (id) => {
    setRecipes((list) => list.map((r) => r.id === id ? { ...r, favourite: !r.favourite } : r));
    const recipe = recipes.find((r) => r.id === id);
    if (token && apiOnline) api('PATCH', `/api/recipes/${id}`, { favourite: !recipe.favourite }).catch(() => {});
  };

  const assignToDay = (day, recipeId) => {
    const next = { ...plan, [day]: recipeId };
    setPlan(next); setAssignDay(null);
    setMessage(`Planned for ${day}. Shopping list updated.`);
    if (token && apiOnline) api('PUT', '/api/plan', { days: next }).catch(() => {});
  };

  const spinDinner = () => {
    let ticks = 0;
    const iv = setInterval(() => {
      setSpin(pickRandom(recipes));
      if (++ticks > 12) { clearInterval(iv); }
    }, 90);
  };

  const finishCooking = () => {
    setCooking((c) => ({ ...c, done: true }));
    setRecipes((list) => list.map((r) => r.id === cooking.recipeId ? { ...r, cookedCount: r.cookedCount + 1 } : r));
    if (token && apiOnline) {
      const recipe = recipes.find((r) => r.id === cooking.recipeId);
      api('PATCH', `/api/recipes/${cooking.recipeId}`, { cookedCount: recipe.cookedCount + 1 }).catch(() => {});
    }
  };

  const pantrySync = (method, url, body) => {
    if (token && apiOnline) api(method, url, body).catch(() => {});
  };
  const savePantryItem = () => {
    if (!pantryForm.name.trim()) { setMessage('Give the pantry item a name.'); return; }
    if (editingPantryId) {
      const updated = normalizePantryItem(pantryForm, editingPantryId);
      setPantry((list) => list.map((i) => i.id === editingPantryId ? updated : i));
      pantrySync('PATCH', `/api/pantry/${editingPantryId}`, updated);
      setMessage(`${updated.name} updated in your pantry.`);
    } else {
      const item = normalizePantryItem(pantryForm);
      setPantry((list) => [...list, item]);
      pantrySync('POST', '/api/pantry', item);
      setMessage(`${item.name} added to your pantry.`);
    }
    setPantryForm({ name: '', qty: 1, unit: '', category: 'pantry', expiry: '', lowThreshold: 1 });
    setEditingPantryId(null);
  };
  const changePantryQty = (item, delta) => {
    const qty = Math.max(0, Math.round((Number(item.qty) + delta) * 10) / 10);
    setPantry((list) => list.map((i) => i.id === item.id ? { ...i, qty } : i));
    pantrySync('PATCH', `/api/pantry/${item.id}`, { ...item, qty });
  };
  const deletePantryItem = (item) => {
    setPantry((list) => list.filter((i) => i.id !== item.id));
    pantrySync('DELETE', `/api/pantry/${item.id}`);
  };

  const auth = async (mode) => {
    try {
      const data = await api('POST', `/api/auth/${mode}`, authForm);
      setToken(data.token); localStorage.setItem('recipe-box-token', data.token);
      setMessage(`Welcome, ${data.user.name}! Your box now syncs with the backend.`);
      const mine = await fetch('/api/recipes', { headers: { Authorization: `Bearer ${data.token}` } }).then((r) => r.json());
      if (mine.recipes?.length) setRecipes(mine.recipes);
      const myPantry = await fetch('/api/pantry', { headers: { Authorization: `Bearer ${data.token}` } }).then((r) => r.json()).catch(() => ({}));
      if (myPantry.items?.length) setPantry(myPantry.items);
    } catch (error) { setMessage(error.message); }
  };

  const cookingRecipe = cooking && recipes.find((r) => r.id === cooking.recipeId);

  return (
    <main className="page">
      <header className="hero">
        <p className="eyebrow">🍓 Pink box, full bellies</p>
        <h1>Recipe Box</h1>
        <p className="subtitle">Recipes worth repeating, a week planned in minutes, and a shopping list that writes itself.</p>
        <p className="mode">{apiOnline ? 'Backend connected: accounts sync your box.' : 'Standalone demo: sample recipes, saved on this device. Accounts need the backend running.'}</p>
        <button className="spin-btn" onClick={spinDinner}>🎡 What's for dinner?</button>
        {spin && <p className="spin-result" key={spin.id}>{spin.emoji} {spin.title} · {spin.minutes} min
          <button className="link" onClick={() => { setOpenId(spin.id); setFactor(1); }}>Open it</button></p>}
      </header>

{message && <p className="toast" role="status">{message}</p>}

      <section className="rings" aria-label="Progress rings">
        <ProgressRing value={plannedRecipes.length} max={5} color="#c2185b"
          label="Weekly cooking goal" sub={`${plannedRecipes.length} of 5 meals planned`} />
        <ProgressRing value={pantryOk} max={Math.max(1, pantry.length)} color="#7cb342"
          label="Pantry stocked" sub={pantryAttention ? `${pantryAttention} need attention` : 'Everything stocked'} />
        <ProgressRing value={nutritionBalance(plannedRecipes.length ? plannedRecipes : recipes)} max={100} color="#f6b352"
          label="Nutrition balance" sub={plannedRecipes.length ? 'Across your week plan' : 'Across the whole box'} />
      </section>

      <section className="toolbar" aria-label="Search and filter">
        <input aria-label="Search recipes or ingredients" placeholder="Search recipes or ingredients…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select aria-label="Filter by tag" value={tag} onChange={(e) => setTag(e.target.value)}>
          <option value="all">All tags</option>
          {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <select aria-label="Maximum time" value={maxMinutes} onChange={(e) => setMaxMinutes(Number(e.target.value))}>
          <option value="0">Any time</option><option value="15">Under 15 min</option>
          <option value="30">Under 30 min</option><option value="45">Under 45 min</option>
        </select>
        <button className={favouritesOnly ? 'chip on' : 'chip'} onClick={() => setFavouritesOnly(!favouritesOnly)}>♥ Favourites</button>
      </section>

      <section className="grid" aria-label="Recipes">
        {visible.map((recipe) => (
          <article className="card" key={recipe.id} draggable
            onDragStart={(e) => e.dataTransfer.setData('text/plain', recipe.id)}>
            <FoodArt recipe={recipe} />
            <button className={`heart ${recipe.favourite ? 'on' : ''}`} aria-label={`Favourite ${recipe.title}`}
              onClick={() => toggleFavourite(recipe.id)}>{recipe.favourite ? '♥' : '♡'}</button>
            <h2>{recipe.title}</h2>
            <p className="meta">⏱ {recipe.minutes} min · 🍽 {recipe.servings} servings · {recipe.difficulty}
              {recipe.cookedCount > 0 && <> · cooked {recipe.cookedCount}×</>}</p>
            <p className="tags">{recipe.tags.map((t) => <span key={t}>{t}</span>)}</p>
            <div className="card-actions">
              <button className="primary" onClick={() => { setOpenId(recipe.id); setFactor(1); }}>Open recipe</button>
              <button onClick={() => setAssignDay(assignDay === recipe.id ? null : recipe.id)}>Plan it</button>
            </div>
            {assignDay === recipe.id && (
              <div className="day-picker">{DAYS.map((day) => (
                <button key={day} onClick={() => assignToDay(day, recipe.id)}>{day}</button>))}</div>
            )}
          </article>
        ))}
        {visible.length === 0 && <p className="empty">No recipes match. Try clearing the search. 🥄</p>}
      </section>

      {open && (
        <section className="detail" aria-label={open.title}>
          <FoodArt recipe={open} big />
          <div>
            <h2>{open.title}</h2>
            <p className="meta">⏱ {open.minutes} min · {open.difficulty} · base servings {open.servings}</p>
            <div className="scaler" role="group" aria-label="Serving scaler">
              <span>Scale:</span>
              {[0.5, 1, 2, 3].map((f) => (
                <button key={f} className={factor === f ? 'chip on' : 'chip'} onClick={() => setFactor(f)}>{f}×</button>
              ))}
              <span className="meta">= {Math.round(open.servings * factor * 10) / 10} servings</span>
            </div>
            <h3>Ingredients</h3>
            <ul className="ingredients">
              {scaleIngredients(open, factor).map((item) => (
                <li key={item.name}><strong>{item.display} {item.unit}</strong> {item.name}</li>
              ))}
            </ul>
            <NutritionChart recipe={open} factor={factor} />
            <h3>Steps</h3>
            <ol className="steps">{open.steps.map((s, i) => <li key={i}>{s.text}{s.timerMinutes > 0 && <em> ({s.timerMinutes} min)</em>}</li>)}</ol>
            <div className="card-actions">
              <button className="primary" onClick={() => setCooking({ recipeId: open.id, step: 0, checked: new Set(), done: false })}>👩‍🍳 Start cooking mode</button>
              <button onClick={() => setOpenId(null)}>Close</button>
            </div>
          </div>
        </section>
      )}

      {cookingRecipe && (
        <section className="cooking" aria-label="Cooking mode">
          {cooking.done ? (
            <div className="celebrate">
              <div className="confetti">{Array.from({ length: 24 }, (_, i) => <span key={i} style={{ '--i': i }} />)}</div>
              <h2>🎉 {cookingRecipe.title} is ready!</h2>
              <p>Cooked count updated. Enjoy every bite.</p>
              <button className="primary" onClick={() => setCooking(null)}>Back to the box</button>
            </div>
          ) : (
            <>
              <h2>Cooking: {cookingRecipe.title}</h2>
              <div className="progress"><span style={{ width: `${(cooking.step / cookingRecipe.steps.length) * 100}%` }} /></div>
              <p className="step-count">Step {cooking.step + 1} of {cookingRecipe.steps.length}</p>
              <p className="big-step">{cookingRecipe.steps[cooking.step].text}</p>
              {cookingRecipe.steps[cooking.step].timerMinutes > 0 && (
                <p>
                  <button className="chip" onClick={() => setTimer(cookingRecipe.steps[cooking.step].timerMinutes * 60)}>
                    ⏲ Start {cookingRecipe.steps[cooking.step].timerMinutes} min timer</button>
                  {timer !== null && <strong className="timer"> {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, '0')}</strong>}
                </p>
              )}
              <h3>Tick ingredients as you use them</h3>
              <ul className="checklist">
                {cookingRecipe.ingredients.map((item) => (
                  <li key={item.name}>
                    <label><input type="checkbox" checked={cooking.checked.has(item.name)}
                      onChange={() => setCooking((c) => { const checked = new Set(c.checked); checked.has(item.name) ? checked.delete(item.name) : checked.add(item.name); return { ...c, checked }; })} />
                      {item.name}</label>
                  </li>
                ))}
              </ul>
              <div className="card-actions">
                <button disabled={cooking.step === 0} onClick={() => setCooking((c) => ({ ...c, step: c.step - 1 }))}>Back</button>
                {cooking.step < cookingRecipe.steps.length - 1
                  ? <button className="primary" onClick={() => setCooking((c) => ({ ...c, step: c.step + 1 }))}>Next step</button>
                  : <button className="primary" onClick={finishCooking}>Finish cooking 🎉</button>}
                <button onClick={() => setCooking(null)}>Exit</button>
              </div>
            </>
          )}
        </section>
      )}

      <section className="planner" aria-label="Meal plan week board">
        <h2>🗓 Meal plan week</h2>
        <p className="meta">Drag a recipe card onto a day, or use Plan it on any card.</p>
        <div className="week">
          {DAYS.map((day) => {
            const recipe = recipes.find((r) => r.id === plan[day]);
            return (
              <div className="day" key={day}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => assignToDay(day, e.dataTransfer.getData('text/plain'))}>
                <h3>{day}</h3>
                {recipe ? <><span className="day-emoji">{recipe.emoji}</span><p>{recipe.title}</p>
                  <button className="link" onClick={() => { const next = { ...plan }; delete next[day]; setPlan(next); }}>clear</button></>
                  : <p className="empty-day">drop a recipe</p>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="shopping" aria-label="Shopping list">
        <h2>🛒 Shopping list</h2>
        {Object.keys(shopping).length === 0 && <p className="empty">Plan a recipe above and the list writes itself.</p>}
        {Object.entries(shopping).map(([group, items]) => (
          <div key={group}><h3 className="group">{group}</h3>
            <ul className="checklist">{items.map((item) => (
              <li key={item.key}><label>
                <input type="checkbox" checked={Boolean(ticked[item.key])}
                  onChange={() => setTicked((t) => ({ ...t, [item.key]: !t[item.key] }))} />
                <span className={ticked[item.key] ? 'done-item' : ''}><strong>{item.display} {item.unit}</strong> {item.name}
                  {item.inPantry && <span className="pantry-badge">✓ in pantry</span>}</span>
              </label></li>
            ))}</ul>
          </div>
        ))}
{inPantryCount > 0 && <p className="meta">✓ {inPantryCount} item{inPantryCount === 1 ? '' : 's'} already in your pantry.</p>}
        <button className="primary no-print" onClick={() => window.print()}>Print shopping list</button>
      </section>


      <section className="pantry" aria-label="Pantry inventory tracker">
        <h2>🧺 Pantry inventory</h2>
        <p className="meta">Track what you have, spot low stock and expiring items, and the shopping list marks what is already in.</p>
        <div className="pantry-chart" aria-label="Pantry stock by category chart">
          {pantryByCategory(pantry).map((row) => {
            const max = Math.max(...pantryByCategory(pantry).map((r) => r.count), 1);
            return (
              <div className="pbar-row" key={row.category}>
                <span className="pbar-label">{row.category}</span>
                <span className="pbar"><span style={{ width: `${(row.count / max) * 100}%` }} /></span>
                <span className="pbar-value">{row.count} item{row.count === 1 ? '' : 's'}{row.attention ? ` · ${row.attention} ⚠` : ''}</span>
              </div>
            );
          })}
        </div>
        <ul className="pantry-list">
          {[...pantry].sort((a, b) => pantryStatus(a).daysLeft - pantryStatus(b).daysLeft).map((item) => {
            const status = pantryStatus(item);
            return (
              <li className={`pantry-item ${status.state}`} key={item.id}>
                <div className="pantry-main">
                  <strong>{item.name}</strong>
                  <span className={`status-chip ${status.state}`}>{status.label}</span>
                  <span className="meta">{item.category}{item.expiry ? ` · expires ${item.expiry}` : ''}</span>
                </div>
                <div className="pantry-qty">
                  <button aria-label={`Use some ${item.name}`} onClick={() => changePantryQty(item, -1)}>−</button>
                  <strong>{item.qty} {item.unit}</strong>
                  <button aria-label={`Add more ${item.name}`} onClick={() => changePantryQty(item, 1)}>+</button>
                  <button className="link" onClick={() => { setPantryForm(item); setEditingPantryId(item.id); }}>Edit</button>
                  <button className="link" onClick={() => deletePantryItem(item)}>Delete</button>
                </div>
              </li>
            );
          })}
          {pantry.length === 0 && <p className="empty">Pantry is empty. Add your first item below. 🥄</p>}
        </ul>
        <form className="pantry-form no-print" onSubmit={(e) => { e.preventDefault(); savePantryItem(); }}>
          <h3>{editingPantryId ? 'Edit pantry item' : 'Add to pantry'}</h3>
          <input aria-label="Pantry item name" placeholder="Item name" value={pantryForm.name}
            onChange={(e) => setPantryForm({ ...pantryForm, name: e.target.value })} />
          <input aria-label="Quantity" type="number" min="0" step="any" value={pantryForm.qty}
            onChange={(e) => setPantryForm({ ...pantryForm, qty: e.target.value })} />
          <input aria-label="Unit" placeholder="Unit (g, ml, jar…)" value={pantryForm.unit}
            onChange={(e) => setPantryForm({ ...pantryForm, unit: e.target.value })} />
          <select aria-label="Pantry category" value={pantryForm.category}
            onChange={(e) => setPantryForm({ ...pantryForm, category: e.target.value })}>
            {PANTRY_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <label className="meta">Expiry <input aria-label="Expiry date" type="date" value={pantryForm.expiry}
            onChange={(e) => setPantryForm({ ...pantryForm, expiry: e.target.value })} /></label>
          <label className="meta">Low at <input aria-label="Low stock threshold" type="number" min="0" step="any" value={pantryForm.lowThreshold}
            onChange={(e) => setPantryForm({ ...pantryForm, lowThreshold: e.target.value })} /></label>
          <button className="primary" type="submit">{editingPantryId ? 'Save changes' : 'Add item'}</button>
          {editingPantryId && <button type="button" onClick={() => { setEditingPantryId(null); setPantryForm({ name: '', qty: 1, unit: '', category: 'pantry', expiry: '', lowThreshold: 1 }); }}>Cancel</button>}
        </form>
      </section>

      <section className="stats" aria-label="Most cooked">
        <h2>🏆 Most cooked</h2>
        <ol>{mostCooked.map((r) => <li key={r.id}>{r.emoji} {r.title} — {r.cookedCount}×</li>)}</ol>
      </section>

      <section className="account no-print" aria-label="Account">
        <h2>Account</h2>
        {token ? <p>Signed in. <button className="link" onClick={() => { setToken(''); localStorage.removeItem('recipe-box-token'); }}>Log out</button></p> : (
          <form onSubmit={(e) => e.preventDefault()}>
            <input placeholder="Name" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} />
            <input placeholder="Email" type="email" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} />
            <input placeholder="Password" type="password" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
            <button className="primary" onClick={() => auth('register')} disabled={!apiOnline}>Create account</button>
            <button onClick={() => auth('login')} disabled={!apiOnline}>Log in</button>
            {!apiOnline && <p className="meta">Accounts need the backend running (npm run dev).</p>}
          </form>
        )}
      </section>

      <footer>Recipe Box · React, Node/Express, MongoDB · sample recipes are generic and fictional.</footer>
    </main>
  );
}
