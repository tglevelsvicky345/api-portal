/* ============================================================
   TG LEVELS – Communities Management  |  script.js
   ============================================================ */

'use strict';

/* ---- INITIAL DATA ---- */
const DEFAULT_DATA = [
  {
    id: 1,
    name: 'Nifty',
    accessType: 'Paid',
    members: 2847,
    assignedRA: ['Raj K.', 'Anit S.', '+1'],
    status: 'Active',
    expanded: true,
    subCommunities: [
      { id: 11, name: 'NF1', accessType: 'Paid', members: 1245, assignedRA: ['Anit S.'], status: 'Active' },
      { id: 12, name: 'NF2', accessType: 'Paid', members: 892,  assignedRA: ['Raj K.'],  status: 'Active' },
      { id: 13, name: 'NP1', accessType: 'Paid', members: 710,  assignedRA: ['Anit S.'], status: 'Active' },
    ]
  },
  {
    id: 2,
    name: 'Equity',
    accessType: 'Free',
    members: 1958,
    assignedRA: ['Priya M.', '+1'],
    status: 'Active',
    expanded: false,
    subCommunities: [
      { id: 21, name: 'EQ1', accessType: 'Free', members: 980, assignedRA: ['Priya M.'], status: 'Active' },
      { id: 22, name: 'EQ2', accessType: 'Free', members: 978, assignedRA: ['Priya M.'], status: 'Active' },
    ]
  },
  {
    id: 3,
    name: 'Commodity',
    accessType: 'Paid Alumni',
    members: 2105,
    assignedRA: ['Sneha P.'],
    status: 'Deactivated',
    expanded: false,
    subCommunities: [
      { id: 31, name: 'CM1', accessType: 'Paid Alumni', members: 1100, assignedRA: ['Sneha P.'], status: 'Deactivated' },
      { id: 32, name: 'CM2', accessType: 'Paid Alumni', members: 1005, assignedRA: ['Sneha P.'], status: 'Deactivated' },
    ]
  },
  {
    id: 4,
    name: 'Swing',
    accessType: 'Paid',
    members: 456,
    assignedRA: ['Vikram S.'],
    status: 'Archived',
    expanded: false,
    subCommunities: [
      { id: 41, name: 'SW1', accessType: 'Paid', members: 456, assignedRA: ['Vikram S.'], status: 'Archived' },
    ]
  }
];

/* ---- STATE ---- */
let communities = [];
let nextId = 100;
let filters = { search: '', community: '', status: '', accessType: '', ra: '' };
let pendingConfirmCallback = null;
const PAGE_SIZE = 10;
let currentPage = 1;
let filteredData = [];

/* ---- PERSISTENCE ---- */
function saveToStorage() {
  try { localStorage.setItem('tg_communities', JSON.stringify(communities)); } catch(e) {}
}
function loadFromStorage() {
  try {
    const raw = localStorage.getItem('tg_communities');
    if (raw) { communities = JSON.parse(raw); return; }
  } catch(e) {}
  communities = JSON.parse(JSON.stringify(DEFAULT_DATA));
}

/* ============================================================
   HELPERS
   ============================================================ */
function formatMembers(n) {
  return typeof n === 'number' ? n.toLocaleString('en-IN') : n;
}

function getAccessBadgeClass(type) {
  if (!type) return 'badge-paid';
  const t = type.toLowerCase();
  if (t === 'free') return 'badge-free';
  if (t.includes('alumni')) return 'badge-alumni';
  return 'badge-paid';
}

function getStatusBadgeClass(status) {
  if (status === 'Active') return 'badge-active';
  if (status === 'Deactivated') return 'badge-deact';
  return 'badge-archived';
}

function buildRAHtml(raArr) {
  if (!raArr || !raArr.length) return '-';
  const tags = raArr.map((r, i) => {
    if (r.startsWith('+')) return `<span class="ra-more">${r}</span>`;
    return `<span class="ra-tag">${r}${i < raArr.length - 1 && !raArr[i+1].startsWith('+') ? ',' : ''}</span>`;
  });
  return `<div class="ra-list">${tags.join('')}</div>`;
}

