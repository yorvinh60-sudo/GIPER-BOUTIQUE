const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..', '..');

/**
 * Crea la configuración del servidor combinando variables de entorno y defaults.
 * @param {object} [overrides]
 */
function createConfig(overrides = {}) {
  const dataDir = overrides.dataDir || path.join(ROOT_DIR, 'data');
  return {
    port: Number(overrides.port ?? process.env.PORT ?? 5500),
    rootDir: ROOT_DIR,
    publicDir: overrides.publicDir || path.join(ROOT_DIR, 'public'),
    dataDir,
    authFile: overrides.authFile || path.join(dataDir, 'admin-auth.json'),
    defaultAdminUser: overrides.defaultAdminUser || process.env.ADMIN_USER || 'admin',
    defaultAdminPass: overrides.defaultAdminPass || process.env.ADMIN_PASS || 'giper2026',
    sessionCookieName: 'giper_admin_sid',
    sessionTtlMs: overrides.sessionTtlMs ?? 12 * 60 * 60 * 1000,
    maxLoginAttempts: overrides.maxLoginAttempts ?? 5,
    lockoutMs: overrides.lockoutMs ?? 5 * 60 * 1000
  };
}

module.exports = { createConfig };
