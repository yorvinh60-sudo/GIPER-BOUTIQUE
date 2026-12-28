import { DEFAULT_SETTINGS } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId } from '../../core/dom.js';
import { formatSoles } from '../../core/formatters.js';

const hooks = {
  requireAdmin: () => false,
  onAdminView: () => {},
  onBarcodeView: () => {},
  onAdminTab: () => {},
  onSyncAll: () => {}
};

export function registerNavigationHooks(newHooks) {
  Object.assign(hooks, newHooks);
}

export function switchAppView(view) {
  if ((view === 'barcode' || view === 'admin') && !hooks.requireAdmin(view)) {
    return;
  }
  state.appView = view;
  ['store', 'barcode', 'admin'].forEach((v) => {
    byId(`view-${v}`)?.classList.toggle('hidden', v !== view);
    const btn = byId(`nav-btn-${v}`);
    if (!btn) return;
    const hiddenClass = (v === 'barcode' || v === 'admin') && !state.isAdmin ? 'hidden ' : '';
    btn.className =
      v === view
        ? `${hiddenClass}shrink-0 px-3 sm:px-4 py-1.5 rounded-full font-semibold transition-all bg-roseaccent text-white flex items-center gap-1.5`
        : `${hiddenClass}shrink-0 px-3 sm:px-4 py-1.5 rounded-full font-semibold transition-all text-white/80 hover:text-white flex items-center gap-1.5`;
  });

  if (view === 'admin') hooks.onAdminView();
  if (view === 'barcode') hooks.onBarcodeView();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function switchScreenMode(mode) {
  state.screenMode = mode;
  document.body.classList.toggle('mobile-mode', mode === 'mobile');
  document.body.classList.toggle('desktop-mode', mode === 'desktop');
  const btnM = byId('btn-screen-mobile');
  const btnD = byId('btn-screen-desktop');
  if (btnM) {
    btnM.className =
      mode === 'mobile'
        ? 'px-3 py-1.5 rounded-full font-medium transition-all bg-white text-charcoal flex items-center gap-1'
        : 'px-3 py-1.5 rounded-full font-medium transition-all text-white/80 hover:text-white flex items-center gap-1';
  }
  if (btnD) {
    btnD.className =
      mode === 'desktop'
        ? 'px-3 py-1.5 rounded-full font-medium transition-all bg-white text-charcoal flex items-center gap-1'
        : 'px-3 py-1.5 rounded-full font-medium transition-all text-white/80 hover:text-white flex items-center gap-1';
  }
}

export function switchAdminTab(tab) {
  state.adminTab = tab;
  ['products', 'social', 'categories', 'settings'].forEach((t) => {
    byId(`admin-panel-${t}`)?.classList.toggle('hidden', t !== tab);
    const btn = byId(`admin-tab-${t}`);
    if (!btn) return;
    btn.className =
      t === tab
        ? 'touch-btn shrink-0 flex-1 px-3 rounded-xl text-xs font-semibold transition-all bg-charcoal text-white'
        : 'touch-btn shrink-0 flex-1 px-3 rounded-xl text-xs font-semibold transition-all text-warmgray hover:text-charcoal';
  });
  hooks.onAdminTab(tab);
}

export function applySettingsToUI() {
  const s = state.settings;
  const upperName = (s.storeName || 'Giper Boutique').toUpperCase();
  byId('top-bar-address').textContent = s.address;
  byId('header-store-name').textContent = upperName;
  byId('hero-desc').textContent = s.description;
  byId('hero-fb-link').href = s.facebookUrl || DEFAULT_SETTINGS.facebookUrl;
  byId('hero-ig-link').href = s.instagramUrl || DEFAULT_SETTINGS.instagramUrl;
  byId('social-fb-link').href = s.facebookUrl || DEFAULT_SETTINGS.facebookUrl;
  byId('social-ig-link').href = s.instagramUrl || DEFAULT_SETTINGS.instagramUrl;
  byId('visit-address').textContent = s.address;
  byId('visit-hours').textContent = s.hours;
  byId('visit-maps-link').href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`;
  byId('visit-yape-info').textContent = `Yape / Plin: ${s.yapeNumber} · ${s.yapeHolder}`;
  byId('visit-shipping-info').innerHTML = `
    🏡 Recojo en tienda: <strong>Gratis</strong><br />
    🛵 Delivery Tarapoto: <strong>${formatSoles(s.feeLocal)}</strong><br />
    📦 Provincia (Shalom / Olva): <strong>${formatSoles(s.feeProvince)}</strong>
  `;
  byId('footer-store-name').textContent = upperName;
  byId('footer-store-address').textContent = `${s.address} · @giper_boutique`;

  byId('cart-pickup-addr').textContent = s.address;
  byId('cart-fee-local-label').textContent = formatSoles(s.feeLocal);
  byId('cart-fee-prov-label').textContent = formatSoles(s.feeProvince);
  byId('cart-yape-hint').textContent = `Yape / Plin: ${s.yapeNumber} · ${s.yapeHolder}`;
  byId('tag-store-name').textContent = upperName;
  byId('tag-store-addr').textContent = s.address;
}

export function syncAllViews() {
  applySettingsToUI();
  hooks.onSyncAll();
}
