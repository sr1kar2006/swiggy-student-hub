// Bundled local food, grocery, and consumer product imagery resolved with Vite BASE_URL
// so every icon, category tile, and product card loads immediately without scroll lag.

export const CATEGORY_IMAGES = {
  c1: { src: '/images/food8.jpg', fallback: '/images/food8.jpg' },
  c2: { src: '/images/food3.jpg', fallback: '/images/food3.jpg' },
  c3: { src: '/images/food1.jpg', fallback: '/images/food1.jpg' },
  c4: { src: '/images/food6.jpg', fallback: '/images/food6.jpg' },
  c5: { src: '/images/food9.jpg', fallback: '/images/food1.jpg' },
  c6: { src: '/images/burger.png', fallback: '/images/burger.png' },
  c7: { src: '/images/plate-food1.jpg', fallback: '/images/plate-food1.jpg' },
  c8: { src: '/images/food2.jpg', fallback: '/images/food2.jpg' },
  c9: { src: '/images/food4.jpg', fallback: '/images/food4.jpg' },
  c10: { src: '/images/food5.jpg', fallback: '/images/food5.jpg' },
};

export const RESTAURANT_IMAGES = {
  'r-tandoor': { src: '/images/food8.jpg', fallback: '/images/food8.jpg' },
  'r-southbowl': { src: '/images/food3.jpg', fallback: '/images/food3.jpg' },
  'r-wokbox': { src: '/images/food2.jpg', fallback: '/images/food2.jpg' },
  'r-chaipoint': { src: '/images/food9.jpg', fallback: '/images/food1.jpg' },
  'r-pizzaloft': { src: '/images/food1.jpg', fallback: '/images/food1.jpg' },
  'r-rollsmith': { src: '/images/food6.jpg', fallback: '/images/food6.jpg' },
  'r-bakehouse': { src: '/images/food4.jpg', fallback: '/images/food4.jpg' },
  'r-cafedelta': { src: '/images/food5.jpg', fallback: '/images/food5.jpg' },
  'r-thalighar': { src: '/images/plate-food1.jpg', fallback: '/images/plate-food1.jpg' },
  'r-burgerbay': { src: '/images/burger.png', fallback: '/images/burger.png' },
  'v-cafedelta': { src: '/images/food5.jpg', fallback: '/images/food5.jpg' },
  'v-bakehouse': { src: '/images/food4.jpg', fallback: '/images/food4.jpg' },
  'v-brewbench': { src: '/images/food9.jpg', fallback: '/images/food1.jpg' },
  'v-courtyard': { src: '/images/plate-food1.jpg', fallback: '/images/plate-food1.jpg' },
};

const DISH_POOL = [
  '/images/food8.jpg',
  '/images/food1.jpg',
  '/images/food2.jpg',
  '/images/food3.jpg',
  '/images/food4.jpg',
  '/images/food5.jpg',
  '/images/food6.jpg',
  '/images/food9.jpg',
  '/images/plate-food1.jpg',
];

const DISH_CDN = {
  'd-t1': { src: '/images/food8.jpg', fallback: '/images/food8.jpg' },
  'd-t2': { src: '/images/plate-food1.jpg', fallback: '/images/plate-food1.jpg' },
  'd-t3': { src: '/images/food6.jpg', fallback: '/images/food6.jpg' },
  'd-t4': { src: '/images/food8.jpg', fallback: '/images/food8.jpg' },
  'd-t5': { src: '/images/food3.jpg', fallback: '/images/food3.jpg' },
  'd-w1': { src: '/images/food2.jpg', fallback: '/images/food2.jpg' },
  'd-w3': { src: '/images/food2.jpg', fallback: '/images/food2.jpg' },
  'cb-b1': { src: '/images/food4.jpg', fallback: '/images/food4.jpg' },
  'cb-b2': { src: '/images/food1.jpg', fallback: '/images/food4.jpg' },
  'cb-b3': { src: '/images/food4.jpg', fallback: '/images/food4.jpg' },
  'cb-b4': { src: '/images/flash-bread.jpg', fallback: '/images/food4.jpg' },
  'cb-b5': { src: '/images/food4.jpg', fallback: '/images/food4.jpg' },
};

const IM_CAT_IMAGES = {
  'ic-daily': '/images/flash-milk.jpg',
  'ic-snacks': '/images/im-chips.jpg',
  'ic-drinks': '/images/im-cola.jpg',
  'ic-instant': '/images/im-maggi.jpg',
  'ic-fruit': '/images/flash-banana.jpg',
  'ic-sweet': '/images/im-choco.jpg',
  'ic-hostel': '/images/surf-excel.jpg',
  'ic-health': '/images/protein-bar.jpg',
};

