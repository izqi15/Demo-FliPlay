renderNavigation();

const listEl = document.getElementById('media-list');
const statusEl = document.getElementById('status-message');
const paginationEl = document.getElementById('pagination');
const search = document.getElementById('search');
const heading = document.getElementById('catalog-title');
const clear = document.getElementById('clear-search');
let query = '';
let requestId = 0;

async function loadMedia(page = 1) {
  const active = ++requestId;
  heading.textContent = query ? 'Hasil untuk “' + query + '”' : 'Film dan serial';
  clear.hidden = !query;
  setMessage(statusEl, 'Memuat konten...', 'info');
  listEl.innerHTML = '';
  paginationEl.innerHTML = '';
  setMessage(document.getElementById('collection-message'), '');
  try {
    const params = new URLSearchParams({page});
    if (query) params.set('search', query);
    const result = await apiFetch(CONFIG.ENDPOINTS.media + '?' + params);
    if (active !== requestId) return;
    const items = Array.isArray(result) ? result : (result.data || []);
    setMessage(statusEl, '');
    listEl.innerHTML = items.map(item => renderMediaCard(item)).join('');
    if (!items.length) {
      setMessage(statusEl, query ? 'Judul belum ditemukan. Coba kata lain.' : 'Belum ada konten.', 'info');
    }
    if (getToken() && items.length) await showCollection(listEl, false, () => active === requestId);
    if (active === requestId) renderPagination(paginationEl, result.meta, loadMedia);
  } catch (error) {
    if (active === requestId) setMessage(statusEl, 'Gagal memuat data. ' + friendlyError(error));
  }
}

document.getElementById('search-form').addEventListener('submit', event => {
  event.preventDefault();
  query = search.value.trim();
  loadMedia();
});
clear.addEventListener('click', () => {
  query = search.value = '';
  loadMedia();
  search.focus();
});
loadMedia();
