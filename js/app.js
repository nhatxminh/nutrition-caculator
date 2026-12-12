// Page logic. Uses REF, SHARES_ARE_DRAFT (config.js) and the functions in calc.js.
const STORE_KEY = 'nutricalc.settings.v1';
const ACTIVITY = [
  ['inactive', 'Ít vận động'],
  ['low', 'Vận động nhẹ'],
  ['active', 'Vận động vừa'],
  ['very', 'Vận động nhiều'],
];
const FOOD_NAMES = {
  rice: 'Gạo (cơm)', meat: 'Thịt', fish: 'Cá', egg: 'Trứng',
  milk: 'Sữa', vegetables: 'Rau', fruit: 'Quả', oil: 'Dầu ăn',
};
const MACRO_LABELS = { protein: 'Protein', fat: 'Chất béo', carb: 'Carbohydrate' };
const MEAL_LABELS = { breakfast: 'Bữa sáng', lunch: 'Bữa trưa', dinner: 'Bữa tối', snack: 'Bữa phụ (tổng)' };

let cfg = null;
let draft = null;
let activeTab = 'macro';

const $ = (id) => document.getElementById(id);
const clone = (o) => JSON.parse(JSON.stringify(o));

function showMsg(text, isError) {
  const el = $('msg');
  el.textContent = text;
  el.className = isError ? 'msg error' : 'msg';
  el.hidden = false;
}
function clearMsg() { $('msg').hidden = true; }

function loadCfg() {
  const s = localStorage.getItem(STORE_KEY);
  if (!s) return clone(REF);
  const o = JSON.parse(s);
  validateSettings(o, REF);
  return o;
}

function saveCfg(o) {
  validateSettings(o, REF);
  cfg = o;
  if (JSON.stringify(o) === JSON.stringify(REF)) localStorage.removeItem(STORE_KEY);
  else localStorage.setItem(STORE_KEY, JSON.stringify(o));
  updateFlags();
}

function updateFlags() {
  $('customFlag').hidden = JSON.stringify(cfg) === JSON.stringify(REF);
}

function readForm() {
  const age = Number($('age').value);
  return {
    sex: $('sex').value,
    age,
    weight: Number($('weight').value),
    height: Number($('height').value),
    activity: age <= 2 ? null : $('activity').value,
  };
}

function syncActivity() {
  const age = Number($('age').value);
  $('activityWrap').hidden = age !== 0 && age <= 2;
}

function calculate() {
  clearMsg();
  try {
    const p = readForm();
    const req = requirement(cfg, p);
    if ($('target').value === '') $('target').value = Math.round(req);
    const target = Number($('target').value);
    if (!(target > 0)) throw new Error('Năng lượng mục tiêu phải lớn hơn 0.');
    const grams = macroGrams(target, cfg.macroSplit);
    const warnings = macroWarnings(cfg, p.age, cfg.macroSplit);
    const foods = foodGrams(cfg, target);
    const shares = mealShares(cfg.mealSplit, Number($('snacks').value));
    const meals = mealGrams(foods, shares);
    renderResult({ req, target, grams, warnings, meals });
  } catch (e) {
    $('result').hidden = true;
    showMsg(e.message, true);
  }
}

function renderResult(r) {
  const macroRows = ['protein', 'fat', 'carb'].map((k) =>
    `<tr><td>${MACRO_LABELS[k]}</td><td>${cfg.macroSplit[k]}%</td><td>${r.grams[k].toFixed(1)}</td></tr>`).join('');
  const warn = r.warnings.length
    ? `<ul class="warn">${r.warnings.map((w) => `<li>${w}</li>`).join('')}</ul>` : '';
  const head = FOOD_KEYS.map((f) => `<th>${FOOD_NAMES[f]}</th>`).join('');
  const body = r.meals.map((m) =>
    `<tr><th>${m.name}</th>${m.grams.map((g) => `<td>${Math.round(g)}</td>`).join('')}</tr>`).join('');
  $('resultBody').innerHTML = `
    <p><strong>Nhu cầu năng lượng:</strong> ${Math.round(r.req)} kcal/ngày</p>
    <p><strong>Năng lượng mục tiêu:</strong> ${Math.round(r.target)} kcal/ngày</p>
    <h3>Đa chất (gam mỗi ngày)</h3>
    <table><tr><th>Chất</th><th>Tỷ lệ</th><th>Gam</th></tr>${macroRows}</table>
    ${warn}
    <h3>Khẩu phần theo bữa (gam)</h3>
    <div class="scroll"><table><tr><th>Bữa</th>${head}</tr>${body}</table></div>
    <p><strong>Bác sĩ quyết định cuối cùng.</strong></p>`;
  $('result').hidden = false;
}

