// HearthBudget data: one household's money. Everything lives in localStorage;
// the seed below is the Alvarez household's November 2026 month, plus October
// for the two-month comparison in Reports.

export const CATEGORIES = [
  'Groceries', 'Dining Out', 'Housing', 'Utilities', 'Transport',
  'Health', 'Entertainment', 'Clothing', 'Kids', 'Savings', 'Other',
];

export const CATEGORY_COLORS = {
  Groceries: '#2e6b3e', 'Dining Out': '#d98a1f', Housing: '#3d6d9e',
  Utilities: '#2f7d7a', Transport: '#6d5a9e', Health: '#b23a2e',
  Entertainment: '#c25e8a', Clothing: '#8a6d3b', Kids: '#4a7a3f',
  Savings: '#1e4a2a', Other: '#8a8a7a',
};

const STORAGE_KEY = 'hearthbudget-v1';

function seedTransactions() {
  // [date, description, category, amount] — amount > 0 is money in, < 0 money out.
  const rows = [
    ['2026-11-01', 'Maya — salary, Northside Clinic', 'Income', 3850],
    ['2026-11-01', 'Jordan — salary, Meridian Logistics', 'Income', 3420],
    ['2026-11-02', 'Riverside Market — weekly shop', 'Groceries', -186.40],
    ['2026-11-02', 'Mortgage — First Federal', 'Housing', -1480],
    ['2026-11-03', 'City power & light', 'Utilities', -142.75],
    ['2026-11-03', 'Green Leaf Pharmacy', 'Health', -38.20],
    ['2026-11-04', 'Bus passes — Maya & Jordan', 'Transport', -96],
    ['2026-11-05', 'Riverside Market — weekly shop', 'Groceries', -172.10],
    ['2026-11-06', 'Pasta night — Trattoria Bruno', 'Dining Out', -64.50],
    ['2026-11-07', 'Kids: Leo soccer fees (term)', 'Kids', -120],
    ['2026-11-07', 'Cinema — family film night', 'Entertainment', -42],
    ['2026-11-08', 'Water bill', 'Utilities', -58.30],
    ['2026-11-09', 'Riverside Market — weekly shop', 'Groceries', -198.65],
    ['2026-11-10', 'Fuel — Jordan’s car', 'Transport', -54.20],
    ['2026-11-11', 'Internet & mobile', 'Utilities', -89.99],
    ['2026-11-12', 'Dentist — Ana check-up', 'Health', -85],
    ['2026-11-13', 'Takeaway — Thai Orchid', 'Dining Out', -38.75],
    ['2026-11-14', 'Riverside Market — weekly shop', 'Groceries', -164.30],
    ['2026-11-15', 'Transfer to emergency fund', 'Savings', -400],
    ['2026-11-16', 'Kids: Ana ballet shoes', 'Clothing', -46.90],
    ['2026-11-17', 'Jordan — freelance delivery shift', 'Income', 210],
    ['2026-11-18', 'Riverside Market — weekly shop', 'Groceries', -177.55],
    ['2026-11-19', 'Streaming — films & music', 'Entertainment', -24.98],
    ['2026-11-20', 'Home insurance (monthly)', 'Housing', -96.40],
    ['2026-11-21', 'Farmers’ market — Saturday', 'Groceries', -58.20],
    ['2026-11-22', 'Brunch — The Corner Café', 'Dining Out', -47.30],
    ['2026-11-23', 'Kids: school lunch top-up', 'Kids', -60],
    ['2026-11-24', 'Fuel — Maya’s car', 'Transport', -48.60],
    ['2026-11-25', 'Riverside Market — weekly shop', 'Groceries', -183.15],
    ['2026-11-26', 'Maya — overtime, Northside Clinic', 'Income', 145],
    // October, for the month-to-month report.
    ['2026-10-01', 'Maya — salary, Northside Clinic', 'Income', 3850],
    ['2026-10-01', 'Jordan — salary, Meridian Logistics', 'Income', 3420],
    ['2026-10-02', 'Mortgage — First Federal', 'Housing', -1480],
    ['2026-10-03', 'Riverside Market — weekly shop', 'Groceries', -205.40],
    ['2026-10-05', 'City power & light', 'Utilities', -158.20],
    ['2026-10-07', 'Riverside Market — weekly shop', 'Groceries', -178.90],
    ['2026-10-09', 'Takeaway — Thai Orchid', 'Dining Out', -52.10],
    ['2026-10-12', 'Fuel — both cars', 'Transport', -118.45],
    ['2026-10-14', 'Riverside Market — weekly shop', 'Groceries', -191.25],
    ['2026-10-16', 'Dentist — Leo filling', 'Health', -140],
    ['2026-10-18', 'Kids: Leo birthday party', 'Kids', -185],
    ['2026-10-21', 'Riverside Market — weekly shop', 'Groceries', -169.80],
    ['2026-10-23', 'Cinema + bowling', 'Entertainment', -68],
    ['2026-10-25', 'Transfer to emergency fund', 'Savings', -300],
    ['2026-10-27', 'Winter coats — Leo & Ana', 'Clothing', -132.50],
    ['2026-10-28', 'Internet & mobile', 'Utilities', -89.99],
    ['2026-10-30', 'Brunch — The Corner Café', 'Dining Out', -51.40],
  ];
  return rows.map(([date, description, category, amount], i) => ({
    id: `seed-${i + 1}`, date, description, category, amount,
  }));
}

