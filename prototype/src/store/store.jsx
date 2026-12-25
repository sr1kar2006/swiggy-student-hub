import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { seedBatches, MEMBER_HINTS, SAMPLE_CARTS } from '../data/batches.js';
import { BULK_UNLOCKS, FLASH_SURPLUS, CLOSING_BAGS } from '../data/surplus.js';
import { DROP_POINTS, dropPointById } from '../data/campus.js';
import { EMPTY_TIMETABLE } from '../data/ahead.js';
import { feeForCount, creditBack, buildBill } from '../lib/pricing.js';
import { shouldLock, lockReason, nextTierNudge, TAG_ALONG_WINDOW_S } from '../lib/batchEngine.js';
import { makeOtp, makeOrderId } from '../lib/otp.js';
import { fmtClock } from '../lib/time.js';
import { walkMins } from '../lib/geofence.js';

const DEMO_START_MINS = 20 * 60 + 8; // 8:08 PM — prime dinner-Batch hour

const initial = () => ({
  // ---- navigation ----
  stack: [{ screen: 'food', params: {} }],
  tab: 'food',
  foodNav: 'food', // food | bolt | gourmet | eatright | reorder
  sheet: null,
  favorites: ['r-tandoor', 'r-southbowl'],
  appliedCoupon: null,

  // ---- simulated clock ----
  simMins: DEMO_START_MINS,
  tickCount: 0,
  speed: 1,
  running: true,

  // ---- identity & place ----
  locationGranted: false,
  insideCampus: false,
  verified: false,
  email: null,
  name: 'Aarav',
  hostelId: 'bh-a',
  dropPointId: 'dp-main-gate',
  studentRewards: false,
  swiggyMoney: 86,
  batchCredits: 14, // Earned credits from earlier Batch fee drops
  brCredits: 18, // Earned Below Retail credits from earlier completed Bulk Unlock pools
  bulkFallbackRule: 'shift', // 'shift' | 'cancel' | 'normal'
  noShows: 0,
  streak: 14,

  // ---- cart ----
  cart: null, // { vertical, sourceId, sourceName, items: [] }

  // ---- batch ----
  batches: seedBatches(DEMO_START_MINS),
  myBatchId: null,
  myBatchFeePaid: null,
  decision: null,
  tagAlong: null, // { partner, secondsLeft, cartValue }
  waitMins: null,

  // ---- orders ----
  orders: [],
  activeOrderId: null,

  // ---- ahead ----
  aheadPlan: [],
  aheadConfirmed: false,
  timetable: EMPTY_TIMETABLE,
  semesterTimetable: EMPTY_TIMETABLE,
  dayOverrides: {},
  customAheadTimes: {},
  semesterAppliedAt: 'Not set yet',

  // ---- surplus ----
  unlocks: BULK_UNLOCKS.map((u) => ({ ...u })),
  flash: FLASH_SURPLUS.map((f) => ({ ...f })),
  bags: CLOSING_BAGS.map((b) => ({ ...b })),

  // ---- spaces ----
  spaceBooking: null,

  // ---- ui ----
  toasts: [],
  notifications: [],
  mcpOpen: false,
  demoOpen: false,
  hubSeen: false,
  hubPulse: false,
  hubJustAdded: false,
  hubSpotlight: false,
  ghost: null,
  coachRevision: 0,
});

function push(s, screen, params = {}) {
  return { ...s, stack: [...s.stack, { screen, params }], sheet: null };
}

function addToast(s, toast) {
  const t = { id: Date.now() + Math.random(), ...toast };
  return {
    ...s,
    toasts: [...s.toasts, t].slice(-4),
    notifications: [{ ...t, at: s.simMins }, ...s.notifications].slice(0, 40),
  };
}

