export const STORAGE_KEY = 'giper_boutique_v6_data';
export const PREV_STORAGE_KEY = 'giper_boutique_v5_data';

export const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'Estándar'];
export const QUICK_EMOJIS = ['👗', '✨', '👚', '👖', '🌸', '👜', '👠', '🧥', '👒', '💍', '🩱', '🎀'];

export const DEFAULT_SETTINGS = {
  storeName: 'Giper Boutique',
  description: 'Tienda Online y Física en Jr. Ramírez Hurtado 250, Tarapoto. Descubre prendas frescas, elige tu talla y haz tu pedido en segundos.',
  address: 'Jr. Ramírez Hurtado 250, Tarapoto',
  hours: 'Lunes a Sábado: 9:30 am – 8:00 pm',
  whatsapp: '51999999999',
  facebookUrl: 'https://www.facebook.com/GIPERBOUTIQUE/',
  instagramUrl: 'https://www.instagram.com/giper_boutique/',
  yapeNumber: '999 999 999',
  yapeHolder: 'Giper Boutique Tarapoto',
  feeLocal: 8.00,
  feeProvince: 18.00,
  webhookUrl: '',
  webhookToken: ''
};

export const DEFAULT_CATEGORIES = [
  { id: 'vestidos', name: 'Vestidos', emoji: '👗', prefix: 'VES', color: '#FCE7F3' },
  { id: 'conjuntos', name: 'Conjuntos', emoji: '✨', prefix: 'CON', color: '#FEF3C7' },
  { id: 'blusas', name: 'Blusas y Tops', emoji: '👚', prefix: 'BLU', color: '#F3E8FF' },
  { id: 'pantalones', name: 'Pantalones y Jeans', emoji: '👖', prefix: 'PAN', color: '#E0F2FE' },
  { id: 'faldas', name: 'Faldas y Shorts', emoji: '🌸', prefix: 'FAL', color: '#FFE4E6' },
  { id: 'accesorios', name: 'Accesorios', emoji: '👜', prefix: 'ACC', color: '#ECFDF5' }
];

export const DEFAULT_PRODUCTS = [
  {
    id: 1, sku: 'GIP-VES-001', name: 'Vestido Flora Tarapoto', category: 'Vestidos',
    price: 89.00, oldPrice: 105.00, stock: 8, sizes: ['S', 'M', 'L'], isNew: true,
    desc: 'Vestido fresco de lino respirable con tirantes regulables y caída fluida, ideal para el clima de Tarapoto.',
    img: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 2, sku: 'GIP-VES-002', name: 'Vestido Satinado Esmeralda', category: 'Vestidos',
    price: 115.00, oldPrice: 0, stock: 2, sizes: ['S', 'M'], isNew: false,
    desc: 'Vestido satinado de corte elegante con caída suave y brillo sutil para ocasiones especiales.',
    img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 3, sku: 'GIP-CON-001', name: 'Conjunto Lino Verano', category: 'Conjuntos',
    price: 129.00, oldPrice: 0, stock: 6, sizes: ['S', 'M', 'L'], isNew: true,
    desc: 'Set fresco de top y pantalón de lino ligero, cómodo y versátil para el día o la tarde.',
    img: 'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 4, sku: 'GIP-CON-002', name: 'Set Blazer & Short Chic', category: 'Conjuntos',
    price: 145.00, oldPrice: 165.00, stock: 4, sizes: ['S', 'M'], isNew: false,
    desc: 'Blazer liviano de corte moderno combinado con short sastrero de tiro alto.',
    img: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 5, sku: 'GIP-BLU-001', name: 'Blusa Mangas Globo Crema', category: 'Blusas y Tops',
    price: 59.00, oldPrice: 0, stock: 10, sizes: ['S', 'M', 'L'], isNew: false,
    desc: 'Blusa femenina en tono crema con mangas globo ligeras y tela fresca de algodón.',
    img: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 6, sku: 'GIP-BLU-002', name: 'Top Corset Encaje Rosa', category: 'Blusas y Tops',
    price: 55.00, oldPrice: 0, stock: 3, sizes: ['S', 'M'], isNew: true,
    desc: 'Top estilo corset con delicados detalles de encaje rosa y espalda elástica.',
    img: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 7, sku: 'GIP-PAN-001', name: 'Jean Mom Fit Tiro Alto', category: 'Pantalones y Jeans',
    price: 98.00, oldPrice: 0, stock: 7, sizes: ['S', 'M', 'L', 'XL'], isNew: false,
    desc: 'Jean mom fit de tiro alto en denim suave que estiliza la figura con total comodidad.',
    img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 8, sku: 'GIP-PAN-002', name: 'Pantalón Palazzo Beige', category: 'Pantalones y Jeans',
    price: 92.00, oldPrice: 0, stock: 2, sizes: ['S', 'M', 'L'], isNew: false,
    desc: 'Pantalón palazzo de pierna ancha y tela fluida en tono beige, perfecto para oficina o salida.',
    img: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 9, sku: 'GIP-FAL-001', name: 'Falda Midi Plisada Terracota', category: 'Faldas y Shorts',
    price: 75.00, oldPrice: 0, stock: 5, sizes: ['S', 'M'], isNew: false,
    desc: 'Falda midi plisada con movimiento ligero y cintura elástica cómoda.',
    img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 10, sku: 'GIP-FAL-002', name: 'Short Sastrero Blanco', category: 'Faldas y Shorts',
    price: 68.00, oldPrice: 0, stock: 9, sizes: ['S', 'M', 'L'], isNew: true,
    desc: 'Short sastrero blanco con pinzas frontales y bolsillos funcionales, básico infaltable.',
    img: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 11, sku: 'GIP-ACC-001', name: 'Cartera Crossbody Perla', category: 'Accesorios',
    price: 79.00, oldPrice: 0, stock: 4, sizes: ['Estándar'], isNew: false,
    desc: 'Cartera estructurada tono perla con correa removible para llevar al hombro o cruzada.',
    img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 12, sku: 'GIP-ACC-002', name: 'Set Aretes & Collar Dorado', category: 'Accesorios',
    price: 45.00, oldPrice: 0, stock: 12, sizes: ['Estándar'], isNew: false,
    desc: 'Juego de aretes y collar en baño dorado liviano con acabado brillante y elegante.',
    img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=80'
  }
];
