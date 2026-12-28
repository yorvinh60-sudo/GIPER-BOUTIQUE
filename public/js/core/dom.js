/**
 * Escapa caracteres HTML para evitar XSS en plantillas innerHTML.
 * @param {unknown} value
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function byId(id) {
  return document.getElementById(id);
}

/**
 * Delega eventos click/change/input dentro de un contenedor usando atributos data-action.
 * @param {HTMLElement | Document | null} root
 * @param {string} eventName
 * @param {Record<string, (el: HTMLElement, event: Event) => void>} handlers
 */
export function delegate(root, eventName, handlers) {
  if (!root) return;
  root.addEventListener(eventName, (event) => {
    const target = event.target instanceof Element
      ? event.target.closest('[data-action]')
      : null;
    if (!target || !(target instanceof HTMLElement)) return;
    const action = target.dataset.action;
    const handler = action ? handlers[action] : null;
    if (typeof handler === 'function') {
      handler(target, event);
    }
  });
}
