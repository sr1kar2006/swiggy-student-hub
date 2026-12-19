import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { buildBill } from '../lib/pricing.js';
import { makeOtp, makeOrderId } from '../lib/otp.js';
import { SUGGESTED_PLAN } from '../data/ahead.js';

const DEMO_CART_ITEMS = [
  { id: 'd-t1', name: 'Paneer Butter Masala + 2 Butter Roti', price: 169, veg: true, hue: 20 },
  { id: 'd-t2', name: 'Dal Makhani Bowl', price: 129, veg: true, hue: 32 },
];

// -------- DOM helpers scoped strictly to the active screen --------
function getScreenRoot() {
  return document.querySelector('.screen-root');
}

function getActiveScreenEl(expectedScreen) {
  const root = getScreenRoot();
  if (!root) return null;
  if (expectedScreen) {
    const exact = root.querySelectorAll(`[data-screen="${expectedScreen}"]`);
    if (exact.length) return exact[exact.length - 1];
  }
  const all = root.querySelectorAll('[data-screen]');
  return all.length ? all[all.length - 1] : root;
}

function getActiveScreenName() {
  const root = getScreenRoot();
  if (!root) return null;
  const all = root.querySelectorAll('[data-screen]');
  return all.length ? all[all.length - 1].getAttribute('data-screen') : null;
}

function getActiveBody(expectedScreen) {
  const scope = getActiveScreenEl(expectedScreen);
  if (!scope) return null;
  const bodies = scope.querySelectorAll('.body');
  return bodies.length ? bodies[bodies.length - 1] : null;
}

function findElement(target, expectedScreen) {
  const scope = getActiveScreenEl(expectedScreen);
  if (!scope) return null;
  if (typeof target === 'string') {
    const matches = scope.querySelectorAll(target);
    return matches.length ? matches[matches.length - 1] : null;
  }
  if (target?.text) {
    const want = target.text.toLowerCase();
    const candidates = Array.from(scope.querySelectorAll('button, [role="button"]')).filter((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 12 && r.height > 12 && !el.disabled;
    });
    const exact = candidates.filter((el) => el.textContent.trim().toLowerCase() === want);
    if (exact.length) return exact[exact.length - 1];
    const partial = candidates
      .filter((el) => el.textContent.toLowerCase().includes(want))
      .sort((a, b) => a.textContent.length - b.textContent.length);
    return partial[0] || null;
  }
  return null;
}

function coordsForEl(el) {
  const root = getScreenRoot();
  if (!root || !el) return null;
  const rr = root.getBoundingClientRect();
  const scaleX = rr.width / (root.offsetWidth || rr.width) || 1;
  const scaleY = rr.height / (root.offsetHeight || rr.height) || 1;
  const r = el.getBoundingClientRect();
  return {
    x: Math.max(20, Math.min((root.offsetWidth || 390) - 24, (r.left - rr.left + r.width / 2) / scaleX)),
    y: Math.max(44, Math.min((root.offsetHeight || 844) - 28, (r.top - rr.top + r.height / 2) / scaleY)),
  };
}

/**
 * Smooth, human-like cursor choreography that preserves position across calls,
 * never jumps to screen center on scrolls, and waits cleanly for transitions.
 */
