function sendJson(res, status, body, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(JSON.stringify(body));
}

function readJsonBody(req, maxBytes = 16 * 1024) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function buildSessionCookie(name, value, maxAgeSeconds) {
  return `${name}=${encodeURIComponent(value)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}`;
}

/**
 * Enrutador para /api/admin/*.
 * @param {ReturnType<import('../services/auth.service').createAuthService>} authService
 * @param {ReturnType<import('../config').createConfig>} config
 */
function createAdminRouter(authService, config) {
  return async function handleAdminRoutes(req, res, cleanUrl) {
    if (cleanUrl === '/api/admin/session' && req.method === 'GET') {
      const session = authService.getSession(req);
      return sendJson(res, 200, {
        authenticated: !!session,
        username: session ? session.username : null
      });
    }

    if (cleanUrl === '/api/admin/login' && req.method === 'POST') {
      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: 'Solicitud inválida.' });
      }

      const ip = req.socket?.remoteAddress || 'unknown';
      const result = authService.authenticate(body.username, body.password, ip);
      if (!result.ok) {
        return sendJson(res, result.status, { error: result.error });
      }

      return sendJson(
        res,
        200,
        { ok: true, username: result.username },
        { 'Set-Cookie': buildSessionCookie(config.sessionCookieName, result.sid, config.sessionTtlMs / 1000) }
      );
    }

    if (cleanUrl === '/api/admin/logout' && req.method === 'POST') {
      const session = authService.getSession(req);
      if (session) authService.destroySession(session.sid);
      return sendJson(
        res,
        200,
        { ok: true },
        { 'Set-Cookie': buildSessionCookie(config.sessionCookieName, '', 0) }
      );
    }

    if (cleanUrl === '/api/admin/credentials' && req.method === 'POST') {
      const session = authService.getSession(req);
      if (!session) {
        return sendJson(res, 401, { error: 'Debes iniciar sesión como administrador.' });
      }

      let body;
      try {
        body = await readJsonBody(req);
      } catch {
        return sendJson(res, 400, { error: 'Solicitud inválida.' });
      }

      const result = authService.updateCredentials(body);
      if (!result.ok) {
        return sendJson(res, result.status, { error: result.error });
      }

      return sendJson(res, 200, { ok: true, username: result.username });
    }

    return sendJson(res, 404, { error: 'Endpoint no encontrado.' });
  };
}

module.exports = { createAdminRouter };