/* ============================================================
   RENDER STATS
   ============================================================ */
function renderStats() {
  const total = communities.length;
  const active = communities.filter(c => c.status === 'Active').length;
  const deact  = communities.filter(c => c.status === 'Deactivated').length;
  const arch   = communities.filter(c => c.status === 'Archived').length;
  document.getElementById('statTotal').textContent = total;
  document.getElementById('statActive').textContent = active;
  document.getElementById('statDeactivated').textContent = deact;
  document.getElementById('statArchived').textContent = arch;
}

/* ============================================================
   RENDER COMMUNITIES TABLE
   ============================================================ */
function applyFilters() {
  const search = filters.search.toLowerCase().trim();
  const fComm  = filters.community;
  const fStat  = filters.status;
  const fAcc   = filters.accessType;
  const fRA    = filters.ra;

  filteredData = communities.filter(c => {
    if (fComm && c.name !== fComm) return false;
    if (fStat && c.status !== fStat) return false;
    if (fAcc  && c.accessType !== fAcc) return false;
    if (fRA   && !c.assignedRA.some(r => r === fRA || r.includes(fRA))) return false;

    if (search) {
      const nameMatch = c.name.toLowerCase().includes(search);
      const raMatch   = c.assignedRA.some(r => r.toLowerCase().includes(search));
      const subMatch  = c.subCommunities.some(s =>
        s.name.toLowerCase().includes(search) ||
        s.assignedRA.some(r => r.toLowerCase().includes(search))
      );
      if (!nameMatch && !raMatch && !subMatch) return false;
    }
    return true;
  });
  currentPage = 1;
  renderCommunities();
}

function renderCommunities() {
  const tbody = document.getElementById('tableBody');
  const emptyState = document.getElementById('emptyState');

  const totalFiltered = filteredData.length;
  const start = (currentPage - 1) * PAGE_SIZE;
  const end   = Math.min(start + PAGE_SIZE, totalFiltered);
  const pageData = filteredData.slice(start, end);

  // Update pagination info
  if (totalFiltered === 0) {
    document.getElementById('paginationInfo').textContent = 'Showing 0 communities';
  } else {
    document.getElementById('paginationInfo').textContent =
      `Showing ${start+1}-${end} of ${totalFiltered} communit${totalFiltered===1?'y':'ies'}`;
  }

  // Pagination buttons
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  document.getElementById('prevPageBtn').disabled = currentPage <= 1;
  document.getElementById('nextPageBtn').disabled = currentPage >= totalPages;
  document.getElementById('page1Btn').textContent = currentPage;

  if (pageData.length === 0) {
    tbody.innerHTML = '';
    emptyState.style.display = 'flex';
    return;
  }
  emptyState.style.display = 'none';

  let html = '';
  pageData.forEach(c => {
    html += buildCommunityRow(c);
    if (c.subCommunities && c.subCommunities.length) {
      c.subCommunities.forEach(s => {
        html += buildSubRow(s, c.id, c.expanded);
      });
    }
  });
  tbody.innerHTML = html;

  // Attach events
  pageData.forEach(c => {
    const chevron = document.getElementById(`chevron-${c.id}`);
    if (chevron) chevron.addEventListener('click', () => toggleCommunity(c.id));

    // Parent actions
    const editBtn   = document.getElementById(`edit-${c.id}`);
    const deactBtn  = document.getElementById(`deact-${c.id}`);
    const actBtn    = document.getElementById(`act-${c.id}`);
    const archBtn   = document.getElementById(`arch-${c.id}`);
    const restBtn   = document.getElementById(`rest-${c.id}`);

    if (editBtn)  editBtn.addEventListener('click',  () => openEditModal(c.id));
    if (deactBtn) deactBtn.addEventListener('click', () => confirmDeactivate(c.id));
    if (actBtn)   actBtn.addEventListener('click',   () => activateCommunity(c.id));
    if (archBtn)  archBtn.addEventListener('click',  () => confirmArchive(c.id));
    if (restBtn)  restBtn.addEventListener('click',  () => restoreCommunity(c.id));

    // Sub-community actions
    if (c.subCommunities) {
      c.subCommunities.forEach(s => {
        const se = document.getElementById(`edit-sub-${s.id}`);
        if (se) se.addEventListener('click', () => openEditSubModal(c.id, s.id));
      });
    }
  });
}

