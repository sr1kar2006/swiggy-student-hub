// Real food, grocery, and banner imagery with guaranteed local fallbacks (/images/*)
// Primary Swiggy CDN URLs are used where appropriate and automatically fall back
// to bundled local photos if offline or blocked.

const SWIGGY_CDN = 'https://media-assets.swiggy.com/swiggy/image/upload/fl_lossy,f_auto,q_auto';

export const CATEGORY_IMAGES = {
  c1: { src: `${SWIGGY_CDN},w_288,h_360/v1674029845/PC_Creative%20refresh/3D_bau/banners_new/Biryani.png`, fallback: '/images/food8.jpg' },
  c2: { src: `${SWIGGY_CDN},w_288,h_360/v1675667626/PC_Creative%20refresh/South_Indian_4.png`, fallback: '/images/food3.jpg' },
  c3: { src: `${SWIGGY_CDN},w_288,h_360/v1674029856/PC_Creative%20refresh/3D_bau/banners_new/Pizza.png`, fallback: '/images/food1.jpg' },
  c4: { src: `${SWIGGY_CDN},w_288,h_360/v1674029858/PC_Creative%20refresh/3D_bau/banners_new/Rolls.png`, fallback: '/images/food6.jpg' },
  c5: { src: `${SWIGGY_CDN},w_288,h_360/v1674029846/PC_Creative%20refresh/3D_bau/banners_new/Coffee.png`, fallback: '/images/food2.jpg' },
  c6: { src: `${SWIGGY_CDN},w_288,h_360/v1674029845/PC_Creative%20refresh/3D_bau/banners_new/Burger.png`, fallback: '/images/burger.png' },
  c7: { src: '/images/plate-food1.jpg', fallback: '/images/plate-food1.jpg' },
  c8: { src: `${SWIGGY_CDN},w_288,h_360/v1674029848/PC_Creative%20refresh/3D_bau/banners_new/Chinese.png`, fallback: '/images/food2.jpg' },
  c9: { src: `${SWIGGY_CDN},w_288,h_360/v1674029845/PC_Creative%20refresh/3D_bau/banners_new/Cakes.png`, fallback: '/images/food1.jpg' },
  c10: { src: `${SWIGGY_CDN},w_288,h_360/v1674029854/PC_Creative%20refresh/3D_bau/banners_new/Pasta.png`, fallback: '/images/food2.jpg' },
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
  'ic-daily': '/images/grocery.png',
  'ic-snacks': '/images/food1.jpg',
  'ic-drinks': '/images/food5.jpg',
  'ic-instant': '/images/food2.jpg',
  'ic-fruit': '/images/food5.jpg',
  'ic-sweet': '/images/food4.jpg',
  'ic-hostel': '/images/grocery.png',
  'ic-health': '/images/plate-food1.jpg',
};

function hashIndex(seed, mod) {
  const s = String(seed || 'x');
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % mod;
}

export const assetUrl = (p) => (typeof p === 'string' && p.startsWith('/') ? `${import.meta.env.BASE_URL}${p.slice(1)}` : p);

export function resolveImage(seed) {
  if (!seed) return { src: assetUrl('/images/food8.jpg'), fallback: assetUrl('/images/food8.jpg') };
  const mapEntry = (e) => ({ src: assetUrl(e.src), fallback: assetUrl(e.fallback) });
  if (CATEGORY_IMAGES[seed]) return mapEntry(CATEGORY_IMAGES[seed]);
  if (RESTAURANT_IMAGES[seed]) return mapEntry(RESTAURANT_IMAGES[seed]);
  if (IM_CAT_IMAGES[seed]) return { src: assetUrl(IM_CAT_IMAGES[seed]), fallback: assetUrl('/images/grocery.png') };

  const localFallback = assetUrl(DISH_POOL[hashIndex(seed, DISH_POOL.length)]);
  if (DISH_CDN[seed]) {
    return typeof DISH_CDN[seed] === 'string'
      ? { src: assetUrl(DISH_CDN[seed]), fallback: localFallback }
      : { src: assetUrl(DISH_CDN[seed].src), fallback: assetUrl(DISH_CDN[seed].fallback) };
  }
  return { src: localFallback, fallback: assetUrl('/images/food8.jpg') };
}
