import { DEFAULT_SETTINGS } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId } from '../../core/dom.js';
import { saveAllToStorage } from '../../core/storage.js';
import { showToast } from '../../core/formatters.js';
import { applySettingsToUI } from '../navigation/navigation.js';
import { updateCartTotals } from '../cart/cart.drawer.js';
import { renderAdminSocialHistory } from './social.panel.js';

export function populateSettingsForm() {
  const s = state.settings;
  byId('sf-name').value = s.storeName;
  byId('sf-whatsapp').value = s.whatsapp;
  byId('sf-facebook').value = s.facebookUrl || DEFAULT_SETTINGS.facebookUrl;
  byId('sf-instagram').value = s.instagramUrl || DEFAULT_SETTINGS.instagramUrl;
  byId('sf-desc').value = s.description;
  byId('sf-address').value = s.address;
  byId('sf-hours').value = s.hours;
  byId('sf-yape-num').value = s.yapeNumber;
  byId('sf-yape-holder').value = s.yapeHolder;
  byId('sf-fee-local').value = s.feeLocal;
  byId('sf-fee-province').value = s.feeProvince;
  byId('sf-webhook-url').value = s.webhookUrl || '';
  byId('sf-webhook-token').value = s.webhookToken || '';
  if (state.adminUser) {
    byId('sec-admin-user').value = state.adminUser;
  }
}

export function handleSaveSettings(event) {
  event.preventDefault();
  state.settings = {
    storeName: byId('sf-name').value.trim(),
    whatsapp: byId('sf-whatsapp').value.replace(/\D/g, '') || '51999999999',
    facebookUrl: byId('sf-facebook').value.trim() || DEFAULT_SETTINGS.facebookUrl,
    instagramUrl: byId('sf-instagram').value.trim() || DEFAULT_SETTINGS.instagramUrl,
    description: byId('sf-desc').value.trim(),
    address: byId('sf-address').value.trim(),
    hours: byId('sf-hours').value.trim(),
    yapeNumber: byId('sf-yape-num').value.trim(),
    yapeHolder: byId('sf-yape-holder').value.trim(),
    feeLocal: parseFloat(byId('sf-fee-local').value) || 0,
    feeProvince: parseFloat(byId('sf-fee-province').value) || 0,
    webhookUrl: byId('sf-webhook-url').value.trim(),
    webhookToken: byId('sf-webhook-token').value.trim()
  };
  saveAllToStorage();
  applySettingsToUI();
  renderAdminSocialHistory();
  updateCartTotals();
  showToast('Configuración de tienda, redes y API guardada ✅');
}
