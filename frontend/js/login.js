redirectIfLoggedIn();
renderNavigation();

const form = document.getElementById('login-form');
const msg = document.getElementById('form-message');
showFlash(msg);

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const btn = form.querySelector('button[type="submit"]');
  setBusy(btn, true, 'Masuk...');
  clearFieldErrors(form);
  setMessage(msg, '');
  try {
    const result = await authRequest(CONFIG.ENDPOINTS.login, {
      email: form.elements.email.value.trim(),
      password: form.elements.password.value,
    });
    saveSession(result);
    window.location.href = 'index.html';
  } catch (error) {
    if (error.status === 422 && error.body?.errors) showFieldErrors(form, error.body.errors);
    else setMessage(msg, error.message);
  } finally {
    setBusy(btn, false);
  }
});
