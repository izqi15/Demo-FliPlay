// Satu GET untuk daftar pribadi, kemudian cocokkan setiap kartu lewat media_id.
(() => {
  const personal = document.getElementById('rating-page');
  const list = document.getElementById('media-list');
  const session = getToken();
  if (personal) renderNavigation();
  if (!session) {
    if (personal) handleExpiredSession();
    return;
  }

  const message = document.getElementById('rating-message') || document.createElement('div');
  if (!personal) list.before(message);
  message.setAttribute('role', 'status');
  const ratings = new Map();
  const pending = new Set();
  const endpoint = '/ratings';

  function showEmpty() {
    if (personal && !list.querySelector('.card')) {
      list.innerHTML = '<p class="empty">Belum ada rating. <a href="index.html">Beri nilai di katalog</a></p>';
    }
  }

  const labels = ['', 'Sangat buruk', 'Buruk', 'Cukup', 'Baik', 'Sangat baik'];
  const labelFor = value => value + '/5 · ' + labels[value];

  function draw(row, mediaId) {
    const rating = ratings.get(mediaId);
    const score = Number(rating?.score || 0);
    row.innerHTML = '<small aria-live="polite"></small><div class="stars"></div>';
    const caption = row.querySelector('small');
    const current = pending.has(mediaId) ? 'Memproses…' : score ? labelFor(score) : 'Beri rating';
    caption.textContent = current;
    const stars = row.querySelector('.stars');
    for (let value = 1; value <= 5; value++) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = value <= score ? 'star filled' : 'star';
      button.textContent = value <= score ? '★' : '☆';
      button.title = labelFor(value);
      button.setAttribute('aria-label', button.title);
      button.onmouseenter = button.onfocus = () => {
        if (!button.disabled) caption.textContent = button.title;
      };
      button.onmouseleave = button.onblur = () => { caption.textContent = current; };
      button.setAttribute('aria-pressed', String(value === score));
      button.disabled = pending.has(mediaId);
      button.onclick = () => save(mediaId, value);
      stars.append(button);
    }
    if (rating) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'remove-score';
      remove.textContent = 'Hapus rating';
      remove.disabled = pending.has(mediaId);
      remove.onclick = () => {
        if (confirm('Hapus rating ini? Film dan koleksi tetap tersimpan.')) save(mediaId, null);
      };
      row.append(remove);
    }
  }

  function mountCards() {
    for (const card of list.querySelectorAll('.card[data-media-id]')) {
      if (card.querySelector('.rating-row')) continue;
      const row = document.createElement('div');
      row.className = 'rating-row';
      row.setAttribute('role', 'group');
      row.setAttribute('aria-label', 'Rating ' + card.querySelector('h3').textContent);
      card.querySelector('.card-body').after(row);
      draw(row, Number(card.dataset.mediaId));
    }
  }

  function refresh(mediaId) {
    for (const card of list.querySelectorAll('.card[data-media-id]')) {
      if (Number(card.dataset.mediaId) !== mediaId) continue;
      if (personal && !ratings.has(mediaId)) card.remove();
      else draw(card.querySelector('.rating-row'), mediaId);
    }
    showEmpty();
  }

  async function save(mediaId, score) {
    if (getToken() !== session) return location.reload();
    const old = ratings.get(mediaId);
    if (pending.has(mediaId) || old?.score === score) return;
    const method = score === null ? 'DELETE' : old ? 'PATCH' : 'POST';
    const url = old ? endpoint + '/' + old.id : endpoint;
    const options = { method };
    if (score !== null) options.body = JSON.stringify(old ? {score} : {media_id:mediaId, score});
    pending.add(mediaId);
    refresh(mediaId);
    try {
      const result = await apiFetch(url, options);
      if (getToken() !== session) return location.reload();
      if (score === null) ratings.delete(mediaId);
      else ratings.set(mediaId, result.data);
      setMessage(message, score === null ? 'Rating dihapus.' : 'Rating disimpan.', 'success');
    } catch (error) {
      setMessage(message, [404,409].includes(error.status)
        ? 'Data sudah berubah. Muat ulang halaman.' : friendlyError(error));
    } finally {
      pending.delete(mediaId);
      refresh(mediaId);
    }
  }

  async function start() {
    setMessage(message, 'Memuat rating…', 'info');
    try {
      const { data } = await apiFetch(endpoint);
      if (getToken() !== session) return location.reload();
      for (const rating of data) ratings.set(Number(rating.media_id), rating);
      if (personal) {
        list.innerHTML = data.map(r => renderMediaCard(r.media)).join('');
        showEmpty();
      } else {
        // Beranda mengganti kartu setelah pencarian atau pergantian halaman.
        new MutationObserver(mountCards).observe(list, {childList:true});
      }
      mountCards();
      setMessage(message, '');
    } catch (error) {
      setMessage(message, 'Gagal memuat rating. ' + friendlyError(error));
    }
  }

  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  window.addEventListener('storage', event => {
    if (event.key === 'token' || event.key === null) location.reload();
  });
  start();
})();
