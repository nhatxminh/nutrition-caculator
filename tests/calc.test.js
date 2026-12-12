const assert = require('node:assert/strict');
const { REF } = require('../js/config.js');
const C = require('../js/calc.js');

const close = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) < tol, `expected ${b}, got ${a}`);
const sum = (xs) => xs.reduce((s, x) => s + x, 0);

// Hand-checked: under 3, male, 2 years, 12 kg, 86 cm.
// -716.45 - 2 + 17.82*86 + 15.06*12 + 20 = 1014.79
close(C.requirement(REF, { sex: 'male', age: 2, weight: 12, height: 86, activity: null }), 1014.79);

// Hand-checked: 3 to 18, male, 10 years, 35 kg, 140 cm, low active.
// 19.12 + 3.68*10 + 8.62*140 + 20.28*35 + 25 = 1997.52
close(C.requirement(REF, { sex: 'male', age: 10, weight: 35, height: 140, activity: 'low' }), 1997.52);

assert.throws(() => C.requirement(REF, { sex: 'male', age: 0, weight: 12, height: 86, activity: null }));
assert.throws(() => C.requirement(REF, { sex: 'male', age: 19, weight: 50, height: 160, activity: 'low' }));
assert.throws(() => C.requirement(REF, { sex: 'male', age: 10, weight: 35, height: 140, activity: null }));

// Macro grams at 2000 kcal, default split 15/30/55.
const g = C.macroGrams(2000, REF.macroSplit);
close(g.protein, 75);
close(g.fat, 66.67);
close(g.carb, 275);

// Hand-checked food grams at 1500 kcal: rice 1500 * 0.45 / 1.30 = 519.2 -> 519.
const foods = C.foodGrams(REF, 1500);
assert.equal(foods.rice, 519);
// Energy from all foods returns close to the target (rounding only).
const kcal = C.FOOD_KEYS.reduce((s, f) => s + foods[f] * REF.kcalPerGram[f], 0);
assert.ok(Math.abs(kcal - 1500) < 25, `food kcal ${kcal}`);
// Works above the old table range. No refusal.
assert.ok(C.foodGrams(REF, 4350).rice > 0);

// Macro warnings. Age 1 with 25% protein is outside 5 to 20%. Fat 30% and carbohydrate 45% are inside.
assert.equal(C.macroWarnings(REF, 1, { protein: 25, fat: 30, carb: 45 }).length, 1);
assert.equal(C.macroWarnings(REF, 10, REF.macroSplit).length, 0);

// Meal shares total 100 with one or two snacks.
assert.equal(sum(C.mealShares(REF.mealSplit, 1).map((m) => m.pct)), 100);
const two = C.mealShares(REF.mealSplit, 2);
assert.equal(two.length, 5);
assert.equal(two[3].pct, 5);
assert.equal(sum(two.map((m) => m.pct)), 100);

// No snacks: main meals take the snack share in proportion (25/90 of 100 for breakfast).
const none = C.mealShares(REF.mealSplit, 0);
assert.equal(none.length, 3);
assert.equal(sum(none.map((m) => m.pct)), 100);
close(none[0].pct, 25 * 100 / 90, 0.0001);

// Meal grams add back to the daily food grams.
const mg = C.mealGrams(foods, C.mealShares(REF.mealSplit, 1));
C.FOOD_KEYS.forEach((f, i) => close(sum(mg.map((m) => m.grams[i])), foods[f], 0.001));

// Settings validation.
assert.equal(C.validateSettings(structuredClone(REF), REF), true);
const bad = (fn) => assert.throws(() => C.validateSettings(fn(structuredClone(REF)), REF));
bad((o) => { o.macroSplit.protein = 20; return o; }); // total 105
bad((o) => { o.mealSplit.lunch = 40; return o; }); // total 105
bad((o) => { o.foodShares.rice = 50; return o; }); // total 105
bad((o) => { o.foodShares.rice = -5; return o; }); // negative share
bad((o) => { o.kcalPerGram.oil = 0; return o; }); // zero kcal per gram
bad((o) => { o.extra = 1; return o; }); // unknown key
bad((o) => { o.foodShares.rice = 'abc'; return o; }); // not a number

console.log('All calc tests passed.');
