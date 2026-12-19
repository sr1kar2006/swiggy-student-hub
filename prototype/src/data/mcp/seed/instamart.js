// Seed catalogue for the Instamart MCP server (`search_products`).
// Generic category products — stand-ins for the live dark-store catalogue.

const p = (id, name, pack, mrp, price, cat, opts = {}) => ({
  id,
  name,
  pack,
  mrp,
  price,
  category: cat,
  hue: opts.hue ?? 30,
  veg: opts.veg ?? true,
  eta: opts.eta ?? 11,
  stock: opts.stock ?? 24,
  brand: opts.brand ?? '',
  shelfLifeHrs: opts.shelfLifeHrs ?? null,
  tag: opts.tag ?? null,
});

export const IM_CATEGORIES = [
  { id: 'ic-daily', name: 'Dairy & Bread', hue: 46 },
  { id: 'ic-snacks', name: 'Snacks', hue: 28 },
  { id: 'ic-drinks', name: 'Cold Drinks', hue: 200 },
  { id: 'ic-instant', name: 'Instant Food', hue: 36 },
  { id: 'ic-fruit', name: 'Fruits & Veg', hue: 96 },
  { id: 'ic-sweet', name: 'Chocolates', hue: 18 },
  { id: 'ic-hostel', name: 'Hostel Essentials', hue: 260 },
  { id: 'ic-health', name: 'Energy & Protein', hue: 140 },
];

export const PRODUCTS = [
  // Dairy & bread (the short-shelf-life stock that Flash Surplus clears)
  p('im-milk', 'Toned Milk Pouch', '500 ml', 30, 28, 'ic-daily', { hue: 48, shelfLifeHrs: 42, eta: 9 }),
  p('im-bread', 'Whole Wheat Bread', '400 g', 55, 50, 'ic-daily', { hue: 38, shelfLifeHrs: 46 }),
  p('im-curd', 'Fresh Curd Cup', '400 g', 45, 42, 'ic-daily', { hue: 50, shelfLifeHrs: 38 }),
  p('im-paneer', 'Fresh Paneer Block', '200 g', 95, 89, 'ic-daily', { hue: 46, shelfLifeHrs: 40 }),
  p('im-butter', 'Table Butter', '100 g', 62, 58, 'ic-daily', { hue: 44 }),
  p('im-eggs', 'Farm Eggs', '6 pcs', 60, 54, 'ic-daily', { veg: false, hue: 40, shelfLifeHrs: 120 }),

  // Snacks
  p('im-chips', 'Salted Potato Chips', '52 g', 20, 20, 'ic-snacks', { hue: 42 }),
  p('im-namkeen', 'Mixture Namkeen', '200 g', 55, 49, 'ic-snacks', { hue: 30 }),
  p('im-biscuit', 'Choco Cream Biscuits', '120 g', 35, 32, 'ic-snacks', { hue: 22 }),
  p('im-popcorn', 'Microwave Popcorn', '70 g', 65, 59, 'ic-snacks', { hue: 46 }),

  // Cold drinks
  p('im-cola', 'Cola Bottle', '750 ml', 45, 42, 'ic-drinks', { hue: 16 }),
  p('im-juice', 'Mixed Fruit Juice', '1 L', 110, 99, 'ic-drinks', { hue: 32, shelfLifeHrs: 44 }),
  p('im-energy', 'Energy Drink Can', '250 ml', 125, 118, 'ic-drinks', { hue: 210, brand: 'Volt' }),
  p('im-water', 'Packaged Water', '1 L', 20, 20, 'ic-drinks', { hue: 190 }),

  // Instant food
  p('im-maggi', 'Instant Noodles Pack', '4 x 70 g', 96, 88, 'ic-instant', { hue: 40 }),
  p('im-pasta', 'Instant Masala Pasta', '70 g', 35, 32, 'ic-instant', { hue: 36 }),
  p('im-oats', 'Masala Oats Cup', '50 g', 40, 36, 'ic-instant', { hue: 44 }),
  p('im-soup', 'Sweet Corn Soup Sachet', '45 g', 50, 45, 'ic-instant', { hue: 48 }),

  // Fruits & veg
  p('im-banana', 'Robusta Banana', '6 pcs', 48, 42, 'ic-fruit', { hue: 50, shelfLifeHrs: 48 }),
  p('im-apple', 'Shimla Apple', '4 pcs', 130, 119, 'ic-fruit', { hue: 10 }),
  p('im-onion', 'Onion', '1 kg', 45, 39, 'ic-fruit', { hue: 290 }),
  p('im-tomato', 'Tomato', '500 g', 35, 30, 'ic-fruit', { hue: 6, shelfLifeHrs: 46 }),

  // Chocolates
  p('im-choco', 'Milk Chocolate Bar', '50 g', 50, 47, 'ic-sweet', { hue: 20 }),
  p('im-darkchoco', 'Dark Chocolate 70%', '80 g', 180, 165, 'ic-sweet', { hue: 16 }),

  // Hostel essentials
  p('im-detergent', 'Detergent Powder', '1 kg', 135, 122, 'ic-hostel', { hue: 220 }),
  p('im-paste', 'Toothpaste', '150 g', 99, 92, 'ic-hostel', { hue: 200 }),
  p('im-tissue', 'Tissue Roll (4 pack)', '4 x 200', 160, 145, 'ic-hostel', { hue: 250 }),
  p('im-bulb', 'LED Study Bulb 9W', '1 pc', 150, 139, 'ic-hostel', { hue: 52 }),
  p('im-sanitizer', 'Hand Wash Refill', '750 ml', 120, 109, 'ic-hostel', { hue: 270 }),

  // Energy & protein (the brands that fund Hostel Bulk Unlocks)
  p('im-bar', 'Protein Bar · Choco Almond', '60 g', 60, 60, 'ic-health', { hue: 140, brand: 'Yogabar-style', tag: 'bulk' }),
  p('im-whey', 'Whey Protein Sachet', '30 g', 149, 139, 'ic-health', { hue: 150 }),
  p('im-peanut', 'Peanut Butter Crunchy', '340 g', 299, 265, 'ic-health', { hue: 36 }),
  p('im-electro', 'Electrolyte Sachet', '5 x 8 g', 100, 92, 'ic-health', { hue: 170 }),
];

export const GO_TO_ITEMS = ['im-maggi', 'im-milk', 'im-chips', 'im-energy', 'im-bread', 'im-choco'];

export const IM_STORE = {
  id: 'ds-pilani-1',
  name: 'Instamart · Pilani 1',
  etaMins: 11,
  distanceKm: 2.4,
  deliveryMinimum: 199,
};
