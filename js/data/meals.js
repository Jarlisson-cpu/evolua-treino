// Gerador de cardápio: distribui as metas do dia nas refeições e calcula as quantidades
import { FOODS, macrosFor } from './foods.js';

export const MEALS = {
  cafe:   { label: 'Café da manhã', icon: '☕' },
  almoco: { label: 'Almoço', icon: '🍽️' },
  lanche: { label: 'Lanche', icon: '🍎' },
  jantar: { label: 'Jantar', icon: '🌙' },
  ceia:   { label: 'Ceia', icon: '🥛' },
};

// Modelos de refeição: fonte de proteína (pt), carboidrato (cb), gordura (gd) e itens fixos
const TEMPLATES = {
  cafe: [
    { pt: 'clara', cb: 'pao-integral', gd: null, fixed: [['ovo', 100], ['mamao', 150], ['cafe-leite', 200]] },
    { pt: 'whey', cb: 'aveia', gd: 'pasta-amendoim', fixed: [['banana', 70], ['leite-desnatado', 200]] },
    { pt: 'clara', cb: 'tapioca', gd: null, fixed: [['ovo', 50], ['queijo-minas', 30], ['morango', 100]] },
    { pt: 'iogurte-grego', cb: 'granola', gd: 'chia', fixed: [['banana', 70]] },
    { pt: 'clara', cb: 'cuscuz', gd: null, fixed: [['ovo-mexido', 110], ['cafe-leite', 200]] },
  ],
  almoco: [
    { pt: 'frango', cb: 'arroz-branco', gd: 'azeite', fixed: [['feijao-carioca', 80], ['salada', 100]] },
    { pt: 'patinho', cb: 'arroz-integral', gd: 'azeite', fixed: [['feijao-preto', 80], ['brocolis', 90]] },
    { pt: 'tilapia', cb: 'batata-doce', gd: 'azeite', fixed: [['legumes', 100], ['salada', 100]] },
    { pt: 'alcatra', cb: 'arroz-branco', gd: null, fixed: [['feijao-carioca', 80], ['salada', 100]] },
    { pt: 'frango', cb: 'macarrao', gd: 'azeite', fixed: [['brocolis', 90], ['tomate', 100]] },
    { veg: true, pt: 'proteina-soja', cb: 'arroz-integral', gd: 'azeite', fixed: [['lentilha', 120], ['salada', 100]] },
    { veg: true, pt: 'proteina-soja', cb: 'arroz-branco', gd: 'azeite', fixed: [['tofu', 100], ['feijao-preto', 80], ['legumes', 100]] },
  ],
  lanche: [
    { pt: 'iogurte-natural', cb: 'aveia', gd: 'castanha-para', fixed: [['morango', 100]] },
    { pt: 'whey', cb: 'banana', gd: 'pasta-amendoim', fixed: [] },
    { pt: 'queijo-cottage', cb: 'pao-integral', gd: null, fixed: [['maca', 130]] },
    { pt: 'frango', cb: 'tapioca', gd: null, fixed: [] },
    { pt: 'iogurte-grego', cb: 'granola', gd: null, fixed: [['manga', 100]] },
  ],
  jantar: [
    { pt: 'frango', cb: 'batata-doce', gd: 'azeite', fixed: [['legumes', 100], ['salada', 100]] },
    { pt: 'tilapia', cb: 'arroz-branco', gd: 'azeite', fixed: [['brocolis', 90]] },
    { pt: 'carne-moida', cb: 'mandioca', gd: null, fixed: [['salada', 100]] },
    { pt: 'clara', cb: 'pao-integral', gd: null, fixed: [['ovo', 100], ['tomate', 100], ['queijo-minas', 30]] },
    { pt: 'salmao', cb: 'arroz-integral', gd: null, fixed: [['legumes', 100]] },
    { veg: true, pt: 'proteina-soja', cb: 'macarrao', gd: 'azeite', fixed: [['brocolis', 90]] },
    { veg: true, pt: 'clara', cb: 'batata-inglesa', gd: 'azeite', fixed: [['ovo', 100], ['grao-de-bico', 80], ['salada', 100]] },
  ],
  ceia: [
    { pt: 'iogurte-grego', cb: 'morango', gd: 'chia', fixed: [] },
    { pt: 'queijo-cottage', cb: 'maca', gd: null, fixed: [] },
    { pt: 'leite-desnatado', cb: 'aveia', gd: 'pasta-amendoim', fixed: [] },
  ],
};

