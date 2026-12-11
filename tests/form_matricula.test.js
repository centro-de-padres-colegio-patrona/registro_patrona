const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');
const { spawnSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

test('el formulario inicializa, restaura y guarda la ficha de cada estudiante', () => {
  const directory = mkdtempSync(join(tmpdir(), 'form-matricula-'));
  try {
    const html = readFileSync(join(__dirname, '../views/form_matricula.html'), 'utf8');
    const browserTest = readFileSync(join(__dirname, 'form_matricula.browser.js'), 'utf8');
    const fixture = html
      .replace('  <script>\n    const params', `  <script>\n${browserTest}\n  </script>\n  <script>\n    const params`);
    const file = join(directory, 'form.html');
    writeFileSync(file, fixture);
    const args = ['--headless', '--disable-gpu', '--disable-extensions', '--no-first-run',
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
