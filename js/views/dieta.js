// Alimentação: diário alimentar, água e cardápio sugerido
import { getState, update } from '../store.js';
import { targets } from '../calc.js';
import { FOODS, CATEGORIES, macrosFor, findFood } from '../data/foods.js';
import { MEALS, generateMealPlan, pluralize } from '../data/meals.js';
import { icons, ring, macroBars, openSheet, toast, confirmSheet, confetti, confettiFrom } from '../ui.js';
import { esc, uid, dateKey, addDays, relDay, fmtNum, normalize } from '../utils.js';
import { dayFood, makeFoodEntry } from '../domain.js';

let tab = 'diario';
let day = dateKey();

function defaultMeal() {
  const h = new Date().getHours();
  if (h < 10) return 'cafe';
  if (h < 15) return 'almoco';
  if (h < 18) return 'lanche';
  if (h < 22) return 'jantar';
  return 'ceia';
}

const portionHint = (food, g) => {
  const p = food?.portions?.[0];
  if (!p) return '';
  const n = g / p.g;
  if (n < 0.4) return '';
  const r = Math.round(n * 2) / 2;
  return `≈ ${fmtNum(r, r % 1 ? 1 : 0)} ${r > 1 ? pluralize(p.label) : p.label}`;
};

export function render(root) {
  const st = getState();
  const t = targets(st.profile);

  const header = `<div class="topbar"><div><h1>Dieta</h1><div class="sub">Meta: ${fmtNum(t.kcal)} kcal · P ${t.protein}g · C ${t.carbs}g · G ${t.fat}g</div></div></div>
    <div class="seg mb"><button data-tab="diario" class="${tab === 'diario' ? 'active' : ''}">Diário</button><button data-tab="cardapio" class="${tab === 'cardapio' ? 'active' : ''}">Cardápio sugerido</button></div>`;

  root.innerHTML = `<div class="page">${header}<div data-content></div></div>`;
  root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(root); }));
  const content = root.querySelector('[data-content]');
  if (tab === 'diario') renderDiary(content, t, () => render(root));
  else renderPlan(content, t, () => render(root));
}

function renderDiary(el, t, rerender) {
  const st = getState();
  const { items, tot } = dayFood(day);
  const water = st.water[day] || 0;
  const glasses = Math.ceil(t.water / 250);
  const remaining = t.kcal - tot.kcal;

  el.innerHTML = `
    <div class="date-nav">
      <button class="icon-btn" data-day="-1" aria-label="Dia anterior">${icons.left}</button>
      <b>${relDay(day)}</b>
      <button class="icon-btn" data-day="1" aria-label="Próximo dia" ${day >= dateKey() ? 'disabled style="opacity:.3"' : ''}>${icons.right}</button>
    </div>

    <div class="diet-top">
    <div class="card">
      <div class="row" style="gap:18px">
        ${ring(tot.kcal / t.kcal, { icon: icons.fire, label: fmtNum(tot.kcal), sub: 'kcal', sub2: `/ ${fmtNum(t.kcal)}`, colors: remaining >= 0 ? ['#2f80ff', '#ff7a1a', '#ff4d1f'] : ['#ff4d5e', '#ff4d5e'] })}
        <div class="grow">
          <div class="muted xs">${remaining >= 0 ? 'Ainda pode comer' : 'Passou da meta em'}</div>
          <div class="num" style="font-size:24px;font-weight:800;color:${remaining >= 0 ? 'var(--text)' : 'var(--bad)'}">${fmtNum(Math.abs(remaining))} kcal</div>
          <div class="muted xs mt">Proteína restante</div>
          <div class="num c-p" style="font-weight:800">${fmtNum(Math.max(0, t.protein - tot.p))} g</div>
        </div>
      </div>
      <div class="mt-lg">${macroBars(tot, t)}</div>
    </div>

    <div class="card">
      <div class="row between"><h3 style="font-size:15px">💧 Água</h3><span class="num"><b>${(water / 1000).toFixed(2).replace('.', ',')}</b><span class="dim small"> / ${(t.water / 1000).toFixed(1).replace('.', ',')} L</span></span></div>
      <div class="water-glasses">${Array.from({ length: glasses }, (_, i) => `<i class="${i < Math.floor(water / 250) ? 'full' : ''}" style="--k:${i}"></i>`).join('')}</div>
      <div class="grid-3"><button class="btn sm" data-water="-250">− 250</button><button class="btn sm" data-water="250">+ 250 ml</button><button class="btn sm" data-water="500">+ 500 ml</button></div>
    </div>
    </div>
    <div class="meals-grid">

    ${Object.entries(MEALS).map(([key, m]) => {
      const list = items.filter((i) => i.meal === key);
      const kcal = list.reduce((a, i) => a + i.kcal, 0);
      return `<div class="card meal-card">
        <div class="meal-head"><div><b>${m.icon} ${m.label}</b>${list.length ? `<span class="muted small"> · ${fmtNum(kcal)} kcal</span>` : ''}</div>
          <button class="icon-btn sm" data-add="${key}" aria-label="Adicionar em ${m.label}">${icons.plus}</button></div>
        ${list.length ? `<div class="mt">${list.map((i) => `<button class="food-line" style="width:100%;text-align:left" data-item="${i.id}">
          <div class="grow"><div class="name">${esc(i.name)}</div><div class="q">${fmtNum(i.grams)} g · <span class="c-p">P ${fmtNum(i.p)}</span> · <span class="c-c">C ${fmtNum(i.c)}</span> · <span class="c-f">G ${fmtNum(i.f)}</span></div></div>
          <span class="k num">${fmtNum(i.kcal)} kcal</span></button>`).join('')}</div>` : ''}
      </div>`;
    }).join('')}</div>
  `;

  el.querySelectorAll('[data-day]').forEach((b) => b.addEventListener('click', () => {
    const n = addDays(day, Number(b.dataset.day));
    if (n > dateKey()) return;
    day = n; rerender();
  }));
  el.querySelectorAll('[data-water]').forEach((b) => b.addEventListener('click', () => {
    const before = getState().water[day] || 0;
    update((s) => { s.water[day] = Math.max(0, (s.water[day] || 0) + Number(b.dataset.water)); });
    rerender();
    const after = getState().water[day] || 0;
    if (before < t.water && after >= t.water) { toast('Meta de água batida! 💧🎉'); confetti(); }
  }));
  el.querySelectorAll('[data-add]').forEach((b) => b.addEventListener('click', () => openFoodSearch(b.dataset.add, rerender)));
  el.querySelectorAll('[data-item]').forEach((b) => b.addEventListener('click', () => editEntry(b.dataset.item, rerender)));
}

