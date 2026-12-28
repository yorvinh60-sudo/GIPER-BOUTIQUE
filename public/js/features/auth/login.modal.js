import { state } from '../../core/state.js';
import { byId } from '../../core/dom.js';
import { showToast } from '../../core/formatters.js';
import {
  fetchAdminSession,
  loginAdmin,
  logoutAdminSession,
  updateAdminCredentials
} from '../../services/auth.service.js';
import { switchAppView } from '../navigation/navigation.js';

function shouldAutoOpenAdminLogin() {
  const hash = (window.location.hash || '').toLowerCase();
  const params = new URLSearchParams(window.location.search || '');
  return hash === '#admin' || params.has('admin');
}

export function updateAdminUI() {
  byId('nav-btn-barcode')?.classList.toggle('hidden', !state.isAdmin);
  byId('nav-btn-admin')?.classList.toggle('hidden', !state.isAdmin);
  byId('nav-btn-admin-login')?.classList.toggle('hidden', state.isAdmin);
  byId('nav-btn-admin-logout')?.classList.toggle('hidden', !state.isAdmin);

  const logoutLabel = byId('nav-admin-logout-user');
  if (logoutLabel) {
    logoutLabel.textContent = state.adminUser ? `Salir (${state.adminUser})` : 'Salir';
  }

  const secUserInput = byId('sec-admin-user');
  if (secUserInput && state.adminUser) {
    secUserInput.value = state.adminUser;
  }

  if (!state.isAdmin && state.appView !== 'store') {
    switchAppView('store');
  }
}

export function requireAdmin(targetView = 'admin') {
  if (state.isAdmin) return true;
  openAdminLoginModal(targetView);
  return false;
}

export function openAdminLoginModal(targetView = 'admin') {
  state.pendingAdminView = targetView || 'admin';
  const errBox = byId('admin-login-error');
  const form = byId('admin-login-form');
  if (errBox) {
    errBox.textContent = '';
    errBox.classList.add('hidden');
  }
  if (form) form.reset();
  byId('admin-login-modal')?.classList.remove('hidden');
  setTimeout(() => byId('admin-login-user')?.focus(), 50);
}

export function closeAdminLoginModal() {
  byId('admin-login-modal')?.classList.add('hidden');
}

export function toggleAdminPassVisibility() {
  const input = byId('admin-login-pass');
  if (!input) return;
  input.type = input.type === 'password' ? 'text' : 'password';
}

export async function checkAdminSession() {
  try {
    const res = await fetchAdminSession();
    state.isAdmin = res.ok && !!res.data.authenticated;
    state.adminUser = state.isAdmin ? res.data.username || '' : '';
  } catch {
    state.isAdmin = false;
    state.adminUser = '';
  }

  updateAdminUI();
  if (!state.isAdmin && shouldAutoOpenAdminLogin()) {
    openAdminLoginModal('admin');
  }
}

export async function handleAdminLogin(event) {
  event.preventDefault();
  const username = byId('admin-login-user').value.trim();
  const password = byId('admin-login-pass').value;
  const errBox = byId('admin-login-error');
  const submitBtn = byId('admin-login-submit');

  errBox.classList.add('hidden');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Verificando...';

  try {
    const { ok, status, data } = await loginAdmin(username, password);
    if (!ok) {
      errBox.textContent =
        status === 404 || status === 405
          ? 'Tu servidor aún está con la versión anterior. Detén la terminal (Ctrl + C) y ejecuta de nuevo: npm start'
          : data.error || 'No se pudo iniciar sesión.';
      errBox.classList.remove('hidden');
      return;
    }

    state.isAdmin = true;
    state.adminUser = data.username || username;
    updateAdminUI();
    closeAdminLoginModal();
    const target = state.pendingAdminView === 'barcode' ? 'barcode' : 'admin';
    switchAppView(target);
    showToast(`Bienvenido, ${state.adminUser} 🔓`);
  } catch {
    errBox.textContent = 'No se pudo conectar con el servidor. Inicia la app con "npm start".';
    errBox.classList.remove('hidden');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Ingresar como Administrador';
  }
}

export async function logoutAdmin() {
  try {
    await logoutAdminSession();
  } catch {
    // Aun sin red limpiamos el estado local
  }
  state.isAdmin = false;
  state.adminUser = '';
  updateAdminUI();
  switchAppView('store');
  showToast('Sesión de administrador cerrada 🔒');
}

export async function handleUpdateAdminCredentials(event) {
  event.preventDefault();
  if (!requireAdmin('admin')) return;

  const newUsername = byId('sec-admin-user').value.trim();
  const currentPassword = byId('sec-admin-current-pass').value;
  const newPassword = byId('sec-admin-new-pass').value;
  const confirmPassword = byId('sec-admin-confirm-pass').value;

  if (newPassword && newPassword !== confirmPassword) {
    showToast('La nueva contraseña y su confirmación no coinciden ⚠️');
    return;
  }

  try {
    const { ok, data } = await updateAdminCredentials({
      currentPassword,
      newUsername,
      newPassword
    });
    if (!ok) {
      showToast(data.error || 'No se pudieron actualizar las credenciales ⚠️');
      return;
    }

    state.adminUser = data.username || newUsername;
    updateAdminUI();
    byId('sec-admin-current-pass').value = '';
    byId('sec-admin-new-pass').value = '';
    byId('sec-admin-confirm-pass').value = '';
    showToast('Usuario / contraseña de administrador actualizados 🔐');
  } catch {
    showToast('Error al conectar con el servidor ⚠️');
  }
}

export function bindAuthEvents() {
  window.addEventListener('hashchange', () => {
    if (!state.isAdmin && shouldAutoOpenAdminLogin()) {
      openAdminLoginModal('admin');
    }
  });
}
