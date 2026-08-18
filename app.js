/* ==========================================================
   TG Levels — API Review Portal · Application Logic
   ========================================================== */

'use strict';

/* ──────────────────────────────────────────────────────────
   IMAGE DATABASE (IndexedDB)
   Screenshots are stored in IndexedDB (not localStorage) to
   avoid the 5 MB quota. Metadata/pins stay in localStorage.
   ────────────────────────────────────────────────────────── */
const IMAGE_DB_NAME    = 'tg_portal_images';
const IMAGE_DB_VERSION = 1;
const IMAGE_STORE      = 'images';

let _imageDB = null;

function openImageDB() {
  if (_imageDB) return Promise.resolve(_imageDB);
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IMAGE_DB_NAME, IMAGE_DB_VERSION);
    req.onupgradeneeded = e => {
      e.target.result.createObjectStore(IMAGE_STORE);
    };
    req.onsuccess = e => { _imageDB = e.target.result; resolve(_imageDB); };
    req.onerror   = e => reject(e.target.error);
  });
}

async function imgGet(key) {
  const db = await openImageDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readonly');
    const req = tx.objectStore(IMAGE_STORE).get(key);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror   = e => reject(e.target.error);
  });
}

async function imgSet(key, value) {
  const db = await openImageDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    const req = tx.objectStore(IMAGE_STORE).put(value, key);
    req.onsuccess = () => resolve();
    req.onerror   = e => reject(e.target.error);
  });
}

async function imgDel(key) {
  const db = await openImageDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    const req = tx.objectStore(IMAGE_STORE).delete(key);
    req.onsuccess = () => resolve();
    req.onerror   = e => reject(e.target.error);
  });
}

// Placeholder constants (images now live in IndexedDB, loaded async at boot)
const COMMUNITY_SS   = null;
const COMMUNITY_SS_2 = null;

/* ──────────────────────────────────────────────────────────
   SEED DATA
   ────────────────────────────────────────────────────────── */
