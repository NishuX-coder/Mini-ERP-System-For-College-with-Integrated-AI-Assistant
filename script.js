/* ═══════════════════════════════════════════════
   RAIT ERP — SHARED SCRIPT
   Simulated API layer + utilities
═══════════════════════════════════════════════ */

/* ── Subjects ─────────────────────────────────── */
const SUBJECTS = [
  'Analysis of Algorithm',
  'Operating Systems',
  'Computational Statistics',
  'Financial Management',
  'Enterprise Systems',
  'Internet of Things'
];

const SUBJECT_ABBR = {
  'Analysis of Algorithm':   'AOA',
  'Operating Systems':       'OS',
  'Computational Statistics':'CS',
  'Financial Management':    'FM',
  'Enterprise Systems':      'ES',
  'Internet of Things':      'IoT'
};

const SUBJECT_COLORS = [
  '#c8102e','#3b82f6','#22c55e','#f59e0b','#a855f7','#ec4899'
];

/* ── localStorage key ─────────────────────────── */
const STORE_KEY = 'rait_erp_data';

/* ── Default data ─────────────────────────────── */
function defaultData() {
  return {
    userEmail: 'student@dypatil.edu',
    semester: 'VI',
    attendance: {
      'Analysis of Algorithm':   82,
      'Operating Systems':       91,
      'Computational Statistics':68,
      'Financial Management':    74,
      'Enterprise Systems':      88,
      'Internet of Things':      79,
    },
    assignments: [
      { id: 1, subject: 'Analysis of Algorithm',   title: 'Divide & Conquer Lab',      due: '2026-04-05', status: 'overdue',   marks: null, maxMarks: 20 },
      { id: 2, subject: 'Operating Systems',        title: 'Process Scheduling Report', due: '2026-04-10', status: 'pending',   marks: null, maxMarks: 20 },
      { id: 3, subject: 'Computational Statistics', title: 'Regression Analysis',       due: '2026-04-12', status: 'submitted', marks: null, maxMarks: 25 },
      { id: 4, subject: 'Financial Management',     title: 'Balance Sheet Task',        due: '2026-04-15', status: 'checked',  marks: 18,   maxMarks: 20 },
      { id: 5, subject: 'Enterprise Systems',       title: 'ERP Module Design',         due: '2026-04-18', status: 'pending',   marks: null, maxMarks: 30 },
      { id: 6, subject: 'Internet of Things',       title: 'Sensor Network Setup',      due: '2026-04-20', status: 'pending',   marks: null, maxMarks: 20 },
    ],
    results: [
      {
        year: '2025-26', semester: 'V',
        subjects: [
          { name: 'Analysis of Algorithm',   ia: 38, ese: 62, total: 100, grade: 'O'  },
          { name: 'Operating Systems',        ia: 35, ese: 58, total: 93,  grade: 'A+' },
          { name: 'Computational Statistics', ia: 40, ese: 55, total: 95,  grade: 'A+' },
          { name: 'Financial Management',     ia: 32, ese: 60, total: 92,  grade: 'A+' },
          { name: 'Enterprise Systems',       ia: 36, ese: 52, total: 88,  grade: 'A'  },
          { name: 'Internet of Things',       ia: 38, ese: 60, total: 98,  grade: 'O'  },
        ]
      },
      {
        year: '2025-26', semester: 'VI',
        subjects: [
          { name: 'Analysis of Algorithm',   ia: 34, ese: 56, total: 90,  grade: 'A+' },
          { name: 'Operating Systems',        ia: 37, ese: 61, total: 98,  grade: 'O'  },
          { name: 'Computational Statistics', ia: 28, ese: 48, total: 76,  grade: 'B'  },
          { name: 'Financial Management',     ia: 39, ese: 59, total: 98,  grade: 'O'  },
          { name: 'Enterprise Systems',       ia: 33, ese: 55, total: 88,  grade: 'A'  },
          { name: 'Internet of Things',       ia: 36, ese: 58, total: 94,  grade: 'A+' },
        ]
      }
    ],
    notices: [
      { id: 1, title: 'AOA Assignment Due Friday',    subject: 'Analysis of Algorithm', date: '2026-04-03', type: 'assignment', icon: '📋' },
      { id: 2, title: 'Mid-Sem Exam Schedule',        subject: 'All Subjects',          date: '2026-04-02', type: 'exam',       icon: '📝' },
      { id: 3, title: 'IoT Workshop Tomorrow',        subject: 'Internet of Things',    date: '2026-04-01', type: 'event',      icon: '🎓' },
      { id: 4, title: 'Financial Mgmt Guest Lecture', subject: 'Financial Management',  date: '2026-03-30', type: 'event',      icon: '🎤' },
      { id: 5, title: 'Lab Practical Date Change',    subject: 'Operating Systems',     date: '2026-03-28', type: 'notice',     icon: '⚠️' },
    ]
  };
}

