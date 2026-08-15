'use strict';

/* ---------- Schema ---------- */

const SCHEMAS = {
  prospects: {
    label: 'Prospects',
    storageKey: 'pd_prospects',
    columns: ['company', 'contact_name', 'email', 'phone', 'source', 'status', 'created_date', 'notes'],
    required: ['company'],
  },
  pipeline: {
    label: 'Pipeline',
    storageKey: 'pd_pipeline',
    columns: ['id', 'company', 'contact_name', 'stage', 'deal_value', 'probability', 'expected_close_date', 'last_activity_date', 'owner', 'created_date'],
    required: ['company', 'stage'],
  },
  notes: {
    label: 'Meeting Notes',
    storageKey: 'pd_notes',
    columns: ['id', 'company', 'date', 'attendees', 'notes', 'next_steps'],
    required: ['company', 'date'],
  },
  followups: {
    label: 'Follow-Ups',
    storageKey: 'pd_followups',
    columns: ['id', 'company', 'action', 'due_date', 'priority', 'status', 'created_date', 'completed_date'],
    required: ['company', 'action', 'due_date'],
  },
};

const CLOSED_STAGES = ['Closed Won', 'Closed Lost'];
const STAGES = ['New', 'Contacted', 'Qualified', 'Proposal Sent', 'Negotiation', 'Closed Won', 'Closed Lost'];

const SAMPLE_DATA = {
  prospects: [
    { company: 'Bright Path Realty', contact_name: 'Dana Iyer', email: 'dana@brightpath.com', phone: '555-0101', source: 'Referral', status: 'Qualified', created_date: '2026-06-02', notes: 'Warm intro from existing client' },
    { company: 'Northline Logistics', contact_name: 'Marcus Webb', email: 'marcus@northline.com', phone: '555-0102', source: 'Website', status: 'New', created_date: '2026-07-20', notes: 'Filled out contact form' },
    { company: 'Coral Ridge Dental', contact_name: 'Priya Shah', email: 'priya@coralridge.com', phone: '555-0103', source: 'Cold Call', status: 'Contacted', created_date: '2026-07-01', notes: 'Interested but budget freeze until Q4' },
    { company: 'Union Hardware Co', contact_name: 'Tom Reyes', email: 'tom@unionhardware.com', phone: '555-0104', source: 'Trade Show', status: 'Qualified', created_date: '2026-06-15', notes: 'Met at regional expo' },
  ],
  pipeline: [
    { id: 'D-1001', company: 'Bright Path Realty', contact_name: 'Dana Iyer', stage: 'Proposal Sent', deal_value: '18000', probability: '60', expected_close_date: '2026-08-20', last_activity_date: '2026-07-28', owner: 'Billy', created_date: '2026-06-05' },
    { id: 'D-1002', company: 'Northline Logistics', contact_name: 'Marcus Webb', stage: 'Contacted', deal_value: '9500', probability: '20', expected_close_date: '2026-09-10', last_activity_date: '2026-07-15', owner: 'Billy', created_date: '2026-07-20' },
    { id: 'D-1003', company: 'Coral Ridge Dental', contact_name: 'Priya Shah', stage: 'Negotiation', deal_value: '32000', probability: '70', expected_close_date: '2026-08-05', last_activity_date: '2026-06-30', owner: 'Billy', created_date: '2026-06-10' },
    { id: 'D-1004', company: 'Union Hardware Co', contact_name: 'Tom Reyes', stage: 'Qualified', deal_value: '14000', probability: '40', expected_close_date: '2026-08-25', last_activity_date: '2026-08-10', owner: 'Billy', created_date: '2026-06-16' },
    { id: 'D-1005', company: 'Summit Financial Group', contact_name: 'Elena Cruz', stage: 'Proposal Sent', deal_value: '45000', probability: '55', expected_close_date: '2026-08-01', last_activity_date: '2026-07-05', owner: 'Billy', created_date: '2026-05-20' },
    { id: 'D-1006', company: 'Harbor View Clinic', contact_name: 'James Okafor', stage: 'Closed Won', deal_value: '21000', probability: '100', expected_close_date: '2026-07-10', last_activity_date: '2026-07-10', owner: 'Billy', created_date: '2026-05-01' },
  ],
  notes: [
    { id: 'N-1', company: 'Bright Path Realty', date: '2026-07-28', attendees: 'Billy, Dana', notes: "Walked through proposal pricing. Dana wants to loop in her partner before signing.", next_steps: "Send revised proposal with partner CC'd" },
    { id: 'N-2', company: 'Coral Ridge Dental', date: '2026-06-30', attendees: 'Billy, Priya', notes: 'Discussed contract terms. Priya raised concerns about implementation timeline.', next_steps: 'Address timeline concerns and resend contract' },
    { id: 'N-3', company: 'Summit Financial Group', date: '2026-07-05', attendees: 'Billy, Elena', notes: "Sent proposal. Elena said she'd review with her board.", next_steps: 'Follow up on board decision' },
    { id: 'N-4', company: 'Union Hardware Co', date: '2026-08-10', attendees: 'Billy, Tom', notes: 'Confirmed requirements. Tom is ready to move to a formal quote.', next_steps: 'Prepare and send formal quote' },
  ],
  followups: [
    { id: 'F-1', company: 'Bright Path Realty', action: "Send revised proposal with partner CC'd", due_date: '2026-08-04', priority: 'High', status: 'Pending', created_date: '2026-07-28', completed_date: '' },
    { id: 'F-2', company: 'Summit Financial Group', action: 'Call Elena for board decision update', due_date: '2026-07-19', priority: 'High', status: 'Pending', created_date: '2026-07-05', completed_date: '' },
    { id: 'F-3', company: 'Coral Ridge Dental', action: 'Resend contract addressing timeline concerns', due_date: '2026-07-07', priority: 'Medium', status: 'Pending', created_date: '2026-06-30', completed_date: '' },
    { id: 'F-4', company: 'Union Hardware Co', action: 'Send formal quote', due_date: '2026-08-12', priority: 'High', status: 'Pending', created_date: '2026-08-10', completed_date: '' },
  ],
};

