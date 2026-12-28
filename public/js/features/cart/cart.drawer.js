import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { formatSoles, showToast } from '../../core/formatters.js';
import { closeProductModal } from '../store/product.modal.js';
import { openReceiptModal } from './receipt.modal.js';

export function getShippingCost() {
  if (state.delivery === 'delivery') return Number(state.settings.feeLocal) || 0;
  if (state.delivery === 'provincia') return Number(state.settings.feeProvince) || 0;
  return 0;
}

export function getDeliveryLabel() {
  if (state.delivery === 'delivery') return 'Delivery en Tarapoto';
  if (state.delivery === 'provincia') return 'Envío Provincia (Shalom / Olva)';
  return `Recojo en tienda (${state.settings.address})`;
}

export function updateCartBadges() {
  const total = state.cart.reduce((sum, item) => sum + item.qty, 0);
  byId('header-cart-count').textContent = total;
  byId('bottom-cart-count').textContent = total;
}

export function updateCartTotals() {
  const sub = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const ship = getShippingCost();
  byId('cart-subtotal').textContent = formatSoles(sub);
  byId('cart-shipping').textContent = ship === 0 ? 'Gratis' : formatSoles(ship);
  byId('cart-total').textContent = formatSoles(sub + ship);
}

export function renderCart() {
  const list = byId('cart-items-container');
  const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  byId('cart-count-label').textContent = `${totalItems} ${totalItems === 1 ? 'prenda' : 'prendas'}`;

  const empty = state.cart.length === 0;
  byId('cart-empty-state').classList.toggle('hidden', !empty);
  byId('cart-checkout-steps').classList.toggle('hidden', empty);
  byId('cart-footer').classList.toggle('hidden', empty);

  if (empty) {
    list.innerHTML = '';
    return;
  }

  list.innerHTML = state.cart
    .map(
      (item, idx) => `
      <div class="bg-white rounded-2xl p-3 border border-blush/50 flex items-center gap-3">
        <img src="${escapeHtml(item.img)}" alt="${escapeHtml(item.name)}" data-fallback-label="Giper" class="w-14 h-16 rounded-xl object-cover bg-cream shrink-0" />
        <div class="flex-1 min-w-0">
          <p class="text-xs font-semibold text-charcoal truncate">${escapeHtml(item.name)}</p>
          <p class="text-[11px] text-warmgray">Talla ${escapeHtml(item.size)} · ${escapeHtml(item.sku)}</p>
          <p class="text-xs font-bold text-roseaccentDark mt-0.5">${formatSoles(item.price * item.qty)}</p>
        </div>
        <div class="flex items-center border border-blush/60 rounded-full bg-cream">
          <button type="button" data-action="cart-qty" data-idx="${idx}" data-delta="-1" class="px-2 py-0.5 text-xs font-bold">−</button>
          <span class="px-1.5 text-xs font-semibold">${item.qty}</span>
          <button type="button" data-action="cart-qty" data-idx="${idx}" data-delta="1" class="px-2 py-0.5 text-xs font-bold">+</button>
        </div>
      </div>
    `
    )
    .join('');

  updateCartTotals();
}

export function addModalProductToCart() {
  const p = state.modalProduct;
  if (!p || p.stock <= 0) return;
  const existing = state.cart.find((i) => i.id === p.id && i.size === state.modalSize);
  if (existing) existing.qty += 1;
  else {
    state.cart.push({
      id: p.id,
      sku: p.sku,
      name: p.name,
      price: p.price,
      img: p.img,
      size: state.modalSize,
      qty: 1
    });
  }
  updateCartBadges();
  closeProductModal();
  showToast(`Agregado: ${p.name} (${state.modalSize}) 🛍️`);
}

export function openCartDrawer() {
  renderCart();
  byId('cart-drawer').classList.remove('hidden');
}

export function closeCartDrawer() {
  byId('cart-drawer').classList.add('hidden');
}

export function setDelivery(val) {
  state.delivery = val;
  updateCartTotals();
}

export function setPayment(val) {
  state.payment = val;
  document.querySelectorAll('.pay-opt').forEach((btn) => {
    const active = btn.dataset.pay === val;
    btn.className = `pay-opt p-2.5 rounded-xl font-semibold text-left transition-all ${
      active ? 'border-2 border-roseaccent bg-blushSoft/50' : 'border border-blush/50 bg-white'
    }`;
  });
}

export function confirmOrderWithBarcode() {
  const orderCode = `GIP-${Math.floor(100000 + Math.random() * 900000)}`;
  const sub = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const ship = getShippingCost();
  const total = sub + ship;
  const delLabel = getDeliveryLabel();

  const itemsSnapshot = [...state.cart];
  state.cart = [];
  updateCartBadges();
  closeCartDrawer();
  openReceiptModal({ orderCode, items: itemsSnapshot, delLabel, payment: state.payment, total });
}

export function bindCartEvents() {
  delegate(byId('cart-items-container'), 'click', {
    'cart-qty': (el) => {
      const idx = Number(el.dataset.idx);
      const delta = Number(el.dataset.delta);
      if (!state.cart[idx]) return;
      state.cart[idx].qty += delta;
      if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
      updateCartBadges();
      renderCart();
    }
  });
}