function splitFor(kcal) {
  return kcal < 1800
    ? [['cafe', 0.25], ['almoco', 0.35], ['lanche', 0.15], ['jantar', 0.25]]
    : [['cafe', 0.22], ['almoco', 0.3], ['lanche', 0.15], ['jantar', 0.25], ['ceia', 0.08]];
}

const round = (g, step = 5) => Math.max(0, Math.round(g / step) * step);

// Quantidade máxima realista por refeição (g). O que não couber passa para a próxima refeição.
const MAX = {
  'pao-integral': 100, 'pao-frances': 150, tapioca: 120, aveia: 100, granola: 60, cuscuz: 250,
  banana: 210, maca: 260, morango: 300, manga: 300, 'batata-doce': 400, mandioca: 300,
  'arroz-branco': 400, 'arroz-integral': 400, macarrao: 350, 'batata-inglesa': 450,
  whey: 60, 'iogurte-grego': 300, 'iogurte-natural': 340, 'queijo-cottage': 200, 'leite-desnatado': 400,
  ovo: 200, 'ovo-mexido': 220, clara: 300, frango: 250, patinho: 250, alcatra: 250, tilapia: 300, salmao: 250,
  'carne-moida': 250, tofu: 300, 'proteina-soja': 250,
  azeite: 20, 'pasta-amendoim': 30, 'castanha-para': 20, chia: 25,
};

function add(sum, food, g) {
  const m = macrosFor(food, g);
  sum.kcal += m.kcal; sum.p += m.p; sum.c += m.c; sum.f += m.f;
}

function buildMeal(key, tpl, t, capScale = 1) {
  const items = [];
  const sum = { kcal: 0, p: 0, c: 0, f: 0 };
  const cap = (id, def) => Math.round((MAX[id] || def) * capScale);
  // acompanhamentos fixos proporcionais ao tamanho da refeição (vegetais ficam inteiros)
  const mealKcal = t.p * 4 + t.c * 4 + t.f * 9;
  const scale = Math.min(1.4, Math.max(0.5, mealKcal / 600));
  for (const [id, g0] of tpl.fixed) {
    const g = FOODS[id].kcal > 30 ? round(g0 * scale, 10) : g0;
    if (!g) continue;
    items.push({ foodId: id, g });
    add(sum, FOODS[id], g);
  }
  // proteína primeiro (prioridade), estimando o que o carboidrato ainda vai trazer
  const cb = FOODS[tpl.cb];
  const pt = FOODS[tpl.pt];
  const estC = cb.c > 0 ? Math.max(0, ((t.c - sum.c) / cb.c) * 100) : 0;
  const estPfromC = (cb.p * Math.min(estC, cap(cb.id, 450))) / 100;
  let gP = ((t.p - sum.p - estPfromC) / pt.p) * 100;
  gP = Math.min(round(gP, pt.p > 50 ? 5 : 10), cap(pt.id, 300));
  // porção mínima de carne/peixe nas refeições principais
  if ((key === 'almoco' || key === 'jantar') && pt.cat === 'Proteínas' && !pt.veg) gP = Math.max(gP, 100);
  if (gP > 0) { items.push({ foodId: pt.id, g: gP }); add(sum, pt, gP); }
  // carboidrato
  let gC = cb.c > 0 ? ((t.c - sum.c) / cb.c) * 100 : 0;
  gC = Math.min(round(gC, cb.c > 50 ? 5 : 10), cap(cb.id, 450));
  if (gC > 0) { items.push({ foodId: cb.id, g: gC }); add(sum, cb, gC); }
  // gordura
  if (tpl.gd) {
    const gd = FOODS[tpl.gd];
    let gF = ((t.f - sum.f) / gd.f) * 100;
    gF = Math.min(round(gF, 5), cap(gd.id, 40));
    if (gF > 0) { items.push({ foodId: gd.id, g: gF }); add(sum, gd, gF); }
  }
  return {
    key,
    ...MEALS[key],
    items,
    total: { kcal: Math.round(sum.kcal), p: Math.round(sum.p), c: Math.round(sum.c), f: Math.round(sum.f) },
  };
}