function openFoodSearch(meal, onDone) {
  let q = '';
  let cat = '';
  const { el, close } = openSheet(`<h2>Adicionar em ${MEALS[meal].label}</h2>
    <input class="input" placeholder="Buscar alimento (ex: frango, arroz…)" data-q />
    <div class="chips mt">${[['', 'Todos'], ...CATEGORIES.map((c) => [c, c]), ['__meus', 'Meus alimentos']].map(([k, v]) => `<button class="chip ${k === '' ? 'active' : ''}" data-c="${k}">${v}</button>`).join('')}</div>
    <div class="list mt" data-list style="max-height:46dvh;overflow:auto"></div>
    <button class="btn ghost block mt" data-custom>${icons.plus} Criar alimento personalizado</button>`);
  const list = el.querySelector('[data-list]');
  const draw = () => {
    const custom = getState().customFoods;
    let all = cat === '__meus' ? custom : [...custom, ...Object.values(FOODS)];
    if (cat && cat !== '__meus') all = all.filter((f) => f.cat === cat);
    if (q) all = all.filter((f) => normalize(f.name).includes(normalize(q)));
    list.innerHTML = all.map((f) => `<button class="list-item" data-id="${f.id}"><div class="grow"><div class="title">${esc(f.name)}</div>
      <div class="meta">${fmtNum(f.kcal)} kcal · P ${fmtNum(f.p, 1)} · C ${fmtNum(f.c, 1)} · G ${fmtNum(f.f, 1)} <span class="dim">/100g</span></div></div><span class="icon-btn sm">${icons.plus}</span></button>`).join('')
      || '<div class="empty"><div class="emoji">🔍</div>Nada encontrado. Crie um alimento personalizado.</div>';
    list.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => { close(); openAmount(b.dataset.id, meal, onDone); }));
  };
  el.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; draw(); });
  el.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.c;
    el.querySelectorAll('[data-c]').forEach((x) => x.classList.toggle('active', x === b));
    draw();
  }));
  el.querySelector('[data-custom]').addEventListener('click', () => { close(); createCustomFood(meal, onDone); });
  draw();
}

