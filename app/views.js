// HearthBudget views: one render function per hash route. Each returns the
// HTML for #view; main.js wires the forms afterwards.

import {
  CATEGORIES, monthLabel, monthTx, monthIncome, monthSpending,
  spendByCategory, prevMonth, money, esc,
} from './data.js';
import { donutChart, monthlyBars, categoryBars } from './charts.js';

function summaryTiles(state) {
  const ym = state.month;
  const income = monthIncome(state, ym);
  const spent = monthSpending(state, ym);
  const left = income - spent;
  const rate = income > 0 ? Math.round((left / income) * 100) : 0;
  return `<div class="grid cols-4">
    <div class="card tile income"><div class="label">Money in</div>
      <div class="big">${money(income)}</div><div class="sub">${monthLabel(ym)} income</div></div>
    <div class="card tile spent"><div class="label">Money out</div>
      <div class="big">${money(spent)}</div><div class="sub">${monthTx(state, ym).filter((t) => t.amount < 0).length} payments</div></div>
    <div class="card tile left"><div class="label">Left over</div>
      <div class="big">${money(left)}</div><div class="sub">${left >= 0 ? 'Under budget so far' : 'Over budget — see Budgets'}</div></div>
    <div class="card tile rate"><div class="label">Kept, not spent</div>
      <div class="big">${rate}%</div><div class="sub">of income unspent so far</div></div>
  </div>`;
}

export function renderDashboard(state) {
  const ym = state.month;
  const byCat = spendByCategory(state, ym);
  const recent = monthTx(state, ym).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const totalBills = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidBills = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const rows = recent.map((t) => `<tr><td><span class="desc">${esc(t.description)}</span><br><span class="meta">${t.date} · ${esc(t.category)}</span></td>`
    + `<td class="num ${t.amount > 0 ? 'amt-in' : 'amt-out'}">${t.amount > 0 ? '+' : ''}${money(t.amount)}</td></tr>`).join('');
  const bills = state.bills.map((b) => `<div class="bill-row"><span>${esc(b.name)}<br><span class="due">Due ${b.due} · ${b.paid ? 'paid' : 'still to pay'}</span></span>`
    + `<span class="amt">${money(b.amount)}</span></div>`).join('');
  return `
  <h1>Good evening, Alvarez household</h1>
  <p class="lede">November is tracking well: the mortgage and utilities are paid, groceries are
  inside budget, and the emergency fund is two-thirds full. Here is the month at a glance.</p>
  ${summaryTiles(state)}
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card"><h2>Where the money went <span class="hint"><a href="#/reports">Full report</a></span></h2>
      ${donutChart(byCat)}</section>
    <section class="card"><h2>Biggest categories</h2>${categoryBars(byCat, state.budgets)}
      <p style="margin:14px 0 0"><a href="#/budgets">See every budget &rarr;</a></p></section>
  </div>
  <div class="grid cols-2">
    <section class="card"><h2>Latest transactions <span class="hint"><a href="#/transactions">All transactions</a></span></h2>
      <table><thead><tr><th>What</th><th class="num">Amount</th></tr></thead><tbody>${rows}</tbody></table></section>
    <section class="card"><h2>Bills this month</h2>${bills}
      <p style="margin:14px 0 0">${money(paidBills)} of ${money(totalBills)} paid.
      ${unpaid.length ? `<strong>${unpaid.length} still to pay:</strong> ${unpaid.map((b) => esc(b.name)).join(', ')}.` : 'Every bill is paid.'}</p></section>
  </div>`;
}

function txRow(t) {
  return `<tr><td>${t.date}</td><td><span class="desc">${esc(t.description)}</span><br><span class="meta">${esc(t.category)}</span></td>`
    + `<td class="num ${t.amount > 0 ? 'amt-in' : 'amt-out'}">${t.amount > 0 ? '+' : ''}${money(t.amount)}</td>`
    + `<td class="num"><button type="button" class="danger" data-delete="${t.id}">Delete</button></td></tr>`;
}

