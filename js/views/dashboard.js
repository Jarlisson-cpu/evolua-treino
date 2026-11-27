// Tela inicial: resumo do dia
import { getState, update } from '../store.js';
import { targets, GOALS, imc } from '../calc.js';
import { icons, ring, progressBar, bindActions, toast, brand, dayTheme, dayArt, dayLetter, confetti } from '../ui.js';
import { sparkline } from '../charts.js';
import { esc, dateKey, fmtDate, fmtNum } from '../utils.js';
import { nextPlanDay, weekTrainedDays, weekStreak, dayFood, sortedMeasurements } from '../domain.js';
import { startSession } from './sessao.js';
import { openMeasurementSheet } from './evolucao.js';
import { go } from '../app.js';

const TIPS = [
  'Progressão de carga é o que gera resultado: tente aumentar 1 repetição ou um pouco de peso a cada semana.',
  'Dormir 7–9 horas por noite é tão importante quanto o treino para ganhar músculo e perder gordura.',
  'Distribua a proteína ao longo do dia: 20–40 g por refeição é o ideal.',
  'Beba água antes, durante e depois do treino. Desidratação reduz sua força.',
  'Técnica antes de carga. Um movimento bem feito protege suas articulações.',
  'Consistência vence intensidade: treinar 3x por semana por um ano supera 6x por um mês.',
  'Pese-se sempre no mesmo horário, de preferência ao acordar, para comparar de forma justa.',
  'Aqueça com 1–2 séries leves antes do primeiro exercício pesado.',
  'Vegetais em todas as refeições ajudam na saciedade com poucas calorias.',
  'Registre seus treinos: o que é medido, melhora.',
];

const GOAL_TEXT = {
  emagrecer: 'Perder gordura',
  definicao: 'Definir e ganhar músculo',
  hipertrofia: 'Ganhar massa muscular',
  forca: 'Ficar mais forte',
  manter: 'Saúde e condicionamento',
};

function dayMinutes(d) {
  return Math.round(d.exercises.reduce((a, e) => a + (e.rest ? e.sets * (e.rest + 45) : Number(e.reps) * 60 || 0), 0) / 60);
}

