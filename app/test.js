// Simple automated tests run in CI before building the Docker image.
const http = require('http');
process.env.PORT = 0;
const server = require('./server');

function get(port, path) {
  return new Promise((resolve, reject) => {
    http.get(`http://127.0.0.1:${port}${path}`, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    }).on('error', reject);
  });
}

server.listen(0, async () => {
  const port = server.address().port;
  let failed = 0;
  const check = (name, cond) => { console.log(`${cond ? 'PASS' : 'FAIL'}: ${name}`); if (!cond) failed++; };
  try {
    const root = await get(port, '/');
    check('GET / returns 200', root.status === 200);
    check('GET / contains assignment title', root.body.includes('AccuKnox'));
    const health = await get(port, '/health');
    check('GET /health returns 200', health.status === 200);
    check('GET /health status UP', JSON.parse(health.body).status === 'UP');
    const missing = await get(port, '/does-not-exist');
    check('GET unknown route returns 404', missing.status === 404);
  } catch (e) { console.error(e); failed++; }
  server.close();
  console.log(failed === 0 ? 'All tests passed.' : `${failed} test(s) failed.`);
  process.exit(failed === 0 ? 0 : 1);
});