function buildCommunityRow(c) {
  const isExpanded = c.expanded;
  const hasSubs = c.subCommunities && c.subCommunities.length;

  const chevronHtml = hasSubs
    ? `<button class="chevron-btn ${isExpanded ? 'open' : ''}" id="chevron-${c.id}" aria-label="Toggle sub-communities">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
      </button>`
    : `<span style="width:22px;display:inline-block;"></span>`;

  const raHtml = buildRAHtml(c.assignedRA);

  let actionsHtml = `<div class="action-group">
    <button class="btn-edit" id="edit-${c.id}">Edit</button>`;
  if (c.status === 'Active') {
    actionsHtml += `<button class="btn-deact" id="deact-${c.id}">Deactivate</button>
    <button class="btn-arch" id="arch-${c.id}">Archive</button>`;
  } else if (c.status === 'Deactivated') {
    actionsHtml += `<button class="btn-act" id="act-${c.id}">Activate</button>
    <button class="btn-arch" id="arch-${c.id}">Archive</button>`;
  } else if (c.status === 'Archived') {
    actionsHtml += `<button class="btn-restore" id="rest-${c.id}">Restore</button>`;
  }
  actionsHtml += '</div>';

  return `
    <tr class="community-row ${isExpanded ? 'expanded' : ''}" data-id="${c.id}">
      <td>
        <div class="comm-name-cell">
          ${chevronHtml}
          <span class="comm-name-text">${escHtml(c.name)}</span>
        </div>
      </td>
      <td><span class="badge ${getAccessBadgeClass(c.accessType)}">${escHtml(c.accessType)}</span></td>
      <td><span class="members-val">${formatMembers(c.members)}</span></td>
      <td>${raHtml}</td>
      <td><span class="badge ${getStatusBadgeClass(c.status)}">${escHtml(c.status)}</span></td>
      <td>${actionsHtml}</td>
    </tr>`;
}

