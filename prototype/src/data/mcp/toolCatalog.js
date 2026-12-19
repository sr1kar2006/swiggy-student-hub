// ============================================================
// Swiggy MCP tool catalogue.
//
// "LIVE" entries are tools that exist on the real Swiggy MCP servers today
// (Builders Club reference: mcp.swiggy.com/food, /im, /dineout — OAuth 2.1 +
// PKCE, Streamable HTTP, JSON-RPC).  The prototype calls them by their real
// names and shapes so that flipping MODE to 'live' needs no screen changes.
//
// "PROPOSED" entries are the campus layer this case asks Swiggy to add. They
// are tagged separately on purpose: a judge should be able to see exactly
// which part of the journey runs on today's platform and which part is the ask.
// ============================================================

export const SERVERS = {
  food: { url: 'https://mcp.swiggy.com/food', label: 'Food', toolCount: 20 },
  im: { url: 'https://mcp.swiggy.com/im', label: 'Instamart', toolCount: 16 },
  dineout: { url: 'https://mcp.swiggy.com/dineout', label: 'Dineout', toolCount: 11 },
};

export const TOOLS = {
  // ---------------- Food (live today) ----------------
  search_restaurants: { server: 'food', status: 'LIVE', group: 'Discover', desc: 'Find restaurants near a delivery address' },
  get_restaurant_menu: { server: 'food', status: 'LIVE', group: 'Discover', desc: 'Full menu for one restaurant' },
  search_menu: { server: 'food', status: 'LIVE', group: 'Discover', desc: 'Search dishes inside a menu' },
  get_addresses: { server: 'food', status: 'LIVE', group: 'Discover', desc: 'Saved delivery addresses' },
  create_address: { server: 'food', status: 'LIVE', group: 'Discover', desc: 'Save a new delivery address' },
  get_food_cart: { server: 'food', status: 'LIVE', group: 'Cart', desc: 'Read the current food cart' },
  update_food_cart: { server: 'food', status: 'LIVE', group: 'Cart', desc: 'Set the desired item list' },
  fetch_food_coupons: { server: 'food', status: 'LIVE', group: 'Cart', desc: 'Coupons available on this cart' },
  apply_food_coupon: { server: 'food', status: 'LIVE', group: 'Cart', desc: 'Apply a coupon code' },
  get_payment_options: { server: 'food', status: 'LIVE', group: 'Payment', desc: 'Payment methods for this account' },
  place_food_order: { server: 'food', status: 'LIVE', group: 'Order', desc: 'Place the order — REAL, non-cancellable', guard: true },
  confirm_order: { server: 'food', status: 'LIVE', group: 'Payment', desc: 'Confirm after payment authorisation' },
  check_payment_status: { server: 'food', status: 'LIVE', group: 'Payment', desc: 'Poll payment state' },
  track_food_order: { server: 'food', status: 'LIVE', group: 'Track', desc: 'Live rider position and ETA' },
  get_food_delivery_status: { server: 'food', status: 'LIVE', group: 'Track', desc: 'Delivery state machine' },
  get_food_orders: { server: 'food', status: 'LIVE', group: 'Track', desc: 'Order history' },
  get_food_order_details: { server: 'food', status: 'LIVE', group: 'Track', desc: 'One order in full' },
  report_error: { server: 'food', status: 'LIVE', group: 'Support', desc: 'Raise an issue on an order' },

  // ---------------- Instamart (live today) ----------------
  search_products: { server: 'im', status: 'LIVE', group: 'Discover', desc: 'Search dark-store catalogue' },
  your_go_to_items: { server: 'im', status: 'LIVE', group: 'Discover', desc: 'Reorder list for this account' },
  get_cart: { server: 'im', status: 'LIVE', group: 'Cart', desc: 'Read the Instamart cart' },
  update_cart: { server: 'im', status: 'LIVE', group: 'Cart', desc: 'Set the desired item list' },
  clear_cart: { server: 'im', status: 'LIVE', group: 'Cart', desc: 'Empty the cart' },
  checkout: { server: 'im', status: 'LIVE', group: 'Order', desc: 'Check out the Instamart cart', guard: true },
  track_order: { server: 'im', status: 'LIVE', group: 'Track', desc: 'Live tracking' },
  get_delivery_status: { server: 'im', status: 'LIVE', group: 'Track', desc: 'Delivery state' },
  get_orders: { server: 'im', status: 'LIVE', group: 'Track', desc: 'Instamart order history' },

  // ---------------- Dineout (live today) ----------------
  search_restaurants_dineout: { server: 'dineout', status: 'LIVE', group: 'Find', desc: 'Search Dineout venues' },
  get_restaurant_details: { server: 'dineout', status: 'LIVE', group: 'Find', desc: 'Venue detail, amenities, photos' },
  get_available_slots: { server: 'dineout', status: 'LIVE', group: 'Reserve', desc: 'Bookable time slots' },
  create_cart: { server: 'dineout', status: 'LIVE', group: 'Reserve', desc: 'Paid prebook deal cart' },
  book_table: { server: 'dineout', status: 'LIVE', group: 'Reserve', desc: 'Book a table' },
  get_booking_status: { server: 'dineout', status: 'LIVE', group: 'Manage', desc: 'Booking state' },

  // ---------------- The campus layer we are proposing ----------------
  'batch.search_open': { server: 'food', status: 'PROPOSED', group: 'Batch', desc: 'Open Batches for a source + drop point' },
  'batch.quote_fee': { server: 'food', status: 'PROPOSED', group: 'Batch', desc: 'Fee tier for a given order count' },
  'batch.decide': { server: 'food', status: 'PROPOSED', group: 'Batch', desc: 'Rule book: Tag-Along / join / start / solo' },
  'batch.join': { server: 'food', status: 'PROPOSED', group: 'Batch', desc: 'Join a Batch — keeps your own order + OTP' },
  'batch.leave': { server: 'food', status: 'PROPOSED', group: 'Batch', desc: 'Leave before the lock' },
  'batch.tag_along_accept': { server: 'food', status: 'PROPOSED', group: 'Batch', desc: 'Accept a 3-minute instant match' },
  'ahead.get_week': { server: 'food', status: 'PROPOSED', group: 'Ahead', desc: 'Weekly plan for this student' },
  'ahead.plan_week': { server: 'food', status: 'PROPOSED', group: 'Ahead', desc: 'Pre-book the week into Batch slots' },
  'surplus.list_bulk_unlocks': { server: 'im', status: 'PROPOSED', group: 'Surplus', desc: 'Brand-funded hostel group deals' },
  'surplus.list_flash': { server: 'im', status: 'PROPOSED', group: 'Surplus', desc: 'Short-expiry dark-store stock (WMS)' },
  'surplus.list_closing_bags': { server: 'food', status: 'PROPOSED', group: 'Surplus', desc: 'Bakery / café closing-hour bags' },
  'surplus.join_unlock': { server: 'im', status: 'PROPOSED', group: 'Surplus', desc: 'Add yourself to a group unlock' },
  'spaces.search': { server: 'dineout', status: 'PROPOSED', group: 'Spaces', desc: 'Off-peak café work tables' },
  'spaces.hold_table': { server: 'dineout', status: 'PROPOSED', group: 'Spaces', desc: 'Hold a work table, charge redeemed on food' },
  'campus.verify_student': { server: 'food', status: 'PROPOSED', group: 'Campus', desc: 'Student Rewards + .ac.in domain check' },
  'campus.geofence': { server: 'food', status: 'PROPOSED', group: 'Campus', desc: 'Campus fence + approved Batch Points' },
};

export const toolMeta = (name) =>
  TOOLS[name] || { server: 'food', status: 'PROPOSED', group: 'Other', desc: '' };

export const liveToolCount = () => Object.values(TOOLS).filter((t) => t.status === 'LIVE').length;
export const proposedToolCount = () => Object.values(TOOLS).filter((t) => t.status === 'PROPOSED').length;