export function renderTransactions(state, query) {
  const ym = state.month;
  const cat = query.get('cat') || '';
  const q = (query.get('q') || '').toLowerCase();
  let list = monthTx(state, ym).slice().sort((a, b) => b.date.localeCompare(a.date));
  if (cat) list = list.filter((t) => t.category === cat);
  if (q) list = list.filter((t) => t.description.toLowerCase().includes(q));
  const inSum = list.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const outSum = list.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
  const options = CATEGORIES.map((c) => `<option value="${esc(c)}"${c === cat ? ' selected' : ''}>${esc(c)}</option>`).join('');
  return `
  <h1>Transactions — ${monthLabel(ym)}</h1>
  <p class="lede">Every dollar in and out, in date order. Add a payment or a payday below,
  filter by category, or search for a shop or a bill.</p>
  <section class="card"><h2>Add a transaction</h2>
    <form class="add" id="addTx">
      <label class="f">Date<input type="date" name="date" value="2026-11-26" required></label>
      <label class="f">Type<select name="kind"><option value="out">Money out (spending)</option><option value="in">Money in (income)</option></select></label>
      <label class="f full">Description<input name="description" required maxlength="80" placeholder="e.g. Riverside Market — weekly shop"></label>
      <label class="f">Category<select name="category">${options}</select></label>
      <label class="f">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" required placeholder="0.00"></label>
      <div class="full"><button type="submit">Add transaction</button></div>
    </form></section>
  <section class="card"><h2>${list.length} transactions
      <span class="hint">in ${money(inSum)} · out ${money(outSum)}</span></h2>
    <div class="toolbar">
      <label>Category <select id="filterCat"><option value="">All categories</option>${options}</select></label>
      <label>Search <input type="search" id="filterQ" placeholder="shop, bill, person…" value="${esc(query.get('q') || '')}"></label>
    </div>
    ${list.length ? `<table><thead><tr><th>Date</th><th>What</th><th class="num">Amount</th><th></th></tr></thead><tbody>${list.map(txRow).join('')}</tbody></table>`
      : '<p class="empty">Nothing matches that filter. Try another category or clear the search.</p>'}
  </section>`;
}