function seedState() {
  return {
    household: 'The Alvarez household',
    members: ['Maya', 'Jordan', 'Leo (9)', 'Ana (6)'],
    month: '2026-11',
    budgets: {
      Groceries: 1200, 'Dining Out': 220, Housing: 1580, Utilities: 320,
      Transport: 260, Health: 150, Entertainment: 120, Clothing: 100,
      Kids: 260, Savings: 400, Other: 80,
    },
    goals: [
      { id: 'g1', name: 'Emergency fund — 3 months of bills', target: 9000, saved: 6240, deadline: '2027-06-30', note: '$400 a month, auto-transfer on the 15th.' },
      { id: 'g2', name: 'Summer holiday — Lakeside cabin', target: 2400, saved: 1480, deadline: '2027-05-15', note: 'Two weeks by the lake, Leo and Ana included.' },
      { id: 'g3', name: 'New washing machine', target: 650, saved: 650, deadline: '2026-11-30', note: 'Fully funded — order it this weekend.' },
      { id: 'g4', name: 'Leo’s bike fund', target: 320, saved: 145, deadline: '2027-03-01', note: 'Leo adds $10 of pocket money a week.' },
    ],
    bills: [
      { name: 'Mortgage — First Federal', amount: 1480, due: '1st', paid: true },
      { name: 'City power & light', amount: 142.75, due: '3rd', paid: true },
      { name: 'Internet & mobile', amount: 89.99, due: '11th', paid: true },
      { name: 'Water bill', amount: 58.30, due: '8th', paid: true },
      { name: 'Home insurance', amount: 96.40, due: '20th', paid: true },
      { name: 'Streaming — films & music', amount: 24.98, due: '19th', paid: true },
      { name: 'Car insurance — Maya', amount: 112, due: '28th', paid: false },
    ],
    transactions: seedTransactions(),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch { /* corrupted storage: fall through to the seed */ }
  return seedState();
}

export function saveState(state) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* private mode */ }
}

export function resetState() {
  const fresh = seedState();
  saveState(fresh);
  return fresh;
}

// --- Small helpers shared by the views -------------------------------------

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function monthTx(state, ym) {
  return state.transactions.filter((t) => t.date.startsWith(ym));
}

export function monthIncome(state, ym) {
  return monthTx(state, ym).filter((t) => t.amount > 0)
    .reduce((s, t) => s + t.amount, 0);
}

export function monthSpending(state, ym) {
  return monthTx(state, ym).filter((t) => t.amount < 0)
    .reduce((s, t) => s - t.amount, 0);
}

export function spendByCategory(state, ym) {
  const out = {};
  for (const t of monthTx(state, ym)) {
    if (t.amount >= 0) continue;
    out[t.category] = (out[t.category] || 0) - t.amount;
  }
  return out;
}

export function prevMonth(ym) {
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