/* ── Data store ────────────────────────────────── */
function loadData() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch(e) {}
  const d = defaultData();
  // FIXED: write directly, never fire erpDataChanged during init
  localStorage.setItem(STORE_KEY, JSON.stringify(d));
  return d;
}

function saveData(data) {
  localStorage.setItem(STORE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent('erpDataChanged', { detail: data }));
}

/* ── Simulated fetch() API ─────────────────────── */
function api(endpoint) {
  return new Promise(resolve => {
    setTimeout(() => {
      const data = loadData();
      const routes = {
        '/api/attendance':  data.attendance,
        '/api/assignments': data.assignments,
        '/api/results':     data.results,
        '/api/notices':     data.notices,
        '/api/user':        { email: data.userEmail, semester: data.semester },
      };
      resolve(routes[endpoint] ?? null);
    }, 120);
  });
}

/* ── Identity helpers ─────────────────────────── */
function getUserEmail() {
  // ✅ Always read from localStorage (synced after login)
  return localStorage.getItem('userEmail') || 'student@dypatil.edu';
}

function getSemester() {
  const d = loadData();
  return d.semester || 'VI';
}

function getInitial(email) {
  return (email || 'S')[0].toUpperCase();
}

/* ── Sidebar init ─────────────────────────────── */
function initSidebar(activePage) {
  const email    = getUserEmail();
  const semester = getSemester();

  const semEl = document.getElementById('semBadge');
  if (semEl) semEl.textContent = `Sem ${semester}`;

  const topEmailEl = document.getElementById('topbarEmail');
  if (topEmailEl) topEmailEl.textContent = email;

  const topDateEl = document.getElementById('topbarDate');
  if (topDateEl) {
    const now = new Date();
    const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
    topDateEl.textContent = `${now.toLocaleDateString('en-IN', opts)} · AY 2025–26`;
  }

  const links = document.querySelectorAll('.nav a');
  links.forEach(a => {
    a.classList.remove('active');
    if (a.dataset.page === activePage) a.classList.add('active');
  });
}

/* ── Logout ───────────────────────────────────── */
function handleLogout() {
  showToast('Signed out successfully', 'success');
  setTimeout(() => { window.location.href = 'login.html'; }, 800);
}

/* ── Toast ────────────────────────────────────── */
function showToast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    document.body.appendChild(t);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  t.innerHTML = `<span>${icons[type]||'ℹ️'}</span> ${msg}`;
  t.className = `show ${type}`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => { t.className = type; }, 3000);
}

/* ── Bar color helper ─────────────────────────── */
function barClass(pct) {
  if (pct >= 80) return 'green';
  if (pct >= 70) return 'amber';
  return 'red';
}

/* ── Status dot color ─────────────────────────── */
function dotColor(status) {
  const map = {
    done: '#22c55e', completed: '#22c55e',
    pending: '#f59e0b', submitted: '#3b82f6',
    checked: '#a855f7', overdue: '#c8102e',
    not_started: 'rgba(255,255,255,0.25)'
  };
  return map[status] || 'gray';
}

/* ── Chip HTML ────────────────────────────────── */
function chipHTML(status) {
  const labels = {
    pending: 'Pending', submitted: 'Submitted', checked: 'Checked',
    overdue: 'Overdue', done: 'Done', completed: 'Completed',
    not_started: 'Not Started'
  };
  return `<span class="chip ${status.replace('_','')} ${status}">${labels[status] || status}</span>`;
}

/* ── Donut SVG ─────────────────────────────────── */
function donutSVG(pct, color, id) {
  const r = 40, c = 251.2;
  const offset = c - (pct / 100) * c;
  return `
    <div class="donut-wrap">
      <svg class="donut-svg" viewBox="0 0 100 100">
        <circle class="donut-bg" cx="50" cy="50" r="${r}"/>
        <circle class="donut-fill" cx="50" cy="50" r="${r}"
          stroke="${color}"
          stroke-dasharray="${c}"
          stroke-dashoffset="${offset}"
          id="donut-${id}"/>
        <text x="50" y="50" class="donut-val" transform="rotate(90,50,50)" fill="white">${pct}%</text>
      </svg>
    </div>
  `;
}

