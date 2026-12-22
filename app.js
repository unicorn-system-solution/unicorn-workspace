/* Unicorn System Solutions — Operations App */
(function () {
  'use strict';

  const DB = window.UnicornDB;

  const SERVICES = [
    'CCTV installation',
    'Home automation',
    'Networking',
    'Solar',
    'Security systems',
    'Automatic gate',
    'Maintenance',
    'Other'
  ];

  const CONFIGS = {
    jobs: {
      title: 'Jobs & projects',
      singular: 'job',
      addLabel: 'Add job',
      desc: 'Plan installations, assign technicians, record payments and track balances.',
      filterField: 'status',
      extraFilter: { label: 'All services', field: 'service', options: SERVICES },
      toggleFilter: { label: 'Balance due only', key: 'dueOnly' },
      fields: [
        ['customer', 'Customer name', 'text', { required: true, placeholder: 'e.g. Rajesh Kumar' }],
        ['phone', 'Phone / WhatsApp', 'tel', { placeholder: '10-digit mobile number' }],
        ['site', 'Site / location', 'text', { placeholder: 'Area, city or landmark' }],
        ['service', 'Service', 'select', { options: SERVICES, defaultVal: 'CCTV installation' }],
        ['date', 'Scheduled date', 'date', { defaultToday: true }],
        ['worker', 'Assigned worker', 'text', { placeholder: 'Technician name', list: 'workerNamesList' }],
        ['status', 'Status', 'select', { options: ['Enquiry', 'Scheduled', 'In progress', 'Completed', 'On hold'], defaultVal: 'Scheduled' }],
        ['amount', 'Project amount (₹)', 'number', { placeholder: '0' }],
        ['paid', 'Amount received (₹)', 'number', { placeholder: '0' }],
        ['notes', 'Work notes', 'textarea', { placeholder: 'Camera count, wiring details, materials, warranty notes...' }]
      ],
      cols: ['customer', 'service', 'date', 'worker', 'status', 'amount', 'paid', 'balance'],
      labels: ['Customer', 'Service', 'Date', 'Assigned', 'Status', 'Project ₹', 'Received ₹', 'Balance ₹']
    },
    quotations: {
      title: 'Quotations',
      singular: 'quotation',
      addLabel: 'Add quotation',
      desc: 'Create estimates, share on WhatsApp, print branded sheets and convert to jobs.',
      filterField: 'status',
      extraFilter: { label: 'All services', field: 'service', options: SERVICES },
      fields: [
        ['customer', 'Customer name', 'text', { required: true, placeholder: 'Customer / company name' }],
        ['phone', 'Phone / WhatsApp', 'tel', { placeholder: '10-digit mobile number' }],
        ['date', 'Quotation date', 'date', { defaultToday: true }],
        ['valid', 'Valid until', 'date'],
        ['service', 'Service / scope', 'select', { options: SERVICES, defaultVal: 'CCTV installation' }],
        ['amount', 'Quotation amount (₹)', 'number', { placeholder: '0' }],
        ['status', 'Status', 'select', { options: ['Draft', 'Sent', 'Negotiating', 'Approved', 'Rejected', 'Expired'], defaultVal: 'Draft' }],
        ['notes', 'Items & terms', 'textarea', { placeholder: 'Equipment details, warranty, payment terms...' }]
      ],
      cols: ['customer', 'date', 'service', 'amount', 'status', 'valid'],
      labels: ['Customer', 'Date', 'Service', 'Amount ₹', 'Status', 'Valid until']
    },
    finance: {
      title: 'Money & expenses',
      singular: 'money entry',
      addLabel: 'Add entry',
      desc: 'Track customer payments, material purchases, fuel, wages and daily cash flow.',
      filterField: 'type',
      extraFilter: {
        label: 'All categories',
        field: 'category',
        options: ['Customer payment', 'Material purchase', 'Fuel / transport', 'Worker wages', 'Food / allowance', 'Maintenance', 'Office', 'Other']
      },
      fields: [
        ['date', 'Date', 'date', { required: true, defaultToday: true }],
        ['type', 'Entry type', 'select', { required: true, options: ['Income', 'Expense'], defaultVal: 'Income' }],
        ['category', 'Category', 'select', { options: ['Customer payment', 'Material purchase', 'Fuel / transport', 'Worker wages', 'Food / allowance', 'Maintenance', 'Office', 'Other'], defaultVal: 'Customer payment' }],
        ['description', 'Description', 'text', { placeholder: 'Short reason / bill detail' }],
        ['party', 'Customer / supplier / worker', 'text', { placeholder: 'Who paid or received' }],
        ['amount', 'Amount (₹)', 'number', { required: true, placeholder: '0' }],
        ['method', 'Payment method', 'select', { options: ['Cash', 'UPI', 'Bank transfer', 'Card', 'Other'], defaultVal: 'UPI' }],
        ['notes', 'Notes', 'textarea', { placeholder: 'Reference / UPI ID / invoice number...' }]
      ],
      cols: ['date', 'type', 'category', 'description', 'party', 'amount', 'method'],
      labels: ['Date', 'Type', 'Category', 'Description', 'Party', 'Amount ₹', 'Method']
    },
    stock: {
      title: 'Stock',
      singular: 'stock item',
      addLabel: 'Add item',
      desc: 'Monitor inventory quantities, adjust stock in one tap and spot low-stock alerts.',
      filterField: 'category',
      toggleFilter: { label: 'Low stock only', key: 'lowOnly' },
      fields: [
        ['item', 'Item name', 'text', { required: true, placeholder: 'e.g. 2MP Dome Camera' }],
        ['category', 'Category', 'select', { options: ['Camera', 'Recorder / NVR', 'HDD', 'Cable', 'Connector', 'Power supply', 'PoE switch', 'Automation', 'Networking', 'Solar', 'Security', 'Other'], defaultVal: 'Camera' }],
        ['quantity', 'Current quantity', 'number', { defaultVal: '0' }],
        ['unit', 'Unit', 'select', { options: ['pcs', 'm', 'box', 'roll', 'set', 'other'], defaultVal: 'pcs' }],
        ['reorder', 'Reorder level', 'number', { defaultVal: '5' }],
        ['cost', 'Unit cost (₹)', 'number', { placeholder: '0' }],
        ['supplier', 'Supplier', 'text', { placeholder: 'Vendor name' }],
        ['notes', 'Notes', 'textarea', { placeholder: 'Model number, rack location, warranty...' }]
      ],
      cols: ['item', 'category', 'quantity', 'unit', 'reorder', 'cost', 'supplier'],
      labels: ['Item', 'Category', 'Qty', 'Unit', 'Reorder at', 'Unit cost ₹', 'Supplier']
    },
    workers: {
      title: 'Workers',
      singular: 'worker',
      addLabel: 'Add worker',
      desc: 'Manage technicians, contact details, daily rates and live availability.',
      filterField: 'status',
      fields: [
        ['name', 'Worker name', 'text', { required: true, placeholder: 'Full name' }],
        ['phone', 'Phone / WhatsApp', 'tel', { placeholder: '10-digit mobile number' }],
        ['role', 'Role / skill', 'text', { placeholder: 'e.g. CCTV Technician, Electrician' }],
        ['rate', 'Daily rate (₹)', 'number', { placeholder: '0' }],
        ['status', 'Availability', 'select', { options: ['Available', 'Assigned', 'Leave', 'Inactive'], defaultVal: 'Available' }],
        ['notes', 'Notes', 'textarea', { placeholder: 'Skills, ID note, advance balance...' }]
      ],
      cols: ['name', 'phone', 'role', 'rate', 'status'],
      labels: ['Name', 'Phone', 'Role / skill', 'Daily rate ₹', 'Availability']
    },
    travel: {
      title: 'Travel plan',
      singular: 'travel plan',
      addLabel: 'Add trip',
      desc: 'Plan site visits, group nearby work and track distance, fuel and total cost.',
      filterField: 'status',
      fields: [
        ['date', 'Travel date', 'date', { required: true, defaultToday: true }],
        ['vehicle', 'Vehicle / driver', 'text', { placeholder: 'e.g. Bike / Bolero - Suresh' }],
        ['route', 'Route / locations', 'text', { placeholder: 'Town A -> Town B' }],
        ['jobs', 'Jobs / customers', 'text', { placeholder: 'Which sites are covered' }],
        ['distance', 'Estimated distance (km)', 'number', { placeholder: '0' }],
        ['fuel', 'Fuel cost (₹)', 'number', { placeholder: '0' }],
        ['other', 'Other travel cost (₹)', 'number', { placeholder: 'Toll, parking, food' }],
        ['status', 'Status', 'select', { options: ['Planned', 'Completed', 'Cancelled'], defaultVal: 'Planned' }],
        ['notes', 'Notes', 'textarea', { placeholder: 'Return time, tools to carry...' }]
      ],
      cols: ['date', 'vehicle', 'route', 'jobs', 'distance', 'fuel', 'other', 'totalCost', 'status'],
      labels: ['Date', 'Vehicle', 'Route', 'Jobs', 'km', 'Fuel ₹', 'Other ₹', 'Total ₹', 'Status']
    },
    followups: {
      title: 'Follow-ups',
      singular: 'follow-up',
      addLabel: 'Add follow-up',
      desc: 'Track quotation calls, pending payments and service visits so nothing slips.',
      filterField: 'status',
      toggleFilter: { label: 'Due / overdue only', key: 'dueTodayOrOverdue' },
      fields: [
        ['customer', 'Customer name', 'text', { required: true, placeholder: 'Customer name' }],
        ['phone', 'Phone / WhatsApp', 'tel', { placeholder: '10-digit mobile number' }],
        ['reason', 'Follow-up reason', 'select', { options: ['Quotation decision', 'Advance payment', 'Installation date', 'Final payment', 'Service / complaint', 'Other'], defaultVal: 'Quotation decision' }],
        ['due', 'Follow-up date', 'date', { defaultToday: true }],
        ['assigned', 'Assigned to', 'text', { placeholder: 'Who will call', list: 'workerNamesList' }],
        ['status', 'Status', 'select', { options: ['Pending', 'Done', 'No answer', 'Reschedule'], defaultVal: 'Pending' }],
        ['notes', 'Notes', 'textarea', { placeholder: 'Last call summary, customer preference...' }]
      ],
      cols: ['customer', 'phone', 'reason', 'due', 'assigned', 'status'],
      labels: ['Customer', 'Phone', 'Reason', 'Due date', 'Assigned to', 'Status']
    }
  };

  let current = 'dashboard';
  let editing = null;
  let deferredInstallPrompt = null;
  let waitingWorker = null;
  let syncTimer = null;
  let isSyncing = false;
  let storageInfoCache = null;

  const viewFilters = {};
  DB.COLLECTIONS.forEach((k) => {
    viewFilters[k] = { q: '', status: '', extra: '', toggle: false };
  });

  // ===== Helpers =====
  function esc(v) {
    return String(v ?? '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function localTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function money(n) {
    const val = Number(n || 0);
    return '₹' + val.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }

  function fmtDate(s) {
    if (!s) return '—';
    const d = new Date(s.length === 10 ? s + 'T00:00:00' : s);
    if (Number.isNaN(d.getTime())) return esc(s);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function fmtDateTime(s) {
    if (!s) return 'Never';
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  function fmtBytes(b) {
    if (!b) return '0 KB';
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function sum(arr, key) {
    return arr.reduce((a, x) => a + Number(x[key] || 0), 0);
  }

  function phoneHref(phone) {
    const cleaned = String(phone || '').replace(/[^\d+]/g, '');
    return cleaned ? `tel:${cleaned}` : '';
  }

  function waHref(phone, text) {
    let digits = String(phone || '').replace(/\D/g, '');
    if (digits.length === 10) digits = '91' + digits;
    if (!digits) return '';
    return `https://wa.me/${digits}${text ? '?text=' + encodeURIComponent(text) : ''}`;
  }

  function statusBadge(s) {
    let cls = '';
    if (['Completed', 'Approved', 'Done', 'Available', 'Income'].includes(s)) cls = 'good';
    else if (['Pending', 'In progress', 'Scheduled', 'Sent', 'Planned', 'No answer', 'Negotiating', 'Reschedule', 'Assigned'].includes(s)) cls = 'warn';
    else if (['Rejected', 'Cancelled', 'Expense', 'Inactive', 'Expired'].includes(s)) cls = 'danger';
    else if (['Enquiry', 'Draft', 'On hold', 'Leave'].includes(s)) cls = 'info';
    return `<span class="status ${cls}">${esc(s || '—')}</span>`;
  }

  function isOverdue(dueStr, statusVal) {
    if (!dueStr || statusVal === 'Done') return false;
    return dueStr < localTodayStr();
  }

  function isDueToday(dueStr, statusVal) {
    if (!dueStr || statusVal === 'Done') return false;
    return dueStr === localTodayStr();
  }

  function isLowStock(r) {
    return Number(r.quantity || 0) <= Number(r.reorder || 0);
  }

  function jobBalance(r) {
    return Math.max(0, Number(r.amount || 0) - Number(r.paid || 0));
  }

  function isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function toast(message, opts = {}) {
    const wrap = document.getElementById('toastWrap');
    const el = document.createElement('div');
    el.className = `toast ${opts.type || ''}`;
    const span = document.createElement('span');
    span.textContent = message;
    el.appendChild(span);
    if (opts.actionLabel && typeof opts.onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = opts.actionLabel;
      btn.onclick = () => {
        opts.onAction();
        el.remove();
      };
      el.appendChild(btn);
    }
    wrap.appendChild(el);
    setTimeout(() => { el.remove(); }, opts.duration || 4200);
  }

  function updateBadgesAndStatus() {
    const todayStr = localTodayStr();
    const pendingFollowups = DB.state.followups.filter((x) => x.status !== 'Done' && x.due && x.due <= todayStr).length;
    const totalPending = DB.state.followups.filter((x) => x.status === 'Pending' || x.status === 'No answer' || x.status === 'Reschedule').length;
    const badgeCount = pendingFollowups > 0 ? pendingFollowups : totalPending;

    ['navBadgeFollowups', 'mobileBadgeFollowups'].forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = badgeCount > 99 ? '99+' : String(badgeCount);
      el.classList.toggle('hidden', badgeCount === 0);
    });

    // Storage / Cloud sync indicator
    const sideDot = document.getElementById('sideStorageDot');
    const sideTitle = document.getElementById('sideStorageTitle');
    const sideSub = document.getElementById('sideStorageSub');
    const syncDot = document.getElementById('syncDot');
    const syncText = document.getElementById('syncPillText');

    if (isSyncing) {
      sideDot.className = 'storage-dot';
      sideTitle.textContent = 'Syncing...';
      sideSub.textContent = 'Updating cloud database';
      syncDot.className = 'sync-dot';
      syncText.textContent = 'Syncing...';
    } else if (DB.isCloudSignedIn()) {
      if (DB.meta.lastSyncError) {
        sideDot.className = 'storage-dot offline';
        sideTitle.textContent = 'Sync paused';
        sideSub.textContent = navigator.onLine ? 'Tap to check error' : 'Offline — saved locally';
        syncDot.className = 'sync-dot error';
        syncText.textContent = navigator.onLine ? 'Sync error' : 'Offline';
      } else {
        sideDot.className = 'storage-dot synced';
        sideTitle.textContent = 'Cloud synced';
        sideSub.textContent = DB.meta.lastSyncedAt ? 'Last: ' + fmtDateTime(DB.meta.lastSyncedAt) : 'Connected to Supabase';
        syncDot.className = 'sync-dot synced';
        syncText.textContent = 'Synced';
      }
    } else {
      sideDot.className = 'storage-dot local';
      sideTitle.textContent = 'Local database';
      sideSub.textContent = `${DB.engine} · ${DB.totalCount()} records`;
      syncDot.className = 'sync-dot';
      syncText.textContent = 'Local DB';
    }

    // Header install chip
    const installBtn = document.getElementById('installHeaderBtn');
    if (installBtn) {
      installBtn.classList.toggle('hidden', isStandaloneMode() || (!deferredInstallPrompt && !isIos()));
    }
  }

  function isIos() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || '');
  }

  function scheduleAutoSync() {
    if (!DB.isCloudSignedIn()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
      runCloudSync(true);
    }, 1800);
  }

  async function runCloudSync(silent = false) {
    if (isSyncing || !DB.isCloudSignedIn()) return;
    isSyncing = true;
    updateBadgesAndStatus();
    try {
      const res = await DB.syncNow();
      isSyncing = false;
      updateBadgesAndStatus();
      if (!silent) {
        toast(`Cloud sync complete (pushed ${res.pushed}, pulled ${res.pulled}).`, { type: 'good' });
      }
      if (current === 'data' || res.pulled > 0) render();
    } catch (err) {
      isSyncing = false;
      updateBadgesAndStatus();
      if (!silent) toast(err.message || 'Cloud sync failed.', { type: 'error' });
      if (current === 'data') render();
    }
  }

  // ===== Navigation =====
  const PAGE_TITLES = {
    dashboard: 'DASHBOARD',
    jobs: 'JOBS & PROJECTS',
    quotations: 'QUOTATIONS',
    finance: 'MONEY & EXPENSES',
    stock: 'STOCK',
    workers: 'WORKERS',
    travel: 'TRAVEL PLAN',
    followups: 'FOLLOW-UPS',
    data: 'DATA & SYNC',
    install: 'INSTALL APP'
  };

  function go(page) {
    if (!PAGE_TITLES[page]) page = 'dashboard';
    current = page;
    document.querySelectorAll('.sidebar .nav button[data-page]').forEach((b) => {
      b.classList.toggle('active', b.dataset.page === page);
    });
    const morePages = ['quotations', 'stock', 'workers', 'travel', 'data', 'install'];
    document.querySelectorAll('#mobileNav button[data-mpage]').forEach((b) => {
      const active = b.dataset.mpage === page || (b.dataset.mpage === 'more' && morePages.includes(page));
      b.classList.toggle('active', active);
    });
    document.getElementById('crumb').textContent = PAGE_TITLES[page];
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  }

  window.go = go;

  function openMoreMenu() {
    document.getElementById('toastWrap').innerHTML = '';
    document.getElementById('moreSheet').classList.add('show');
  }
  function closeMoreMenu() {
    document.getElementById('moreSheet').classList.remove('show');
  }
  window.openMoreMenu = openMoreMenu;
  window.closeMoreMenu = closeMoreMenu;

  document.getElementById('nav').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-page]');
    if (b) go(b.dataset.page);
  });

  // ===== Page Header & UI Atoms =====
  function pageHead(eyebrow, title, desc, actions = '') {
    return `<div class="page-head">
      <div>
        <div class="eyebrow">${esc(eyebrow)}</div>
        <h1>${esc(title)}</h1>
        <p>${esc(desc)}</p>
      </div>
      ${actions ? `<div class="head-actions">${actions}</div>` : ''}
    </div>`;
  }

  function statCard(label, value, note, svgPath, barClass = '') {
    return `<div class="stat ${barClass}">
      <div class="stat-top"><span>${esc(label)}</span><div class="stat-icon"><svg viewBox="0 0 24 24">${svgPath}</svg></div></div>
      <div class="stat-value">${esc(value)}</div>
      <div class="stat-note">${esc(note)}</div>
    </div>`;
  }

  function barRow(label, n, total, colorClass = '') {
    const pct = total ? Math.min(100, (n / total) * 100) : 0;
    return `<div class="bar-row">
      <span>${esc(label)}</span>
      <div class="bar-track"><div class="bar-fill ${colorClass}" style="width:${pct}%"></div></div>
      <b>${n}</b>
    </div>`;
  }

  // ===== Dashboard =====
  function renderDashboard() {
    const s = DB.state;
    const todayStr = localTodayStr();
    const inc = sum(s.finance.filter((x) => x.type === 'Income'), 'amount');
    const out = sum(s.finance.filter((x) => x.type === 'Expense'), 'amount');
    const net = inc - out;
    const due = s.jobs.reduce((a, x) => a + jobBalance(x), 0);
    const activeJobs = s.jobs.filter((x) => ['Scheduled', 'In progress'].includes(x.status)).length;
    const pendingQuotes = s.quotations.filter((x) => ['Draft', 'Sent', 'Negotiating'].includes(x.status)).length;
    const lowStock = s.stock.filter(isLowStock).length;
    const overdueFollowups = s.followups.filter((x) => isOverdue(x.due, x.status)).length;
    const dueTodayFollowups = s.followups.filter((x) => isDueToday(x.due, x.status)).length;
    const pendingFollowups = s.followups.filter((x) => x.status !== 'Done').length;
    const jobsWithBalance = s.jobs.filter((x) => jobBalance(x) > 0).length;

    const activity = [];
    s.jobs.forEach((x) => activity.push({ title: `Job · ${x.customer}`, sub: `${x.service || 'Project'} — ${x.status || 'Enquiry'}`, ts: x.updatedAt || x.date || '', dot: '' }));
    s.quotations.forEach((x) => activity.push({ title: `Quote · ${x.customer}`, sub: `${money(x.amount)} — ${x.status || 'Draft'}`, ts: x.updatedAt || x.date || '', dot: 'warn' }));
    s.finance.forEach((x) => activity.push({ title: `${x.type} · ${x.description || x.category}`, sub: `${money(x.amount)}${x.party ? ' · ' + x.party : ''}`, ts: x.updatedAt || x.date || '', dot: x.type === 'Income' ? 'green' : 'danger' }));
    s.followups.forEach((x) => activity.push({ title: `Follow-up · ${x.customer}`, sub: `${x.reason || 'Call'} — ${x.status || 'Pending'}`, ts: x.updatedAt || x.due || '', dot: isOverdue(x.due, x.status) ? 'danger' : 'warn' }));
    activity.sort((a, b) => (Date.parse(b.ts) || 0) - (Date.parse(a.ts) || 0));
    const recent = activity.slice(0, 6);

    const backupReminder = DB.totalCount() >= 3 && !DB.isCloudSignedIn() && !DB.meta.lastBackupAt;

    return `
      <div class="brand-banner">
        <div class="brand-banner-left">
          <div class="banner-logo-ring"><img src="./logo.png" alt="Unicorn System Solutions logo"></div>
          <div class="brand-banner-copy">
            <h2>Unicorn System Solutions</h2>
            <p>Marketing &amp; Operations Workspace · ${esc(fmtDate(todayStr))}</p>
            <div class="service-chips">
              ${['CCTV', 'Automation', 'Networking', 'Solar', 'Security systems'].map((svc) => {
                const target = svc === 'CCTV' ? 'CCTV installation' : svc === 'Automation' ? 'Home automation' : svc;
                return `<button class="service-chip" type="button" data-action="filter-service" data-service="${esc(target)}">${esc(svc)}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
        <div class="brand-banner-actions">
          <button class="btn accent" type="button" data-action="add" data-col="jobs">+ New Job</button>
          ${!isStandaloneMode() ? `<button class="btn outline-light" type="button" onclick="go('install')">Install App</button>` : ''}
        </div>
      </div>

      <div class="grid stats">
        ${statCard('Money received', money(inc), `Net cash flow: ${money(net)}`, '<path d="M12 3v18M17 7.5C17 5.5 14.8 4 12 4S7 5.5 7 7.5 9.2 11 12 11s5 1.5 5 3.5S14.8 18 12 18s-5-1.5-5-3.5"/>', 'accent-bar')}
        ${statCard('Expenses', money(out), `${s.finance.filter((x) => x.type === 'Expense').length} expense ${s.finance.filter((x) => x.type === 'Expense').length === 1 ? 'entry' : 'entries'}`, '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>')}
        ${statCard('Open job balance', money(due), `${jobsWithBalance} jobs awaiting payment`, '<path d="M4 7h16M4 12h10M4 17h7"/>', due > 0 ? 'warn-bar' : '')}
        ${statCard('Active jobs', String(activeJobs), `${s.jobs.length} total recorded`, '<path d="M4 19V5m0 14h16M8 15l3-4 3 2 5-7"/>')}
      </div>

      ${backupReminder ? `<div class="notice warn" style="margin:0 0 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <span><b>Tip:</b> Your records are currently saved only inside this browser. Download a backup or turn on Cloud Sync anytime.</span>
        <button class="btn small secondary" type="button" onclick="go('data')">Open Data &amp; Sync</button>
      </div>` : ''}

      <div class="grid two-col">
        <section class="panel">
          <div class="panel-head"><h2>Work overview</h2><span>${s.jobs.length} total jobs</span></div>
          <div class="bar-list">
            ${barRow('Jobs in progress', activeJobs, s.jobs.length)}
            ${barRow('Quotes awaiting reply', pendingQuotes, s.quotations.length, 'warn')}
            ${barRow('Low stock items', lowStock, s.stock.length, lowStock ? 'danger' : 'green')}
            ${barRow('Overdue follow-ups', overdueFollowups, Math.max(pendingFollowups, 1), overdueFollowups ? 'danger' : 'green')}
          </div>
          <div class="notice info">
            Keep job payments updated or tap <b>Pay</b> on any job to automatically record customer income in <b>Money &amp; expenses</b>.
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Quick add</h2><span>Tap to create</span></div>
          <div class="quick">
            <button type="button" data-action="add" data-col="jobs"><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M12 10v6m-3-3h6"/></svg>Job / project</button>
            <button type="button" data-action="add" data-col="quotations"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6z"/><path d="M12 11v6m-3-3h6"/></svg>Quotation</button>
            <button type="button" data-action="add" data-col="finance"><svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 9v6m-3-3h6"/></svg>Money entry</button>
            <button type="button" data-action="add" data-col="stock"><svg viewBox="0 0 24 24"><path d="m3 7 9-4 9 4v10l-9 4-9-4z"/><path d="M12 11v6m-3-3h6"/></svg>Stock item</button>
            <button type="button" data-action="add" data-col="travel"><svg viewBox="0 0 24 24"><path d="M3 16 5 9h14l2 7v4H3z"/><path d="M12 11v4"/></svg>Travel plan</button>
            <button type="button" data-action="add" data-col="followups"><svg viewBox="0 0 24 24"><path d="M4 4h16v12H8l-4 3z"/><path d="M12 8v5m-2.5-2.5h5"/></svg>Follow-up</button>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Recent activity</h2><span>Latest updates</span></div>
          <div class="activity">
            ${recent.length
              ? recent.map((x) => `<div class="activity-item">
                  <div class="dot ${x.dot}"></div>
                  <div class="activity-copy"><b>${esc(x.title)}</b><small>${esc(x.sub)} · ${esc(fmtDateTime(x.ts))}</small></div>
                </div>`).join('')
              : '<div class="empty"><strong>No records yet</strong>Tap any button under Quick add to get started.</div>'}
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Attention needed</h2><span>Action queue</span></div>
          <div class="activity">
            ${attentionRow('Overdue follow-ups', overdueFollowups, 'followups', 'due', overdueFollowups ? 'danger' : '')}
            ${attentionRow('Follow-ups due today', dueTodayFollowups, 'followups', 'due', dueTodayFollowups ? 'warn' : '')}
            ${attentionRow('Quotations awaiting decision', pendingQuotes, 'quotations', '', pendingQuotes ? 'warn' : '')}
            ${attentionRow('Low stock items', lowStock, 'stock', 'low', lowStock ? 'danger' : '')}
            ${attentionRow('Jobs with balance due', jobsWithBalance, 'jobs', 'due', jobsWithBalance ? 'warn' : '')}
          </div>
        </section>
      </div>
    `;
  }

  function attentionRow(label, count, target, preset, dotClass) {
    return `<div class="activity-item">
      <div class="dot ${dotClass}"></div>
      <div class="activity-copy"><b>${esc(label)}</b><small>${count} record${count === 1 ? '' : 's'}</small></div>
      <button class="btn ghost small" type="button" data-action="jump" data-page="${target}" data-preset="${preset}">View</button>
    </div>`;
  }

  // ===== Collection Filtering & Summaries =====
  function getFilteredRows(k) {
    const c = CONFIGS[k];
    const f = viewFilters[k];
    const q = (f.q || '').trim().toLowerCase();
    return DB.state[k].filter((r) => {
      if (f.status && r[c.filterField] !== f.status) return false;
      if (f.extra && c.extraFilter && r[c.extraFilter.field] !== f.extra) return false;
      if (f.toggle) {
        if (k === 'jobs' && jobBalance(r) <= 0) return false;
        if (k === 'stock' && !isLowStock(r)) return false;
        if (k === 'followups' && (r.status === 'Done' || !r.due || r.due > localTodayStr())) return false;
      }
      if (q) {
        const hay = c.fields.map((fd) => r[fd[0]] ?? '').join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderSummaryStrip(k, rows) {
    if (k === 'jobs') {
      const totalAmt = sum(rows, 'amount');
      const totalPaid = sum(rows, 'paid');
      const bal = rows.reduce((a, r) => a + jobBalance(r), 0);
      return `<div class="summary-strip">
        <div class="mini-stat"><span>Jobs shown</span><b>${rows.length}</b></div>
        <div class="mini-stat"><span>Total project value</span><b>${money(totalAmt)}</b></div>
        <div class="mini-stat good"><span>Received</span><b>${money(totalPaid)}</b></div>
        <div class="mini-stat ${bal > 0 ? 'warn' : 'good'}"><span>Balance due</span><b>${money(bal)}</b></div>
      </div>`;
    }
    if (k === 'quotations') {
      const total = sum(rows, 'amount');
      const approved = sum(rows.filter((x) => x.status === 'Approved'), 'amount');
      const pending = rows.filter((x) => ['Draft', 'Sent', 'Negotiating'].includes(x.status)).length;
      return `<div class="summary-strip">
        <div class="mini-stat"><span>Quotations</span><b>${rows.length}</b></div>
        <div class="mini-stat"><span>Total quoted</span><b>${money(total)}</b></div>
        <div class="mini-stat good"><span>Approved value</span><b>${money(approved)}</b></div>
        <div class="mini-stat warn"><span>Pending reply</span><b>${pending}</b></div>
      </div>`;
    }
    if (k === 'finance') {
      const inc = sum(rows.filter((x) => x.type === 'Income'), 'amount');
      const exp = sum(rows.filter((x) => x.type === 'Expense'), 'amount');
      const net = inc - exp;
      return `<div class="summary-strip">
        <div class="mini-stat good"><span>Total income</span><b>${money(inc)}</b></div>
        <div class="mini-stat danger"><span>Total expenses</span><b>${money(exp)}</b></div>
        <div class="mini-stat ${net >= 0 ? 'good' : 'danger'}"><span>Net balance</span><b>${money(net)}</b></div>
        <div class="mini-stat"><span>Entries</span><b>${rows.length}</b></div>
      </div>`;
    }
    if (k === 'stock') {
      const low = rows.filter(isLowStock).length;
      const value = rows.reduce((a, r) => a + Number(r.quantity || 0) * Number(r.cost || 0), 0);
      return `<div class="summary-strip">
        <div class="mini-stat"><span>Stock items</span><b>${rows.length}</b></div>
        <div class="mini-stat ${low > 0 ? 'danger' : 'good'}"><span>Low stock alerts</span><b>${low}</b></div>
        <div class="mini-stat"><span>Inventory value</span><b>${money(value)}</b></div>
      </div>`;
    }
    if (k === 'workers') {
      const avail = rows.filter((x) => x.status === 'Available').length;
      const assigned = rows.filter((x) => x.status === 'Assigned').length;
      return `<div class="summary-strip">
        <div class="mini-stat"><span>Total workers</span><b>${rows.length}</b></div>
        <div class="mini-stat good"><span>Available</span><b>${avail}</b></div>
        <div class="mini-stat warn"><span>Assigned</span><b>${assigned}</b></div>
      </div>`;
    }
    if (k === 'travel') {
      const km = sum(rows, 'distance');
      const cost = rows.reduce((a, r) => a + Number(r.fuel || 0) + Number(r.other || 0), 0);
      return `<div class="summary-strip">
        <div class="mini-stat"><span>Trips</span><b>${rows.length}</b></div>
        <div class="mini-stat"><span>Total distance</span><b>${km.toLocaleString('en-IN')} km</b></div>
        <div class="mini-stat warn"><span>Total travel cost</span><b>${money(cost)}</b></div>
      </div>`;
    }
    if (k === 'followups') {
      const over = rows.filter((x) => isOverdue(x.due, x.status)).length;
      const todayC = rows.filter((x) => isDueToday(x.due, x.status)).length;
      const pend = rows.filter((x) => x.status === 'Pending').length;
      const done = rows.filter((x) => x.status === 'Done').length;
      return `<div class="summary-strip">
        <div class="mini-stat ${over > 0 ? 'danger' : 'good'}"><span>Overdue</span><b>${over}</b></div>
        <div class="mini-stat warn"><span>Due today</span><b>${todayC}</b></div>
        <div class="mini-stat"><span>Pending</span><b>${pend}</b></div>
        <div class="mini-stat good"><span>Done</span><b>${done}</b></div>
      </div>`;
    }
    return '';
  }

  function renderTablePage(k) {
    const c = CONFIGS[k];
    const f = viewFilters[k];
    const rows = getFilteredRows(k);
    const filterFieldDef = c.fields.find((x) => x[0] === c.filterField);
    const filterOpts = filterFieldDef?.[3]?.options || [];

    return `
      ${pageHead(
        'Business operations',
        c.title,
        c.desc,
        `<button class="btn" type="button" data-action="add" data-col="${k}">+ ${esc(c.addLabel)}</button>`
      )}
      <div id="summaryWrap">${renderSummaryStrip(k, rows)}</div>
      <section class="panel table-panel">
        <div class="panel-head">
          <h2>All ${esc(c.title.toLowerCase())}</h2>
          <span id="rowCount">${rows.length} of ${DB.state[k].length}</span>
        </div>
        <div class="toolbar">
          <input class="field search" id="searchInput" type="search" placeholder="Search ${esc(c.title.toLowerCase())}..." value="${esc(f.q)}">
          <select class="field" id="statusFilter" aria-label="Filter by status">
            <option value="">All ${esc(c.filterField === 'type' ? 'types' : c.filterField === 'category' ? 'categories' : 'statuses')}</option>
            ${filterOpts.map((o) => `<option value="${esc(o)}" ${f.status === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>
          ${c.extraFilter ? `<select class="field" id="extraFilter" aria-label="${esc(c.extraFilter.label)}">
            <option value="">${esc(c.extraFilter.label)}</option>
            ${c.extraFilter.options.map((o) => `<option value="${esc(o)}" ${f.extra === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
          </select>` : ''}
          ${c.toggleFilter ? `<button class="btn small ${f.toggle ? 'accent' : 'secondary'}" id="toggleFilterBtn" type="button">${esc(c.toggleFilter.label)}</button>` : ''}
          <button class="btn secondary small" type="button" data-action="export-csv" data-col="${k}">Export CSV</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                ${c.labels.map((l) => `<th>${esc(l)}</th>`).join('')}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="tbody">${renderTableRows(k, rows)}</tbody>
          </table>
        </div>

        <div class="mobile-cards" id="mobileCards">${renderMobileCards(k, rows)}</div>
      </section>
    `;
  }

  function formatCell(k, r, col) {
    if (col === 'status' || col === 'type') {
      let extra = '';
      if (k === 'followups' && col === 'status' && isOverdue(r.due, r.status)) {
        extra = ' <span class="status danger">OVERDUE</span>';
      } else if (k === 'followups' && col === 'status' && isDueToday(r.due, r.status)) {
        extra = ' <span class="status warn">TODAY</span>';
      }
      return statusBadge(r[col]) + extra;
    }
    if (col === 'customer') {
      const sub = r.site || r.phone || '';
      return `<span class="cell-primary">${esc(r.customer || '—')}</span>${sub ? `<span class="cell-sub">${esc(sub)}</span>` : ''}`;
    }
    if (col === 'name') {
      return `<span class="cell-primary">${esc(r.name || '—')}</span>`;
    }
    if (col === 'item') {
      const low = isLowStock(r);
      return `<span class="cell-primary">${esc(r.item || '—')}</span>${low ? ' <span class="status danger">LOW</span>' : ''}`;
    }
    if (col === 'phone') {
      const p = phoneHref(r.phone);
      return p ? `<a href="${esc(p)}" style="color:var(--brand);font-weight:600;text-decoration:none">${esc(r.phone)}</a>` : '—';
    }
    if (col === 'date' || col === 'valid' || col === 'due') {
      return esc(fmtDate(r[col]));
    }
    if (col === 'balance') {
      const b = jobBalance(r);
      return `<span class="${b > 0 ? 'money-due' : 'money-in'}">${money(b)}</span>`;
    }
    if (col === 'totalCost') {
      return `<b>${money(Number(r.fuel || 0) + Number(r.other || 0))}</b>`;
    }
    if (col === 'amount') {
      if (k === 'finance') {
        return `<span class="${r.type === 'Income' ? 'money-in' : 'money-out'}">${r.type === 'Expense' ? '− ' : '+ '}${money(r.amount)}</span>`;
      }
      return money(r.amount);
    }
    if (['paid', 'cost', 'rate', 'fuel', 'other'].includes(col)) {
      return money(r[col]);
    }
    if (col === 'quantity') {
      return `<div class="qty-control">
        <button type="button" data-action="stock-step" data-id="${esc(r.id)}" data-delta="-1" aria-label="Decrease quantity">−</button>
        <b>${esc(r.quantity || 0)}</b>
        <button type="button" data-action="stock-step" data-id="${esc(r.id)}" data-delta="1" aria-label="Increase quantity">+</button>
      </div>`;
    }
    return esc(r[col] || '—');
  }

  function rowActionButtons(k, r) {
    const id = esc(r.id);
    const btns = [];
    if (k === 'jobs') {
      if (jobBalance(r) > 0) btns.push(`<button class="btn small accent" type="button" data-action="job-pay" data-id="${id}">Pay</button>`);
      if (r.phone) btns.push(`<a class="btn small wa" href="${esc(waHref(r.phone, `Hello ${r.customer || ''}, update regarding your ${r.service || 'work'} from Unicorn System Solutions. Status: ${r.status || 'Scheduled'}. Balance: ${money(jobBalance(r))}.`))}" target="_blank" rel="noopener">WA</a>`);
      btns.push(`<button class="btn small secondary" type="button" data-action="print" data-col="jobs" data-id="${id}">Print</button>`);
    } else if (k === 'quotations') {
      if (r.status !== 'Approved') btns.push(`<button class="btn small accent" type="button" data-action="quote-to-job" data-id="${id}">→ Job</button>`);
      if (r.phone) btns.push(`<a class="btn small wa" href="${esc(waHref(r.phone, `Hello ${r.customer || ''}, here is your quotation from Unicorn System Solutions for ${r.service || 'work'}: ${money(r.amount)}. ${r.valid ? 'Valid until ' + fmtDate(r.valid) + '.' : ''} ${r.notes ? '\nDetails: ' + r.notes : ''}`))}" target="_blank" rel="noopener">WA</a>`);
      btns.push(`<button class="btn small secondary" type="button" data-action="print" data-col="quotations" data-id="${id}">Print</button>`);
    } else if (k === 'followups') {
      if (r.status !== 'Done') btns.push(`<button class="btn small accent" type="button" data-action="mark-done" data-id="${id}">Done</button>`);
      if (r.phone) {
        btns.push(`<a class="btn small secondary" href="${esc(phoneHref(r.phone))}">Call</a>`);
        btns.push(`<a class="btn small wa" href="${esc(waHref(r.phone, `Hello ${r.customer || ''}, this is a friendly follow-up from Unicorn System Solutions regarding ${r.reason || 'your enquiry'}. Please let us know a convenient time to speak.`))}" target="_blank" rel="noopener">WA</a>`);
      }
    } else if (k === 'workers' && r.phone) {
      btns.push(`<a class="btn small secondary" href="${esc(phoneHref(r.phone))}">Call</a>`);
      btns.push(`<a class="btn small wa" href="${esc(waHref(r.phone, `Hi ${r.name || ''}, schedule update from Unicorn System Solutions.`))}" target="_blank" rel="noopener">WA</a>`);
    } else if (k === 'travel' && r.status === 'Planned') {
      btns.push(`<button class="btn small accent" type="button" data-action="travel-done" data-id="${id}">Done</button>`);
    }
    btns.push(`<button class="btn ghost small" type="button" data-action="edit" data-col="${k}" data-id="${id}">Edit</button>`);
    btns.push(`<button class="btn danger-ghost small" type="button" data-action="delete" data-col="${k}" data-id="${id}">Delete</button>`);
    return btns.join('');
  }

  function renderTableRows(k, rows) {
    const c = CONFIGS[k];
    if (!rows.length) {
      const msg = DB.state[k].length ? 'No matching records. Clear your search or filter.' : `No ${c.title.toLowerCase()} yet. Tap "+ ${c.addLabel}" to add your first one.`;
      return `<tr><td colspan="${c.cols.length + 1}" class="empty">${esc(msg)}</td></tr>`;
    }
    return rows.map((r) => {
      const alertRow = (k === 'stock' && isLowStock(r)) || (k === 'followups' && isOverdue(r.due, r.status));
      return `<tr class="${alertRow ? 'row-alert' : ''}">
        ${c.cols.map((col) => `<td>${formatCell(k, r, col)}</td>`).join('')}
        <td><div class="row-actions">${rowActionButtons(k, r)}</div></td>
      </tr>`;
    }).join('');
  }

  function renderMobileCards(k, rows) {
    const c = CONFIGS[k];
    if (!rows.length) {
      const msg = DB.state[k].length ? 'No matching records. Try clearing the search.' : `No ${c.title.toLowerCase()} yet. Tap "+ ${c.addLabel}" above.`;
      return `<div class="empty">${esc(msg)}</div>`;
    }
    return rows.map((r) => {
      const alertCard = (k === 'stock' && isLowStock(r)) || (k === 'followups' && isOverdue(r.due, r.status));
      let title = '';
      let sub = '';
      let right = '';
      let meta = [];

      if (k === 'jobs') {
        title = r.customer || 'Customer';
        sub = [r.service, r.site].filter(Boolean).join(' · ') || 'Project';
        right = statusBadge(r.status);
        meta = [
          ['Date', fmtDate(r.date)],
          ['Assigned', r.worker || '—'],
          ['Project / Paid', `${money(r.amount)} / ${money(r.paid)}`],
          ['Balance', `<span class="${jobBalance(r) > 0 ? 'money-due' : 'money-in'}">${money(jobBalance(r))}</span>`]
        ];
      } else if (k === 'quotations') {
        title = r.customer || 'Customer';
        sub = r.service || 'Quotation';
        right = statusBadge(r.status);
        meta = [
          ['Amount', `<b>${money(r.amount)}</b>`],
          ['Date', fmtDate(r.date)],
          ['Valid until', fmtDate(r.valid)],
          ['Phone', r.phone || '—']
        ];
      } else if (k === 'finance') {
        title = r.description || r.category || r.type;
        sub = [r.category, r.party].filter(Boolean).join(' · ');
        right = `<span class="${r.type === 'Income' ? 'money-in' : 'money-out'}">${r.type === 'Expense' ? '−' : '+'}${money(r.amount)}</span>`;
        meta = [
          ['Type', statusBadge(r.type)],
          ['Date', fmtDate(r.date)],
          ['Method', r.method || '—'],
          ['Party', r.party || '—']
        ];
      } else if (k === 'stock') {
        title = r.item || 'Stock item';
        sub = r.category || 'Material';
        right = isLowStock(r) ? '<span class="status danger">LOW STOCK</span>' : '<span class="status good">OK</span>';
        meta = [
          ['Quantity', `${formatCell('stock', r, 'quantity')} ${esc(r.unit || '')}`],
          ['Reorder at', esc(r.reorder || 0)],
          ['Unit cost', money(r.cost)],
          ['Supplier', r.supplier || '—']
        ];
      } else if (k === 'workers') {
        title = r.name || 'Worker';
        sub = r.role || 'Technician';
        right = statusBadge(r.status);
        meta = [
          ['Phone', r.phone || '—'],
          ['Daily rate', money(r.rate)]
        ];
      } else if (k === 'travel') {
        title = r.route || r.jobs || 'Trip';
        sub = r.vehicle || 'Site visit';
        right = statusBadge(r.status);
        meta = [
          ['Date', fmtDate(r.date)],
          ['Distance', `${r.distance || 0} km`],
          ['Fuel / Other', `${money(r.fuel)} / ${money(r.other)}`],
          ['Total cost', money(Number(r.fuel || 0) + Number(r.other || 0))]
        ];
      } else if (k === 'followups') {
        title = r.customer || 'Customer';
        sub = r.reason || 'Follow-up';
        right = formatCell('followups', r, 'status');
        meta = [
          ['Due date', fmtDate(r.due)],
          ['Assigned', r.assigned || '—'],
          ['Phone', r.phone || '—'],
          ['Notes', r.notes ? esc(r.notes.slice(0, 48)) : '—']
        ];
      }

      return `<article class="m-card ${alertCard ? 'alert' : ''}">
        <div class="m-card-top">
          <div>
            <div class="m-card-title">${esc(title)}</div>
            <div class="m-card-sub">${esc(sub)}</div>
          </div>
          <div>${right}</div>
        </div>
        <div class="m-card-meta">
          ${meta.map(([lbl, val]) => `<div class="m-meta-item"><span>${esc(lbl)}</span><b>${val}</b></div>`).join('')}
        </div>
        <div class="m-card-actions">${rowActionButtons(k, r)}</div>
      </article>`;
    }).join('');
  }

  function refreshCurrentTable() {
    if (!CONFIGS[current]) return;
    const rows = getFilteredRows(current);
    const tbody = document.getElementById('tbody');
    const cards = document.getElementById('mobileCards');
    const count = document.getElementById('rowCount');
    const sumWrap = document.getElementById('summaryWrap');
    if (tbody) tbody.innerHTML = renderTableRows(current, rows);
    if (cards) cards.innerHTML = renderMobileCards(current, rows);
    if (count) count.textContent = `${rows.length} of ${DB.state[current].length}`;
    if (sumWrap) sumWrap.innerHTML = renderSummaryStrip(current, rows);
  }

  function bindTableControls() {
    const s = document.getElementById('searchInput');
    const st = document.getElementById('statusFilter');
    const ex = document.getElementById('extraFilter');
    const tg = document.getElementById('toggleFilterBtn');
    if (s) {
      s.addEventListener('input', () => {
        viewFilters[current].q = s.value;
        refreshCurrentTable();
      });
    }
    if (st) {
      st.addEventListener('change', () => {
        viewFilters[current].status = st.value;
        refreshCurrentTable();
      });
    }
    if (ex) {
      ex.addEventListener('change', () => {
        viewFilters[current].extra = ex.value;
        refreshCurrentTable();
      });
    }
    if (tg) {
      tg.addEventListener('click', () => {
        viewFilters[current].toggle = !viewFilters[current].toggle;
        tg.classList.toggle('accent', viewFilters[current].toggle);
        tg.classList.toggle('secondary', !viewFilters[current].toggle);
        refreshCurrentTable();
      });
    }
  }

  // ===== Data & Sync Page (Answers "where is the database stored?") =====
  async function loadStorageInfoAndRender() {
    storageInfoCache = await DB.getStorageInfo();
    if (current === 'data') {
      const container = document.getElementById('content');
      container.innerHTML = renderDataPageHTML(storageInfoCache);
      bindDataPageEvents();
    }
  }

  function renderDataPageHTML(info) {
    const quotaText = info.quota ? `${fmtBytes(info.usage || 0)} used of ${fmtBytes(info.quota)}` : `${fmtBytes(info.sizeBytes)} JSON data`;
    const isCloud = DB.isCloudSignedIn();
    const isConf = DB.isCloudConfigured();

    return `
      ${pageHead(
        'Database & backups',
        'Data & Sync',
        'See exactly where your business database is stored, download backups, or connect optional multi-device cloud sync.'
      )}

      <div class="storage-hero">
        <section class="panel">
          <div class="panel-head">
            <h2>Where is your database stored right now?</h2>
            <span class="status ${isCloud ? 'good' : 'warn'}">${isCloud ? 'Cloud + Local' : 'Local Only'}</span>
          </div>
          <p style="margin:0;color:var(--ink-soft);font-size:13px;line-height:1.55">
            ${isCloud
              ? `Your records are safely stored <b>offline on this device (${esc(info.engine)})</b> AND synced to your private <b>Supabase PostgreSQL cloud database</b> (<span class="code-chip">${esc(info.cloudEmail || 'signed in')}</span>). Phone and computer stay in sync automatically.`
              : `Your records are stored <b>only inside this browser on this device</b> using <span class="code-chip">${esc(info.engine)}</span> (database <span class="code-chip">${esc(info.dbName)}</span>). There is <b>no external server</b> storing your data unless you connect Cloud Sync below.`}
          </p>
          ${info.migratedFromLegacy ? `<div class="notice good">Migrated <b>${info.migratedCount}</b> existing record(s) automatically from your old browser storage (<span class="code-chip">unicorn_ops_v1</span>).</div>` : ''}
          ${!isCloud ? `<div class="notice warn"><b>Important:</b> Clearing browser data or uninstalling the browser will delete local-only data. Your phone and computer have separate databases unless you use <b>Backup / Restore</b> or connect <b>Cloud Sync</b> below.</div>` : ''}
          <div class="kv-grid">
            <div class="kv-box"><span>Storage engine</span><b>${esc(info.engine)}</b></div>
            <div class="kv-box"><span>Website origin</span><b>${esc(info.origin)}</b></div>
            <div class="kv-box"><span>Total records</span><b>${info.totalRecords} records (${fmtBytes(info.sizeBytes)})</b></div>
            <div class="kv-box"><span>Browser storage quota</span><b>${esc(quotaText)}</b></div>
            <div class="kv-box"><span>Last saved</span><b>${esc(fmtDateTime(info.lastSavedAt))}</b></div>
            <div class="kv-box"><span>Last JSON backup</span><b>${esc(fmtDateTime(info.lastBackupAt))}</b></div>
          </div>
          <div class="action-stack">
            <button class="btn small secondary" type="button" id="persistBtn">
              ${info.persisted ? 'Persistent storage enabled' : 'Protect from auto-cleanup'}
            </button>
          </div>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Backup &amp; Restore</h2><span>Move between devices</span></div>
          <p style="margin:0;color:var(--muted);font-size:12.5px">Save a complete JSON backup file to your phone, Google Drive, or WhatsApp anytime. Restore merges safely or replaces everything.</p>
          <div class="action-stack">
            <button class="btn" type="button" id="backupDownloadBtn">Download JSON backup</button>
            <button class="btn secondary" type="button" id="backupImportBtn">Restore JSON backup</button>
            <input type="file" id="backupFileInput" accept=".json,application/json" class="hidden">
            <button class="btn secondary" type="button" id="exportAllCsvBtn">Export all CSVs</button>
          </div>
          <div class="notice" style="margin-top:16px">
            <b>Records by module:</b><br>
            Jobs: ${info.counts.jobs} · Quotes: ${info.counts.quotations} · Money: ${info.counts.finance} · Stock: ${info.counts.stock} · Workers: ${info.counts.workers} · Travel: ${info.counts.travel} · Follow-ups: ${info.counts.followups}
          </div>
          <div class="action-stack" style="margin-top:14px">
            <button class="btn ghost small" type="button" id="loadDemoBtn">Load sample demo data</button>
          </div>
        </section>
      </div>

      <section class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <h2>Optional Cloud Database Sync (Phone + PC live sync)</h2>
          <span class="status ${isCloud ? 'good' : 'info'}">${isCloud ? 'Connected' : 'Optional · Free tier'}</span>
        </div>
        <p style="margin:0 0 12px;color:var(--ink-soft);font-size:12.5px;line-height:1.5">
          Want your mobile app and office computer to share the exact same live database? Connect a free <b>Supabase PostgreSQL</b> project. Run <span class="code-chip">supabase-schema.sql</span> once in Supabase SQL Editor, then enter your Project URL &amp; Anon Key below. (Your password is never stored.)
        </p>

        ${DB.meta.lastSyncError ? `<div class="notice warn" style="margin:0 0 12px"><b>Sync status:</b> ${esc(DB.meta.lastSyncError)}</div>` : ''}

        ${isCloud ? `
          <div class="kv-grid" style="margin-bottom:14px">
            <div class="kv-box"><span>Signed in as</span><b>${esc(info.cloudEmail)}</b></div>
            <div class="kv-box"><span>Last synced</span><b>${esc(fmtDateTime(info.lastSyncedAt))}</b></div>
          </div>
          <div class="action-stack">
            <button class="btn accent" type="button" id="syncNowBtn">${isSyncing ? 'Syncing...' : 'Sync now'}</button>
            <button class="btn secondary" type="button" id="cloudSignOutBtn">Sign out</button>
          </div>
        ` : `
          <form id="cloudConfigForm" class="form-grid">
            <div class="form-group">
              <label for="sbUrl">Supabase Project URL</label>
              <input class="field" id="sbUrl" type="url" placeholder="https://xyzcompany.supabase.co" value="${esc(DB.meta.cloud.url)}" required>
            </div>
            <div class="form-group">
              <label for="sbKey">Supabase Anon (Public) Key</label>
              <input class="field" id="sbKey" type="text" placeholder="eyJhbGciOi..." value="${esc(DB.meta.cloud.anonKey)}" required>
            </div>
            <div class="form-group">
              <label for="sbEmail">Owner email</label>
              <input class="field" id="sbEmail" type="email" placeholder="owner@unicorn.com" value="${esc(DB.meta.cloud.userEmail)}" required>
            </div>
            <div class="form-group">
              <label for="sbPass">Password</label>
              <input class="field" id="sbPass" type="password" placeholder="At least 6 characters" minlength="6" required>
            </div>
            <div class="form-group full" style="display:flex;flex-wrap:wrap;gap:8px;flex-direction:row;align-items:center">
              <button class="btn" type="submit" data-mode="signin">Sign in &amp; Sync</button>
              <button class="btn secondary" type="submit" data-mode="signup">Create account</button>
              ${isConf ? `<button class="btn ghost small" type="button" id="clearCloudCfgBtn">Clear saved URL/key</button>` : ''}
            </div>
          </form>
        `}
      </section>

      <section class="panel danger-zone">
        <div class="panel-head"><h2 style="color:var(--danger)">Danger zone</h2><span>Irreversible</span></div>
        <p style="margin:0;font-size:12.5px;color:var(--ink-soft)">Clear all records stored on this device. Always download a JSON backup first.</p>
        <div class="action-stack">
          <button class="btn danger small" type="button" id="clearAllBtn">Clear all local records</button>
        </div>
      </section>
    `;
  }

  function renderDataPage() {
    const quickInfo = {
      engine: DB.engine,
      dbName: DB.engine === 'IndexedDB' ? DB.DB_NAME : DB.FALLBACK_KEY,
      origin: location.protocol === 'file:' ? 'Local file (file://)' : location.origin,
      counts: Object.fromEntries(DB.COLLECTIONS.map((k) => [k, DB.state[k].length])),
      totalRecords: DB.totalCount(),
      sizeBytes: new Blob([JSON.stringify(DB.state)]).size,
      quota: null,
      usage: null,
      persisted: null,
      migratedFromLegacy: DB.meta.migratedFromLegacy,
      migratedCount: DB.meta.migratedCount,
      lastSavedAt: DB.meta.lastSavedAt,
      lastBackupAt: DB.meta.lastBackupAt,
      lastSyncedAt: DB.meta.lastSyncedAt,
      cloudEmail: DB.meta.cloud.userEmail
    };
    setTimeout(loadStorageInfoAndRender, 20);
    return renderDataPageHTML(storageInfoCache || quickInfo);
  }

  function bindDataPageEvents() {
    const persistBtn = document.getElementById('persistBtn');
    if (persistBtn) {
      persistBtn.onclick = async () => {
        const ok = await DB.requestPersistence();
        toast(ok ? 'Browser granted persistent storage.' : 'Browser did not grant persistence (normal on localhost/iOS). Back up regularly!', { type: ok ? 'good' : '' });
        loadStorageInfoAndRender();
      };
    }

    const dlBtn = document.getElementById('backupDownloadBtn');
    if (dlBtn) {
      dlBtn.onclick = () => {
        const backup = DB.exportBackupObject();
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `unicorn-backup-${localTodayStr()}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        toast('JSON backup downloaded.', { type: 'good' });
        loadStorageInfoAndRender();
      };
    }

    const impBtn = document.getElementById('backupImportBtn');
    const fileInput = document.getElementById('backupFileInput');
    if (impBtn && fileInput) {
      impBtn.onclick = () => fileInput.click();
      fileInput.onchange = async () => {
        const file = fileInput.files?.[0];
        fileInput.value = '';
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const payload = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
          const totalInFile = DB.COLLECTIONS.reduce((a, k) => a + (Array.isArray(payload[k]) ? payload[k].length : 0), 0);
          openActionModal(
            'Restore JSON backup',
            `${file.name} contains ${totalInFile} record(s).`,
            `<p style="margin:0 0 14px;font-size:13px;color:var(--ink-soft)">Choose how you want to import this backup:</p>
             <div class="action-stack" style="justify-content:flex-end">
               <button class="btn secondary" type="button" id="restoreMergeBtn">Merge with existing</button>
               <button class="btn danger" type="button" id="restoreReplaceBtn">Replace everything</button>
             </div>`
          );
          document.getElementById('restoreMergeBtn').onclick = async () => {
            const res = await DB.importBackupObject(parsed, 'merge');
            closeActionModal();
            updateBadgesAndStatus();
            scheduleAutoSync();
            toast(`Merged backup (${res.totalRecords} total records).`, { type: 'good' });
            loadStorageInfoAndRender();
          };
          document.getElementById('restoreReplaceBtn').onclick = async () => {
            const res = await DB.importBackupObject(parsed, 'replace');
            closeActionModal();
            updateBadgesAndStatus();
            scheduleAutoSync();
            toast(`Replaced database (${res.totalRecords} records).`, { type: 'good' });
            loadStorageInfoAndRender();
          };
        } catch (err) {
          toast(err.message || 'Could not read backup file.', { type: 'error' });
        }
      };
    }

    const csvAllBtn = document.getElementById('exportAllCsvBtn');
    if (csvAllBtn) {
      csvAllBtn.onclick = () => {
        DB.COLLECTIONS.forEach((k, idx) => {
          setTimeout(() => {
            DB.downloadCSV(`unicorn-${k}-${localTodayStr()}.csv`, DB.state[k], CONFIGS[k].fields.map((f) => [f[0], f[1]]));
          }, idx * 180);
        });
        toast('Exporting all 7 CSV files...', { type: 'good' });
      };
    }

    const demoBtn = document.getElementById('loadDemoBtn');
    if (demoBtn) {
      demoBtn.onclick = () => {
        openActionModal(
          'Load sample demo data?',
          'Adds realistic Unicorn System Solutions example entries so you can test every feature.',
          `<div class="modal-actions" style="border-top:0;padding-top:6px;margin-top:8px">
             <button class="btn secondary" type="button" onclick="closeActionModal()">Cancel</button>
             <button class="btn" type="button" id="confirmDemoBtn">Add sample data</button>
           </div>`
        );
        document.getElementById('confirmDemoBtn').onclick = () => {
          loadSampleDemoData();
          closeActionModal();
          updateBadgesAndStatus();
          scheduleAutoSync();
          toast('Sample demo records added!', { type: 'good' });
          loadStorageInfoAndRender();
        };
      };
    }

    const syncNowBtn = document.getElementById('syncNowBtn');
    if (syncNowBtn) syncNowBtn.onclick = () => runCloudSync(false);

    const signOutBtn = document.getElementById('cloudSignOutBtn');
    if (signOutBtn) {
      signOutBtn.onclick = async () => {
        await DB.cloudSignOut();
        updateBadgesAndStatus();
        toast('Signed out. Local records remain safe on this device.');
        loadStorageInfoAndRender();
      };
    }

    const clearCfgBtn = document.getElementById('clearCloudCfgBtn');
    if (clearCfgBtn) {
      clearCfgBtn.onclick = async () => {
        await DB.saveCloudConfig('', '');
        loadStorageInfoAndRender();
      };
    }

    const cloudForm = document.getElementById('cloudConfigForm');
    if (cloudForm) {
      cloudForm.onsubmit = async (e) => {
        e.preventDefault();
        const mode = e.submitter?.dataset.mode || 'signin';
        const url = document.getElementById('sbUrl').value.trim();
        const key = document.getElementById('sbKey').value.trim();
        const email = document.getElementById('sbEmail').value.trim();
        const pass = document.getElementById('sbPass').value;
        try {
          await DB.saveCloudConfig(url, key);
          if (mode === 'signup') {
            const res = await DB.cloudSignUp(email, pass);
            toast(res.message, { type: 'good' });
            if (res.signedIn) await runCloudSync(false);
          } else {
            await DB.cloudSignIn(email, pass);
            toast('Signed in! Syncing records...', { type: 'good' });
            await runCloudSync(false);
          }
          updateBadgesAndStatus();
          loadStorageInfoAndRender();
        } catch (err) {
          toast(err.message || 'Cloud connection failed.', { type: 'error' });
        }
      };
    }

    const clearAllBtn = document.getElementById('clearAllBtn');
    if (clearAllBtn) {
      clearAllBtn.onclick = () => {
        openActionModal(
          'Clear all local records?',
          'Type DELETE below to erase all records on this device.',
          `<div class="form-group" style="margin-bottom:12px">
             <label for="confirmDeleteWord">Confirmation</label>
             <input class="field" id="confirmDeleteWord" placeholder="Type DELETE">
           </div>
           <div class="modal-actions">
             <button class="btn secondary" type="button" onclick="closeActionModal()">Cancel</button>
             <button class="btn danger" type="button" id="confirmClearAllBtn">Erase all</button>
           </div>`
        );
        document.getElementById('confirmClearAllBtn').onclick = async () => {
          if (document.getElementById('confirmDeleteWord').value.trim() !== 'DELETE') {
            toast('Type DELETE exactly to confirm.', { type: 'error' });
            return;
          }
          await DB.clearAllData();
          closeActionModal();
          updateBadgesAndStatus();
          scheduleAutoSync();
          toast('All local records cleared.');
          loadStorageInfoAndRender();
        };
      };
    }
  }

  function loadSampleDemoData() {
    const t = localTodayStr();
    DB.add('workers', { name: 'Suresh Nair', phone: '9847011223', role: 'Lead CCTV Technician', rate: '900', status: 'Assigned', notes: 'IP cameras & NVR setup' });
    DB.add('workers', { name: 'Arun Das', phone: '9847099881', role: 'Solar & Automation Tech', rate: '850', status: 'Available', notes: 'Gate motors & solar wiring' });
    DB.add('jobs', { customer: 'Green Valley Residency', phone: '9447123456', site: 'Edappally, Kochi', service: 'CCTV installation', date: t, worker: 'Suresh Nair', status: 'In progress', amount: '48000', paid: '25000', notes: '8x 4MP IP cameras + 1TB HDD' });
    DB.add('jobs', { customer: 'Mehta Villa', phone: '9895123456', site: 'Kakkanad', service: 'Home automation', date: t, worker: 'Arun Das', status: 'Scheduled', amount: '65000', paid: '20000', notes: 'Smart switches + main gate automation' });
    DB.add('quotations', { customer: 'City Mart Supermarket', phone: '9745001122', date: t, valid: t, service: 'Security systems', amount: '92000', status: 'Sent', notes: '16ch NVR + alarm sensors + 1yr service' });
    DB.add('finance', { date: t, type: 'Income', category: 'Customer payment', description: 'Advance — Green Valley CCTV', party: 'Green Valley Residency', amount: '25000', method: 'UPI', notes: 'Sample entry' });
    DB.add('finance', { date: t, type: 'Expense', category: 'Material purchase', description: 'Cat6 cable & PoE switch', party: 'Tech Distributors', amount: '11500', method: 'Bank transfer', notes: 'Sample entry' });
    DB.add('stock', { item: '4MP IP Dome Camera', category: 'Camera', quantity: '3', unit: 'pcs', reorder: '5', cost: '2400', supplier: 'Tech Distributors', notes: 'Reorder soon' });
    DB.add('stock', { item: 'Cat6 Outdoor Cable', category: 'Cable', quantity: '2', unit: 'box', reorder: '1', cost: '3800', supplier: 'Apex Networks', notes: '305m per box' });
    DB.add('travel', { date: t, vehicle: 'Pickup / Suresh', route: 'Office → Edappally → Kakkanad', jobs: 'Green Valley, Mehta Villa', distance: '34', fuel: '350', other: '60', status: 'Planned', notes: 'Carry ladder and crimper' });
    DB.add('followups', { customer: 'City Mart Supermarket', phone: '9745001122', reason: 'Quotation decision', due: t, assigned: 'Owner', status: 'Pending', notes: 'Confirm brand preference' });
  }

  // ===== Install Mobile App Page =====
  function isInAppBrowser() {
    const ua = navigator.userAgent || '';
    return /WhatsApp|FBAN|FBAV|Instagram|Line\/|Telegram|wv\)/i.test(ua);
  }

  function renderInstallPage() {
    const installed = isStandaloneMode();
    const isFile = location.protocol === 'file:' || location.protocol === 'content:';
    const isInsecureHttp = location.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(location.hostname);
    const inApp = isInAppBrowser();
    const liveUrl = (isFile || isInsecureHttp) ? (isFile ? 'https://your-published-url.netlify.app/' : location.href) : (location.origin + location.pathname.replace(/index\.html$/i, ''));

    return `
      ${pageHead(
        'Mobile shortcut app',
        'Install Unicorn App',
        'Install a simple home-screen app icon connected directly to this live website — no Play Store needed.'
      )}

      <div class="install-hero">
        <div class="phone-icon-preview">
          <div class="phone-app-tile"><img src="./logo.png" alt="Unicorn Ops mobile app icon"></div>
          <span>Unicorn Ops</span>
        </div>
        <div>
          <h2>${installed ? 'Installed on this device!' : 'Get Unicorn Ops on your phone'}</h2>
          <p>
            ${installed
              ? 'You are already running Unicorn System Solutions as an installed app connected to your live website URL. Updates happen automatically whenever the website updates.'
              : 'This works like a lightweight mobile shortcut app: one tap opens full-screen without browser bars, connects live to this website URL, and works even with weak signal.'}
          </p>
          <div class="action-stack">
            ${!installed && deferredInstallPrompt ? `<button class="btn accent" type="button" onclick="triggerInstall()">Install App Now</button>` : ''}
            ${!installed && !deferredInstallPrompt && !isFile ? `<button class="btn" type="button" onclick="triggerInstall()">Show Install Steps</button>` : ''}
            <button class="btn secondary" type="button" id="copyAppUrlBtn">Copy Website Link</button>
            <a class="btn wa" href="${esc(waHref('', `Unicorn System Solutions App link: ${liveUrl}`))}" target="_blank" rel="noopener">Share Link on WhatsApp</a>
          </div>
          ${isFile ? `<div class="notice warn"><b>Publish first to enable mobile install:</b> You are opening this file directly (<span class="code-chip">${esc(location.protocol)}</span>). Android cannot install local HTML files — upload this folder to a free HTTPS host like Netlify Drop, Vercel, or Cloudflare Pages first.</div>` : ''}
          ${isInsecureHttp ? `<div class="notice warn"><b>HTTPS required for Android install:</b> You are on <span class="code-chip">http://</span>. Publish to an <span class="code-chip">https://</span> URL (like Netlify Drop or Vercel) so Android Chrome allows installing the app.</div>` : ''}
          ${inApp ? `<div class="notice warn"><b>Open in Google Chrome:</b> You opened this link inside an in-app browser (WhatsApp/Instagram/viewer). Tap the <b>⋮</b> menu at the top right and select <b>Open in Chrome</b>, then install from Chrome!</div>` : ''}
        </div>
      </div>

      <div class="grid two-col">
        <section class="panel">
          <div class="panel-head"><h2>Android (Chrome / Edge)</h2><span class="status good">1-Tap Install</span></div>
          <ol class="step-list">
            <li><span class="step-num">1</span><span>Open your published website link in <b>Google Chrome</b> on your Android phone.</span></li>
            <li><span class="step-num">2</span><span>Tap <b>Install App Now</b> above, or tap the <b>⋮ (three dots)</b> menu at top-right.</span></li>
            <li><span class="step-num">3</span><span>Choose <b>Add to Home screen</b> → <b>Install app</b> (or <b>Create shortcut</b> if install is blocked). Also make sure you are <b>not</b> in Incognito mode or inside WhatsApp's built-in browser!</span></li>
          </ol>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>iPhone / iPad (Safari)</h2><span class="status info">Home Screen</span></div>
          <ol class="step-list">
            <li><span class="step-num">1</span><span>Open your published website link in <b>Safari</b> on iPhone or iPad.</span></li>
            <li><span class="step-num">2</span><span>Tap the <b>Share</b> button (square with upward arrow) at the bottom of Safari.</span></li>
            <li><span class="step-num">3</span><span>Scroll down and tap <b>Add to Home Screen</b> → <b>Add</b>. It opens full-screen like a native app!</span></li>
          </ol>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Connected Website Link</h2><span>Auto-updates</span></div>
          <p style="margin:0;color:var(--muted);font-size:12.5px">The installed shortcut app connects straight to this address:</p>
          <div class="url-box">
            <code>${esc(liveUrl)}</code>
          </div>
          <div class="notice">Long-pressing the installed Unicorn icon on Android shows quick shortcuts: <b>Add Job</b>, <b>Quotation</b>, <b>Money Entry</b>, and <b>Follow-up</b>.</div>
        </section>

        <section class="panel">
          <div class="panel-head"><h2>Want a shareable Android APK?</h2><span class="status">Optional</span></div>
          <p style="margin:0;color:var(--ink-soft);font-size:12.5px;line-height:1.55">
            After publishing this site to an HTTPS URL (free on Netlify / Vercel / Cloudflare Pages), you can visit <b>pwabuilder.com</b>, paste your live link, and download a signed <b>Android .apk</b> wrapper that opens this exact website URL with the Unicorn logo!
          </p>
        </section>
      </div>
    `;
  }

  function bindInstallPageEvents() {
    const copyBtn = document.getElementById('copyAppUrlBtn');
    if (copyBtn) {
      copyBtn.onclick = async () => {
        const url = location.protocol === 'file:' ? location.href : (location.origin + location.pathname);
        try {
          await navigator.clipboard.writeText(url);
          toast('Website link copied!', { type: 'good' });
        } catch (_) {
          toast('Copy this link from your browser address bar.');
        }
      };
    }
  }

  async function triggerInstall() {
    if (deferredInstallPrompt) {
      try {
        await deferredInstallPrompt.prompt();
        const { outcome } = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        updateBadgesAndStatus();
        if (outcome === 'accepted') toast('Installing Unicorn Ops app!', { type: 'good' });
      } catch (_) {
        deferredInstallPrompt = null;
        go('install');
        toast('Use Chrome menu (⋮) → Add to Home screen → Install or Create shortcut.');
      }
      return;
    }
    go('install');
    if (isIos()) {
      toast('In Safari, tap Share → Add to Home Screen.');
    } else if (isInAppBrowser()) {
      toast('Tap ⋮ → Open in Chrome first, then install.');
    } else if (location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
      toast('Publish over HTTPS first to install on mobile.');
    } else {
      toast('Open Chrome menu (⋮) → Add to Home screen → Install / Create shortcut.');
    }
  }
  window.triggerInstall = triggerInstall;

  // ===== Modals & Forms =====
  function openAdd(k, prefill = {}) {
    editing = { col: k, id: null };
    openRecordForm(k, prefill);
  }

  function openEdit(k, id) {
    const rec = DB.state[k].find((x) => x.id === id);
    if (!rec) return;
    editing = { col: k, id };
    openRecordForm(k, rec);
  }

  function openRecordForm(k, data) {
    const c = CONFIGS[k];
    document.getElementById('modalTitle').textContent = (editing.id ? 'Edit ' : 'Add ') + c.singular;
    document.getElementById('modalSub').textContent = c.title;
    document.getElementById('modalSubmitBtn').textContent = editing.id ? 'Save changes' : 'Save record';

    const workerNames = [...new Set(DB.state.workers.map((w) => w.name).filter(Boolean))];
    const datalistHtml = `<datalist id="workerNamesList">${workerNames.map((n) => `<option value="${esc(n)}"></option>`).join('')}</datalist>`;

    document.getElementById('formFields').innerHTML = c.fields.map((f) => {
      const [name, label, type, opts = {}] = f;
      let val = data[name];
      if (val === undefined || val === null || val === '') {
        if (!editing.id && opts.defaultToday) val = localTodayStr();
        else if (!editing.id && opts.defaultVal !== undefined) val = opts.defaultVal;
        else val = '';
      }
      let ctrl = '';
      if (type === 'select') {
        ctrl = `<select class="field" name="${name}" ${opts.required ? 'required' : ''}>
          <option value="">Select...</option>
          ${opts.options.map((o) => `<option value="${esc(o)}" ${val === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}
        </select>`;
      } else if (type === 'textarea') {
        ctrl = `<textarea class="field" name="${name}" placeholder="${esc(opts.placeholder || '')}">${esc(val)}</textarea>`;
      } else {
        ctrl = `<input class="field" name="${name}" type="${type}" value="${esc(val)}" placeholder="${esc(opts.placeholder || '')}" ${opts.required ? 'required' : ''} ${opts.list ? `list="${opts.list}"` : ''} ${type === 'number' ? 'min="0" step="any"' : ''}>`;
      }
      return `<div class="form-group ${type === 'textarea' ? 'full' : ''}">
        <label>${esc(label)}${opts.required ? ' *' : ''}</label>
        ${ctrl}
      </div>`;
    }).join('') + datalistHtml;

    document.getElementById('modal').classList.add('show');
    setTimeout(() => {
      const first = document.querySelector('#formFields input, #formFields select, #formFields textarea');
      if (first && window.innerWidth > 680) first.focus();
    }, 50);
  }

  function closeModal() {
    document.getElementById('modal').classList.remove('show');
    editing = null;
  }
  window.closeModal = closeModal;

  function openActionModal(title, sub, bodyHtml) {
    document.getElementById('actionModalTitle').textContent = title;
    document.getElementById('actionModalSub').textContent = sub || '';
    document.getElementById('actionModalBody').innerHTML = bodyHtml;
    document.getElementById('actionModal').classList.add('show');
  }

  function closeActionModal() {
    document.getElementById('actionModal').classList.remove('show');
  }
  window.closeActionModal = closeActionModal;

  document.getElementById('recordForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!editing) return;
    const data = {};
    new FormData(e.target).forEach((v, key) => { data[key] = String(v).trim(); });
    const k = editing.col;
    if (editing.id) {
      DB.update(k, editing.id, data);
      toast(`Updated ${CONFIGS[k].singular}.`, { type: 'good' });
    } else {
      DB.add(k, data);
      toast(`Added ${CONFIGS[k].singular}.`, { type: 'good' });
    }
    closeModal();
    updateBadgesAndStatus();
    scheduleAutoSync();
    if (current === k) refreshCurrentTable();
    else render();
  });

  // ===== Quick Actions: Payment, Convert Quote, Delete+Undo, Print =====
  function openPaymentModal(jobId) {
    const job = DB.state.jobs.find((x) => x.id === jobId);
    if (!job) return;
    const bal = jobBalance(job);
    openActionModal(
      'Record job payment',
      `${job.customer} · Balance due: ${money(bal)}`,
      `<form id="payForm">
        <div class="form-grid">
          <div class="form-group">
            <label>Payment amount (₹) *</label>
            <input class="field" name="amount" type="number" min="1" step="any" value="${bal > 0 ? bal : ''}" required>
          </div>
          <div class="form-group">
            <label>Method</label>
            <select class="field" name="method">
              <option>UPI</option><option>Cash</option><option>Bank transfer</option><option>Card</option><option>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label>Date</label>
            <input class="field" name="date" type="date" value="${localTodayStr()}" required>
          </div>
          <div class="form-group" style="justify-content:end">
            <label class="checkbox-row"><input type="checkbox" name="logFinance" checked> Also add to Money &amp; expenses</label>
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn secondary" type="button" onclick="closeActionModal()">Cancel</button>
          <button class="btn accent" type="submit">Save payment</button>
        </div>
      </form>`
    );
    document.getElementById('payForm').onsubmit = (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amt = Number(fd.get('amount') || 0);
      if (amt <= 0) return;
      const newPaid = Number(job.paid || 0) + amt;
      const patch = { paid: String(newPaid) };
      if (Number(job.amount || 0) > 0 && newPaid >= Number(job.amount || 0) && job.status === 'In progress') {
        patch.status = 'Completed';
      }
      DB.update('jobs', jobId, patch);
      if (fd.get('logFinance')) {
        DB.add('finance', {
          date: String(fd.get('date') || localTodayStr()),
          type: 'Income',
          category: 'Customer payment',
          description: `Payment — ${job.service || 'Job'} (${job.customer})`,
          party: job.customer || '',
          amount: String(amt),
          method: String(fd.get('method') || 'UPI'),
          notes: job.site ? `Site: ${job.site}` : ''
        });
      }
      closeActionModal();
      updateBadgesAndStatus();
      scheduleAutoSync();
      refreshCurrentTable();
      toast(`Recorded ${money(amt)} from ${job.customer}!`, { type: 'good' });
    };
  }

  function convertQuoteToJob(quoteId) {
    const q = DB.state.quotations.find((x) => x.id === quoteId);
    if (!q) return;
    DB.update('quotations', quoteId, { status: 'Approved' });
    DB.add('jobs', {
      customer: q.customer || '',
      phone: q.phone || '',
      site: '',
      service: q.service || 'CCTV installation',
      date: localTodayStr(),
      worker: '',
      status: 'Scheduled',
      amount: q.amount || '0',
      paid: '0',
      notes: `Converted from quotation (${fmtDate(q.date)}). ${q.notes || ''}`.trim()
    });
    updateBadgesAndStatus();
    scheduleAutoSync();
    refreshCurrentTable();
    toast('Quotation approved & added to Jobs!', {
      type: 'good',
      actionLabel: 'Open Jobs',
      onAction: () => go('jobs')
    });
  }

  function deleteWithUndo(col, id) {
    const rec = DB.state[col].find((x) => x.id === id);
    if (!rec) return;
    const label = rec.customer || rec.item || rec.name || rec.description || rec.route || CONFIGS[col].singular;
    openActionModal(
      `Delete ${CONFIGS[col].singular}?`,
      `This will remove "${label}". You can undo right after.`,
      `<div class="modal-actions" style="border-top:0;padding-top:6px;margin-top:8px">
         <button class="btn secondary" type="button" onclick="closeActionModal()">Cancel</button>
         <button class="btn danger" type="button" id="confirmDelBtn">Delete</button>
       </div>`
    );
    document.getElementById('confirmDelBtn').onclick = () => {
      const removed = DB.remove(col, id);
      closeActionModal();
      updateBadgesAndStatus();
      scheduleAutoSync();
      refreshCurrentTable();
      if (removed) {
        toast(`Deleted "${label}".`, {
          duration: 6000,
          actionLabel: 'Undo',
          onAction: () => {
            DB.restore(col, removed);
            updateBadgesAndStatus();
            scheduleAutoSync();
            refreshCurrentTable();
            toast('Record restored!', { type: 'good' });
          }
        });
      }
    };
  }

  function printDocument(col, id) {
    const r = DB.state[col].find((x) => x.id === id);
    if (!r) return;
    const printEl = document.getElementById('printArea');
    const isQuote = col === 'quotations';
    const docTitle = isQuote ? 'QUOTATION' : 'JOB SHEET';
    const rows = isQuote
      ? [
          ['Customer Name', r.customer],
          ['Phone', r.phone],
          ['Quotation Date', fmtDate(r.date)],
          ['Valid Until', fmtDate(r.valid)],
          ['Service / Scope', r.service],
          ['Status', r.status],
          ['Details & Terms', r.notes]
        ]
      : [
          ['Customer Name', r.customer],
          ['Phone', r.phone],
          ['Site / Location', r.site],
          ['Service', r.service],
          ['Scheduled Date', fmtDate(r.date)],
          ['Assigned Technician', r.worker],
          ['Status', r.status],
          ['Amount Received', money(r.paid)],
          ['Balance Due', money(jobBalance(r))],
          ['Work Notes', r.notes]
        ];

    printEl.innerHTML = `
      <div class="print-header">
        <div class="print-brand">
          <img src="./logo.png" alt="Unicorn System Solutions">
          <div>
            <h1>UNICORN SYSTEM SOLUTIONS</h1>
            <p>Marketing · CCTV · Automation · Networking · Solar · Security Systems</p>
          </div>
        </div>
        <div class="print-doc-meta">
          <strong>${docTitle}</strong>
          <span>Date: ${esc(fmtDate(localTodayStr()))}</span>
        </div>
      </div>
      <table class="print-table">
        ${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v || '—')}</td></tr>`).join('')}
      </table>
      <div class="print-total">
        ${isQuote ? `Estimated Total: ${money(r.amount)}` : `Project Total: ${money(r.amount)} | Balance: ${money(jobBalance(r))}`}
      </div>
      <div class="print-foot">
        <span>Thank you for choosing Unicorn System Solutions.</span>
        <span>Authorized Signature</span>
      </div>
    `;
    window.print();
  }

  // ===== Global Delegated Click Handler inside #content =====
  document.getElementById('content').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const col = btn.dataset.col;
    const id = btn.dataset.id;

    if (action === 'add' && col) openAdd(col);
    else if (action === 'edit' && col && id) openEdit(col, id);
    else if (action === 'delete' && col && id) deleteWithUndo(col, id);
    else if (action === 'print' && col && id) printDocument(col, id);
    else if (action === 'job-pay' && id) openPaymentModal(id);
    else if (action === 'quote-to-job' && id) convertQuoteToJob(id);
    else if (action === 'mark-done' && id) {
      DB.update('followups', id, { status: 'Done' });
      updateBadgesAndStatus();
      scheduleAutoSync();
      refreshCurrentTable();
      toast('Follow-up marked done!', { type: 'good' });
    } else if (action === 'travel-done' && id) {
      DB.update('travel', id, { status: 'Completed' });
      scheduleAutoSync();
      refreshCurrentTable();
      toast('Trip marked completed!', { type: 'good' });
    } else if (action === 'stock-step' && id) {
      const item = DB.state.stock.find((x) => x.id === id);
      if (!item) return;
      const delta = Number(btn.dataset.delta || 0);
      const next = Math.max(0, Number(item.quantity || 0) + delta);
      DB.update('stock', id, { quantity: String(next) });
      scheduleAutoSync();
      refreshCurrentTable();
    } else if (action === 'export-csv' && col) {
      const rows = getFilteredRows(col);
      DB.downloadCSV(`unicorn-${col}-${localTodayStr()}.csv`, rows, CONFIGS[col].fields.map((f) => [f[0], f[1]]));
      toast(`Exported ${rows.length} row(s) to CSV.`, { type: 'good' });
    } else if (action === 'filter-service') {
      viewFilters.jobs = { q: '', status: '', extra: btn.dataset.service || '', toggle: false };
      go('jobs');
    } else if (action === 'jump') {
      const page = btn.dataset.page;
      const preset = btn.dataset.preset;
      if (CONFIGS[page]) {
        viewFilters[page] = { q: '', status: '', extra: '', toggle: Boolean(preset) };
      }
      go(page);
    }
  });

  // ===== Render Switch =====
  function render() {
    const content = document.getElementById('content');
    if (current === 'dashboard') {
      content.innerHTML = renderDashboard();
    } else if (current === 'data') {
      content.innerHTML = renderDataPage();
      bindDataPageEvents();
    } else if (current === 'install') {
      content.innerHTML = renderInstallPage();
      bindInstallPageEvents();
    } else if (CONFIGS[current]) {
      content.innerHTML = renderTablePage(current);
      bindTableControls();
    }
    updateBadgesAndStatus();
  }

  // ===== PWA Install & Service Worker =====
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateBadgesAndStatus();
    if (current === 'install') render();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateBadgesAndStatus();
    toast('Unicorn Ops installed on your device!', { type: 'good' });
    if (current === 'install') render();
  });

  function applyAppUpdate() {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    } else {
      window.location.reload();
    }
  }
  window.applyAppUpdate = applyAppUpdate;

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    const isLocalhost = ['localhost', '127.0.0.1'].includes(location.hostname);
    if (location.protocol !== 'https:' && !isLocalhost) return;

    navigator.serviceWorker.register('./sw.js').then((reg) => {
      if (reg.waiting) {
        waitingWorker = reg.waiting;
        document.getElementById('updateBanner').classList.remove('hidden');
      }
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            waitingWorker = nw;
            document.getElementById('updateBanner').classList.remove('hidden');
          }
        });
      });
    }).catch(() => {});

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  }

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      closeActionModal();
      closeMoreMenu();
    }
  });

  window.addEventListener('online', () => {
    updateBadgesAndStatus();
    if (DB.isCloudSignedIn()) runCloudSync(true);
  });
  window.addEventListener('offline', () => updateBadgesAndStatus());

  // ===== Boot =====
  async function boot() {
    const today = new Date();
    document.getElementById('today').textContent = today.toLocaleDateString('en-IN', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });

    await DB.init();
    registerServiceWorker();

    // Handle mobile home-screen shortcut query params (?page=jobs&action=add)
    const params = new URLSearchParams(location.search);
    const startPage = params.get('page');
    const startAction = params.get('action');
    if (startPage && PAGE_TITLES[startPage]) current = startPage;

    go(current);

    if (startAction === 'add' && CONFIGS[current]) {
      setTimeout(() => openAdd(current), 80);
    }

    if (DB.meta.migratedFromLegacy && !DB.meta.migrationNoticeShown && DB.meta.migratedCount > 0) {
      DB.meta.migrationNoticeShown = true;
      DB.saveMeta();
      toast(`Migrated ${DB.meta.migratedCount} existing record(s) safely!`, { type: 'good', duration: 5000 });
    }

    if (DB.isCloudSignedIn() && navigator.onLine) {
      runCloudSync(true);
    }
  }

  boot();
})();
