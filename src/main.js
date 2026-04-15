// Vanilla JavaScript Frontend for GLA UNIVERSITY - Complete Build
import './index.css';

const API_URL = '/api';

// State Management
let state = {
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  currentView: 'dashboard',
  students: [],
  policies: [],
  auditLogs: [],
  roles: []
};

// Router
const routes = {
  login: renderLogin,
  dashboard: renderDashboard,
  students: renderStudents,
  users: renderUsers,
  policies: renderPolicies,
  auditLogs: renderAuditLogs,
  roles: renderRoles
};

function navigate(view) {
  if (!state.user && view !== 'login') {
    state.currentView = 'login';
  } else {
    state.currentView = view;
  }
  render();
}

// API Helpers
async function apiFetch(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(state.token ? { 'Authorization': `Bearer ${state.token}` } : {})
  };

  const response = await fetch(`${API_URL}${endpoint}`, { ...options, headers });
  if (response.status === 401) {
    logout();
    return;
  }
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || data.error || 'API Error');
  return data;
}

function logout() {
  state.user = null;
  state.token = null;
  localStorage.removeItem('user');
  localStorage.removeItem('token');
  navigate('login');
}

// Rendering Logic
function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';

  if (!state.user || state.currentView === 'login') {
    app.appendChild(renderLogin());
  } else {
    app.appendChild(renderLayout(routes[state.currentView]()));
  }
}

function renderLayout(content) {
  const layout = document.createElement('div');
  layout.className = 'flex h-screen w-full overflow-hidden bg-bg';
  
  const sidebar = document.createElement('aside');
  sidebar.className = 'w-[240px] bg-sidebar text-white flex flex-col p-6 shrink-0';
  sidebar.innerHTML = `
    <div class="flex items-center gap-2 text-xl font-extrabold tracking-tight mb-8">
      GLA <span class="text-accent">UNIVERSITY</span>
    </div>
    <nav class="flex-1">
      <ul class="space-y-1">
        <li><button data-view="dashboard" class="nav-btn w-full text-left flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-colors ${state.currentView === 'dashboard' ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
          Dashboard
        </button></li>
        <li><button data-view="students" class="nav-btn w-full text-left flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-colors ${state.currentView === 'students' ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222"></path></svg>
          Students
        </button></li>
        ${state.user.roles.includes('Tech Admin') || state.user.roles.includes('HOD') ? `
          <li><button data-view="users" class="nav-btn w-full text-left flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-colors ${state.currentView === 'users' ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            Users
          </button></li>
          <li><button data-view="policies" class="nav-btn w-full text-left flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-colors ${state.currentView === 'policies' ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            Policies
          </button></li>
          <li><button data-view="roles" class="nav-btn w-full text-left flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-colors ${state.currentView === 'roles' ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
            Roles
          </button></li>
          <li><button data-view="auditLogs" class="nav-btn w-full text-left flex items-center gap-3 px-4 py-3 rounded-md text-sm transition-colors ${state.currentView === 'auditLogs' ? 'bg-primary text-white' : 'text-white/70 hover:bg-white/5 hover:text-white'}">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            Audit Logs
          </button></li>
        ` : ''}
      </ul>
    </nav>
    <div class="mt-auto pt-6 border-t border-white/10">
      <button id="logout-btn" class="w-full text-left flex items-center gap-3 text-white/70 hover:text-white hover:bg-white/5 px-4 py-2 rounded-md text-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
        Logout
      </button>
    </div>
  `;

  const main = document.createElement('div');
  main.className = 'flex-1 flex flex-col h-full overflow-hidden';
  
  const header = document.createElement('header');
  header.className = 'h-16 border-b border-border bg-white px-8 flex items-center justify-between shrink-0';
  header.innerHTML = `
    <h1 class="text-lg font-semibold text-text-main capitalize">${state.currentView.replace(/([A-Z])/g, ' $1')}</h1>
    <div class="flex items-center gap-4">
      <div class="text-right">
        <div class="text-sm font-medium text-text-main">${state.user.name}</div>
        <div class="flex gap-1 mt-0.5 justify-end">
          ${state.user.roles.map(role => `<span class="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">${role}</span>`).join('')}
        </div>
      </div>
    </div>
  `;

  const contentArea = document.createElement('main');
  contentArea.className = 'flex-1 overflow-y-auto p-8';
  contentArea.appendChild(content);

  main.appendChild(header);
  main.appendChild(contentArea);
  layout.appendChild(sidebar);
  layout.appendChild(main);

  // Event Listeners
  layout.querySelectorAll('.nav-btn').forEach(btn => {
    btn.onclick = () => navigate(btn.dataset.view);
  });
  layout.querySelector('#logout-btn').onclick = logout;

  return layout;
}