function buildEditor() {
  const d = draft;
  const macro = ['protein', 'fat', 'carb'].map((k) =>
    `<label>${MACRO_LABELS[k]} (%) <input type="number" step="0.1" data-macro="${k}" value="${d.macroSplit[k]}"></label>`).join('');
  const meal = ['breakfast', 'lunch', 'dinner', 'snack'].map((k) =>
    `<label>${MEAL_LABELS[k]} (%) <input type="number" step="0.1" data-meal="${k}" value="${d.mealSplit[k]}"></label>`).join('');
  const shares = FOOD_KEYS.map((f) =>
    `<label>${FOOD_NAMES[f]} <input type="number" step="0.1" data-share="${f}" value="${d.foodShares[f]}"></label>`).join('');
  const kcal = FOOD_KEYS.map((f) =>
    `<label>${FOOD_NAMES[f]} <input type="number" step="0.01" data-kcal="${f}" value="${d.kcalPerGram[f]}"></label>`).join('');
  const field = (path, label, val) =>
    `<label>${label} <input type="number" step="any" data-path="${path}" value="${val}"></label>`;
  const SEX = { male: 'Nam', female: 'Nữ' };
  const card = (s, title, inner) => `<div class="card ${s}"><h4>${title}</h4>${inner}</div>`;
  const dense = (inner) => `<div class="dense">${inner}</div>`;
  const under3 = ['male', 'female'].map((s) =>
    card(s, `${SEX[s]}, 1–2 tuổi`, dense(['k', 'a', 'h', 'w', 'c'].map((c) =>
      field(`under3.${s}.${c}`, c.toUpperCase(), d.under3[s][c])).join('')))).join('');
  const teen = ['male', 'female'].map((s) =>
    card(s, `${SEX[s]}, 3–18 tuổi`, `<div class="activity-grid">${ACTIVITY.map(([a, name]) =>
      `<div class="sub"><h5>${name}</h5>${dense(['k', 'a', 'h', 'w'].map((c) =>
        field(`teen.${s}.${a}.${c}`, c.toUpperCase(), d.teen[s][a][c])).join(''))}</div>`).join('')}</div>`)).join('');
  const GROUP_NAME = (g) => `${g.from}–${g.to} tuổi`;
  const growth = ['male', 'female'].map((s) =>
    card(s, `${SEX[s]}, hệ số C theo nhóm tuổi`, dense(d.growth[s].map((g, i) =>
      field(`growth.${s}.${i}.c`, `C (${GROUP_NAME(g)})`, g.c)).join('')))).join('');
  const formula = card('note', 'Cách tính nhu cầu năng lượng', `
    <p class="formula-line">Nhu cầu (kcal/ngày) = K + A × tuổi + H × chiều cao (cm) + W × cân nặng (kg) + C</p>
    <ul>
      <li><b>K</b>: hằng số, cộng thẳng vào kết quả.</li>
      <li><b>A</b>: nhu cầu thay đổi A kcal cho mỗi năm tuổi. Nếu A âm, nhu cầu giảm khi tuổi tăng.</li>
      <li><b>H</b>: nhu cầu thay đổi H kcal cho mỗi cm chiều cao.</li>
      <li><b>W</b>: nhu cầu thay đổi W kcal cho mỗi kg cân nặng.</li>
      <li><b>C</b>: hệ số theo giới tính và nhóm tuổi, cộng thêm vào kết quả.</li>
    </ul>
    <p>K, A, H, W của trẻ 3–18 tuổi phụ thuộc giới tính và mức vận động. Trẻ 1–2 tuổi không có mức vận động.</p>`);
  const energy = `${formula}<h3 class="wide">Trẻ 1–2 tuổi</h3>${under3}<h3 class="wide">Trẻ 3–18 tuổi</h3>${teen}<h3 class="wide">Hệ số C</h3>${growth}`;
  const sections = [
    { id: 'macro', title: 'Tỷ lệ đa chất', html: card('macro', 'Tỷ lệ đa chất', dense(macro)) },
    { id: 'meal', title: 'Tỷ lệ bữa ăn', html: card('meal', 'Tỷ lệ bữa ăn', dense(meal)) },
    { id: 'share', title: 'Tỷ lệ nhóm thực phẩm', html: card('share', 'Tỷ lệ năng lượng mỗi nhóm thực phẩm (%)', dense(shares)) },
    { id: 'kcal', title: 'Năng lượng mỗi gam', html: card('kcal', 'Năng lượng mỗi gam (kcal/gam)', dense(kcal)) },
    { id: 'energy', title: 'Nhu cầu năng lượng', html: energy },
  ];
  const tabs = sections.map((s) =>
    `<button type="button" role="tab" class="tab" data-tab="${s.id}" aria-selected="${s.id === activeTab}">${s.title}</button>`).join('');
  const panels = sections.map((s) =>
    `<div role="tabpanel" class="grid" data-panel="${s.id}" ${s.id === activeTab ? '' : 'hidden'}>${s.html}</div>`).join('');
  $('editor').innerHTML = `<div class="tabs" role="tablist">${tabs}</div>${panels}`;
}