function makeChoreo(dispatch, isAlive, speedRef, posRef) {
  let clickSeq = 1;
  const sleep = (ms) => new Promise((res) => setTimeout(res, Math.max(50, Math.round(ms / speedRef.current))));

  // Waits until an element stops sliding/animating (fixes Sheet, CartBar & Modal coordinates)
  const waitUntilStable = async (el, timeoutMs = 1100) => {
    const deadline = performance.now() + timeoutMs;
    let prev = el.getBoundingClientRect();
    while (performance.now() < deadline) {
      await new Promise((r) => setTimeout(r, 85));
      if (!isAlive()) return false;
      const cur = el.getBoundingClientRect();
      if (
        Math.abs(cur.top - prev.top) < 1.2 &&
        Math.abs(cur.left - prev.left) < 1.2 &&
        Math.abs(cur.height - prev.height) < 1.2
      ) {
        return true;
      }
      prev = cur;
    }
    return isAlive();
  };

  const waitForScreen = async (screenName, timeoutMs = 3400) => {
    const deadline = performance.now() + timeoutMs;
    while (performance.now() < deadline) {
      if (!isAlive()) return false;
      if (getActiveScreenName() === screenName) {
        await sleep(500);
        return isAlive();
      }
      await new Promise((r) => setTimeout(r, 70));
    }
    return isAlive();
  };

  const waitForTarget = async (target, screenName, timeoutMs = 3200) => {
    const deadline = performance.now() + timeoutMs;
    while (performance.now() < deadline) {
      if (!isAlive()) return null;
      const el = findElement(target, screenName);
      if (el) return el;
      await new Promise((r) => setTimeout(r, 80));
    }
    return null;
  };

  const scrollBody = async (toY, durationMs = 850, screenName = null) => {
    if (!isAlive()) return false;
    const body = getActiveBody(screenName);
    if (!body) return isAlive();
    const startY = body.scrollTop;
    const maxY = Math.max(0, body.scrollHeight - body.clientHeight);
    const destY = toY === 'bottom' ? maxY : Math.max(0, Math.min(maxY, toY));
    if (Math.abs(destY - startY) < 10) return isAlive();

    const startTs = performance.now();
    const dur = Math.max(300, Math.round(durationMs / speedRef.current));
    await new Promise((resolve) => {
      const frame = (ts) => {
        if (!isAlive()) return resolve();
        const t = Math.min(1, (ts - startTs) / dur);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        body.scrollTop = startY + (destY - startY) * eased;
        if (t < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
    await sleep(180);
    return isAlive();
  };

  const ensureElVisible = async (el, screenName = null) => {
    const body = getActiveBody(screenName);
    if (!body || !el || !body.contains(el)) return;
    const br = body.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    const pad = 85;
    if (er.top >= br.top + pad && er.bottom <= br.bottom - pad) return;
    const scaleY = br.height / (body.clientHeight || br.height) || 1;
    const delta = (er.top - br.top + er.height / 2 - br.height / 2) / scaleY;
    const targetTop = Math.max(0, Math.min(body.scrollHeight - body.clientHeight, body.scrollTop + delta));
    await scrollBody(targetTop, 600, screenName);
  };

  const move = async (x, y, moveMs = 540) => {
    if (!isAlive()) return false;
    posRef.current = { x, y };
    const scaledMove = Math.max(180, Math.round(moveMs / speedRef.current));
    dispatch({ type: 'SET_GHOST', ghost: { visible: true, x, y, clicking: false, moveMs: scaledMove } });
    await sleep(moveMs + 70);
    return isAlive();
  };

  const moveToTarget = async (target, opts = {}) => {
    if (!isAlive()) return null;
    const el = await waitForTarget(target, opts.screen || null, opts.timeoutMs || 3000);
    if (!el || !isAlive()) return null;
    if (opts.scroll) {
      await ensureElVisible(el, opts.screen || null);
      if (!isAlive()) return null;
    }
    await waitUntilStable(el);
    if (!isAlive()) return null;
    const pt = coordsForEl(el);
    if (!pt) return null;
    await move(pt.x, pt.y, opts.moveMs ?? 520);
    return el;
  };

  const tap = async (target, opts = {}) => {
    const el = await moveToTarget(target, opts);
    if (!isAlive() || !el) return false;
    const pt = coordsForEl(el);
    if (!pt) return false;
    posRef.current = { x: pt.x, y: pt.y };
    clickSeq += 1;
    dispatch({ type: 'SET_GHOST', ghost: { visible: true, x: pt.x, y: pt.y, clicking: true, clickSeq, moveMs: 0 } });
    await sleep(240);
    if (!isAlive()) return false;
    if (opts.realClick) el.click();
    dispatch({ type: 'SET_GHOST', ghost: { visible: true, x: pt.x, y: pt.y, clicking: false, clickSeq, moveMs: 0 } });
    await sleep(220);
    return isAlive();
  };

  return { sleep, move, moveToTarget, tap, scrollBody, waitForScreen, waitForTarget };
}

// -------- Helpers for direct step jumping or fallback recovery --------
function ensureVerifiedAndInside(dispatch, state) {
  if (!state.verified) {
    dispatch({ type: 'VERIFY', email: 'f20240412@pilani.bits-pilani.ac.in' });
  }
  if (!state.locationGranted || !state.insideCampus) {
    dispatch({ type: 'GRANT_LOCATION' });
  }
}

function ensureDemoCart(dispatch) {
  dispatch({ type: 'CLEAR_CART' });
  DEMO_CART_ITEMS.forEach((item) => {
    dispatch({
      type: 'ADD_ITEM',
      vertical: 'food',
      sourceId: 'r-tandoor',
      sourceName: 'Tandoor Junction',
      item,
    });
  });
}

function ensureDemoOrder(dispatch, state) {
  const batchId = state.batches.find((b) => b.sourceId === 'r-tandoor')?.id || state.batches[0]?.id || 'B-2041';
  const itemTotal = 298;
  const baseBill = buildBill({
    itemTotal, mode: 'batch', orderCount: 4, pickupClusters: 1,
    swiggyMoneyApplied: 0, tip: 0, surplusSaving: 0,
  });
  const bill = {
    ...baseBill,
    batchCreditsApplied: 14,
    payable: Math.max(0, baseBill.payable - 14),
    totalSaving: baseBill.totalSaving + 14,
  };
  const id = makeOrderId('WALKTHROUGH');
  const order = {
    id, otp: makeOtp(id), title: 'Tandoor Junction', sourceId: 'r-tandoor',
    items: DEMO_CART_ITEMS.map((i) => ({ ...i, qty: 1 })),
    bill, mode: 'batch', batchId, payment: 'upi', paymentLabel: 'Google Pay', cod: false,
    feeNow: bill.fee, creditedBack: 0, dropPointId: 'dp-main-gate', dropPointName: 'Main Gate',
    riderName: 'Suresh K.', riderPhone: '+91 •••• ••21', placedAt: state.simMins,
    status: 'placed', prepS: 220, travelS: 420, ageS: 0, riderProgress: 0, batchCountAtJoin: 4,
  };
  dispatch({ type: 'JOIN_BATCH', batchId, cartValue: itemTotal });
  dispatch({ type: 'PLACE_ORDER', order });
  return { orderId: id, batchId };
}

function buildSteps() {
  return [
    // ================= ACT I: DISCOVERY, VERIFICATION & STUDENT HUB =================
    {
      id: 'home',
      actionMs: 1800,
      readMs: 3800,
      title: 'Open Swiggy straight to Food without any upfront location popup',
      run: (dispatch) => {
        dispatch({ type: 'RESET' });
        dispatch({ type: 'TAB', tab: 'food', sub: 'food' });
        dispatch({ type: 'RESET_TO', screen: 'food', params: { initialSub: 'all' } });
      },
      choreo: async (c) => {
        await c.waitForScreen('food');
        await c.move(195, 320, 480);
        await c.scrollBody(220, 800, 'food');
      },
    },
    {
      id: 'account',
      actionMs: 1600,
      readMs: 3600,
      title: 'Tap the top right menu button to open My Account',
      run: (dispatch) => {
        if (getActiveScreenName() !== 'food') dispatch({ type: 'TAB', tab: 'food' });
      },
      choreo: async (c) => {
        await c.waitForScreen('food');
        await c.scrollBody(0, 350, 'food');
        await c.tap('[data-wt="menu-btn"]', { screen: 'food', realClick: true });
        await c.waitForScreen('account');
      },
    },
    {
      id: 'rewards',
      actionMs: 2200,
      readMs: 4200,
      title: 'Scroll to Student Rewards in Account and open campus perks',
      run: (dispatch) => {
        if (getActiveScreenName() !== 'account') dispatch({ type: 'NAV', screen: 'account' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('account');
        const tapped = await c.tap({ text: 'Student Rewards' }, { screen: 'account', scroll: true, realClick: true });
        if (!tapped) dispatch({ type: 'NAV', screen: 'hubIntro' });
        await c.waitForScreen('hubIntro');
      },
    },
    {
      id: 'verify',
      actionMs: 3800,
      readMs: 4200,
      title: 'Verify a valid college email while personal Gmail stays blocked',
      run: (dispatch) => {
        const cur = getActiveScreenName();
        if (cur !== 'hubIntro' && cur !== 'signin') dispatch({ type: 'NAV', screen: 'hubIntro' });
      },
      choreo: async (c, dispatch) => {
        if (getActiveScreenName() === 'hubIntro') {
          await c.tap({ text: 'Verify with college email' }, { screen: 'hubIntro', realClick: true });
        }
        await c.waitForScreen('signin');
        const picked = await c.tap(
          { text: 'f20240412@pilani.bits-pilani.ac.in' },
          { screen: 'signin', realClick: true },
        );
        if (picked) {
          await c.sleep(360);
          await c.tap({ text: 'Continue' }, { screen: 'signin', realClick: true });
          await c.waitForScreen('hubAdded', 3200);
        } else {
          dispatch({ type: 'VERIFY', email: 'f20240412@pilani.bits-pilani.ac.in' });
          dispatch({ type: 'REPLACE', screen: 'hubAdded' });
          await c.waitForScreen('hubAdded');
        }
      },
    },
    {
      id: 'surprise-tab',
      actionMs: 3600,
      readMs: 3600,
      title: 'A 5th Student tab unlocks on top, circles in red, then opens Hub',
      run: (dispatch, state) => {
        if (!state.verified) {
          dispatch({ type: 'VERIFY', email: 'f20240412@pilani.bits-pilani.ac.in' });
        } else {
          dispatch({ type: 'TRIGGER_HUB_SPOTLIGHT' });
        }
        dispatch({ type: 'TAB', tab: 'food' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('food');
        await c.moveToTarget('[data-wt="tab-hub"]', { screen: 'food', moveMs: 620 });
        await c.sleep(2100);
        dispatch({ type: 'CLEAR_HUB_SPOTLIGHT' });
        await c.sleep(350);
        await c.tap('[data-wt="tab-hub"]', { screen: 'food', realClick: true, moveMs: 260 });
        await c.waitForScreen('hub');
      },
    },
    {
      id: 'location-gate',
      actionMs: 2200,
      readMs: 4200,
      title: 'Allow campus location inside Student Hub to enable Main Gate delivery',
      run: (dispatch, state) => {
        if (!state.verified) dispatch({ type: 'VERIFY', email: 'f20240412@pilani.bits-pilani.ac.in' });
        if (getActiveScreenName() !== 'hub') dispatch({ type: 'TAB', tab: 'hub' });
      },
      choreo: async (c, dispatch, state) => {
        await c.waitForScreen('hub');
        const btn = findElement({ text: 'Allow location access' }, 'hub');
        if (btn) {
          await c.tap({ text: 'Allow location access' }, { screen: 'hub', realClick: true });
          await c.sleep(850);
        } else if (!state.locationGranted) {
          dispatch({ type: 'GRANT_LOCATION' });
        }
      },
    },
    {
      id: 'hub-home',
      actionMs: 1600,
      readMs: 4400,
      title: 'Student Hub shows the campus map and all four student features',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'hub') dispatch({ type: 'TAB', tab: 'hub' });
      },
      choreo: async (c) => {
        await c.waitForScreen('hub');
        await c.scrollBody(220, 850, 'hub');
      },
    },

    // ================= ACT II: BATCH + ORDERING + CHECKOUT + TRACKING =================
    {
      id: 'batch-hub',
      actionMs: 2200,
      readMs: 5000,
      title: 'Open Batch from Student Hub to view fee tiers and Batch Credits',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'hub') dispatch({ type: 'TAB', tab: 'hub' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('hub');
        const ok = await c.tap({ text: 'Batch' }, { screen: 'hub', scroll: true, realClick: true });
        if (!ok) dispatch({ type: 'NAV', screen: 'batchHub' });
        await c.waitForScreen('batchHub');
        await c.scrollBody('bottom', 1000, 'batchHub');
      },
    },
    {
      id: 'batch-order-food',
      actionMs: 4200,
      readMs: 4400,
      title: 'Tap Order now to browse Food normally and add dishes to your cart',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        dispatch({ type: 'CLEAR_CART' });
        if (getActiveScreenName() !== 'batchHub') dispatch({ type: 'NAV', screen: 'batchHub' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('batchHub');
        await c.tap({ text: 'Order now' }, { screen: 'batchHub', realClick: true });
        await c.waitForScreen('food');
        const rOk = await c.tap({ text: 'Tandoor Junction' }, { screen: 'food', scroll: true, realClick: true });
        if (!rOk) dispatch({ type: 'NAV', screen: 'restaurant', params: { id: 'r-tandoor' } });
        await c.waitForScreen('restaurant');
        await c.tap({ text: 'ADD+' }, { screen: 'restaurant', scroll: true, realClick: true });
        await c.sleep(420);
        const custBtn = findElement({ text: 'Add item for' }, 'restaurant');
        if (custBtn) {
          await c.tap({ text: 'Add item for' }, { screen: 'restaurant', realClick: true, moveMs: 360 });
          await c.sleep(420);
        }
        await c.tap('[data-wt="cart-bar"]', { screen: 'restaurant', realClick: true });
        await c.waitForScreen('cart');
      },
    },
    {
      id: 'cart-overview',
      actionMs: 1600,
      readMs: 4400,
      title: 'Cart shows coupons, Batch Credits, Main Gate drop, and Ahead button',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (!state.cart?.items.length) ensureDemoCart(dispatch);
        if (getActiveScreenName() !== 'cart') dispatch({ type: 'NAV', screen: 'cart' });
      },
      choreo: async (c) => {
        await c.waitForScreen('cart');
        await c.scrollBody(210, 850, 'cart');
      },
    },
    {
      id: 'cart-wait-picker',
      actionMs: 1800,
      readMs: 4400,
      title: 'Tap Save with Batch and pick a wait window to match open Batches',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (!state.cart?.items.length) ensureDemoCart(dispatch);
        if (getActiveScreenName() !== 'cart') dispatch({ type: 'NAV', screen: 'cart' });
      },
      choreo: async (c) => {
        await c.waitForScreen('cart');
        await c.tap({ text: 'with Batch' }, { screen: 'cart', realClick: true });
        await c.sleep(550);
        await c.moveToTarget({ text: '45 min' }, { screen: 'cart', moveMs: 480 });
      },
    },
    {
      id: 'cart-choose-batch',
      actionMs: 2600,
      readMs: 4800,
      title: 'Compare live open Batches and select the fullest run to pay ₹12',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (!state.cart?.items.length) ensureDemoCart(dispatch);
      },
      choreo: async (c, dispatch) => {
        const fortyFive = findElement({ text: '45 min' }, 'cart');
        if (fortyFive) {
          await c.tap({ text: '45 min' }, { screen: 'cart', realClick: true });
          await c.sleep(700);
        } else {
          dispatch({ type: 'NAV', screen: 'cart', params: { autoOpen: 'batches45' } });
          await c.waitForScreen('cart');
        }
        await c.tap({ text: 'B-6098' }, { screen: 'cart', realClick: true });
      },
    },
    {
      id: 'batch-checkout',
      actionMs: 2200,
      readMs: 5000,
      title: 'Checkout stacks earned Batch Credits on top of your Batch discount',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (!state.cart?.items.length) ensureDemoCart(dispatch);
      },
      choreo: async (c, dispatch, state) => {
        const joinBtn = findElement({ text: 'Join selected Batch' }, 'cart');
        if (joinBtn) {
          await c.tap({ text: 'Join selected Batch' }, { screen: 'cart', realClick: true });
        } else {
          const batchId = state.batches.find((b) => b.sourceId === 'r-tandoor')?.id || state.batches[0]?.id;
          dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'batch', batchId } });
        }
        await c.waitForScreen('checkout');
        await c.scrollBody('bottom', 1000, 'checkout');
      },
    },
    {
      id: 'batch-pay-success',
      actionMs: 4200,
      readMs: 4800,
      title: 'Pay independently via UPI PIN or COD to receive your own pickup OTP',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'checkout') {
          if (!state.cart?.items.length) ensureDemoCart(dispatch);
          const batchId = state.batches.find((b) => b.sourceId === 'r-tandoor')?.id || state.batches[0]?.id;
          dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'batch', batchId } });
        }
      },
      choreo: async (c, dispatch, state) => {
        if (getActiveScreenName() === 'checkout') {
          await c.tap({ text: 'Choose payment method' }, { screen: 'checkout', realClick: true });
          await c.waitForScreen('payment');
        }
        await c.tap({ text: 'Google Pay' }, { screen: 'payment', realClick: true });
        await c.waitForScreen('upiPin');
        for (const k of ['1', '2', '3', '4']) {
          await c.tap({ text: k }, { screen: 'upiPin', realClick: true, moveMs: 220 });
        }
        await c.waitForScreen('success', 4500);
        await c.scrollBody(200, 700, 'success');
        void dispatch;
        void state;
      },
    },
    {
      id: 'batch-tracking',
      actionMs: 2200,
      readMs: 4800,
      title: 'Track live pickup, forward OTP to a friend, and earn fee drop credits',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
      },
      choreo: async (c, dispatch, state) => {
        const trackBtn = findElement({ text: 'Track this order' }, 'success');
        if (trackBtn) {
          await c.tap({ text: 'Track this order' }, { screen: 'success', realClick: true });
          await c.waitForScreen('tracking');
        } else {
          const info = state.orders[0]
            ? { orderId: state.orders[0].id, batchId: state.orders[0].batchId }
            : ensureDemoOrder(dispatch, state);
          dispatch({ type: 'NAV', screen: 'tracking', params: { orderId: info.orderId } });
          await c.waitForScreen('tracking');
        }
        const active = stateRefLatest(state);
        const bid = active.orders[0]?.batchId || state.batches[0]?.id;
        if (bid) dispatch({ type: 'DEMO_FILL', batchId: bid, count: 4 });
        await c.scrollBody(320, 950, 'tracking');
      },
    },

    // ================= ACT III: BACK TO HUB -> SWIGGY AHEAD =================
    {
      id: 'return-hub-for-ahead',
      actionMs: 1800,
      readMs: 4400,
      title: 'Back in Student Hub, open Swiggy Ahead for weekly meal planning',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        dispatch({ type: 'TAB', tab: 'hub' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('hub');
        const ok = await c.tap({ text: 'Ahead' }, { screen: 'hub', scroll: true, realClick: true });
        if (!ok) dispatch({ type: 'NAV', screen: 'ahead' });
        await c.waitForScreen('ahead');
      },
    },
    {
      id: 'ahead-dates-windows',
      actionMs: 2400,
      readMs: 4800,
      title: 'Browse upcoming dates and four meal windows including midnight cravings',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        dispatch({ type: 'AHEAD_SET', plan: SUGGESTED_PLAN.map((p) => ({ ...p })) });
        if (getActiveScreenName() !== 'ahead') {
          dispatch({ type: 'NAV', screen: 'ahead', params: { initialDay: 'Mon' } });
        }
      },
      choreo: async (c) => {
        await c.waitForScreen('ahead');
        await c.tap({ text: 'Thu' }, { screen: 'ahead', realClick: true });
        await c.sleep(300);
        await c.scrollBody('bottom', 1050, 'ahead');
      },
    },
    {
      id: 'ahead-semester',
      actionMs: 2600,
      readMs: 4800,
      title: 'Set your recurring semester timetable once and apply it to every week',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'ahead') dispatch({ type: 'NAV', screen: 'ahead' });
      },
      choreo: async (c) => {
        await c.waitForScreen('ahead');
        await c.scrollBody(0, 600, 'ahead');
        await c.tap({ text: 'Semester' }, { screen: 'ahead', realClick: true });
        await c.sleep(500);
        await c.tap({ text: 'Apply to semester' }, { screen: 'ahead', realClick: true });
        await c.sleep(450);
      },
    },
    {
      id: 'ahead-tweak',
      actionMs: 2800,
      readMs: 4800,
      title: 'Make a one-off tweak for a single day without altering your semester',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'ahead') dispatch({ type: 'NAV', screen: 'ahead' });
      },
      choreo: async (c) => {
        await c.waitForScreen('ahead');
        await c.tap({ text: 'Tue' }, { screen: 'ahead', realClick: true });
        await c.sleep(280);
        await c.tap({ text: 'Tweak Tue' }, { screen: 'ahead', scroll: true, realClick: true });
        await c.sleep(480);
        await c.tap({ text: 'Cancel' }, { screen: 'ahead', realClick: true });
        await c.sleep(250);
        await c.tap({ text: 'Save change for Tue' }, { screen: 'ahead', realClick: true });
        await c.sleep(400);
      },
    },
    {
      id: 'ahead-cart-two-way',
      actionMs: 2600,
      readMs: 4600,
      title: 'Add items directly from any Cart into next week with the Ahead shortcut',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        ensureDemoCart(dispatch);
        dispatch({ type: 'NAV', screen: 'cart' });
      },
      choreo: async (c) => {
        await c.waitForScreen('cart');
        await c.tap('button[aria-label="Add to Swiggy Ahead"]', { screen: 'cart', realClick: true });
        await c.waitForScreen('ahead');
        await c.scrollBody(230, 700, 'ahead');
        await c.tap({ text: 'Place here' }, { screen: 'ahead', realClick: true });
      },
    },
    {
      id: 'ahead-checkout',
      actionMs: 2800,
      readMs: 4800,
      title: 'Check out your weekly meals at 12% off with free Batch delivery',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'ahead') dispatch({ type: 'NAV', screen: 'ahead' });
      },
      choreo: async (c) => {
        await c.waitForScreen('ahead');
        await c.tap({ text: 'Review and pay for the week' }, { screen: 'ahead', realClick: true });
        await c.waitForScreen('aheadCheckout');
        await c.sleep(500);
        await c.tap({ text: 'Pay ₹' }, { screen: 'aheadCheckout', realClick: true });
        await c.waitForTarget({ text: 'Back to Student Hub' }, 'aheadCheckout', 3500);
      },
    },

    // ================= ACT IV: BACK TO HUB -> BELOW RETAIL =================
    {
      id: 'return-hub-for-retail',
      actionMs: 1800,
      readMs: 4200,
      title: 'Return to Student Hub and open Below Retail for pools and surplus',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'aheadCheckout') dispatch({ type: 'TAB', tab: 'hub' });
      },
      choreo: async (c, dispatch) => {
        const backHub = findElement({ text: 'Back to Student Hub' }, 'aheadCheckout');
        if (backHub) {
          await c.tap({ text: 'Back to Student Hub' }, { screen: 'aheadCheckout', realClick: true });
          await c.waitForScreen('hub');
        } else {
          dispatch({ type: 'TAB', tab: 'hub' });
          await c.waitForScreen('hub');
        }
        const ok = await c.tap({ text: 'Below Retail' }, { screen: 'hub', scroll: true, realClick: true });
        if (!ok) dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'unlocks' } });
        await c.waitForScreen('surplus');
      },
    },
    {
      id: 'below-bulk',
      actionMs: 2200,
      readMs: 4800,
      title: 'Chip in with your Bhavan on Instamart Bulk Unlocks for wholesale rates',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'surplus') dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'unlocks' } });
      },
      choreo: async (c) => {
        await c.waitForScreen('surplus');
        await c.tap({ text: 'Bulk Unlocks' }, { screen: 'surplus', realClick: true });
        await c.tap({ text: 'Chip in' }, { screen: 'surplus', scroll: true, realClick: true });
        await c.scrollBody(260, 800, 'surplus');
      },
    },
    {
      id: 'below-flash',
      actionMs: 2200,
      readMs: 4600,
      title: 'Pick sealed near-expiry Instamart essentials in Flash Surplus',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'surplus') dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'flash' } });
      },
      choreo: async (c) => {
        await c.waitForScreen('surplus');
        await c.scrollBody(0, 350, 'surplus');
        await c.tap({ text: 'Flash Surplus' }, { screen: 'surplus', realClick: true });
        await c.tap({ text: 'ADD' }, { screen: 'surplus', realClick: true });
        await c.scrollBody(240, 850, 'surplus');
      },
    },
    {
      id: 'below-closing',
      actionMs: 2000,
      readMs: 4600,
      title: 'Check Closing Bags for nearby restaurants closing soon with live timers',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'surplus') dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'bags' } });
      },
      choreo: async (c) => {
        await c.waitForScreen('surplus');
        await c.scrollBody(0, 350, 'surplus');
        await c.tap({ text: 'Closing Bags' }, { screen: 'surplus', realClick: true });
        await c.sleep(500);
      },
    },
    {
      id: 'below-closing-menu-checkout',
      actionMs: 3000,
      readMs: 4800,
      title: 'Order flat 50% off closing menu items straight into Cart for Batch checkout',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
      },
      choreo: async (c, dispatch) => {
        const restBtn = findElement({ text: 'Pilani Bake House' }, 'surplus');
        if (restBtn) {
          await c.tap({ text: 'Pilani Bake House' }, { screen: 'surplus', realClick: true });
        } else {
          dispatch({ type: 'NAV', screen: 'closingMenu', params: { id: 'r-bakehouse' } });
        }
        await c.waitForScreen('closingMenu');
        await c.tap({ text: 'ADD' }, { screen: 'closingMenu', realClick: true });
        await c.sleep(360);
        await c.tap('[data-wt="cart-bar"]', { screen: 'closingMenu', realClick: true });
        await c.waitForScreen('cart');
      },
    },

    // ================= ACT V: BACK TO HUB -> SWIGGY SPACES + CHECKOUT =================
    {
      id: 'return-hub-for-spaces',
      actionMs: 2000,
      readMs: 4400,
      title: 'Back in Student Hub, open Swiggy Spaces for 3 PM to 7 PM cafe work desks',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        dispatch({ type: 'TAB', tab: 'hub' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('hub');
        const ok = await c.tap({ text: 'Spaces' }, { screen: 'hub', scroll: true, realClick: true });
        if (!ok) dispatch({ type: 'NAV', screen: 'spaces' });
        await c.waitForScreen('spaces');
      },
    },
    {
      id: 'spaces-detail',
      actionMs: 2200,
      readMs: 4600,
      title: 'Pick your slot, group size, and hours with 100% redeemable cafe credit',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
        if (getActiveScreenName() !== 'spaces') dispatch({ type: 'NAV', screen: 'spaces' });
      },
      choreo: async (c, dispatch) => {
        await c.waitForScreen('spaces');
        const cafeOk = await c.tap({ text: 'Café Delta' }, { screen: 'spaces', realClick: true });
        if (!cafeOk) dispatch({ type: 'NAV', screen: 'spaceDetail', params: { id: 'v-cafedelta' } });
        await c.waitForScreen('spaceDetail');
        await c.waitForTarget({ text: 'Hold this table' }, 'spaceDetail', 3000);
        await c.scrollBody(260, 850, 'spaceDetail');
      },
    },
    {
      id: 'spaces-checkout',
      actionMs: 3200,
      readMs: 5000,
      title: 'Pay at Spaces checkout and get a counter QR pass with full food credit',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
      },
      choreo: async (c, dispatch) => {
        const holdBtn = findElement({ text: 'Hold this table' }, 'spaceDetail');
        if (holdBtn) {
          await c.tap({ text: 'Hold this table' }, { screen: 'spaceDetail', realClick: true });
          await c.waitForScreen('spaceCheckout');
        } else {
          dispatch({ type: 'NAV', screen: 'spaces' });
          await c.waitForScreen('spaces');
          await c.tap({ text: 'Café Delta' }, { screen: 'spaces', realClick: true });
          await c.waitForScreen('spaceDetail');
          await c.waitForTarget({ text: 'Hold this table' }, 'spaceDetail', 3000);
          await c.tap({ text: 'Hold this table' }, { screen: 'spaceDetail', realClick: true });
          await c.waitForScreen('spaceCheckout');
        }
        await c.tap({ text: 'and book' }, { screen: 'spaceCheckout', realClick: true });
        await c.waitForTarget({ text: 'Back to Student Hub' }, 'spaceCheckout', 3500);
      },
    },
    {
      id: 'done',
      actionMs: 1400,
      readMs: 2600,
      title: 'Tour complete, return to Student Hub and explore every feature freely',
      run: (dispatch, state) => {
        ensureVerifiedAndInside(dispatch, state);
      },
      choreo: async (c, dispatch) => {
        const backBtn = findElement({ text: 'Back to Student Hub' }, 'spaceCheckout');
        if (backBtn) {
          await c.tap({ text: 'Back to Student Hub' }, { screen: 'spaceCheckout', realClick: true });
          await c.waitForScreen('hub');
        } else {
          dispatch({ type: 'TAB', tab: 'hub' });
          await c.waitForScreen('hub');
        }
        dispatch({ type: 'SET_GHOST', ghost: null });
      },
    },
  ];
}

