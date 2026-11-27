// Gerador automático de plano de treino conforme objetivo, nível e dias por semana
import { getExercise } from './exercises.js';
import { uid } from '../utils.js';

const T = {
  fullA: { name: 'Corpo inteiro A', focus: 'Corpo inteiro', ex: ['agachamento-livre', 'supino-reto-barra', 'remada-curvada', 'desenvolvimento-halter', 'stiff', 'rosca-direta', 'triceps-corda', 'prancha'] },
  fullB: { name: 'Corpo inteiro B', focus: 'Corpo inteiro', ex: ['leg-press', 'supino-inclinado-halter', 'puxada-frente', 'elevacao-lateral', 'mesa-flexora', 'rosca-martelo', 'triceps-frances', 'abdominal-crunch'] },
  fullC: { name: 'Corpo inteiro C', focus: 'Corpo inteiro', ex: ['agachamento-goblet', 'supino-reto-halter', 'remada-baixa', 'desenvolvimento-barra', 'elevacao-pelvica', 'rosca-alternada', 'mergulho', 'elevacao-pernas'] },
  push: { name: 'Empurrar', focus: 'Peito, ombros e tríceps', ex: ['supino-reto-barra', 'supino-inclinado-halter', 'desenvolvimento-halter', 'elevacao-lateral', 'crossover', 'triceps-corda', 'triceps-frances'] },
  pull: { name: 'Puxar', focus: 'Costas, bíceps e trapézio', ex: ['puxada-frente', 'remada-curvada', 'remada-unilateral', 'remada-baixa', 'face-pull', 'rosca-direta', 'rosca-martelo'] },
  legs: { name: 'Pernas', focus: 'Pernas, glúteos e abdômen', ex: ['agachamento-livre', 'leg-press', 'stiff', 'cadeira-extensora', 'mesa-flexora', 'elevacao-pelvica', 'panturrilha-pe', 'prancha'] },
  upperA: { name: 'Superiores A', focus: 'Peito, costas, ombros e braços', ex: ['supino-reto-barra', 'remada-curvada', 'desenvolvimento-barra', 'puxada-frente', 'rosca-direta', 'triceps-testa', 'elevacao-lateral'] },
  lowerA: { name: 'Inferiores A', focus: 'Quadríceps, posterior e abdômen', ex: ['agachamento-livre', 'stiff', 'leg-press', 'mesa-flexora', 'panturrilha-pe', 'prancha', 'abdominal-crunch'] },
  upperB: { name: 'Superiores B', focus: 'Peito, costas, ombros e braços', ex: ['supino-inclinado-halter', 'remada-baixa', 'desenvolvimento-halter', 'barra-fixa', 'rosca-martelo', 'triceps-corda', 'face-pull'] },
  lowerB: { name: 'Inferiores B', focus: 'Glúteos, posterior e quadríceps', ex: ['levantamento-terra', 'agachamento-bulgaro', 'cadeira-extensora', 'cadeira-flexora', 'elevacao-pelvica', 'panturrilha-sentado', 'elevacao-pernas'] },
  peito: { name: 'Peito', focus: 'Peito e abdômen', ex: ['supino-reto-barra', 'supino-inclinado-halter', 'crucifixo-halter', 'crossover', 'peck-deck', 'flexao', 'abdominal-crunch'] },
  costas: { name: 'Costas', focus: 'Costas', ex: ['puxada-frente', 'remada-curvada', 'remada-unilateral', 'remada-baixa', 'pulldown', 'levantamento-terra', 'elevacao-pernas'] },
  pernas: { name: 'Pernas', focus: 'Pernas completas', ex: ['agachamento-livre', 'leg-press', 'cadeira-extensora', 'stiff', 'mesa-flexora', 'elevacao-pelvica', 'panturrilha-pe'] },
  ombros: { name: 'Ombros', focus: 'Ombros e trapézio', ex: ['desenvolvimento-halter', 'elevacao-lateral', 'elevacao-frontal', 'crucifixo-inverso', 'face-pull', 'encolhimento', 'prancha'] },
  bracos: { name: 'Braços', focus: 'Bíceps e tríceps', ex: ['rosca-direta', 'triceps-corda', 'rosca-alternada', 'triceps-frances', 'rosca-martelo', 'triceps-testa', 'abdominal-polia'] },
};

const SPLITS = {
  2: () => ['fullA', 'fullB'],
  3: (lvl) => (lvl === 'iniciante' ? ['fullA', 'fullB', 'fullC'] : ['push', 'pull', 'legs']),
  4: () => ['upperA', 'lowerA', 'upperB', 'lowerB'],
  5: () => ['peito', 'costas', 'pernas', 'ombros', 'bracos'],
  6: () => ['push', 'pull', 'legs', 'push', 'pull', 'legs'],
};

const SPLIT_NAMES = {
  2: 'Full Body (2x)', 3: { iniciante: 'Full Body (3x)', other: 'Push / Pull / Legs' },
  4: 'Superiores / Inferiores', 5: 'ABCDE', 6: 'Push / Pull / Legs (2x)',
};

// Prescrição por objetivo
const PRESCRIPTION = {
  forca:       { comp: [4, '4-6', 150], iso: [3, '8-10', 90] },
  hipertrofia: { comp: [4, '8-10', 120], iso: [3, '10-12', 75] },
  definicao:   { comp: [3, '8-12', 90], iso: [3, '12-15', 60] },
  emagrecer:   { comp: [3, '10-12', 60], iso: [3, '12-15', 45] },
  manter:      { comp: [3, '8-12', 90], iso: [3, '10-15', 60] },
};

const COUNT = { iniciante: 5, intermediario: 6, avancado: 7 };

function prescribe(exId, goal, level, idx) {
  const ex = getExercise(exId);
  if (ex.kind === 'cardio') return { exId, sets: 1, reps: goal === 'emagrecer' ? '25' : '20', rest: 0 };
  if (ex.kind === 'tempo') return { exId, sets: 3, reps: level === 'iniciante' ? '30' : '45', rest: 45 };
  const p = PRESCRIPTION[goal] || PRESCRIPTION.manter;
  let [sets, reps, rest] = ex.compound ? p.comp : p.iso;
  if (level === 'iniciante') sets = Math.min(sets, 3);
  if (level === 'avancado' && idx < 2) sets += 1;
  if (ex.kind === 'corpo' && goal !== 'forca') reps = '8-15';
  return { exId, sets, reps, rest };
}

export function generatePlan(profile) {
  const days = Math.min(6, Math.max(2, Number(profile.daysPerWeek) || 3));
  const level = profile.level || 'iniciante';
  const goal = profile.goal || 'manter';
  const keys = SPLITS[days](level);
  const letters = 'ABCDEF';
  const cardio = goal === 'emagrecer' || goal === 'definicao';

  const planDays = keys.map((k, i) => {
    const t = T[k];
    const ids = t.ex.slice(0, COUNT[level] || 6);
    const exercises = ids.map((id, idx) => prescribe(id, goal, level, idx));
    if (cardio) {
      const cid = level === 'iniciante' ? 'esteira' : i % 2 ? 'bike' : 'hiit';
      exercises.push(prescribe(cid, goal, level, 99));
    }
    return { id: uid(), name: `Treino ${letters[i]} — ${t.name}`, focus: t.focus, exercises };
  });

  const sn = SPLIT_NAMES[days];
  return {
    id: uid(),
    name: typeof sn === 'string' ? sn : level === 'iniciante' ? sn.iniciante : sn.other,
    createdAt: new Date().toISOString(),
    days: planDays,
  };
}
