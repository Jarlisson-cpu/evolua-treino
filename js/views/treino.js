// Plano de treino: visualizar e editar
import { getState, update } from '../store.js';
import { generatePlan } from '../data/programs.js';
import { GROUPS, exerciseList, getExercise } from '../data/exercises.js';
import { icons, openSheet, confirmSheet, toast, bindActions, dayTheme, dayLetter } from '../ui.js';
import { esc, uid, normalize } from '../utils.js';
import { nextPlanDay } from '../domain.js';
import { startSession } from './sessao.js';
import { go } from '../app.js';

export function prescriptionLabel(e) {
  const ex = getExercise(e.exId);
  if (ex.kind === 'cardio') return `${e.reps} min`;
  if (ex.kind === 'tempo') return `${e.sets} × ${e.reps}s`;
  return `${e.sets} × ${e.reps}`;
}

export function render(root) {
  const { plan, activeSession } = getState();
  const next = nextPlanDay();

  root.innerHTML = `<div class="page">
    <div class="topbar">
      <div><h1>Treino</h1><div class="sub">${plan ? esc(plan.name) : 'Sem plano'}</div></div>
      <button class="icon-btn" data-action="regen" aria-label="Gerar novo plano">${icons.refresh}</button>
    </div>
    ${activeSession ? `<div class="card hero mb"><div class="row between"><div><div class="eyebrow" style="color:var(--accent)">● Em andamento</div><b>${esc(activeSession.dayName)}</b></div><button class="btn sm primary" data-action="continue">Continuar</button></div></div>` : ''}
    <div class="days-grid">${(plan?.days || []).map((d, di) => `
      <div class="card day-card ${dayTheme(di)}">
        <span class="day-letter">${dayLetter(d, di)}</span>
        <div class="card-head" style="position:relative">
          <div class="grow"><h3>${esc(d.name)}</h3><div class="muted xs">${esc(d.focus || '')}</div></div>
          ${next?.id === d.id && !activeSession ? '<span class="tag" style="background:linear-gradient(135deg,var(--c1),var(--c2))">Próximo</span>' : ''}
        </div>
        ${d.exercises.map((e, i) => {
          const ex = getExercise(e.exId);
          return `<div class="row between" style="padding:7px 0;${i ? 'border-top:1px solid var(--border)' : ''}">
            <button class="grow" style="text-align:left" data-info="${e.exId}"><span class="small" style="font-weight:600">${esc(ex.name)}</span><div class="dim xs">${GROUPS[ex.group] || ''}${e.rest ? ` · descanso ${e.rest}s` : ''}</div></button>
            <span class="badge num">${prescriptionLabel(e)}</span></div>`;
        }).join('') || '<div class="muted small">Nenhum exercício. Toque em editar para adicionar.</div>'}
        <div class="grid-2 mt">
          <button class="btn sm ghost" data-edit="${d.id}">${icons.edit} Editar</button>
          <button class="btn sm primary" data-start="${d.id}" ${activeSession || !d.exercises.length ? 'disabled' : ''}>${icons.play} Iniciar</button>
        </div>
      </div>`).join('')}</div>
    <button class="btn ghost block" data-action="addDay">${icons.plus} Adicionar dia de treino</button>
  </div>`;

  bindActions(root, {
    continue: () => go('sessao'),
    regen: async () => {
      const ok = await confirmSheet({ title: 'Gerar novo plano?', text: 'Um novo plano será criado com base no seu perfil atual. Seu histórico de treinos é mantido.', ok: 'Gerar plano' });
      if (!ok) return;
      update((s) => { s.plan = generatePlan(s.profile); });
      toast('Novo plano gerado ✅');
      render(root);
    },
    addDay: () => {
      update((s) => {
        const n = s.plan.days.length;
        s.plan.days.push({ id: uid(), name: `Treino ${'ABCDEFGHIJ'[n] || n + 1}`, focus: 'Personalizado', exercises: [] });
      });
      const days = getState().plan.days;
      editDay(days[days.length - 1].id, () => render(root));
    },
  });
  root.querySelectorAll('[data-start]').forEach((b) => b.addEventListener('click', () => { startSession(b.dataset.start); go('sessao'); }));
  root.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => editDay(b.dataset.edit, () => render(root))));
  root.querySelectorAll('[data-info]').forEach((b) => b.addEventListener('click', () => showExerciseInfo(b.dataset.info)));
}

export function showExerciseInfo(exId) {
  const ex = getExercise(exId);
  openSheet(`<h2>${esc(ex.name)}</h2>
    <div class="row" style="gap:6px;margin:-6px 0 12px"><span class="badge accent">${GROUPS[ex.group] || ''}</span><span class="badge">${ex.compound ? 'Multiarticular' : 'Isolado'}</span></div>
    <p>💡 ${esc(ex.tip || 'Execute com controle e boa postura.')}</p>
    <button class="btn block mt" data-close>Fechar</button>`);
}

/** Seletor de exercícios com busca e filtro por grupo */
export function openExercisePicker(onPick) {
  let group = '';
  let q = '';
  const { el, close } = openSheet(`<h2>Adicionar exercício</h2>
    <input class="input" placeholder="Buscar exercício…" data-q />
    <div class="chips mt" data-groups>${[['', 'Todos'], ...Object.entries(GROUPS)].map(([k, v]) => `<button class="chip ${k === '' ? 'active' : ''}" data-g="${k}">${v}</button>`).join('')}</div>
    <div class="list mt" data-list style="max-height:50dvh;overflow:auto"></div>`);
  const list = el.querySelector('[data-list]');
  const draw = () => {
    const items = exerciseList().filter((e) => (!group || e.group === group) && (!q || normalize(e.name).includes(normalize(q))));
    list.innerHTML = items.map((e) => `<button class="list-item" data-id="${e.id}"><div class="grow"><div class="title">${esc(e.name)}</div><div class="meta">${GROUPS[e.group]}</div></div><span class="icon-btn sm">${icons.plus}</span></button>`).join('') || '<div class="empty">Nenhum exercício encontrado</div>';
    list.querySelectorAll('[data-id]').forEach((b) => b.addEventListener('click', () => { close(); onPick(b.dataset.id); }));
  };
  el.querySelector('[data-q]').addEventListener('input', (e) => { q = e.target.value; draw(); });
  el.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => {
    group = b.dataset.g;
    el.querySelectorAll('[data-g]').forEach((x) => x.classList.toggle('active', x === b));
    draw();
  }));
  draw();
}