function buildSubRow(s, parentId, visible) {
  const raHtml = buildRAHtml(s.assignedRA);
  return `
    <tr class="sub-row ${visible ? '' : 'sub-row-hidden'}" data-parent="${parentId}">
      <td>
        <div class="comm-name-cell" style="padding-left:0;">
          <span style="width:22px;display:inline-block;"></span>
          <span class="sub-comm-name">${escHtml(s.name)}</span>
        </div>
      </td>
      <td><span class="badge ${getAccessBadgeClass(s.accessType)}">${escHtml(s.accessType)}</span></td>
      <td><span class="members-val">${formatMembers(s.members)}</span></td>
      <td>${raHtml}</td>
      <td><span class="badge ${getStatusBadgeClass(s.status)}">${escHtml(s.status)}</span></td>
      <td>
        <div class="action-group">
          <button class="btn-edit" id="edit-sub-${s.id}">Edit</button>
        </div>
      </td>
    </tr>`;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

/* ============================================================
   TOGGLE EXPAND / COLLAPSE
   ============================================================ */
function toggleCommunity(id) {
  const c = communities.find(x => x.id === id);
  if (!c) return;
  c.expanded = !c.expanded;
  saveToStorage();
  renderCommunities();
}

/* ============================================================
   COMMUNITY ACTIONS
   ============================================================ */
function activateCommunity(id) {
  const c = communities.find(x => x.id === id);
  if (!c) return;
  c.status = 'Active';
  saveToStorage();
  renderStats();
  applyFilters();
  showToast('Community activated successfully', 'success');
}

function confirmDeactivate(id) {
  const c = communities.find(x => x.id === id);
  if (!c) return;
  openConfirmModal(
    'Deactivate Community',
    `Are you sure you want to deactivate <strong>${escHtml(c.name)}</strong>? Members will lose access.`,
    'Deactivate',
    () => {
      c.status = 'Deactivated';
      saveToStorage();
      renderStats();
      applyFilters();
      showToast('Community deactivated', 'warn');
    }
  );
}

function confirmArchive(id) {
  const c = communities.find(x => x.id === id);
  if (!c) return;
  openConfirmModal(
    'Archive Community',
    `Are you sure you want to archive <strong>${escHtml(c.name)}</strong>? This action can be reversed by restoring the community.`,
    'Archive',
    () => {
      c.status = 'Archived';
      saveToStorage();
      renderStats();
      applyFilters();
      showToast('Community archived', 'warn');
    }
  );
}

function restoreCommunity(id) {
  const c = communities.find(x => x.id === id);
  if (!c) return;
  c.status = 'Active';
  saveToStorage();
  renderStats();
  applyFilters();
  showToast('Community restored successfully', 'success');
}

/* ============================================================
   ADD COMMUNITY MODAL
   ============================================================ */
function openAddModal() {
  document.getElementById('modalTitle').textContent = 'Add Community';
  document.getElementById('saveModal').textContent  = 'Create Community';
  document.getElementById('editCommunityId').value  = '';
  document.getElementById('inputName').value    = '';
  document.getElementById('inputAccess').value  = 'Paid';
  document.getElementById('inputMembers').value = '';
  document.getElementById('inputRA').value      = '';
  document.getElementById('inputStatus').value  = 'Active';
  openModal('communityModal');
}

function openEditModal(id) {
  const c = communities.find(x => x.id === id);
  if (!c) return;
  document.getElementById('modalTitle').textContent = 'Edit Community';
  document.getElementById('saveModal').textContent  = 'Save Changes';
  document.getElementById('editCommunityId').value  = id;
  document.getElementById('inputName').value    = c.name;
  document.getElementById('inputAccess').value  = c.accessType;
  document.getElementById('inputMembers').value = c.members;
  document.getElementById('inputRA').value      = c.assignedRA.join(', ');
  document.getElementById('inputStatus').value  = c.status;
  openModal('communityModal');
}

function openEditSubModal(parentId, subId) {
  const parent = communities.find(x => x.id === parentId);
  if (!parent) return;
  const sub = parent.subCommunities.find(x => x.id === subId);
  if (!sub) return;
  // We reuse community modal for sub-community editing too
  document.getElementById('modalTitle').textContent = `Edit Sub-Community: ${sub.name}`;
  document.getElementById('saveModal').textContent  = 'Save Changes';
  document.getElementById('editCommunityId').value  = `sub:${parentId}:${subId}`;
  document.getElementById('inputName').value    = sub.name;
  document.getElementById('inputAccess').value  = sub.accessType;
  document.getElementById('inputMembers').value = sub.members;
  document.getElementById('inputRA').value      = sub.assignedRA.join(', ');
  document.getElementById('inputStatus').value  = sub.status;
  openModal('communityModal');
}

function saveCommunity() {
  const idVal    = document.getElementById('editCommunityId').value.trim();
  const name     = document.getElementById('inputName').value.trim();
  const access   = document.getElementById('inputAccess').value;
  const membersRaw = document.getElementById('inputMembers').value.trim();
  const raRaw    = document.getElementById('inputRA').value.trim();
  const status   = document.getElementById('inputStatus').value;
  const members  = parseInt(membersRaw, 10) || 0;
  const raArr    = raRaw ? raRaw.split(',').map(s => s.trim()).filter(Boolean) : [];

  if (!name) { alert('Community name is required.'); return; }

  if (!idVal) {
    // Add new community
    const newC = {
      id: nextId++,
      name, accessType: access, members, assignedRA: raArr,
      status, expanded: false, subCommunities: []
    };
    communities.push(newC);
    saveToStorage();
    renderStats();
    applyFilters();
    closeModal('communityModal');
    showToast('Community created successfully', 'success');
    return;
  }

  // Sub-community edit
  if (idVal.startsWith('sub:')) {
    const [, pIdStr, sIdStr] = idVal.split(':');
    const pId = parseInt(pIdStr, 10);
    const sId = parseInt(sIdStr, 10);
    const parent = communities.find(x => x.id === pId);
    if (!parent) { closeModal('communityModal'); return; }
    const sub = parent.subCommunities.find(x => x.id === sId);
    if (sub) {
      sub.name = name; sub.accessType = access; sub.members = members;
      sub.assignedRA = raArr; sub.status = status;
    }
    saveToStorage();
    applyFilters();
    closeModal('communityModal');
    showToast('Sub-community updated successfully', 'success');
    return;
  }

  // Edit existing community
  const id = parseInt(idVal, 10);
  const c  = communities.find(x => x.id === id);
  if (!c) { closeModal('communityModal'); return; }
  c.name = name; c.accessType = access; c.members = members;
  c.assignedRA = raArr; c.status = status;
  saveToStorage();
  renderStats();
  applyFilters();
  closeModal('communityModal');
  showToast('Community updated successfully', 'success');
}

/* ============================================================
   MODAL HELPERS
   ============================================================ */
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

function openConfirmModal(title, message, actionLabel, callback) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').innerHTML = message;
  const okBtn = document.getElementById('okConfirm');
  okBtn.textContent = actionLabel;
  pendingConfirmCallback = callback;
  openModal('confirmModal');
}

