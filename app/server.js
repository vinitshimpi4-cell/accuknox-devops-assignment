// Sample web application for AccuKnox DevOps Trainee assignment.
// Zero external dependencies: uses only Node.js built-in http module,
// so the Docker image stays small and builds fast in CI.
const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'accuknox-devops-app';
const VERSION = process.env.APP_VERSION || '1.0.0';

function sendJson(res, status, body) {
  const payload = JSON.stringify(body, null, 2);
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(payload);
}

const server = http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!DOCTYPE html>
<html><head><title>${APP_NAME}</title></head>
<body style="font-family:sans-serif;text-align:center;margin-top:60px">
<h1>AccuKnox DevOps Trainee Assignment</h1>
<p>Sample application deployed with Docker, CI/CD and Kubernetes.</p>
<p>Version: ${VERSION} | Host: ${os.hostname()}</p>
<p><a href="/health">/health</a> | <a href="/info">/info</a></p>
<p>#buildwithvinit</p>
</body></html>`);
  } else if (req.url === '/health' && req.method === 'GET') {
    // Used by Kubernetes liveness/readiness probes and the health checker script.
    sendJson(res, 200, { status: 'UP', app: APP_NAME, version: VERSION, uptimeSeconds: Math.round(process.uptime()) });
  } else if (req.url === '/info' && req.method === 'GET') {
    sendJson(res, 200, {
      app: APP_NAME, version: VERSION, hostname: os.hostname(),
      platform: os.platform(), nodeVersion: process.version,
      environment: process.env.NODE_ENV || 'development'
    });
  } else {
    sendJson(res, 404, { error: 'Not Found', path: req.url });
  }
});

if (require.main === module) {
  server.listen(PORT, () => console.log(`${APP_NAME} v${VERSION} listening on port ${PORT}`));
  // Graceful shutdown so Kubernetes rolling updates do not drop requests.
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

module.exports = server;