const SEED_MODULES = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    icon: '📊',
    desc: 'High-level overview metrics and quick-access panels.',
    screens: [],
  },
  {
    id: 'stats',
    name: 'Stats',
    icon: '📈',
    desc: 'Platform-wide statistics and analytics dashboards.',
    screens: [],
  },
  {
    id: 'business-analytics',
    name: 'Business Analytics',
    icon: '💹',
    desc: 'Revenue, growth, and engagement analytics for business stakeholders.',
    screens: [],
  },
  {
    id: 'user-management',
    name: 'User Management',
    icon: '👥',
    desc: 'Manage users, access, subscriptions, status and permissions.',
    screens: [
      {
        id: 'um-screen-1',
        name: 'User List',
        imageUrl: null, // will show placeholder; user replaces via UI
        pins: [
          {
            id: 'um-p1', pinNumber: 1, x: 62, y: 38,
            title: 'Load Users',
            endpoint: '/api/v1/admin/users',
            method: 'GET',
            permission: 'admin.user.view',
            queryParams: [
              { name: 'search', type: 'string', required: false, desc: 'Search by name/email' },
              { name: 'status', type: 'string', required: false, desc: 'Filter by status: active/suspended/blocked' },
              { name: 'page', type: 'number', required: false, desc: 'Page number (default 1)' },
              { name: 'limit', type: 'number', required: false, desc: 'Results per page (default 20)' },
            ],
            requestBody: {},
            response: { success: true, data: [], pagination: { page: 1, limit: 20, total: 0 } },
            usedBy: 'User Grid',
            notes: 'Returns paginated list of all platform users. Apply filters before fetching for optimal performance.',
          },
          {
            id: 'um-p2', pinNumber: 2, x: 88, y: 55,
            title: 'Export Users',
            endpoint: '/api/v1/admin/users/export',
            method: 'GET',
            permission: 'admin.user.export',
            queryParams: [
              { name: 'format', type: 'string', required: false, desc: 'csv or xlsx' },
              { name: 'status', type: 'string', required: false, desc: 'Filter by status' },
            ],
            requestBody: {},
            response: { success: true, downloadUrl: 'https://cdn.tglevels.com/exports/users_2024.csv' },
            usedBy: 'Export Button',
            notes: 'Triggers CSV/Excel export of user data. Large exports may be queued and emailed.',
          },
        ],
      },
      {
        id: 'um-screen-2',
        name: 'User Details',
        imageUrl: null,
        pins: [
          {
            id: 'um-p3', pinNumber: 1, x: 35, y: 45,
            title: 'Get User Details',
            endpoint: '/api/v1/admin/users/:id',
            method: 'GET',
            permission: 'admin.user.view',
            queryParams: [],
            requestBody: {},
            response: { success: true, data: { id: 'u1', name: 'John Doe', email: 'john@example.com', status: 'active', role: 'user', createdAt: '2024-01-01' } },
            usedBy: 'User Detail Panel',
            notes: 'Fetches full user profile including subscription info and activity summary.',
          },
          {
            id: 'um-p4', pinNumber: 2, x: 72, y: 70,
            title: 'Suspend User',
            endpoint: '/api/v1/admin/users/:id/suspend',
            method: 'PATCH',
            permission: 'admin.user.suspend',
            queryParams: [],
            requestBody: { reason: 'string', notifyUser: true },
            response: { success: true, message: 'User suspended successfully.' },
            usedBy: 'Suspend Modal',
            notes: 'Temporarily disables user login. User receives notification email if notifyUser=true.',
          },
          {
            id: 'um-p5', pinNumber: 3, x: 55, y: 85,
            title: 'Block User',
            endpoint: '/api/v1/admin/users/:id/block',
            method: 'PATCH',
            permission: 'admin.user.block',
            queryParams: [],
            requestBody: { reason: 'string', permanent: false },
            response: { success: true, message: 'User blocked successfully.' },
            usedBy: 'Block Modal',
            notes: 'Permanently or temporarily blocks user. All active sessions are revoked immediately.',
          },
        ],
      },
      {
        id: 'um-screen-3',
        name: 'Restore / Unblock',
        imageUrl: null,
        pins: [
          {
            id: 'um-p6', pinNumber: 1, x: 50, y: 50,
            title: 'Restore User',
            endpoint: '/api/v1/admin/users/:id/restore',
            method: 'PATCH',
            permission: 'admin.user.restore',
            queryParams: [],
            requestBody: { notifyUser: true },
            response: { success: true, message: 'User restored successfully.' },
            usedBy: 'Restore Button',
            notes: 'Lifts suspension and restores full access.',
          },
          {
            id: 'um-p7', pinNumber: 2, x: 70, y: 60,
            title: 'Unblock User',
            endpoint: '/api/v1/admin/users/:id/unblock',
            method: 'PATCH',
            permission: 'admin.user.unblock',
            queryParams: [],
            requestBody: { notifyUser: true },
            response: { success: true, message: 'User unblocked successfully.' },
            usedBy: 'Unblock Button',
            notes: 'Removes block and re-enables login capability.',
          },
        ],
      },
    ],
  },
  {
    id: 'access-management',
    name: 'Access Management',
    icon: '🔐',
    desc: 'Role-based access control, permissions, and admin configurations.',
    screens: [],
  },
  {
    id: 'community-management',
    name: 'Community Mgmt',
    icon: '🏘️',
    desc: 'Manage communities, sub-communities, access types, and research analyst assignments.',
    screens: [
      {
        id: 'cm-screen-1',
        name: 'Community List',
        imageUrl: COMMUNITY_SS,
        pins: [
          {
            id: 'cm-p1', pinNumber: 1, x: 20, y: 28,
            title: 'Get All Communities',
            endpoint: '/api/v1/admin/communities',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [
              { name: 'search', type: 'string', required: false, desc: 'Search by community or sub-community name' },
              { name: 'status', type: 'string', required: false, desc: 'active | deactivated | archived' },
              { name: 'accessType', type: 'string', required: false, desc: 'paid | free | paid_alumni' },
              { name: 'assignedRA', type: 'string', required: false, desc: 'RA user ID to filter by' },
              { name: 'page', type: 'number', required: false, desc: 'Page number' },
              { name: 'limit', type: 'number', required: false, desc: 'Results per page' },
            ],
            requestBody: {},
            response: {
              success: true,
              data: [{ id: 'c1', name: 'Nifty', accessType: 'Paid', members: 2847, status: 'active', assignedRAs: ['Raj K.', 'Anit S.'], subCommunities: ['NF1','NF2','NP1'] }],
              pagination: { page: 1, limit: 10, total: 4 },
            },
            usedBy: 'Community Grid',
            notes: 'Returns tree structure with parent communities and their sub-communities nested.',
          },
          {
            id: 'cm-p2', pinNumber: 2, x: 56, y: 17,
            title: 'Get Community Stats',
            endpoint: '/api/v1/admin/communities/stats',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [],
            requestBody: {},
            response: {
              success: true,
              data: { total: 4, active: 2, deactivated: 1, archived: 1 },
            },
            usedBy: 'Stats Cards (Total / Active / Deactivated / Archived)',
            notes: 'Provides aggregate counts displayed at top of Community Management page.',
          },
          {
            id: 'cm-p3', pinNumber: 3, x: 88, y: 17,
            title: 'Add Community',
            endpoint: '/api/v1/admin/communities',
            method: 'POST',
            permission: 'admin.community.create',
            queryParams: [],
            requestBody: { name: 'string', accessType: 'paid|free|paid_alumni', assignedRAs: ['userId'], description: 'string' },
            response: { success: true, data: { id: 'c5', name: 'New Community', status: 'active' } },
            usedBy: '+ Add Community Button',
            notes: 'Creates a new top-level community. Sub-communities must be added separately.',
          },
          {
            id: 'cm-p4', pinNumber: 4, x: 82, y: 58,
            title: 'Deactivate Community',
            endpoint: '/api/v1/admin/communities/:id/deactivate',
            method: 'PATCH',
            permission: 'admin.community.deactivate',
            queryParams: [],
            requestBody: { reason: 'string' },
            response: { success: true, message: 'Community deactivated.' },
            usedBy: 'Deactivate Action Button',
            notes: 'Sets community status to deactivated. Members lose access to community content.',
          },
          {
            id: 'cm-p5', pinNumber: 5, x: 92, y: 58,
            title: 'Archive Community',
            endpoint: '/api/v1/admin/communities/:id/archive',
            method: 'PATCH',
            permission: 'admin.community.archive',
            queryParams: [],
            requestBody: {},
            response: { success: true, message: 'Community archived.' },
            usedBy: 'Archive Action Button',
            notes: 'Archives community. Archived communities are read-only and hidden from new members.',
          },
          {
            id: 'cm-p6', pinNumber: 6, x: 92, y: 75,
            title: 'Restore Community',
            endpoint: '/api/v1/admin/communities/:id/restore',
            method: 'PATCH',
            permission: 'admin.community.restore',
            queryParams: [],
            requestBody: {},
            response: { success: true, message: 'Community restored.' },
            usedBy: 'Restore Action Button (Archived row)',
            notes: 'Restores an archived community back to active state.',
          },
          {
            id: 'cm-p7', pinNumber: 7, x: 75, y: 58,
            title: 'Edit Community',
            endpoint: '/api/v1/admin/communities/:id',
            method: 'PUT',
            permission: 'admin.community.edit',
            queryParams: [],
            requestBody: { name: 'string', accessType: 'string', assignedRAs: ['userId'] },
            response: { success: true, data: { id: 'c1', name: 'Nifty Updated' } },
            usedBy: 'Edit Action Button',
            notes: 'Updates community metadata. Sub-community assignment handled via separate endpoint.',
          },
          {
            id: 'cm-p8', pinNumber: 8, x: 78, y: 17,
            title: 'Export Communities',
            endpoint: '/api/v1/admin/communities/export',
            method: 'GET',
            permission: 'admin.community.export',
            queryParams: [
              { name: 'format', type: 'string', required: false, desc: 'csv or xlsx' },
            ],
            requestBody: {},
            response: { success: true, downloadUrl: 'https://cdn.tglevels.com/exports/communities.csv' },
            usedBy: 'Export Data Button',
            notes: 'Exports community data including sub-communities and RA assignments.',
          },
        ],
      },
      {
        id: 'cm-screen-2',
        name: 'Community List — Filters & Sub-comms',
        imageUrl: COMMUNITY_SS_2,
        pins: [
          {
            id: 'cm-p9', pinNumber: 1, x: 23, y: 16,
            title: 'Get Community Stats',
            endpoint: '/api/v1/admin/communities/stats',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [],
            requestBody: {},
            response: { success: true, data: { total: 4, active: 2, deactivated: 1, archived: 1 } },
            usedBy: 'Stats Cards (Total / Active / Deactivated / Archived)',
            notes: 'Powers the 4 summary cards at the top of the Communities Management page.',
          },
          {
            id: 'cm-p10', pinNumber: 2, x: 53, y: 16,
            title: 'Get Active Communities Count',
            endpoint: '/api/v1/admin/communities/stats',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [{ name: 'status', type: 'string', required: false, desc: 'Filter: active' }],
            requestBody: {},
            response: { success: true, data: { total: 4, active: 2, deactivated: 1, archived: 1 } },
            usedBy: 'Active Communities Card',
            notes: 'Same stats endpoint — active count shown in the second card.',
          },
          {
            id: 'cm-p11', pinNumber: 3, x: 42, y: 30,
            title: 'Search Communities',
            endpoint: '/api/v1/admin/communities',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [
              { name: 'search', type: 'string', required: false, desc: 'Community name, sub-community, or RA name' },
              { name: 'status', type: 'string', required: false, desc: 'active | deactivated | archived' },
              { name: 'accessType', type: 'string', required: false, desc: 'paid | free | paid_alumni' },
              { name: 'assignedRA', type: 'string', required: false, desc: 'RA user ID' },
            ],
            requestBody: {},
            response: { success: true, data: [], pagination: { page: 1, limit: 10, total: 0 } },
            usedBy: 'Search Bar, Filter Dropdowns (Community / Status / Access Type / Assigned RA)',
            notes: 'Single endpoint drives both the search bar and all filter dropdowns. Filters are OR-combined.',
          },
          {
            id: 'cm-p12', pinNumber: 4, x: 66, y: 47,
            title: 'Get Sub-Communities',
            endpoint: '/api/v1/admin/communities/:id/sub-communities',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [
              { name: 'page', type: 'number', required: false, desc: 'Page number' },
              { name: 'limit', type: 'number', required: false, desc: 'Results per page' },
            ],
            requestBody: {},
            response: { success: true, data: [{ id: 'sc1', name: 'NF1', members: 1245, accessType: 'Paid', status: 'active' }] },
            usedBy: 'Expandable Sub-community Rows (NF1, NF2, NP1)',
            notes: 'Called when user expands a parent community row to show sub-communities.',
          },
          {
            id: 'cm-p13', pinNumber: 5, x: 84, y: 55,
            title: 'Activate Community',
            endpoint: '/api/v1/admin/communities/:id/activate',
            method: 'PATCH',
            permission: 'admin.community.activate',
            queryParams: [],
            requestBody: {},
            response: { success: true, message: 'Community activated.' },
            usedBy: 'Activate Button (Deactivated rows)',
            notes: 'Reactivates a previously deactivated community. Members regain access.',
          },
          {
            id: 'cm-p14', pinNumber: 6, x: 84, y: 70,
            title: 'Apply Filters',
            endpoint: '/api/v1/admin/communities',
            method: 'GET',
            permission: 'admin.community.view',
            queryParams: [
              { name: 'community', type: 'string', required: false, desc: 'All Communities | specific id' },
              { name: 'status', type: 'string', required: false, desc: 'All | active | deactivated | archived' },
              { name: 'accessType', type: 'string', required: false, desc: 'All | paid | free | paid_alumni' },
              { name: 'assignedRA', type: 'string', required: false, desc: 'All RAs | specific RA id' },
              { name: 'page', type: 'number', required: false, desc: 'Page number' },
              { name: 'limit', type: 'number', required: false, desc: 'Results per page' },
            ],
            requestBody: {},
            response: { success: true, data: [], pagination: { page: 1, limit: 10, total: 4 } },
            usedBy: 'Apply Filters Button, Reset Filters Button',
            notes: 'Apply Filters sends all active filter values. Reset Filters calls same endpoint with all params blank.',
          },
        ],
      },
    ],
  },
  {
    id: 'ra-management',
    name: 'Research Analyst Mgmt',
    icon: '🔬',
    desc: 'Research Analyst onboarding, assignment, performance and access management.',
    screens: [],
  },
  {
    id: 'payments',
    name: 'Payments',
    icon: '💳',
    desc: 'Payment transactions, subscriptions, refunds and billing management.',
    screens: [],
  },
  {
    id: 'reports',
    name: 'Reports & Exports',
    icon: '📋',
    desc: 'Generate and export platform reports across all modules.',
    screens: [],
  },
  {
    id: 'feedback',
    name: 'Feedback & Support',
    icon: '💬',
    desc: 'User feedback, support tickets and issue resolution.',
    screens: [],
  },
  {
    id: 'content',
    name: 'Content Management',
    icon: '📝',
    desc: 'Manage platform content, banners, announcements and media.',
    screens: [],
  },
  {
    id: 'admin-roles',
    name: 'Admin Roles',
    icon: '🛡️',
    desc: 'Admin role definitions, permission groups and access control.',
    screens: [],
  },
  {
    id: 'audit-logs',
    name: 'Audit Logs',
    icon: '📜',
    desc: 'Complete audit trail of all admin actions across the platform.',
    screens: [],
  },
  {
    id: 'notifications',
    name: 'Notifications',
    icon: '🔔',
    desc: 'Platform notification management and delivery configuration.',
    screens: [],
  },
  {
    id: 'settings',
    name: 'Settings',
    icon: '⚙️',
    desc: 'Global platform settings, configurations and preferences.',
    screens: [],
  },
];

