// Armazenamento local do app (salvo no próprio aparelho via localStorage)
const KEY = 'evolua:v1';

export const defaultState = () => ({
  version: 1,
  profile: null,        // dados do usuário (onboarding)
  plan: null,           // plano de treino atual
  sessions: [],         // treinos concluídos
  activeSession: null,  // treino em andamento
  measurements: [],     // peso e medidas corporais
  foodLog: {},          // { 'AAAA-MM-DD': [itens] }
  water: {},            // { 'AAAA-MM-DD': ml }
  customFoods: [],      // alimentos criados pelo usuário
  mealPlanSeed: 1,      // variação do cardápio sugerido
  settings: { restDefault: 90, sound: true, motion: 'on' },
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

let state = load();
const listeners = new Set();

export const getState = () => state;

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Falha ao salvar', e);
  }
}

/** Altera o estado: update(s => { s.x = 1 }) */
export function update(fn) {
  fn(state);
  save();
  listeners.forEach((l) => l(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function exportData() {
  return JSON.stringify({ app: 'evolua', exportedAt: new Date().toISOString(), data: state }, null, 2);
}

export function importData(text) {
  const parsed = JSON.parse(text);
  const data = parsed.data || parsed;
  if (!data || typeof data !== 'object' || !('sessions' in data)) {
    throw new Error('Arquivo de backup inválido');
  }
  state = { ...defaultState(), ...data };
  save();
  listeners.forEach((l) => l(state));
}

export function resetAll() {
  state = defaultState();
  save();
  listeners.forEach((l) => l(state));
}