function renderLogin() {
  const container = document.createElement('div');
  container.className = 'min-h-screen flex items-center justify-center bg-bg p-4';
  container.innerHTML = `
    <div class="w-full max-w-md bg-white border border-border rounded-xl shadow-sm p-8">
      <div class="text-center mb-8">
        <div class="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-white mx-auto mb-4">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
        </div>
        <h2 class="text-2xl font-bold tracking-tight">GLA UNIVERSITY Login</h2>
        <p class="text-text-sub text-sm mt-2">Enter your university credentials</p>
      </div>
      <form id="login-form" class="space-y-4">
        <div class="space-y-2">
          <label class="text-sm font-medium">Email</label>
          <input type="email" id="email" value="admin@university.edu" required class="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20">
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">Password</label>
          <input type="password" id="password" value="admin123" required class="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20">
        </div>
        <button type="submit" class="w-full bg-primary text-white py-2 rounded-md font-medium hover:bg-primary/90 transition-colors">Sign In</button>
      </form>
      <div class="mt-6 text-center text-xs text-text-sub">
        <p>Demo Accounts:</p>
        <p>admin@university.edu / admin123 (Tech Admin)</p>
        <p>hod@university.com / hod123 (HOD)</p>
        <p>advisor@university.com / advisor123 (Class Advisor)</p>
        <p>student@university.com / student123 (Student)</p>
      </div>
    </div>
  `;

  container.querySelector('#login-form').onsubmit = async (e) => {
    e.preventDefault();
    const email = container.querySelector('#email').value;
    const password = container.querySelector('#password').value;
    try {
      const data = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      state.user = data.user;
      state.token = data.token;
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('token', data.token);
      navigate('dashboard');
    } catch (err) {
      alert(err.message);
    }
  };

  return container;
}

