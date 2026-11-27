// Treino em andamento: registro de séries, cronômetro de descanso e resumo final
import { getState, update } from '../store.js';
import { getExercise } from '../data/exercises.js';
import { icons, openSheet, confirmSheet, toast, confetti, confettiFrom } from '../ui.js';
import { esc, uid, fmtDuration, fmtNum } from '../utils.js';
import { lastPerformance, exerciseHistory, bestSet, sessionVolume } from '../domain.js';
import { openExercisePicker, showExerciseInfo } from './treino.js';
import { go } from '../app.js';

const isSingle = (kind) => kind === 'tempo' || kind === 'cardio';
const firstNum = (s) => Number(String(s).match(/\d+/)?.[0] || 0);

function buildExercise(exId, target) {
  const ex = getExercise(exId);
  const last = lastPerformance(exId);
  const n = ex.kind === 'cardio' ? 1 : Math.max(1, target.sets);
  const sets = Array.from({ length: n }, (_, i) => {
    const prev = last?.sets[i] || last?.sets[last.sets.length - 1];
    return {
      kg: isSingle(ex.kind) ? '' : prev?.kg ?? (ex.kind === 'corpo' ? 0 : ''),
      reps: isSingle(ex.kind) ? String(prev?.reps || firstNum(target.reps) || '') : '',
      done: false,
    };
  });
  return { exId, name: ex.name, kind: ex.kind, target, prev: last?.sets || [], sets };
}

export function startSession(dayId) {
  const st = getState();
  if (st.activeSession) return;
  const day = st.plan?.days.find((d) => d.id === dayId);
  if (!day) return;
  const exercises = day.exercises.map((e) => buildExercise(e.exId, { sets: e.sets, reps: e.reps, rest: e.rest }));
  update((s) => {
    s.activeSession = { id: uid(), planId: s.plan.id, dayId, dayName: day.name, startedAt: Date.now(), exercises };
  });
}

// ---------- Cronômetro de descanso ----------
let rest = null;
let audioCtx = null;

function beep() {
  if (!getState().settings.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25, 0.5].forEach((t) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.25, audioCtx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + t + 0.18);
      o.connect(g).connect(audioCtx.destination);
      o.start(audioCtx.currentTime + t);
      o.stop(audioCtx.currentTime + t + 0.2);
    });
  } catch { /* sem áudio */ }
}

function stopRest() {
  if (rest) clearInterval(rest.interval);
  rest = null;
  document.querySelector('.rest-bar')?.remove();
}

function startRest(seconds) {
  stopRest();
  if (!seconds) return;
  try { audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)(); audioCtx.resume(); } catch { /* */ }
  const bar = document.createElement('div');
  bar.className = 'rest-bar';
  bar.innerHTML = `<div><div class="xs muted">Descanso</div><div class="time" data-t></div></div>
    <div class="bar"><i data-p style="width:100%"></i></div>
    <button class="icon-btn sm" data-m aria-label="Menos 15 segundos">−15</button>
    <button class="icon-btn sm" data-a aria-label="Mais 15 segundos">+15</button>
    <button class="btn sm" data-s>Pular</button>`;
  document.body.appendChild(bar);
  rest = { end: Date.now() + seconds * 1000, total: seconds, interval: null };
  const tick = () => {
    const left = Math.max(0, (rest.end - Date.now()) / 1000);
    bar.querySelector('[data-t]').textContent = fmtDuration(Math.ceil(left));
    bar.querySelector('[data-p]').style.width = `${(left / rest.total) * 100}%`;
    bar.classList.toggle('ending', left > 0 && left <= 5);
    if (left <= 0) {
      stopRest();
      beep();
      navigator.vibrate?.([200, 100, 200]);
      toast('Descanso acabou! Próxima série 💪');
    }
  };
  bar.querySelector('[data-a]').addEventListener('click', () => { rest.end += 15000; rest.total += 15; tick(); });
  bar.querySelector('[data-m]').addEventListener('click', () => { rest.end -= 15000; tick(); });
  bar.querySelector('[data-s]').addEventListener('click', stopRest);
  rest.interval = setInterval(tick, 250);
  tick();
}

