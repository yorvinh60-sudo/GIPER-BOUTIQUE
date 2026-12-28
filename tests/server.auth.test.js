const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { createConfig } = require('../src/server/config');
const { createAuthService } = require('../src/server/services/auth.service');
const { createApp } = require('../src/server/app');

function startTestServer(overrides = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'giper-test-'));
  const config = createConfig({
    port: 0,
    dataDir: tmpDir,
    authFile: path.join(tmpDir, 'admin-auth.json'),
    maxLoginAttempts: 3,
    lockoutMs: 60_000,
    ...overrides
  });
  const authService = createAuthService(config);
  const app = createApp({ config, authService });
  const server = http.createServer(app);

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        tmpDir,
        close: () =>
          new Promise((done) => {
            server.close(() => {
              fs.rmSync(tmpDir, { recursive: true, force: true });
              done();
            });
          })
      });
    });
  });
}

test('sirve public/index.html y bloquea archivos privados fuera de public/', async () => {
  const srv = await startTestServer();
  try {
    const rHome = await fetch(`${srv.baseUrl}/`);
    assert.equal(rHome.status, 200);
    const html = await rHome.text();
    assert.match(html, /Giper Boutique/);

    const rRootPkg = await fetch(`${srv.baseUrl}/package.json`);
    assert.equal(rRootPkg.status, 404);

    const traversalStatus = await new Promise((resolve, reject) => {
      const url = new URL(srv.baseUrl);
      const req = http.get(
        { hostname: url.hostname, port: url.port, path: '/../package.json' },
        (res) => {
          res.resume();
          resolve(res.statusCode);
        }
      );
      req.on('error', reject);
    });
    assert.equal(traversalStatus, 403);

    const rDot = await fetch(`${srv.baseUrl}/.gitignore`);
    assert.equal(rDot.status, 403);

    const rData = await fetch(`${srv.baseUrl}/data/admin-auth.json`);
    assert.equal(rData.status, 404);
  } finally {
    await srv.close();
  }
});

test('flujo completo de login, sesión, cambio de credenciales y logout', async () => {
  const srv = await startTestServer();
  try {
    const s0 = await (await fetch(`${srv.baseUrl}/api/admin/session`)).json();
    assert.equal(s0.authenticated, false);

    const bad = await fetch(`${srv.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'incorrecta' })
    });
    assert.equal(bad.status, 401);

    const ok = await fetch(`${srv.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'Admin', password: 'giper2026' })
    });
    assert.equal(ok.status, 200);
    const setCookie = ok.headers.get('set-cookie') || '';
    assert.match(setCookie, /HttpOnly/i);
    const cookie = setCookie.split(';')[0];

    const s1 = await (
      await fetch(`${srv.baseUrl}/api/admin/session`, { headers: { Cookie: cookie } })
    ).json();
    assert.equal(s1.authenticated, true);
    assert.equal(s1.username, 'admin');

    const upd = await fetch(`${srv.baseUrl}/api/admin/credentials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: cookie },
      body: JSON.stringify({
        currentPassword: 'giper2026',
        newUsername: 'gerente',
        newPassword: 'nuevaClave99'
      })
    });
    assert.equal(upd.status, 200);

    await fetch(`${srv.baseUrl}/api/admin/logout`, {
      method: 'POST',
      headers: { Cookie: cookie }
    });

    const s2 = await (
      await fetch(`${srv.baseUrl}/api/admin/session`, { headers: { Cookie: cookie } })
    ).json();
    assert.equal(s2.authenticated, false);

    const okNew = await fetch(`${srv.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'gerente', password: 'nuevaClave99' })
    });
    assert.equal(okNew.status, 200);
  } finally {
    await srv.close();
  }
});

test('bloquea temporalmente tras exceder intentos fallidos de login', async () => {
  const srv = await startTestServer({ maxLoginAttempts: 2 });
  try {
    for (let i = 0; i < 2; i++) {
      const r = await fetch(`${srv.baseUrl}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'bad' })
      });
      assert.equal(r.status, 401);
    }

    const locked = await fetch(`${srv.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'giper2026' })
    });
    assert.equal(locked.status, 429);
  } finally {
    await srv.close();
  }
});
