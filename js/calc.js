// Cálculos de nutrição e treino

export const GOALS = {
  emagrecer:  { label: 'Emagrecer',        desc: 'Perder gordura mantendo músculos', kcalFactor: -0.20, protein: 2.2, emoji: '🔥' },
  definicao:  { label: 'Definir',          desc: 'Recomposição: menos gordura, mais músculo', kcalFactor: -0.10, protein: 2.2, emoji: '✂️' },
  hipertrofia:{ label: 'Ganhar massa',     desc: 'Hipertrofia e aumento de peso', kcalFactor: 0.12, protein: 2.0, emoji: '💪' },
  forca:      { label: 'Ganhar força',     desc: 'Cargas maiores, poucas repetições', kcalFactor: 0.08, protein: 2.0, emoji: '🏋️' },
  manter:     { label: 'Saúde e manter',   desc: 'Condicionamento e manutenção do peso', kcalFactor: 0, protein: 1.6, emoji: '❤️' },
};

export const ACTIVITY = {
  sedentario: { label: 'Sedentário', desc: 'Trabalho sentado, pouco movimento', factor: 1.2 },
  leve:       { label: 'Levemente ativo', desc: 'Caminha um pouco no dia a dia', factor: 1.375 },
  moderado:   { label: 'Moderado', desc: 'Em pé boa parte do dia', factor: 1.55 },
  intenso:    { label: 'Muito ativo', desc: 'Trabalho físico pesado', factor: 1.725 },
};

export const LEVELS = {
  iniciante:     { label: 'Iniciante', desc: 'Menos de 6 meses de treino' },
  intermediario: { label: 'Intermediário', desc: '6 meses a 2 anos' },
  avancado:      { label: 'Avançado', desc: 'Mais de 2 anos treinando' },
};

/** Taxa metabólica basal — Mifflin-St Jeor */
export function bmr({ sex, weight, height, age }) {
  return 10 * weight + 6.25 * height - 5 * age + (sex === 'M' ? 5 : -161);
}

/** Bônus de gasto pelo treino (aprox. 40 kcal/dia por dia de treino semanal) */
export function tdee(p) {
  const base = bmr(p) * (ACTIVITY[p.activity]?.factor || 1.375);
  return base + (p.daysPerWeek || 3) * 40;
}

export function targets(p) {
  if (!p) return null;
  const goal = GOALS[p.goal] || GOALS.manter;
  const maintenance = tdee(p);
  let kcal = maintenance * (1 + goal.kcalFactor);
  const floor = p.sex === 'M' ? 1500 : 1200;
  kcal = Math.max(kcal, floor);
  kcal = Math.round(kcal / 10) * 10;

  // Com IMC acima de 27 usamos o "peso ajustado" para não superestimar proteína/gordura
  const h = p.height / 100;
  const bmi = p.weight / (h * h);
  const refW = bmi > 27 ? 25 * h * h + 0.25 * (p.weight - 25 * h * h) : p.weight;
  const protein = Math.round(goal.protein * refW);
  let fat = Math.round(Math.max(0.8 * refW, (kcal * 0.22) / 9));
  let carbs = Math.round((kcal - protein * 4 - fat * 9) / 4);
  if (carbs < 50) {
    carbs = 50;
    fat = Math.max(30, Math.round((kcal - protein * 4 - carbs * 4) / 9));
  }
  const water = Math.round((p.weight * 35 + 500) / 50) * 50; // ml
  return {
    bmr: Math.round(bmr(p)),
    tdee: Math.round(maintenance),
    kcal, protein, carbs, fat, water,
  };
}

export function imc(weight, heightCm) {
  const h = heightCm / 100;
  const v = weight / (h * h);
  let label = 'Peso normal', tone = 'good';
  if (v < 18.5) { label = 'Abaixo do peso'; tone = 'warn'; }
  else if (v >= 30) { label = 'Obesidade'; tone = 'bad'; }
  else if (v >= 25) { label = 'Sobrepeso'; tone = 'warn'; }
  return { value: v, label, tone };
}

/** % de gordura — método da Marinha dos EUA (medidas em cm) */
export function navyBodyFat({ sex, height, neck, waist, hip }) {
  if (!height || !neck || !waist) return null;
  let bf;
  if (sex === 'M') {
    if (waist - neck <= 0) return null;
    bf = 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
  } else {
    if (!hip || waist + hip - neck <= 0) return null;
    bf = 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(height)) - 450;
  }
  if (!isFinite(bf) || bf < 2 || bf > 70) return null;
  return Math.round(bf * 10) / 10;
}

/** 1RM estimado — fórmula de Epley */
export function oneRM(kg, reps) {
  kg = Number(kg); reps = Number(reps);
  if (!kg || !reps) return 0;
  if (reps === 1) return kg;
  return kg * (1 + reps / 30);
}

export function ageFrom(birth) {
  const b = new Date(birth);
  const now = new Date();
  let a = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) a--;
  return a;
}
