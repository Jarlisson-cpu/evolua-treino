// Perfil, metas, configurações, instalação e backup
import { getState, update, exportData, importData, resetAll } from '../store.js';
import { targets, GOALS, LEVELS, ACTIVITY, imc } from '../calc.js';
import { icons, openSheet, confirmSheet, toast, bindActions, applyMotionPref, confetti } from '../ui.js';
import { esc, fmtNum, dateKey } from '../utils.js';
import { go } from '../app.js';

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);

export function render(root) {
  const st = getState();
  const p = st.profile;
  const t = targets(p);
  const i = imc(p.weight, p.height);

  const row = (label, value) => `<div class="row between" style="padding:9px 0;border-top:1px solid var(--border)"><span class="muted small">${label}</span><b class="small">${value}</b></div>`;

  root.innerHTML = `<div class="page">
    <div class="topbar"><div class="row"><div class="avatar" style="width:52px;height:52px;font-size:22px;background:var(--accent);color:var(--accent-ink)">${esc(p.name[0]?.toUpperCase() || '?')}</div>
      <div><h1 style="font-size:22px">${esc(p.name)}</h1><div class="sub">${GOALS[p.goal].emoji} ${GOALS[p.goal].label} · ${LEVELS[p.level].label}</div></div></div></div>

    <div class="profile-grid">
    <div class="card">
      <div class="card-head"><h3>Seus dados</h3><button class="btn sm ghost" data-action="edit">${icons.edit} Editar</button></div>
      ${row('Sexo', p.sex === 'M' ? 'Masculino' : 'Feminino')}
      ${row('Idade', `${p.age} anos`)}
      ${row('Altura', `${p.height} cm`)}
      ${row('Peso atual', `${fmtNum(p.weight, 1)} kg`)}
      ${row('IMC', `${fmtNum(i.value, 1)} · ${i.label}`)}
      ${row('Treinos por semana', `${p.daysPerWeek}x`)}
      ${row('Atividade diária', ACTIVITY[p.activity].label)}
      ${row('Alimentação', p.diet === 'vegetariano' ? 'Vegetariana' : 'Onívora')}
    </div>

    <div class="card">
      <div class="card-head"><h3>Metas diárias</h3><span class="badge accent">automático</span></div>
      <div class="grid-2">
        <div class="stat"><div class="v num">${fmtNum(t.kcal)}</div><div class="l">kcal / dia</div></div>
        <div class="stat"><div class="v num c-w">${(t.water / 1000).toFixed(1).replace('.', ',')} L</div><div class="l">Água</div></div>
        <div class="stat"><div class="v num c-p">${t.protein} g</div><div class="l">Proteína (${fmtNum(t.protein / p.weight, 1)} g/kg)</div></div>
        <div class="stat"><div class="v num c-c">${t.carbs} g</div><div class="l">Carboidrato</div></div>
        <div class="stat"><div class="v num c-f">${t.fat} g</div><div class="l">Gordura</div></div>
        <div class="stat"><div class="v num">${fmtNum(t.tdee)}</div><div class="l">Gasto diário est.</div></div>
      </div>
      <p class="muted xs mt">Calculado pela fórmula Mifflin-St Jeor com seu nível de atividade e objetivo. As metas se atualizam quando você registra um novo peso.</p>
    </div>
    </div>

    <div class="section-title"><h2>Configurações</h2></div>
    <div class="list">
      <div class="list-item"><div class="grow"><div class="title">Descanso padrão</div><div class="meta">Para exercícios adicionados no treino</div></div>
        <select class="input" style="width:110px;height:40px" data-rest>${[45, 60, 75, 90, 120, 150, 180].map((s) => `<option value="${s}" ${st.settings.restDefault === s ? 'selected' : ''}>${s}s</option>`).join('')}</select></div>
      <div class="list-item"><div class="grow"><div class="title">Som no fim do descanso</div><div class="meta">Bipe + vibração</div></div>
        <button class="chip ${st.settings.sound ? 'active' : ''}" data-action="sound">${st.settings.sound ? 'Ligado' : 'Desligado'}</button></div>
      <div class="list-item"><div class="grow"><div class="title">Animações e efeitos</div><div class="meta">Transições, brilhos e confete</div></div>
        <div class="seg" style="width:210px;flex-shrink:0">${[['on', 'Ligado'], ['auto', 'Auto'], ['off', 'Desligado']].map(([k, l]) => `<button data-motion="${k}" class="${(st.settings.motion || 'on') === k ? 'active' : ''}" style="font-size:12px;height:32px">${l}</button>`).join('')}</div></div>
    </div>

    <div class="section-title"><h2>App no celular</h2></div>
    <div class="card">
      <div class="row"><span style="font-size:28px">📱</span><div class="grow"><b>${isStandalone() ? 'App instalado ✅' : 'Instale o Evolua'}</b>
        <div class="muted small">${isStandalone() ? 'Você está usando a versão instalada.' : 'Acesse pela tela inicial, em tela cheia e funcionando offline.'}</div></div></div>
      ${isStandalone() ? '' : `<button class="btn primary block mt" data-action="install">${icons.download} Instalar app</button>`}
    </div>

    <div class="section-title"><h2>Seus dados</h2></div>
    <div class="list">
      <button class="list-item" data-action="export"><span class="icon-btn sm">${icons.download}</span><div class="grow"><div class="title">Exportar backup</div><div class="meta">Baixa um arquivo com todo o seu histórico</div></div></button>
      <button class="list-item" data-action="import"><span class="icon-btn sm">${icons.upload}</span><div class="grow"><div class="title">Importar backup</div><div class="meta">Restaura dados de outro aparelho</div></div></button>
      <button class="list-item" data-action="reset"><span class="icon-btn sm" style="color:var(--bad)">${icons.trash}</span><div class="grow"><div class="title" style="color:var(--bad)">Apagar todos os dados</div><div class="meta">Começar do zero</div></div></button>
    </div>
    <input type="file" accept="application/json,.json" data-file hidden />
    <p class="center dim xs mt-lg">Evolua v1.0 · Seus dados ficam salvos neste aparelho.<br/>As recomendações não substituem orientação de profissionais de educação física e nutrição.</p>
  </div>`;

  root.querySelectorAll('[data-motion]').forEach((b) => b.addEventListener('click', () => {
    update((s) => { s.settings.motion = b.dataset.motion; });
    applyMotionPref(b.dataset.motion);
    render(root);
    if (b.dataset.motion !== 'off') confetti({ count: 80 });
    toast(b.dataset.motion === 'off' ? 'Animações desligadas' : b.dataset.motion === 'auto' ? 'Animações seguem o sistema' : 'Animações ligadas ✨');
  }));

  root.querySelector('[data-rest]').addEventListener('change', (e) => {
    update((s) => { s.settings.restDefault = Number(e.target.value); });
    toast('Descanso padrão atualizado');
  });

  const file = root.querySelector('[data-file]');
  file.addEventListener('change', async () => {
    const f = file.files[0];
    if (!f) return;
    const ok = await confirmSheet({ title: 'Importar backup?', text: 'Os dados atuais deste aparelho serão substituídos pelos do arquivo.', ok: 'Importar', danger: true });
    if (!ok) { file.value = ''; return; }
    try {
      importData(await f.text());
      toast('Backup restaurado ✅');
      go('inicio');
    } catch (err) {
      toast('Não foi possível importar: ' + err.message);
    }
    file.value = '';
  });

  bindActions(root, {
    edit: () => go('onboarding/editar'),
    sound: () => { update((s) => { s.settings.sound = !s.settings.sound; }); render(root); },
    install: async () => {
      const prompt = window.__installPrompt;
      if (prompt) {
        prompt.prompt();
        const r = await prompt.userChoice;
        if (r.outcome === 'accepted') toast('Instalando… ✅');
        window.__installPrompt = null;
        return;
      }
      openSheet(`<h2>Como instalar</h2>
        ${isIOS() ? `<p><b>iPhone (Safari):</b></p><ol class="muted"><li>Toque no botão <b>Compartilhar</b> (quadrado com seta ↑)</li><li>Role e toque em <b>Adicionar à Tela de Início</b></li><li>Toque em <b>Adicionar</b></li></ol>`
          : `<p><b>Android (Chrome):</b></p><ol class="muted"><li>Toque no menu <b>⋮</b> no canto superior</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b></li></ol>
             <p><b>iPhone (Safari):</b></p><ol class="muted"><li>Toque em <b>Compartilhar</b> ↑</li><li><b>Adicionar à Tela de Início</b></li></ol>
             <p><b>Computador (Chrome/Edge):</b> clique no ícone de instalar na barra de endereço.</p>`}
        <button class="btn primary block mt" data-close>Entendi</button>`);
    },
    export: () => {
      const blob = new Blob([exportData()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `evolua-backup-${dateKey()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      toast('Backup exportado ✅');
    },
    import: () => file.click(),
    reset: async () => {
      const ok = await confirmSheet({ title: 'Apagar todos os dados?', text: 'Perfil, treinos, medidas e diário alimentar serão apagados deste aparelho. Faça um backup antes se quiser guardar.', ok: 'Apagar tudo', danger: true });
      if (!ok) return;
      resetAll();
      go('onboarding');
    },
  });
}
