// HearthBudget entry point: routing, the month picker, and the forms.
// The site is one page with hash routes: #/ (dashboard), #/transactions,
// #/budgets, #/goals, #/reports. State lives in localStorage (see data.js).

import {
  CATEGORIES, loadState, saveState, resetState, monthLabel,
} from './data.js';
import {
  renderDashboard, renderTransactions, renderBudgets, renderGoals, renderReports,
} from './views.js';

const view = document.getElementById('view');
const monthSelect = document.getElementById('monthSelect');
let state = loadState();

// The two months the household has data for.
const MONTHS = ['2026-10', '2026-11'];

function fillMonthPicker() {
  monthSelect.innerHTML = MONTHS.map((m) => (
    `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`
  )).join('');
}

monthSelect.addEventListener('change', () => {
  state.month = monthSelect.value;
  saveState(state);
  render();
});

document.getElementById('resetDemo').addEventListener('click', () => {
  state = resetState();
  fillMonthPicker();
  render();
});

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  const [path, queryString] = hash.split('?');
  return { path: path || '', query: new URLSearchParams(queryString || '') };
}

function render() {
  const { path, query } = currentRoute();
  let html;
  if (path === 'transactions') html = renderTransactions(state, query);
  else if (path === 'budgets') html = renderBudgets(state);
  else if (path === 'goals') html = renderGoals(state);
  else if (path === 'reports') html = renderReports(state);
  else html = renderDashboard(state);
  view.innerHTML = html;
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === path);
  });
  document.title = `HearthBudget — ${path ? path[0].toUpperCase() + path.slice(1) : 'Dashboard'}`;
  wireForms();
}

function wireForms() {
  const addTx = document.getElementById('addTx');
  if (addTx) addTx.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(addTx);
    const amount = Number(fd.get('amount'));
    if (!amount || amount <= 0) return;
    const kind = fd.get('kind');
    state.transactions.push({
      id: `tx-${Date.now()}`,
      date: String(fd.get('date')),
      description: String(fd.get('description')).trim(),
      category: String(fd.get('category')),
      amount: kind === 'in' ? amount : -amount,
    });
    saveState(state);
    render();
  });

  view.querySelectorAll('[data-delete]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.delete);
      saveState(state);
      render();
    });
  });

  const filterCat = document.getElementById('filterCat');
  const filterQ = document.getElementById('filterQ');
  if (filterCat) {
    const { query } = currentRoute();
    filterCat.value = query.get('cat') || '';
    filterCat.addEventListener('change', () => {
      const q = new URLSearchParams();
      if (filterCat.value) q.set('cat', filterCat.value);
      if (filterQ.value.trim()) q.set('q', filterQ.value.trim());
      location.hash = '#/transactions' + (q.toString() ? `?${q}` : '');
    });
  }
  if (filterQ) {
    filterQ.addEventListener('change', () => {
      const q = new URLSearchParams();
      if (filterCat && filterCat.value) q.set('cat', filterCat.value);
      if (filterQ.value.trim()) q.set('q', filterQ.value.trim());
      location.hash = '#/transactions' + (q.toString() ? `?${q}` : '');
    });
  }

  const editBudget = document.getElementById('editBudget');
  if (editBudget) editBudget.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(editBudget);
    const limit = Number(fd.get('limit'));
    if (Number.isNaN(limit) || limit < 0) return;
    state.budgets[String(fd.get('category'))] = limit;
    saveState(state);
    render();
  });

  view.querySelectorAll('[data-goal-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = view.querySelector(`[data-goal-amount="${btn.dataset.goalAdd}"]`);
      const amount = Number(input.value);
      if (!amount || amount <= 0) return;
      const goal = state.goals.find((g) => g.id === btn.dataset.goalAdd);
      if (!goal) return;
      goal.saved = Math.min(goal.target, goal.saved + amount);
      saveState(state);
      render();
    });
  });

  const addGoal = document.getElementById('addGoal');
  if (addGoal) addGoal.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(addGoal);
    const target = Number(fd.get('target'));
    if (!target || target <= 0) return;
    state.goals.push({
      id: `g-${Date.now()}`,
      name: String(fd.get('name')).trim(),
      target,
      saved: 0,
      deadline: String(fd.get('deadline')),
      note: 'Started this month.',
    });
    saveState(state);
    render();
  });
}

window.addEventListener('hashchange', render);
fillMonthPicker();
render();