function amountSheet({ food, grams, title, okLabel, onOk, extra = '' }) {
  const { el, close } = openSheet(`<h2>${esc(food.name)}</h2>
    <div class="muted small" style="margin-top:-8px">${title}</div>
    ${food.portions?.length ? `<div class="chips mt">${food.portions.map((p) => [1, 2, 3].map((n) => `<button class="chip" data-g="${p.g * n}">${n} ${esc(p.label)} (${p.g * n}g)</button>`).join('')).join('')}</div>` : ''}
    <label class="field mt"><span>Quantidade</span><div class="input-suffix"><input class="input" type="number" inputmode="decimal" data-grams value="${grams}"/><em>g</em></div></label>
    <div class="grid-3 mt" data-preview></div>
    ${extra}
    <button class="btn primary block mt-lg" data-ok>${okLabel}</button>`);
  const inp = el.querySelector('[data-grams]');
  const prev = el.querySelector('[data-preview]');
  const upd = () => {
    const m = macrosFor(food, Number(inp.value) || 0);
    prev.innerHTML = `<div class="stat center"><div class="v num">${m.kcal}</div><div class="l">kcal</div></div>
      <div class="stat center"><div class="v num c-p">${fmtNum(m.p, 1)}</div><div class="l">Proteína</div></div>
      <div class="stat center"><div class="v num"><span class="c-c">${fmtNum(m.c, 0)}</span><span class="dim">/</span><span class="c-f">${fmtNum(m.f, 0)}</span></div><div class="l">Carbo/Gord.</div></div>`;
  };
  inp.addEventListener('input', upd);
  el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { inp.value = b.dataset.g; upd(); }));
  el.querySelector('[data-ok]').addEventListener('click', () => {
    const g = Number(inp.value);
    if (!(g > 0)) return toast('Informe a quantidade em gramas');
    onOk(g, el);
    close();
  });
  upd();
  return el;
}

function openAmount(foodId, meal, onDone) {
  const food = findFood(foodId, getState().customFoods);
  amountSheet({
    food, grams: food.portions?.[0]?.g || 100, title: `${MEALS[meal].icon} ${MEALS[meal].label} · ${relDay(day)}`, okLabel: 'Adicionar',
    onOk: (g) => {
      const entry = makeFoodEntry(foodId, g, meal);
      update((s) => { (s.foodLog[day] ||= []).push(entry); });
      toast(`${food.name} adicionado ✅`);
      onDone();
    },
  });
}

function editEntry(id, onDone) {
  const entry = (getState().foodLog[day] || []).find((i) => i.id === id);
  if (!entry) return;
  const food = findFood(entry.foodId, getState().customFoods) || { name: entry.name, kcal: (entry.kcal / entry.grams) * 100, p: (entry.p / entry.grams) * 100, c: (entry.c / entry.grams) * 100, f: (entry.f / entry.grams) * 100, portions: [] };
  const el = amountSheet({
    food, grams: entry.grams, title: 'Editar quantidade', okLabel: 'Salvar',
    extra: '<button class="btn danger block mt" data-del>Remover do diário</button>',
    onOk: (g) => {
      update((s) => {
        const it = s.foodLog[day].find((i) => i.id === id);
        Object.assign(it, { grams: g, ...macrosFor(food, g) });
      });
      onDone();
    },
  });
  el.querySelector('[data-del]').addEventListener('click', () => {
    update((s) => { s.foodLog[day] = s.foodLog[day].filter((i) => i.id !== id); });
    document.querySelectorAll('.sheet, .sheet-backdrop').forEach((e) => e.remove());
    document.body.style.overflow = '';
    toast('Removido');
    onDone();
  });
}

