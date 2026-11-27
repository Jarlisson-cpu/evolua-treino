// Gráficos em SVG (sem bibliotecas externas — funcionam offline)
import { fmtDate, fmtNum } from './utils.js';

/**
 * Gráfico de linha.
 * points: [{ x: Date|string, y: number }]
 */
export function lineChart(points, { height = 180, color = 'var(--accent)', unit = '', dec = 1, id = 'lc' } = {}) {
  if (!points.length) return '';
  const W = 340, H = height, padL = 34, padR = 12, padT = 16, padB = 24;
  const xs = points.map((p) => new Date(p.x).getTime());
  const ys = points.map((p) => p.y);
  let minY = Math.min(...ys), maxY = Math.max(...ys);
  if (minY === maxY) { minY -= 1; maxY += 1; }
  const padY = (maxY - minY) * 0.15;
  minY -= padY; maxY += padY;
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const sx = (x) => (maxX === minX ? (padL + W - padR) / 2 : padL + ((x - minX) / (maxX - minX)) * (W - padL - padR));
  const sy = (y) => padT + (1 - (y - minY) / (maxY - minY)) * (H - padT - padB);

  const pts = points.map((p, i) => [sx(xs[i]), sy(p.y)]);
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${path} L${pts[pts.length - 1][0].toFixed(1)},${H - padB} L${pts[0][0].toFixed(1)},${H - padB} Z`;

  const grid = [0, 0.5, 1].map((t) => {
    const v = minY + padY + t * (maxY - minY - 2 * padY);
    const y = sy(v);
    return `<line x1="${padL}" x2="${W - padR}" y1="${y}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 4"/>
      <text x="${padL - 6}" y="${y + 3}" text-anchor="end">${fmtNum(v, v < 20 ? 1 : 0)}</text>`;
  }).join('');

  const showDots = points.length <= 30;
  const dots = showDots
    ? pts.map(([x, y], i) => `<circle class="dt" style="--k:${i}" cx="${x}" cy="${y}" r="${i === pts.length - 1 ? 4.5 : 3}" fill="${i === pts.length - 1 ? color : 'var(--surface)'}" stroke="${color}" stroke-width="2"/>`).join('')
    : '';
  const last = points[points.length - 1];
  const [lx, ly] = pts[pts.length - 1];
  const labelX = Math.min(lx, W - padR - 30);

  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico">
    <defs><linearGradient id="${id}-g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${color}" stop-opacity=".28"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    ${grid}
    <path class="ar" d="${area}" fill="url(#${id}-g)"/>
    <path class="ln" pathLength="1" d="${path}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
    ${dots}
    <text x="${labelX}" y="${Math.max(12, ly - 10)}" text-anchor="middle" style="fill:var(--text);font-weight:700;font-size:11px">${fmtNum(last.y, dec)}${unit}</text>
    <text x="${padL}" y="${H - 6}">${fmtDate(points[0].x)}</text>
    ${points.length > 1 ? `<text x="${W - padR}" y="${H - 6}" text-anchor="end">${fmtDate(last.x)}</text>` : ''}
  </svg>`;
}

/** Gráfico de barras. data: [{ label, value }] */
export function barChart(data, { height = 150, color = 'var(--accent)', highlightLast = true } = {}) {
  const W = 340, H = height, padT = 18, padB = 22, gap = 8;
  const max = Math.max(1, ...data.map((d) => d.value));
  const bw = (W - gap * (data.length - 1)) / data.length;
  const bars = data.map((d, i) => {
    const h = (d.value / max) * (H - padT - padB);
    const x = i * (bw + gap);
    const y = H - padB - h;
    const isLast = highlightLast && i === data.length - 1;
    return `<rect class="br" style="--k:${i}" x="${x}" y="${H - padB - Math.max(h, 3)}" width="${bw}" height="${Math.max(h, 3)}" rx="5"
        fill="${d.value ? color : 'var(--surface-3)'}" opacity="${isLast || !highlightLast ? 1 : 0.55}"/>
      ${d.value ? `<text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" style="fill:var(--muted);font-weight:700">${d.display ?? d.value}</text>` : ''}
      <text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${d.label}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gráfico de barras">${bars}</svg>`;
}

/** Mini-gráfico (sparkline) */
export function sparkline(values, { w = 110, h = 36, color = 'var(--accent)' } = {}) {
  if (values.length < 2) return '';
  const min = Math.min(...values), max = Math.max(...values);
  const r = max - min || 1;
  const pts = values.map((v, i) => `${((i / (values.length - 1)) * (w - 4) + 2).toFixed(1)},${(h - 3 - ((v - min) / r) * (h - 6)).toFixed(1)}`);
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline class="ln" pathLength="1" points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