/* ──────────────────────────────────────────────────────────
   STATE
   ────────────────────────────────────────────────────────── */
let state = {
  modules: [],
  activeModuleId: 'community-management',
  editMode: false,
  activePinMode: null,       // { screenId } — add-pin click mode
  movingPin: null,           // { pinId, screenId, moduleId } — move-pin click mode
  searchQuery: '',
  searchOpen: false,
  // transient
  pendingPinScreenId: null,
  pendingPinX: 0,
  pendingPinY: 0,
  pendingPinId: null,        // editing existing pin
  pendingDeleteCb: null,
  pendingRenameScreenId: null,
  pendingScreenFileInput: null,
  draggingPin: null,         // { pinId, screenId, startX, startY }
};

/* ──────────────────────────────────────────────────────────
   PERSISTENCE
   • Metadata (modules + pins) → localStorage  (tiny JSON)
   • Screenshot images         → IndexedDB      (no size limit)
   ────────────────────────────────────────────────────────── */
const STORAGE_KEY = 'tg_portal_v2';

/**
 * loadState() — async.
 * 1. Reads metadata from localStorage.
 * 2. Re-attaches imageUrls from IndexedDB for every screen.
 */
async function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      state.modules = saved.modules || JSON.parse(JSON.stringify(SEED_MODULES));
      state.activeModuleId = saved.activeModuleId || 'community-management';
    } else {
      state.modules = JSON.parse(JSON.stringify(SEED_MODULES));
    }
  } catch {
    state.modules = JSON.parse(JSON.stringify(SEED_MODULES));
  }

  // Migrate old per-key community screenshots into IndexedDB (one-time)
  const legacyKeys = [
    { lsKey: 'tg_community_ss',   screenId: 'cm-screen-1' },
    { lsKey: 'tg_community_ss_2', screenId: 'cm-screen-2' },
  ];
  for (const { lsKey, screenId } of legacyKeys) {
    const data = localStorage.getItem(lsKey);
    if (data) {
      await imgSet(screenId, data);
      localStorage.removeItem(lsKey); // free up localStorage space
    }
  }

  // Re-attach imageUrls from IndexedDB for all screens
  for (const mod of state.modules) {
    for (const screen of mod.screens) {
      screen.imageUrl = await imgGet(screen.id) || null;
    }
  }
}

/**
 * saveState() — synchronous for metadata, async for images.
 * Strips imageUrls from the JSON written to localStorage.
 * Images are saved to IndexedDB separately (fire-and-forget).
 */
function saveState() {
  // Build a stripped copy: modules with imageUrl removed
  const strippedModules = state.modules.map(mod => ({
    ...mod,
    screens: mod.screens.map(screen => {
      const { imageUrl, ...rest } = screen; // eslint-disable-line no-unused-vars
      return rest;
    }),
  }));

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      modules: strippedModules,
      activeModuleId: state.activeModuleId,
    }));
  } catch (e) {
    showToast('Metadata storage error — please reload.', 'error');
    return;
  }

  // Persist images to IndexedDB (async, non-blocking)
  for (const mod of state.modules) {
    for (const screen of mod.screens) {
      if (screen.imageUrl) {
        imgSet(screen.id, screen.imageUrl).catch(() => {
          showToast('Image could not be saved to local DB.', 'error');
        });
      }
    }
  }
}

/* ──────────────────────────────────────────────────────────
   HELPERS
   ────────────────────────────────────────────────────────── */
function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function getModule(id) {
  return state.modules.find(m => m.id === id);
}

function getScreen(moduleId, screenId) {
  const mod = getModule(moduleId);
  return mod ? mod.screens.find(s => s.id === screenId) : null;
}

function getPin(moduleId, screenId, pinId) {
  const screen = getScreen(moduleId, screenId);
  return screen ? screen.pins.find(p => p.id === pinId) : null;
}

function countEndpoints(mod) {
  return mod.screens.reduce((acc, s) => acc + s.pins.length, 0);
}

function allContracts() {
  const result = [];
  for (const mod of state.modules) {
    for (const screen of mod.screens) {
      for (const pin of screen.pins) {
        result.push({ ...pin, moduleName: mod.name, moduleId: mod.id, screenName: screen.name, screenId: screen.id });
      }
    }
  }
  return result;
}