/* ── Auto-refresh every 15s ───────────────────── */
function startAutoRefresh(callback) {
  callback();
  return setInterval(callback, 15000);
}

/* ── Dashboard summary helpers ─────────────────── */
function getAttendanceSummary() {
  const att = loadData().attendance;
  const vals = Object.values(att);
  return Math.round(vals.reduce((a,b) => a+b, 0) / vals.length);
}

function getPendingAssignments() {
  return loadData().assignments.filter(a => a.status === 'pending' || a.status === 'overdue').length;
}

function getNewNotices() {
  return loadData().notices.length;
}

/* ── Format date ───────────────────────────────── */
function fmtDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

/* ── Sidebar HTML (shared) ─────────────────────── */
function sidebarHTML() {
  // ✅ Read fresh from localStorage every time — always in sync after login
  const email       = localStorage.getItem('userEmail') || 'user@dypatil.edu';
  const role        = localStorage.getItem('role') || 'student';
  const firstLetter = email.charAt(0).toUpperCase();
  const roleLabel   = role.charAt(0).toUpperCase() + role.slice(1);

  return `
  <aside class="sidebar">
    <div class="sidebar-logo">
      <img src="logo.png" alt="RAIT" class="logo-img" onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"/>
      <div class="logo-fallback" style="display:none">R</div>
      <div>
        <div class="logo-title">RAIT Portal</div>
        <div class="logo-sub">D Y Patil University</div>
      </div>
    </div>

    <div class="sidebar-profile">
      <div class="s-avatar" id="sidebarAvatar">${firstLetter}</div>
      <div style="overflow:hidden">
        <div class="s-email" id="sidebarEmail">${email}</div>
        <div class="s-role">${roleLabel}</div>
      </div>
    </div>

    <div class="nav-label">Navigation</div>

    <nav class="nav">
      <a href="dashboard.html" data-page="dashboard">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="5.5" height="5.5" rx="1.2" stroke="currentColor" stroke-width="1.5"/><rect x="9.5" y="1" width="5.5" height="5.5" rx="1.2" stroke="currentColor" stroke-width="1.5"/><rect x="1" y="9.5" width="5.5" height="5.5" rx="1.2" stroke="currentColor" stroke-width="1.5"/><rect x="9.5" y="9.5" width="5.5" height="5.5" rx="1.2" stroke="currentColor" stroke-width="1.5"/></svg>
        Dashboard
      </a>
      <a href="attendance.html" data-page="attendance">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        Attendance
      </a>
      <a href="assignments.html" data-page="assignments">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><rect x="2" y="1.5" width="12" height="13" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M5 5.5h6M5 8h6M5 10.5h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        Assignments
      </a>
      <a href="results.html" data-page="results">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><path d="M2 12l3-3 2.5 2.5L12 5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Results
      </a>
      <a href="notices.html" data-page="notices">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><path d="M2.5 4.5h11M2.5 8h7M2.5 11.5h5.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
        Notices
      </a>
      <a href="chat.html" data-page="chat">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><path d="M2 2.5h12a.5.5 0 01.5.5v7a.5.5 0 01-.5.5H9l-3 2.5V10.5H2a.5.5 0 01-.5-.5V3a.5.5 0 01.5-.5z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>
        AI Assistant
      </a>
      <a href="profile.html" data-page="profile">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5.5" r="3.2" stroke="currentColor" stroke-width="1.5"/><path d="M2 14.5c0-3.31 2.69-6 6-6s6 2.69 6 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/></svg>
        Profile
      </a>
    </nav>

    <div class="sidebar-footer">
      <button class="logout-btn" onclick="handleLogout()">
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M4.5 2H2.5A1.2 1.2 0 001.3 3.2v6.6A1.2 1.2 0 002.5 11h2M8.8 9.3l2.8-2.8-2.8-2.8M11.6 6.5H4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Sign Out
      </button>
    </div>
  </aside>
  `;
}

/* ── Toast element ─────────────────────────────── */
function toastHTML() {
  return `<div id="toast"></div>`;
}