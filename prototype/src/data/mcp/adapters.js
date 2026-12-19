// Resolves MCP tool calls against the local seed catalogue, returning the same
// shapes the live servers return so screens need no change when MODE flips.

import { RESTAURANTS, MENUS } from './seed/food.js';
import { PRODUCTS, GO_TO_ITEMS, IM_STORE } from './seed/instamart.js';
import { VENUES } from './seed/dineout.js';
import { BULK_UNLOCKS, FLASH_SURPLUS, CLOSING_BAGS } from '../surplus.js';
import { DROP_POINTS, CAMPUS } from '../campus.js';

const contains = (hay, needle) => String(hay).toLowerCase().includes(String(needle).toLowerCase());

export async function handle(server, tool, params = {}) {
  switch (tool) {
    // ---------------- Food ----------------
    case 'search_restaurants': {
      const q = params.query?.trim();
      let list = RESTAURANTS;
      if (q) {
        list = list.filter(
          (r) => contains(r.name, q) || r.cuisines.some((c) => contains(c, q)),
        );
      }
      if (params.vegOnly) list = list.filter((r) => r.veg);
      if (params.sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
      if (params.sort === 'eta') list = [...list].sort((a, b) => a.etaMins - b.etaMins);
      if (params.sort === 'cost') list = [...list].sort((a, b) => a.costForTwo - b.costForTwo);
      return { results: list, count: list.length };
    }

    case 'get_restaurant_menu': {
      const r = RESTAURANTS.find((x) => x.id === params.restaurantId);
      return { restaurant: r, sections: MENUS[params.restaurantId] || [] };
    }

    case 'search_menu': {
      const q = params.query || '';
      const out = [];
      Object.entries(MENUS).forEach(([rid, sections]) => {
        sections.forEach((s) =>
          s.items.forEach((i) => {
            if (contains(i.name, q)) out.push({ ...i, restaurantId: rid, section: s.section });
          }),
        );
      });
      return { results: out.slice(0, 20), count: out.length };
    }

    case 'get_addresses':
      return {
        results: DROP_POINTS.filter((d) => d.active).map((d) => ({
          id: d.id,
          label: d.name,
          line: `${d.name}, ${CAMPUS.name}`,
          city: CAMPUS.city,
          type: 'campus_batch_point',
        })),
      };

    case 'create_address':
      return { id: params.id || 'addr-new', ok: true };

    case 'fetch_food_coupons':
      return {
        results: [
          { code: 'STUDENT50', text: '50% off up to ₹100', min: 149 },
          { code: 'BATCH9', text: 'Batch fee at ₹9 when 12+ orders join', min: 0, auto: true },
        ],
      };

    case 'apply_food_coupon':
      return { ok: true, code: params.code, discount: params.code === 'STUDENT50' ? 100 : 0 };

    case 'get_payment_options':
      return {
        results: [
          { id: 'upi-intent', type: 'upi', label: 'Pay by any UPI app', apps: ['Google Pay', 'PhonePe', 'Paytm'] },
          { id: 'upi-id', type: 'upi', label: 'Add new UPI ID' },
          { id: 'card', type: 'card', label: 'HDFC Bank Credit Card', last4: '4821' },
          { id: 'netbanking', type: 'netbanking', label: 'Net Banking' },
          { id: 'swiggy-money', type: 'wallet', label: 'Swiggy Money', balance: 86 },
          { id: 'cod', type: 'cod', label: 'Cash on Delivery', requiresStudentRewards: true },
        ],
      };

    case 'place_food_order':
    case 'checkout':
      return { ok: true, simulated: true, orderId: params.orderId || null };

    case 'confirm_order':
      return { ok: true, status: 'CONFIRMED', orderId: params.orderId };

    case 'check_payment_status':
      return { status: 'SUCCESS', orderId: params.orderId, method: params.method };

    case 'track_food_order':
    case 'track_order':
    case 'get_food_delivery_status':
    case 'get_delivery_status':
      return { status: params.status || 'ON_THE_WAY', etaMins: params.etaMins ?? 7 };

    case 'get_food_orders':
    case 'get_orders':
      return { results: params.orders || [] };

    case 'get_food_order_details':
      return { order: params.order || null };

    // ---------------- Instamart ----------------
    case 'search_products': {
      const q = params.query?.trim();
      let list = PRODUCTS;
      if (params.category) list = list.filter((p) => p.category === params.category);
      if (q) list = list.filter((p) => contains(p.name, q) || contains(p.category, q));
      return { results: list, store: IM_STORE, count: list.length };
    }

    case 'your_go_to_items':
      return { results: PRODUCTS.filter((p) => GO_TO_ITEMS.includes(p.id)) };

    case 'get_cart':
    case 'get_food_cart':
      return { items: params.items || [], total: params.total || 0 };

    case 'update_cart':
    case 'update_food_cart':
      return { ok: true, items: params.items || [] };

    case 'clear_cart':
    case 'flush_food_cart':
      return { ok: true, items: [] };

    // ---------------- Dineout ----------------
    case 'search_restaurants_dineout': {
      let list = VENUES;
      if (params.offPeak) list = list.filter((v) => v.spaces);
      if (params.query) list = list.filter((v) => contains(v.name, params.query));
      return { results: list, count: list.length };
    }

    case 'get_restaurant_details':
      return { venue: VENUES.find((v) => v.id === params.venueId) || null };

    case 'get_available_slots': {
      const v = VENUES.find((x) => x.id === params.venueId);
      if (!v) return { results: [] };
      const [from, to] = v.spaces.offPeak;
      const slots = [];
      for (let t = from; t + 60 <= to; t += 30) {
        slots.push({
          start: t,
          end: t + 60,
          available: v.spaces.tables.filter((tb) => tb.free).length,
          offPeak: true,
        });
      }
      return { results: slots, venueId: v.id };
    }

    case 'create_cart':
      return { cartId: `dc-${Date.now().toString(36)}`, isFree: false, amount: params.amount || 0 };

    case 'book_table':
      return { bookingId: `DO${Math.floor(100000 + Math.random() * 899999)}`, status: 'CONFIRMED' };

    case 'get_booking_status':
      return { bookingId: params.bookingId, status: 'CONFIRMED' };

    // ---------------- Proposed campus layer ----------------
    case 'surplus.list_bulk_unlocks':
      return { results: BULK_UNLOCKS.filter((b) => !params.hostelId || b.hostelId === params.hostelId) };

    case 'surplus.list_flash':
      return { results: FLASH_SURPLUS };

    case 'surplus.list_closing_bags':
      return { results: CLOSING_BAGS };

    case 'surplus.join_unlock':
      return { ok: true, unlockId: params.unlockId };

    case 'spaces.search':
      return { results: VENUES.filter((v) => v.spaces) };

    case 'spaces.hold_table':
      return { holdId: `hold-${Date.now().toString(36)}`, expiresInS: 600 };

    case 'campus.geofence':
      return { campus: CAMPUS, dropPoints: DROP_POINTS.filter((d) => d.active) };

    case 'campus.verify_student':
      return {
        ok: true,
        domain: params.email?.split('@')[1] || CAMPUS.domain,
        campus: CAMPUS.name,
        studentRewards: true,
      };

    case 'batch.search_open':
      return { results: params.batches || [] };

    case 'batch.quote_fee':
      return { orderCount: params.orderCount, fee: params.fee };

    case 'batch.decide':
      return params.decision || { outcome: 'solo' };

    case 'batch.join':
    case 'batch.leave':
    case 'batch.tag_along_accept':
      return { ok: true, batchId: params.batchId };

    case 'ahead.get_week':
      return { results: params.plan || [] };

    case 'ahead.plan_week':
      return { ok: true, slots: params.slots?.length || 0 };

    default:
      return { ok: true, tool };
  }
}