export function renderBudgets(state) {
  const ym = state.month;
  const byCat = spendByCategory(state, ym);
  const totalLimit = Object.values(state.budgets).reduce((s, v) => s + v, 0);
  const totalSpent = Object.values(byCat).reduce((s, v) => s + v, 0);
  const rows = CATEGORIES.map((cat) => {
    const spent = byCat[cat] || 0;
    const limit = state.budgets[cat] || 0;
    const pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
    const cls = spent > limit ? 'over' : pct >= 85 ? 'warn' : '';
    const flag = spent > limit ? ' <span class="over-txt">over by ' + money(spent - limit) + '</span>'
      : pct >= 85 ? ' <span class="pill warm">nearly there</span>' : '';
    return `<div class="bar-row"><span class="cat">${cat}${flag}</span>`
      + `<span class="bar ${cls}"><span style="width:${pct}%"></span></span>`
      + `<span class="nums">${money(spent)} <small>of ${money(limit)}</small></span></div>`;
  }).join('');
  return `
  <h1>Budgets — ${monthLabel(ym)}</h1>
  <p class="lede">A monthly limit for each part of household life. The bars fill as you spend;
  set a limit that fits the household, not a wish. November's total plan is
  ${money(totalLimit)} and ${money(totalSpent)} is spent so far.</p>
  <div class="callout"><strong>${money(Math.max(0, totalLimit - totalSpent))} of the plan is still unspent.</strong>
  Groceries is the biggest lever: every $10 saved there is $10 for the holiday goal.</div>
  <section class="card"><h2>Monthly limits</h2>${rows}
    <p style="margin:16px 0 0">Total planned ${money(totalLimit)} · spent ${money(totalSpent)} ·
    <strong>${money(Math.max(0, totalLimit - totalSpent))} left in the plan</strong></p></section>
  <section class="card"><h2>Change a limit</h2>
    <form class="add" id="editBudget">
      <label class="f">Category<select name="category">${CATEGORIES.map((c) => `<option>${esc(c)}</option>`).join('')}</select></label>
      <label class="f">New monthly limit ($)<input type="number" name="limit" min="0" step="1" required placeholder="e.g. 800"></label>
      <div class="full"><button type="submit">Save limit</button></div>
    </form></section>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const done = g.saved >= g.target;
    return `<section class="card${done ? ' goal-done' : ''}">
      <div class="goal-head"><h2>${esc(g.name)}</h2><span class="saved">${money(g.saved)} <small>of ${money(g.target)}</small></span></div>
      <p class="goal-meta">Target date ${g.deadline} · ${esc(g.note)}</p>
      <div class="bar${done ? '' : ''}"><span style="width:${pct}%"></span></div>
      <p style="margin:8px 0 0">${pct}% funded · ${done ? '<strong>Funded — ready to use.</strong>' : money(g.target - g.saved) + ' to go.'}</p>
      ${done ? '' : `<div class="goal-actions">
        <input type="number" min="1" step="1" placeholder="$ amount" data-goal-amount="${g.id}" aria-label="Amount to add to ${esc(g.name)}">
        <button type="button" class="small" data-goal-add="${g.id}">Add money</button></div>`}
    </section>`;
  }).join('');
  return `
  <h1>Savings goals</h1>
  <p class="lede">Money with a job: each goal is a pot with a target and a date. Add money when
  payday lands, and watch the bars fill. ${money(totalSaved)} saved across ${state.goals.length}
  goals, of ${money(totalTarget)} planned.</p>
  <div class="grid cols-2">${cards}</div>
  <section class="card"><h2>Start a new goal</h2>
    <form class="add" id="addGoal">
      <label class="f full">Goal name<input name="name" required maxlength="70" placeholder="e.g. Christmas presents"></label>
      <label class="f">Target ($)<input type="number" name="target" min="1" step="1" required placeholder="500"></label>
      <label class="f">Target date<input type="date" name="deadline" value="2027-06-30" required></label>
      <div class="full"><button type="submit">Create goal</button></div>
    </form></section>`;
}

export function renderReports(state) {
  const ym = state.month;
  const pm = prevMonth(ym);
  const byCat = spendByCategory(state, ym);
  const byCatPrev = spendByCategory(state, pm);
  const income = monthIncome(state, ym), spent = monthSpending(state, ym);
  const incomePrev = monthIncome(state, pm), spentPrev = monthSpending(state, pm);
  const delta = (a, b) => (b === 0 ? '—' : `${a >= b ? '+' : ''}${Math.round(((a - b) / b) * 100)}%`);
  const months = [
    { label: 'Oct', income: incomePrev, spending: spentPrev },
    { label: 'Nov', income, spending: spent },
  ];
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  const tips = [];
  if (top) tips.push(`<li><strong>${top[0]} is the biggest spend at ${money(top[1])}.</strong> A weekly shop list and one fewer takeaway a week would cut it by about $60 a month.</li>`);
  if (spent < spentPrev) tips.push(`<li>Spending is down ${money(spentPrev - spent)} on October — the drop came mostly from fewer takeaways and no birthday party this month.</li>`);
  else tips.push(`<li>Spending is up ${money(spent - spentPrev)} on October. Check the categories that grew before the month runs out.</li>`);
  tips.push(`<li>The emergency fund gets $400 on the 15th of every month. At that pace it reaches its $9,000 target in about 7 more months.</li>`);
  tips.push(`<li>Groceries ran ${money(byCat.Groceries || 0)} against a ${money(state.budgets.Groceries)} limit in November, and ${money(byCatPrev.Groceries || 0)} in October — steady, not drifting.</li>`);
  return `
  <h1>Report — ${monthLabel(ym)}</h1>
  <p class="lede">Two months side by side, so the household can see whether it is drifting or
  holding the line. Figures come from the same transactions as every other page.</p>
  <div class="grid cols-3">
    <div class="card tile"><div class="label">Income vs October</div><div class="big">${money(income)}</div>
      <div class="sub">${delta(income, incomePrev)} on October's ${money(incomePrev)}</div></div>
    <div class="card tile"><div class="label">Spending vs October</div><div class="big">${money(spent)}</div>
      <div class="sub">${delta(spent, spentPrev)} on October's ${money(spentPrev)}</div></div>
    <div class="card tile"><div class="label">Left over vs October</div><div class="big">${money(income - spent)}</div>
      <div class="sub">October kept ${money(incomePrev - spentPrev)}</div></div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card"><h2>Income and spending by month</h2>${monthlyBars(months)}</section>
    <section class="card"><h2>Spending by category</h2>${donutChart(byCat)}</section>
  </div>
  <section class="card"><h2>What this month says</h2><ul class="tips">${tips.join('')}</ul></section>`;
}
