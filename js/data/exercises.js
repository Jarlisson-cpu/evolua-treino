// Biblioteca de exercícios
// kind: 'peso' (kg x reps) | 'corpo' (peso corporal, kg extra opcional) | 'tempo' (segundos) | 'cardio' (minutos)
// c: true = exercício composto (multiarticular)

export const GROUPS = {
  peito: 'Peito', costas: 'Costas', ombros: 'Ombros', biceps: 'Bíceps', triceps: 'Tríceps',
  quadriceps: 'Quadríceps', posterior: 'Posterior', gluteos: 'Glúteos', panturrilha: 'Panturrilha',
  abdomen: 'Abdômen', cardio: 'Cardio',
};

const L = [
  // Peito
  ['supino-reto-barra', 'Supino reto com barra', 'peito', 'peso', 1, 'Escápulas retraídas, desça a barra até a linha do peito.'],
  ['supino-reto-halter', 'Supino reto com halteres', 'peito', 'peso', 1, 'Maior amplitude que a barra; controle a descida.'],
  ['supino-inclinado-halter', 'Supino inclinado com halteres', 'peito', 'peso', 1, 'Banco a 30–45°. Foco na parte superior do peito.'],
  ['supino-inclinado-barra', 'Supino inclinado com barra', 'peito', 'peso', 1, 'Banco a 30–45°, cotovelos levemente fechados.'],
  ['supino-maquina', 'Supino máquina', 'peito', 'peso', 1, 'Bom para iniciantes e para levar à falha com segurança.'],
  ['crucifixo-halter', 'Crucifixo com halteres', 'peito', 'peso', 0, 'Cotovelos levemente flexionados, alongue o peito.'],
  ['crossover', 'Crossover na polia', 'peito', 'peso', 0, 'Junte as mãos à frente e contraia o peito no final.'],
  ['peck-deck', 'Voador (peck deck)', 'peito', 'peso', 0, 'Movimento controlado, sem trancos.'],
  ['flexao', 'Flexão de braço', 'peito', 'corpo', 1, 'Corpo alinhado, peito quase encostando no chão.'],
  // Costas
  ['puxada-frente', 'Puxada frontal', 'costas', 'peso', 1, 'Puxe a barra até o peito levando os cotovelos para baixo.'],
  ['barra-fixa', 'Barra fixa', 'costas', 'corpo', 1, 'Pegada pronada, suba até o queixo passar a barra.'],
  ['remada-curvada', 'Remada curvada com barra', 'costas', 'peso', 1, 'Tronco inclinado ~45°, coluna neutra.'],
  ['remada-unilateral', 'Remada unilateral com halter', 'costas', 'peso', 1, 'Apoie no banco e puxe o halter em direção ao quadril.'],
  ['remada-baixa', 'Remada baixa (polia)', 'costas', 'peso', 1, 'Peito aberto, puxe até o abdômen.'],
  ['remada-maquina', 'Remada máquina', 'costas', 'peso', 1, 'Segure 1s na contração.'],
  ['pulldown', 'Pulldown braços estendidos', 'costas', 'peso', 0, 'Braços quase retos, foco no latíssimo.'],
  ['levantamento-terra', 'Levantamento terra', 'costas', 'peso', 1, 'Barra rente às pernas, coluna neutra o tempo todo.'],
  // Ombros
  ['desenvolvimento-halter', 'Desenvolvimento com halteres', 'ombros', 'peso', 1, 'Sentado, empurre os halteres acima da cabeça.'],
  ['desenvolvimento-barra', 'Desenvolvimento militar', 'ombros', 'peso', 1, 'Em pé, abdômen e glúteos contraídos.'],
  ['elevacao-lateral', 'Elevação lateral', 'ombros', 'peso', 0, 'Suba até a linha do ombro, cotovelos à frente.'],
  ['elevacao-frontal', 'Elevação frontal', 'ombros', 'peso', 0, 'Suba até a altura dos olhos, sem balançar.'],
  ['crucifixo-inverso', 'Crucifixo inverso', 'ombros', 'peso', 0, 'Foco no deltoide posterior.'],
  ['face-pull', 'Face pull', 'ombros', 'peso', 0, 'Corda na altura do rosto, abra os cotovelos.'],
  ['encolhimento', 'Encolhimento (trapézio)', 'ombros', 'peso', 0, 'Suba os ombros em direção às orelhas.'],
  // Bíceps
  ['rosca-direta', 'Rosca direta com barra', 'biceps', 'peso', 0, 'Cotovelos fixos ao lado do corpo.'],
  ['rosca-alternada', 'Rosca alternada', 'biceps', 'peso', 0, 'Gire o punho (supinação) na subida.'],
  ['rosca-martelo', 'Rosca martelo', 'biceps', 'peso', 0, 'Pegada neutra, trabalha também o antebraço.'],
  ['rosca-scott', 'Rosca Scott', 'biceps', 'peso', 0, 'Desça sem estender totalmente o cotovelo.'],
  ['rosca-polia', 'Rosca na polia', 'biceps', 'peso', 0, 'Tensão constante durante todo o movimento.'],
  // Tríceps
  ['triceps-corda', 'Tríceps corda (polia)', 'triceps', 'peso', 0, 'Abra a corda no final do movimento.'],
  ['triceps-testa', 'Tríceps testa', 'triceps', 'peso', 0, 'Cotovelos apontados para cima, sem abrir.'],
  ['triceps-frances', 'Tríceps francês', 'triceps', 'peso', 0, 'Halter atrás da cabeça, cotovelos fechados.'],
  ['mergulho', 'Mergulho nas paralelas', 'triceps', 'corpo', 1, 'Tronco reto para focar no tríceps.'],
  ['supino-fechado', 'Supino fechado', 'triceps', 'peso', 1, 'Mãos na largura dos ombros.'],
  // Pernas
  ['agachamento-livre', 'Agachamento livre', 'quadriceps', 'peso', 1, 'Joelhos alinhados com os pés, desça até pelo menos 90°.'],
  ['agachamento-goblet', 'Agachamento goblet', 'quadriceps', 'peso', 1, 'Halter junto ao peito, ótimo para aprender o movimento.'],
  ['leg-press', 'Leg press 45°', 'quadriceps', 'peso', 1, 'Não tire o quadril do banco nem trave os joelhos.'],
  ['hack', 'Agachamento hack', 'quadriceps', 'peso', 1, 'Pés mais baixos = mais quadríceps.'],
  ['cadeira-extensora', 'Cadeira extensora', 'quadriceps', 'peso', 0, 'Segure 1s no topo.'],
  ['afundo', 'Afundo com halteres', 'quadriceps', 'peso', 1, 'Passo largo, joelho de trás quase no chão.'],
  ['agachamento-bulgaro', 'Agachamento búlgaro', 'quadriceps', 'peso', 1, 'Pé de trás apoiado no banco.'],
  ['stiff', 'Stiff', 'posterior', 'peso', 1, 'Quadril para trás, barra rente às pernas.'],
  ['mesa-flexora', 'Mesa flexora', 'posterior', 'peso', 0, 'Quadril colado no banco.'],
  ['cadeira-flexora', 'Cadeira flexora', 'posterior', 'peso', 0, 'Controle a volta do movimento.'],
  ['elevacao-pelvica', 'Elevação pélvica (hip thrust)', 'gluteos', 'peso', 1, 'Contraia forte os glúteos no topo.'],
  ['abdutora', 'Cadeira abdutora', 'gluteos', 'peso', 0, 'Tronco levemente inclinado à frente.'],
  ['gluteo-polia', 'Glúteo na polia (coice)', 'gluteos', 'peso', 0, 'Estenda o quadril sem arquear a lombar.'],
  ['panturrilha-pe', 'Panturrilha em pé', 'panturrilha', 'peso', 0, 'Amplitude total: alongue embaixo, segure em cima.'],
  ['panturrilha-sentado', 'Panturrilha sentado', 'panturrilha', 'peso', 0, 'Foco no sóleo.'],
  // Abdômen
  ['prancha', 'Prancha', 'abdomen', 'tempo', 0, 'Corpo alinhado, abdômen e glúteos contraídos.'],
  ['abdominal-crunch', 'Abdominal crunch', 'abdomen', 'corpo', 0, 'Suba só até tirar as escápulas do chão.'],
  ['elevacao-pernas', 'Elevação de pernas', 'abdomen', 'corpo', 0, 'Sem balançar; lombar no chão.'],
  ['abdominal-polia', 'Abdominal na polia', 'abdomen', 'peso', 0, 'Flexione o tronco, não puxe com os braços.'],
  // Cardio
  ['esteira', 'Esteira (caminhada/corrida)', 'cardio', 'cardio', 0, 'Mantenha um ritmo em que ainda consiga falar.'],
  ['bike', 'Bicicleta ergométrica', 'cardio', 'cardio', 0, 'Boa opção de baixo impacto.'],
  ['eliptico', 'Elíptico', 'cardio', 'cardio', 0, 'Baixo impacto nas articulações.'],
  ['hiit', 'HIIT (tiros)', 'cardio', 'cardio', 0, '30s forte / 60s leve. Ótimo para queimar gordura.'],
];

export const EXERCISES = Object.fromEntries(
  L.map(([id, name, group, kind, c, tip]) => [id, { id, name, group, kind, compound: !!c, tip }])
);

export const exerciseList = () => Object.values(EXERCISES);

export function getExercise(id) {
  return EXERCISES[id] || { id, name: id, group: 'outros', kind: 'peso', compound: false, tip: '' };
}
