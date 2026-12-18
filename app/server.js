// Sample web application for AccuKnox DevOps Trainee assignment.
// Zero external dependencies: Node.js built-in http module only,
// so the Docker image stays small and builds fast in CI.
const http = require('http');
const os = require('os');

const PORT = process.env.PORT || 3000;
const APP_NAME = process.env.APP_NAME || 'accuknox-devops-app';
const VERSION = process.env.APP_VERSION || '1.0.0';
const STARTED_AT = Date.now();

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body, null, 2));
}

function homePage() {
  const uptime = Math.round(process.uptime());
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AccuKnox DevOps Trainee Assignment — ${APP_NAME}</title>
<style>
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:radial-gradient(1000px 500px at 20% -10%,#1e3a5f 0,transparent 60%),radial-gradient(900px 500px at 90% 0,#3b1d5e 0,transparent 55%),#0b0f1e;color:#e8ecf6;min-height:100vh;padding:32px 20px 48px}
.wrap{max-width:1080px;margin:0 auto}
.badge{display:inline-flex;gap:8px;align-items:center;background:rgba(34,197,94,.14);color:#4ade80;border:1px solid rgba(74,222,128,.4);padding:6px 14px;border-radius:999px;font-size:13px;font-weight:600;letter-spacing:.04em}
.dot{width:9px;height:9px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 0 rgba(34,197,94,.7);animation:pulse 1.8s infinite}
@keyframes pulse{70%{box-shadow:0 0 0 9px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}
h1{font-size:clamp(32px,5vw,54px);line-height:1.08;margin:18px 0 12px;letter-spacing:-.02em}
h1 .grad{background:linear-gradient(90deg,#38bdf8,#a78bfa,#fb923c);-webkit-background-clip:text;background-clip:text;color:transparent}
.sub{color:#9aa7c2;font-size:17px;max-width:720px;line-height:1.6}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;margin:30px 0}
.card{background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:20px;backdrop-filter:blur(8px)}
.card .label{font-size:12px;text-transform:uppercase;letter-spacing:.14em;color:#8b98b8;margin-bottom:8px}
.card .value{font-size:26px;font-weight:750;word-break:break-word}
.card .hint{color:#8b98b8;font-size:13px;margin-top:6px}
.up{color:#4ade80}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:19px!important}
h2{font-size:21px;margin:34px 0 16px}
.pipe{display:flex;flex-wrap:wrap;gap:10px;align-items:stretch}
.stage{flex:1 1 150px;background:linear-gradient(160deg,rgba(56,189,248,.14),rgba(167,139,250,.10));border:1px solid rgba(148,163,255,.28);border-radius:16px;padding:18px;text-align:center}
.stage b{display:block;font-size:16px;margin:8px 0 4px}.stage span{color:#9aa7c2;font-size:13px;line-height:1.45;display:block}
.arrow{align-self:center;color:#38bdf8;font-size:22px;font-weight:800}
.scripts{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px}
.script{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.09);border-radius:16px;padding:18px}
.script code{color:#7dd3fc;font-size:14px;word-break:break-all}.script p{color:#9aa7c2;font-size:14px;margin-top:8px;line-height:1.55}
.links{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
.links a{color:#0b0f1e;background:linear-gradient(90deg,#38bdf8,#a78bfa);text-decoration:none;font-weight:750;padding:12px 20px;border-radius:12px}
.links a.ghost{background:transparent;color:#cbd5f5;border:1px solid rgba(255,255,255,.22)}
footer{margin-top:44px;padding-top:20px;border-top:1px solid rgba(255,255,255,.09);color:#8b98b8;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:14px}
footer b{color:#fb923c}
</style></head>
<body><main class="wrap">
<span class="badge"><span class="dot"></span> APPLICATION UP</span>
<h1>AccuKnox <span class="grad">DevOps Trainee</span><br>Assignment</h1>
<p class="sub">A zero-dependency Node.js application containerised with Docker, tested and shipped by a CI/CD pipeline, and deployed on Kubernetes with rolling updates, probes and resource limits.</p>

<section class="grid">
<div class="card"><div class="label">Status</div><div class="value up">● App UP</div><div class="hint">Health endpoint responding</div></div>
<div class="card"><div class="label">Version</div><div class="value mono">v${VERSION}</div><div class="hint">${APP_NAME}</div></div>
<div class="card"><div class="label">Hostname</div><div class="value mono">${os.hostname()}</div><div class="hint">Container / pod identity</div></div>
<div class="card"><div class="label">Uptime</div><div class="value mono" id="uptime">${uptime}s</div><div class="hint">Live, updates every second</div></div>
</section>

<h2>🚀 Delivery pipeline</h2>
<section class="pipe">
<div class="stage">💻<b>Code</b><span>Node.js app + automated tests</span></div><div class="arrow">→</div>
<div class="stage">🐳<b>Docker</b><span>Multi-stage image, non-root user</span></div><div class="arrow">→</div>
<div class="stage">⚙️<b>CI/CD</b><span>GitHub Actions test, build &amp; push to GHCR</span></div><div class="arrow">→</div>
<div class="stage">☸️<b>Kubernetes</b><span>Deployment, Service, Ingress, rolling update</span></div>
</section>

<h2>🛠️ Automation scripts</h2>
<section class="scripts">
<div class="script"><code>system_health_monitor.py</code><p>CPU, memory, disk and process monitoring with threshold alerts.</p></div>
<div class="script"><code>backup_automation.sh</code><p>Timestamped compressed backups with verification and success/failure logging.</p></div>
<div class="script"><code>log_analyzer.py</code><p>NGINX log analysis: 404 count, top pages and top client IPs.</p></div>
<div class="script"><code>app_health_checker.py</code><p>HTTP uptime checker with retries and clear UP / DOWN reporting.</p></div>
</section>

<div class="links"><a href="/health">Open /health →</a><a class="ghost" href="/info">Open /info</a></div>

<footer><span>Built by <b>Vinit Shimpi</b></span><span><b>#buildwithvinit</b> · Docker · CI/CD · Kubernetes</span></footer>
</main>
<script>
const startedAt=${STARTED_AT};
function tick(){const s=Math.floor((Date.now()-startedAt)/1000);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),r=s%60;document.getElementById('uptime').textContent=(h?h+'h ':'')+(m?m+'m ':'')+r+'s';}
tick();setInterval(tick,1000);
</script>
</body></html>`;
}

const server = http.createServer((req, res) => {
  if (req.url === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(homePage());
  } else if (req.url === '/health' && req.method === 'GET') {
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
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

module.exports = server;