// ---------- Tela ----------
export function render(root) {
  const s0 = getState().activeSession;
  if (!s0) { setTimeout(() => go('treino')); return; }

  const prevLabel = (ex, i) => {
    const p = ex.prev[i];
    if (!p) return '—';
    if (ex.kind === 'cardio') return `${p.reps} min`;
    if (ex.kind === 'tempo') return `${p.reps}s`;
    return `${fmtNum(p.kg, Number(p.kg) % 1 ? 1 : 0)}kg × ${p.reps}`;
  };

  function draw() {
    const s = getState().activeSession;
    const scroll = window.scrollY;
    const done = s.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);
    const total = s.exercises.reduce((a, e) => a + e.sets.length, 0);

    root.innerHTML = `<div class="page no-nav">
      <div class="session-head">
        <div class="row">
          <button class="icon-btn" data-back aria-label="Voltar">${icons.left}</button>
          <div class="grow"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(s.dayName)}</b>
            <span class="timer" data-clock>${fmtDuration((Date.now() - s.startedAt) / 1000)}</span> <span class="dim xs">· ${done}/${total} séries</span></div>
          <button class="btn sm primary" data-finish>Finalizar</button>
        </div>
      </div>

      <div class="ex-grid">${s.exercises.map((ex, ei) => {
        const single = isSingle(ex.kind);
        const complete = ex.sets.length && ex.sets.every((x) => x.done);
        const unit = ex.kind === 'cardio' ? 'min' : 'seg';
        return `<div class="ex-card ${complete ? 'complete' : ''}">
          <div class="ex-title">
            <div class="grow"><h3>${complete ? '✅ ' : ''}${esc(ex.name)}</h3>
              <div class="meta">Meta: ${ex.kind === 'cardio' ? `${esc(ex.target.reps)} min` : `${ex.target.sets} × ${esc(ex.target.reps)}${ex.kind === 'tempo' ? 's' : ''}`}${ex.target.rest ? ` · descanso ${ex.target.rest}s` : ''}</div></div>
            <button class="icon-btn sm" data-info="${ex.exId}" aria-label="Como fazer">${icons.info}</button>
            <button class="icon-btn sm" data-rmex="${ei}" aria-label="Remover exercício">${icons.trash}</button>
          </div>
          <div class="sets-head ${single ? 'single' : ''}"><span class="center">Série</span><span>Anterior</span>
            ${single ? `<span class="center">${unit}</span>` : `<span class="center">${ex.kind === 'corpo' ? '+kg' : 'kg'}</span><span class="center">Reps</span>`}<span></span></div>
          ${ex.sets.map((st, si) => `<div class="set-row ${single ? 'single' : ''} ${st.done ? 'done' : ''}">
            <span class="n">${si + 1}</span>
            <span class="prev">${prevLabel(ex, si)}</span>
            ${single
              ? `<input type="number" inputmode="numeric" data-e="${ei}" data-s="${si}" data-k="reps" value="${esc(st.reps)}" placeholder="${firstNum(ex.target.reps)}"/>`
              : `<input type="number" inputmode="decimal" step="0.5" data-e="${ei}" data-s="${si}" data-k="kg" value="${esc(st.kg)}" placeholder="0"/>
                 <input type="number" inputmode="numeric" data-e="${ei}" data-s="${si}" data-k="reps" value="${esc(st.reps)}" placeholder="${esc(String(ex.target.reps).split('-')[0])}"/>`}
            <button class="check" data-check="${ei}:${si}" aria-label="Concluir série">${icons.check}</button>
          </div>`).join('')}
          ${ex.kind === 'cardio' ? '' : `<div class="ex-actions">
            <button class="btn sm ghost grow" data-addset="${ei}">${icons.plus} Série</button>
            <button class="btn sm ghost" data-rmset="${ei}" ${ex.sets.length <= 1 ? 'disabled' : ''}>${icons.minus}</button></div>`}
        </div>`;
      }).join('')}</div>

      <button class="btn ghost block" data-addex>${icons.plus} Adicionar exercício</button>
      <button class="btn danger block mt" data-discard>Descartar treino</button>
    </div>`;

    window.scrollTo(0, scroll);
    bind();
  }

  function bind() {
    root.querySelector('[data-back]').addEventListener('click', () => go('inicio'));
    root.querySelector('[data-finish]').addEventListener('click', finish);
    root.querySelector('[data-discard]').addEventListener('click', async () => {
      const ok = await confirmSheet({ title: 'Descartar treino?', text: 'As séries registradas neste treino serão perdidas.', ok: 'Descartar', danger: true });
      if (!ok) return;
      stopRest();
      update((s) => { s.activeSession = null; });
      go('treino');
    });
    root.querySelector('[data-addex]').addEventListener('click', () => openExercisePicker((id) => {
      const ex = getExercise(id);
      const target = ex.kind === 'cardio' ? { sets: 1, reps: '20', rest: 0 } : ex.kind === 'tempo' ? { sets: 3, reps: '40', rest: 45 } : { sets: 3, reps: '10-12', rest: getState().settings.restDefault };
      update((s) => { s.activeSession.exercises.push(buildExercise(id, target)); });
      draw();
      window.scrollTo(0, document.body.scrollHeight);
    }));
    root.querySelectorAll('[data-info]').forEach((b) => b.addEventListener('click', () => showExerciseInfo(b.dataset.info)));
    root.querySelectorAll('[data-rmex]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmSheet({ title: 'Remover exercício deste treino?', ok: 'Remover', danger: true });
      if (!ok) return;
      update((s) => { s.activeSession.exercises.splice(+b.dataset.rmex, 1); });
      draw();
    }));
    root.querySelectorAll('input[data-k]').forEach((inp) => inp.addEventListener('input', () => {
      update((s) => { s.activeSession.exercises[inp.dataset.e].sets[inp.dataset.s][inp.dataset.k] = inp.value; });
    }));
    root.querySelectorAll('[data-addset]').forEach((b) => b.addEventListener('click', () => {
      update((s) => {
        const sets = s.activeSession.exercises[b.dataset.addset].sets;
        const last = sets[sets.length - 1];
        sets.push({ kg: last?.kg ?? '', reps: '', done: false });
      });
      draw();
    }));
    root.querySelectorAll('[data-rmset]').forEach((b) => b.addEventListener('click', () => {
      update((s) => { const sets = s.activeSession.exercises[b.dataset.rmset].sets; if (sets.length > 1) sets.pop(); });
      draw();
    }));
    root.querySelectorAll('[data-check]').forEach((b) => b.addEventListener('click', () => {
      const [ei, si] = b.dataset.check.split(':').map(Number);
      let nowDone = false, restSec = 0;
      update((s) => {
        const ex = s.activeSession.exercises[ei];
        const set = ex.sets[si];
        if (!set.done) {
          if (!set.reps) set.reps = String(firstNum(ex.target.reps) || '');
          if (!isSingle(ex.kind) && set.kg === '') set.kg = '0';
          // propaga a carga para as próximas séries vazias
          ex.sets.slice(si + 1).forEach((n) => { if (!n.done && (n.kg === '' || n.kg == null)) n.kg = set.kg; });
        }
        set.done = !set.done;
        nowDone = set.done;
        const isLastOverall = ei === s.activeSession.exercises.length - 1 && si === ex.sets.length - 1;
        restSec = isLastOverall || ex.kind === 'cardio' ? 0 : ex.target.rest || s.settings.restDefault;
      });
      draw();
      if (nowDone) {
        const btn = root.querySelector(`[data-check="${ei}:${si}"]`);
        btn?.closest('.set-row')?.classList.add('flash');
        const exNow = getState().activeSession.exercises[ei];
        if (btn && exNow.sets.every((x) => x.done)) {
          btn.closest('.ex-card')?.classList.add('just-complete');
          confettiFrom(btn, { count: 60, power: 0.7, spread: 1.4 });
        }
        navigator.vibrate?.(30);
        startRest(restSec);
      } else stopRest();
    }));
  }

  async function finish() {
    const s = getState().activeSession;
    const doneSets = s.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);
    if (!doneSets) {
      const ok = await confirmSheet({ title: 'Nenhuma série concluída', text: 'Marque ✓ nas séries feitas. Deseja descartar este treino?', ok: 'Descartar', danger: true });
      if (ok) { stopRest(); update((st) => { st.activeSession = null; }); go('treino'); }
      return;
    }
    const total = s.exercises.reduce((a, e) => a + e.sets.length, 0);
    if (doneSets < total) {
      const ok = await confirmSheet({ title: 'Finalizar treino?', text: `Você concluiu ${doneSets} de ${total} séries. Séries não marcadas serão ignoradas.`, ok: 'Finalizar' });
      if (!ok) return;
    }
    stopRest();

    const session = {
      id: s.id, planId: s.planId, dayId: s.dayId, dayName: s.dayName,
      date: new Date(s.startedAt).toISOString(),
      durationSec: Math.round((Date.now() - s.startedAt) / 1000),
      exercises: s.exercises
        .map((e) => ({ exId: e.exId, name: e.name, kind: e.kind, sets: e.sets.filter((x) => x.done).map((x) => ({ kg: Number(x.kg) || 0, reps: Number(x.reps) || 0 })) }))
        .filter((e) => e.sets.length),
    };
    session.volume = Math.round(sessionVolume(session));

    // Recordes pessoais (1RM estimado maior que todos os anteriores)
    const prs = [];
    for (const e of session.exercises) {
      if (e.kind !== 'peso') continue;
      const hist = exerciseHistory(e.exId);
      if (!hist.length) continue;
      const prevBest = Math.max(...hist.map((h) => h.e1rm));
      const b = bestSet(e.sets);
      if (b && b.e1rm > prevBest + 0.01) prs.push({ name: e.name, kg: b.kg, reps: b.reps, e1rm: b.e1rm, prev: prevBest });
    }
    session.prs = prs.length;

    update((st) => { st.sessions.push(session); st.activeSession = null; });

    const nSets = session.exercises.reduce((a, e) => a + e.sets.length, 0);
    openSheet(`<div class="pr-pop">${prs.length ? '🏆' : '🎉'}</div>
      <h2 class="center">Treino concluído!</h2>
      <p class="center muted" style="margin-top:-8px">${esc(session.dayName)}</p>
      <div class="grid-3 mt">
        <div class="stat center"><div class="v num">${fmtDuration(session.durationSec)}</div><div class="l">Duração</div></div>
        <div class="stat center"><div class="v num">${fmtNum(session.volume)}</div><div class="l">kg de volume</div></div>
        <div class="stat center"><div class="v num">${nSets}</div><div class="l">Séries</div></div>
      </div>
      ${prs.length ? `<div class="section-title"><h2>Novos recordes 🔥</h2></div>
        <div class="list">${prs.map((p) => `<div class="list-item"><span style="font-size:20px">🏆</span><div class="grow"><div class="title">${esc(p.name)}</div>
          <div class="meta">${fmtNum(p.kg, 1)} kg × ${p.reps} · 1RM est. ${fmtNum(p.e1rm, 1)} kg (antes ${fmtNum(p.prev, 1)})</div></div></div>`).join('')}</div>` : ''}
      <button class="btn primary block mt-lg" data-close>Fechar</button>`, { onClose: () => go('inicio') });
    setTimeout(() => confetti({ count: prs.length ? 260 : 160, power: prs.length ? 1.25 : 1 }), 250);
  }

  draw();
  const clock = setInterval(() => {
    const el = root.querySelector('[data-clock]');
    const s = getState().activeSession;
    if (el && s) el.textContent = fmtDuration((Date.now() - s.startedAt) / 1000);
  }, 1000);

  return () => { clearInterval(clock); stopRest(); };
}