function reducer(state, action) {
  switch (action.type) {
    // ---------------- navigation ----------------
    case 'NAV':
      return push(state, action.screen, action.params);
    case 'REPLACE':
      return {
        ...state,
        stack: [...state.stack.slice(0, -1), { screen: action.screen, params: action.params || {} }],
        sheet: null,
      };
    case 'RESET_TO':
      return { ...state, stack: [{ screen: action.screen, params: action.params || {} }], sheet: null };
    case 'BACK':
      return state.stack.length > 1 ? { ...state, stack: state.stack.slice(0, -1), sheet: null } : state;
    case 'RESTORE':
      return {
        ...action.snapshot,
        running: state.running,
        speed: state.speed,
        toasts: [],
        coachRevision: action.bumpRevision ? (state.coachRevision || 0) + 1 : (state.coachRevision || 0),
      };
    case 'TAB':
      return {
        ...state,
        tab: action.tab,
        foodNav: action.tab === 'food' ? (action.sub || 'food') : state.foodNav,
        stack: [{ screen: action.screen || action.tab, params: {} }],
        sheet: null,
        hubSeen: action.tab === 'hub' ? true : state.hubSeen,
        hubJustAdded: action.tab === 'hub' ? false : state.hubJustAdded,
        hubPulse: action.tab === 'hub' ? false : state.hubPulse,
        hubSpotlight: action.tab === 'hub' ? false : state.hubSpotlight,
      };
    case 'FOOD_SUB':
      return { ...state, foodNav: action.sub };
    case 'SHEET':
      return { ...state, sheet: action.sheet };
    case 'CLOSE_SHEET':
      return { ...state, sheet: null };

    // ---------------- clock ----------------
    case 'SPEED':
      return { ...state, speed: action.speed };
    case 'RUNNING':
      return { ...state, running: action.running };
    // Director-only: move the wall clock straight to a time of day, without
    // running the whole simulation forward (which would expire live Batches).
    // Used to reach the 9:30 PM Closing Bag window and the 10:45 PM drop.
    case 'SET_CLOCK': {
      const deltaS = (action.mins - state.simMins) * 60;
      return {
        ...state,
        simMins: action.mins,
        // Keep every live timer coherent with the new wall clock, so a Batch
        // that closes at 10:45 PM still says 10:45 PM after the jump.
        batches: state.batches.map((b) => ({
          ...b,
          secondsLeft: Math.max(0, b.secondsLeft - deltaS),
        })),
      };
    }

    // ---------------- identity ----------------
    case 'GRANT_LOCATION':
      return { ...state, locationGranted: true, insideCampus: true, dropPointId: 'dp-main-gate' };
    case 'SET_INSIDE':
      return addToast(
        { ...state, insideCampus: action.inside },
        action.inside
          ? { kind: 'ok', title: 'Inside campus zone', body: 'Student Hub features are active.' }
          : { kind: 'warn', title: 'Outside campus zone', body: 'Batch delivery is for Main Gate only.' },
      );
    case 'VERIFY': {
      const s = {
        ...state,
        verified: true,
        studentRewards: true,
        email: action.email,
        hubPulse: true,
        hubJustAdded: true,
        hubSpotlight: true,
      };
      return addToast(s, {
        kind: 'campus',
        title: 'Student Rewards active',
        body: 'Student Hub is now unlocked in the top bar.',
      });
    }
    case 'TRIGGER_HUB_SPOTLIGHT':
      return { ...state, hubSpotlight: true, hubJustAdded: true, hubSeen: false };
    case 'CLEAR_HUB_SPOTLIGHT':
      return { ...state, hubSpotlight: false };
    case 'SET_GHOST':
      return { ...state, ghost: action.ghost };
    case 'SET_DROP':
      return { ...state, dropPointId: action.dropPointId };
    case 'SET_HOSTEL':
      return { ...state, hostelId: action.hostelId };

    // ---------------- cart ----------------
    case 'ADD_ITEM': {
      const { vertical, sourceId, sourceName, item } = action;
      let cart = state.cart;
      if (!cart || cart.sourceId !== sourceId) cart = { vertical, sourceId, sourceName, items: [] };
      const existing = cart.items.find((i) => i.id === item.id);
      const items = existing
        ? cart.items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i))
        : [...cart.items, { ...item, qty: 1 }];
      return { ...state, cart: { ...cart, items } };
    }
    case 'REMOVE_ITEM': {
      if (!state.cart) return state;
      const items = state.cart.items
        .map((i) => (i.id === action.itemId ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0);
      return { ...state, cart: items.length ? { ...state.cart, items } : null };
    }
    case 'CLEAR_CART':
      return { ...state, cart: null, decision: null, waitMins: null, tagAlong: null, appliedCoupon: null };
    case 'TOGGLE_FAV': {
      const exists = state.favorites.includes(action.id);
      const favorites = exists ? state.favorites.filter((x) => x !== action.id) : [...state.favorites, action.id];
      return { ...state, favorites };
    }
    case 'APPLY_COUPON':
      return addToast({ ...state, appliedCoupon: action.coupon }, {
        kind: 'ok',
        title: `${action.coupon.code} applied`,
        body: `Saving ${action.coupon.label}`,
      });
    case 'REMOVE_COUPON':
      return { ...state, appliedCoupon: null };

    // ---------------- batch ----------------
    case 'SET_WAIT':
      return { ...state, waitMins: action.waitMins };
    case 'SET_DECISION':
      return { ...state, decision: action.decision };
    case 'OFFER_TAG_ALONG':
      return { ...state, tagAlong: { ...action.offer, secondsLeft: TAG_ALONG_WINDOW_S } };
    case 'CLEAR_TAG_ALONG':
      return { ...state, tagAlong: null };

    case 'START_BATCH': {
      const spec = action.spec;
      if (state.batches.some((x) => x.id === action.id)) return state;
      const dp = dropPointById(spec.dropPointId);
      const timerTotalS = spec.timerMins * 60;
      const b = {
        id: action.id,
        vertical: spec.vertical,
        sourceId: spec.sourceId,
        sourceName: spec.sourceName,
        dropPointId: spec.dropPointId,
        dropPointName: dp?.name || 'Main Gate',
        cap: spec.cap,
        value: spec.seedValue ?? 0,
        orderCount: spec.seedCount ?? 0,
        state: 'open',
        secondsLeft: spec.seedSecondsLeft ?? timerTotalS,
        timerTotalS,
        kind: 'live',
        joinRatePerMin: 0.4,
        aheadAnchors: 0,
        youIn: false,
        members: [],
        pickupClusters: 1,
      };
      return { ...state, batches: [b, ...state.batches] };
    }

    case 'JOIN_BATCH': {
      const { batchId, cartValue } = action;
      const batches = state.batches.map((b) =>
        b.id === batchId
          ? {
              ...b,
              value: b.value + cartValue,
              orderCount: b.orderCount + 1,
              youIn: true,
              members: [...b.members, { you: true, value: cartValue }],
            }
          : b,
      );
      const joined = batches.find((b) => b.id === batchId);
      return {
        ...state,
        batches,
        myBatchId: batchId,
        myBatchFeePaid: feeForCount(joined.orderCount),
      };
    }

    case 'LEAVE_BATCH': {
      const batches = state.batches.map((b) =>
        b.id === state.myBatchId && b.state === 'open'
          ? {
              ...b,
              value: Math.max(0, b.value - (action.cartValue || 0)),
              orderCount: Math.max(0, b.orderCount - 1),
              youIn: false,
              members: b.members.filter((m) => !m.you),
            }
          : b,
      );
      return addToast({ ...state, batches, myBatchId: null, myBatchFeePaid: null }, {
        kind: 'info',
        title: 'You left the Batch',
        body: 'Your cart is saved. You can check out now or join another Batch.',
      });
    }

    // ---------------- orders / payment ----------------
    case 'PLACE_ORDER': {
      const o = action.order;
      const bulkIds = new Set((o.items || []).map((it) => it.bulkUnlockId).filter(Boolean));
      let brEarned = 0;
      const unlocks = bulkIds.size
        ? state.unlocks.map((u) => {
            if (!bulkIds.has(u.id)) return u;
            const nextJoined = u.joined + 1;
            const hit = nextJoined >= u.needed;
            if (hit) brEarned += Math.max(0, u.mrp - u.unlockPrice);
            return {
              ...u,
              joined: nextJoined,
              youIn: true,
              fallbackRule: o.bulkFallbackRule || state.bulkFallbackRule,
            };
          })
        : state.unlocks;

      let nextState = {
        ...state,
        orders: [o, ...state.orders],
        activeOrderId: o.id,
        cart: null,
        decision: null,
        waitMins: null,
        tagAlong: null,
        unlocks,
        swiggyMoney: Math.max(0, state.swiggyMoney - (o.bill?.swiggyMoneyApplied || 0)),
        batchCredits: Math.max(0, state.batchCredits - (o.bill?.batchCreditsApplied || 0)),
        brCredits: Math.max(0, state.brCredits - (o.bill?.brCreditsApplied || 0)) + brEarned,
      };
      if (brEarned > 0) {
        nextState = addToast(nextState, {
          kind: 'money',
          title: `Pool unlocked: +₹${brEarned} BR Credits`,
          body: 'Extra wholesale tier unlocked! Added to your Below Retail Credits.',
        });
      }
      return nextState;
    }
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === action.id ? { ...o, ...action.patch } : o)),
      };
    case 'CREDIT_BACK': {
      const amt = action.amount;
      const targetOrder = state.orders.find((o) => o.id === action.orderId);
      const isCod = targetOrder?.payment === 'cod';
      const oldPayable = targetOrder?.bill?.payable ?? 0;
      const newPayable = Math.max(0, oldPayable - amt);
      const oldFee = targetOrder?.feeNow ?? targetOrder?.bill?.fee ?? action.feeNow + amt;

      if (isCod) {
        return addToast(
          {
            ...state,
            orders: state.orders.map((o) =>
              o.id === action.orderId
                ? {
                    ...o,
                    creditedBack: (o.creditedBack || 0) + amt,
                    feeNow: action.feeNow,
                    bill: o.bill ? { ...o.bill, payable: Math.max(0, o.bill.payable - amt) } : o.bill,
                  }
                : o,
            ),
          },
          {
            kind: 'money',
            title: `Price updated: saved ₹${amt} extra`,
            body: `Your Batch reached ${action.count} orders, so your fee dropped from ₹${oldFee} to ₹${action.feeNow}. Your Cash on Delivery total is now ₹${newPayable}.`,
          },
        );
      }

      return addToast(
        {
          ...state,
          batchCredits: state.batchCredits + amt,
          orders: state.orders.map((o) =>
            o.id === action.orderId
              ? { ...o, creditedBack: (o.creditedBack || 0) + amt, feeNow: action.feeNow }
              : o,
          ),
        },
        {
          kind: 'money',
          title: `₹${amt} added to Batch Credits`,
          body: `Your Batch reached ${action.count} orders, so your fee dropped from ₹${oldFee} to ₹${action.feeNow}. Use these credits on top of your next Batch discount.`,
        },
      );
    }

    // ---------------- ahead ----------------
    case 'AHEAD_SET':
      return { ...state, aheadPlan: action.plan };
    case 'SET_TIMETABLE':
      return addToast({ ...state, timetable: action.timetable, semesterTimetable: action.timetable }, {
        kind: 'ok',
        title: 'Timetable updated',
        body: 'Meal windows refreshed for the week.',
      });
    case 'APPLY_SEMESTER_TIMETABLE': {
      const nextOverrides = action.resetOverrides ? {} : state.dayOverrides;
      return addToast(
        {
          ...state,
          semesterTimetable: action.timetable,
          timetable: action.timetable,
          dayOverrides: nextOverrides,
          semesterAppliedAt: 'Applied to every week',
        },
        {
          kind: 'ok',
          title: 'Semester timetable applied',
          body: action.resetOverrides
            ? 'Weekly schedule updated and one-off tweaks cleared.'
            : 'Saved as your recurring schedule for every week.',
        },
      );
    }
    case 'SET_DAY_OVERRIDE':
      return addToast(
        {
          ...state,
          dayOverrides: { ...state.dayOverrides, [action.day]: action.classes },
        },
        {
          kind: 'info',
          title: `Updated upcoming ${action.day}`,
          body: 'One-off change saved. Your semester timetable stays the same.',
        },
      );
    case 'CLEAR_DAY_OVERRIDE': {
      const nextOverrides = { ...state.dayOverrides };
      delete nextOverrides[action.day];
      return addToast(
        { ...state, dayOverrides: nextOverrides },
        {
          kind: 'ok',
          title: `${action.day} reset`,
          body: 'Restored to your semester timetable.',
        },
      );
    }
    case 'ADD_CUSTOM_AHEAD_TIME': {
      const cur = state.customAheadTimes?.[action.windowId] || [];
      if (cur.includes(action.time)) return state;
      return {
        ...state,
        customAheadTimes: {
          ...state.customAheadTimes,
          [action.windowId]: [...cur, action.time],
        },
      };
    }
    case 'AHEAD_CONFIRM':
      return addToast({ ...state, aheadConfirmed: true, aheadPlan: action.plan }, {
        kind: 'campus',
        title: 'Weekly meals booked',
        body: `${action.plan.length} meals scheduled at Main Gate.`,
      });

    // ---------------- surplus ----------------
    case 'SET_BULK_FALLBACK':
      return { ...state, bulkFallbackRule: action.rule };
    case 'JOIN_UNLOCK': {
      const unlocks = state.unlocks.map((u) =>
        u.id === action.unlockId ? { ...u, joined: u.joined + 1, youIn: true } : u,
      );
      const u = unlocks.find((x) => x.id === action.unlockId);
      const hit = u.joined >= u.needed;
      return addToast({ ...state, unlocks }, {
        kind: hit ? 'money' : 'info',
        title: hit ? `Unlocked at ₹${u.unlockPrice} for everyone` : `You're in · ${u.joined} of ${u.needed}`,
        body: hit
          ? `${u.joined} students in ${u.hostelName} unlocked the bulk price.`
          : `${u.needed - u.joined} more in ${u.hostelName} unlocks ₹${u.unlockPrice}.`,
      });
    }
    case 'TAKE_BAG': {
      const bags = state.bags.map((b) =>
        b.id === action.bagId ? { ...b, left: Math.max(0, b.left - 1) } : b,
      );
      return { ...state, bags };
    }

    // ---------------- spaces ----------------
    case 'BOOK_SPACE':
      return addToast({ ...state, spaceBooking: action.booking }, {
        kind: 'campus',
        title: 'Work table booked',
        body: `${action.booking.venueName} · ${action.booking.slotLabel}. The whole charge comes back as café credit.`,
      });

    // ---------------- ui ----------------
    case 'TOAST':
      return addToast(state, action.toast);
    case 'DISMISS_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
    case 'MCP_OPEN':
      return { ...state, mcpOpen: action.open };
    case 'DEMO_OPEN':
      return { ...state, demoOpen: action.open };

    // ---------------- demo controls ----------------
    case 'DEMO_FILL': {
      const n = action.count || 3;
      const batches = state.batches.map((b) => {
        if (b.id !== (action.batchId || state.myBatchId)) return b;
        let value = b.value;
        let members = [...b.members];
        for (let i = 0; i < n; i++) {
          const c = SAMPLE_CARTS[(b.orderCount + i) % SAMPLE_CARTS.length];
          value += c.value;
          members.push({ hint: MEMBER_HINTS[(b.orderCount + i) % MEMBER_HINTS.length], value: c.value });
        }
        return { ...b, value, orderCount: b.orderCount + n, members };
      });
      return { ...state, batches };
    }
    case 'DEMO_FORCE_LOCK': {
      const batches = state.batches.map((b) =>
        b.id === (action.batchId || state.myBatchId) && b.state === 'open'
          ? { ...b, secondsLeft: Math.min(b.secondsLeft, 30) }
          : b,
      );
      return { ...state, batches };
    }
    case 'DEMO_RIDER_ARRIVE': {
      const id = action.orderId || state.activeOrderId;
      return {
        ...state,
        orders: state.orders.map((o) =>
          o.id === id ? { ...o, status: 'at_gate', riderProgress: 1, gateSecondsLeft: 8 * 60 } : o,
        ),
      };
    }
    case 'RESET':
      return initial();
    case 'HYDRATE':
      return { ...state, ...action.state };

    // ---------------- the clock ----------------
    case 'TICK':
      return tick(state, action.dt);

    default:
      return state;
  }
}