/* ============================================================
   TOAST
   ============================================================ */
function showToast(message, type = 'success') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  let icon = '';
  if (type === 'success') icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
  else if (type === 'warn') icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>';
  else icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>';

  toast.innerHTML = `${icon}<span>${escHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('toast-out');
    setTimeout(() => { if (toast.parentNode) container.removeChild(toast); }, 320);
  }, 3500);
}

/* ============================================================
   CUSTOM SELECT DROPDOWNS
   ============================================================ */
function initCustomSelects() {
  document.querySelectorAll('.custom-select').forEach(sel => {
    const selected = sel.querySelector('.custom-select-selected');
    const options  = sel.querySelectorAll('.custom-select-option');
    const valueText = sel.querySelector('.filter-value-text');

    selected.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = sel.classList.contains('open');
      // Close all others
      document.querySelectorAll('.custom-select.open').forEach(s => s.classList.remove('open'));
      if (!isOpen) sel.classList.add('open');
    });

    selected.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selected.click();
      } else if (e.key === 'Escape') {
        sel.classList.remove('open');
      }
    });

    options.forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        options.forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        valueText.textContent = opt.textContent;
        sel.classList.remove('open');

        // Map to filter state
        const filterId = sel.id;
        const val = opt.dataset.value;
        if (filterId === 'filterCommunity') filters.community  = val;
        if (filterId === 'filterStatus')    filters.status     = val;
        if (filterId === 'filterAccess')    filters.accessType = val;
        if (filterId === 'filterRA')        filters.ra         = val;
      });
    });
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('.custom-select.open').forEach(s => s.classList.remove('open'));
  });
}

/* ============================================================
   FILTER ACTIONS
   ============================================================ */
function resetFilters() {
  filters = { search: '', community: '', status: '', accessType: '', ra: '' };
  document.getElementById('tableSearch').value   = '';
  document.getElementById('globalSearch').value  = '';

  document.querySelectorAll('.custom-select').forEach(sel => {
    const firstOpt  = sel.querySelector('.custom-select-option');
    const valueText = sel.querySelector('.filter-value-text');
    sel.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('selected'));
    if (firstOpt) {
      firstOpt.classList.add('selected');
      valueText.textContent = firstOpt.textContent;
    }
  });
  applyFilters();
  showToast('Filters reset', 'success');
}

/* ============================================================
   SIDEBAR TOGGLE (MOBILE)
   ============================================================ */
function initSidebar() {
  const sidebar  = document.getElementById('sidebar');
  const overlay  = document.getElementById('sidebarOverlay');
  const mobileBtn = document.getElementById('mobileMenuBtn');

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  mobileBtn.addEventListener('click', openSidebar);
  overlay.addEventListener('click', closeSidebar);
  document.getElementById('sidebarToggle').addEventListener('click', closeSidebar);

  // Nav item click (non-active)
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      if (window.innerWidth <= 900) closeSidebar();
    });
  });
}

/* ============================================================
   EXPORT DATA
   ============================================================ */
function exportData() {
  const rows = [['Community', 'Access Type', 'Members', 'Assigned RA', 'Status']];
  communities.forEach(c => {
    rows.push([c.name, c.accessType, c.members, c.assignedRA.join('; '), c.status]);
    if (c.subCommunities) {
      c.subCommunities.forEach(s => {
        rows.push(['  ' + s.name, s.accessType, s.members, s.assignedRA.join('; '), s.status]);
      });
    }
  });
  const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = 'communities_export.csv';
  a.click();
  URL.revokeObjectURL(url);
  showToast('Data exported successfully', 'success');
}

/* ============================================================
   REFRESH
   ============================================================ */
function refreshData() {
  const btn = document.getElementById('refreshBtn');
  btn.style.animation = 'none';
  btn.querySelector('svg').style.transition = 'transform .6s';
  btn.querySelector('svg').style.transform  = 'rotate(360deg)';
  setTimeout(() => {
    btn.querySelector('svg').style.transition = '';
    btn.querySelector('svg').style.transform  = '';
  }, 650);
  applyFilters();
  showToast('Data refreshed', 'success');
}

/* ============================================================
   PAGINATION
   ============================================================ */
function initPagination() {
  document.getElementById('prevPageBtn').addEventListener('click', () => {
    if (currentPage > 1) { currentPage--; renderCommunities(); }
  });
  document.getElementById('nextPageBtn').addEventListener('click', () => {
    const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
    if (currentPage < totalPages) { currentPage++; renderCommunities(); }
  });
}

/* ============================================================
   INIT
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();

  // Determine next id
  nextId = Math.max(...communities.map(c => {
    const subMax = c.subCommunities.length ? Math.max(...c.subCommunities.map(s => s.id)) : 0;
    return Math.max(c.id, subMax);
  }), 10) + 1;

  renderStats();
  filteredData = [...communities];
  renderCommunities();

  initCustomSelects();
  initSidebar();
  initPagination();

  // Global search (header)
  document.getElementById('globalSearch').addEventListener('input', (e) => {
    filters.search = e.target.value;
    document.getElementById('tableSearch').value = e.target.value;
    applyFilters();
  });

  // Table search
  document.getElementById('tableSearch').addEventListener('input', (e) => {
    filters.search = e.target.value;
    document.getElementById('globalSearch').value = e.target.value;
    applyFilters();
  });

  // Add Community button
  document.getElementById('addCommunityBtn').addEventListener('click', openAddModal);

  // Modal close buttons
  document.getElementById('closeModal').addEventListener('click', () => closeModal('communityModal'));
  document.getElementById('cancelModal').addEventListener('click', () => closeModal('communityModal'));
  document.getElementById('saveModal').addEventListener('click', saveCommunity);

  // Confirm modal
  document.getElementById('closeConfirm').addEventListener('click', () => closeModal('confirmModal'));
  document.getElementById('cancelConfirm').addEventListener('click', () => closeModal('confirmModal'));
  document.getElementById('okConfirm').addEventListener('click', () => {
    if (pendingConfirmCallback) {
      pendingConfirmCallback();
      pendingConfirmCallback = null;
    }
    closeModal('confirmModal');
  });

  // Close modals on backdrop click
  document.getElementById('communityModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal('communityModal');
  });
  document.getElementById('confirmModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal('confirmModal');
  });

  // Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal('communityModal');
      closeModal('confirmModal');
    }
  });

  // Filter buttons
  document.getElementById('resetFiltersBtn').addEventListener('click', resetFilters);
  document.getElementById('applyFiltersBtn').addEventListener('click', () => {
    applyFilters();
    showToast('Filters applied', 'success');
  });

  // Export & Refresh
  document.getElementById('exportDataBtn').addEventListener('click', exportData);
  document.getElementById('refreshBtn').addEventListener('click', refreshData);
});
