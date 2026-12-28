renderNavigation();

const listEl = document.getElementById('media-list');
const statusEl = document.getElementById('status-message');
const paginationEl = document.getElementById('pagination');

async function loadMedia(page = 1) {
  setMessage(statusEl, 'Memuat konten...', 'info');
  listEl.innerHTML = '';
  paginationEl.innerHTML = '';
  setMessage(document.getElementById('collection-message'), '');
  try {
    const result = await apiFetch(`${CONFIG.ENDPOINTS.media}?page=${page}`);
    const items = Array.isArray(result) ? result : (result.data || []);
    setMessage(statusEl, '');
    listEl.innerHTML = items.length
      ? items.map((item) => renderMediaCard(item)).join('')
      : '<p class="empty">Belum ada konten.</p>';
    if (getToken() && items.length) await showCollection(listEl, false);
    renderPagination(paginationEl, result.meta, loadMedia);
  } catch (error) {
    setMessage(statusEl, `Gagal memuat data: ${friendlyError(error)}`);
  }
}

loadMedia();