export function render(root) {
  const st = getState();
  const p = st.profile;
  const t = targets(p);
  const today = dateKey();
  const { tot } = dayFood(today);
  const water = st.water[today] || 0;
  const next = nextPlanDay();
  const active = st.activeSession;
  const week = weekTrainedDays();
  const weekDone = week.filter((d) => d.done).length;
  const streak = weekStreak();
  const ms = sortedMeasurements().filter((m) => m.weight);
  const first = ms[0]?.weight, last = ms[ms.length - 1]?.weight ?? p.weight;
  const delta = first != null ? last - first : 0;
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const bmi = imc(last, p.height);
  const goal = GOALS[p.goal];

  // marcador do IMC na barra de zonas (escala de 15 a 40)
  const bmiPos = Math.max(2, Math.min(98, ((bmi.value - 15) / 25) * 100));
  const zoneColor = { good: 'var(--green)', warn: 'var(--carbs)', bad: 'var(--bad)' }[bmi.tone];

  // cards de treino: o próximo primeiro, depois os demais na ordem da rotação
  const days = st.plan?.days || [];
  const startIdx = Math.max(0, days.findIndex((d) => d.id === (active?.dayId || next?.id)));
  const ordered = days.map((_, i) => (startIdx + i) % days.length);

  const weeks12 = Math.min(12, Math.floor((Date.now() - new Date(p.createdAt || Date.now())) / (7 * 864e5)) + 1);

  root.innerHTML = `<div class="page">
    <div class="topbar"><span class="mobile-only">${brand()}</span><div class="desk-only"><h1>Olá, ${esc(p.name.split(' ')[0])} 👋</h1><div class="sub">${fmtDate(new Date(), { weekday: true })} · ${goal.emoji} ${goal.label}</div></div><a href="#/perfil" class="mobile-only avatar-ring" aria-label="Perfil"><span>${esc(p.name[0]?.toUpperCase() || '?')}</span></a></div>

    <div class="dash">
    <section class="hero-head d-hero">
      <div class="streaks"><i></i><i></i><i></i></div>
      <div class="hero-badge">${icons.crown}Mais forte<br/>que ontem</div>
      <h1 class="hero-title">Sem desculpas.<br/><span class="l2 grad-text">Só evolução.${icons.brush}</span></h1>
      <p class="hero-sub">Bora, ${esc(p.name.split(' ')[0])}! Registre seus treinos, bata suas metas e fique mais forte a cada dia.</p>
    </section>

    <section class="d-stats">
    <div class="stats-row">
      ${ring(tot.kcal / t.kcal, { size: 148, stroke: 13, icon: icons.fire, label: fmtNum(tot.kcal), sub: 'kcal hoje', sub2: `/ ${fmtNum(t.kcal)}`, colors: tot.kcal > t.kcal * 1.05 ? ['#ff4d5e', '#ff4d5e'] : ['#2f80ff', '#ff7a1a', '#ff4d1f'] })}
      <div class="mini-stats">
        <div class="mini-stat"><span class="ico-circle c-p">${icons.bolt}</span><div><div class="l">Proteína</div><div class="v num">${fmtNum(tot.p)}<small> / ${t.protein} g</small></div></div></div>
        <div class="mini-stat"><span class="ico-circle c-w">${icons.drop}</span><div><div class="l">Água</div><div class="v num">${(water / 1000).toFixed(1).replace('.', ',')}<small> / ${(t.water / 1000).toFixed(1).replace('.', ',')} L</small></div></div></div>
        <div class="mini-stat"><span class="ico-circle" style="color:var(--green)">${icons.dumbbell}</span><div><div class="l">Treinos semana</div><div class="v num">${weekDone}<small> / ${p.daysPerWeek}</small></div></div></div>
      </div>
    </div>

    <div class="grid-2 mt-lg">
      <button class="btn sm" data-action="water" style="height:44px">${icons.drop.replace('<svg', '<svg style="color:var(--water)"')} + 250 ml</button>
      <button class="btn sm" data-action="food" style="height:44px">${icons.plus} Refeição</button>
    </div>

    </section>

    <div class="card glow-blue zone-card mt d-weight">
      <div class="row between"><div class="row" style="gap:8px"><span class="c-o">${icons.scale.replace('<svg', '<svg width="22" height="22"')}</span><span class="eyebrow" style="color:var(--text)">Peso corporal</span></div>
        <button class="icon-btn sm" data-action="weigh" aria-label="Registrar peso">${icons.plus}</button></div>
      <div class="row between" style="align-items:flex-end;margin-top:10px">
        <div class="big num">${fmtNum(last, 1)}<small>kg</small></div>
        <div style="height:40px">${sparkline(ms.slice(-12).map((m) => m.weight), { w: 130, h: 40, color: 'var(--orange)' })}</div>
      </div>
      <div class="zone-bar"><i style="background:var(--blue)"></i><i style="background:var(--green)"></i><i style="background:var(--carbs)"></i><i style="background:var(--orange)"></i><i style="background:var(--bad)"></i><span class="mk" style="left:${bmiPos}%"></span></div>
      <div class="row between"><div><b style="text-transform:uppercase;font-style:italic;font-weight:900">IMC ${fmtNum(bmi.value, 1)}</b> <span class="small" style="color:${zoneColor}">${bmi.label}</span></div>
        <span class="xs muted">${delta === 0 ? 'Registre para acompanhar' : `${delta > 0 ? '+' : ''}${fmtNum(delta, 1)} kg desde o início`}</span></div>
    </div>

    <section class="d-workouts">
    <div class="section-title">
      <div><h2>Treino de hoje</h2><div class="sub">Supere seus limites. Construa seu futuro.</div></div>
      <a class="link row" style="gap:4px" href="#/treino">${icons.calendar.replace('<svg', '<svg width="16" height="16"')} ${fmtDate(new Date())}</a>
    </div>
    ${days.length ? `<div class="wo-scroll">${ordered.map((i, k) => {
      const d = days[i];
      const isActive = active && active.dayId === d.id;
      const isNext = !active && k === 0;
      const sets = d.exercises.reduce((a, e) => a + (e.sets || 1), 0);
      const intensity = sets >= 22 ? 'Alta' : sets >= 16 ? 'Moderada' : 'Leve';
      const name = d.name.replace(/^Treino\s+[A-Z]\s+—\s+/, '');
      return `<div class="wo-card ${dayTheme(i)}">
        ${isActive ? '<span class="tag">Em andamento</span>' : isNext ? '<span class="tag">Próximo</span>' : ''}
        <div class="wo-art"><span class="wo-letter">${dayLetter(d, i)}</span><span class="wo-icon">${dayArt(d)}</span></div>
        <div class="wo-body">
          <div class="wo-name">${esc(name)}</div>
          <div class="wo-meta"><span>${icons.clock} ${dayMinutes(d)} min</span><span>${icons.bars} ${intensity}</span></div>
          ${isActive
            ? `<button class="wo-btn" data-action="continue">${icons.play} Continuar</button>`
            : `<button class="wo-btn" data-start="${d.id}" ${active || !d.exercises.length ? 'disabled' : ''}>${icons.play} Iniciar</button>`}
        </div></div>`;
    }).join('')}</div>` : `<div class="card"><p class="muted">Você ainda não tem um plano de treino.</p><button class="btn primary" data-action="plan">Criar plano</button></div>`}

    </section>

    <a class="goal-banner d-goal" href="#/perfil">
      <span class="target">${icons.target}</span>
      <div class="grow"><div class="k">Seu objetivo · ${goal.emoji}</div><div class="t">${GOAL_TEXT[p.goal] || goal.label}</div>
        <div class="row" style="gap:10px;margin-top:6px"><div class="grow">${progressBar((weeks12 / 12) * 100)}</div><span class="xs muted num">${weeks12}/12 semanas</span></div></div>
      <span class="muted">${icons.right}</span>
    </a>

    <div class="card mt d-week">
      <div class="card-head"><h3 style="font-style:italic;text-transform:uppercase;font-weight:900">Esta semana</h3><span class="badge ${streak ? 'accent' : ''}">${icons.fire.replace('<svg', '<svg width="13" height="13"')} ${streak} ${streak === 1 ? 'semana' : 'semanas'} seguidas</span></div>
      <div class="week">${week.map((d, i) => `<div class="d">${'STQQSSD'[i]}<div class="dot ${d.done ? 'done' : ''} ${d.today && !d.done ? 'today' : ''}">${d.done ? '✓' : Number(d.key.slice(8))}</div></div>`).join('')}</div>
    </div>

    <div class="card mt d-tip" style="display:flex;gap:12px;align-items:flex-start">
      <span class="ico-circle" style="color:var(--carbs);width:38px;height:38px">${icons.info}</span><div><div class="eyebrow" style="color:var(--carbs)">Dica do dia</div><div class="small" style="margin-top:4px">${tip}</div></div>
    </div>
    </div>
  </div>`;

  bindActions(root, {
    continue: () => go('sessao'),
    plan: () => go('treino'),
    food: () => go('dieta'),
    water: () => {
      update((s) => { s.water[today] = (s.water[today] || 0) + 250; });
      const w = getState().water[today];
      toast(w >= t.water ? 'Meta de água batida! 💧🎉' : `💧 ${(w / 1000).toFixed(2).replace('.', ',')} L hoje`);
      render(root);
      if (w >= t.water && w - 250 < t.water) confetti();
    },
    weigh: () => openMeasurementSheet(() => render(root)),
  });
  root.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => { startSession(b.dataset.start); go('sessao'); }));
}
