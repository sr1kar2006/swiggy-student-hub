// ============================================================
// Below-Retail Campus Supply — the three zero-loss channels.
// Master doc §3.
// ============================================================

/** 1. Hostel Bulk Unlocks: pool everyday Instamart essentials together in a Bhavan. */
export const BULK_UNLOCKS = [
  {
    id: 'bu-surf',
    productId: 'im-surf',
    source: 'Instamart',
    title: 'Surf Excel Matic Liquid',
    pack: '1 L pouch',
    image: '/images/surf-excel.jpg',
    mrp: 245,
    unlockPrice: 179,
    needed: 10,
    joined: 7,
    hostelId: 'bh-a',
    hostelName: 'Bhavan A',
    endsAt: 21 * 60 + 30,
    hue: 210,
    note: 'Pool orders with your Bhavan so everyone pays the bulk price.',
  },
  {
    id: 'bu-bar',
    productId: 'im-bar',
    source: 'Instamart',
    title: 'Protein Bar, Choco Almond',
    pack: '60 g single bar',
    image: '/images/protein-bar.jpg',
    mrp: 60,
    unlockPrice: 39,
    needed: 10,
    joined: 6,
    hostelId: 'bh-a',
    hostelName: 'Bhavan A',
    endsAt: 21 * 60 + 45,
    hue: 28,
    note: 'Order together from Instamart to unlock hostel wholesale pricing.',
  },
  {
    id: 'bu-energy',
    productId: 'im-energy',
    source: 'Instamart',
    title: 'Energy Drink Cans',
    pack: '250 ml, pack of 2',
    image: '/images/energy-drink.jpg',
    mrp: 250,
    unlockPrice: 169,
    needed: 12,
    joined: 11,
    hostelId: 'bh-a',
    hostelName: 'Bhavan A',
    endsAt: 22 * 60,
    hue: 205,
    note: 'One more student unlocks the bulk price for everyone in Bhavan A.',
  },
];

/**
 * 2. Dark-Store Flash Surplus — real short-expiry stock from the WMS.
 * 100% itemised with an explicit best-before, per the master doc.
 */
export const FLASH_SURPLUS = [
  { id: 'fs-milk', productId: 'im-milk', title: 'Toned Milk Pouch', pack: '500 ml', image: '/images/flash-milk.jpg', mrp: 30, price: 18, bestBeforeHrs: 38, left: 22, hue: 205 },
  { id: 'fs-bread', productId: 'im-bread', title: 'Whole Wheat Bread', pack: '400 g', image: '/images/flash-bread.jpg', mrp: 55, price: 29, bestBeforeHrs: 44, left: 9, hue: 34 },
  { id: 'fs-curd', productId: 'im-curd', title: 'Fresh Curd Cup', pack: '400 g', image: '/images/flash-curd.jpg', mrp: 45, price: 25, bestBeforeHrs: 36, left: 14, hue: 210 },
  { id: 'fs-juice', productId: 'im-juice', title: 'Mixed Fruit Juice', pack: '1 L', image: '/images/flash-juice.jpg', mrp: 110, price: 62, bestBeforeHrs: 42, left: 6, hue: 24 },
  { id: 'fs-paneer', productId: 'im-paneer', title: 'Fresh Paneer Block', pack: '200 g', image: '/images/flash-paneer.jpg', mrp: 95, price: 52, bestBeforeHrs: 40, left: 5, hue: 46 },
  { id: 'fs-banana', productId: 'im-banana', title: 'Robusta Banana', pack: '6 pcs', image: '/images/flash-banana.jpg', mrp: 48, price: 26, bestBeforeHrs: 44, left: 18, hue: 48 },
];

