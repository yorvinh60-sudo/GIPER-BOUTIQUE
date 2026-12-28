import { DEFAULT_SETTINGS } from '../../config/defaults.js';
import { state } from '../../core/state.js';
import { byId, escapeHtml, delegate } from '../../core/dom.js';
import { saveAllToStorage } from '../../core/storage.js';
import { showToast, copyToClipboard, downloadDataUrl } from '../../core/formatters.js';
import { buildDefaultSocialCaption, generateSocialPosterDataUrl } from '../../services/poster.service.js';
import { buildWhatsappUrl } from '../../services/whatsapp.service.js';

export async function publishProductToSocial(product, { platforms, caption, wantPoster }) {
  const posterBase64 = wantPoster ? await generateSocialPosterDataUrl(product) : '';
  let webhookStatus = 'none';
  let webhookMsg = '';

  const whUrl = (state.settings.webhookUrl || '').trim();
  if (whUrl) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (state.settings.webhookToken) headers.Authorization = state.settings.webhookToken;
      const res = await fetch(whUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          event: 'new_product_post',
          product,
          caption,
          platforms,
          imageBase64: product.img,
          posterBase64
        })
      });
      if (res.ok) {
        webhookStatus = 'ok';
        webhookMsg = 'Enviado correctamente a tu Webhook / API ✅';
      } else {
        webhookStatus = 'error';
        webhookMsg = `Webhook respondió con código ${res.status}. Puedes compartir manualmente abajo.`;
      }
    } catch {
      webhookStatus = 'error';
      webhookMsg = 'Aviso de red/CORS al contactar el Webhook. Tu arte está listo para compartir manualmente.';
    }
  }

  const entry = {
    id: `post-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    thumb: product.img,
    platforms,
    caption,
    posterBase64,
    date: new Date().toLocaleString('es-PE', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }),
    status: webhookStatus === 'ok' ? 'Enviado a Webhook' : 'Listo / Compartido',
    webhookStatus,
    webhookMsg
  };

  state.socialHistory.unshift(entry);
  saveAllToStorage();
  renderAdminSocialHistory();
  openSocialPostModal(entry);
}

export async function openSocialForExistingProduct(productId) {
  const p = state.products.find((x) => x.id === productId);
  if (!p) return;
  const caption = buildDefaultSocialCaption(p);
  await publishProductToSocial(p, { platforms: ['IG', 'FB', 'WA'], caption, wantPoster: true });
}

export function openSocialPostModal(entry) {
  state.activeSocialPost = entry;
  const badgeMap = {
    IG: '<span class="bg-gradient-to-r from-[#833AB4] to-[#FD1D1D] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">📸 Instagram</span>',
    FB: '<span class="bg-fbBlue text-white text-[11px] font-bold px-2.5 py-1 rounded-full">📘 Facebook</span>',
    WA: '<span class="bg-[#25D366] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">💬 WhatsApp</span>'
  };
  byId('sp-status-badges').innerHTML = (entry.platforms || []).map((p) => badgeMap[p] || '').join('');

  const whBox = byId('sp-webhook-status');
  if (entry.webhookStatus === 'ok') {
    whBox.className = 'text-xs rounded-xl px-3 py-2 border bg-emerald-50 border-emerald-200 text-emerald-800 font-medium';
    whBox.textContent = entry.webhookMsg;
  } else if (entry.webhookStatus === 'error') {
    whBox.className = 'text-xs rounded-xl px-3 py-2 border bg-amber-50 border-amber-200 text-amber-800 font-medium';
    whBox.textContent = entry.webhookMsg;
  } else {
    whBox.className = 'hidden';
  }

  const posterWrap = byId('sp-poster-wrap');
  if (entry.posterBase64) {
    byId('sp-poster-img').src = entry.posterBase64;
    posterWrap.classList.remove('hidden');
  } else {
    posterWrap.classList.add('hidden');
  }

  byId('sp-caption-text').value = entry.caption || '';
  byId('social-post-modal').classList.remove('hidden');
}

export function closeSocialPostModal() {
  byId('social-post-modal').classList.add('hidden');
}

export function copySocialModalCaption() {
  copyToClipboard(byId('sp-caption-text').value, 'Texto de publicación copiado 📋');
}

export function downloadSocialPosterPNG() {
  const entry = state.activeSocialPost;
  if (!entry || !entry.posterBase64) {
    showToast('No se generó arte gráfico para esta publicación');
    return;
  }
  const slug = (entry.productName || 'prenda').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  downloadDataUrl(entry.posterBase64, `giper-post-${slug}.png`);
  showToast('Arte 4:5 descargado en PNG ⬇️');
}

export async function shareSocialNative() {
  const entry = state.activeSocialPost;
  const text = byId('sp-caption-text').value;
  if (!navigator.share) {
    await copySocialModalCaption();
    showToast('Tu navegador no soporta compartir directo; texto copiado 📋');
    return;
  }
  try {
    if (entry && entry.posterBase64) {
      const res = await fetch(entry.posterBase64);
      const blob = await res.blob();
      const file = new File([blob], 'giper-boutique-post.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: state.settings.storeName, text, files: [file] });
        return;
      }
    }
    await navigator.share({ title: state.settings.storeName, text });
  } catch {
    // Usuario canceló o error de permiso
  }
}

export function openSocialInstagram() {
  copySocialModalCaption();
  window.open(state.settings.instagramUrl || DEFAULT_SETTINGS.instagramUrl, '_blank', 'noopener,noreferrer');
}

export function openSocialFacebook() {
  copySocialModalCaption();
  const fbUrl = state.settings.facebookUrl || DEFAULT_SETTINGS.facebookUrl;
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fbUrl)}`, '_blank', 'noopener,noreferrer');
}

