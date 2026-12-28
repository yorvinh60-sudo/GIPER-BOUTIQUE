const http = require('http');
const { createConfig } = require('./config');
const { createAuthService } = require('./services/auth.service');
const { createApp } = require('./app');

function startServer(overrides = {}) {
  const config = createConfig(overrides);
  const authService = createAuthService(config);
  const app = createApp({ config, authService });

  const server = http.createServer(app);
  server.listen(config.port, () => {
    const addr = server.address();
    const activePort = typeof addr === 'object' && addr ? addr.port : config.port;
    console.log(`Giper Boutique disponible en http://localhost:${activePort}`);
  });
  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
