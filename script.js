function toProperCase(str) {
  return str.replace(/\w\S*/g, function(txt) {
    return txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase();
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

function getStatusBadgeClass(status) {
  const s = (status || '').toLowerCase();
  if (s.includes('hired'))                          return 'status-badge--hired';
  if (s.includes('offer'))                          return 'status-badge--offer';
  if (s.includes('reject'))                         return 'status-badge--rejected';
  if (s.includes('final'))                          return 'status-badge--final';
  if (s.includes('technical') || s.includes('interview')) return 'status-badge--interview';
  if (s.includes('phone') || s.includes('screen')) return 'status-badge--screen';
  if (s.includes('applied') || s.includes('review') || s.includes('application')) return 'status-badge--review';
  return 'status-badge--default';
}

function getReferralKeys() {
  return Object.keys(localStorage).filter(key => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return data && typeof data === 'object' && 'date' in data;
    } catch {
      return false;
    }
  });
}

function showToast(message, type = 'info') {
  const icons = {
    success: '<polyline points="20 6 9 17 4 12"></polyline>',
    error:   '<circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line>',
    info:    '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'
  };

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      ${icons[type] || icons.info}
    </svg>
    <span class="toast__text">${escapeHtml(message)}</span>
  `;

  document.getElementById('toast-container').appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toast-out 0.2s ease forwards';
    setTimeout(() => toast.remove(), 200);
  }, 3000);
}

function renderReferralsList() {
  const list       = document.getElementById('referrals-list');
  const emptyState = document.getElementById('empty-state');
  const countBadge = document.getElementById('referral-count');

  const keys = getReferralKeys().sort((a, b) => {
    const da = JSON.parse(localStorage.getItem(a)).date || '';
    const db = JSON.parse(localStorage.getItem(b)).date || '';
    return db.localeCompare(da);
  });

  countBadge.textContent = keys.length;
  updateHeaderStats(keys);

  if (keys.length === 0) {
    list.innerHTML = '';
    emptyState.style.display = 'flex';
    return;
  }

  emptyState.style.display = 'none';

  const activeKey = document.getElementById('savedNames').value;

  list.innerHTML = keys.map(key => {
    const ref         = JSON.parse(localStorage.getItem(key));
    const name        = toProperCase(key);
    const badgeClass  = getStatusBadgeClass(ref.status);
    const formattedDate = formatDate(ref.date);
    const isActive    = key === activeKey;

    return `
      <div class="referral-card${isActive ? ' active' : ''}" data-key="${escapeHtml(key)}">
        <div class="referral-card__top">
          <span class="referral-card__name">${escapeHtml(name)}</span>
          <span class="status-badge ${badgeClass}">${escapeHtml(ref.status || 'Unknown')}</span>
        </div>
        <div class="referral-card__meta">
          <span class="referral-card__position">${escapeHtml(ref.position || '')}</span>
          <span class="referral-card__date">${formattedDate}</span>
        </div>
      </div>
    `;
  }).join('');
}

function updateHeaderStats(keys) {
  const container = document.getElementById('header-stats');
  if (!container) return;

  const hired = keys.filter(k => {
    const d = JSON.parse(localStorage.getItem(k));
    return (d.status || '').toLowerCase().includes('hired');
  }).length;

  const active = keys.filter(k => {
    const d = JSON.parse(localStorage.getItem(k));
    const s = (d.status || '').toLowerCase();
    return !s.includes('hired') && !s.includes('reject');
  }).length;

  container.innerHTML = `
    <div class="stat">
      <span class="stat__value">${keys.length}</span>
      <span class="stat__label">Total</span>
    </div>
    <div class="stat">
      <span class="stat__value">${active}</span>
      <span class="stat__label">Active</span>
    </div>
    <div class="stat">
      <span class="stat__value">${hired}</span>
      <span class="stat__label">Hired</span>
    </div>
  `;
}

function saveReferral() {
  const name     = document.getElementById("name").value.trim();
  const date     = document.getElementById("date").value;
  const position = document.getElementById("position").value.trim();
  const status   = document.getElementById("status").value.trim();

  if (!name || !date || !status || !position) {
    showToast("Please fill out all fields.", "error");
    return;
  }

  const referral = { date, position, status };
  localStorage.setItem(name.toLowerCase(), JSON.stringify(referral));
  updateDropdown();
  document.getElementById('savedNames').value = name.toLowerCase();
  renderReferralsList();
  showToast("Referral saved!", "success");
  displayResult(toProperCase(name), referral);
}

function loadReferral() {
  const dropdown = document.getElementById("savedNames");
  const name     = dropdown.value;

  if (!name) {
    document.querySelectorAll('.referral-card').forEach(c => c.classList.remove('active'));
    return;
  }

  const data = localStorage.getItem(name.toLowerCase());
  if (!data) {
    showToast("No referral found for this name.", "error");
    return;
  }

  const referral = JSON.parse(data);
  document.getElementById("name").value     = toProperCase(name);
  document.getElementById("date").value     = referral.date;
  document.getElementById("position").value = referral.position || '';
  document.getElementById("status").value   = referral.status;

  renderReferralsList();
  displayResult(toProperCase(name), referral);
}

function loadFromCard(key) {
  const dropdown = document.getElementById('savedNames');
  dropdown.value = key;
  loadReferral();
}

function updateStatus() {
  const name   = document.getElementById("name").value.trim();
  const status = document.getElementById("status").value.trim();
  const key    = name.toLowerCase();
  const data   = localStorage.getItem(key);

  if (!data) {
    showToast("No referral found. Use Save first.", "error");
    return;
  }

  const referral  = JSON.parse(data);
  referral.status = status;
  localStorage.setItem(key, JSON.stringify(referral));
  renderReferralsList();
  showToast("Status updated!", "success");
  displayResult(toProperCase(name), referral);
  updateDropdown();
}

function deleteReferral() {
  const name = document.getElementById("name").value.trim().toLowerCase();
  if (!localStorage.getItem(name)) {
    showToast("No referral found to delete.", "error");
    return;
  }

  if (confirm("Are you sure you want to delete " + toProperCase(name) + "?")) {
    localStorage.removeItem(name);
    showToast("Referral deleted.", "info");
    updateDropdown();
    clearFields();
  }
}

function clearFields() {
  document.getElementById("savedNames").value = '';
  document.getElementById("name").value       = '';
  document.getElementById("date").value       = '';
  document.getElementById("position").value   = '';
  document.getElementById("status").value     = '';
  document.getElementById("result").style.display = 'none';
  document.getElementById("result").innerHTML = '';
  document.querySelectorAll('.referral-card').forEach(c => c.classList.remove('active'));
}

function displayResult(name, referral) {
  const resultBox  = document.getElementById("result");
  const badgeClass = getStatusBadgeClass(referral.status);
  resultBox.style.display = "block";
  resultBox.innerHTML = `
    <div class="result-row">
      <span class="result-label">Name</span>
      <span class="result-value">${escapeHtml(name)}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Date</span>
      <span class="result-value">${formatDate(referral.date)}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Position</span>
      <span class="result-value">${escapeHtml(referral.position || '')}</span>
    </div>
    <div class="result-row">
      <span class="result-label">Status</span>
      <span class="result-value">
        <span class="status-badge ${badgeClass}">${escapeHtml(referral.status || '')}</span>
      </span>
    </div>
  `;
}

function updateDropdown() {
  const dropdown = document.getElementById("savedNames");
  const current  = dropdown.value;
  dropdown.innerHTML = "<option value=''>— Select a candidate —</option>";
  getReferralKeys().sort().forEach(key => {
    const label = toProperCase(key);
    const opt   = document.createElement('option');
    opt.value       = key;
    opt.textContent = label;
    dropdown.appendChild(opt);
  });
  if (current) dropdown.value = current;
}

document.getElementById('referrals-list').addEventListener('click', function(e) {
  const card = e.target.closest('[data-key]');
  if (card) loadFromCard(card.dataset.key);
});

window.onload = function() {
  updateDropdown();
  renderReferralsList();
};
