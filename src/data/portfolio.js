import { STORES } from './stores.js';

/*
 * Productos del carril "Productos" + sus links de compra. ÚNICO lugar para editarlos.
 * links: { idDeTienda: 'url directa al producto en esa tienda' }.
 *  - Por defecto todas las tiendas en '#' (pendiente). Para cargar links: links: { ...PENDING, 'plaza-vea': 'https://…', tottus: 'https://…' }
 *  - Si una tienda NO vende ese producto, ponla en null: links: { ...PENDING, wong: null } (no aparecerá).
 *  - Si un producto queda sin tiendas (links: {}), "Comprar" abre el modal general.
 * Ids de tienda: ver src/data/stores.js
 */
const PENDING = Object.fromEntries(STORES.map((s) => [s.id, '#'])); // pendiente del cliente: todas en '#'

// Modal general ("Dónde comprar" sin producto)
export const GENERAL_WTB = { id: 'general', general: true, name: 'Encuentra Ricocat en tu tienda favorita', tagLabel: 'Ricocat', color: 'azul', img: '/productos/p3.webp', links: { ...PENDING } };

// UTM que se agregan a todo link saliente de tienda
export const UTM = { utm_source: 'ricocat-landing', utm_medium: 'referral', utm_campaign: 'donde-comprar' };

// below = comida de abajo (detrás del producto), top = comida de arriba (delante). Imágenes en public/productos/.
export const PORTFOLIO = [
  { id: 'p1', desc: 'Nutrición completa para su crecimiento.', links: { ...PENDING }, name: 'Carne, pescado y leche', tag: 'Gatitos', color: 'rosa', kind: 'bag', img: '/productos/p1.webp', below: '/productos/p1-a.webp', top: '/productos/p1-b.webp' },
  { id: 'p2', desc: 'Previene cálculos urinarios y bolas de pelo.', links: { ...PENDING }, name: 'Atún, sardina y trucha', tag: 'Adultos', color: 'azul', kind: 'bag', img: '/productos/p2.webp', below: '/productos/p2-a.webp', top: '/productos/p2-b.webp' },
  { id: 'p3', desc: 'Variedad de sabores en cada plato.', links: { ...PENDING }, name: 'Festival de sabores', tag: 'Adultos', color: 'morado', kind: 'bag', img: '/productos/p3.webp', below: '/productos/p3-a.webp', top: '/productos/p3-b.webp' },
  { id: 'p4', desc: 'Corazón sano y pelaje brillante.', links: { ...PENDING }, name: 'Pollo, sardina y salmón', tag: 'Adultos', color: 'naranja', kind: 'bag', img: '/productos/p4.webp', below: '/productos/p4-a.webp', top: '/productos/p4-b.webp' },
  { id: 'p5', desc: 'Proteínas de calidad y sabor irresistible.', links: { ...PENDING }, name: 'Carne, salmón y leche', tag: 'Adultos', color: 'guinda', kind: 'bag', img: '/productos/p5.webp', below: '/productos/p5-a.webp', top: '/productos/p5-b.webp' },
  { id: 'p6', desc: 'Fibra y grasa en su justa medida para ayudar a mantener su peso ideal.', links: { ...PENDING }, name: 'Receta para esterilizados', tag: 'Esterilizados', color: 'marron', kind: 'bag', img: '/productos/p6.webp', below: '/productos/p6-a.webp', top: '/productos/p6-b.webp' },
  { id: 'p7', desc: 'Textura suave que complementa su hidratación.', links: { ...PENDING }, name: 'Paté', tag: 'Adultos', color: 'naranja', kind: 'can', img: '/productos/p7.webp', below: null, top: '/productos/p7-b.webp' },
  { id: 'p8', desc: 'Cubitos de carne en jugosa salsa gravy.', links: { ...PENDING }, name: 'Trocitos en salsa', tag: 'Gatitos', color: 'naranja', kind: 'pouch', img: '/productos/p8.webp', below: null, top: '/productos/p8-b.webp' },
  { id: 'p9', desc: 'Cortes delgados en abundante salsa gravy.', links: { ...PENDING }, name: 'Filetitos en salsa', tag: 'Adultos', color: 'naranja', kind: 'pouch', img: '/productos/p9.webp', below: null, top: '/productos/p9-b.webp' },
];