function editDay(dayId, onDone) {
  const day = getState().plan.days.find((d) => d.id === dayId);
  if (!day) return;
  const draft = JSON.parse(JSON.stringify(day));

  const { el, close } = openSheet('<div data-body></div>', { onClose: onDone });
  const body = el.querySelector('[data-body]');

  const draw = () => {
    body.innerHTML = `<h2>Editar treino</h2>
      <div class="grid-2">
        <label class="field"><span>Nome</span><input class="input" data-name value="${esc(draft.name)}"/></label>
        <label class="field"><span>Foco</span><input class="input" data-focus value="${esc(draft.focus || '')}"/></label>
      </div>
      <div class="section-title"><h2>Exercícios</h2><span class="muted xs">séries · reps · descanso(s)</span></div>
      ${draft.exercises.map((e, i) => {
        const ex = getExercise(e.exId);
        const single = ex.kind === 'cardio';
        return `<div class="card" style="padding:12px;margin-bottom:8px">
          <div class="row between"><b class="small grow">${esc(ex.name)}</b>
            <button class="icon-btn sm" data-up="${i}" ${i === 0 ? 'disabled style="opacity:.3"' : ''} aria-label="Subir">${icons.left.replace('<path', '<path transform="rotate(90 12 12)"')}</button>
            <button class="icon-btn sm" data-down="${i}" ${i === draft.exercises.length - 1 ? 'disabled style="opacity:.3"' : ''} aria-label="Descer">${icons.right.replace('<path', '<path transform="rotate(90 12 12)"')}</button>
            <button class="icon-btn sm" data-del="${i}" style="color:var(--bad)" aria-label="Remover">${icons.trash}</button></div>
          <div class="grid-3 mt" style="gap:8px">
            ${single ? '' : `<input class="input" style="height:40px" type="number" inputmode="numeric" data-i="${i}" data-k="sets" value="${e.sets}" aria-label="Séries"/>`}
            <div class="input-suffix"><input class="input" style="height:40px" data-i="${i}" data-k="reps" value="${esc(e.reps)}" aria-label="Repetições"/><em>${single ? 'min' : ex.kind === 'tempo' ? 's' : 'rep'}</em></div>
            ${single ? '' : `<input class="input" style="height:40px" type="number" inputmode="numeric" data-i="${i}" data-k="rest" value="${e.rest}" aria-label="Descanso"/>`}
          </div></div>`;
      }).join('')}
      <button class="btn ghost block" data-add>${icons.plus} Adicionar exercício</button>
      <div class="grid-2 mt-lg">
        <button class="btn danger" data-remove-day>Excluir dia</button>
        <button class="btn primary" data-save>Salvar</button>
      </div>`;

    body.querySelector('[data-name]').addEventListener('input', (e) => { draft.name = e.target.value; });
    body.querySelector('[data-focus]').addEventListener('input', (e) => { draft.focus = e.target.value; });
    body.querySelectorAll('[data-k]').forEach((inp) => inp.addEventListener('input', () => {
      const e = draft.exercises[inp.dataset.i];
      e[inp.dataset.k] = inp.dataset.k === 'reps' ? inp.value : Math.max(0, Number(inp.value) || 0);
    }));
    const move = (i, d) => { const a = draft.exercises; [a[i], a[i + d]] = [a[i + d], a[i]]; draw(); };
    body.querySelectorAll('[data-up]').forEach((b) => b.addEventListener('click', () => move(+b.dataset.up, -1)));
    body.querySelectorAll('[data-down]').forEach((b) => b.addEventListener('click', () => move(+b.dataset.down, 1)));
    body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { draft.exercises.splice(+b.dataset.del, 1); draw(); }));
    body.querySelector('[data-add]').addEventListener('click', () => openExercisePicker((id) => {
      const ex = getExercise(id);
      draft.exercises.push(ex.kind === 'cardio' ? { exId: id, sets: 1, reps: '20', rest: 0 } : ex.kind === 'tempo' ? { exId: id, sets: 3, reps: '40', rest: 45 } : { exId: id, sets: 3, reps: '10-12', rest: 75 });
      draw();
    }));
    body.querySelector('[data-save]').addEventListener('click', () => {
      update((s) => {
        const i = s.plan.days.findIndex((d) => d.id === dayId);
        if (i >= 0) s.plan.days[i] = { ...draft, name: draft.name.trim() || 'Treino', exercises: draft.exercises.map((e) => ({ ...e, sets: Math.max(1, e.sets || 1) })) };
      });
      toast('Treino salvo ✅');
      close();
    });
    body.querySelector('[data-remove-day]').addEventListener('click', async () => {
      if (getState().plan.days.length <= 1) return toast('O plano precisa ter pelo menos um dia');
      const ok = await confirmSheet({ title: 'Excluir este dia?', text: 'Seu histórico de treinos não será apagado.', ok: 'Excluir', danger: true });
      if (!ok) return;
      update((s) => { s.plan.days = s.plan.days.filter((d) => d.id !== dayId); });
      close();
    });
  };
  draw();
}
