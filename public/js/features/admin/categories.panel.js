import { QUICK_EMOJIS } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { saveAllToStorage } from '../../core/storage.js';
import { showToast, openConfirmModal } from '../../core/formatters.js';

let onSyncAll = () => {};

export function registerCategoriesHooks(cb) {
  onSyncAll = cb;
}

function renderEmojiQuickPicker() {
  byId('emoji-quick-picker').innerHTML = QUICK_EMOJIS.map(
    (em) => `
      <button type="button" data-action="pick-emoji" data-emoji="${escapeHtml(em)}" class="w-9 h-9 rounded-xl bg-cream hover:bg-blushSoft border border-blush/50 text-base flex items-center justify-center">${escapeHtml(em)}</button>
    `
  ).join('');
}

export function renderAdminCategories() {
  renderEmojiQuickPicker();
  const list = byId('admin-categories-list');
  list.innerHTML = state.categories
    .map((c) => {
      const count = state.products.filter((p) => p.category === c.name).length;
      return `
        <div class="bg-white rounded-2xl p-4 border border-blush/50 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shrink-0" style="background-color:${escapeHtml(c.color || '#F6E8EA')}">${escapeHtml(c.emoji)}</span>
            <div class="min-w-0">
              <h4 class="text-sm font-bold text-charcoal truncate">${escapeHtml(c.name)}</h4>
              <p class="text-[11px] text-warmgray">Prefijo: <strong class="font-mono text-roseaccentDark">${escapeHtml(c.prefix)}</strong> · ${count} ${count === 1 ? 'prenda' : 'prendas'}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-action="cat-edit" data-id="${escapeHtml(c.id)}" class="px-3 py-1.5 rounded-full bg-cream hover:bg-blushSoft text-xs font-semibold text-charcoal border border-blush/50">✏️</button>
            <button type="button" data-action="cat-delete" data-id="${escapeHtml(c.id)}" class="px-3 py-1.5 rounded-full bg-cream hover:bg-red-50 text-xs text-red-600 border border-blush/40">🗑️</button>
          </div>
        </div>
      `;
    })
    .join('');
}

export function resetCategoryForm() {
  byId('category-form').reset();
  byId('cf-edit-id').value = '';
  byId('cf-emoji').value = '👗';
  byId('cat-form-title').textContent = '+ Nueva Categoría';
  byId('cf-submit-btn').textContent = 'Guardar Categoría';
  byId('cat-form-cancel').classList.add('hidden');
}

export function handleSaveCategory(event) {
  event.preventDefault();
  const editId = byId('cf-edit-id').value;
  const name = byId('cf-name').value.trim();
  const prefix = byId('cf-prefix').value.trim().toUpperCase().slice(0, 3) || 'CAT';
  const emoji = byId('cf-emoji').value.trim() || '✨';

  if (editId) {
    const cat = state.categories.find((c) => c.id === editId);
    if (cat) {
      const oldName = cat.name;
      cat.name = name;
      cat.prefix = prefix;
      cat.emoji = emoji;
      state.products.forEach((p) => {
        if (p.category === oldName) p.category = name;
      });
    }
    showToast(`Categoría "${name}" actualizada ✅`);
  } else {
    if (state.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      showToast('Ya existe una categoría con ese nombre ⚠️');
      return;
    }
    state.categories.push({ id: `cat-${Date.now()}`, name, prefix, emoji, color: '#F6E8EA' });
    showToast(`Categoría "${name}" creada ✨`);
  }

  saveAllToStorage();
  resetCategoryForm();
  onSyncAll();
}

function editCategory(id) {
  const c = state.categories.find((x) => x.id === id);
  if (!c) return;
  byId('cf-edit-id').value = c.id;
  byId('cf-name').value = c.name;
  byId('cf-prefix').value = c.prefix;
  byId('cf-emoji').value = c.emoji;
  byId('cat-form-title').textContent = '✏️ Editar Categoría';
  byId('cf-submit-btn').textContent = 'Actualizar Categoría';
  byId('cat-form-cancel').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function confirmDeleteCategory(id) {
  if (state.categories.length <= 1) {
    showToast('Debes mantener al menos una categoría ⚠️');
    return;
  }
  const c = state.categories.find((x) => x.id === id);
  if (!c) return;
  openConfirmModal(
    'Eliminar categoría',
    `¿Eliminar "${c.name}"? Las prendas de esta categoría permanecerán en tu catálogo.`,
    () => {
      state.categories = state.categories.filter((x) => x.id !== id);
      if (state.storeCategory === c.name) state.storeCategory = 'Todas';
      saveAllToStorage();
      onSyncAll();
      showToast('Categoría eliminada 🗑️');
    }
  );
}

export function bindCategoriesEvents() {
  delegate(byId('emoji-quick-picker'), 'click', {
    'pick-emoji': (el) => {
      byId('cf-emoji').value = el.dataset.emoji || '👗';
    }
  });

  delegate(byId('admin-categories-list'), 'click', {
    'cat-edit': (el) => editCategory(el.dataset.id),
    'cat-delete': (el) => confirmDeleteCategory(el.dataset.id)
  });
}
