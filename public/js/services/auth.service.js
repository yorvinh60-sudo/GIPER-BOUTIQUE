async function requestJson(url, options = {}) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    ...options
  });
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  return { ok: res.ok, status: res.status, data };
}

export function fetchAdminSession() {
  return requestJson('/api/admin/session');
}

export function loginAdmin(username, password) {
  return requestJson('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password })
  });
}

export function logoutAdminSession() {
  return requestJson('/api/admin/logout', { method: 'POST' });
}

export function updateAdminCredentials(payload) {
  return requestJson('/api/admin/credentials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
}