function createCustomFood(meal, onDone) {
  const { el, close } = openSheet(`<h2>Novo alimento</h2>
    <p class="muted small" style="margin-top:-8px">Informe os valores por 100 g (veja no rótulo da embalagem).</p>
    <label class="field"><span>Nome</span><input class="input" data-n placeholder="Ex: Barra de proteína X"/></label>
    <div class="grid-2 mt">
      <label class="field"><span>Calorias (kcal)</span><input class="input" type="number" inputmode="decimal" data-k/></label>
      <label class="field"><span>Proteína (g)</span><input class="input" type="number" inputmode="decimal" data-p/></label>
      <label class="field"><span>Carboidrato (g)</span><input class="input" type="number" inputmode="decimal" data-c/></label>
      <label class="field"><span>Gordura (g)</span><input class="input" type="number" inputmode="decimal" data-f/></label>
    </div>
    <label class="field mt"><span>Porção comum (opcional)</span><div class="grid-2"><input class="input" data-pl placeholder="Ex: unidade"/><div class="input-suffix"><input class="input" type="number" data-pg placeholder="40"/><em>g</em></div></div></label>
    <button class="btn primary block mt-lg" data-save>Salvar e adicionar</button>`);
  el.querySelector('[data-save]').addEventListener('click', () => {
    const v = (s) => Number(el.querySelector(s).value) || 0;
    const name = el.querySelector('[data-n]').value.trim();
    if (!name) return toast('Dê um nome ao alimento');
    if (!v('[data-k]')) return toast('Informe as calorias');
    const pl = el.querySelector('[data-pl]').value.trim();
    const pg = v('[data-pg]');
    const food = { id: 'c-' + uid(), name, kcal: v('[data-k]'), p: v('[data-p]'), c: v('[data-c]'), f: v('[data-f]'), cat: 'Outros', veg: true, custom: true, portions: pl && pg ? [{ label: pl, g: pg }] : [] };
    update((s) => { s.customFoods.push(food); });
    close();
    openAmount(food.id, meal, onDone);
  });
}

function renderPlan(el, t, rerender) {
  const st = getState();
  const plan = generateMealPlan(t, st.profile.diet, st.mealPlanSeed);
  const tot = plan.reduce((a, m) => ({ kcal: a.kcal + m.total.kcal, p: a.p + m.total.p, c: a.c + m.total.c, f: a.f + m.total.f }), { kcal: 0, p: 0, c: 0, f: 0 });

  el.innerHTML = `
    <div class="card hero">
      <div class="row between"><div><div class="eyebrow">Cardápio do dia</div>
        <div class="num" style="font-size:22px;font-weight:800">${fmtNum(tot.kcal)} kcal</div>
        <div class="macro-dots"><span>P <b class="c-p">${tot.p}g</b></span><span>C <b class="c-c">${tot.c}g</b></span><span>G <b class="c-f">${tot.f}g</b></span></div></div>
        <button class="btn sm" data-regen>${icons.refresh} Outra opção</button></div>
      <div class="muted xs mt">Quantidades calculadas para sua meta de ${fmtNum(t.kcal)} kcal. Use como guia — pode trocar alimentos equivalentes.</div>
    </div>
    <div class="meals-grid">${plan.map((m) => `<div class="card meal-card">
      <div class="meal-head"><b>${m.icon} ${m.label}</b><span class="muted small num">${fmtNum(m.total.kcal)} kcal</span></div>
      <div class="mt">${m.items.map((it) => {
        const f = FOODS[it.foodId];
        const mm = macrosFor(f, it.g);
        return `<div class="food-line"><div class="grow"><div class="name">${esc(f.name)}</div><div class="q">${fmtNum(it.g)} g ${portionHint(f, it.g) ? `· ${portionHint(f, it.g)}` : ''}</div></div><span class="k num dim">${mm.kcal} kcal</span></div>`;
      }).join('')}</div>
      <div class="row between mt"><div class="macro-dots"><span>P <b class="c-p">${m.total.p}g</b></span><span>C <b class="c-c">${m.total.c}g</b></span><span>G <b class="c-f">${m.total.f}g</b></span></div>
        <button class="btn sm ghost" data-log="${m.key}">${icons.check} Comi isso</button></div>
    </div>`).join('')}</div>
  `;

  el.querySelector('[data-regen]').addEventListener('click', () => {
    update((s) => { s.mealPlanSeed = (s.mealPlanSeed || 1) + 1; });
    rerender();
  });
  el.querySelectorAll('[data-log]').forEach((b) => b.addEventListener('click', async () => {
    const m = plan.find((x) => x.key === b.dataset.log);
    const today = dateKey();
    const already = (getState().foodLog[today] || []).some((i) => i.meal === m.key);
    if (already) {
      const ok = await confirmSheet({ title: `Você já registrou itens no ${m.label.toLowerCase()} de hoje`, text: 'Adicionar estes alimentos mesmo assim?', ok: 'Adicionar' });
      if (!ok) return;
    }
    update((s) => {
      const arr = (s.foodLog[today] ||= []);
      m.items.forEach((it) => arr.push(makeFoodEntry(it.foodId, it.g, m.key)));
    });
    toast(`${m.label} registrado no diário de hoje ✅`);
    confettiFrom(b, { count: 50, power: 0.6 });
  }));
}