// ============================================================
// Simulation tick — one call per simulated second (× speed)
// ============================================================
function tick(state, dt) {
  let s = { ...state, tickCount: state.tickCount + 1 };
  s.simMins = state.simMins + dt / 60;

  // --- Tag-Along offer window ---------------------------------
  if (s.tagAlong) {
    const left = s.tagAlong.secondsLeft - dt;
    s.tagAlong = left <= 0 ? null : { ...s.tagAlong, secondsLeft: left };
  }

  // --- Batches ------------------------------------------------
  const events = [];
  s.batches = s.batches.map((b) => {
    if (b.state === 'checked_out') return b;
    let nb = { ...b, secondsLeft: Math.max(0, b.secondsLeft - dt) };

    // other students joining
    if (nb.state === 'open') {
      const expected = (nb.joinRatePerMin * dt) / 60;
      if (Math.random() < expected) {
        const c = SAMPLE_CARTS[nb.orderCount % SAMPLE_CARTS.length];
        if (nb.value + c.value <= nb.cap) {
          nb.value += c.value;
          nb.orderCount += 1;
          nb.members = [...nb.members, { hint: MEMBER_HINTS[nb.orderCount % MEMBER_HINTS.length], value: c.value }];
          if (nb.youIn) events.push({ type: 'joined', batch: nb });
        }
      }
    }

    // lock
    if (nb.state === 'open' && shouldLock(nb)) {
      nb.state = 'locked';
      nb.lockedBecause = lockReason(nb);
      if (nb.youIn) events.push({ type: 'locked', batch: nb });
    }

    // checkout
    if (nb.state !== 'checked_out' && (nb.secondsLeft <= 0 || nb.value >= nb.cap)) {
      nb.state = 'checked_out';
      if (nb.youIn) events.push({ type: 'checked_out', batch: nb });
    }
    return nb;
  });

  // --- Fee credit-back on my batch ----------------------------
  const mine = s.batches.find((b) => b.id === s.myBatchId);
  const myOrder = s.orders.find((o) => o.batchId === s.myBatchId);
  if (mine && myOrder && s.myBatchFeePaid != null) {
    const owed = creditBack(myOrder.feeNow ?? s.myBatchFeePaid, mine.orderCount);
    if (owed > 0) {
      s = reducer(s, {
        type: 'CREDIT_BACK',
        amount: owed,
        orderId: myOrder.id,
        count: mine.orderCount,
        feeNow: feeForCount(mine.orderCount),
      });
    }
  }

  // --- Batch events -> notifications --------------------------
  events.forEach((e) => {
    if (e.type === 'joined') {
      const nudge = nextTierNudge(e.batch.orderCount);
      s = addToast(s, {
        kind: 'info',
        title: `${e.batch.orderCount} orders in your Batch`,
        body: nudge ? nudge.text : `Fee is at the ₹${feeForCount(e.batch.orderCount)} floor.`,
      });
    }
    if (e.type === 'locked') {
      s = addToast(s, { kind: 'warn', title: 'Your Batch is locked', body: e.batch.lockedBecause });
    }
    if (e.type === 'checked_out') {
      s = addToast(s, {
        kind: 'ok',
        title: 'Batch checked out',
        body: `${e.batch.orderCount} orders sent to ${e.batch.sourceName}. One rider, one trip.`,
      });
      s = {
        ...s,
        orders: s.orders.map((o) =>
          o.batchId === e.batch.id && o.status === 'placed'
            ? { ...o, status: 'preparing', placedAtBatchCount: e.batch.orderCount }
            : o,
        ),
      };
    }
  });

  // --- Order lifecycle ----------------------------------------
  s.orders = s.orders.map((o) => {
    if (['delivered', 'cancelled'].includes(o.status)) return o;
    let n = { ...o, ageS: (o.ageS || 0) + dt };

    if (n.status === 'preparing' && n.ageS > (n.prepS || 150)) {
      n.status = 'picked_up';
      n.riderProgress = 0;
      s = addToast(s, { kind: 'info', title: 'Rider picked up the Batch', body: `${n.riderName} is on the way to ${n.dropPointName}.` });
    }
    if (n.status === 'picked_up') {
      n.riderProgress = Math.min(1, (n.riderProgress || 0) + dt / (n.travelS || 420));
      const dp = dropPointById(n.dropPointId);
      const leadS = (walkMins(dp, s.hostelId) + 2) * 60;
      const remainingS = (1 - n.riderProgress) * (n.travelS || 420);
      if (!n.leaveNowSent && remainingS <= leadS) {
        n.leaveNowSent = true;
        s = addToast(s, {
          kind: 'walk',
          title: `Start walking to ${n.dropPointName}`,
          body: `Rider arrives in about ${Math.ceil(remainingS / 60)} min. Your walk is ${walkMins(dp, s.hostelId)} min.`,
        });
      }
      if (n.riderProgress >= 1) {
        n.status = 'at_gate';
        n.gateSecondsLeft = 8 * 60;
        s = addToast(s, {
          kind: 'warn',
          title: `Rider is at ${n.dropPointName}`,
          body: 'Show your own OTP to collect. 8-minute wait cap has started.',
        });
      }
    }
    if (n.status === 'at_gate') {
      n.gateSecondsLeft = Math.max(0, (n.gateSecondsLeft ?? 480) - dt);
      if (n.gateSecondsLeft <= 0 && !n.noShow) {
        n.noShow = true;
        n.status = n.payment === 'cod' ? 'returned' : 'left_at_gate';
        s = addToast(s, {
          kind: 'warn',
          title: n.payment === 'cod' ? 'Order returned' : 'Left at the Batch Point',
          body:
            n.payment === 'cod'
              ? 'COD order not collected in 8 minutes. That counts as a no-show.'
              : 'Prepaid order left with photo proof at the Batch Point.',
        });
      }
    }
    return n;
  });

  // --- Surplus drift ------------------------------------------
  if (s.tickCount % 24 === 0) {
    s.flash = s.flash.map((f) => (Math.random() < 0.35 && f.left > 1 ? { ...f, left: f.left - 1 } : f));
    s.bags = s.bags.map((b) => (Math.random() < 0.18 && b.left > 1 ? { ...b, left: b.left - 1 } : b));
    s.unlocks = s.unlocks.map((u) =>
      Math.random() < 0.25 && u.joined < u.needed - 2 ? { ...u, joined: u.joined + 1 } : u,
    );
  }

  return s;
}

