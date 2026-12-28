const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * Genera un hash scrypt con salt aleatorio.
 * @param {string} password
 * @param {string} [salt]
 */
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

/**
 * Verifica una contraseña contra el registro almacenado en tiempo constante.
 * @param {string} password
 * @param {{ salt?: string, hash?: string }} record
 */
function verifyPassword(password, record) {
  if (!record || !record.salt || !record.hash) return false;
  const derived = crypto.scryptSync(String(password), record.salt, 64);
  const expected = Buffer.from(record.hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function parseCookies(cookieHeader = '') {
  const out = {};
  cookieHeader.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  });
  return out;
}

/**
 * Servicio de autenticación, sesiones en memoria y rate-limiting para administrador.
 * @param {ReturnType<import('../config').createConfig>} config
 */
function createAuthService(config) {
  const sessions = new Map();
  const loginAttempts = new Map();

  function ensureDataDir() {
    const dir = path.dirname(config.authFile);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  function loadOrInitCredentials() {
    ensureDataDir();
    if (!fs.existsSync(config.authFile)) {
      const { salt, hash } = hashPassword(config.defaultAdminPass);
      const record = {
        username: config.defaultAdminUser,
        salt,
        hash,
        updatedAt: new Date().toISOString()
      };
      fs.writeFileSync(config.authFile, JSON.stringify(record, null, 2), 'utf8');
      return record;
    }
    return JSON.parse(fs.readFileSync(config.authFile, 'utf8'));
  }

  let credentials = loadOrInitCredentials();

  function saveCredentials(record) {
    ensureDataDir();
    fs.writeFileSync(config.authFile, JSON.stringify(record, null, 2), 'utf8');
    credentials = record;
  }

  function getSession(req) {
    const cookies = parseCookies(req.headers.cookie || '');
    const sid = cookies[config.sessionCookieName];
    if (!sid) return null;
    const session = sessions.get(sid);
    if (!session) return null;
    if (Date.now() > session.expiresAt) {
      sessions.delete(sid);
      return null;
    }
    return { sid, ...session };
  }

  function checkRateLimit(ip) {
    const entry = loginAttempts.get(ip);
    if (!entry) return null;
    if (Date.now() - entry.lastAttempt > config.lockoutMs) {
      loginAttempts.delete(ip);
      return null;
    }
    if (entry.count >= config.maxLoginAttempts) {
      const secs = Math.ceil((config.lockoutMs - (Date.now() - entry.lastAttempt)) / 1000);
      return `Demasiados intentos fallidos. Espera ${secs}s antes de volver a intentar.`;
    }
    return null;
  }

  function recordFailedAttempt(ip) {
    const entry = loginAttempts.get(ip) || { count: 0, lastAttempt: 0 };
    entry.count += 1;
    entry.lastAttempt = Date.now();
    loginAttempts.set(ip, entry);
  }

  function authenticate(username, password, ip = 'unknown') {
    const blockedMsg = checkRateLimit(ip);
    if (blockedMsg) {
      return { ok: false, status: 429, error: blockedMsg };
    }

    const cleanUser = String(username || '').trim().toLowerCase();
    if (cleanUser !== credentials.username.toLowerCase() || !verifyPassword(password, credentials)) {
      recordFailedAttempt(ip);
      return { ok: false, status: 401, error: 'Usuario o contraseña incorrectos.' };
    }

    loginAttempts.delete(ip);
    const sid = crypto.randomBytes(32).toString('hex');
    sessions.set(sid, {
      username: credentials.username,
      expiresAt: Date.now() + config.sessionTtlMs
    });

    return { ok: true, sid, username: credentials.username };
  }

  function destroySession(sid) {
    if (sid) sessions.delete(sid);
  }

  function updateCredentials({ currentPassword, newUsername, newPassword }) {
    if (!verifyPassword(currentPassword, credentials)) {
      return { ok: false, status: 403, error: 'La contraseña actual no es correcta.' };
    }

    const cleanUsername = String(newUsername || '').trim();
    if (cleanUsername.length < 3) {
      return { ok: false, status: 400, error: 'El usuario debe tener al menos 3 caracteres.' };
    }

    const cleanNewPass = String(newPassword || '');
    if (cleanNewPass && cleanNewPass.length < 6) {
      return { ok: false, status: 400, error: 'La nueva contraseña debe tener al menos 6 caracteres.' };
    }

    const next = {
      username: cleanUsername,
      salt: credentials.salt,
      hash: credentials.hash,
      updatedAt: new Date().toISOString()
    };

    if (cleanNewPass) {
      const hashed = hashPassword(cleanNewPass);
      next.salt = hashed.salt;
      next.hash = hashed.hash;
    }

    saveCredentials(next);

    for (const [sid, session] of sessions.entries()) {
      sessions.set(sid, { ...session, username: next.username });
    }

    return { ok: true, username: next.username };
  }

  return {
    getSession,
    authenticate,
    destroySession,
    updateCredentials
  };
}

module.exports = { createAuthService, hashPassword, verifyPassword };