/*
 * Sabores (y presentación) de los productos con varias versiones. "Comprar" primero pide elegir sabor
 * (y lata/pouch si hay ambas) y luego muestra las tiendas con el link de esa versión. Mismo formato de links.
 * stage = etiqueta de etapa en el popup. img = imagen de esa versión (public/productos/sabores/);
 * img: null = IMAGEN PENDIENTE → el popup usa la imagen general del producto hasta que se cargue.
 */
export const VARIANTS = {
  p7: [ // Paté
    { id: 'higado-pollo', name: 'Hígado y pollo', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 330 g', img: '/productos/sabores/pate-higado-pollo-330g.png', links: { ...PENDING } }] },
    { id: 'sardina-pollo', name: 'Sardina y pollo', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 330 g', img: '/productos/sabores/pate-sardina-pollo-330g.png', links: { ...PENDING } }] },
    { id: 'pavo-higado', name: 'Pavo e hígado', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 330 g', img: '/productos/sabores/pate-pavo-higado-330g.png', links: { ...PENDING } }] },
    { id: 'atun-pescado', name: 'Atún y pescado', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 180 g', img: '/productos/sabores/pate-atun-pescado-180g.png', links: { ...PENDING } }] },
    { id: 'salmon', name: 'Salmón', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 180 g', img: '/productos/sabores/pate-salmon-180g.png', links: { ...PENDING } }] },
    { id: 'carne', name: 'Carne', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 180 g', img: null, links: { ...PENDING } }] }, // IMAGEN PENDIENTE (usa la imagen general de Paté)
    { id: 'esterilizados', name: 'Esterilizados', stage: 'Esterilizados', options: [{ id: 'lata', label: 'Lata 180 g', img: '/productos/sabores/pate-esterilizados-180g.png', links: { ...PENDING } }] },
  ],
  p8: [ // Trocitos en salsa
    { id: 'carne-gatitos', name: 'Carne (gatitos)', stage: 'Gatitos', options: [{ id: 'lata', label: 'Lata 190 g', img: '/productos/sabores/trocitos-carne-lata-190g.png', links: { ...PENDING } }, { id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/trocitos-carne-pouch-85g.png', links: { ...PENDING } }] },
    { id: 'pollo', name: 'Pollo', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 190 g', img: '/productos/sabores/trocitos-pollo-lata-190g.png', links: { ...PENDING } }, { id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/trocitos-pollo-pouch-85g.png', links: { ...PENDING } }] },
    { id: 'pescado', name: 'Pescado', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 190 g', img: '/productos/sabores/trocitos-pescado-lata-190g.png', links: { ...PENDING } }, { id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/trocitos-pescado-pouch-85g.png', links: { ...PENDING } }] },
    { id: 'marinos', name: 'Sabores marinos', stage: 'Adultos', options: [{ id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/trocitos-marinos-pouch-85g.png', links: { ...PENDING } }] },
    { id: 'salmon', name: 'Salmón', stage: 'Adultos', options: [{ id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/trocitos-salmon-pouch-85g.png', links: { ...PENDING } }] },
  ],
  p9: [ // Filetitos en salsa
    { id: 'atun', name: 'Atún', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 190 g', img: '/productos/sabores/filetitos-atun-lata-190g.png', links: { ...PENDING } }, { id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/filetitos-atun-pouch-85g.png', links: { ...PENDING } }] },
    { id: 'pavo', name: 'Pavo', stage: 'Adultos', options: [{ id: 'lata', label: 'Lata 190 g', img: '/productos/sabores/filetitos-pavo-lata-190g.png', links: { ...PENDING } }, { id: 'pouch', label: 'Pouch 85 g', img: '/productos/sabores/filetitos-pavo-pouch-85g.png', links: { ...PENDING } }] },
  ],
};
