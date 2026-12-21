// Autentikasi di frontend: simpan token & role, route guard, UI per role, logout.

function getToken() { return localStorage.getItem('token'); }
function getRole() { return localStorage.getItem('userRole'); }
function canAccessCreator() { return !!getToken() && CONFIG.CREATOR_ROLES.includes(getRole()); }

function saveSession(result) {
  // Endpoint auth mengembalikan JSON langsung: { message, user, token }
  if (!result || !result.token || !result.user) {
    throw new Error('Response login tidak memuat token atau data user.');
  }
  localStorage.setItem('token', result.token);
  localStorage.setItem('userRole', result.user.role);
  localStorage.setItem('userName', result.user.name || '');
}

function clearSession() {
  ['token', 'userRole', 'userName'].forEach((k) => localStorage.removeItem(k));
}

function handleExpiredSession() {
  const hadSession = !!getToken() || !!getRole();
  clearSession();
  sessionStorage.setItem(
    'flash',
    hadSession ? 'Sesi kamu telah berakhir, silakan login kembali.' : 'Silakan login terlebih dahulu.'
  );
  window.location.href = 'login.html';
}

// Login/register memakai fetch manual (belum ada token untuk dilampirkan).
async function authRequest(endpoint, payload) {
  let response;
  try {
    response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (e) {
    throw new Error('Tidak dapat terhubung ke server. Pastikan backend berjalan dan CORS sudah benar.');
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(body?.message || 'Permintaan gagal');
    error.status = response.status;
    error.body = body;
    throw error;
  }
  return body;
}

async function logout() {
  try {
    await apiFetch(CONFIG.ENDPOINTS.logout, { method: 'POST' });
  } catch (e) {
    // Token tetap dihapus di sisi client walau request logout gagal.
  } finally {
    clearSession();
    sessionStorage.setItem('flash', 'Kamu berhasil logout.');
    window.location.href = 'login.html';
  }
}

// Route guard Creator Studio: tanpa login atau role user -> ke halaman login.
function requireCreator() {
  if (!getToken()) {
    sessionStorage.setItem('flash', 'Silakan login terlebih dahulu.');
    window.location.href = 'login.html';
    return false;
  }
  if (!canAccessCreator()) {
    sessionStorage.setItem('flash', 'Akun kamu tidak memiliki akses ke Creator Studio.');
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

function redirectIfLoggedIn() {
  if (getToken()) window.location.href = 'index.html';
}

// Menu ditampilkan/disembunyikan sesuai status login dan role (kosmetik; keamanan tetap di backend).
function renderNavigation() {
  const token = getToken();
  const creator = canAccessCreator();
  document.querySelectorAll('[data-show]').forEach((el) => {
    const rule = el.dataset.show;
    const show = (rule === 'guest' && !token) || (rule === 'auth' && !!token) || (rule === 'creator' && creator);
    el.classList.toggle('hidden', !show);
  });
  const info = document.getElementById('user-info');
  if (info && token) info.textContent = `${localStorage.getItem('userName') || 'Pengguna'} (${getRole()})`;
  const btn = document.getElementById('logout-btn');
  if (btn && !btn.dataset.bound) {
    btn.addEventListener('click', logout);
    btn.dataset.bound = '1';
  }
}