/** 3. Restaurants closing soon: flat 50% off remaining menu items. */
export const CLOSING_RESTAURANTS = [
  {
    id: 'r-bakehouse',
    name: 'Pilani Bake House',
    cuisines: 'Bakery, Desserts',
    rating: 4.6,
    fssai: '12722008000123',
    closesInMins: 28,
    hue: 34,
    items: [
      { id: 'cb-b1', name: 'Chocolate Truffle Pastry', price: 95, veg: true, left: 3, hue: 20 },
      { id: 'cb-b2', name: 'Veg Puff', price: 35, veg: true, left: 6, hue: 36 },
      { id: 'cb-b3', name: 'Butter Croissant', price: 85, veg: true, left: 2, hue: 40 },
      { id: 'cb-b4', name: 'Garlic Focaccia', price: 120, veg: true, left: 4, hue: 44 },
      { id: 'cb-b5', name: 'Blueberry Muffin', price: 75, veg: true, left: 5, hue: 30 },
    ],
  },
  {
    id: 'r-cafedelta',
    name: 'Café Delta',
    cuisines: 'Café, Continental',
    rating: 4.4,
    fssai: '12722008000456',
    closesInMins: 44,
    hue: 22,
    items: [
      { id: 'cb-cd1', name: 'Cappuccino', price: 149, veg: true, left: 4, hue: 24 },
      { id: 'cb-cd2', name: 'Pesto Pasta', price: 249, veg: true, left: 2, hue: 86 },
      { id: 'cb-cd3', name: 'Club Sandwich', price: 199, veg: false, left: 3, hue: 38 },
      { id: 'cb-cd4', name: 'Belgian Waffle', price: 179, veg: true, left: 5, hue: 34 },
    ],
  },
  {
    id: 'r-southbowl',
    name: 'South Bowl Tiffins',
    cuisines: 'South Indian, Tiffins',
    rating: 4.5,
    fssai: '12722008000321',
    closesInMins: 58,
    hue: 38,
    items: [
      { id: 'cb-s1', name: 'Masala Dosa', price: 89, veg: true, left: 5, hue: 38 },
      { id: 'cb-s2', name: 'Idli Vada Combo (2+1)', price: 79, veg: true, left: 6, hue: 44 },
      { id: 'cb-s3', name: 'Ghee Pongal', price: 95, veg: true, left: 3, hue: 40 },
      { id: 'cb-s4', name: 'Curd Rice', price: 69, veg: true, left: 4, hue: 50 },
    ],
  },
  {
    id: 'r-thalighar',
    name: 'Thali Ghar',
    cuisines: 'Thali, North Indian',
    rating: 4.3,
    fssai: '12722008000789',
    closesInMins: 72,
    hue: 30,
    items: [
      { id: 'cb-th1', name: 'Unlimited Veg Thali', price: 149, veg: true, left: 3, hue: 32 },
      { id: 'cb-th2', name: 'Mini Thali', price: 99, veg: true, left: 4, hue: 36 },
      { id: 'cb-th3', name: 'Rajma Chawal', price: 119, veg: true, left: 5, hue: 22 },
    ],
  },
];

/**
 * 3. Swiggy Closing Bags — unsold counter food, semi-revealed presets.
 * Guardrails: counter-display outlets only, ≥4.1★, FSSAI verified, max 5–10
 * bags a night, unlocked 60–90 min before closing, allergen tags mandatory,
 * 2 verified stale-item complaints auto-pause the outlet for 30 days.
 */
export const CLOSING_BAGS = [
  {
    id: 'cb-bakehouse-veg',
    venueId: 'v-bakehouse',
    outlet: 'Pilani Bake House',
    rating: 4.6,
    fssai: '12722008000123',
    preset: 'Veg Box',
    value: 350,
    price: 149,
    left: 4,
    total: 8,
    unlocksAt: 20 * 60,
    closesAt: 23 * 60,
    ridesOn: 'sd-night',
    hue: 34,
    likely: ['Veg Puff ×2', 'Croissant', 'Blueberry Muffin', 'Garlic Focaccia'],
    allergens: ['Gluten', 'Dairy', 'Nuts (may contain)'],
    eggless: false,
  },
  {
    id: 'cb-bakehouse-egg',
    venueId: 'v-bakehouse',
    outlet: 'Pilani Bake House',
    rating: 4.6,
    fssai: '12722008000123',
    preset: 'Eggless Box',
    value: 300,
    price: 129,
    left: 3,
    total: 6,
    unlocksAt: 21 * 60 + 30,
    closesAt: 23 * 60,
    ridesOn: 'sd-night',
    hue: 40,
    likely: ['Chocolate Truffle Pastry', 'Veg Puff ×2', 'Garlic Focaccia'],
    allergens: ['Gluten', 'Dairy'],
    eggless: true,
  },
  {
    id: 'cb-delta',
    venueId: 'v-cafedelta',
    outlet: 'Café Delta',
    rating: 4.4,
    fssai: '12722008000456',
    preset: 'Café Box',
    value: 320,
    price: 129,
    left: 6,
    total: 10,
    unlocksAt: 20 * 60,
    closesAt: 23 * 60,
    ridesOn: 'sd-night',
    hue: 22,
    likely: ['Belgian Waffle', 'Club Sandwich half', 'Cookie ×2'],
    allergens: ['Gluten', 'Dairy', 'Egg'],
    eggless: false,
  },
  {
    id: 'cb-courtyard',
    venueId: 'v-courtyard',
    outlet: 'Courtyard Kitchen',
    rating: 4.3,
    fssai: '12722008000789',
    preset: 'Counter Box',
    value: 280,
    price: 139,
    left: 5,
    total: 7,
    unlocksAt: 21 * 60 + 45,
    closesAt: 23 * 60,
    ridesOn: 'sd-night',
    hue: 14,
    likely: ['Assorted counter bakes', 'Savoury tart', 'Brownie'],
    allergens: ['Gluten', 'Dairy', 'Soy'],
    eggless: false,
  },
];

export const SURPLUS_GUARDRAILS = [
  'Bakeries, cafés & patisseries only',
  'Rated 4.1★+ & FSSAI verified',
  'Max 5 to 10 bags per night, unlocked near closing',
  'Veg & allergen tags mandatory',
  '2 stale reports auto-pause for 30 days',
];