// Small helper to safely inspect latest state reference if needed inside async closures
let _latestState = null;
function stateRefLatest(fallback) {
  return _latestState || fallback;
}

export default function WalkthroughPanel({ mode: controlledMode, onModeChange, panelX = 28, panelW = 340 }) {
  const { state, dispatch } = useStore();
  _latestState = state;
  const steps = useMemo(buildSteps, []);

  const [internalMode, setInternalMode] = useState('idle');
  const mode = controlledMode ?? internalMode;
  const setMode = (next) => {
    setInternalMode(next);
    if (onModeChange) onModeChange(next);
  };
  const [activeIdx, setActiveIdx] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [barPhase, setBarPhase] = useState('acting'); // 'acting' | 'reading'
  const [barPct, setBarPct] = useState(0);

  const stateRef = useRef(state);
  const speedRef = useRef(speed);
  const runIdRef = useRef(0);
  const cursorPosRef = useRef({ x: 195, y: 360 });
  const rafRef = useRef(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const stopAll = () => {
    runIdRef.current += 1;
    cancelAnimationFrame(rafRef.current);
    dispatch({ type: 'SET_GHOST', ghost: null });
  };

  useEffect(() => {
    if (mode !== 'playing') {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    const step = steps[activeIdx];
    if (!step) {
      setMode('done');
      return;
    }

    const myRun = ++runIdRef.current;
    const isAlive = () => runIdRef.current === myRun;
    const choreo = makeChoreo(dispatch, isAlive, speedRef, cursorPosRef);

    // Smooth 60fps progress bar driver for the current phase
    const driveBar = (durationMs, capPct) => {
      cancelAnimationFrame(rafRef.current);
      const start = performance.now();
      const tick = (now) => {
        if (!isAlive()) return;
        const t = Math.min(1, (now - start) / Math.max(150, durationMs));
        setBarPct(t * capPct);
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    };

    const runStep = async () => {
      // Phase 1: BLUE bar while cursor executes activity
      setBarPhase('acting');
      setBarPct(0);
      driveBar(Math.round((step.actionMs || 2200) / speedRef.current), 94);

      step.run(dispatch, stateRef.current);
      if (step.choreo) {
        await step.choreo(choreo, dispatch, stateRef.current);
      } else {
        await choreo.sleep(1800);
      }
      if (!isAlive()) return;

      cancelAnimationFrame(rafRef.current);
      setBarPct(100);
      await new Promise((r) => setTimeout(r, 180));
      if (!isAlive()) return;

      // Phase 2: RED bar while viewer reads and inspects the screen
      setBarPhase('reading');
      setBarPct(0);
      const readDur = Math.max(1600, Math.round((step.readMs || 4200) / speedRef.current));
      await new Promise((resolve) => {
        const start = performance.now();
        const tickRead = (now) => {
          if (!isAlive()) return resolve();
          const t = Math.min(1, (now - start) / readDur);
          setBarPct(t * 100);
          if (t < 1) rafRef.current = requestAnimationFrame(tickRead);
          else resolve();
        };
        rafRef.current = requestAnimationFrame(tickRead);
      });

      if (!isAlive()) return;

      if (activeIdx >= steps.length - 1) {
        dispatch({ type: 'SET_GHOST', ghost: null });
        setMode('done');
      } else {
        setActiveIdx((i) => i + 1);
      }
    };

    runStep();

    return () => {
      runIdRef.current += 1;
      cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, activeIdx]);

  const startPlay = () => {
    stopAll();
    cursorPosRef.current = { x: 195, y: 360 };
    setBarPhase('acting');
    setBarPct(0);
    setActiveIdx(0);
    setMode('playing');
  };

  const pauseOrResume = () => {
    if (mode === 'playing') {
      stopAll();
      setMode('paused');
    } else if (mode === 'paused') {
      setMode('playing');
    }
  };

  const exitToFreeUse = () => {
    stopAll();
    setMode('idle');
  };

  const current = steps[activeIdx] || steps[0];
  const stepNum = String(activeIdx + 1).padStart(2, '0');
  const totalNum = String(steps.length).padStart(2, '0');

  return (
    <motion.aside
      className="wt-panel wt-minimal"
      aria-label="Interactive product walkthrough"
      initial={false}
      animate={{ x: panelX, width: panelW }}
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
    >
      <AnimatePresence mode="wait">
        {(mode === 'idle' || mode === 'done') && (
          <motion.div
            key={mode}
            className="wt-idle-shell"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="wt-eyebrow">
              <span className="wt-eyebrow-dot" />
              Swiggy Student Hub
            </div>

            <h1 className="wt-hero-title">
              {mode === 'done' ? 'Walkthrough complete' : 'Guided product tour'}
            </h1>

            <button
              className="wt-cta-play"
              onClick={startPlay}
              aria-label={mode === 'done' ? 'Replay walkthrough' : 'Play walkthrough'}
            >
              <span className="wt-cta-play-circle" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5.2v13.6c0 .7.8 1.1 1.4.8l10.8-6.8c.5-.3.5-1.1 0-1.5L9.4 4.4c-.6-.3-1.4.1-1.4.8z" />
                </svg>
              </span>
              <span>{mode === 'done' ? 'Replay walkthrough' : 'Play walkthrough'}</span>
            </button>

            <div className="wt-idle-rule" />

            <p className="wt-idle-copy">
              {mode === 'done'
                ? 'You can now use the app freely, or replay the walkthrough anytime.'
                : 'Use the app freely right now. Click Play for a step-by-step automated walkthrough of every feature. Once it finishes, you can freely browse the app again.'}
            </p>
          </motion.div>
        )}

        {(mode === 'playing' || mode === 'paused') && (
          <motion.div
            key="wt-active-stage"
            className="wt-active-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="wt-stage-top">
              <span className="wt-counter">Step {stepNum} / {totalNum}</span>
              <button
                className="wt-speed-btn"
                style={{ height: 28, minWidth: 38, fontSize: 11 }}
                onClick={() => setSpeed((s) => (s === 1 ? 1.5 : 1))}
                title="Playback speed"
              >
                {speed}x
              </button>
            </div>

            <div className="wt-fade-slot">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  className="wt-line-node"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="wt-dot active" style={{ marginTop: 0, width: 34, height: 34, fontSize: 13 }}>
                    {activeIdx + 1}
                  </div>
                  <h2 className="wt-line-heading">{current.title}</h2>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Two-phase Blue (Cursor Activity) -> Red (Read & Inspect) loading bar */}
            <div>
              <div className="wt-phase-row">
                <span className={`wt-phase-badge ${barPhase}`}>
                  <span className={`wt-phase-dot ${barPhase}`} />
                  {barPhase === 'acting' ? 'Cursor acting' : 'Read and inspect'}
                </span>
                <span className="wt-counter" style={{ fontSize: 11 }}>
                  {Math.round(barPct)}%
                </span>
              </div>
              <div className="wt-phase-bar-wrap">
                <div
                  className={`wt-phase-bar-fill ${barPhase}`}
                  style={{ width: `${Math.max(0, Math.min(100, barPct))}%` }}
                />
              </div>
            </div>

            <div className="wt-stage-controls">
              <button
                className={`wt-play-btn${mode === 'playing' ? ' pause' : ''}`}
                onClick={pauseOrResume}
              >
                {mode === 'playing' ? 'Pause' : 'Resume'}
              </button>
              <button className="wt-mini-btn" style={{ height: 36, padding: '0 14px' }} onClick={exitToFreeUse}>
                Exit tour
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