const IM_PRODUCT_IMAGES = {
  'im-milk': '/images/flash-milk.jpg',
  'im-bread': '/images/flash-bread.jpg',
  'im-curd': '/images/flash-curd.jpg',
  'im-juice': '/images/flash-juice.jpg',
  'im-paneer': '/images/flash-paneer.jpg',
  'im-banana': '/images/flash-banana.jpg',
  'im-energy': '/images/energy-drink.jpg',
  'im-bar': '/images/protein-bar.jpg',
  'im-surf': '/images/surf-excel.jpg',
  'im-detergent': '/images/surf-excel.jpg',
  'im-maggi': '/images/im-maggi.jpg',
  'im-chips': '/images/im-chips.jpg',
  'im-choco': '/images/im-choco.jpg',
  'im-darkchoco': '/images/im-choco.jpg',
  'im-cola': '/images/im-cola.jpg',
  'im-butter': '/images/im-butter.jpg',
  'im-eggs': '/images/im-eggs.jpg',
  'im-biscuit': '/images/im-biscuit.jpg',
  'im-namkeen': '/images/im-namkeen.jpg',
  'im-water': '/images/im-water.jpg',
  'im-pasta': '/images/im-pasta.jpg',
  'im-oats': '/images/im-oats.jpg',
  'im-paste': '/images/im-paste.jpg',
  'im-popcorn': '/images/im-chips.jpg',
  'im-soup': '/images/im-oats.jpg',
  'im-tissue': '/images/grocery.png',
  'im-bulb': '/images/grocery.png',
  'im-sanitizer': '/images/surf-excel.jpg',
  'im-whey': '/images/protein-bar.jpg',
  'im-peanut': '/images/protein-bar.jpg',
  'im-electro': '/images/energy-drink.jpg',
};

function hashIndex(seed, mod) {
  const s = String(seed || 'x');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % mod;
}

export const assetUrl = (p) =>
  typeof p === 'string' && p.startsWith('/') ? `${import.meta.env.BASE_URL}${p.slice(1)}` : p;

export function resolveImage(seed) {
  if (!seed) return { src: assetUrl('/images/food8.jpg'), fallback: assetUrl('/images/food8.jpg') };
  const mapEntry = (e) => ({ src: assetUrl(e.src), fallback: assetUrl(e.fallback) });
  if (CATEGORY_IMAGES[seed]) return mapEntry(CATEGORY_IMAGES[seed]);
  if (RESTAURANT_IMAGES[seed]) return mapEntry(RESTAURANT_IMAGES[seed]);
  if (IM_CAT_IMAGES[seed]) return { src: assetUrl(IM_CAT_IMAGES[seed]), fallback: assetUrl('/images/grocery.png') };
  if (IM_PRODUCT_IMAGES[seed]) return { src: assetUrl(IM_PRODUCT_IMAGES[seed]), fallback: assetUrl('/images/grocery.png') };

  const localFallback = assetUrl(DISH_POOL[hashIndex(seed, DISH_POOL.length)]);
  if (DISH_CDN[seed]) {
    return typeof DISH_CDN[seed] === 'string'
      ? { src: assetUrl(DISH_CDN[seed]), fallback: localFallback }
      : { src: assetUrl(DISH_CDN[seed].src), fallback: assetUrl(DISH_CDN[seed].fallback) };
  }
  return { src: localFallback, fallback: assetUrl('/images/food8.jpg') };
}

let preloaded = false;
export function preloadAppMedia() {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  const paths = new Set([
    '/images/food1.jpg',
    '/images/food2.jpg',
    '/images/food3.jpg',
    '/images/food4.jpg',
    '/images/food5.jpg',
    '/images/food6.jpg',
    '/images/food8.jpg',
    '/images/food9.jpg',
    '/images/plate-food1.jpg',
    '/images/burger.png',
    '/images/grocery.png',
    '/images/surf-excel.jpg',
    '/images/protein-bar.jpg',
    '/images/energy-drink.jpg',
    '/images/flash-milk.jpg',
    '/images/flash-bread.jpg',
    '/images/flash-curd.jpg',
    '/images/flash-juice.jpg',
    '/images/flash-paneer.jpg',
    '/images/flash-banana.jpg',
    '/images/im-maggi.jpg',
    '/images/im-chips.jpg',
    '/images/im-choco.jpg',
    '/images/im-cola.jpg',
    '/images/im-butter.jpg',
    '/images/im-eggs.jpg',
    '/images/im-biscuit.jpg',
    '/images/im-namkeen.jpg',
    '/images/im-water.jpg',
    '/images/im-pasta.jpg',
    '/images/im-oats.jpg',
    '/images/im-paste.jpg',
  ]);
  paths.forEach((p) => {
    const img = new Image();
    img.src = assetUrl(p);
  });
}
