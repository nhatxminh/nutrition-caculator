// Pure calculation functions. No DOM access.
const KCAL_PER_G = { protein: 4, fat: 9, carb: 4 };
const FOOD_KEYS = ['rice', 'meat', 'fish', 'egg', 'milk', 'vegetables', 'fruit', 'oil'];
const MACRO_NAMES = { protein: 'Protein', fat: 'Chất béo', carb: 'Carbohydrate' };

// p: { sex: 'male'|'female', age: int 1..18, weight: kg, height: cm, activity: key|null }
function requirement(cfg, p) {
  const { age, weight: w, height: h } = p;
  if (!Number.isInteger(age) || age < 1 || age > 18) throw new Error('Tuổi phải là số nguyên từ 1 đến 18.');
  if (!(w > 0) || !(h > 0)) throw new Error('Cân nặng và chiều cao phải lớn hơn 0.');
  if (age <= 2) {
    const f = cfg.under3[p.sex];
    return f.k + f.a * age + f.h * h + f.w * w + f.c;
  }
  const t = cfg.teen[p.sex][p.activity];
  if (!t) throw new Error('Chọn mức vận động.');
  const g = cfg.growth[p.sex].find((x) => age >= x.from && age <= x.to);
  return t.k + t.a * age + t.h * h + t.w * w + g.c;
}

function macroGrams(target, split) {
  return {
    protein: (target * split.protein) / 100 / KCAL_PER_G.protein,
    fat: (target * split.fat) / 100 / KCAL_PER_G.fat,
    carb: (target * split.carb) / 100 / KCAL_PER_G.carb,
  };
}

function macroWarnings(cfg, age, split) {
  const r = age <= 3 ? cfg.amdr.age1to3 : cfg.amdr.age4to18;
  const out = [];
  for (const k of ['protein', 'fat', 'carb']) {
    if (split[k] < r[k][0] || split[k] > r[k][1]) {
      out.push(`${MACRO_NAMES[k]} ${split[k]}% nằm ngoài khoảng ${r[k][0]}–${r[k][1]}%.`);
    }
  }
  return out;
}

// Daily grams of each food group: energy share of the group, divided by its kcal per gram.
// Whole grams. No range limit: the formula works at any positive target.
function foodGrams(cfg, target) {
  const out = {};
  for (const f of FOOD_KEYS) {
    out[f] = Math.round((target * cfg.foodShares[f]) / 100 / cfg.kcalPerGram[f]);
  }
  return out;
}

// snackCount: 0, 1 or 2. The snack share splits equally between snacks.
// With no snacks, the main meals take the snack share in proportion.
function mealShares(split, snackCount) {
  const round1 = (x) => Math.round(x * 10) / 10;
  if (snackCount === 0 && split.snack >= 100) throw new Error('Tỷ lệ bữa phụ phải nhỏ hơn 100% khi không có bữa phụ.');
  const scale = snackCount === 0 ? 100 / (100 - split.snack) : 1;
  const shares = [
    { name: `Bữa sáng (${round1(split.breakfast * scale)}%)`, pct: split.breakfast * scale },
    { name: `Bữa trưa (${round1(split.lunch * scale)}%)`, pct: split.lunch * scale },
    { name: `Bữa tối (${round1(split.dinner * scale)}%)`, pct: split.dinner * scale },
  ];
  if (snackCount === 0) return shares;
  const each = split.snack / snackCount;
  for (let i = 0; i < snackCount; i++) {
    const label = snackCount > 1 ? `Bữa phụ ${i + 1}` : 'Bữa phụ';
    shares.push({ name: `${label} (${each}%)`, pct: each });
  }
  return shares;
}

function mealGrams(foods, shares) {
  return shares.map((m) => ({
    name: m.name,
    grams: FOOD_KEYS.map((f) => (foods[f] * m.pct) / 100),
  }));
}

// Checks that obj has exactly the same keys and value types as ref.
function sameShape(a, b, path) {
  if (typeof b === 'number') {
    if (typeof a !== 'number' || !Number.isFinite(a)) throw new Error(`Giá trị không hợp lệ: ${path}`);
    return;
  }
  if (Array.isArray(b)) {
    if (!Array.isArray(a) || a.length !== b.length) throw new Error(`Danh sách sai độ dài: ${path}`);
    b.forEach((x, i) => sameShape(a[i], x, `${path}[${i}]`));
    return;
  }
  if (b !== null && typeof b === 'object') {
    if (a === null || typeof a !== 'object' || Array.isArray(a)) throw new Error(`Sai cấu trúc: ${path}`);
    const ka = Object.keys(a).sort().join(',');
    const kb = Object.keys(b).sort().join(',');
    if (ka !== kb) throw new Error(`Khóa không đúng tại: ${path}`);
    for (const k of Object.keys(b)) sameShape(a[k], b[k], `${path}.${k}`);
  }
}

function validateSettings(obj, ref) {
  sameShape(obj, ref, 'cài đặt');
  const sum = (o) => Object.values(o).reduce((s, v) => s + v, 0);
  for (const [k, v] of Object.entries(obj.macroSplit)) {
    if (v < 0 || v > 100) throw new Error(`Tỷ lệ ${k} phải từ 0 đến 100.`);
  }
  if (Math.abs(sum(obj.macroSplit) - 100) > 0.01) throw new Error('Tổng tỷ lệ đa chất phải bằng 100%.');
  for (const [k, v] of Object.entries(obj.mealSplit)) {
    if (v < 0) throw new Error(`Tỷ lệ bữa ${k} không được âm.`);
  }
  if (Math.abs(sum(obj.mealSplit) - 100) > 0.01) throw new Error('Tổng tỷ lệ bữa ăn phải bằng 100%.');
  for (const [k, v] of Object.entries(obj.foodShares)) {
    if (v < 0) throw new Error(`Tỷ lệ ${k} không được âm.`);
  }
  if (Math.abs(sum(obj.foodShares) - 100) > 0.01) throw new Error('Tổng tỷ lệ nhóm thực phẩm phải bằng 100%.');
  for (const [k, v] of Object.entries(obj.kcalPerGram)) {
    if (!(v > 0)) throw new Error(`Năng lượng mỗi gam của ${k} phải lớn hơn 0.`);
  }
  return true;
}

if (typeof module !== 'undefined') {
  module.exports = {
    KCAL_PER_G, FOOD_KEYS, requirement, macroGrams, macroWarnings,
    foodGrams, mealShares, mealGrams, validateSettings,
  };
}
