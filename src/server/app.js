const { createAdminRouter } = require('./routes/admin.routes');
const { createStaticHandler } = require('./middleware/static.handler');

/**
 * Construye el request handler principal combinando API y archivos estáticos.
 * @param {{ config: ReturnType<import('./config').createConfig>, authService: ReturnType<import('./services/auth.service').createAuthService> }} deps
 */
function createApp({ config, authService }) {
  const handleAdminRoutes = createAdminRouter(authService, config);
  const serveStatic = createStaticHandler(config.publicDir);

  return function requestHandler(req, res) {
    let cleanUrl;
    try {
      cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Bad Request');
    }

    if (cleanUrl.startsWith('/api/')) {
      return handleAdminRoutes(req, res, cleanUrl);
    }

    return serveStatic(req, res, cleanUrl);
  };
}

module.exports = { createApp };
