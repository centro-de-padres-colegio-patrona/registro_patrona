const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const http = require('node:http');
const { pathToFileURL } = require('node:url');

test('el formulario inicializa, restaura y guarda la ficha de cada estudiante', () => {
  const directory = mkdtempSync(join(tmpdir(), 'form-matricula-'));
  try {
    const html = readFileSync(join(__dirname, '../views/form_matricula.html'), 'utf8');
    const browserTest = readFileSync(join(__dirname, 'form_matricula.browser.js'), 'utf8');
    const fixture = html
      .replace('<link rel="stylesheet" href="/styles.css">', `<style>${readFileSync(join(__dirname, '../views/styles.css'), 'utf8')}</style>`)
      .replace('  <script>\n    const params', `  <script>\n${browserTest}\n  </script>\n  <script>\n    const params`);
    const file = join(directory, 'form.html');
    writeFileSync(file, fixture);
    const args = ['--headless', '--disable-gpu', '--disable-extensions', '--no-first-run', '--window-size=1440,1000',
      `--user-data-dir=${join(directory, 'profile')}`, '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(file).href];
    if (process.getuid?.() === 0) args.unshift('--no-sandbox');
    const result = spawnSync(process.env.CHROME_BIN || 'google-chrome', args, { encoding: 'utf8', timeout: 30000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    const testResult = result.stdout.match(/data-test-result="([^"]*)"/)?.[1];
    assert.equal(testResult, 'ok', testResult || result.stderr);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('sin sesión sale del panel completo incluso al abrir una matrícula específica', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'form-matricula-logout-'));
  const html = readFileSync(join(__dirname, '../views/form_matricula.html'), 'utf8');
  const requests = [];
  let reportResult;
  const resultPromise = new Promise((resolve) => { reportResult = resolve; });
  const server = http.createServer((req, res) => {
    requests.push(req.url);
    if (req.url === '/') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<script>sessionStorage.setItem("test", "x"); localStorage.setItem("test", "x");</script><iframe src="/form_matricula.html?id_matricula=123"></iframe>');
    } else if (req.url.startsWith('/form_matricula.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(html);
    } else if (req.url.startsWith('/api/matricula/borrador')) {
      res.writeHead(401, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Sin sesión' }));
    } else if (req.url === '/logout') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end('<body><script>fetch("/result?ok=" + (window.top === window && !sessionStorage.length && !localStorage.length));</script></body>');
    } else if (req.url.startsWith('/result?')) {
      res.writeHead(204);
      res.end();
      reportResult(req.url);
    } else {
      res.writeHead(404);
      res.end();
    }
  });
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const args = ['--headless', '--disable-gpu', '--disable-extensions', '--no-first-run',
      `--user-data-dir=${join(directory, 'profile')}`,
      `http://127.0.0.1:${server.address().port}/`];
    if (process.getuid?.() === 0) args.unshift('--no-sandbox');
    const browser = spawn(process.env.CHROME_BIN || 'google-chrome', args, { stdio: 'ignore' });
    const browserExit = new Promise((resolve, reject) => {
      browser.on('error', reject);
      browser.on('close', resolve);
    });
    let timer;
    try {
      const result = await Promise.race([
        resultPromise,
        browserExit.then((status) => { throw new Error(`Chrome terminó inesperadamente: ${status}`); }),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`Tiempo agotado: ${JSON.stringify(requests)}`)), 15000); }),
      ]);
      assert.equal(result, '/result?ok=true', 'Debe limpiar la sesión y navegar la ventana superior');
    } finally {
      clearTimeout(timer);
      browser.kill();
      await browserExit;
    }
    assert(requests.includes('/logout'), 'La navegación superior debe llegar a /logout');
    assert(!requests.includes('/api/config'), 'No deben cargarse datos antes de verificar la sesión');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    rmSync(directory, { recursive: true, force: true });
  }
});