/* ──────────────────────────────────────────────────────────
   TOAST
   ────────────────────────────────────────────────────────── */
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${msg}</span>`;
  container.appendChild(el);
  setTimeout(() => {
    el.style.animation = 'toastOut .3s ease both';
    setTimeout(() => el.remove(), 300);
  }, 3000);
}

/* ──────────────────────────────────────────────────────────
   COPY
   ────────────────────────────────────────────────────────── */
function copyText(text, btn) {
  navigator.clipboard.writeText(text).then(() => {
    if (btn) {
      const orig = btn.innerHTML;
      btn.innerHTML = '✓ Copied';
      btn.classList.add('copied');
      setTimeout(() => { btn.innerHTML = orig; btn.classList.remove('copied'); }, 2000);
    }
    showToast('Copied to clipboard!', 'success');
  });
}

/* ──────────────────────────────────────────────────────────
   SIDEBAR
   ────────────────────────────────────────────────────────── */
function renderSidebar() {
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = state.modules.map(mod => {
    const count = countEndpoints(mod);
    const active = mod.id === state.activeModuleId;
    return `<li>
      <div class="nav-item ${active ? 'active' : ''}" data-module-id="${mod.id}" role="button" tabindex="0" aria-selected="${active}">
        <span class="nav-item-icon" aria-hidden="true">${mod.icon || '📁'}</span>
        <span class="nav-item-label">${mod.name}</span>
        ${count > 0 ? `<span class="nav-badge" title="${count} endpoints">${count}</span>` : ''}
      </div>
    </li>`;
  }).join('');

  // Events
  nav.querySelectorAll('.nav-item').forEach(item => {
    const activate = () => {
      state.activeModuleId = item.dataset.moduleId;
      state.editMode = false;
      state.activePinMode = null;
      state.searchQuery = '';
      document.getElementById('global-search').value = '';
      closeSearchDropdown();
      saveState();
      renderSidebar();
      renderContent();
    };
    item.addEventListener('click', activate);
    item.addEventListener('keydown', e => e.key === 'Enter' && activate());
  });
}

/* ──────────────────────────────────────────────────────────
   CONTENT AREA
   ────────────────────────────────────────────────────────── */
function renderContent() {
  const content = document.getElementById('content');
  if (state.searchQuery.trim().length > 1) {
    renderSearchResults(content);
    return;
  }
  const mod = getModule(state.activeModuleId);
  if (!mod) { content.innerHTML = '<div class="empty-state"><div class="empty-state-icon">🗂️</div><h3>Select a module</h3></div>'; return; }
  renderModule(content, mod);
}

function renderModule(container, mod) {
  const endpointCount = countEndpoints(mod);
  container.innerHTML = `
    <div class="module-header">
      <div class="module-header-left">
        <div class="module-breadcrumb">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
          Dashboard
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          ${mod.name}
        </div>
        <h1 class="module-title">${mod.icon || '📁'} ${mod.name}</h1>
        <p class="module-desc">${mod.desc || 'Module description not set.'}</p>
      </div>
      <div class="module-stats">
        <div class="stat-chip"><span class="stat-num">${mod.screens.length}</span> Screens</div>
        <div class="stat-chip"><span class="stat-num">${endpointCount}</span> Endpoints</div>
      </div>
    </div>

    <div class="module-toolbar" id="module-toolbar">
      <span class="toolbar-label">Actions</span>
      <button class="btn btn-primary" id="tb-add-screen">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8M8 12h8"/></svg>
        Add Screenshot
      </button>
      <button class="btn ${state.editMode ? 'btn-warning' : 'btn-ghost'}" id="tb-edit-mode">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        ${state.editMode ? 'Exit Edit Mode' : 'Edit Pins'}
      </button>
      ${state.editMode ? '<span class="edit-mode-badge">✏️ EDIT MODE ON — Click screenshot to add pin</span>' : ''}
    </div>

    <div class="screens-list" id="screens-list">
      ${mod.screens.length === 0 ? renderEmptyScreens() : ''}
    </div>
  `;

  // Toolbar events
  document.getElementById('tb-add-screen').addEventListener('click', () => addScreen(mod.id));
  document.getElementById('tb-edit-mode').addEventListener('click', () => {
    state.editMode = !state.editMode;
    state.activePinMode = null;
    renderContent();
  });

  // Screens
  if (mod.screens.length > 0) {
    const list = document.getElementById('screens-list');
    mod.screens.forEach((screen, idx) => {
      const card = buildScreenCard(mod, screen, idx);
      list.appendChild(card);
    });
  }
}

function renderEmptyScreens() {
  return `
    <div class="empty-state">
      <div class="empty-state-icon">🖼️</div>
      <h3>No screenshots yet</h3>
      <p>Click "Add Screenshot" to upload a Figma screen export for this module.</p>
    </div>`;
}

/* ──────────────────────────────────────────────────────────
   SCREEN CARD
   ────────────────────────────────────────────────────────── */
function buildScreenCard(mod, screen, idx) {
  const card = document.createElement('div');
  card.className = 'screen-card';
  card.dataset.screenId = screen.id;
  card.innerHTML = `
    <div class="screen-card-header">
      <div class="screen-title-wrap">
        <div class="screen-index">${idx + 1}</div>
        <div class="screen-name" id="sn-${screen.id}">${screen.name}</div>
        <div class="screen-pin-count">${screen.pins.length} pin${screen.pins.length !== 1 ? 's' : ''}</div>
      </div>
      <div class="screen-actions">
        ${idx > 0 ? `<button class="btn btn-ghost btn-sm btn-icon" title="Move Up" data-action="move-up" data-screen-id="${screen.id}" data-module-id="${mod.id}">↑</button>` : ''}
        ${idx < mod.screens.length - 1 ? `<button class="btn btn-ghost btn-sm btn-icon" title="Move Down" data-action="move-down" data-screen-id="${screen.id}" data-module-id="${mod.id}">↓</button>` : ''}
        <button class="btn btn-ghost btn-sm" data-action="rename-screen" data-screen-id="${screen.id}" data-module-id="${mod.id}">Rename</button>
        <button class="btn btn-ghost btn-sm" data-action="replace-screenshot" data-screen-id="${screen.id}" data-module-id="${mod.id}">Replace</button>
        <button class="btn btn-danger btn-sm" data-action="delete-screen" data-screen-id="${screen.id}" data-module-id="${mod.id}">Delete</button>
      </div>
    </div>
    <div class="screen-body">
      ${buildScreenshotArea(mod, screen)}
    </div>
  `;

  // Action buttons
  card.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', e => handleScreenAction(e, btn.dataset.action, btn.dataset.moduleId, btn.dataset.screenId));
  });

  // Pin events on screenshot area
  const wrap = card.querySelector('.screenshot-wrap');
  if (wrap) setupScreenshotWrap(wrap, mod.id, screen);

  // Pin add overlay btn
  const addPinBtn = card.querySelector('.add-pin-btn');
  if (addPinBtn) {
    addPinBtn.addEventListener('click', e => {
      e.stopPropagation();
      if (!state.editMode) { showToast('Enable Edit Mode first (click "Edit Pins").', 'info'); return; }
      const isPinMode = state.activePinMode?.screenId === screen.id;
      state.activePinMode = isPinMode ? null : { screenId: screen.id };
      updatePinModeUI(card, screen.id);
      showToast(isPinMode ? 'Pin mode off.' : 'Click anywhere on the screenshot to place a pin.', 'info');
    });
  }

  return card;
}

function buildScreenshotArea(mod, screen) {
  if (!screen.imageUrl) {
    return `
      <div class="screenshot-placeholder" data-action="replace-screenshot" data-screen-id="${screen.id}" data-module-id="${mod.id}">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21 15 16 10 5 21"/>
        </svg>
        <span style="font-size:15px;font-weight:600;color:var(--text-secondary)">Click to Upload Screenshot</span>
        <span style="font-size:12px">PNG, JPG, WebP up to 10MB</span>
      </div>`;
  }

  const isPinMode  = state.activePinMode?.screenId === screen.id;
  const isMoveMode = state.movingPin?.screenId === screen.id;
  const pinsHtml = screen.pins.map(pin => buildPinMarker(pin, screen, mod.id)).join('');

  const moveBanner = isMoveMode
    ? `<div class="move-mode-banner">📍 Click to place pin · Esc to cancel</div>`
    : '';

  return `
    <div class="screenshot-wrap ${isPinMode ? 'pin-mode' : ''} ${isMoveMode ? 'move-mode' : ''}" data-screen-id="${screen.id}" data-module-id="${mod.id}">
      <img class="screenshot-img" src="${screen.imageUrl}" alt="${screen.name} screenshot" draggable="false" />
      ${pinsHtml}
      ${moveBanner}
      <div class="pin-overlay-controls">
        <button class="pin-overlay-btn add-pin-btn ${isPinMode ? 'active' : ''}" title="Add Pin">
          ${isPinMode ? '🎯 Placing Pin… (click to cancel)' : '+ Add Pin'}
        </button>
      </div>
    </div>`;
}

/* ─── Pin color helper ─────────────────────────── */
const PIN_TYPE_COLOR = {
  integrated: '#16a34a',
  available:  '#ea580c',
  requirement:'#e53e3e',
};
const PIN_TYPE_LABEL = {
  integrated: '🟢 Integrated API',
  available:  '🟠 Available API',
  requirement:'🔴 Requirement',
};

function buildPinMarker(pin, screen, moduleId) {
  const editClass = state.editMode ? 'edit-mode' : '';
  const pinType   = pin.type || 'requirement';
  const isMoving  = state.movingPin?.pinId === pin.id ? 'move-selected' : '';
  return `
    <div class="pin-marker ${editClass} ${isMoving}"
         style="left:${pin.x}%;top:${pin.y}%"
         data-pin-id="${pin.id}"
         data-screen-id="${screen.id}"
         data-module-id="${moduleId}"
         title="Pin ${pin.pinNumber}: ${pin.title}"
         role="button"
         tabindex="0"
         aria-label="Pin ${pin.pinNumber}: ${pin.title}">
      <div class="pin-dot pin-${pinType}">${pin.pinNumber}</div>
      <div class="pin-tooltip">${pin.pinNumber}. ${pin.title}</div>
    </div>`;
}

function setupScreenshotWrap(wrap, moduleId, screen) {
  // ── Click handler (add-pin mode OR move-pin mode) ──
  wrap.addEventListener('click', e => {
    if (e.target.closest('.pin-marker'))       return;
    if (e.target.closest('.pin-overlay-controls')) return;
    if (e.target.closest('.move-mode-banner')) return;

    const rect = wrap.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top)  / rect.height) * 100;

    // MOVE-PIN mode: relocate the selected pin
    if (state.movingPin?.screenId === screen.id) {
      const { pinId, moduleId: mId } = state.movingPin;
      const pin = getPin(mId, screen.id, pinId);
      if (pin) {
        pin.x = parseFloat(x.toFixed(2));
        pin.y = parseFloat(y.toFixed(2));
        saveState();
        showToast('Pin moved!', 'success');
      }
      state.movingPin = null;
      renderContent();
      return;
    }

    // ADD-PIN mode: open contract form at click position
    if (state.activePinMode?.screenId === screen.id && state.editMode) {
      openEditModalForNewPin(moduleId, screen.id, x, y);
    }
  });

  // Placeholder click → upload screenshot
  const placeholder = wrap.closest('.screen-body')?.querySelector('.screenshot-placeholder');
  if (placeholder) {
    placeholder.addEventListener('click', () => triggerScreenshotUpload(moduleId, screen.id));
  }

  // Pin marker clicks
  wrap.querySelectorAll('.pin-marker').forEach(pinEl => {
    const onClick = (e) => {
      e.stopPropagation();
      const pinId = pinEl.dataset.pinId;

      // If move mode is active for a DIFFERENT pin → cancel it
      if (state.movingPin && state.movingPin.pinId !== pinId) {
        state.movingPin = null;
        renderContent();
        return;
      }

      if (state.editMode) {
        openPinContextMenu(pinEl, moduleId, screen.id, pinId);
      } else {
        openContractModal(moduleId, screen.id, pinId);
      }
    };
    pinEl.addEventListener('click', onClick);
    pinEl.addEventListener('keydown', e => e.key === 'Enter' && onClick(e));

    // Drag to move (edit mode)
    if (state.editMode) {
      setupPinDrag(pinEl, moduleId, screen.id, wrap);
    }
  });

  // ESC cancels any active mode
  const escHandler = (e) => {
    if (e.key !== 'Escape') return;
    let changed = false;
    if (state.movingPin?.screenId === screen.id)      { state.movingPin = null; changed = true; }
    if (state.activePinMode?.screenId === screen.id)  { state.activePinMode = null; changed = true; }
    if (changed) { renderContent(); showToast('Mode cancelled.', 'info'); }
  };
  document.addEventListener('keydown', escHandler);
}

function updatePinModeUI(card, screenId) {
  const wrap = card.querySelector('.screenshot-wrap');
  const btn = card.querySelector('.add-pin-btn');
  if (!wrap || !btn) return;
  const isPinMode = state.activePinMode?.screenId === screenId;
  wrap.classList.toggle('pin-mode', isPinMode);
  btn.classList.toggle('active', isPinMode);
  btn.textContent = isPinMode ? '🎯 Placing Pin… (click to cancel)' : '+ Add Pin';
}

/* ──────────────────────────────────────────────────────────
   PIN DRAG
   ────────────────────────────────────────────────────────── */
function setupPinDrag(pinEl, moduleId, screenId, wrap) {
  pinEl.addEventListener('mousedown', e => {
    if (!state.editMode) return;
    e.preventDefault();
    const pinId = pinEl.dataset.pinId;
    state.draggingPin = { pinId, screenId, moduleId, el: pinEl, wrap };

    const onMove = (mv) => {
      if (!state.draggingPin) return;
      const rect = wrap.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((mv.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((mv.clientY - rect.top) / rect.height) * 100));
      pinEl.style.left = x + '%';
      pinEl.style.top = y + '%';
    };

    const onUp = (mu) => {
      if (!state.draggingPin) return;
      const rect = wrap.getBoundingClientRect();
      const x = Math.max(0, Math.min(100, ((mu.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(0, Math.min(100, ((mu.clientY - rect.top) / rect.height) * 100));
      const pin = getPin(moduleId, screenId, pinId);
      if (pin) { pin.x = parseFloat(x.toFixed(2)); pin.y = parseFloat(y.toFixed(2)); saveState(); renderSidebar(); }
      state.draggingPin = null;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  });
}

/* ──────────────────────────────────────────────────────────
   PIN CONTEXT MENU
   ────────────────────────────────────────────────────────── */
function openPinContextMenu(pinEl, moduleId, screenId, pinId) {
  document.querySelectorAll('.pin-ctx-menu').forEach(m => m.remove());

  const pin = getPin(moduleId, screenId, pinId);
  if (!pin) return;

  const pinType   = pin.type || 'requirement';
  const dotColor  = PIN_TYPE_COLOR[pinType] || '#e53e3e';
  const typeLabel = PIN_TYPE_LABEL[pinType] || '🔴 Requirement';

  const menu = document.createElement('div');
  menu.className = 'pin-ctx-menu';

  // Smart positioning — keep menu inside the screenshot wrap
  const wrap = pinEl.closest('.screenshot-wrap');
  const wrapRect = wrap.getBoundingClientRect();
  const pinRect  = pinEl.getBoundingClientRect();
  const leftPct = ((pinRect.left + 18 - wrapRect.left) / wrapRect.width)  * 100;
  const topPct  = ((pinRect.top  + 18 - wrapRect.top)  / wrapRect.height) * 100;
  menu.style.cssText = `left:${Math.min(leftPct, 70)}%;top:${Math.min(topPct, 70)}%;`;

  menu.innerHTML = `
    <div class="ctx-menu-header">
      <div class="ctx-menu-pin-dot" style="background:${dotColor}"></div>
      Pin ${pin.pinNumber} · ${typeLabel}
    </div>
    <button class="ctx-btn ctx-view" data-ctx="view">
      <span class="ctx-icon">👁</span> View Contract
    </button>
    <button class="ctx-btn ctx-edit" data-ctx="edit">
      <span class="ctx-icon">✏️</span> Edit Contract
    </button>
    <div class="ctx-divider"></div>
    <button class="ctx-btn ctx-move" data-ctx="move">
      <span class="ctx-icon">↕️</span> Move Pin
    </button>
    <button class="ctx-btn ctx-del" data-ctx="delete">
      <span class="ctx-icon">🗑</span> Delete Pin
    </button>
  `;

  wrap.appendChild(menu);

  menu.querySelectorAll('.ctx-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      menu.remove();
      const ctx = btn.dataset.ctx;
      if (ctx === 'view')   openContractModal(moduleId, screenId, pinId);
      if (ctx === 'edit')   openEditModalForExistingPin(moduleId, screenId, pinId);
      if (ctx === 'delete') confirmDeletePin(moduleId, screenId, pinId);
      if (ctx === 'move') {
        // Activate move mode — next click on screenshot repositions this pin
        state.movingPin = { pinId, screenId, moduleId };
        renderContent();
        showToast('📍 Click anywhere on the screenshot to move this pin. Press Esc to cancel.', 'info');
      }
    });
  });

  // Close on outside click
  setTimeout(() => {
    document.addEventListener('click', () => menu.remove(), { once: true });
  }, 10);
}

/* ──────────────────────────────────────────────────────────
   SCREEN ACTIONS
   ────────────────────────────────────────────────────────── */
function handleScreenAction(e, action, moduleId, screenId) {
  e.stopPropagation();
  const mod = getModule(moduleId);
  if (!mod) return;
  const idx = mod.screens.findIndex(s => s.id === screenId);

  if (action === 'move-up' && idx > 0) {
    [mod.screens[idx - 1], mod.screens[idx]] = [mod.screens[idx], mod.screens[idx - 1]];
    saveState(); renderContent();
  } else if (action === 'move-down' && idx < mod.screens.length - 1) {
    [mod.screens[idx + 1], mod.screens[idx]] = [mod.screens[idx], mod.screens[idx + 1]];
    saveState(); renderContent();
  } else if (action === 'replace-screenshot') {
    triggerScreenshotUpload(moduleId, screenId);
  } else if (action === 'delete-screen') {
    confirmDeleteScreen(moduleId, screenId, mod.screens[idx].name);
  } else if (action === 'rename-screen') {
    openRenameModal(moduleId, screenId, mod.screens[idx].name);
  }
}

function addScreen(moduleId) {
  const mod = getModule(moduleId);
  if (!mod) return;
  const newScreen = { id: uid(), name: `Screen ${mod.screens.length + 1}`, imageUrl: null, pins: [] };
  mod.screens.push(newScreen);
  saveState();
  // Trigger upload immediately
  triggerScreenshotUpload(moduleId, newScreen.id);
  renderContent();
  renderSidebar();
}

function triggerScreenshotUpload(moduleId, screenId) {
  state.pendingScreenFileInput = { moduleId, screenId };
  const inp = document.getElementById('screenshot-file-input');
  inp.value = '';
  inp.click();
}

document.getElementById('screenshot-file-input').addEventListener('change', function () {
  const file = this.files[0];
  if (!file || !state.pendingScreenFileInput) return;
  const { moduleId, screenId } = state.pendingScreenFileInput;
  const reader = new FileReader();
  reader.onload = async (e) => {
    const screen = getScreen(moduleId, screenId);
    if (screen) {
      screen.imageUrl = e.target.result;
      // Save image directly to IndexedDB (bypasses 5MB localStorage limit)
      try {
        await imgSet(screenId, e.target.result);
      } catch {
        showToast('Image could not be saved — storage error.', 'error');
      }
      saveState();
      renderContent();
      renderSidebar();
      showToast('Screenshot uploaded!', 'success');
    }
    state.pendingScreenFileInput = null;
  };
  reader.readAsDataURL(file);
});

/* ──────────────────────────────────────────────────────────
   CONTRACT VIEW MODAL
   ────────────────────────────────────────────────────────── */
function openContractModal(moduleId, screenId, pinId) {
  const mod    = getModule(moduleId);
  const screen = getScreen(moduleId, screenId);
  const pin    = getPin(moduleId, screenId, pinId);
  if (!pin || !screen || !mod) return;

  const pinType    = pin.type || 'requirement';
  const dotColor   = PIN_TYPE_COLOR[pinType]  || '#e53e3e';
  const typeLabel  = PIN_TYPE_LABEL[pinType]  || '🔴 Requirement';
  const typeBgMap  = {
    integrated: 'rgba(22,163,74,.15)',
    available:  'rgba(234,88,12,.15)',
    requirement:'rgba(229,62,62,.15)',
  };
  const typeBorderMap = {
    integrated: 'rgba(22,163,74,.35)',
    available:  'rgba(234,88,12,.35)',
    requirement:'rgba(229,62,62,.35)',
  };

  document.getElementById('cm-pin-num').textContent = pin.pinNumber;
  document.getElementById('cm-pin-label').textContent = `Pin ${pin.pinNumber} · ${screen.name}`;
  document.getElementById('contract-modal-title').textContent = pin.title;
  document.getElementById('cm-subtitle').textContent = `${mod.name} › ${screen.name}`;

  // Update pin-num dot color to match type
  const pinNumEl = document.getElementById('cm-pin-num');
  if (pinNumEl) pinNumEl.style.background = dotColor;

  const reqBody = JSON.stringify(pin.requestBody || {}, null, 2);
  const resBody = JSON.stringify(pin.response || {}, null, 2);

  const paramsHtml = pin.queryParams && pin.queryParams.length > 0
    ? `<table class="params-table">
        <thead><tr><th>Parameter</th><th>Type</th><th>Required</th><th>Description</th></tr></thead>
        <tbody>${pin.queryParams.map(p => {
          const isObj = typeof p === 'object';
          const name = isObj ? p.name : p;
          const type = isObj && p.type ? p.type : 'string';
          const req  = isObj && p.required ? true : false;
          const desc = isObj && p.desc ? p.desc : '';
          return `<tr>
            <td><span class="param-name">${name}</span></td>
            <td><span class="param-type">${type}</span></td>
            <td><span class="${req ? 'param-required' : 'param-optional'}">${req ? 'Required' : 'Optional'}</span></td>
            <td style="color:var(--text-secondary);font-size:12px">${desc}</td>
          </tr>`;
        }).join('')}</tbody>
      </table>`
    : '<div style="color:var(--text-muted);font-size:13px">No query parameters.</div>';

  const usedByChips = (pin.usedBy || '').split(',').map(u => u.trim()).filter(Boolean)
    .map(u => `<span class="used-by-chip">🔗 ${u}</span>`).join('');

  document.getElementById('contract-modal-body').innerHTML = `
    <!-- Type Badge -->
    <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:${typeBgMap[pinType]};border:1px solid ${typeBorderMap[pinType]};margin-bottom:4px">
      <div style="width:10px;height:10px;border-radius:50%;background:${dotColor};border:1.5px solid #fff;flex-shrink:0"></div>
      <span style="font-size:12px;font-weight:700;color:${dotColor};letter-spacing:.3px">${typeLabel}</span>
    </div>

    <div class="modal-section">
      <div class="section-label">Endpoint</div>
      <div class="endpoint-banner" style="border-color:${typeBorderMap[pinType]}">
        <span class="method-badge method-${pin.method}">${pin.method}</span>
        <span class="endpoint-path">${pin.endpoint}</span>
        <button class="copy-btn" id="copy-ep-btn">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Copy
        </button>
      </div>
    </div>

    ${pin.permission ? `
    <div class="modal-section">
      <div class="section-label">Permission</div>
      <div class="permission-chip">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
        ${pin.permission}
      </div>
    </div>` : ''}

    <div class="modal-section">
      <div class="section-label">Query Parameters</div>
      ${paramsHtml}
    </div>

    <div class="modal-section">
      <div class="section-label">Request Body</div>
      <div class="code-block-wrap">
        <pre class="code-block" id="req-body-block">${escHtml(reqBody)}</pre>
        <button class="copy-btn code-block-copy" id="copy-req-btn">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Copy
        </button>
      </div>
    </div>

    <div class="modal-section">
      <div class="section-label">Expected Response</div>
      <div class="code-block-wrap">
        <pre class="code-block" id="res-body-block">${escHtml(resBody)}</pre>
        <button class="copy-btn code-block-copy" id="copy-res-btn">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          Copy
        </button>
      </div>
    </div>

    ${usedByChips ? `
    <div class="modal-section">
      <div class="section-label">Used By</div>
      <div class="used-by-chips">${usedByChips}</div>
    </div>` : ''}

    ${pin.notes ? `
    <div class="modal-section">
      <div class="section-label">Business Notes</div>
      <div class="notes-box">${pin.notes}</div>
    </div>` : ''}

    <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:4px">
      <button class="btn btn-ghost btn-sm" id="cm-edit-btn">✏️ Edit Contract</button>
      <button class="btn btn-ghost btn-sm" id="cm-move-btn" style="color:var(--accent-light)">↕️ Move Pin</button>
      <button class="btn btn-danger btn-sm" id="cm-delete-btn">🗑 Delete Pin</button>
    </div>
  `;

  document.getElementById('copy-ep-btn').addEventListener('click', function() { copyText(pin.endpoint, this); });
  document.getElementById('copy-req-btn').addEventListener('click', function() { copyText(reqBody, this); });
  document.getElementById('copy-res-btn').addEventListener('click', function() { copyText(resBody, this); });
  document.getElementById('cm-edit-btn').addEventListener('click', () => {
    closeModal('contract-modal');
    openEditModalForExistingPin(moduleId, screenId, pinId);
  });
  document.getElementById('cm-move-btn').addEventListener('click', () => {
    closeModal('contract-modal');
    state.movingPin = { pinId, screenId, moduleId };
    renderContent();
    showToast('📍 Click anywhere on the screenshot to move this pin. Press Esc to cancel.', 'info');
  });
  document.getElementById('cm-delete-btn').addEventListener('click', () => {
    closeModal('contract-modal');
    confirmDeletePin(moduleId, screenId, pinId);
  });

  openModal('contract-modal');
}

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ──────────────────────────────────────────────────────────
   CONTRACT EDIT MODAL
   ────────────────────────────────────────────────────────── */
function openEditModalForNewPin(moduleId, screenId, x, y) {
  state.pendingPinScreenId = screenId;
  state.pendingPinX = x;
  state.pendingPinY = y;
  state.pendingPinId = null;

  const screen = getScreen(moduleId, screenId);
  const nextNum = (screen ? screen.pins.length : 0) + 1;

  document.getElementById('edit-modal-title').textContent = `Add Pin ${nextNum}`;
  clearEditForm();
  setTypeSelector('requirement'); // default to red
  openModal('edit-modal');
  document.getElementById('edit-modal-save').onclick = () => savePin(moduleId);
}

function openEditModalForExistingPin(moduleId, screenId, pinId) {
  const pin = getPin(moduleId, screenId, pinId);
  if (!pin) return;
  state.pendingPinId = pinId;
  state.pendingPinScreenId = screenId;

  document.getElementById('edit-modal-title').textContent = `Edit Pin ${pin.pinNumber} — ${pin.title}`;
  document.getElementById('f-title').value       = pin.title || '';
  document.getElementById('f-method').value      = pin.method || 'GET';
  document.getElementById('f-endpoint').value    = pin.endpoint || '';
  document.getElementById('f-permission').value  = pin.permission || '';
  document.getElementById('f-query-params').value = (pin.queryParams || []).map(p => typeof p === 'object' ? p.name : p).join(', ');
  document.getElementById('f-request-body').value = JSON.stringify(pin.requestBody || {}, null, 2);
  document.getElementById('f-response').value    = JSON.stringify(pin.response || {}, null, 2);
  document.getElementById('f-used-by').value     = pin.usedBy || '';
  document.getElementById('f-notes').value       = pin.notes || '';
  setTypeSelector(pin.type || 'requirement');

  openModal('edit-modal');
  document.getElementById('edit-modal-save').onclick = () => savePin(moduleId);
}

/* Select a pin type tab visually + set the hidden radio */
function setTypeSelector(type) {
  const types = ['integrated','available','requirement'];
  types.forEach(t => {
    const el = document.getElementById(`pt-${t}`);
    if (!el) return;
    el.classList.remove(`selected-${t}`);
    el.querySelector('input').checked = false;
  });
  const active = document.getElementById(`pt-${type}`);
  if (active) {
    active.classList.add(`selected-${type}`);
    active.querySelector('input').checked = true;
  }
}

/* Wire type-selector click events once on DOMContentLoaded */
document.querySelectorAll('.pin-type-opt').forEach(opt => {
  opt.addEventListener('click', () => {
    const val = opt.querySelector('input').value;
    setTypeSelector(val);
  });
});

function clearEditForm() {
  ['f-title','f-endpoint','f-permission','f-query-params','f-used-by','f-notes'].forEach(id => {
    document.getElementById(id).value = '';
  });
  document.getElementById('f-method').value = 'GET';
  document.getElementById('f-request-body').value = '{}';
  document.getElementById('f-response').value = '{\n  "success": true,\n  "data": []\n}';
  setTypeSelector('requirement');
}

function savePin(moduleId) {
  const title    = document.getElementById('f-title').value.trim();
  const endpoint = document.getElementById('f-endpoint').value.trim();
  const method   = document.getElementById('f-method').value;
  if (!title || !endpoint) { showToast('Title and Endpoint are required.', 'error'); return; }

  const permission  = document.getElementById('f-permission').value.trim();
  const usedBy      = document.getElementById('f-used-by').value.trim();
  const notes       = document.getElementById('f-notes').value.trim();
  const rawParams   = document.getElementById('f-query-params').value;

  // Read pin type from radio
  const typeRadio = document.querySelector('input[name="pin-type"]:checked');
  const pinType   = typeRadio ? typeRadio.value : 'requirement';

  // Validate & parse Request Body JSON
  let requestBody = {};
  const rawReqBody = document.getElementById('f-request-body').value.trim();
  if (rawReqBody && rawReqBody !== '{}') {
    try { requestBody = JSON.parse(rawReqBody); }
    catch (err) {
      showToast('Invalid JSON in Request Body — please fix and try again.', 'error');
      document.getElementById('f-request-body').focus();
      return;
    }
  }

  // Validate & parse Response JSON
  let response = { success: true, data: [] };
  const rawResponse = document.getElementById('f-response').value.trim();
  if (rawResponse && rawResponse !== '{}') {
    try { response = JSON.parse(rawResponse); }
    catch (err) {
      showToast('Invalid JSON in Expected Response — please fix and try again.', 'error');
      document.getElementById('f-response').focus();
      return;
    }
  }

  const screenId = state.pendingPinScreenId;
  const screen = getScreen(moduleId, screenId);
  if (!screen) return;

  const isEditing = !!state.pendingPinId;

  if (isEditing) {
    const pin = screen.pins.find(p => p.id === state.pendingPinId);
    if (pin) {
      // Rebuild queryParams: preserve existing metadata for unchanged param names
      const existingParamMap = {};
      (pin.queryParams || []).forEach(p => {
        if (typeof p === 'object') existingParamMap[p.name] = p;
      });
      const queryParams = rawParams.split(',').map(p => p.trim()).filter(Boolean)
        .map(name => existingParamMap[name] || { name, type: 'string', required: false, desc: '' });

      Object.assign(pin, { title, endpoint, method, permission, queryParams, requestBody, response, usedBy, notes, type: pinType });
    }
  } else {
    const queryParams = rawParams.split(',').map(p => p.trim()).filter(Boolean)
      .map(name => ({ name, type: 'string', required: false, desc: '' }));

    const nextNum = screen.pins.length + 1;
    screen.pins.push({
      id: uid(), pinNumber: nextNum,
      x: parseFloat(state.pendingPinX.toFixed(2)),
      y: parseFloat(state.pendingPinY.toFixed(2)),
      type: pinType,
      title, endpoint, method, permission, queryParams, requestBody, response, usedBy, notes,
    });
    state.activePinMode = null;
  }

  saveState();
  closeModal('edit-modal');
  renderContent();
  renderSidebar();
  showToast(isEditing ? 'Contract updated!' : 'Pin added!', 'success');
  state.pendingPinId = null;
}

/* ──────────────────────────────────────────────────────────
   RENAME SCREEN
   ────────────────────────────────────────────────────────── */
function openRenameModal(moduleId, screenId, currentName) {
  state.pendingRenameScreenId = { moduleId, screenId };
  document.getElementById('rename-input').value = currentName;
  openModal('rename-modal');
}

document.getElementById('rename-modal-save').addEventListener('click', () => {
  const newName = document.getElementById('rename-input').value.trim();
  if (!newName || !state.pendingRenameScreenId) return;
  const { moduleId, screenId } = state.pendingRenameScreenId;
  const screen = getScreen(moduleId, screenId);
  if (screen) { screen.name = newName; saveState(); renderContent(); }
  closeModal('rename-modal');
});

/* ──────────────────────────────────────────────────────────
   DELETE CONFIRM
   ────────────────────────────────────────────────────────── */
function confirmDeletePin(moduleId, screenId, pinId) {
  const pin = getPin(moduleId, screenId, pinId);
  if (!pin) return;
  document.getElementById('confirm-title').textContent = `Delete Pin ${pin.pinNumber}?`;
  document.getElementById('confirm-body').textContent = `"${pin.title}" will be permanently removed.`;
  state.pendingDeleteCb = () => {
    const screen = getScreen(moduleId, screenId);
    if (screen) {
      screen.pins = screen.pins.filter(p => p.id !== pinId);
      screen.pins.forEach((p, i) => { p.pinNumber = i + 1; });
      saveState(); renderContent(); renderSidebar();
      showToast('Pin deleted.', 'success');
    }
  };
  openModal('confirm-modal');
}

function confirmDeleteScreen(moduleId, screenId, screenName) {
  document.getElementById('confirm-title').textContent = `Delete Screen?`;
  document.getElementById('confirm-body').textContent = `"${screenName}" and all its pins will be permanently removed.`;
  state.pendingDeleteCb = () => {
    const mod = getModule(moduleId);
    if (mod) {
      mod.screens = mod.screens.filter(s => s.id !== screenId);
      // Clean up the image from IndexedDB so it doesn't orphan
      imgDel(screenId).catch(() => {});
      saveState(); renderContent(); renderSidebar();
      showToast('Screen deleted.', 'success');
    }
  };
  openModal('confirm-modal');
}

document.getElementById('confirm-ok').addEventListener('click', () => {
  if (state.pendingDeleteCb) state.pendingDeleteCb();
  state.pendingDeleteCb = null;
  closeModal('confirm-modal');
});
document.getElementById('confirm-cancel').addEventListener('click', () => { state.pendingDeleteCb = null; closeModal('confirm-modal'); });

/* ──────────────────────────────────────────────────────────
   ADD MODULE
   ────────────────────────────────────────────────────────── */
document.getElementById('btn-add-module').addEventListener('click', () => openModal('module-modal'));

document.getElementById('module-modal-save').addEventListener('click', () => {
  const name = document.getElementById('m-name').value.trim();
  if (!name) { showToast('Module name is required.', 'error'); return; }
  const icon = document.getElementById('m-icon').value.trim() || '📁';
  const desc = document.getElementById('m-desc').value.trim();
  const newMod = {
    id: uid(), name, icon, desc, screens: [],
  };
  state.modules.push(newMod);
  state.activeModuleId = newMod.id;
  saveState();
  closeModal('module-modal');
  renderSidebar();
  renderContent();
  showToast(`Module "${name}" created!`, 'success');
  ['m-name','m-icon','m-desc'].forEach(id => { document.getElementById(id).value = ''; });
});

/* ──────────────────────────────────────────────────────────
   IMPORT DOC MODAL
   ────────────────────────────────────────────────────────── */
document.getElementById('btn-import-doc').addEventListener('click', () => {
  // Populate module selector
  const sel = document.getElementById('import-module-select');
  sel.innerHTML = state.modules.map(m => `<option value="${m.id}">${m.icon} ${m.name}</option>`).join('');
  sel.value = state.activeModuleId;
  openModal('import-modal');
});

document.getElementById('import-modal-parse').addEventListener('click', () => {
  const text = document.getElementById('import-text').value.trim();
  const moduleId = document.getElementById('import-module-select').value;
  if (!text) { showToast('Please paste your API contract text.', 'error'); return; }
  const parsed = parseApiDoc(text, moduleId);
  if (!parsed.length) { showToast('Could not parse any pins. Check the format.', 'error'); return; }
  showToast(`Imported ${parsed.length} pin(s)!`, 'success');
  closeModal('import-modal');
  document.getElementById('import-text').value = '';
  renderContent();
  renderSidebar();
});

function parseApiDoc(text, moduleId) {
  const pinBlocks = text.split(/^#\s*Pin\s+\d+/im).slice(1);
  const pinHeaderRe = /^#?\s*Pin\s+\d+\s*[—–-]\s*(.+)/im;
  const results = [];

  pinBlocks.forEach((block, i) => {
    const rawBlock = '# Pin ' + (i + 1) + block;
    const titleMatch = rawBlock.match(pinHeaderRe);
    const title = titleMatch ? titleMatch[1].trim() : `Endpoint ${i + 1}`;

    const methodEpRe = /^(GET|POST|PUT|PATCH|DELETE)\s+(\/\S+)/im;
    const mep = block.match(methodEpRe);
    if (!mep) return;
    const method = mep[1].toUpperCase();
    const endpoint = mep[2];

    const permMatch = block.match(/permission[:\s]+([^\n]+)/i);
    const permission = permMatch ? permMatch[1].trim() : '';

    const qpMatch = block.match(/query\s*param(?:eter)?s?[:\s]+([^\n]+)/i);
    const queryParams = qpMatch
      ? qpMatch[1].split(',').map(p => ({ name: p.trim(), type: 'string', required: false, desc: '' })).filter(p => p.name)
      : [];

    let requestBody = {};
    const rbMatch = block.match(/request\s*body[:\s]*\n?([\s\S]*?)(?:\n(?:response|expected|used|notes|permission|$))/i);
    if (rbMatch) { try { requestBody = JSON.parse(rbMatch[1].trim()); } catch {} }

    let response = { success: true, data: [] };
    const resMatch = block.match(/(?:expected\s*)?response[:\s]*\n?([\s\S]*?)(?:\n(?:used|notes|permission|$))/i);
    if (resMatch) { try { response = JSON.parse(resMatch[1].trim()); } catch {} }

    const usedByMatch = block.match(/used\s*by[:\s]+([^\n]+)/i);
    const usedBy = usedByMatch ? usedByMatch[1].trim() : '';

    const notesMatch = block.match(/notes?[:\s]+([^\n]+)/i);
    const notes = notesMatch ? notesMatch[1].trim() : '';

    // Find or create a screen for "Imported Endpoints"
    const mod = getModule(moduleId);
    if (!mod) return;
    let importScreen = mod.screens.find(s => s.name === 'Imported Endpoints');
    if (!importScreen) {
      importScreen = { id: uid(), name: 'Imported Endpoints', imageUrl: null, pins: [] };
      mod.screens.push(importScreen);
    }
    const nextNum = importScreen.pins.length + 1;
    const xPos = 10 + (nextNum % 8) * 11;
    const yPos = 20 + Math.floor((nextNum - 1) / 8) * 20;

    importScreen.pins.push({
      id: uid(), pinNumber: nextNum,
      x: xPos, y: yPos,
      title, endpoint, method, permission, queryParams, requestBody, response, usedBy, notes,
    });
    saveState();
    results.push(title);
  });

  return results;
}

/* ──────────────────────────────────────────────────────────
   GLOBAL SEARCH
   ────────────────────────────────────────────────────────── */
const searchInput = document.getElementById('global-search');
const searchDropdown = document.getElementById('search-dropdown');

let searchDebounce;
searchInput.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => {
    const q = searchInput.value.trim();
    state.searchQuery = q;
    if (q.length > 1) {
      renderSearchDropdown(q);
    } else {
      closeSearchDropdown();
      if (q.length === 0) { renderContent(); }
    }
  }, 200);
});

searchInput.addEventListener('focus', () => {
  if (searchInput.value.trim().length > 1) renderSearchDropdown(searchInput.value.trim());
});

document.addEventListener('click', e => {
  if (!e.target.closest('#search-wrap')) closeSearchDropdown();
});

searchInput.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSearchDropdown(); searchInput.blur(); }
  if (e.key === 'Enter') {
    const q = searchInput.value.trim();
    if (q.length > 1) { closeSearchDropdown(); renderContent(); }
  }
});

function closeSearchDropdown() {
  searchDropdown.classList.remove('open');
}

function renderSearchDropdown(q) {
  const contracts = allContracts();
  const results = searchContracts(contracts, q).slice(0, 8);
  if (!results.length) {
    searchDropdown.innerHTML = `<div class="search-no-results">No results for "<strong>${q}</strong>"</div>`;
  } else {
    searchDropdown.innerHTML = results.map(r => `
      <div class="search-result-item" data-module-id="${r.moduleId}" data-screen-id="${r.screenId}" data-pin-id="${r.id}" role="option" tabindex="0">
        <span class="search-result-method method-badge method-${r.method}">${r.method}</span>
        <div class="search-result-info">
          <div class="search-result-path">${r.endpoint}</div>
          <div class="search-result-meta">${r.title} · ${r.moduleName} › ${r.screenName}</div>
        </div>
      </div>
    `).join('');

    searchDropdown.querySelectorAll('.search-result-item').forEach(item => {
      item.addEventListener('click', () => {
        closeSearchDropdown();
        searchInput.value = '';
        state.searchQuery = '';
        state.activeModuleId = item.dataset.moduleId;
        renderSidebar();
        renderContent();
        // Open modal after a small delay so content renders
        setTimeout(() => openContractModal(item.dataset.moduleId, item.dataset.screenId, item.dataset.pinId), 100);
      });
    });
  }
  searchDropdown.classList.add('open');
}

function searchContracts(contracts, q) {
  const lq = q.toLowerCase();
  return contracts.filter(c =>
    (c.endpoint || '').toLowerCase().includes(lq) ||
    (c.title || '').toLowerCase().includes(lq) ||
    (c.permission || '').toLowerCase().includes(lq) ||
    (c.moduleName || '').toLowerCase().includes(lq) ||
    (c.screenName || '').toLowerCase().includes(lq) ||
    (c.method || '').toLowerCase().includes(lq) ||
    (c.usedBy || '').toLowerCase().includes(lq)
  );
}

function renderSearchResults(container) {
  const contracts = allContracts();
  const results = searchContracts(contracts, state.searchQuery);
  container.innerHTML = `
    <div class="search-results-page">
      <div class="search-results-header">
        Showing <strong>${results.length}</strong> result${results.length !== 1 ? 's' : ''} for "<strong>${state.searchQuery}</strong>"
      </div>
      ${results.length === 0 ? `<div class="empty-state" style="min-height:300px"><div class="empty-state-icon">🔍</div><h3>No results</h3><p>Try a different search term.</p></div>` : ''}
      ${results.map(r => `
        <div class="result-card" data-module-id="${r.moduleId}" data-screen-id="${r.screenId}" data-pin-id="${r.id}">
          <div class="result-method-col"><span class="method-badge method-${r.method}">${r.method}</span></div>
          <div class="result-info">
            <div class="result-title">${r.title}</div>
            <div class="result-path">${r.endpoint}</div>
            <div class="result-meta">
              <span class="result-meta-tag">📁 ${r.moduleName}</span>
              <span class="result-meta-tag">🖼 ${r.screenName}</span>
              ${r.permission ? `<span class="result-meta-tag">🔐 ${r.permission}</span>` : ''}
              ${r.usedBy ? `<span class="result-meta-tag">🔗 ${r.usedBy}</span>` : ''}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;

  container.querySelectorAll('.result-card').forEach(card => {
    card.addEventListener('click', () => {
      state.searchQuery = '';
      searchInput.value = '';
      state.activeModuleId = card.dataset.moduleId;
      renderSidebar();
      renderContent();
      setTimeout(() => openContractModal(card.dataset.moduleId, card.dataset.screenId, card.dataset.pinId), 100);
    });
  });
}

/* ──────────────────────────────────────────────────────────
   MODAL HELPERS
   ────────────────────────────────────────────────────────── */
function openModal(id) {
  document.getElementById(id).classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow = '';
}

// Close buttons
['contract-modal-close', 'edit-modal-close', 'edit-modal-cancel',
 'module-modal-close', 'module-modal-cancel',
 'rename-modal-close', 'rename-modal-cancel',
 'import-modal-close', 'import-modal-cancel'].forEach(btnId => {
  const el = document.getElementById(btnId);
  if (!el) return;
  const modalId = el.id.replace(/-close$|-cancel$/, '').replace(/-modal$/, '') + '-modal';
  el.addEventListener('click', () => {
    // find parent modal overlay
    const overlay = el.closest('.modal-overlay');
    if (overlay) closeModal(overlay.id);
  });
});

// Overlay click to close
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// ESC to close
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-overlay.open').forEach(o => closeModal(o.id));
  }
});

/* ──────────────────────────────────────────────────────────
   EXPORT / IMPORT DATA
   Export = everything (modules + pins + images) → .json file
   Import = load that file → restore everything in this browser
   ────────────────────────────────────────────────────────── */

// Style the export button green (done here to keep HTML clean)
document.getElementById('btn-export-data').classList.add('export-btn');

document.getElementById('btn-export-data').addEventListener('click', async () => {
  const btn = document.getElementById('btn-export-data');
  const originalHtml = btn.innerHTML;
  btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Exporting…';
  btn.disabled = true;

  try {
    // Build a full snapshot: modules with images embedded
    const modulesWithImages = await Promise.all(state.modules.map(async mod => ({
      ...mod,
      screens: await Promise.all(mod.screens.map(async screen => ({
        ...screen,
        imageUrl: screen.imageUrl || await imgGet(screen.id) || null,
      }))),
    })));

    const snapshot = {
      version: 1,
      exportedAt: new Date().toISOString(),
      activeModuleId: state.activeModuleId,
      modules: modulesWithImages,
    };

    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href     = url;
    a.download = `tg-portal-export-${date}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    showToast('✅ Export downloaded! Share the .json file with your PM.', 'success');
  } catch (err) {
    showToast('Export failed: ' + err.message, 'error');
  } finally {
    btn.innerHTML = originalHtml;
    btn.disabled = false;
  }
});

