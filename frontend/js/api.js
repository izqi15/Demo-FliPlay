// Satu-satunya pintu request ke backend: base URL, token, Accept JSON, cek response.ok, 401 global.

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = { Accept: 'application/json', ...options.headers };

  // JSON hanya jika body bukan FormData; untuk FormData biarkan browser mengisi boundary.
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${CONFIG.API_BASE_URL}${endpoint}`, { ...options, headers });
  } catch (e) {
    throw new Error('Tidak dapat terhubung ke server. Periksa koneksi, backend, atau CORS.');
  }

  if (response.status === 401) {
    handleExpiredSession();
    const error = new Error('Sesi berakhir, silakan login ulang.');
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    const error = new Error(body?.message || 'Terjadi kesalahan pada server');
    error.status = response.status;
    error.body = body;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}
