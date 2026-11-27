// Tabela de alimentos (valores por 100 g, aproximados da tabela TACO)
// [id, nome, kcal, proteína, carboidrato, gordura, categoria, vegetariano?, porções [rótulo, gramas][]]

const F = [
  // Carboidratos
  ['arroz-branco', 'Arroz branco cozido', 128, 2.5, 28.1, 0.2, 'Carboidratos', 1, [['colher de sopa', 25], ['escumadeira', 90]]],
  ['arroz-integral', 'Arroz integral cozido', 124, 2.6, 25.8, 1.0, 'Carboidratos', 1, [['colher de sopa', 25], ['escumadeira', 90]]],
  ['feijao-carioca', 'Feijão carioca cozido', 76, 4.8, 13.6, 0.5, 'Carboidratos', 1, [['concha', 80]]],
  ['feijao-preto', 'Feijão preto cozido', 77, 4.5, 14.0, 0.5, 'Carboidratos', 1, [['concha', 80]]],
  ['batata-doce', 'Batata doce cozida', 77, 0.6, 18.4, 0.1, 'Carboidratos', 1, [['unidade média', 150]]],
  ['batata-inglesa', 'Batata inglesa cozida', 52, 1.2, 11.9, 0.0, 'Carboidratos', 1, [['unidade média', 130]]],
  ['mandioca', 'Mandioca (aipim) cozida', 125, 0.6, 30.1, 0.3, 'Carboidratos', 1, [['pedaço', 100]]],
  ['macarrao', 'Macarrão cozido', 157, 5.8, 30.9, 0.9, 'Carboidratos', 1, [['pegador', 110]]],
  ['pao-frances', 'Pão francês', 300, 8.0, 58.6, 3.1, 'Carboidratos', 1, [['unidade', 50]]],
  ['pao-integral', 'Pão de forma integral', 253, 9.4, 49.9, 3.7, 'Carboidratos', 1, [['fatia', 25]]],
  ['tapioca', 'Tapioca (goma hidratada)', 240, 0.0, 60.0, 0.0, 'Carboidratos', 1, [['tapioca média', 60]]],
  ['cuscuz', 'Cuscuz de milho cozido', 113, 2.2, 25.3, 0.7, 'Carboidratos', 1, [['fatia', 100]]],
  ['aveia', 'Aveia em flocos', 394, 13.9, 66.6, 8.5, 'Carboidratos', 1, [['colher de sopa', 15]]],
  ['granola', 'Granola', 420, 10.0, 66.0, 13.0, 'Carboidratos', 1, [['colher de sopa', 15]]],
  ['milho', 'Milho verde cozido', 98, 3.2, 17.1, 2.4, 'Carboidratos', 1, [['colher de sopa', 20]]],
  ['lentilha', 'Lentilha cozida', 93, 6.3, 16.3, 0.5, 'Carboidratos', 1, [['concha', 80]]],
  ['grao-de-bico', 'Grão-de-bico cozido', 164, 8.9, 27.4, 2.6, 'Carboidratos', 1, [['concha', 80]]],
  ['mel', 'Mel', 309, 0.0, 84.0, 0.0, 'Carboidratos', 1, [['colher de sopa', 20]]],
  // Proteínas
  ['frango', 'Peito de frango grelhado', 159, 32.0, 0.0, 2.5, 'Proteínas', 0, [['filé médio', 120]]],
  ['patinho', 'Patinho moído refogado', 219, 35.9, 0.0, 7.3, 'Proteínas', 0, [['colher de sopa', 25]]],
  ['alcatra', 'Alcatra grelhada', 241, 31.9, 0.0, 11.6, 'Proteínas', 0, [['bife médio', 120]]],
  ['carne-moida', 'Carne moída (acém) refogada', 212, 26.7, 0.0, 10.9, 'Proteínas', 0, [['colher de sopa', 25]]],
  ['lombo', 'Lombo de porco assado', 210, 32.0, 0.0, 8.0, 'Proteínas', 0, [['fatia', 80]]],
  ['tilapia', 'Tilápia grelhada', 128, 26.0, 0.0, 2.7, 'Proteínas', 0, [['filé', 120]]],
  ['salmao', 'Salmão grelhado', 229, 26.0, 0.0, 14.0, 'Proteínas', 0, [['posta', 120]]],
  ['atum', 'Atum em lata (em água)', 116, 26.0, 0.0, 1.0, 'Proteínas', 0, [['lata drenada', 120]]],
  ['sardinha', 'Sardinha em lata (óleo, drenada)', 208, 24.6, 0.0, 11.5, 'Proteínas', 0, [['lata drenada', 85]]],
  ['ovo', 'Ovo inteiro cozido', 146, 13.3, 0.6, 9.5, 'Proteínas', 1, [['unidade', 50]]],
  ['ovo-mexido', 'Ovo mexido', 170, 12.0, 1.0, 13.0, 'Proteínas', 1, [['unidade', 55]]],
  ['clara', 'Clara de ovo', 52, 11.0, 0.7, 0.2, 'Proteínas', 1, [['unidade', 33]]],
  ['whey', 'Whey protein', 400, 80.0, 8.0, 6.0, 'Proteínas', 1, [['scoop', 30]]],
  ['tofu', 'Tofu', 76, 8.0, 1.9, 4.8, 'Proteínas', 1, [['fatia', 50]]],
  ['proteina-soja', 'Proteína de soja (PTS) hidratada', 120, 17.0, 10.0, 0.5, 'Proteínas', 1, [['colher de sopa', 25]]],
  // Laticínios
  ['leite-desnatado', 'Leite desnatado', 35, 3.4, 4.9, 0.1, 'Laticínios', 1, [['copo', 240]]],
  ['leite-integral', 'Leite integral', 61, 3.2, 4.7, 3.3, 'Laticínios', 1, [['copo', 240]]],
  ['iogurte-natural', 'Iogurte natural desnatado', 41, 3.8, 5.8, 0.3, 'Laticínios', 1, [['pote', 170]]],
  ['iogurte-grego', 'Iogurte grego zero', 60, 9.0, 5.0, 0.0, 'Laticínios', 1, [['pote', 100]]],
  ['queijo-minas', 'Queijo minas frescal', 264, 17.4, 3.2, 20.2, 'Laticínios', 1, [['fatia', 30]]],
  ['queijo-cottage', 'Queijo cottage', 98, 11.0, 3.4, 4.3, 'Laticínios', 1, [['colher de sopa', 30]]],
  ['mussarela', 'Queijo mussarela', 330, 22.6, 3.0, 25.2, 'Laticínios', 1, [['fatia', 20]]],
  ['requeijao-light', 'Requeijão light', 180, 11.0, 3.0, 14.0, 'Laticínios', 1, [['colher de sopa', 30]]],
  // Gorduras boas
  ['azeite', 'Azeite de oliva', 884, 0.0, 0.0, 100.0, 'Gorduras', 1, [['colher de sopa', 13], ['fio', 5]]],
  ['pasta-amendoim', 'Pasta de amendoim', 588, 25.0, 20.0, 50.0, 'Gorduras', 1, [['colher de sopa', 15]]],
  ['castanha-para', 'Castanha-do-pará', 643, 14.5, 15.1, 63.5, 'Gorduras', 1, [['unidade', 4]]],
  ['castanha-caju', 'Castanha de caju', 570, 18.5, 29.1, 46.3, 'Gorduras', 1, [['punhado', 20]]],
  ['amendoim', 'Amendoim torrado', 606, 22.5, 18.7, 54.0, 'Gorduras', 1, [['punhado', 25]]],
  ['abacate', 'Abacate', 96, 1.2, 6.0, 8.4, 'Gorduras', 1, [['colher de sopa', 30]]],
  ['chia', 'Chia', 486, 16.5, 42.1, 30.7, 'Gorduras', 1, [['colher de sopa', 12]]],
  // Frutas
  ['banana', 'Banana prata', 98, 1.3, 26.0, 0.1, 'Frutas', 1, [['unidade', 70]]],
  ['maca', 'Maçã', 56, 0.3, 15.2, 0.0, 'Frutas', 1, [['unidade', 130]]],
  ['mamao', 'Mamão papaia', 40, 0.5, 10.4, 0.1, 'Frutas', 1, [['meia unidade', 150]]],
  ['morango', 'Morango', 30, 0.9, 6.8, 0.3, 'Frutas', 1, [['xícara', 150]]],
  ['laranja', 'Laranja', 37, 0.9, 8.9, 0.1, 'Frutas', 1, [['unidade', 150]]],
  ['manga', 'Manga', 64, 0.4, 16.7, 0.3, 'Frutas', 1, [['fatia', 100]]],
  ['abacaxi', 'Abacaxi', 48, 0.9, 12.3, 0.1, 'Frutas', 1, [['fatia', 75]]],
  ['melancia', 'Melancia', 33, 0.9, 8.1, 0.0, 'Frutas', 1, [['fatia', 200]]],
  ['uva', 'Uva', 53, 0.7, 13.6, 0.2, 'Frutas', 1, [['cacho pequeno', 100]]],
  // Vegetais
  ['salada', 'Salada verde (alface, tomate, pepino)', 15, 1.0, 3.0, 0.2, 'Vegetais', 1, [['prato raso', 100]]],
  ['brocolis', 'Brócolis cozido', 25, 2.1, 4.4, 0.5, 'Vegetais', 1, [['xícara', 90]]],
  ['cenoura', 'Cenoura crua', 34, 1.3, 7.7, 0.2, 'Vegetais', 1, [['unidade média', 80]]],
  ['legumes', 'Legumes cozidos (abobrinha, chuchu, vagem)', 25, 1.2, 5.0, 0.2, 'Vegetais', 1, [['xícara', 100]]],
  ['tomate', 'Tomate', 15, 1.1, 3.1, 0.2, 'Vegetais', 1, [['unidade', 100]]],
  // Outros
  ['chocolate-70', 'Chocolate 70% cacau', 580, 8.0, 36.0, 43.0, 'Outros', 1, [['quadradinho', 5]]],
  ['cafe-leite', 'Café com leite (sem açúcar)', 30, 1.7, 2.5, 1.6, 'Outros', 1, [['xícara', 200]]],
  ['suco-laranja', 'Suco de laranja natural', 45, 0.7, 10.4, 0.1, 'Outros', 1, [['copo', 240]]],
];

export const FOODS = Object.fromEntries(
  F.map(([id, name, kcal, p, c, f, cat, veg, portions]) => [
    id,
    { id, name, kcal, p, c, f, cat, veg: !!veg, portions: portions.map(([label, g]) => ({ label, g })) },
  ])
);

export const CATEGORIES = ['Carboidratos', 'Proteínas', 'Laticínios', 'Gorduras', 'Frutas', 'Vegetais', 'Outros'];

/** Macros de uma quantidade em gramas */
export function macrosFor(food, grams) {
  const k = grams / 100;
  return {
    kcal: Math.round(food.kcal * k),
    p: Math.round(food.p * k * 10) / 10,
    c: Math.round(food.c * k * 10) / 10,
    f: Math.round(food.f * k * 10) / 10,
  };
}

export function findFood(id, customFoods = []) {
  return FOODS[id] || customFoods.find((x) => x.id === id) || null;
}