export function openSocialWhatsApp() {
  const text = byId('sp-caption-text').value;
  window.open(buildWhatsappUrl(text, ''), '_blank', 'noopener,noreferrer');
}

export function renderAdminSocialHistory() {
  byId('social-kpi-total').textContent = state.socialHistory.length;
  const whEl = byId('social-kpi-webhook');
  if ((state.settings.webhookUrl || '').trim()) {
    whEl.textContent = 'Conectado (Automático) ✅';
    whEl.className = 'text-xs font-bold text-emerald-700 mt-0.5';
  } else {
    whEl.textContent = 'Modo Manual / 1 Toque';
    whEl.className = 'text-xs font-bold text-amber-700 mt-0.5';
  }

  const list = byId('admin-social-history');
  if (state.socialHistory.length === 0) {
    list.innerHTML = `<div class="bg-white rounded-2xl p-8 text-center border border-blush/50 text-xs text-warmgray">Aún no hay publicaciones registradas. Sube una prenda o toca <strong>"📢 Publicar"</strong> en cualquier prenda.</div>`;
    return;
  }

  list.innerHTML = state.socialHistory
    .map((item, idx) => {
      const badgeCls = item.webhookStatus === 'ok' ? 'bg-emerald-100 text-emerald-800' : 'bg-blushSoft text-roseaccentDark';
      return `
        <div class="bg-white rounded-2xl p-3.5 border border-blush/50 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <img src="${escapeHtml(item.thumb || '')}" alt="${escapeHtml(item.productName)}" data-fallback-label="Post" class="w-14 h-16 rounded-xl object-cover bg-cream shrink-0 border border-blush/40" />
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-0.5">
                <span class="text-[10px] font-semibold text-warmgray">${escapeHtml(item.date)}</span>
                <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeCls}">${escapeHtml(item.status)}</span>
              </div>
              <h4 class="text-sm font-bold text-charcoal truncate">${escapeHtml(item.productName)}</h4>
              <div class="flex items-center gap-1 mt-1">
                ${(item.platforms || []).map((pl) => `<span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cream border border-blush/60 text-charcoal">${escapeHtml(pl)}</span>`).join('')}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-action="social-reopen" data-idx="${idx}" class="px-3 py-1.5 rounded-full bg-charcoal hover:bg-roseaccent text-white text-xs font-semibold transition-colors">🎨 Ver Arte / Re-publicar</button>
            <button type="button" data-action="social-delete" data-idx="${idx}" class="px-2.5 py-1.5 rounded-full bg-cream hover:bg-red-50 text-red-600 border border-blush/40 text-xs">🗑️</button>
          </div>
        </div>
      `;
    })
    .join('');
}

export function bindSocialPanelEvents() {
  delegate(byId('admin-social-history'), 'click', {
    'social-reopen': (el) => {
      const entry = state.socialHistory[Number(el.dataset.idx)];
      if (entry) openSocialPostModal(entry);
    },
    'social-delete': (el) => {
      state.socialHistory.splice(Number(el.dataset.idx), 1);
      saveAllToStorage();
      renderAdminSocialHistory();
      showToast('Publicación eliminada del historial 🗑️');
    }
  });
}
