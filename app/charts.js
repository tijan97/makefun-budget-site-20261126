// HearthBudget charts: plain SVG, no library. Every chart is drawn from the
// numbers passed in, so the pictures always match the tables beside them.

import { CATEGORY_COLORS, money } from './data.js';

// Donut of spending by category. Returns an SVG string plus a legend list.
export function donutChart(byCategory) {
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (!total) return '<p class="empty">No spending recorded this month yet.</p>';
  const size = 200, r = 80, cx = size / 2, cy = size / 2;
  let angle = -Math.PI / 2;
  const slices = entries.map(([cat, value]) => {
    const frac = value / total;
    const a0 = angle, a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const color = CATEGORY_COLORS[cat] || '#8a8a7a';
    return `<path d="M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${color}"><title>${cat}: ${money(value)}</title></path>`;
  }).join('');
  const hole = `<circle cx="${cx}" cy="${cy}" r="46" fill="#fffdf8"></circle>`;
  const center = `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" font-weight="700" fill="#22301f">${money(total)}</text>`
    + `<text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="11" fill="#6b7263">spent</text>`;
  const legend = entries.map(([cat, value]) => {
    const color = CATEGORY_COLORS[cat] || '#8a8a7a';
    const pct = Math.round((value / total) * 100);
    return `<li><span class="sw" style="background:${color}"></span>${cat}<span class="lv">${money(value)} · ${pct}%</span></li>`;
  }).join('');
  return `<div class="chart-wrap">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img"
      aria-label="Donut chart of spending by category, total ${money(total)}">${slices}${hole}${center}</svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

// Monthly bars: one bar per month, income in green, spending in red, side by side.
export function monthlyBars(months) {
  // months: [{ label, income, spending }]
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.spending]));
  const w = 460, h = 220, padL = 8, padB = 26, padT = 12;
  const plotH = h - padT - padB;
  const slot = (w - padL * 2) / months.length;
  const barW = Math.min(34, slot / 3);
  const bars = months.map((m, i) => {
    const x = padL + i * slot + slot / 2;
    const ih = (m.income / max) * plotH;
    const sh = (m.spending / max) * plotH;
    return `<rect x="${(x - barW - 3).toFixed(1)}" y="${(padT + plotH - ih).toFixed(1)}" width="${barW}" height="${ih.toFixed(1)}" fill="#2e6b3e" rx="2"><title>${m.label} income ${money(m.income)}</title></rect>`
      + `<rect x="${(x + 3).toFixed(1)}" y="${(padT + plotH - sh).toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" fill="#b23a2e" rx="2"><title>${m.label} spending ${money(m.spending)}</title></rect>`
      + `<text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="12" fill="#6b7263">${m.label}</text>`;
  }).join('');
  const key = `<g font-size="12" fill="#22301f"><rect x="${padL}" y="0" width="10" height="10" fill="#2e6b3e"></rect><text x="${padL + 14}" y="10">Income</text><rect x="${padL + 84}" y="0" width="10" height="10" fill="#b23a2e"></rect><text x="${padL + 98}" y="10">Spending</text></g>`;
  return `<svg width="100%" viewBox="0 0 ${w} ${h}" role="img"
    aria-label="Bar chart comparing income and spending by month">${key}${bars}</svg>`;
}

// Simple horizontal bar list used on the dashboard for the top categories.
export function categoryBars(byCategory, budgets) {
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (!entries.length) return '<p class="empty">No spending recorded this month yet.</p>';
  const max = Math.max(...entries.map(([, v]) => v));
  return entries.map(([cat, value]) => {
    const pct = Math.round((value / max) * 100);
    const limit = budgets[cat] || 0;
    const over = limit > 0 && value > limit;
    return `<div class="bar-row"><span class="cat">${cat}</span>`
      + `<span class="bar${over ? ' over' : ''}"><span style="width:${pct}%"></span></span>`
      + `<span class="nums">${money(value)}${limit ? ` <small>of ${money(limit)}</small>` : ''}</span></div>`;
  }).join('');
}