function renderDashboard() {
  const container = document.createElement('div');
  container.className = 'space-y-6';
  container.innerHTML = `<div class="text-text-sub">Loading dashboard...</div>`;
  
  (async () => {
    try {
      const [students, policies, logs] = await Promise.all([
        apiFetch('/students'),
        apiFetch('/policies'),
        apiFetch('/audit-logs')
      ]);
      
      container.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div class="bg-white p-6 rounded-xl border border-border shadow-sm">
            <div class="text-[10px] font-bold uppercase tracking-wider text-text-sub mb-2">Total Students</div>
            <div class="text-2xl font-bold">${students.length}</div>
          </div>
          <div class="bg-white p-6 rounded-xl border border-border shadow-sm">
            <div class="text-[10px] font-bold uppercase tracking-wider text-text-sub mb-2">Active Policies</div>
            <div class="text-2xl font-bold">${policies.length}</div>
          </div>
          <div class="bg-white p-6 rounded-xl border border-border shadow-sm">
            <div class="text-[10px] font-bold uppercase tracking-wider text-text-sub mb-2">Security Alerts</div>
            <div class="text-2xl font-bold text-danger">${logs.filter(l => l.action === 'UNAUTHORIZED_ATTEMPT').length}</div>
          </div>
          <div class="bg-white p-6 rounded-xl border border-border shadow-sm">
            <div class="text-[10px] font-bold uppercase tracking-wider text-text-sub mb-2">System Status</div>
            <div class="text-2xl font-bold text-success">Healthy</div>
          </div>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 bg-white rounded-xl border border-border shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-border font-semibold">Recent Students</div>
            <table class="w-full text-left">
              <thead class="bg-bg text-[11px] font-bold uppercase text-text-sub">
                <tr><th class="px-6 py-3">Name</th><th class="px-6 py-3">Dept</th><th class="px-6 py-3">Marks</th></tr>
              </thead>
              <tbody class="divide-y divide-border">
                ${students.slice(0, 5).map(s => `
                  <tr><td class="px-6 py-4 text-sm font-medium">${s.name}</td><td class="px-6 py-4 text-sm text-text-sub">${s.department}</td><td class="px-6 py-4 text-sm">${s.marks}%</td></tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="bg-white rounded-xl border border-border shadow-sm p-6">
            <div class="text-[11px] font-bold uppercase text-text-sub mb-4">Recent Activity</div>
            <div class="space-y-4">
              ${logs.slice(0, 5).map(l => `
                <div class="text-xs border-l-2 border-border pl-3 pb-2">
                  <div class="font-bold">${l.user?.name || 'System'}</div>
                  <div class="text-text-sub">${l.details}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    } catch (err) {
      container.innerHTML = `<div class="text-danger">Error loading dashboard: ${err.message}</div>`;
    }
  })();

  return container;
}

function renderStudents() {
  const container = document.createElement('div');
  container.className = 'space-y-6';
  container.innerHTML = `<div class="text-text-sub">Loading students...</div>`;

  (async () => {
    try {
      const students = await apiFetch('/students');
      container.innerHTML = `
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-bold">Student Directory</h2>
          ${state.user.roles.includes('Tech Admin') || state.user.roles.includes('HOD') ? `
            <button id="add-student-btn" class="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium">Add Student</button>
          ` : ''}
        </div>
        <div class="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-bg text-[11px] font-bold uppercase text-text-sub">
              <tr>
                <th class="px-6 py-4">Student</th>
                <th class="px-6 py-4">Department</th>
                <th class="px-6 py-4">Academic</th>
                <th class="px-6 py-4">Attendance</th>
                <th class="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              ${students.map(s => `
                <tr class="hover:bg-bg/50 transition-colors">
                  <td class="px-6 py-4">
                    <div class="font-medium text-sm">${s.name}</div>
                    <div class="text-xs text-text-sub">${s.email}</div>
                  </td>
                  <td class="px-6 py-4 text-sm">${s.department}</td>
                  <td class="px-6 py-4">
                    <div class="flex items-center gap-2">
                      <div class="w-24 h-1.5 bg-bg rounded-full overflow-hidden">
                        <div class="h-full bg-primary" style="width: ${s.marks}%"></div>
                      </div>
                      <span class="text-xs font-medium">${s.marks}%</span>
                    </div>
                  </td>
                  <td class="px-6 py-4 text-sm font-medium ${s.attendance >= 85 ? 'text-success' : 'text-warning'}">${s.attendance}%</td>
                  <td class="px-6 py-4 text-right">
                    ${state.user.roles.includes('Tech Admin') ? `
                      <button class="delete-student-btn text-danger hover:text-danger/80" data-id="${s.id}">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                      </button>
                    ` : ''}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      const addBtn = container.querySelector('#add-student-btn');
      if (addBtn) addBtn.onclick = showAddStudentModal;

      container.querySelectorAll('.delete-student-btn').forEach(btn => {
        btn.onclick = () => deleteStudent(btn.dataset.id);
      });

    } catch (err) {
      container.innerHTML = `<div class="text-danger">Error: ${err.message}</div>`;
    }
  })();

  return container;
}

async function deleteStudent(id) {
  if (!confirm('Are you sure you want to delete this student?')) return;
  try {
    await apiFetch(`/students/${id}`, { method: 'DELETE' });
    navigate('students');
  } catch (err) {
    alert(err.message);
  }
}

function showAddStudentModal() {
  const modal = createModal('Add New Student', `
    <form id="add-student-form" class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="text-sm font-medium">Name</label>
          <input type="text" id="s-name" required class="w-full px-3 py-2 border border-border rounded-md">
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">Email</label>
          <input type="email" id="s-email" required class="w-full px-3 py-2 border border-border rounded-md">
        </div>
      </div>
      <div class="space-y-2">
        <label class="text-sm font-medium">Department</label>
        <input type="text" id="s-dept" required class="w-full px-3 py-2 border border-border rounded-md">
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="text-sm font-medium">Marks (%)</label>
          <input type="number" id="s-marks" value="0" class="w-full px-3 py-2 border border-border rounded-md">
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">Attendance (%)</label>
          <input type="number" id="s-attendance" value="0" class="w-full px-3 py-2 border border-border rounded-md">
        </div>
      </div>
      <button type="submit" class="w-full bg-primary text-white py-2 rounded-md font-medium">Create Student</button>
    </form>
  `);

  modal.querySelector('#add-student-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      name: modal.querySelector('#s-name').value,
      email: modal.querySelector('#s-email').value,
      department: modal.querySelector('#s-dept').value,
      marks: parseFloat(modal.querySelector('#s-marks').value),
      attendance: parseFloat(modal.querySelector('#s-attendance').value)
    };
    try {
      await apiFetch('/students', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      closeModal(modal);
      navigate('students');
    } catch (err) {
      alert(err.message);
    }
  };
}

function renderUsers() {
  const container = document.createElement('div');
  container.className = 'space-y-6';
  container.innerHTML = `<p class="text-text-sub">Loading users...</p>`;
  (async () => {
    try {
      const users = await apiFetch('/users');
      container.innerHTML = `
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-bold">User Management</h2>
          <button id="add-user-btn" class="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium">Add User</button>
        </div>
        <div class="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-bg text-[11px] font-bold uppercase text-text-sub">
              <tr><th class="px-6 py-4">User</th><th class="px-6 py-4">Department</th><th class="px-6 py-4">Roles</th><th class="px-6 py-4 text-right">Actions</th></tr>
            </thead>
            <tbody class="divide-y divide-border">
              ${users.map(u => `
                <tr>
                  <td class="px-6 py-4">
                    <div class="font-medium text-sm">${u.name}</div>
                    <div class="text-xs text-text-sub">${u.email}</div>
                  </td>
                  <td class="px-6 py-4 text-sm text-text-sub">${u.department || 'N/A'}</td>
                  <td class="px-6 py-4">
                    <div class="flex gap-1">
                      ${u.roles.map(r => `<span class="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">${r.role.name}</span>`).join('')}
                    </div>
                  </td>
                  <td class="px-6 py-4 text-right">
                    <button class="manage-roles-btn text-primary hover:text-primary/80 text-xs font-bold uppercase" data-id="${u.id}" data-name="${u.name}" data-roles='${JSON.stringify(u.roles.map(r => r.role.name))}'>Manage Roles</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelector('#add-user-btn').onclick = showAddUserModal;
      container.querySelectorAll('.manage-roles-btn').forEach(btn => {
        btn.onclick = () => showManageRolesModal(btn.dataset.id, btn.dataset.name, JSON.parse(btn.dataset.roles));
      });

    } catch (err) { container.innerHTML = `Error: ${err.message}`; }
  })();
  return container;
}

function showAddUserModal() {
  const modal = createModal('Add New User', `
    <form id="add-user-form" class="space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-medium">Name</label>
        <input type="text" id="u-name" required class="w-full px-3 py-2 border border-border rounded-md">
      </div>
      <div class="space-y-2">
        <label class="text-sm font-medium">Email</label>
        <input type="email" id="u-email" required class="w-full px-3 py-2 border border-border rounded-md">
      </div>
      <div class="space-y-2">
        <label class="text-sm font-medium">Password</label>
        <input type="password" id="u-password" required class="w-full px-3 py-2 border border-border rounded-md">
      </div>
      <div class="space-y-2">
        <label class="text-sm font-medium">Department</label>
        <input type="text" id="u-dept" class="w-full px-3 py-2 border border-border rounded-md">
      </div>
      <div class="space-y-2">
        <label class="text-sm font-medium">Initial Role</label>
        <select id="u-role" class="w-full px-3 py-2 border border-border rounded-md">
          <option value="Student">Student</option>
          <option value="Class Advisor">Class Advisor</option>
          <option value="HOD">HOD</option>
          <option value="Tech Admin">Tech Admin</option>
        </select>
      </div>
      <button type="submit" class="w-full bg-primary text-white py-2 rounded-md font-medium">Create User</button>
    </form>
  `);

  modal.querySelector('#add-user-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      name: modal.querySelector('#u-name').value,
      email: modal.querySelector('#u-email').value,
      password: modal.querySelector('#u-password').value,
      department: modal.querySelector('#u-dept').value,
      roles: [modal.querySelector('#u-role').value]
    };
    try {
      await apiFetch('/users', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      closeModal(modal);
      navigate('users');
    } catch (err) {
      alert(err.message);
    }
  };
}

async function showManageRolesModal(userId, userName, currentRoles) {
  const roles = await apiFetch('/roles');
  const modal = createModal(`Manage Roles for ${userName}`, `
    <form id="manage-roles-form" class="space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-medium">Select Roles</label>
        <div class="grid grid-cols-2 gap-2">
          ${roles.map(r => `
            <label class="flex items-center gap-2 p-2 border border-border rounded hover:bg-bg cursor-pointer">
              <input type="checkbox" name="roles" value="${r.name}" ${currentRoles.includes(r.name) ? 'checked' : ''}>
              <span class="text-sm">${r.name}</span>
            </label>
          `).join('')}
        </div>
      </div>
      <button type="submit" class="w-full bg-primary text-white py-2 rounded-md font-medium">Update Roles</button>
    </form>
  `);

  modal.querySelector('#manage-roles-form').onsubmit = async (e) => {
    e.preventDefault();
    const selectedRoles = Array.from(modal.querySelectorAll('input[name="roles"]:checked')).map(cb => cb.value);
    try {
      await apiFetch(`/users/${userId}/roles`, {
        method: 'POST',
        body: JSON.stringify({ roles: selectedRoles })
      });
      closeModal(modal);
      navigate('users');
    } catch (err) {
      alert(err.message);
    }
  };
}

function renderPolicies() {
  const container = document.createElement('div');
  container.className = 'space-y-6';
  container.innerHTML = `<p class="text-text-sub">Loading policies...</p>`;
  (async () => {
    try {
      const policies = await apiFetch('/policies');
      container.innerHTML = `
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-bold">Policy Engine</h2>
          <button id="add-policy-btn" class="bg-primary text-white px-4 py-2 rounded-md text-sm font-medium">Create Policy</button>
        </div>
        <div class="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-bg text-[11px] font-bold uppercase text-text-sub">
              <tr><th class="px-6 py-4">Policy</th><th class="px-6 py-4">Role</th><th class="px-6 py-4">Effect</th><th class="px-6 py-4 text-right">Actions</th></tr>
            </thead>
            <tbody class="divide-y divide-border">
              ${policies.map(p => `
                <tr>
                  <td class="px-6 py-4">
                    <div class="font-medium text-sm">${p.name}</div>
                    <div class="text-xs text-text-sub">${p.action} on ${p.resource}</div>
                  </td>
                  <td class="px-6 py-4"><span class="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold uppercase">${p.role.name}</span></td>
                  <td class="px-6 py-4"><span class="status-pill ${p.effect === 'ALLOW' ? 'status-active' : 'status-blocked'}">${p.effect}</span></td>
                  <td class="px-6 py-4 text-right">
                    <button class="delete-policy-btn text-danger hover:text-danger/80" data-id="${p.id}">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      container.querySelector('#add-policy-btn').onclick = showAddPolicyModal;
      container.querySelectorAll('.delete-policy-btn').forEach(btn => {
        btn.onclick = () => deletePolicy(btn.dataset.id);
      });

    } catch (err) { container.innerHTML = `Error: ${err.message}`; }
  })();
  return container;
}

async function deletePolicy(id) {
  if (!confirm('Are you sure you want to delete this policy?')) return;
  try {
    await apiFetch(`/policies/${id}`, { method: 'DELETE' });
    navigate('policies');
  } catch (err) {
    alert(err.message);
  }
}

async function showAddPolicyModal() {
  const roles = await apiFetch('/roles');
  const modal = createModal('Create New Policy', `
    <form id="add-policy-form" class="space-y-4">
      <div class="space-y-2">
        <label class="text-sm font-medium">Policy Name</label>
        <input type="text" id="p-name" required class="w-full px-3 py-2 border border-border rounded-md">
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="text-sm font-medium">Target Role</label>
          <select id="p-role" class="w-full px-3 py-2 border border-border rounded-md">
            ${roles.map(r => `<option value="${r.id}">${r.name}</option>`).join('')}
          </select>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">Effect</label>
          <select id="p-effect" class="w-full px-3 py-2 border border-border rounded-md">
            <option value="ALLOW">ALLOW</option>
            <option value="DENY">DENY</option>
          </select>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div class="space-y-2">
          <label class="text-sm font-medium">Action</label>
          <select id="p-action" class="w-full px-3 py-2 border border-border rounded-md">
            <option value="READ">READ</option>
            <option value="CREATE">CREATE</option>
            <option value="UPDATE">UPDATE</option>
            <option value="DELETE">DELETE</option>
            <option value="ALL">ALL</option>
          </select>
        </div>
        <div class="space-y-2">
          <label class="text-sm font-medium">Resource</label>
          <select id="p-resource" class="w-full px-3 py-2 border border-border rounded-md">
            <option value="Student">Student</option>
            <option value="User">User</option>
            <option value="Policy">Policy</option>
          </select>
        </div>
      </div>
      <button type="submit" class="w-full bg-primary text-white py-2 rounded-md font-medium">Enforce Policy</button>
    </form>
  `);

  modal.querySelector('#add-policy-form').onsubmit = async (e) => {
    e.preventDefault();
    const data = {
      name: modal.querySelector('#p-name').value,
      roleId: modal.querySelector('#p-role').value,
      effect: modal.querySelector('#p-effect').value,
      action: modal.querySelector('#p-action').value,
      resource: modal.querySelector('#p-resource').value,
      condition: ''
    };
    try {
      await apiFetch('/policies', {
        method: 'POST',
        body: JSON.stringify(data)
      });
      closeModal(modal);
      navigate('policies');
    } catch (err) {
      alert(err.message);
    }
  };
}

function renderAuditLogs() {
  const container = document.createElement('div');
  container.className = 'space-y-6';
  container.innerHTML = `<p class="text-text-sub">Loading logs...</p>`;
  (async () => {
    try {
      const logs = await apiFetch('/audit-logs');
      container.innerHTML = `
        <div class="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <table class="w-full text-left">
            <thead class="bg-bg text-[11px] font-bold uppercase text-text-sub">
              <tr><th class="px-6 py-4">Time</th><th class="px-6 py-4">User</th><th class="px-6 py-4">Action</th><th class="px-6 py-4">Details</th></tr>
            </thead>
            <tbody class="divide-y divide-border">
              ${logs.map(l => `
                <tr class="text-xs">
                  <td class="px-6 py-4 text-text-sub">${new Date(l.timestamp).toLocaleString()}</td>
                  <td class="px-6 py-4 font-medium">${l.user?.name || 'System'}</td>
                  <td class="px-6 py-4 font-bold">${l.action}</td>
                  <td class="px-6 py-4 text-text-sub">${l.details}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (err) { container.innerHTML = `Error: ${err.message}`; }
  })();
  return container;
}

function renderRoles() {
  const container = document.createElement('div');
  container.className = 'space-y-6';
  container.innerHTML = `<p class="text-text-sub">Loading roles...</p>`;
  (async () => {
    try {
      const roles = await apiFetch('/roles');
      container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          ${roles.map(r => `
            <div class="bg-white p-6 rounded-xl border border-border shadow-sm">
              <div class="flex justify-between items-start mb-4">
                <h3 class="font-bold text-lg">${r.name}</h3>
                <span class="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Role</span>
              </div>
              <p class="text-sm text-text-sub mb-4">${r.description || 'No description provided.'}</p>
              <div class="pt-4 border-t border-border">
                <div class="text-[10px] font-bold uppercase text-text-sub mb-2">Permissions</div>
                <div class="flex flex-wrap gap-1">
                  <span class="bg-bg px-2 py-1 rounded text-[10px]">Inherited from hierarchy</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } catch (err) { container.innerHTML = `Error: ${err.message}`; }
  })();
  return container;
}

// Modal System
function createModal(title, content) {
  const overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4';
  overlay.innerHTML = `
    <div class="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
      <div class="px-6 py-4 border-b border-border flex justify-between items-center">
        <h3 class="font-bold text-lg">${title}</h3>
        <button class="close-modal text-text-sub hover:text-text-main">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
      </div>
      <div class="p-6">
        ${content}
      </div>
    </div>
  `;
  
  document.body.appendChild(overlay);
  overlay.querySelector('.close-modal').onclick = () => closeModal(overlay);
  overlay.onclick = (e) => { if (e.target === overlay) closeModal(overlay); };
  
  return overlay;
}

function closeModal(modal) {
  modal.classList.add('fade-out');
  setTimeout(() => modal.remove(), 200);
}

// Initial Render
render();
