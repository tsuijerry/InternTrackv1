// ─────────────────────────────────────────────────────────────────
// CONFIG — paste your Google Sheet CSV export URL here once ready
// ─────────────────────────────────────────────────────────────────
const SHEET_CSV_URL = 'REPLACE_WITH_YOUR_SHEET_CSV_URL';
const FORM_URL      = 'REPLACE_WITH_YOUR_GOOGLE_FORM_URL';

// ─────────────────────────────────────────────────────────────────
// SEED / DEMO DATA
// Used when SHEET_CSV_URL hasn't been replaced yet so the site
// looks great straight out of the box.
// ─────────────────────────────────────────────────────────────────
const DEMO_DATA = [
  {
    'Company': 'Goldman Sachs',
    'Logo URL': 'https://logo.clearbit.com/goldmansachs.com',
    'Sector': 'IBD',
    'Region': 'UK',
    'Role Type': 'Summer Internship',
    'Status': 'Open',
    'Opening Date': '01/01/2026',
    'Deadline': '04/07/2026',
    'Application Link': 'https://www.goldmansachs.com/careers',
    'Notes': 'HireVue first round',
  },
  {
    'Company': 'JP Morgan',
    'Logo URL': 'https://logo.clearbit.com/jpmorgan.com',
    'Sector': 'S&T',
    'Region': 'UK',
    'Role Type': 'Summer Internship',
    'Status': 'Open',
    'Opening Date': '15/01/2026',
    'Deadline': '06/07/2026',
    'Application Link': 'https://careers.jpmorgan.com',
    'Notes': 'Online tests + video interview',
  },
  {
    'Company': 'Morgan Stanley',
    'Logo URL': 'https://logo.clearbit.com/morganstanley.com',
    'Sector': 'IBD',
    'Region': 'US',
    'Role Type': 'Summer Internship',
    'Status': 'Rolling',
    'Opening Date': '10/11/2025',
    'Deadline': 'Rolling',
    'Application Link': 'https://www.morganstanley.com/people-opportunities',
    'Notes': 'Apply early — fills fast',
  },
  {
    'Company': 'BlackRock',
    'Logo URL': 'https://logo.clearbit.com/blackrock.com',
    'Sector': 'Asset Management',
    'Region': 'UK',
    'Role Type': 'Summer Internship',
    'Status': 'Open',
    'Opening Date': '01/02/2026',
    'Deadline': '20/07/2026',
    'Application Link': 'https://careers.blackrock.com',
    'Notes': '',
  },
  {
    'Company': 'McKinsey',
    'Logo URL': 'https://logo.clearbit.com/mckinsey.com',
    'Sector': 'Consulting',
    'Region': 'UK',
    'Role Type': 'Summer Internship',
    'Status': 'Closed',
    'Opening Date': '01/09/2025',
    'Deadline': '31/10/2025',
    'Application Link': 'https://www.mckinsey.com/careers',
    'Notes': 'Applications now closed',
  },
  {
    'Company': 'HSBC',
    'Logo URL': 'https://logo.clearbit.com/hsbc.com',
    'Sector': 'IBD',
    'Region': 'HK',
    'Role Type': 'Off-cycle',
    'Status': 'Open',
    'Opening Date': '01/03/2026',
    'Deadline': 'Rolling',
    'Application Link': 'https://www.hsbc.com/careers',
    'Notes': 'Hong Kong office',
  },
  {
    'Company': 'Schroders',
    'Logo URL': 'https://logo.clearbit.com/schroders.com',
    'Sector': 'Asset Management',
    'Region': 'UK',
    'Role Type': 'Graduate Role',
    'Status': 'Open',
    'Opening Date': '15/02/2026',
    'Deadline': '09/07/2026',
    'Application Link': 'https://www.schroders.com/careers',
    'Notes': 'Assessment centre final stage',
  },
  {
    'Company': 'Spotify',
    'Logo URL': 'https://logo.clearbit.com/spotify.com',
    'Sector': 'Other',
    'Region': 'UK',
    'Role Type': 'Summer Internship',
    'Status': 'Open',
    'Opening Date': '01/04/2026',
    'Deadline': '22/07/2026',
    'Application Link': 'https://www.lifeatspotify.com/jobs',
    'Notes': 'Finance & Strategy team',
  },
  {
    'Company': 'Alo Yoga',
    'Logo URL': 'https://logo.clearbit.com/aloyoga.com',
    'Sector': 'Other',
    'Region': 'US',
    'Role Type': 'Summer Internship',
    'Status': 'Rolling',
    'Opening Date': '01/03/2026',
    'Deadline': 'Rolling',
    'Application Link': 'https://www.aloyoga.com/pages/careers',
    'Notes': 'Finance rotational programme',
  },
  {
    'Company': 'CLSA',
    'Logo URL': 'https://logo.clearbit.com/clsa.com',
    'Sector': 'IBD',
    'Region': 'HK',
    'Role Type': 'Summer Internship',
    'Status': 'Open',
    'Opening Date': '15/01/2026',
    'Deadline': '08/07/2026',
    'Application Link': 'https://www.clsa.com/careers',
    'Notes': 'HK office only',
  },
];

