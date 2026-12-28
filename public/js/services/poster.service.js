import { state } from '../core/state.js';
import { formatSoles, buildElegantSvgFallback } from '../core/formatters.js';

/**
 * Construye el texto promocional por defecto para redes sociales.
 */
export function buildDefaultSocialCaption(product) {
  const sizesTxt = (product.sizes && product.sizes.length ? product.sizes : ['Estándar']).join(', ');
  const priceTxt = product.price ? formatSoles(product.price) : 'S/ --';
  return `✨ NUEVO INGRESO en ${state.settings.storeName} 🌷\n\n👗 ${product.name || 'Nueva Prenda'}\n📂 Categoría: ${product.category || 'Moda'}\n💰 Precio: ${priceTxt}\n📏 Tallas: ${sizesTxt}\n\n🏡 Visítanos en ${state.settings.address}\n🚚 Envíos a todo el Perú (Shalom / Olva)\n💬 Pídelo por DM o WhatsApp\n\n#GiperBoutique #Tarapoto #ModaTarapoto #RopaPeru`;
}

/**
 * Genera el arte gráfico 4:5 (1080×1350) en Canvas y retorna un PNG Data URL.
 */
export function generateSocialPosterDataUrl(product) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FAF8F6';
    ctx.fillRect(0, 0, 1080, 1350);

    ctx.strokeStyle = '#E8B4B8';
    ctx.lineWidth = 10;
    ctx.strokeRect(28, 28, 1024, 1294);

    const drawOverlays = () => {
      ctx.fillStyle = '#C97A7E';
      ctx.beginPath();
      ctx.roundRect(70, 70, 310, 56, 28);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✨ NUEVO INGRESO', 225, 106);

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(60, 930, 960, 360, 36);
      ctx.fill();
      ctx.strokeStyle = '#E8B4B8';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.fillStyle = '#C97A7E';
      ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((product.category || 'MODA').toUpperCase(), 540, 985);

      ctx.fillStyle = '#1F1F1F';
      ctx.font = 'bold 46px Georgia, serif';
      ctx.fillText((product.name || '').slice(0, 32), 540, 1045);

      const priceStr = formatSoles(product.price);
      ctx.fillStyle = '#A9585D';
      ctx.font = 'bold 58px "Plus Jakarta Sans", sans-serif';
      if (product.oldPrice && product.oldPrice > product.price) {
        ctx.fillText(priceStr, 460, 1122);
        const oldStr = formatSoles(product.oldPrice);
        ctx.fillStyle = '#6A6260';
        ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(oldStr, 690, 1118);
        const w = ctx.measureText(oldStr).width;
        ctx.strokeStyle = '#6A6260';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(690 - w / 2, 1108);
        ctx.lineTo(690 + w / 2, 1108);
        ctx.stroke();
      } else {
        ctx.fillText(priceStr, 540, 1122);
      }

      const sizesStr = 'Tallas: ' + (product.sizes && product.sizes.length ? product.sizes.join(' · ') : 'Estándar');
      ctx.fillStyle = '#1F1F1F';
      ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(sizesStr, 540, 1180);

      ctx.fillStyle = '#6A6260';
      ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${state.settings.storeName.toUpperCase()}  •  ${state.settings.address}`, 540, 1248);

      resolve(canvas.toDataURL('image/png'));
    };

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const bx = 60;
      const by = 60;
      const bw = 960;
      const bh = 840;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 32);
      ctx.clip();
      const scale = Math.max(bw / img.width, bh / img.height);
      const sw = img.width * scale;
      const sh = img.height * scale;
      ctx.drawImage(img, bx + (bw - sw) / 2, by + (bh - sh) / 2, sw, sh);
      ctx.restore();
      drawOverlays();
    };
    img.onerror = () => {
      ctx.fillStyle = '#F6E8EA';
      ctx.beginPath();
      ctx.roundRect(60, 60, 960, 840, 32);
      ctx.fill();
      drawOverlays();
    };
    img.src = product.img || buildElegantSvgFallback(product.name);
  });
}
