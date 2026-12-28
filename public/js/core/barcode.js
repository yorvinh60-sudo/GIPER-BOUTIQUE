/**
 * Construye el código CODE128 combinando SKU y talla normalizada.
 * @param {string} sku
 * @param {string} size
 */
export function getBarcodeCode(sku, size) {
  const cleanSize = String(size || 'STD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);
  return `${sku}-${cleanSize}`;
}

/**
 * Genera el siguiente SKU correlativo disponible para una categoría.
 * @param {string} categoryName
 * @param {Array<{ name: string, prefix?: string }>} categories
 * @param {Array<{ sku?: string }>} products
 */
export function generateAutoSku(categoryName, categories, products) {
  const cat = (categories || []).find((c) => c.name === categoryName);
  const prefix = (cat && cat.prefix ? cat.prefix : 'GEN').toUpperCase();
  const base = `GIP-${prefix}-`;
  let maxNum = 0;
  (products || []).forEach((p) => {
    if (p.sku && p.sku.startsWith(base)) {
      const num = parseInt(p.sku.slice(base.length), 10);
      if (!isNaN(num) && num > maxNum) maxNum = num;
    }
  });
  return `${base}${String(maxNum + 1).padStart(3, '0')}`;
}

/**
 * Renderiza un código de barras CODE128 en un elemento SVG usando JsBarcode o fallback SVG.
 * @param {SVGElement | null} svgEl
 * @param {string} codeValue
 * @param {{ width?: number, height?: number, fontSize?: number }} [opts]
 */
export function renderBarcodeSvg(svgEl, codeValue, opts = {}) {
  if (!svgEl) return;
  const width = opts.width || 1.6;
  const height = opts.height || 46;
  const fontSize = opts.fontSize || 11;

  try {
    if (typeof window !== 'undefined' && typeof window.JsBarcode === 'function') {
      window.JsBarcode(svgEl, codeValue, {
        format: 'CODE128',
        lineColor: '#1F1F1F',
        background: '#FFFFFF',
        width,
        height,
        displayValue: true,
        fontSize,
        font: 'monospace',
        margin: 4
      });
      return;
    }
  } catch {
    // Continúa con fallback SVG determinista
  }

  let bars = '';
  let x = 8;
  for (let i = 0; i < codeValue.length; i++) {
    const c = codeValue.charCodeAt(i);
    const w1 = (c % 3) + 1;
    const w2 = ((c >> 2) % 2) + 1;
    bars += `<rect x="${x}" y="4" width="${w1}" height="${height}" fill="#1F1F1F"/>`;
    x += w1 + w2 + 1;
  }
  const totalW = Math.max(x + 8, 160);
  svgEl.setAttribute('viewBox', `0 0 ${totalW} ${height + 20}`);
  svgEl.innerHTML = `<rect width="${totalW}" height="${height + 20}" fill="#FFFFFF"/>${bars}<text x="${totalW / 2}" y="${height + 16}" text-anchor="middle" font-family="monospace" font-size="${fontSize}" fill="#1F1F1F">${codeValue}</text>`;
}
