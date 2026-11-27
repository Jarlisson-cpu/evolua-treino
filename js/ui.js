// Componentes de interface reutilizáveis

const P = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const icons = {
  home: P('<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'),
  dumbbell: P('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>'),
  food: P('<path d="M12 21c-4 0-7-3-7-7.5S8 5 12 7c4-2 7 2 7 6.5S16 21 12 21z"/><path d="M12 7c0-2 1-4 3-4"/>'),
  chart: P('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>'),
  user: P('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>'),
  plus: P('<path d="M12 5v14M5 12h14"/>'),
  minus: P('<path d="M5 12h14"/>'),
  check: P('<path d="m5 12 5 5L20 7"/>'),
  x: P('<path d="M18 6 6 18M6 6l12 12"/>'),
  left: P('<path d="m15 18-6-6 6-6"/>'),
  right: P('<path d="m9 18 6-6-6-6"/>'),
  play: P('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
  trash: P('<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>'),
  edit: P('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
  info: P('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  refresh: P('<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>'),
  clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  fire: P('<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>'),
  drop: P('<path d="M12 3s7 7.5 7 12a7 7 0 0 1-14 0c0-4.5 7-12 7-12z"/>'),
  trophy: P('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3"/>'),
  download: P('<path d="M12 4v12m0 0-5-5m5 5 5-5M4 20h16"/>'),
  upload: P('<path d="M12 20V8m0 0-5 5m5-5 5 5M4 4h16"/>'),
  phone: P('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'),
  scale: P('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8a6 6 0 0 1 8 0l-3 4"/>'),
  kettlebell: P('<path d="M8.5 9.5a3.5 3.5 0 1 1 7 0"/><path d="M7.5 9.5h9c1.8 1.4 3 3.4 3 5.6A6.4 6.4 0 0 1 13 21.5h-2a6.4 6.4 0 0 1-6.5-6.4c0-2.2 1.2-4.2 3-5.6z"/>'),
  bolt: P('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  arm: P('<path d="M3.5 17.5c4 2.3 11 2.3 15-.5 2.4-1.7 2.8-5.3.4-7-1.6-1.1-3.6-.7-4.7.6L12 6.4c-.8-1.6-2.8-2-4-.8L6.5 7l2.7 4.5"/><path d="M14 13.5c1.2-.4 2.3-.2 3 .6"/>'),
  target: P('<circle cx="11" cy="13" r="8.5"/><circle cx="11" cy="13" r="4.8"/><circle cx="11" cy="13" r="1.4" fill="currentColor"/><path d="m12 12 8-8M17 3.5 20.5 4l.5 3.5"/>'),
  crown: P('<path d="M3 8.5 7.5 12 12 5l4.5 7L21 8.5 19 18H5z"/><path d="M5 21h14"/>'),
  calendar: P('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>'),
  bars: P('<path d="M6 20v-5M12 20v-9M18 20V5"/>'),
  heart: P('<path d="M12 20s-7.5-4.6-9-9.3C2 7.4 4.2 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.8 1.3-1.7 2.7-2.8 4.7-2.8 3.1 0 5.3 2.9 4.3 6.2-1.5 4.7-9 9.3-9 9.3z"/>'),
  run: P('<circle cx="14.5" cy="4.5" r="2"/><path d="m7 21 3.5-6 3 2.5V22M5.5 11l3-3.5 4 .5 2.5 3.5 3 1M10.5 15l1.5-6"/>'),
  logo: `<svg viewBox="0 0 48 48"><defs><linearGradient id="bm-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".5" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff3d1f"/></linearGradient></defs>
    <g fill="url(#bm-g)"><path d="M14 5h31l-3.2 8.5H11z"/><path d="M9.5 19.5h24l-3.2 8.5H6.3z"/><path d="M5 34h31l-3.2 8.5H1.8z"/><path d="M14 5h9.5L13 42.5H1.8z" opacity=".9"/></g></svg>`,
  brush: `<svg viewBox="0 0 220 16" preserveAspectRatio="none"><defs><linearGradient id="br-g" x1="0" x2="1"><stop offset="0" stop-color="#ffb347"/><stop offset=".6" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ff3d1f" stop-opacity=".2"/></linearGradient></defs>
    <path class="brush-ln" pathLength="1" d="M3 10C60 4 140 3 216 6" stroke="url(#br-g)" stroke-width="5.5" stroke-linecap="round" fill="none"/><path class="brush-ln" pathLength="1" d="M30 13.5c50-3 110-3.5 150-2" stroke="#ff7a1a" stroke-width="2" stroke-linecap="round" opacity=".55" fill="none"/></svg>`,
};

export const THEMES = ['', 'theme-blue', 'theme-purple', 'theme-green', 'theme-pink', 'theme-cyan'];
export const dayTheme = (i) => THEMES[i % THEMES.length];

/** Arte do card de treino conforme o foco do dia */
export function dayArt(day) {
  const f = `${day.name} ${day.focus || ''}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (/perna|inferior|quadri|glute|posterior/.test(f)) return icons.kettlebell;
  if (/corpo inteiro|full/.test(f)) return icons.fire;
  if (/cardio|hiit/.test(f)) return icons.bolt;
  if (/braco|biceps/.test(f) && !/peito|costas/.test(f)) return icons.arm;
  return icons.dumbbell;
}

export const dayLetter = (day, i) => (day.name.match(/Treino\s+([A-Z])\b/)?.[1]) || 'ABCDEFGHIJ'[i] || '•';

let brandId = 0;
export function brand() {
  const logo = icons.logo.replaceAll('bm-g', `bm-g${++brandId}`); // id único: o degradê some se o 1º estiver escondido
  return `<a href="#/inicio" class="brand"><span class="brand-mark">${logo}</span>
    <span><div class="brand-name">EVOL<b>UA</b></div><div class="brand-tag">MAIS FORTE. TODO DIA.</div></span></a>`;
}

export function toast(msg, ms = 2400) {
  document.querySelectorAll('.toast').forEach((t) => t.remove());
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 260);
}

/** Abre uma janela inferior (bottom sheet). Retorna { el, close } */
export function openSheet(html, { onClose } = {}) {
  const backdrop = document.createElement('div');
  backdrop.className = 'sheet-backdrop';
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.innerHTML = `<div class="grab"></div>${html}`;
  document.body.append(backdrop, sheet);
  document.body.style.overflow = 'hidden';
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    sheet.classList.add('closing');
    backdrop.classList.add('closing');
    setTimeout(() => {
      backdrop.remove();
      sheet.remove();
      if (!document.querySelector('.sheet:not(.closing)')) document.body.style.overflow = '';
      onClose?.();
    }, 200);
  };
  backdrop.addEventListener('click', close);
  sheet.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', close));
  return { el: sheet, close };
}

export function confirmSheet({ title, text, ok = 'Confirmar', danger = false }) {
  return new Promise((resolve) => {
    let result = false;
    const { el, close } = openSheet(
      `<h2>${title}</h2>${text ? `<p class="muted" style="margin-top:-6px">${text}</p>` : ''}
       <div class="grid-2 mt-lg"><button class="btn ghost" data-close>Cancelar</button>
       <button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${ok}</button></div>`,
      { onClose: () => resolve(result) }
    );
    el.querySelector('[data-ok]').addEventListener('click', () => { result = true; close(); });
  });
}

/** Liga eventos de clique por data-action dentro de root */
export function bindActions(root, handlers) {
  root.querySelectorAll('[data-action]').forEach((el) => {
    const name = el.dataset.action;
    if (handlers[name]) el.addEventListener('click', (e) => handlers[name](el, e));
  });
}

export function progressBar(pct, color) {
  const w = Math.max(0, Math.min(100, pct));
  return `<div class="bar"><i style="width:${w}%;${color ? `background:${color}` : ''}"></i></div>`;
}

let ringId = 0;
/** Anel de progresso com degradê e brilho */
export function ring(pct, { size = 132, stroke = 12, colors = ['#2f80ff', '#ff7a1a'], label = '', sub = '', sub2 = '', icon = '' } = {}) {
  const id = `rg${++ringId}`;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, pct));
  const glow = colors[colors.length - 1];
  return `<div class="ring-wrap" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
      <defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0">${colors.map((col, i) => `<stop offset="${i / Math.max(1, colors.length - 1)}" stop-color="${col}"/>`).join('')}</linearGradient></defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="rgba(255,255,255,.06)" stroke-width="${stroke}" fill="none"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r - stroke / 2 - 4}" stroke="rgba(255,255,255,.04)" stroke-width="1" fill="rgba(6,8,14,.6)"/>
      <circle class="ring-prog" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="url(#${id})" stroke-width="${stroke}" fill="none"
        stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - Math.max(p, 0.001))}"
        style="--c:${c};transition:stroke-dashoffset .8s ease;filter:drop-shadow(0 0 6px ${glow})"/>
    </svg>
    <div class="ring-label">${icon ? `<div class="ic">${icon}</div>` : ''}<div class="v">${label}</div><div class="l">${sub}</div>${sub2 ? `<div class="s">${sub2}</div>` : ''}</div>
  </div>`;
}

export function macroBars(cur, tgt) {
  const m = (name, cls, color, v, t) => `<div class="macro">
    <div class="top"><span class="${cls}">${name}</span><b class="num">${Math.round(v)}<span class="dim">/${t}g</span></b></div>
    ${progressBar((v / t) * 100, color)}</div>`;
  return `<div class="macro-row">
    ${m('Proteína', 'c-p', 'var(--protein)', cur.p, tgt.protein)}
    ${m('Carbo', 'c-c', 'var(--carbs)', cur.c, tgt.carbs)}
    ${m('Gordura', 'c-f', 'var(--fat)', cur.f, tgt.fat)}
  </div>`;
}

// =====================================================================
// MOVIMENTO: entrada em cascata, números contando, onda no toque, confete
// =====================================================================
/** Animações: 'on' (padrão), 'off' ou 'auto' (segue o sistema) */
export function motionOff(pref) {
  if (pref === 'off') return true;
  if (pref === 'auto') return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return false;
}
export function applyMotionPref(pref) { document.body.classList.toggle('no-motion', motionOff(pref)); }
export const reducedMotion = () => document.body.classList.contains('no-motion');

const REVEAL = '.topbar, .hero-head, .d-stats, .stats-row, .mini-stat, .card, .stat, .wo-card, .goal-banner, .section-title, .list, .seg, .date-nav, .ex-card, .chips, .week .dot, .feature, .choice, .day-card, .zone-card, .onb .brand, .hero-title, .onb .lead';

/** Faz os elementos da tela entrarem em cascata */
export function revealAll(root) {
  if (reducedMotion()) return;
  let i = 0;
  root.querySelectorAll(REVEAL).forEach((el) => {
    if (el.closest('.sheet')) return;
    const r = el.getBoundingClientRect();
    if (r.top > window.innerHeight + 200) return; // fora da tela: aparece sem esperar
    el.style.setProperty('--d', `${Math.min(i++ * 45, 750)}ms`);
    el.classList.add('reveal');
  });
}

/** Números grandes contam de 0 até o valor */
export function countUp(root) {
  if (reducedMotion()) return;
  root.querySelectorAll('.ring-label .v, .mini-stat .v, .zone-card .big, .stat .v, .big-num').forEach((el) => {
    const node = [...el.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.textContent));
    if (!node || node.textContent.includes(':')) return;
    const txt = node.textContent;
    const m = txt.match(/\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/);
    if (!m) return;
    const raw = m[0];
    const dec = (raw.split(',')[1] || '').length;
    const target = parseFloat(raw.replace(/\./g, '').replace(',', '.'));
    if (!target) return;
    const fmt = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    const t0 = performance.now() + 250;
    const dur = 1100;
    node.textContent = txt.replace(raw, fmt(0));
    const step = (now) => {
      const p = Math.max(0, Math.min(1, (now - t0) / dur));
      const e = 1 - Math.pow(1 - p, 3);
      node.textContent = txt.replace(raw, fmt(target * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

/** Onda ao tocar nos botões (ligada uma vez para o app inteiro) */
export function initRipple() {
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.btn, .wo-btn, .chip, .check, .icon-btn, .choice, .seg button, .list-item, .nav a');
    if (!el || reducedMotion()) return;
    const r = el.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement('span');
    s.className = 'ripple';
    s.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    el.appendChild(s);
    setTimeout(() => s.remove(), 700);
  }, { passive: true });
}

/** Confete! Origem em {x, y} (px) ou no topo da tela */
export function confetti({ x, y, count = 140, spread = 1, power = 1 } = {}) {
  if (reducedMotion()) return;
  const c = document.createElement('canvas');
  c.className = 'confetti-canvas';
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');
  ctx.scale(dpr, dpr);
  const colors = ['#ff7a1a', '#ffb347', '#ff3d1f', '#2f80ff', '#8b5cf6', '#22d39a', '#ffc23d', '#ffffff'];
  const ox = x ?? innerWidth / 2, oy = y ?? innerHeight * 0.35;
  const parts = Array.from({ length: count }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.2 * spread;
    const v = (6 + Math.random() * 9) * power;
    return { x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35, col: colors[(Math.random() * colors.length) | 0], life: 0 };
  });
  const t0 = performance.now();
  const frame = (now) => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    const el = now - t0;
    for (const p of parts) {
      p.vy += 0.32; p.vx *= 0.985; p.vy *= 0.985;
      p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - el / 2200);
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.col;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2)));
      ctx.restore();
    }
    if (el < 2300) requestAnimationFrame(frame); else c.remove();
  };
  requestAnimationFrame(frame);
}

/** Confete saindo de um elemento */
export function confettiFrom(el, opts = {}) {
  const r = el.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, ...opts });
}