// ─────────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────────
let allData = [];

const filters = {
  region:   'All',
  sector:   'All',
  roleType: 'All',
  status:   'All',
  search:   '',
};

// ─────────────────────────────────────────────────────────────────
// CSV PARSER
// Handles quoted fields (e.g. Notes containing commas).
// ─────────────────────────────────────────────────────────────────
function parseCSVRow(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

function parseCSV(text) {
  const lines = text.replace(/\r/g, '').split('\n').filter(l => l.trim());
  if (lines.length < 2) return [];

  const headers = parseCSVRow(lines[0]).map(h => h.trim());

  return lines.slice(1).map(line => {
    const values = parseCSVRow(line);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = (values[i] || '').trim(); });
    return obj;
  }).filter(row => row['Company']);
}

// ─────────────────────────────────────────────────────────────────
// DATE HELPERS
// ─────────────────────────────────────────────────────────────────
function parseDMY(str) {
  if (!str || str.toLowerCase() === 'rolling') return null;
  const parts = str.split('/');
  if (parts.length !== 3) return null;
  return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
}

function deadlineClass(str) {
  if (!str || str.toLowerCase() === 'rolling') return '';
  const date = parseDMY(str);
  if (!date || isNaN(date)) return '';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((date - today) / 86400000);

  if (diffDays <= 7)  return 'deadline-urgent';
  if (diffDays <= 14) return 'deadline-warning';
  return '';
}

// ─────────────────────────────────────────────────────────────────
// SECURITY HELPERS
// ─────────────────────────────────────────────────────────────────
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(url) {
  try {
    const u = new URL(url);
    return (u.protocol === 'https:' || u.protocol === 'http:') ? url : '#';
  } catch {
    return '#';
  }
}

// ─────────────────────────────────────────────────────────────────
// INITIALS FALLBACK
// Shown when a company logo URL fails to load.
// ─────────────────────────────────────────────────────────────────
function initialsEl(name) {
  const words = String(name || '').trim().split(/\s+/).filter(Boolean);
  const initials =
    words.length === 0 ? '?' :
    words.length === 1 ? words[0].slice(0, 2).toUpperCase() :
    (words[0][0] + words[1][0]).toUpperCase();

  const span = document.createElement('span');
  span.className = 'logo-initials';
  span.textContent = initials;
  return span;
}

