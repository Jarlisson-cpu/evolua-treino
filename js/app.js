// Ponto de entrada: roteador, navegação e registro do service worker (PWA)
import { getState } from './store.js';
import { icons, brand, revealAll, countUp, initRipple, applyMotionPref } from './ui.js';
import { GOALS } from './calc.js';
import { esc } from './utils.js';
import * as onboarding from './views/onboarding.js';
import * as dashboard from './views/dashboard.js';
import * as treino from './views/treino.js';
import * as sessao from './views/sessao.js';
import * as dieta from './views/dieta.js';
import * as evolucao from './views/evolucao.js';
import * as perfil from './views/perfil.js';

const routes = {
  inicio: { view: dashboard, nav: true },
  treino: { view: treino, nav: true },
  sessao: { view: sessao, nav: false },
  dieta: { view: dieta, nav: true },
  evolucao: { view: evolucao, nav: true },
  perfil: { view: perfil, nav: true },
  onboarding: { view: onboarding, nav: false },
};

const NAV = [
  ['inicio', 'Início', icons.home],
  ['treino', 'Treino', icons.dumbbell],
  ['dieta', 'Dieta', icons.food],
  ['evolucao', 'Evolução', icons.chart],
  ['perfil', 'Perfil', icons.user],
];

const app = document.getElementById('app');
const nav = document.getElementById('nav');
let cleanup = null;

export function go(path) {
  if (location.hash === `#/${path}`) render();
  else location.hash = `#/${path}`;
}

function parse() {
  const [name, ...rest] = location.hash.replace(/^#\/?/, '').split('/');
  return { name: name || 'inicio', params: rest };
}

function render() {
  let { name, params } = parse();
  const st = getState();
  if (!st.profile && name !== 'onboarding') { location.replace('#/onboarding'); return; }
  if (!routes[name]) name = 'inicio';
  const route = routes[name];

  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  document.querySelectorAll('.sheet, .sheet-backdrop').forEach((e) => e.remove());
  document.body.style.overflow = '';

  nav.classList.toggle('hidden', !route.nav);
  document.body.classList.toggle('has-nav', !!route.nav);
  const p = st.profile;
  nav.innerHTML = `<div class="nav-brand">${brand()}</div>` + NAV.map(([k, label, ic]) =>
    `<a href="#/${k}" class="${k === name ? 'active' : ''}" aria-label="${label}"><span class="ico-wrap">${ic}</span>${label}</a>`
  ).join('') + (p ? `<a href="#/perfil" class="nav-user"><span class="avatar-ring"><span>${esc(p.name[0]?.toUpperCase() || '?')}</span></span>
    <span><b>${esc(p.name)}</b><small>${GOALS[p.goal]?.emoji || ''} ${GOALS[p.goal]?.label || ''}</small></span></a>` : '');

  app.innerHTML = '';
  cleanup = route.view.render(app, params) || null;
  window.scrollTo(0, 0);

  // efeitos de entrada (só na troca de tela, não a cada atualização interna)
  app.classList.add('anim');
  clearTimeout(animTimer);
  animTimer = setTimeout(() => app.classList.remove('anim'), 2600);
  revealAll(app);
  countUp(app);
}
let animTimer = null;

window.addEventListener('hashchange', render);
initRipple();
applyMotionPref(getState().settings.motion || 'on');
render();

// tela de abertura
const splash = document.getElementById('splash');
if (splash) {
  setTimeout(() => { splash.classList.add('hide'); setTimeout(() => splash.remove(), 600); }, 900);
}

// Instalação como app (PWA)
window.__installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  window.__installPrompt = e;
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW não registrado', err));
  });
}