// ============================================================
const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, initial);
  const raf = useRef({ last: 0, acc: 0 });

  useEffect(() => {
    let id;
    const loop = (ts) => {
      const r = raf.current;
      if (!r.last) r.last = ts;
      const realDt = Math.min(0.25, (ts - r.last) / 1000);
      r.last = ts;
      if (state.running) {
        r.acc += realDt * state.speed;
        if (r.acc >= 1) {
          const whole = Math.floor(r.acc);
          r.acc -= whole;
          dispatch({ type: 'TICK', dt: whole });
        }
      }
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [state.running, state.speed]);

  // auto-dismiss toasts
  useEffect(() => {
    if (!state.toasts.length) return;
    const t = setTimeout(() => dispatch({ type: 'DISMISS_TOAST', id: state.toasts[0].id }), 4200);
    return () => clearTimeout(t);
  }, [state.toasts]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside provider');
  return v;
}

// -------- selectors --------
export const cartTotal = (cart) =>
  cart ? cart.items.reduce((a, i) => a + i.price * i.qty, 0) : 0;
export const cartCount = (cart) => (cart ? cart.items.reduce((a, i) => a + i.qty, 0) : 0);
export const myBatch = (s) => s.batches.find((b) => b.id === s.myBatchId) || null;
export const activeOrder = (s) => s.orders.find((o) => o.id === s.activeOrderId) || null;
export const myDropPoint = (s) => dropPointById(s.dropPointId) || DROP_POINTS[0];

export { feeForCount, buildBill, makeOtp, makeOrderId, fmtClock };