// ─────────────────────────────────────────────────────────────────
// FILTER
// ─────────────────────────────────────────────────────────────────
function applyFilters(data) {
  return data.filter(row => {
    if (filters.region   !== 'All' && row['Region']    !== filters.region)   return false;
    if (filters.sector   !== 'All' && row['Sector']    !== filters.sector)   return false;
    if (filters.roleType !== 'All' && row['Role Type'] !== filters.roleType) return false;
    if (filters.status   !== 'All' && row['Status']    !== filters.status)   return false;
    if (filters.search && !row['Company'].toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });
}

// ─────────────────────────────────────────────────────────────────
// GROUPING + SORTING
// ─────────────────────────────────────────────────────────────────
const SECTOR_ORDER = ['IBD', 'S&T', 'Asset Management', 'Consulting', 'Other'];

function groupBySector(data) {
  // Bucket rows into known sectors; unknown sectors fall into a trailing group
  const known = {};
  const extra = {};
  SECTOR_ORDER.forEach(s => { known[s] = []; });

  data.forEach(row => {
    const s = row['Sector'] || 'Other';
    (SECTOR_ORDER.includes(s) ? known : extra)[s] = (SECTOR_ORDER.includes(s) ? known : extra)[s] || [];
    (SECTOR_ORDER.includes(s) ? known : extra)[s].push(row);
  });

  // Sort each bucket by Opening Date descending (most recent first)
  const sortDesc = arr => arr.sort((a, b) => {
    const da = parseDMY(a['Opening Date']);
    const db = parseDMY(b['Opening Date']);
    if (!da && !db) return 0;
    if (!da) return 1;
    if (!db) return -1;
    return db - da;
  });

  const result = [];
  SECTOR_ORDER.forEach(s => {
    if (known[s].length) result.push({ sector: s, rows: sortDesc(known[s]) });
  });
  Object.entries(extra).forEach(([s, rows]) => {
    if (rows.length) result.push({ sector: s, rows: sortDesc(rows) });
  });
  return result;
}

// ─────────────────────────────────────────────────────────────────
// RENDER
// ─────────────────────────────────────────────────────────────────
function renderTable() {
  const filtered = applyFilters(allData);
  const tbody    = document.getElementById('table-body');
  const msgEl    = document.getElementById('table-message');
  const countEl  = document.getElementById('result-count');

  if (allData.length > 0) {
    countEl.textContent = filtered.length === allData.length
      ? `${allData.length} listing${allData.length !== 1 ? 's' : ''}`
      : `${filtered.length} of ${allData.length} listings`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '';
    msgEl.textContent = 'No listings match your current filters.';
    msgEl.style.display = '';
    return;
  }

  msgEl.style.display = 'none';

  const rowHTML = row => {
    const company  = row['Company']          || '';
    const logoUrl  = row['Logo URL']         || '';
    const sector   = row['Sector']           || '';
    const region   = row['Region']           || '';
    const roleType = row['Role Type']        || '';
    const status   = row['Status']           || '';
    const opening  = row['Opening Date']     || '';
    const deadline = row['Deadline']         || '';
    const link     = row['Application Link'] || '';
    const notes    = row['Notes']            || '';

    const badgeKey = status.toLowerCase();
    const dlClass  = deadlineClass(deadline);
    const isClosed = badgeKey === 'closed';

    const applyCell = isClosed
      ? `<span class="btn-apply-disabled">Closed</span>`
      : `<a href="${escapeHtml(safeUrl(link))}" target="_blank" rel="noopener noreferrer" class="btn-apply">Apply →</a>`;

    return `<tr>
      <td>
        <div class="td-company">
          <img class="company-logo" src="${escapeHtml(logoUrl)}" alt="" data-company="${escapeHtml(company)}">
          <span class="company-name">${escapeHtml(company)}</span>
        </div>
      </td>
      <td>${escapeHtml(sector)}</td>
      <td>${escapeHtml(region)}</td>
      <td class="hide-mobile">${escapeHtml(roleType)}</td>
      <td><span class="badge badge-${escapeHtml(badgeKey)}">${escapeHtml(status)}</span></td>
      <td class="hide-mobile">${escapeHtml(opening)}</td>
      <td class="${dlClass}">${escapeHtml(deadline)}</td>
      <td class="td-notes hide-mobile">${escapeHtml(notes)}</td>
      <td>${applyCell}</td>
    </tr>`;
  };

  const groups = groupBySector(filtered);
  tbody.innerHTML = groups.map(({ sector, rows }) =>
    `<tr class="sector-header"><td colspan="9">${escapeHtml(sector)}</td></tr>` +
    rows.map(rowHTML).join('')
  ).join('');

  // Wire logo error → initials fallback
  tbody.querySelectorAll('.company-logo').forEach(img => {
    const doFallback = () => {
      const name = img.dataset.company || '';
      img.replaceWith(initialsEl(name));
    };
    img.addEventListener('error', doFallback);
    // Handle images that already errored before the handler was attached
    if (img.complete && img.naturalWidth === 0 && img.src) doFallback();
  });
}

// ─────────────────────────────────────────────────────────────────
// FILTER EVENTS
// ─────────────────────────────────────────────────────────────────
function initFilters() {
  document.querySelectorAll('.filter-pills').forEach(group => {
    const key = group.dataset.filter;
    group.querySelectorAll('.pill').forEach(btn => {
      btn.addEventListener('click', () => {
        group.querySelectorAll('.pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        filters[key] = btn.dataset.value;
        renderTable();
      });
    });
  });

  document.getElementById('search-input').addEventListener('input', e => {
    filters.search = e.target.value;
    renderTable();
  });
}

// ─────────────────────────────────────────────────────────────────
// STATUS MESSAGES
// ─────────────────────────────────────────────────────────────────
function showMessage(text) {
  const msgEl = document.getElementById('table-message');
  document.getElementById('table-body').innerHTML = '';
  msgEl.textContent = text;
  msgEl.style.display = '';
  document.getElementById('result-count').textContent = '';
}

// ─────────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────────
function init() {
  // Wire submit button visibility
  const submitBtn = document.getElementById('submit-btn');
  if (FORM_URL && FORM_URL !== 'REPLACE_WITH_YOUR_GOOGLE_FORM_URL') {
    submitBtn.href = FORM_URL;
  } else {
    submitBtn.style.display = 'none';
  }

  initFilters();

  const usingDemo = !SHEET_CSV_URL || SHEET_CSV_URL === 'REPLACE_WITH_YOUR_SHEET_CSV_URL';

  if (usingDemo) {
    allData = DEMO_DATA;
    renderTable();
    document.getElementById('last-updated').textContent =
      new Date().toLocaleString('en-GB') + ' (demo data)';
    return;
  }

  showMessage('Loading…');

  fetch(SHEET_CSV_URL)
    .then(r => {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(text => {
      allData = parseCSV(text);
      if (allData.length === 0) {
        showMessage('The sheet appears to be empty. Add some rows and refresh.');
        return;
      }
      renderTable();
      document.getElementById('last-updated').textContent =
        new Date().toLocaleString('en-GB');
    })
    .catch(() => {
      showMessage(
        'Could not load data. Make sure the Google Sheet is published as CSV and the URL in app.js is correct.'
      );
    });
}

document.addEventListener('DOMContentLoaded', init);