document.getElementById('btn-import-data').addEventListener('click', () => {
  const inp = document.getElementById('data-import-file-input');
  inp.value = '';
  inp.click();
});

document.getElementById('data-import-file-input').addEventListener('change', function () {
  const file = this.files[0];
  if (!file) return;

  const btn = document.getElementById('btn-import-data');
  const originalHtml = btn.innerHTML;
  btn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> Importing…';
  btn.disabled = true;

  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const snapshot = JSON.parse(e.target.result);
      if (!snapshot.modules || !Array.isArray(snapshot.modules)) {
        throw new Error('Invalid export file — missing modules array.');
      }

      // Restore images to IndexedDB and strip from state before saving metadata
      for (const mod of snapshot.modules) {
        for (const screen of mod.screens) {
          if (screen.imageUrl) {
            await imgSet(screen.id, screen.imageUrl);
            // Keep imageUrl in memory but it will be stripped by saveState()
          }
        }
      }

      // Update state
      state.modules = snapshot.modules;
      state.activeModuleId = snapshot.activeModuleId || state.modules[0]?.id || '';

      // Save metadata (images stripped automatically by saveState)
      saveState();

      renderSidebar();
      renderContent();
      showToast(`✅ Import complete! ${snapshot.modules.length} modules loaded.`, 'success');
    } catch (err) {
      showToast('Import failed: ' + err.message, 'error');
    } finally {
      btn.innerHTML = originalHtml;
      btn.disabled = false;
    }
  };
  reader.readAsText(file);
});

/* ──────────────────────────────────────────────────────────
   INIT
   ────────────────────────────────────────────────────────── */
async function init() {
  await loadState();   // async: loads metadata + reattaches images from IndexedDB
  renderSidebar();
  renderContent();
}

init();
