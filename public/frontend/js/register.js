redirectIfLoggedIn();
renderNavigation();

const form = document.getElementById('register-form');
const msg = document.getElementById('form-message');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearFieldErrors(form);
  setMessage(msg, '');

  const password = form.elements.password.value;
  if (password !== form.elements.password_confirmation.value) {
    document.getElementById('error-password_confirmation').textContent = 'Konfirmasi password tidak sama.';
    return;
  }

  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, 'Mendaftar...');
  try {
    await authRequest(CONFIG.ENDPOINTS.register, {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      password,
    });
    sessionStorage.setItem('flash', 'Registrasi berhasil, silakan login.');
    window.location.href = 'login.html';
  } catch (error) {
    if (error.status === 422 && error.body?.errors) showFieldErrors(form, error.body.errors);
    else setMessage(msg, error.message);
  } finally {
    setBusy(btn, false);
  }
});