function selectTab(id) {
  activeTab = id;
  document.querySelectorAll('#editor [data-tab]').forEach((b) =>
    b.setAttribute('aria-selected', String(b.dataset.tab === id)));
  document.querySelectorAll('#editor [data-panel]').forEach((p) => {
    p.hidden = p.dataset.panel !== id;
  });
}

function bindEditor() {
  $('editor').addEventListener('click', (e) => {
    const id = e.target.dataset.tab;
    if (id) selectTab(id);
  });
  $('editor').addEventListener('input', (e) => {
    const el = e.target;
    const v = Number(el.value);
    if (el.dataset.macro) draft.macroSplit[el.dataset.macro] = v;
    else if (el.dataset.meal) draft.mealSplit[el.dataset.meal] = v;
    else if (el.dataset.share) draft.foodShares[el.dataset.share] = v;
    else if (el.dataset.kcal) draft.kcalPerGram[el.dataset.kcal] = v;
    else if (el.dataset.path) {
      const keys = el.dataset.path.split('.');
      const last = keys.pop();
      keys.reduce((o, k) => o[k], draft)[last] = v;
    }
  });
  $('saveBtn').onclick = () => {
    try {
      saveCfg(clone(draft));
      showMsg('Đã lưu cài đặt.', false);
      if (!$('result').hidden) calculate();
    } catch (e) { showMsg(e.message, true); }
  };
  $('cancelBtn').onclick = () => { draft = clone(cfg); buildEditor(); clearMsg(); };
  $('resetBtn').onclick = () => {
    saveCfg(clone(REF)); draft = clone(cfg); buildEditor();
    showMsg('Đã khôi phục giá trị mặc định.', false);
    if (!$('result').hidden) calculate();
  };
  $('exportBtn').onclick = () => {
    const blob = new Blob([JSON.stringify(cfg, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cai-dat-khau-phan.json';
    a.click();
  };
  $('importFile').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        saveCfg(JSON.parse(reader.result));
        draft = clone(cfg); buildEditor();
        showMsg('Đã nhập cài đặt.', false);
        if (!$('result').hidden) calculate();
      } catch (err) { showMsg('Tệp không hợp lệ: ' + err.message, true); }
      e.target.value = '';
    };
    reader.readAsText(file);
  };
}

// Choice fields show every option as a chip. The hidden input keeps the value.
const CHOICES = {
  sex: [['male', 'Nam'], ['female', 'Nữ']],
  age: Array.from({ length: 18 }, (_, i) => [String(i + 1), String(i + 1)]),
  activity: ACTIVITY,
  snacks: [['0', 'Không bữa phụ'], ['1', '1 bữa phụ'], ['2', '2 bữa phụ']],
};

function renderChoices() {
  document.querySelectorAll('[data-choice]').forEach((box) => {
    const id = box.dataset.choice;
    box.innerHTML = CHOICES[id].map(([v, text]) =>
      `<button type="button" class="chip" data-value="${v}" aria-pressed="${$(id).value === v}">${text}</button>`).join('');
  });
}

function bindChoices() {
  document.querySelectorAll('[data-choice]').forEach((box) => {
    box.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      const input = $(box.dataset.choice);
      input.value = chip.dataset.value;
      renderChoices();
      input.dispatchEvent(new Event('change'));
    });
  });
}

function init() {
  renderChoices();
  bindChoices();
  let loadError = null;
  try { cfg = loadCfg(); } catch (e) { cfg = clone(REF); loadError = e.message; }
  draft = clone(cfg);
  buildEditor();
  bindEditor();
  updateFlags();
  syncActivity();
  if (loadError) showMsg('Cài đặt đã lưu không hợp lệ, dùng mặc định. ' + loadError, true);

  $('age').addEventListener('change', syncActivity);
  $('ageText').addEventListener('input', () => {
    const n = Number($('ageText').value);
    $('age').value = Number.isInteger(n) && n >= 1 && n <= 18 ? String(n) : '';
    renderChoices();
    syncActivity();
  });
  $('calcBtn').onclick = calculate;
  $('clearResultBtn').onclick = () => { $('result').hidden = true; $('resultBody').innerHTML = ''; };
  $('reqBtn').onclick = () => { $('target').value = ''; calculate(); };
}

document.addEventListener('DOMContentLoaded', init);
