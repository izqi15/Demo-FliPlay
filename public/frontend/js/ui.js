// Helper tampilan: escape HTML, pesan, error per field, loading, render kartu.

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function friendlyError(error) {
  if (error.status === 403) return 'Kamu tidak punya akses untuk aksi ini.';
  if (error.status === 401) return 'Sesi berakhir, silakan login kembali.';
  return error.message;
}

function setMessage(el, text, type = 'error') {
  if (!el) return;
  el.textContent = text || '';
  el.className = text ? `message ${type}` : 'message hidden';
}

function showFlash(el) {
  const flash = sessionStorage.getItem('flash');
  if (flash) {
    setMessage(el, flash, 'info');
    sessionStorage.removeItem('flash');
  }
}

function setBusy(button, busy, busyText = 'Memproses...') {
  if (!button) return;
  if (busy) {
    button.dataset.label = button.textContent;
    button.textContent = busyText;
  } else if (button.dataset.label) {
    button.textContent = button.dataset.label;
  }
  button.disabled = busy;
}

function clearFieldErrors(form) {
  form.querySelectorAll('[id^="error-"]').forEach((el) => { el.textContent = ''; });
}

function showFieldErrors(form, errors) {
  Object.entries(errors || {}).forEach(([field, messages]) => {
    const el = form.querySelector(`#error-${field}`);
    if (el) el.textContent = Array.isArray(messages) ? messages[0] : messages;
  });
}

function renderMediaCard(item, { withActions = false } = {}) {
  const F = CONFIG.FIELDS;
  const id = escapeHtml(item[F.id]);
  const fileUrl = item[F.fileUrl];
  const cover = fileUrl
    ? `<img src="${escapeHtml(fileUrl)}" alt="${escapeHtml(item[F.title])}" loading="lazy">`
    : '<div class="cover-empty">Tanpa thumbnail</div>';
  const fileLink = withActions && fileUrl
    ? `<p class="file-link"><a href="${escapeHtml(fileUrl)}" target="_blank" rel="noopener">Buka file</a></p>`
    : '';
  const actions = withActions
    ? `${fileLink}<div class="card-actions">
         <button type="button" class="btn small" data-action="edit" data-id="${id}">Edit</button>
         <button type="button" class="btn small danger" data-action="delete" data-id="${id}">Hapus</button>
       </div>`
    : '';
  return `
    <article class="card" data-media-id="${id}">
      ${cover}
      <div class="card-body">
        <h3>${escapeHtml(item[F.title])}</h3>
        <p class="meta">${escapeHtml([item[F.type], item[F.genre], item[F.year]].filter(Boolean).join(' · '))}</p>
        <p>${escapeHtml(item[F.description] || '')}</p>
        ${actions}
      </div>
    </article>`;
}

function renderPagination(container, meta, goToPage) {
  container.innerHTML = '';
  if (!meta || !meta.last_page || meta.last_page <= 1) return;

  if (meta.current_page > 1) {
    const prev = document.createElement('button');
    prev.className = 'btn small';
    prev.textContent = 'Sebelumnya';
    prev.addEventListener('click', () => goToPage(meta.current_page - 1));
    container.appendChild(prev);
  }
  const info = document.createElement('span');
  info.textContent = ` Halaman ${meta.current_page} dari ${meta.last_page} `;
  container.appendChild(info);
  if (meta.current_page < meta.last_page) {
    const next = document.createElement('button');
    next.className = 'btn small';
    next.textContent = 'Berikutnya';
    next.addEventListener('click', () => goToPage(meta.current_page + 1));
    container.appendChild(next);
  }
}
