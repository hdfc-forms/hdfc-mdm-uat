function escapeHTML(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getStatus(start, end) {
  const now = Date.now();
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return 'unknown';
  if (now < s) return 'upcoming';
  if (now > e) return 'completed';
  return 'active';
}

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

function buildTable(records) {
  if (!records.length) {
    const empty = document.createElement('p');
    empty.className = 'maintenance-list-empty';
    empty.textContent = 'No maintenance schedules found.';
    return empty;
  }

  const table = document.createElement('table');
  table.className = 'maintenance-table';
  table.innerHTML = `
    <thead>
      <tr>
        <th>Journey</th>
        <th>Start</th>
        <th>End</th>
        <th>Reason</th>
        <th>Status</th>
      </tr>
    </thead>`;

  const tbody = document.createElement('tbody');
  records.forEach((rec) => {
    const status = getStatus(rec['Maintenance Start'], rec['Maintenance End']);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHTML(rec['Journey Name'] || '—')}</td>
      <td>${escapeHTML(formatDateTime(rec['Maintenance Start']))}</td>
      <td>${escapeHTML(formatDateTime(rec['Maintenance End']))}</td>
      <td>${escapeHTML(rec.Reason || rec['maintenance-reason'] || '—')}</td>
      <td><span class="status-badge status-${escapeHTML(status)}">${escapeHTML(status)}</span></td>`;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  return table;
}

async function loadAndRender(block, dataUrl) {
  block.innerHTML = '<div class="maintenance-list-loading">Loading…</div>';
  try {
    const res = await fetch(dataUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const records = json.data || [];

    block.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'maintenance-list-header';
    header.innerHTML = '<h2>Maintenance Schedules</h2>';

    const refreshBtn = document.createElement('button');
    refreshBtn.type = 'button';
    refreshBtn.className = 'maintenance-refresh-btn';
    refreshBtn.textContent = '↻ Refresh';
    refreshBtn.addEventListener('click', () => loadAndRender(block, dataUrl));
    header.appendChild(refreshBtn);

    block.appendChild(header);
    block.appendChild(buildTable(records));
  } catch (err) {
    block.innerHTML = '<p class="maintenance-list-error">Failed to load maintenance schedules.</p>';
    // eslint-disable-next-line no-console
    console.error('maintenance-list:', err);
  }
}

export default async function decorate(block) {
  const link = block.querySelector('a');
  const dataUrl = link?.href;

  if (!dataUrl) {
    block.innerHTML = '<p class="maintenance-list-error">No data source configured. Add a link to the maintenance-data JSON.</p>';
    return;
  }

  await loadAndRender(block, dataUrl);
}
