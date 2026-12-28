const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

test('escapeHtml neutraliza caracteres peligrosos XSS', async () => {
  const { escapeHtml } = await import('../public/js/core/dom.js');
  const escaped = escapeHtml('<script>alert("xss")</script> & \'test\'');
  assert.equal(escaped, '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;');
});

test('getBarcodeCode y generateAutoSku generan códigos válidos', async () => {
  const { getBarcodeCode, generateAutoSku } = await import('../public/js/core/barcode.js');
  const { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } = await import('../public/js/config/defaults.js');

  assert.equal(getBarcodeCode('GIP-VES-001', 'Estándar'), 'GIP-VES-001-EST');
  assert.equal(getBarcodeCode('GIP-VES-001', 'm'), 'GIP-VES-001-M');

  const nextVes = generateAutoSku('Vestidos', DEFAULT_CATEGORIES, DEFAULT_PRODUCTS);
  assert.equal(nextVes, 'GIP-VES-003');

  const nextUnknown = generateAutoSku('Otra', DEFAULT_CATEGORIES, DEFAULT_PRODUCTS);
  assert.equal(nextUnknown, 'GIP-GEN-001');
});

test('public/index.html no contiene handlers inline ni referencias rotas', () => {
  const publicDir = path.resolve(__dirname, '..', 'public');
  const html = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');

  assert.equal(/\son(?:click|change|input|submit|error)=/i.test(html), false);

  const localRefs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((m) => m[1])
    .filter((ref) => !ref.startsWith('http') && !ref.startsWith('#'));

  assert.ok(localRefs.length >= 3);
  for (const ref of localRefs) {
    const cleanRel = ref.replace(/^\/+/, '');
    assert.equal(fs.existsSync(path.join(publicDir, cleanRel)), true, `Falta archivo: ${ref}`);
  }
});