/* ---------- Storage ---------- */

const Store = {
  get(source) {
    const raw = localStorage.getItem(SCHEMAS[source].storageKey);
    if (!raw) return [];
    try { return JSON.parse(raw); } catch { return []; }
  },
  set(source, rows) {
    localStorage.setItem(SCHEMAS[source].storageKey, JSON.stringify(rows));
  },
  hasAnyData() {
    return Object.keys(SCHEMAS).some(s => Store.get(s).length > 0);
  },
};

/* ---------- CSV ---------- */

function parseCSV(text) {
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else inQuotes = false;
      } else field += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { row.push(field); field = ''; }
      else if (c === '\n') { row.push(field); rows.push(row); row = []; field = ''; }
      else if (c === '\r') { /* skip */ }
      else field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  if (!rows.length) return [];
  const headers = rows[0].map(h => h.trim());
  return rows.slice(1)
    .filter(r => r.some(v => v !== ''))
    .map(r => {
      const obj = {};
      headers.forEach((h, idx) => { obj[h] = (r[idx] ?? '').trim(); });
      return obj;
    });
}

function toCSV(rows, columns) {
  const esc = v => {
    const s = String(v ?? '');
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  const lines = [columns.join(',')];
  rows.forEach(r => lines.push(columns.map(c => esc(r[c])).join(',')));
  return lines.join('\n');
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Date helpers ---------- */

function parseDate(str) {
  if (!str) return null;
  const d = new Date(str + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}
function todayDate() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
function daysBetween(from, to) {
  return Math.round((to - from) / 86400000);
}
function fmtDate(d) {
  if (!d) return '—';
  return d.toISOString().slice(0, 10);
}
function maxDate(...dates) {
  const valid = dates.filter(Boolean);
  if (!valid.length) return null;
  return new Date(Math.max(...valid.map(d => d.getTime())));
}

/* ---------- Risk engine ---------- */

function computeRisk(deal, latestNoteDate, followupsForCompany) {
  const today = todayDate();
  let score = 0;
  const reasons = [];

  const lastActivityRaw = maxDate(parseDate(deal.last_activity_date), latestNoteDate);
  const daysSinceContact = lastActivityRaw ? daysBetween(lastActivityRaw, today) : null;

  if (daysSinceContact === null) {
    score += 15;
    reasons.push('No recorded contact yet');
  } else if (daysSinceContact > 30) {
    score += 40;
    reasons.push(`No contact in ${daysSinceContact} days`);
  } else if (daysSinceContact > 14) {
    score += 20;
    reasons.push(`Last contact ${daysSinceContact} days ago`);
  }

  const closeDate = parseDate(deal.expected_close_date);
  let daysPastClose = null;
  if (closeDate) {
    daysPastClose = daysBetween(closeDate, today);
    if (daysPastClose > 0) {
      score += 30;
      reasons.push(`Close date passed ${daysPastClose}d ago`);
    }
  }

  const pending = followupsForCompany.filter(f => (f.status || 'Pending') !== 'Done');
  const overdue = pending.filter(f => {
    const d = parseDate(f.due_date);
    return d && daysBetween(d, today) > 0;
  }).sort((a, b) => parseDate(a.due_date) - parseDate(b.due_date));

  if (overdue.length) {
    score += 25;
    reasons.push(`${overdue.length} overdue follow-up${overdue.length > 1 ? 's' : ''}`);
  } else if (pending.length === 0) {
    score += 15;
    reasons.push('No follow-up scheduled');
  }

  let level;
  if (score >= 70) level = 'critical';
  else if (score >= 45) level = 'serious';
  else if (score >= 20) level = 'warning';
  else level = 'good';

  let nextMove;
  if (overdue.length) {
    nextMove = `Complete overdue action: "${overdue[0].action}"`;
  } else if (pending.length === 0) {
    nextMove = 'Schedule a next step — no follow-up on file';
  } else if (daysSinceContact !== null && daysSinceContact > 30) {
    nextMove = `Re-engage now — reach out directly (${daysSinceContact}d silent)`;
  } else if (daysSinceContact !== null && daysSinceContact > 14) {
    nextMove = `Follow up soon — last touch ${daysSinceContact}d ago`;
  } else if (daysPastClose !== null && daysPastClose > 0) {
    nextMove = 'Confirm a new close date or push to close';
  } else if (deal.stage === 'Proposal Sent' && daysSinceContact !== null && daysSinceContact > 7) {
    nextMove = 'Call to confirm the proposal was received';
  } else {
    const upcoming = pending.slice().sort((a, b) => parseDate(a.due_date) - parseDate(b.due_date))[0];
    nextMove = upcoming ? `On track — next: "${upcoming.action}" due ${upcoming.due_date}` : 'On track';
  }

  return { score, level, reasons, nextMove, daysSinceContact, daysPastClose, overdueCount: overdue.length, pendingCount: pending.length };
}

function levelRank(level) {
  return { good: 0, warning: 1, serious: 2, critical: 3 }[level] ?? 0;
}
function bumpLevel(level) {
  const order = ['good', 'warning', 'serious', 'critical'];
  const i = order.indexOf(level);
  return order[Math.min(i + 1, order.length - 1)];
}

function buildRiskRows() {
  const pipeline = Store.get('pipeline');
  const notes = Store.get('notes');
  const followups = Store.get('followups');

  const open = pipeline.filter(d => !CLOSED_STAGES.includes(d.stage));

  const notesByCompany = {};
  notes.forEach(n => {
    const key = (n.company || '').trim().toLowerCase();
    const d = parseDate(n.date);
    if (!d) return;
    if (!notesByCompany[key] || d > notesByCompany[key]) notesByCompany[key] = d;
  });

  const followupsByCompany = {};
  followups.forEach(f => {
    const key = (f.company || '').trim().toLowerCase();
    (followupsByCompany[key] = followupsByCompany[key] || []).push(f);
  });

  let rows = open.map(deal => {
    const key = (deal.company || '').trim().toLowerCase();
    const risk = computeRisk(deal, notesByCompany[key] || null, followupsByCompany[key] || []);
    return { deal, risk };
  });

  const values = rows.map(r => Number(r.deal.deal_value) || 0).sort((a, b) => a - b);
  const p75 = values.length ? values[Math.floor(values.length * 0.75)] : 0;

  rows.forEach(r => {
    const value = Number(r.deal.deal_value) || 0;
    if (p75 > 0 && value >= p75 && r.risk.score >= 20 && levelRank(r.risk.level) < 3) {
      r.risk.level = bumpLevel(r.risk.level);
      r.risk.reasons.push('High-value deal — extra attention warranted');
    }
  });

  return rows;
}

/* ---------- Rendering: stats + risk bar ---------- */

function renderStats(rows) {
  const el = document.getElementById('stats');
  const openValue = rows.reduce((s, r) => s + (Number(r.deal.deal_value) || 0), 0);
  const atRisk = rows.filter(r => levelRank(r.risk.level) >= 1).length;
  const critical = rows.filter(r => r.risk.level === 'critical').length;
  const followups = Store.get('followups');
  const today = todayDate();
  const overdueFollowups = followups.filter(f => (f.status || 'Pending') !== 'Done' && parseDate(f.due_date) && daysBetween(parseDate(f.due_date), today) > 0).length;

  const fmtMoney = v => '$' + Math.round(v).toLocaleString('en-US');

  const tiles = [
    { label: 'Open Pipeline Value', value: fmtMoney(openValue), sub: `${rows.length} open deal${rows.length === 1 ? '' : 's'}` },
    { label: 'Deals At Risk', value: String(atRisk), sub: `of ${rows.length} open`, cls: atRisk > 0 ? 'status-serious' : '' },
    { label: 'Critical', value: String(critical), sub: 'need action now', cls: critical > 0 ? 'status-critical' : '' },
    { label: 'Overdue Follow-Ups', value: String(overdueFollowups), sub: 'past due date', cls: overdueFollowups > 0 ? 'status-critical' : '' },
  ];

  el.innerHTML = tiles.map(t => `
    <div class="stat-tile">
      <p class="stat-label">${t.label}</p>
      <p class="stat-value ${t.cls || ''}">${t.value}</p>
      <p class="stat-sub">${t.sub}</p>
    </div>
  `).join('');
}

function renderRiskBar(rows) {
  const bar = document.getElementById('riskBar');
  const legend = document.getElementById('riskLegend');
  const levels = ['good', 'warning', 'serious', 'critical'];
  const labels = { good: 'On track', warning: 'Watch', serious: 'At risk', critical: 'Critical' };
  const colors = { good: 'var(--status-good)', warning: 'var(--status-warning)', serious: 'var(--status-serious)', critical: 'var(--status-critical)' };

  const counts = Object.fromEntries(levels.map(l => [l, rows.filter(r => r.risk.level === l).length]));
  const total = rows.length || 1;

  bar.innerHTML = levels.map(l => {
    const pct = (counts[l] / total) * 100;
    return pct > 0 ? `<div class="risk-bar-seg" style="width:${pct}%;background:${colors[l]}"></div>` : '';
  }).join('');

  legend.innerHTML = levels.map(l => `
    <span class="risk-legend-item"><span class="risk-dot" style="background:${colors[l]}"></span>${labels[l]}: ${counts[l]}</span>
  `).join('');
}

/* ---------- Rendering: risk table ---------- */

function badgeHTML(level) {
  const labels = { good: 'On track', warning: 'Watch', serious: 'At risk', critical: 'Critical' };
  return `<span class="badge badge-${level}">${labels[level]}</span>`;
}

function renderRiskTable() {
  const rows = buildRiskRows();
  window.__riskRows = rows;

  renderStats(rows);
  renderRiskBar(rows);

  const filter = document.getElementById('filterRisk').value;
  const sortBy = document.getElementById('sortBy').value;

  let filtered = rows;
  if (filter === 'critical') filtered = rows.filter(r => r.risk.level === 'critical');
  else if (filter === 'serious') filtered = rows.filter(r => levelRank(r.risk.level) >= 2);
  else if (filter === 'warning') filtered = rows.filter(r => levelRank(r.risk.level) >= 1);

  filtered = filtered.slice().sort((a, b) => {
    if (sortBy === 'value') return (Number(b.deal.deal_value) || 0) - (Number(a.deal.deal_value) || 0);
    if (sortBy === 'close') {
      const da = parseDate(a.deal.expected_close_date), db = parseDate(b.deal.expected_close_date);
      if (!da) return 1; if (!db) return -1;
      return da - db;
    }
    if (sortBy === 'contact') return (b.risk.daysSinceContact ?? -1) - (a.risk.daysSinceContact ?? -1);
    return b.risk.score - a.risk.score;
  });

  const tbody = document.getElementById('riskTableBody');
  const empty = document.getElementById('riskEmpty');

  if (!filtered.length) {
    tbody.innerHTML = '';
    empty.hidden = false;
    empty.textContent = rows.length ? 'No deals match this filter.' : "No open deals yet. Load your pipeline data below to get started.";
    return;
  }
  empty.hidden = true;

  tbody.innerHTML = filtered.map(({ deal, risk }) => {
    const rowCls = risk.level === 'critical' ? 'row-critical' : risk.level === 'serious' ? 'row-serious' : '';
    const value = Number(deal.deal_value) || 0;
    const contact = risk.daysSinceContact === null ? 'Never' : `${risk.daysSinceContact}d ago`;
    return `
      <tr class="${rowCls}">
        <td class="company-cell">${escapeHTML(deal.company)}<br><span class="hint">${escapeHTML(deal.contact_name || '')}</span></td>
        <td>${escapeHTML(deal.stage || '')}</td>
        <td class="value-cell">$${value.toLocaleString('en-US')}</td>
        <td>${contact}</td>
        <td>${badgeHTML(risk.level)}</td>
        <td class="why-cell">${risk.reasons.map(escapeHTML).join('; ')}</td>
        <td class="next-cell">${escapeHTML(risk.nextMove)}</td>
        <td><button class="btn btn-sm btn-ghost quick-follow" data-company="${escapeAttr(deal.company)}" data-action="${escapeAttr(risk.nextMove)}">+ Follow-up</button></td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.quick-follow').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById('fCompany').value = btn.dataset.company;
      const cleanAction = btn.dataset.action.replace(/^Complete overdue action: /, '').replace(/^On track — next: /, '').replace(/"/g, '');
      document.getElementById('fAction').value = cleanAction.startsWith('Schedule') || cleanAction.startsWith('Re-engage') || cleanAction.startsWith('Follow up') || cleanAction.startsWith('Confirm') || cleanAction.startsWith('Call') ? cleanAction : cleanAction;
      document.getElementById('fCompany').scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById('fCompany').focus();
    });
  });
}

/* ---------- Rendering: follow-ups ---------- */

function renderFollowTable() {
  const rows = Store.get('followups').slice().sort((a, b) => {
    const sd = a.status === 'Done' ? 1 : 0, sdb = b.status === 'Done' ? 1 : 0;
    if (sd !== sdb) return sd - sdb;
    const da = parseDate(a.due_date), db = parseDate(b.due_date);
    if (!da) return 1; if (!db) return -1;
    return da - db;
  });

  const tbody = document.getElementById('followTableBody');
  const empty = document.getElementById('followEmpty');
  if (!rows.length) {
    tbody.innerHTML = '';
    empty.hidden = false;
    return;
  }
  empty.hidden = true;

  const today = todayDate();
  tbody.innerHTML = rows.map(f => {
    const due = parseDate(f.due_date);
    const overdue = f.status !== 'Done' && due && daysBetween(due, today) > 0;
    const done = f.status === 'Done';
    return `
      <tr class="${overdue ? 'row-critical' : ''}">
        <td class="company-cell">${escapeHTML(f.company)}</td>
        <td>${escapeHTML(f.action)}</td>
        <td>${escapeHTML(f.due_date || '')}${overdue ? ' <span class="badge badge-critical">Overdue</span>' : ''}</td>
        <td>${escapeHTML(f.priority || '')}</td>
        <td>${done ? '<span class="badge badge-good">Done</span>' : '<span class="badge badge-warning">Pending</span>'}</td>
        <td><button class="btn btn-sm btn-ghost toggle-follow" data-id="${escapeAttr(f.id)}">${done ? 'Reopen' : 'Mark done'}</button>
        <button class="btn btn-sm btn-ghost delete-follow" data-id="${escapeAttr(f.id)}">Delete</button></td>
      </tr>
    `;
  }).join('');

  tbody.querySelectorAll('.toggle-follow').forEach(btn => {
    btn.addEventListener('click', () => {
      const items = Store.get('followups');
      const item = items.find(x => x.id === btn.dataset.id);
      if (!item) return;
      if (item.status === 'Done') { item.status = 'Pending'; item.completed_date = ''; }
      else { item.status = 'Done'; item.completed_date = fmtDate(todayDate()); }
      Store.set('followups', items);
      renderAll();
    });
  });
  tbody.querySelectorAll('.delete-follow').forEach(btn => {
    btn.addEventListener('click', () => {
      const items = Store.get('followups').filter(x => x.id !== btn.dataset.id);
      Store.set('followups', items);
      renderAll();
    });
  });

  const datalist = document.getElementById('companyList');
  const companies = new Set(Store.get('pipeline').map(d => d.company).filter(Boolean));
  datalist.innerHTML = Array.from(companies).map(c => `<option value="${escapeAttr(c)}"></option>`).join('');
}

/* ---------- Data IO tab ---------- */

let currentIOSource = 'prospects';

function renderIOPanel() {
  const schema = SCHEMAS[currentIOSource];
  const rows = Store.get(currentIOSource);
  document.getElementById('ioSchemaHint').textContent = `Columns: ${schema.columns.join(', ')}`;

  const thead = document.getElementById('ioTableHead');
  thead.innerHTML = '<tr>' + schema.columns.map(c => `<th>${c}</th>`).join('') + '<th></th></tr>';

  const tbody = document.getElementById('ioTableBody');
  tbody.innerHTML = rows.map((row, idx) => {
    return '<tr>' + schema.columns.map(c => `<td><input type="text" data-idx="${idx}" data-col="${c}" value="${escapeAttr(row[c] ?? '')}"></td>`).join('') +
      `<td class="row-actions"><button class="btn btn-sm btn-ghost io-delete-row" data-idx="${idx}">Delete</button></td></tr>`;
  }).join('');

  tbody.querySelectorAll('input').forEach(input => {
    input.addEventListener('change', () => {
      const idx = Number(input.dataset.idx);
      const rows2 = Store.get(currentIOSource);
      rows2[idx][input.dataset.col] = input.value;
      Store.set(currentIOSource, rows2);
      renderAll();
    });
  });
  tbody.querySelectorAll('.io-delete-row').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      const rows2 = Store.get(currentIOSource);
      rows2.splice(idx, 1);
      Store.set(currentIOSource, rows2);
      renderAll();
    });
  });
}

function genId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

/* ---------- Escaping ---------- */

function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
}
function escapeAttr(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------- Master render ---------- */

function renderAll() {
  renderRiskTable();
  renderFollowTable();
  renderIOPanel();
}

/* ---------- Wire up events ---------- */

function initEvents() {
  document.getElementById('asOf').textContent = 'As of ' + fmtDate(todayDate());

  document.getElementById('filterRisk').addEventListener('change', renderRiskTable);
  document.getElementById('sortBy').addEventListener('change', renderRiskTable);

  document.getElementById('btnResetSample').addEventListener('click', () => {
    if (Store.hasAnyData() && !confirm('This will replace your current data with sample data. Continue?')) return;
    Object.keys(SCHEMAS).forEach(s => Store.set(s, JSON.parse(JSON.stringify(SAMPLE_DATA[s]))));
    renderAll();
  });

  document.getElementById('btnClearAll').addEventListener('click', () => {
    if (!confirm('This will permanently clear all Prospects, Pipeline, Meeting Notes, and Follow-Up data in this browser. Continue?')) return;
    Object.keys(SCHEMAS).forEach(s => Store.set(s, []));
    renderAll();
  });

  document.getElementById('addFollowForm').addEventListener('submit', e => {
    e.preventDefault();
    const items = Store.get('followups');
    items.push({
      id: genId('F'),
      company: document.getElementById('fCompany').value.trim(),
      action: document.getElementById('fAction').value.trim(),
      due_date: document.getElementById('fDue').value,
      priority: document.getElementById('fPriority').value,
      status: 'Pending',
      created_date: fmtDate(todayDate()),
      completed_date: '',
    });
    Store.set('followups', items);
    e.target.reset();
    document.getElementById('fPriority').value = 'Medium';
    renderAll();
  });

  document.querySelectorAll('.io-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.io-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentIOSource = tab.dataset.source;
      document.getElementById('ioPasteArea').hidden = true;
      document.getElementById('ioImportPaste').hidden = true;
      renderIOPanel();
    });
  });

  document.getElementById('ioAddRow').addEventListener('click', () => {
    const rows = Store.get(currentIOSource);
    const blank = {};
    SCHEMAS[currentIOSource].columns.forEach(c => { blank[c] = c === 'id' ? genId(currentIOSource.slice(0, 1).toUpperCase()) : c === 'created_date' ? fmtDate(todayDate()) : ''; });
    rows.push(blank);
    Store.set(currentIOSource, rows);
    renderIOPanel();
  });

  document.getElementById('ioDownload').addEventListener('click', () => {
    const schema = SCHEMAS[currentIOSource];
    const csv = toCSV(Store.get(currentIOSource), schema.columns);
    downloadText(`${currentIOSource}.csv`, csv);
  });

  document.getElementById('ioPasteToggle').addEventListener('click', () => {
    const area = document.getElementById('ioPasteArea');
    const btn = document.getElementById('ioImportPaste');
    area.hidden = !area.hidden;
    btn.hidden = area.hidden;
  });

  document.getElementById('ioImportPaste').addEventListener('click', () => {
    const text = document.getElementById('ioPasteArea').value;
    if (!text.trim()) return;
    importCSVText(currentIOSource, text);
    document.getElementById('ioPasteArea').value = '';
    document.getElementById('ioPasteArea').hidden = true;
    document.getElementById('ioImportPaste').hidden = true;
  });

  document.getElementById('ioFileInput').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => importCSVText(currentIOSource, reader.result);
    reader.readAsText(file);
    e.target.value = '';
  });
}

function importCSVText(source, text) {
  const parsed = parseCSV(text);
  if (!parsed.length) { alert('No rows found in that CSV.'); return; }
  const schema = SCHEMAS[source];
  const missingRequired = schema.required.filter(col => !(col in parsed[0]));
  if (missingRequired.length) {
    alert(`This CSV is missing required column(s): ${missingRequired.join(', ')}\nExpected columns: ${schema.columns.join(', ')}`);
    return;
  }
  const existing = Store.get(source);
  const replace = existing.length ? confirm(`Replace existing ${schema.label} data (${existing.length} rows) with the ${parsed.length} row(s) from this CSV? Cancel to append instead.`) : true;
  const normalized = parsed.map(row => {
    const obj = {};
    schema.columns.forEach(c => { obj[c] = row[c] ?? ''; });
    if (!obj.id && schema.columns.includes('id')) obj.id = genId(source.slice(0, 1).toUpperCase());
    return obj;
  });
  Store.set(source, replace ? normalized : existing.concat(normalized));
  renderAll();
}

/* ---------- Init ---------- */

document.addEventListener('DOMContentLoaded', () => {
  if (!Store.hasAnyData()) {
    Object.keys(SCHEMAS).forEach(s => Store.set(s, JSON.parse(JSON.stringify(SAMPLE_DATA[s]))));
  }
  initEvents();
  renderAll();
});
