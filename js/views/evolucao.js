// Evolução: corpo (peso/medidas), força (cargas) e frequência de treinos
import { getState, update } from '../store.js';
import { imc, navyBodyFat } from '../calc.js';
import { getExercise } from '../data/exercises.js';
import { icons, openSheet, confirmSheet, toast } from '../ui.js';
import { lineChart, barChart } from '../charts.js';
import { esc, uid, dateKey, fmtDate, fmtNum, fmtDuration, weekStart } from '../utils.js';
import { sortedMeasurements, exerciseHistory, trainedExerciseIds, syncProfileWeight, weekStreak } from '../domain.js';

let tab = 'corpo';
let selectedEx = null;

const FIELDS = [
  ['weight', 'Peso', 'kg'], ['bodyFat', '% Gordura', '%'], ['neck', 'Pescoço', 'cm'], ['waist', 'Cintura', 'cm'],
  ['hip', 'Quadril', 'cm'], ['chest', 'Peito', 'cm'], ['arm', 'Braço', 'cm'], ['thigh', 'Coxa', 'cm'],
];

export function render(root) {
  root.innerHTML = `<div class="page">
    <div class="topbar"><div><h1>Evolução</h1><div class="sub">Seu progresso ao longo do tempo</div></div>
      <button class="icon-btn" data-add aria-label="Registrar medidas">${icons.plus}</button></div>
    <div class="seg mb">${[['corpo', 'Corpo'], ['forca', 'Força'], ['treinos', 'Treinos']].map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'active' : ''}">${l}</button>`).join('')}</div>
    <div data-content></div></div>`;
  root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; render(root); }));
  root.querySelector('[data-add]').addEventListener('click', () => openMeasurementSheet(() => render(root)));
  const c = root.querySelector('[data-content]');
  ({ corpo: renderBody, forca: renderStrength, treinos: renderWorkouts })[tab](c, () => render(root));
}

export function openMeasurementSheet(onSaved, existing = null) {
  const p = getState().profile;
  const last = sortedMeasurements().slice(-1)[0] || {};
  const m = existing || { date: dateKey() };
  const { el, close } = openSheet(`<h2>${existing ? 'Editar registro' : 'Registrar medidas'}</h2>
    <label class="field"><span>Data</span><input class="input" type="date" data-date value="${m.date}" max="${dateKey()}"/></label>
    <div class="grid-2 mt">${FIELDS.map(([k, l, u]) => `<label class="field"><span>${l}</span><div class="input-suffix">
      <input class="input" type="number" inputmode="decimal" step="0.1" data-k="${k}" value="${m[k] ?? ''}" placeholder="${last[k] ?? ''}"/><em>${u}</em></div></label>`).join('')}</div>
    <p class="muted xs mt">💡 Só o peso é necessário. Com pescoço + cintura${p.sex === 'F' ? ' + quadril' : ''} calculamos seu % de gordura automaticamente (método da Marinha).</p>
    <button class="btn primary block mt" data-save>Salvar</button>
    ${existing ? '<button class="btn danger block mt" data-del>Excluir registro</button>' : ''}`);

  el.querySelector('[data-save]').addEventListener('click', () => {
    const rec = { id: existing?.id || uid(), date: el.querySelector('[data-date]').value || dateKey() };
    el.querySelectorAll('[data-k]').forEach((i) => { if (i.value !== '') rec[i.dataset.k] = Number(i.value); });
    if (Object.keys(rec).length <= 2) return toast('Preencha pelo menos uma medida');
    if (rec.bodyFat == null) {
      const bf = navyBodyFat({ sex: p.sex, height: p.height, neck: rec.neck, waist: rec.waist, hip: rec.hip });
      if (bf) { rec.bodyFat = bf; rec.bfAuto = true; }
    }
    update((s) => {
      // um registro por dia: mescla com o existente da mesma data
      const sameDay = s.measurements.find((x) => x.date === rec.date && x.id !== rec.id);
      if (existing) s.measurements = s.measurements.filter((x) => x.id !== existing.id);
      if (sameDay && !existing) Object.assign(sameDay, rec, { id: sameDay.id });
      else s.measurements.push(rec);
      syncProfileWeight(s);
    });
    toast(rec.bfAuto ? `Salvo ✅ · Gordura estimada: ${fmtNum(rec.bodyFat, 1)}%` : 'Medidas salvas ✅');
    close();
    onSaved?.();
  });
  el.querySelector('[data-del]')?.addEventListener('click', async () => {
    const ok = await confirmSheet({ title: 'Excluir registro?', ok: 'Excluir', danger: true });
    if (!ok) return;
    update((s) => { s.measurements = s.measurements.filter((x) => x.id !== existing.id); syncProfileWeight(s); });
    close();
    onSaved?.();
  });
}

function renderBody(el, rerender) {
  const p = getState().profile;
  const ms = sortedMeasurements();
  const ws = ms.filter((m) => m.weight);
  const cur = ws.length ? ws[ws.length - 1].weight : p.weight;
  const start = ws.length ? ws[0].weight : p.weight;
  const diff = cur - start;
  const i = imc(cur, p.height);
  const bfs = ms.filter((m) => m.bodyFat);
  const bf = bfs.length ? bfs[bfs.length - 1].bodyFat : null;
  const lean = bf ? cur * (1 - bf / 100) : null;

  const metric = (key, label, unit, color) => {
    const pts = ms.filter((m) => m[key]).map((m) => ({ x: m.date, y: m[key] }));
    if (pts.length < 2) return '';
    const d = pts[pts.length - 1].y - pts[0].y;
    return `<div class="card"><div class="card-head"><h3>${label}</h3><span class="badge num">${d > 0 ? '+' : ''}${fmtNum(d, 1)} ${unit}</span></div>${lineChart(pts, { color, unit: ` ${unit}`, id: key, height: 150 })}</div>`;
  };

  el.innerHTML = `
    <div class="grid-2 kpis">
      <div class="stat"><div class="l">Peso atual</div><div class="v num">${fmtNum(cur, 1)} kg</div><div class="xs ${diff ? (diff < 0 ? 'c-w' : 'c-c') : 'dim'}">${diff ? `${diff > 0 ? '+' : ''}${fmtNum(diff, 1)} kg no total` : 'Ponto de partida'}</div></div>
      <div class="stat"><div class="l">IMC</div><div class="v num">${fmtNum(i.value, 1)}</div><span class="badge ${i.tone}">${i.label}</span></div>
      <div class="stat"><div class="l">% de gordura</div><div class="v num">${bf ? fmtNum(bf, 1) + '%' : '—'}</div><div class="xs dim">${bf ? 'último registro' : 'registre pescoço e cintura'}</div></div>
      <div class="stat"><div class="l">Massa magra</div><div class="v num">${lean ? fmtNum(lean, 1) + ' kg' : '—'}</div><div class="xs dim">peso sem gordura</div></div>
    </div>

    <div class="charts-grid">
    <div class="card mt">
      <div class="card-head"><h3>Peso</h3><button class="btn sm primary" data-weigh>${icons.plus} Registrar</button></div>
      ${ws.length >= 2 ? lineChart(ws.map((m) => ({ x: m.date, y: m.weight })), { unit: ' kg', id: 'w' }) : '<div class="empty"><div class="emoji">⚖️</div>Registre seu peso pelo menos 1x por semana para ver o gráfico de evolução.</div>'}
    </div>
    ${metric('bodyFat', '% de gordura', '%', 'var(--fat)')}
    ${metric('waist', 'Cintura', 'cm', 'var(--carbs)')}
    ${metric('arm', 'Braço', 'cm', 'var(--protein)')}
    </div>

    <div class="section-title"><h2>Histórico</h2><span class="muted xs">toque para editar</span></div>
    <div class="list">${[...ms].reverse().map((m) => `<button class="list-item" data-m="${m.id}">
      <div class="grow"><div class="title">${fmtDate(m.date, { year: true })}</div>
      <div class="meta">${FIELDS.filter(([k]) => m[k] != null).map(([k, l, u]) => `${l} ${fmtNum(m[k], 1)}${u === '%' ? '%' : ' ' + u}`).join(' · ')}</div></div>
      <span class="dim">${icons.right.replace('<svg', '<svg width="18" height="18"')}</span></button>`).join('') || '<div class="empty">Sem registros</div>'}</div>`;

  el.querySelector('[data-weigh]').addEventListener('click', () => openMeasurementSheet(rerender));
  el.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
    const m = getState().measurements.find((x) => x.id === b.dataset.m);
    openMeasurementSheet(rerender, m);
  }));
}

function renderStrength(el, rerender) {
  const ids = trainedExerciseIds();
  if (!ids.length) {
    el.innerHTML = '<div class="card empty"><div class="emoji">🏋️</div><b>Nenhum treino registrado ainda</b><p>Conclua seu primeiro treino para acompanhar a evolução das suas cargas aqui.</p><a class="btn primary" href="#/treino">Ir para o treino</a></div>';
    return;
  }
  if (!ids.includes(selectedEx)) selectedEx = ids[0];
  const hist = exerciseHistory(selectedEx);
  const ex = getExercise(selectedEx);
  const best = hist.reduce((b, h) => (h.e1rm > (b?.e1rm || 0) ? h : b), null);
  const first = hist[0];
  const gain = first && best && first.e1rm ? ((best.e1rm - first.e1rm) / first.e1rm) * 100 : 0;

  // Recordes por exercício
  const prs = ids.map((id) => {
    const h = exerciseHistory(id);
    const b = h.reduce((x, y) => (y.e1rm > (x?.e1rm || 0) ? y : x), null);
    return { id, name: getExercise(id).name, b, n: h.length };
  }).filter((x) => x.b && x.b.e1rm);

  el.innerHTML = `
    <div class="chips mb">${ids.map((id) => `<button class="chip ${id === selectedEx ? 'active' : ''}" data-ex="${id}">${esc(getExercise(id).name)}</button>`).join('')}</div>
    <div class="two-col"><div>
    <div class="card">
      <div class="card-head"><div><h3>${esc(ex.name)}</h3><div class="muted xs">1RM estimado (força máxima para 1 repetição)</div></div></div>
      <div class="grid-3 mb">
        <div class="stat"><div class="v num">${best ? fmtNum(best.e1rm, 1) : '—'}</div><div class="l">Melhor 1RM (kg)</div></div>
        <div class="stat"><div class="v num">${best ? fmtNum(best.maxKg, 1) : '—'}</div><div class="l">Maior carga (kg)</div></div>
        <div class="stat"><div class="v num ${gain > 0 ? 'c-w' : ''}">${gain ? (gain > 0 ? '+' : '') + fmtNum(gain, 0) + '%' : '—'}</div><div class="l">Evolução</div></div>
      </div>
      ${hist.length >= 2 ? lineChart(hist.map((h) => ({ x: h.date, y: h.e1rm })), { unit: ' kg', id: 'st' }) : '<div class="muted small center" style="padding:16px">Faça este exercício mais vezes para ver o gráfico.</div>'}
    </div>
    </div><div>
    <div class="section-title"><h2>Últimas sessões</h2></div>
    <div class="list">${[...hist].reverse().slice(0, 8).map((h) => `<div class="list-item"><div class="grow"><div class="title">${fmtDate(h.date, { weekday: true })}</div>
      <div class="meta">${h.sets.map((s) => `${fmtNum(s.kg, s.kg % 1 ? 1 : 0)}×${s.reps}`).join(' · ')}</div></div><span class="badge num">${fmtNum(h.e1rm, 1)} kg</span></div>`).join('')}</div>
    <div class="section-title"><h2>🏆 Recordes pessoais</h2></div>
    <div class="list">${prs.sort((a, b) => b.b.e1rm - a.b.e1rm).map((x) => `<div class="list-item"><div class="grow"><div class="title">${esc(x.name)}</div>
      <div class="meta">${fmtNum(x.b.best.kg, 1)} kg × ${x.b.best.reps} · ${fmtDate(x.b.date)}</div></div><span class="badge accent num">${fmtNum(x.b.e1rm, 1)} kg</span></div>`).join('')}</div>
    </div></div>`;

  el.querySelectorAll('[data-ex]').forEach((b) => b.addEventListener('click', () => { selectedEx = b.dataset.ex; rerender(); }));
}

function renderWorkouts(el, rerender) {
  const { sessions, profile } = getState();
  if (!sessions.length) {
    el.innerHTML = '<div class="card empty"><div class="emoji">📅</div><b>Nenhum treino concluído ainda</b><p>Seus treinos aparecem aqui com duração, volume e séries.</p><a class="btn primary" href="#/treino">Começar agora</a></div>';
    return;
  }
  const ws = weekStart();
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const s = new Date(ws); s.setDate(s.getDate() - (7 - i) * 7);
    const e = new Date(s); e.setDate(e.getDate() + 7);
    const list = sessions.filter((x) => { const d = new Date(x.date); return d >= s && d < e; });
    return { label: `${s.getDate()}/${s.getMonth() + 1}`, value: list.length, vol: list.reduce((a, x) => a + (x.volume || 0), 0) };
  });
  const month = sessions.filter((s) => new Date(s.date) > new Date(Date.now() - 30 * 864e5));
  const totalVol = sessions.reduce((a, s) => a + (s.volume || 0), 0);
  const avgDur = sessions.reduce((a, s) => a + (s.durationSec || 0), 0) / sessions.length;

  el.innerHTML = `
    <div class="grid-2 kpis">
      <div class="stat"><div class="v num">${sessions.length}</div><div class="l">Treinos no total</div></div>
      <div class="stat"><div class="v num">${month.length}</div><div class="l">Nos últimos 30 dias</div></div>
      <div class="stat"><div class="v num">${weekStreak()} 🔥</div><div class="l">Semanas seguidas</div></div>
      <div class="stat"><div class="v num">${fmtDuration(avgDur)}</div><div class="l">Duração média</div></div>
    </div>
    <div class="charts-grid">
    <div class="card mt"><div class="card-head"><h3>Treinos por semana</h3><span class="muted xs">meta: ${profile.daysPerWeek}/sem</span></div>${barChart(weeks)}</div>
    <div class="card"><div class="card-head"><h3>Volume semanal</h3><span class="muted xs">total: ${fmtNum(totalVol / 1000, 1)} t</span></div>
      ${barChart(weeks.map((w) => ({ label: w.label, value: w.vol, display: w.vol ? (w.vol >= 1000 ? fmtNum(w.vol / 1000, 1) + 't' : w.vol) : '' })), { color: 'var(--protein)' })}</div>
    </div>
    <div class="section-title"><h2>Histórico</h2></div>
    <div class="list">${[...sessions].reverse().map((s) => `<button class="list-item" data-s="${s.id}">
      <div class="avatar" style="font-size:13px;flex-direction:column;line-height:1.1"><b>${new Date(s.date).getDate()}</b><span class="xs dim">${fmtDate(s.date).split(' ')[1]}</span></div>
      <div class="grow"><div class="title">${esc(s.dayName)}</div><div class="meta">${fmtDuration(s.durationSec)} · ${s.exercises.length} exercícios · ${fmtNum(s.volume)} kg${s.prs ? ` · 🏆 ${s.prs}` : ''}</div></div>
      <span class="dim">${icons.right.replace('<svg', '<svg width="18" height="18"')}</span></button>`).join('')}</div>`;

  el.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => showSession(b.dataset.s, rerender)));
}

function showSession(id, rerender) {
  const s = getState().sessions.find((x) => x.id === id);
  if (!s) return;
  const fmtSet = (e, x) => (e.kind === 'cardio' ? `${x.reps} min` : e.kind === 'tempo' ? `${x.reps}s` : `${fmtNum(x.kg, x.kg % 1 ? 1 : 0)} kg × ${x.reps}`);
  const { el, close } = openSheet(`<h2>${esc(s.dayName)}</h2>
    <p class="muted" style="margin-top:-8px">${fmtDate(s.date, { weekday: true, year: true })} · ${fmtDuration(s.durationSec)} · ${fmtNum(s.volume)} kg</p>
    ${s.exercises.map((e) => `<div class="card" style="padding:12px;margin-bottom:8px"><b class="small">${esc(e.name)}</b>
      <div class="muted xs" style="margin-top:4px">${e.sets.map((x, i) => `<span style="display:inline-block;margin-right:10px">${i + 1}. ${fmtSet(e, x)}</span>`).join('')}</div></div>`).join('')}
    <div class="grid-2 mt"><button class="btn danger" data-del>Excluir</button><button class="btn" data-close>Fechar</button></div>`);
  el.querySelector('[data-del]').addEventListener('click', async () => {
    const ok = await confirmSheet({ title: 'Excluir este treino do histórico?', text: 'Isso não pode ser desfeito.', ok: 'Excluir', danger: true });
    if (!ok) return;
    update((st) => { st.sessions = st.sessions.filter((x) => x.id !== id); });
    close();
    rerender();
  });
}