/**
 * Gera o cardápio do dia.
 * @param targets metas diárias {kcal, protein, carbs, fat}
 * @param diet 'onivoro' | 'vegetariano'
 * @param seed número para variar as opções
 */
export function generateMealPlan(targets, diet = 'onivoro', seed = 1) {
  const carry = { p: 0, c: 0, f: 0 }; // o que faltou/sobrou nas refeições anteriores
  const capScale = Math.max(1, targets.kcal / 2800);
  const split = splitFor(targets.kcal);
  // o almoço (refeição mais flexível) é calculado por último para absorver as diferenças
  const order = [...split.keys()].sort((a, b) => (split[a][0] === 'almoco') - (split[b][0] === 'almoco'));
  const result = [];
  for (const i of order) {
    const [key, share] = split[i];
    let opts = TEMPLATES[key];
    if (diet === 'vegetariano') opts = opts.filter((o) => o.veg || [o.pt, o.cb, o.gd, ...o.fixed.map((x) => x[0])].every((id) => !id || FOODS[id].veg));
    else opts = opts.filter((o) => !o.veg);
    const tpl = opts[(seed + i * 3) % opts.length];
    const t = {
      p: Math.max(0, targets.protein * share + carry.p),
      c: Math.max(0, targets.carbs * share + carry.c),
      f: Math.max(0, targets.fat * share + carry.f),
    };
    const meal = buildMeal(key, tpl, t, capScale);
    carry.p = t.p - meal.total.p;
    carry.c = t.c - meal.total.c;
    carry.f = t.f - meal.total.f;
    result[i] = meal;
  }

  // Complemento: se ainda faltar carboidrato/gordura (metas altas), completa no lanche
  const snack = result.find((m) => m.key === 'lanche') || result[result.length - 1];
  const topUp = (id, need, per100, max) => {
    if (need < 12) return 0;
    const g = Math.min(round((need / per100) * 100, 10), max);
    if (!g) return 0;
    const found = snack.items.find((it) => it.foodId === id);
    if (found) found.g += g; else snack.items.push({ foodId: id, g });
    const m = macrosFor(FOODS[id], g);
    snack.total.kcal += m.kcal; snack.total.p = Math.round(snack.total.p + m.p);
    snack.total.c = Math.round(snack.total.c + m.c); snack.total.f = Math.round(snack.total.f + m.f);
    carry.c -= m.c; carry.f -= m.f;
    return g;
  };
  topUp('banana', carry.c, FOODS.banana.c, 210);
  topUp('aveia', carry.c, FOODS.aveia.c, 80);
  if (carry.f > 6) topUp('pasta-amendoim', carry.f * 2, FOODS['pasta-amendoim'].f * 2, 30);
  return result;
}

/** "colher de sopa" → "colheres de sopa", "unidade média" → "unidades médias" */
export function pluralize(label) {
  const [head, ...rest] = label.split(' de ');
  const pl = (w) => (/[aeiouáéíóú]$/i.test(w) ? w + 's' : /[rz]$/i.test(w) ? w + 'es' : /l$/i.test(w) ? w.slice(0, -1) + 'is' : w);
  return [head.split(' ').map(pl).join(' '), ...rest].join(' de ');
}
