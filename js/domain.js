// Regras de negócio derivadas do estado
import { getState } from './store.js';
import { oneRM, navyBodyFat } from './calc.js';
import { dateKey, weekStart, addDays } from './utils.js';
import { findFood, macrosFor } from './data/foods.js';

/** Próximo treino da rotação (depois do último realizado) */
export function nextPlanDay() {
  const { plan, sessions } = getState();
  if (!plan?.days?.length) return null;
  const last = [...sessions].reverse().find((s) => s.planId === plan.id);
  if (!last) return plan.days[0];
  const idx = plan.days.findIndex((d) => d.id === last.dayId);
  return plan.days[(idx + 1) % plan.days.length];
}

/** Última sessão em que o exercício foi feito */
export function lastPerformance(exId, beforeSessionId = null) {
  const { sessions } = getState();
  for (let i = sessions.length - 1; i >= 0; i--) {
    const s = sessions[i];
    if (s.id === beforeSessionId) continue;
    const ex = s.exercises.find((e) => e.exId === exId);
    if (ex && ex.sets.length) return ex;
  }
  return null;
}

export function bestSet(sets) {
  let best = null;
  for (const s of sets) {
    const e = oneRM(s.kg, s.reps);
    if (!best || e > best.e1rm) best = { ...s, e1rm: e };
  }
  return best;
}

/** Histórico de um exercício: [{ date, e1rm, best }] */
export function exerciseHistory(exId) {
  return getState().sessions
    .map((s) => {
      const ex = s.exercises.find((e) => e.exId === exId);
      if (!ex || !ex.sets.length) return null;
      const b = bestSet(ex.sets);
      return { date: s.date, e1rm: b?.e1rm || 0, best: b, maxKg: Math.max(...ex.sets.map((x) => Number(x.kg) || 0)), sets: ex.sets };
    })
    .filter(Boolean);
}

export function trainedExerciseIds() {
  const ids = new Map();
  for (const s of getState().sessions) for (const e of s.exercises) if (e.sets.length && (e.kind === 'peso' || e.kind === 'corpo')) ids.set(e.exId, (ids.get(e.exId) || 0) + 1);
  return [...ids.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}

export function sessionVolume(s) {
  return s.exercises.reduce((t, e) => t + (e.kind === 'peso' || e.kind === 'corpo' ? e.sets.reduce((a, x) => a + (Number(x.kg) || 0) * (Number(x.reps) || 0), 0) : 0), 0);
}

/** Dias da semana atual com treino */
export function weekTrainedDays() {
  const start = weekStart();
  const keys = new Set(getState().sessions.map((s) => dateKey(s.date)));
  return Array.from({ length: 7 }, (_, i) => {
    const k = addDays(dateKey(start), i);
    return { key: k, done: keys.has(k), today: k === dateKey() };
  });
}

/** Sequência de semanas seguidas com pelo menos 1 treino */
export function weekStreak() {
  const sessions = getState().sessions;
  if (!sessions.length) return 0;
  const weeks = new Set(sessions.map((s) => dateKey(weekStart(new Date(s.date)))));
  let streak = 0;
  let w = weekStart();
  if (!weeks.has(dateKey(w))) w.setDate(w.getDate() - 7); // semana atual ainda pode estar em andamento
  while (weeks.has(dateKey(w))) { streak++; w.setDate(w.getDate() - 7); }
  return streak;
}

export function dayFood(key = dateKey()) {
  const s = getState();
  const items = s.foodLog[key] || [];
  const tot = items.reduce((t, it) => ({ kcal: t.kcal + it.kcal, p: t.p + it.p, c: t.c + it.c, f: t.f + it.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  return { items, tot };
}

export function makeFoodEntry(foodId, grams, meal) {
  const food = findFood(foodId, getState().customFoods);
  if (!food) return null;
  return { id: Math.random().toString(36).slice(2, 10), foodId, name: food.name, grams, meal, ...macrosFor(food, grams) };
}

/** Medidas em ordem de data; calcula o % de gordura quando há pescoço + cintura (+ quadril) */
export function sortedMeasurements() {
  const p = getState().profile;
  return [...getState().measurements]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((m) => {
      if (m.bodyFat != null || !p) return m;
      const bf = navyBodyFat({ sex: p.sex, height: p.height, neck: m.neck, waist: m.waist, hip: m.hip });
      return bf ? { ...m, bodyFat: bf, bfAuto: true } : m;
    });
}

/** Atualiza o peso do perfil com a medida mais recente (faz as metas se adaptarem) */
export function syncProfileWeight(s) {
  const withW = [...s.measurements].filter((m) => m.weight).sort((a, b) => a.date.localeCompare(b.date));
  if (s.profile && withW.length) s.profile.weight = withW[withW.length - 1].weight;
}
