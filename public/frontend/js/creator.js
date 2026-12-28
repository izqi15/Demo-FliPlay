// Route guard: sebelum apa pun dirender, pastikan pengguna berhak.
if (requireCreator()) {
  document.getElementById('app').classList.remove('hidden');
  renderNavigation();
  initCreator();
}

function initCreator() {
  const form = document.getElementById('media-form');
  const submitBtn = form.querySelector('button[type="submit"]');
  const cancelBtn = document.getElementById('cancel-edit');
  const formTitle = document.getElementById('form-title');
  const formMsg = document.getElementById('form-message');
  const listEl = document.getElementById('media-list');
  const statusEl = document.getElementById('status-message');
  const paginationEl = document.getElementById('pagination');
  const F = CONFIG.FIELDS;

  let editingId = null;
  let items = new Map();
  let currentPage = 1;

  async function loadMedia(page = currentPage) {
    currentPage = page;
    setMessage(statusEl, 'Memuat konten...', 'info');
    listEl.innerHTML = '';
    try {
      const result = await apiFetch(`${CONFIG.ENDPOINTS.creatorMedia}?page=${page}`);
      const data = Array.isArray(result) ? result : (result.data || []);
      items = new Map(data.map((item) => [String(item[F.id]), item]));
      setMessage(statusEl, '');
      listEl.innerHTML = data.length
        ? data.map((item) => renderMediaCard(item, { withActions: true })).join('')
        : '<p class="empty">Belum ada konten.</p>';
      renderPagination(paginationEl, result.meta, loadMedia);
    } catch (error) {
      setMessage(statusEl, error.status === 403
        ? 'Kamu tidak punya akses ke Creator Studio.'
        : `Gagal memuat data: ${friendlyError(error)}`);
    }
  }

  function resetForm() {
    editingId = null;
    form.reset();
    clearFieldErrors(form);
    formTitle.textContent = 'Tambah Konten';
    cancelBtn.classList.add('hidden');
    submitBtn.textContent = 'Simpan';
  }

  function startEdit(id) {
    const item = items.get(String(id));
    if (!item) return;
    editingId = id;
    clearFieldErrors(form);
    setMessage(formMsg, '');
    ['title', 'type', 'genre', 'release_year', 'description'].forEach((name) => {
      form.elements[name].value = item[name] ?? '';
    });
    form.elements.thumbnail.value = '';
    formTitle.textContent = 'Edit Konten (thumbnail opsional)';
    cancelBtn.classList.remove('hidden');
    submitBtn.textContent = 'Perbarui';
    form.scrollIntoView({ behavior: 'smooth' });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setBusy(submitBtn, true, 'Menyimpan...');
    clearFieldErrors(form);
    setMessage(formMsg, '');
    try {
      const formData = new FormData(form);
      // Buang input file kosong agar tidak dikirim sebagai file kosong.
      for (const [key, value] of [...formData.entries()]) {
        if (value instanceof File && value.size === 0 && !value.name) formData.delete(key);
      }
      let endpoint = CONFIG.ENDPOINTS.creatorMedia;
      if (editingId) {
        formData.append('_method', 'PATCH'); // method spoofing Laravel
        endpoint += `/${editingId}`;
      }
      await apiFetch(endpoint, { method: 'POST', body: formData });
      const wasEditing = !!editingId;
      resetForm();
      setMessage(formMsg, wasEditing ? 'Konten berhasil diperbarui.' : 'Konten berhasil ditambahkan.', 'success');
      await loadMedia(wasEditing ? currentPage : 1);
    } catch (error) {
      if (error.status === 422 && error.body?.errors) showFieldErrors(form, error.body.errors);
      else if (error.status === 403) setMessage(formMsg, 'Kamu tidak punya akses untuk aksi ini.');
      else setMessage(formMsg, `Gagal menyimpan: ${error.message}`);
    } finally {
      setBusy(submitBtn, false);
    }
  });

  cancelBtn.addEventListener('click', () => { resetForm(); setMessage(formMsg, ''); });

  listEl.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.action === 'edit') return startEdit(id);

    if (!confirm('Yakin ingin menghapus konten ini? Tindakan ini tidak bisa dibatalkan.')) return;
    btn.disabled = true;
    setMessage(statusEl, 'Menghapus konten...', 'info');
    try {
      await apiFetch(`${CONFIG.ENDPOINTS.creatorMedia}/${id}`, { method: 'DELETE' });
      if (String(editingId) === String(id)) resetForm();
      setMessage(statusEl, 'Konten berhasil dihapus.', 'success');
      await loadMedia();
    } catch (error) {
      btn.disabled = false;
      if (error.status === 403) setMessage(statusEl, 'Kamu tidak punya akses untuk menghapus konten ini.');
      else if (error.status === 404) { setMessage(statusEl, 'Konten tidak ditemukan, mungkin sudah terhapus.'); loadMedia(); }
      else setMessage(statusEl, `Gagal menghapus: ${error.message}`);
    }
  });

  loadMedia(1);
}
