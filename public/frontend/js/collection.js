// Beranda dan Koleksi Saya memakai kartu yang sama. Creator Studio tetap terpisah.
async function showCollection(list, ownPage, isActive = () => true) {
  const message = document.getElementById('collection-message');
  const session = getToken();
  if (!session) return handleExpiredSession();

  const empty = '<p class="empty">Koleksimu masih kosong. <a href="index.html">Pilih film atau serial</a></p>';
  const current = () => {
    if (session === getToken()) return true;
    if (!getToken()) handleExpiredSession();
    else window.location.reload();
    return false;
  };

  setMessage(message, 'Memuat koleksi...', 'info');
  try {
    const { user } = await apiFetch(CONFIG.ENDPOINTS.me);
    if (!isActive() || !current()) return;
    const endpoint = CONFIG.ENDPOINTS.collection(user.id);
    const result = await apiFetch(endpoint);
    if (!isActive() || !current()) return;
    const items = Array.isArray(result) ? result : result.data;
    const saved = new Set(items.map(item => String(item[CONFIG.FIELDS.id])));
    if (ownPage) {
      list.innerHTML = items.length ? items.map(item => renderMediaCard(item)).join('') : empty;
    }
    setMessage(message, '');

    for (const card of list.querySelectorAll('[data-media-id]')) {
      const id = card.dataset.mediaId;
      const title = card.querySelector('h3').textContent;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn small collection-btn';

      function refresh() {
        const inList = saved.has(id);
        button.textContent = ownPage ? 'Hapus dari koleksi' : inList ? '✓ Tersimpan' : '+ Koleksi';
        const action = inList ? 'Hapus dari koleksi' : 'Tambahkan ke koleksi';
        button.title = action;
        button.setAttribute('aria-label', action + ' — ' + title);
        if (!ownPage) button.setAttribute('aria-pressed', String(inList));
      }

      button.addEventListener('click', async () => {
        if (button.disabled || !current()) return;
        const remove = saved.has(id);
        setBusy(button, true, remove ? 'Menghapus...' : 'Menyimpan...');
        setMessage(message, '');
        try {
          if (remove) await apiFetch(endpoint + '/' + id, { method: 'DELETE' });
          else await apiFetch(endpoint, {
            method: 'POST', body: JSON.stringify({ media_id: Number(id) }),
          });
        } catch (error) {
          // Koleksi bisa sudah berubah di tab lain.
          if (!(remove && error.status === 404 && error.body?.message === 'Media tidak ada di koleksi') && !(!remove && error.status === 409)) {
            if (isActive() && button.isConnected) setMessage(message, friendlyError(error));
            return;
          }
        } finally {
          setBusy(button, false);
        }
        if (!isActive() || !current()) return;
        if (!button.isConnected) return;
        if (remove) saved.delete(id);
        else saved.add(id);
        if (ownPage) {
          card.remove();
          if (!saved.size) list.innerHTML = empty;
        } else refresh();
        setMessage(message, title + (remove ? ' dihapus dari koleksi.' : ' tersimpan di koleksi.'), 'success');
      });
      refresh();
      card.appendChild(button);
    }
  } catch (error) {
    if (isActive()) setMessage(message, 'Gagal memuat koleksi. ' + friendlyError(error));
  }
}

if (document.getElementById('collection-page')) {
  renderNavigation();
  showCollection(document.getElementById('media-list'), true);
}

// Hindari menampilkan koleksi lama setelah logout atau berpindah akun.
window.addEventListener('pageshow', event => {
  if (event.persisted) window.location.reload();
});
window.addEventListener('storage', event => {
  if (event.key === 'token' || event.key === null) window.location.reload();
});

// Perbarui tampilan jika sesi diganti di tab lain.
window.addEventListener('storage', event => {
  if (event.key === 'token' || event.key === null) window.location.reload();
});
