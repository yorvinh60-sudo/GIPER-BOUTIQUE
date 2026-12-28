import { state } from './state.js';
import { byId } from './dom.js';

let toastTimer = null;

export function formatSoles(amount) {
  return `S/ ${Number(amount || 0).toFixed(2)}`;
}

export function showToast(message) {
  const el = byId('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
}

export function buildElegantSvgFallback(label) {
  const safeLabel = String(label || 'Giper Boutique').replace(/[<>&"']/g, '').slice(0, 26);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="600" viewBox="0 0 500 600">
    <rect width="500" height="600" fill="#F6E8EA"/>
    <rect x="24" y="24" width="452" height="552" rx="24" fill="none" stroke="#E8B4B8" stroke-width="3" stroke-dasharray="8 6"/>
    <text x="250" y="275" text-anchor="middle" font-family="Georgia, serif" font-size="26" font-weight="bold" fill="#C97A7E">GIPER BOUTIQUE</text>
    <text x="250" y="315" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#6A6260">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

/**
 * Instala manejo de fallback para imágenes rotas dentro de un contenedor.
 * @param {HTMLElement | Document | null} root
 */
export function bindImageFallbacks(root) {
  if (!root) return;
  root.addEventListener(
    'error',
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement)) return;
      if (img.dataset.fallbackApplied === '1') return;
      img.dataset.fallbackApplied = '1';
      img.src = buildElegantSvgFallback(img.dataset.fallbackLabel || img.alt || 'Giper Boutique');
    },
    true
  );
}

export async function copyToClipboard(text, successMessage = 'Copiado ✅') {
  const content = String(text ?? '');
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(content);
      if (successMessage) showToast(successMessage);
      return true;
    }
  } catch {
    // Continúa con fallback clásico si el contexto restringe navigator.clipboard
  }

  const temp = document.createElement('textarea');
  temp.value = content;
  temp.setAttribute('readonly', '');
  temp.style.position = 'fixed';
  temp.style.opacity = '0';
  document.body.appendChild(temp);
  temp.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(temp);
  if (ok && successMessage) showToast(successMessage);
  return ok;
}

export function downloadDataUrl(dataUrl, filename) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  link.click();
}

export function compressImageFile(file, maxDim = 800, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Error al leer archivo'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen inválida'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function openConfirmModal(title, message, onConfirm) {
  byId('cm-title').textContent = title;
  byId('cm-message').textContent = message;
  state.confirmCallback = onConfirm;
  byId('cm-ok-btn').onclick = () => {
    closeConfirmModal();
    if (typeof state.confirmCallback === 'function') state.confirmCallback();
  };
  byId('confirm-modal').classList.remove('hidden');
}

export function closeConfirmModal() {
  byId('confirm-modal').classList.add('hidden');
}
