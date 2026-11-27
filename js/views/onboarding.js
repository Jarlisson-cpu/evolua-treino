// Cadastro inicial / edição do perfil
import { getState, update } from '../store.js';
import { GOALS, LEVELS, ACTIVITY, targets } from '../calc.js';
import { generatePlan } from '../data/programs.js';
import { icons, toast, confirmSheet, confetti } from '../ui.js';
import { esc, uid, dateKey, fmtNum } from '../utils.js';
import { go } from '../app.js';

export function render(root, params) {
  const editing = params[0] === 'editar' && getState().profile;
  const p = getState().profile;
  const data = editing
    ? { ...p }
    : { name: '', sex: 'M', age: '', height: '', weight: '', goal: '', level: 'iniciante', daysPerWeek: 4, activity: 'leve', diet: 'onivoro' };
  let step = editing ? 1 : 0;
  let lastStep = step;
  const TOTAL = 5;

  const choice = (field, key, o) =>
    `<button class="choice ${data[field] === key ? 'selected' : ''}" data-pick="${field}" data-val="${key}">
      ${o.emoji ? `<span class="emoji">${o.emoji}</span>` : ''}<span><strong>${o.label}</strong><small>${o.desc || ''}</small></span></button>`;

  const steps = [
    () => `
      <div class="hero-head" style="position:absolute;inset:0 0 auto 0;height:360px;margin:0"><div class="streaks"><i></i><i></i><i></i></div></div>
      <div class="body">
        <div class="brand" style="pointer-events:none"><span class="logo" style="width:52px;height:52px;margin:0">${icons.logo.replace('<svg', '<svg style="width:52px;height:52px"')}</span>
          <span><div class="brand-name" style="font-size:26px">EVOL<b>UA</b></div><div class="brand-tag">MAIS FORTE. TODO DIA.</div></span></div>
        <h1 class="hero-title">Sem desculpas.<br/><span class="l2 grad-text">Só evolução.${icons.brush}</span></h1>
        <p class="lead" style="margin-top:14px">Seu treino, sua dieta e sua evolução — tudo em um só lugar, montado para o seu objetivo.</p>
        <div class="feature"><div class="fi c-o">${icons.dumbbell}</div><div><strong>Treino montado para você</strong><div class="muted small">Divisão, séries e descanso conforme seu nível</div></div></div>
        <div class="feature"><div class="fi c-p">${icons.chart}</div><div><strong>Acompanhe sua evolução</strong><div class="muted small">Cargas, recordes, peso e medidas em gráficos</div></div></div>
        <div class="feature"><div class="fi" style="color:var(--green)">${icons.food}</div><div><strong>Alimentação organizada</strong><div class="muted small">Calorias, macros e cardápio para sua meta</div></div></div>
        <div class="feature"><div class="fi" style="color:var(--purple)">${icons.phone}</div><div><strong>Funciona como app</strong><div class="muted small">Instale no celular e use até sem internet</div></div></div>
      </div>
      <div class="actions"><button class="btn primary block" data-next>Começar</button></div>`,

    () => `
      <div class="body">
        <h1>Sobre você</h1>
        <p class="lead">Usamos esses dados para calcular seu gasto calórico e suas metas.</p>
        <div class="stack">
          <label class="field"><span>Como podemos te chamar?</span><input class="input" data-f="name" value="${esc(data.name)}" placeholder="Seu nome" autocomplete="given-name"/></label>
          <div><label class="field"><span>Sexo biológico</span></label>
            <div class="seg"><button data-pick="sex" data-val="M" class="${data.sex === 'M' ? 'active' : ''}">Masculino</button><button data-pick="sex" data-val="F" class="${data.sex === 'F' ? 'active' : ''}">Feminino</button></div></div>
          <div class="grid-3">
            <label class="field"><span>Idade</span><div class="input-suffix"><input class="input" data-f="age" type="number" inputmode="numeric" value="${data.age}" placeholder="25"/><em>anos</em></div></label>
            <label class="field"><span>Altura</span><div class="input-suffix"><input class="input" data-f="height" type="number" inputmode="numeric" value="${data.height}" placeholder="175"/><em>cm</em></div></label>
            <label class="field"><span>Peso</span><div class="input-suffix"><input class="input" data-f="weight" type="number" inputmode="decimal" step="0.1" value="${data.weight}" placeholder="75"/><em>kg</em></div></label>
          </div>
        </div>
      </div>
      <div class="actions">${editing ? '' : '<button class="btn ghost" data-back>Voltar</button>'}<button class="btn primary block" data-next>Continuar</button></div>`,

    () => `
      <div class="body">
        <h1>Qual seu objetivo?</h1>
        <p class="lead">Treino e dieta serão ajustados para ele. Dá para mudar depois.</p>
        <div class="choices">${Object.entries(GOALS).map(([k, o]) => choice('goal', k, o)).join('')}</div>
      </div>
      <div class="actions"><button class="btn ghost" data-back>Voltar</button><button class="btn primary block" data-next>Continuar</button></div>`,

    () => `
      <div class="body">
        <h1>Sua rotina</h1>
        <p class="lead">Para montar a divisão de treino ideal.</p>
        <label class="field"><span>Experiência com musculação</span></label>
        <div class="choices">${Object.entries(LEVELS).map(([k, o]) => choice('level', k, o)).join('')}</div>
        <label class="field mt-lg"><span>Quantos dias por semana você pode treinar?</span></label>
        <div class="seg">${[2, 3, 4, 5, 6].map((n) => `<button data-pick="daysPerWeek" data-val="${n}" class="${Number(data.daysPerWeek) === n ? 'active' : ''}">${n}x</button>`).join('')}</div>
        <label class="field mt-lg"><span>Fora da academia, seu dia a dia é…</span></label>
        <div class="choices cols-2">${Object.entries(ACTIVITY).map(([k, o]) => choice('activity', k, o)).join('')}</div>
      </div>
      <div class="actions"><button class="btn ghost" data-back>Voltar</button><button class="btn primary block" data-next>Continuar</button></div>`,

    () => `
      <div class="body">
        <h1>Alimentação</h1>
        <p class="lead">Vamos sugerir um cardápio de acordo com sua preferência.</p>
        <div class="choices">
          ${choice('diet', 'onivoro', { emoji: '🍗', label: 'Como de tudo', desc: 'Carnes, peixes, ovos e laticínios' })}
          ${choice('diet', 'vegetariano', { emoji: '🥦', label: 'Vegetariano', desc: 'Sem carnes; com ovos e laticínios' })}
        </div>
      </div>
      <div class="actions"><button class="btn ghost" data-back>Voltar</button><button class="btn primary block" data-next>Ver meu plano</button></div>`,

    () => {
      const t = targets(norm(data));
      const plan = generatePlan(norm(data));
      return `
      <div class="body">
        <h1>Seu plano está pronto${data.name ? `, ${esc(data.name.split(' ')[0])}` : ''}! 🎯</h1>
        <p class="lead">Objetivo: <b style="color:var(--text)">${GOALS[data.goal].label}</b>. Estas metas se ajustam conforme você registra seu peso.</p>
        <div class="card hero">
          <div class="eyebrow">Meta diária</div>
          <div class="big-num num">${fmtNum(t.kcal)} <span class="muted" style="font-size:16px;font-weight:600">kcal</span></div>
          <div class="muted small">Gasto estimado: ${fmtNum(t.tdee)} kcal · Basal: ${fmtNum(t.bmr)} kcal</div>
          <div class="grid-3 mt">
            <div class="stat"><div class="v c-p num">${t.protein}g</div><div class="l">Proteína</div></div>
            <div class="stat"><div class="v c-c num">${t.carbs}g</div><div class="l">Carboidrato</div></div>
            <div class="stat"><div class="v c-f num">${t.fat}g</div><div class="l">Gordura</div></div>
          </div>
          <div class="row mt small"><span class="c-w">${icons.drop.replace('<svg', '<svg width="16" height="16"')}</span> Água: <b>${(t.water / 1000).toFixed(1).replace('.', ',')} L</b> por dia</div>
        </div>
        <div class="card">
          <div class="eyebrow">Treino · ${plan.name}</div>
          ${plan.days.map((d) => `<div class="row between mt"><span><b>${esc(d.name)}</b><div class="muted xs">${d.focus}</div></span><span class="badge">${d.exercises.length} exercícios</span></div>`).join('')}
        </div>
      </div>
      <div class="actions"><button class="btn ghost" data-back>Voltar</button><button class="btn primary block" data-finish>${editing ? 'Salvar alterações' : 'Começar a evoluir 💪'}</button></div>`;
    },
  ];

  function norm(d) {
    return { ...d, age: Number(d.age), height: Number(d.height), weight: Number(d.weight), daysPerWeek: Number(d.daysPerWeek) };
  }

  function validate() {
    if (step === 1) {
      const n = norm(data);
      if (!data.name.trim()) return 'Digite seu nome';
      if (!(n.age >= 12 && n.age <= 100)) return 'Idade inválida';
      if (!(n.height >= 120 && n.height <= 230)) return 'Altura inválida (em cm)';
      if (!(n.weight >= 30 && n.weight <= 300)) return 'Peso inválido (em kg)';
    }
    if (step === 2 && !data.goal) return 'Escolha um objetivo';
    return null;
  }

  async function finish() {
    const profile = norm(data);
    profile.name = profile.name.trim();
    let regen = !editing;
    if (editing) {
      const old = getState().profile;
      const changed = ['goal', 'level', 'daysPerWeek'].some((k) => String(old[k]) !== String(profile[k]));
      if (changed) regen = await confirmSheet({ title: 'Gerar novo plano de treino?', text: 'Você mudou objetivo, nível ou dias de treino. Quer um novo plano adaptado? (Seu histórico é mantido.)', ok: 'Gerar novo plano' });
    }
    update((s) => {
      const weightChanged = !s.profile || s.profile.weight !== profile.weight;
      s.profile = { ...s.profile, ...profile, createdAt: s.profile?.createdAt || new Date().toISOString() };
      if (regen) s.plan = generatePlan(profile);
      if (weightChanged) {
        const k = dateKey();
        const existing = s.measurements.find((m) => m.date === k);
        if (existing) existing.weight = profile.weight;
        else s.measurements.push({ id: uid(), date: k, weight: profile.weight });
      }
    });
    toast(editing ? 'Perfil atualizado ✅' : 'Tudo pronto! Bora treinar 💪');
    if (!editing) setTimeout(() => confetti({ count: 200 }), 350);
    go(editing ? 'perfil' : 'inicio');
  }

  function draw() {
    root.innerHTML = `<div class="onb">
      ${step > 0 ? `<div class="progress">${Array.from({ length: TOTAL }, (_, i) => `<i class="${i < step ? 'on' : ''}"></i>`).join('')}</div>` : ''}
      ${editing && step === 1 ? `<button class="icon-btn mb" data-cancel aria-label="Cancelar">${icons.left}</button>` : ''}
      ${steps[step]()}
    </div>`;
    const body = root.querySelector('.onb .body');
    if (body && step !== lastStep) body.classList.add(step > lastStep ? 'step-r' : 'step-l');
    lastStep = step;

    root.querySelectorAll('[data-f]').forEach((inp) => inp.addEventListener('input', () => { data[inp.dataset.f] = inp.value; }));
    root.querySelectorAll('[data-pick]').forEach((b) => b.addEventListener('click', () => {
      data[b.dataset.pick] = b.dataset.val;
      // preserva o que foi digitado antes de redesenhar
      root.querySelectorAll('[data-f]').forEach((inp) => { data[inp.dataset.f] = inp.value; });
      draw();
    }));
    root.querySelector('[data-next]')?.addEventListener('click', () => {
      const err = validate();
      if (err) return toast(err);
      step++; draw(); window.scrollTo(0, 0);
    });
    root.querySelector('[data-back]')?.addEventListener('click', () => { step--; draw(); window.scrollTo(0, 0); });
    root.querySelector('[data-finish]')?.addEventListener('click', finish);
    root.querySelector('[data-cancel]')?.addEventListener('click', () => go('perfil'));
  }

  draw();
}
