import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, cartTotal } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { buildBill, feeForCount, inr, ordersToNextTier, nextTierFee } from '../lib/pricing.js';
import { WAIT_OPTIONS_FOOD, WAIT_OPTIONS_IM, fmtClock } from '../lib/time.js';
import { makeBatchId } from '../lib/otp.js';
import FoodTile from '../components/FoodTile.jsx';
import {
  AppBar, Veg, AddControl, BillRow, Sheet, FeeLadder, Bar,
} from '../components/UI.jsx';
import {
  IcPin, IcClock, IcChevron, BatchMark, IcBolt, IcPercent, IcUsers, IcCheck, IcCalendar,
} from '../components/Icons.jsx';

const COUPONS = [
  { code: 'STUDENT50', label: '50% off up to ₹100', min: 149, calc: (t) => Math.min(100, Math.round(t * 0.5)) },
  { code: 'SWIGGYIT', label: 'Flat ₹40 off', min: 199, calc: () => 40 },
  { code: 'CAMPUS25', label: 'Flat ₹25 off', min: 99, calc: () => 25 },
];

/**
 * Generates live selectable Batches for ANY restaurant and wait window so
 * students always have realistic options to choose from (15m: 1 batch + Tag-Along;
 * 30m: 2 batches; 45m: 3 batches).
 */
function buildBatchChoices({ cart, waitMins, existingBatches }) {
  const realOpen = existingBatches.filter(
    (b) =>
      b.state === 'open' &&
      b.sourceId === cart.sourceId &&
      b.secondsLeft <= Math.max(waitMins, 15) * 60 + 60,
  );

  const desiredCount = waitMins === 0 ? 0 : waitMins <= 15 ? 1 : waitMins <= 30 ? 2 : 3;
  const options = realOpen.slice(0, desiredCount).map((b) => ({ ...b, isExisting: true }));

  const templates = [
    { suffix: 41, minsLeft: 11, timerMins: 15, orderCount: 4, value: 840, cap: 2400 },
    { suffix: 62, minsLeft: 24, timerMins: 30, orderCount: 6, value: 1420, cap: 3000 },
    { suffix: 88, minsLeft: 39, timerMins: 45, orderCount: 11, value: 2560, cap: 3600 },
  ];

  let idx = 0;
  while (options.length < desiredCount && idx < templates.length) {
    const t = templates[idx++];
    if (t.minsLeft > waitMins && waitMins > 0) continue;
    const id = `B-${((cart.sourceId.charCodeAt(2) || 77) * 37 + t.suffix * 13) % 9000 + 1000}`;
    if (options.some((o) => o.id === id)) continue;
    options.push({
      id,
      vertical: cart.vertical || 'food',
      sourceId: cart.sourceId,
      sourceName: cart.sourceName,
      dropPointId: 'dp-main-gate',
      dropPointName: 'Main Gate',
      cap: t.cap,
      value: t.value,
      orderCount: t.orderCount,
      state: 'open',
      secondsLeft: t.minsLeft * 60,
      timerTotalS: t.timerMins * 60,
      kind: 'live',
      joinRatePerMin: 0.45,
      aheadAnchors: idx === 1 ? 2 : 0,
      youIn: false,
      members: [],
      pickupClusters: 1,
      isExisting: false,
    });
  }

  return options;
}

export default function Cart({ autoOpen = null }) {
  const { state, dispatch } = useStore();
  const [waitSheet, setWaitSheet] = useState(false);
  const [couponSheet, setCouponSheet] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [matchView, setMatchView] = useState(null); // { waitMins, choices, tagAlong }
  const [selectedChoiceId, setSelectedChoiceId] = useState(null);

  const cart = state.cart;
  const total = cartTotal(cart);
  const couponSaving = state.appliedCoupon && total >= state.appliedCoupon.min
    ? state.appliedCoupon.calc(total)
    : 0;
  const campusMode = state.verified && state.insideCampus;
  const vertical = cart?.vertical || 'food';
  const hasBulkPool = Boolean(cart?.items?.some((i) => i.bulkUnlockId));
  const isBelowRetail = vertical === 'instamart' && Boolean(cart?.items?.some((i) => i.bulkUnlockId || i.flashSurplus));

  const soloBill = useMemo(
    () => buildBill({ itemTotal: total, mode: 'solo', surplusSaving: couponSaving }),
    [total, couponSaving],
  );

  useEffect(() => {
    if (!autoOpen || !cart?.items.length) return;
    if (autoOpen === 'wait') {
      setMatchView(null);
      setWaitSheet(true);
    } else if (autoOpen === 'tagalong') {
      setWaitSheet(false);
      setMatchView({ waitMins: 0, choices: [], tagAlong: { sourceId: cart.sourceId, dropPointId: 'dp-main-gate', cartValue: 164 } });
      setSelectedChoiceId('tag_along');
    } else if (autoOpen === 'batches45') {
      const choices = buildBatchChoices({ cart, waitMins: 45, existingBatches: state.batches });
      setWaitSheet(false);
      setMatchView({ waitMins: 45, choices, tagAlong: { sourceId: cart.sourceId, dropPointId: 'dp-main-gate', cartValue: 164 } });
      setSelectedChoiceId(choices[0]?.id || 'new');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpen]);

  if (!cart || !cart.items.length) {
    return (
      <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
        <AppBar title="Cart" />
        <div className="center col gap3" style={{ padding: '80px 30px', textAlign: 'center' }}>
          <div className="t-h2">Your cart is empty</div>
          <div className="t-bodys c4">Add food items to order alone or join a Batch.</div>
          <button className="btn" onClick={() => dispatch({ type: 'TAB', tab: 'food' })}>Browse restaurants</button>
        </div>
      </div>
    );
  }

  const waitOptions = vertical === 'food' ? WAIT_OPTIONS_FOOD : WAIT_OPTIONS_IM;

  const findBatches = async (waitMins) => {
    setWaitSheet(false);
    setThinking(true);
    dispatch({ type: 'SET_WAIT', waitMins });

    await mcp('food', 'batch.decide', {
      cartValue: total, vertical, sourceId: cart.sourceId,
      dropPointId: 'dp-main-gate', waitMins,
    });

    const choices = buildBatchChoices({
      cart,
      waitMins,
      existingBatches: state.batches,
    });

    const tagAlong = {
      sourceId: cart.sourceId,
      dropPointId: 'dp-main-gate',
      cartValue: 164,
    };

    setThinking(false);
    setMatchView({ waitMins, choices, tagAlong });
    setSelectedChoiceId(waitMins === 0 ? 'tag_along' : choices[0]?.id || 'new');
  };

  const confirmChoice = async () => {
    if (!matchView) return;

    if (selectedChoiceId === 'tag_along') {
      await mcp('food', 'batch.tag_along_accept', { sourceId: cart.sourceId, dropPointId: 'dp-main-gate' });
      setMatchView(null);
      dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'tag_along' } });
      return;
    }

    if (selectedChoiceId === 'new') {
      const id = makeBatchId(Math.floor(Math.random() * 7000));
      dispatch({
        type: 'START_BATCH',
        id,
        spec: {
          cap: vertical === 'instamart' ? 1000 : 2400,
          timerMins: Math.max(15, matchView.waitMins),
          vertical,
          sourceId: cart.sourceId,
          sourceName: cart.sourceName,
          dropPointId: 'dp-main-gate',
        },
      });
      await mcp('food', 'batch.join', { batchId: id, started: true });
      setMatchView(null);
      dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'batch', batchId: id, started: true } });
      return;
    }

    const picked = matchView.choices.find((c) => c.id === selectedChoiceId);
    if (!picked) return;

    // Ensure the selected batch exists in the live store before checkout
    if (!picked.isExisting) {
      dispatch({
        type: 'START_BATCH',
        id: picked.id,
        spec: {
          cap: picked.cap,
          timerMins: Math.max(15, Math.ceil(picked.timerTotalS / 60)),
          vertical: picked.vertical,
          sourceId: picked.sourceId,
          sourceName: picked.sourceName,
          dropPointId: 'dp-main-gate',
          seedValue: picked.value,
          seedCount: picked.orderCount,
          seedSecondsLeft: picked.secondsLeft,
        },
      });
    }

    await mcp('food', 'batch.join', { batchId: picked.id });
    setMatchView(null);
    dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'batch', batchId: picked.id } });
  };

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: 195 }}>
        <AppBar
          title={cart.sourceName}
          sub={vertical === 'instamart'
            ? `Instamart Dark Store · ${cart.items.length} item${cart.items.length > 1 ? 's' : ''}`
            : `Restaurant delivery · ${cart.items.length} item${cart.items.length > 1 ? 's' : ''}`}
        />

        {/* Instamart vs Restaurant Channel Header */}
        {(() => {
          const creditAmt = isBelowRetail ? state.brCredits : state.batchCredits;
          const creditLabel = isBelowRetail ? 'BR Credits' : 'Batch Credits';
          return (
            <div
              className="sec"
              style={{
                background: '#fff',
                borderBottom: '1px solid var(--line-2)',
              }}
            >
              <div className="row-b">
                <div>
                  <div className="row gap2">
                    <div className="t-h3">
                      {vertical === 'instamart'
                        ? (hasBulkPool ? 'Instamart Bulk Pool Cart' : isBelowRetail ? 'Instamart Flash Cart' : 'Swiggy Instamart Cart')
                        : 'Swiggy Food Cart'}
                    </div>
                    <span className={`pill ${hasBulkPool ? '' : 'brand'}`} style={{ fontSize: 9.5, fontWeight: 700 }}>
                      {vertical === 'instamart' ? 'Dark Store' : 'Restaurant'}
                    </span>
                  </div>
                  <div className="t-caps c5" style={{ marginTop: 3 }}>
                    {hasBulkPool
                      ? 'Direct hostel pool · Batch not applicable'
                      : vertical === 'instamart'
                        ? 'Same Pilani dark store · Works with Batch'
                        : 'Restaurant delivery · Works with Batch'}
                  </div>
                </div>
                {creditAmt > 0 && (
                  <span className="pill green" style={{ fontSize: 10, fontWeight: 800 }}>
                    + {inr(creditAmt)} {creditLabel}
                  </span>
                )}
              </div>
            </div>
          );
        })()}

        {/* Items */}
        <div className="sec">
          {cart.items.map((i) => (
            <div key={i.id} className="row gap3" style={{ padding: '10px 0' }}>
              <FoodTile seed={i.id} size={42} radius={9} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row gap2">
                  <Veg veg={i.veg} size={12} />
                  <span className="t-h3 ell">{i.name}</span>
                </div>
                <div className="t-caps c5" style={{ marginTop: 2 }}>{inr(i.price)} each</div>
                {i.bulkUnlockId && i.unlockPrice && (
                  <div className="t-caps c-green" style={{ fontWeight: 700, marginTop: 2 }}>
                    Unlocks {inr(i.unlockPrice)} (+{inr(i.price - i.unlockPrice)} BR Credits if pool fills)
                  </div>
                )}
              </div>
              <AddControl
                small
                qty={i.qty}
                onAdd={() => dispatch({ type: 'ADD_ITEM', vertical, sourceId: cart.sourceId, sourceName: cart.sourceName, item: i })}
                onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: i.id })}
              />
              <div className="t-h3 tnum" style={{ width: 54, textAlign: 'right' }}>{inr(i.price * i.qty)}</div>
            </div>
          ))}
        </div>

        {/* Delivery gate */}
        <div className="sec">
          <div className="row gap3">
            <div className="center" style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--brand-tint)', color: 'var(--brand)' }}>
              <IcPin size={18} />
            </div>
            <div>
              <div className="t-h3">Main Gate</div>
              <div className="t-caps c5">{campusMode ? 'Campus delivery gate' : 'Standard delivery'}</div>
            </div>
          </div>
        </div>

        {/* Coupons */}
        <div className="sec">
          <button className="row-b" style={{ width: '100%' }} onClick={() => setCouponSheet(true)}>
            <div className="row gap3">
              <div className="center" style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--brand-tint)', color: 'var(--brand)' }}>
                <IcPercent size={17} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div className="t-h3">
                  {couponSaving > 0 ? `${state.appliedCoupon.code} applied` : 'Apply Coupon'}
                </div>
                <div className="t-caps c5">
                  {couponSaving > 0 ? `Saving ${inr(couponSaving)}` : 'STUDENT50, SWIGGYIT, CAMPUS25'}
                </div>
              </div>
            </div>
            {couponSaving > 0 ? (
              <span
                className="t-cap c-red"
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch({ type: 'REMOVE_COUPON' });
                }}
              >
                Remove
              </span>
            ) : (
              <IcChevron size={17} stroke="var(--ink-5)" />
            )}
          </button>
        </div>

        {/* Bill */}
        <div className="sec">
          <div className="t-h2" style={{ marginBottom: 6 }}>Bill details</div>
          <BillRow label="Item total" value={total} />
          {couponSaving > 0 && (
            <BillRow label={`Coupon (${state.appliedCoupon.code})`} value={`- ${inr(couponSaving)}`} tone="green" />
          )}
          <BillRow label="GST and charges" value={soloBill.gst + soloBill.platformFee} />
          <BillRow label="Delivery and small-cart fee" value={soloBill.fee} note={total < 199 ? 'Small cart under ₹199' : ''} />
          <div className="dashed" style={{ margin: '6px 0' }} />
          <BillRow label="To pay now" value={Math.max(0, soloBill.payable - couponSaving)} bold />
        </div>

        {campusMode && hasBulkPool && (
          <div className="sec" data-wt="cart-no-batch-note">
            <div className="row-b">
              <div>
                <div className="t-h3">Bulk pool · Est. 30-40 min to fill</div>
                <div className="t-caps c5" style={{ marginTop: 2 }}>
                  Direct hostel pool · Notifies at ₹179 &amp; credits ₹66 to BR Credits
                </div>
              </div>
              <span className="pill" style={{ fontSize: 10, fontWeight: 700 }}>No Batch</span>
            </div>
          </div>
        )}

        {campusMode && !hasBulkPool && (
          <div className="sec" data-wt="cart-batch-card">
            <div className="row-b" style={{ marginBottom: 8 }}>
              <div className="t-cap c-campus" style={{ fontWeight: 700 }}>
                Batch delivery saves up to {inr(soloBill.fee - 9)}
              </div>
              {state.batchCredits > 0 && (
                <span className="pill green" style={{ fontSize: 10, fontWeight: 800 }}>
                  + {inr(state.batchCredits)} Batch Credits
                </span>
              )}
            </div>
            <FeeLadder count={1} />
          </div>
        )}
        <div className="sp8" />
      </div>

      {/* Bottom CTAs */}
      <div className="cta-bar">
        {campusMode ? (
          <>
            {!hasBulkPool && (
              <>
                <button className="btn block lg campus" data-wt="cart-save-batch" onClick={() => setWaitSheet(true)}>
                  <BatchMark size={18} color="#fff" />
                  Save up to {inr(soloBill.fee - 9)} with Batch
                </button>
                <div className="sp2" />
              </>
            )}
            <div className="row gap2" style={{ alignItems: 'center' }}>
              <button
                data-wt={vertical === 'instamart' ? 'cart-im-checkout-btn' : 'cart-food-checkout-btn'}
                className="btn ghost-dark grow"
                style={{ height: 46 }}
                onClick={() => dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'solo', kind: vertical, couponDiscount: couponSaving, couponCode: state.appliedCoupon?.code } })}
              >
                {vertical === 'instamart' ? 'Instamart Checkout' : 'Checkout now'}, {inr(Math.max(0, soloBill.payable - couponSaving))}
              </button>
              <motion.button
                data-wt="cart-ahead-btn"
                initial={{ scale: 0.78, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Add to Swiggy Ahead"
                title="Add to Swiggy Ahead"
                onClick={() =>
                  dispatch({
                    type: 'NAV',
                    screen: 'ahead',
                    params: {
                      cartQueue: cart.items.map((it) => ({
                        ...it,
                        sourceId: cart.sourceId,
                        sourceName: cart.sourceName,
                        vertical,
                      })),
                    },
                  })
                }
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: '#0f7a4d',
                  color: '#fff',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(15, 122, 77, 0.34)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  flex: 'none',
                }}
              >
                <IcCalendar size={15} stroke="#fff" sw={2.1} />
                <span style={{ font: '800 7.5px/1 var(--font)', letterSpacing: '0.01em' }}>Ahead</span>
              </motion.button>
            </div>
          </>
        ) : (
          <div className="row gap2" style={{ alignItems: 'center' }}>
            <button
              className="btn lg grow"
              onClick={() => dispatch({ type: 'NAV', screen: 'checkout', params: { mode: 'solo', couponDiscount: couponSaving, couponCode: state.appliedCoupon?.code } })}
            >
              Checkout, {inr(Math.max(0, soloBill.payable - couponSaving))}
            </button>
            {state.verified && (
              <motion.button
                data-wt="cart-ahead-btn"
                initial={{ scale: 0.78, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Add to Swiggy Ahead"
                title="Add to Swiggy Ahead"
                onClick={() =>
                  dispatch({
                    type: 'NAV',
                    screen: 'ahead',
                    params: {
                      cartQueue: cart.items.map((it) => ({
                        ...it,
                        sourceId: cart.sourceId,
                        sourceName: cart.sourceName,
                        vertical,
                      })),
                    },
                  })
                }
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: '50%',
                  background: '#0f7a4d',
                  color: '#fff',
                  border: 'none',
                  boxShadow: '0 4px 14px rgba(15, 122, 77, 0.34)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  flex: 'none',
                }}
              >
                <IcCalendar size={15} stroke="#fff" sw={2.1} />
                <span style={{ font: '800 7.5px/1 var(--font)', letterSpacing: '0.01em' }}>Ahead</span>
              </motion.button>
            )}
          </div>
        )}
      </div>

      {/* Step 1: Wait Window Picker */}
      <Sheet
        open={waitSheet}
        onClose={() => setWaitSheet(false)}
        title="How long can you wait?"
        sub="Longer windows show more open Batches"
      >
        <div className="col gap2">
          {waitOptions.map((w) => {
            const est = w.mins === 0 ? 25 : w.mins <= 15 ? 19 : w.mins <= 30 ? 12 : 9;
            return (
              <button key={w.id} data-wt={`wait-${w.mins}`} className="card-flat row-b" style={{ padding: 14, textAlign: 'left' }} onClick={() => findBatches(w.mins)}>
                <div className="row gap3">
                  <div className="center" style={{ width: 38, height: 38, borderRadius: 11, background: 'var(--campus-tint)', color: 'var(--campus)', flex: 'none' }}>
                    {w.mins === 0 ? <IcBolt size={18} /> : <IcClock size={18} />}
                  </div>
                  <div>
                    <div className="t-h3">{w.label}</div>
                    <div className="t-caps c5">
                      {w.mins === 0 ? 'Tag-Along instant match' : w.mins === 15 ? '1 Batch plus Tag-Along' : w.mins === 30 ? '2 open Batches' : '3 open Batches'}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="t-h3 c-green">From ₹{est}</div>
                  <div className="t-caps c5">Save {inr(55 - est)}</div>
                </div>
              </button>
            );
          })}
        </div>
        <div className="sp3" />
        <div className="t-caps c5 ta-c">Ships on time even if a Batch stays partially filled.</div>
      </Sheet>

      {/* Searching spinner */}
      <AnimatePresence>
        {thinking && (
          <>
            <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <motion.div
              className="center col gap3"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, zIndex: 62 }}
            >
              <div className="card" style={{ background: '#fff', padding: 24, width: 240, textAlign: 'center' }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  style={{ width: 34, height: 34, borderRadius: '50%', border: '3px solid var(--surface-3)', borderTopColor: 'var(--campus)', margin: '0 auto' }}
                />
                <div className="t-h3" style={{ marginTop: 14 }}>Finding open Batches...</div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Step 2: Choose Which Batch (or Tag-Along) to Join */}
      <Sheet
        open={!!matchView}
        onClose={() => setMatchView(null)}
        title={matchView?.waitMins === 0 ? 'Tag-Along match found' : `Choose a Batch (${matchView?.waitMins} min)`}
        sub="Separate bill, payment, and OTP at Main Gate"
        foot={
          matchView && (
            <>
              <button className="btn block lg campus" data-wt="cart-join-batch-btn" onClick={confirmChoice}>
                {selectedChoiceId === 'tag_along'
                  ? 'Continue with Tag-Along (₹25)'
                  : selectedChoiceId === 'new'
                    ? 'Start a new Batch'
                    : 'Join selected Batch'}
              </button>
              <div className="sp2" />
              <button className="t-cap c5" style={{ width: '100%', padding: 6 }} onClick={() => { setMatchView(null); setWaitSheet(true); }}>
                Change wait time
              </button>
            </>
          )
        }
      >
        {matchView && (
          <div className="col gap2">
            {/* Tag-Along option (always available for Now and 15 min) */}
            {matchView.waitMins <= 15 && (
              <button
                data-wt="cart-tag-along-card"
                onClick={() => setSelectedChoiceId('tag_along')}
                className="card-flat"
                style={{
                  padding: 13,
                  textAlign: 'left',
                  borderColor: selectedChoiceId === 'tag_along' ? 'var(--brand)' : 'var(--line)',
                  background: selectedChoiceId === 'tag_along' ? 'var(--brand-tint)' : '#fff',
                }}
              >
                <div className="row-b">
                  <div className="row gap2">
                    <IcBolt size={16} stroke="var(--brand)" />
                    <span className="t-h3">Tag-Along</span>
                    <span className="pill green" style={{ fontSize: 9.5 }}>Ships now</span>
                  </div>
                  <div className="row gap2">
                    <span className="t-h3 c-brand">₹25 fee</span>
                    {selectedChoiceId === 'tag_along' && (
                      <span className="center" style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--brand)' }}>
                        <IcCheck size={11} stroke="#fff" sw={3} />
                      </span>
                    )}
                  </div>
                </div>
                <div className="t-caps c4" style={{ marginTop: 4 }}>
                  Hops onto a leaving rider from {cart.sourceName} right now.
                </div>

                {selectedChoiceId === 'tag_along' && (
                  <div
                    data-wt="tag-along-details"
                    style={{
                      marginTop: 10,
                      paddingTop: 9,
                      borderTop: '1px dashed rgba(252,128,25,0.35)',
                    }}
                  >
                    <div className="row-b" style={{ padding: '2px 0' }}>
                      <span className="t-caps c4">Matched rider</span>
                      <span className="t-caps c2" style={{ fontWeight: 700 }}>Closing order · 1 spare slot</span>
                    </div>
                    <div className="row-b" style={{ padding: '2px 0' }}>
                      <span className="t-caps c4">Dispatch</span>
                      <span className="t-caps c-green" style={{ fontWeight: 700 }}>Immediate · Save ₹30 vs solo</span>
                    </div>
                    <div className="row-b" style={{ padding: '2px 0' }}>
                      <span className="t-caps c4">Checkout</span>
                      <span className="t-caps c2" style={{ fontWeight: 700 }}>Own bill, payment &amp; OTP</span>
                    </div>
                  </div>
                )}
              </button>
            )}

            {/* Multiple selectable open Batches */}
            {matchView.choices.map((b, idx) => {
              const on = selectedChoiceId === b.id;
              const nextFee = feeForCount(b.orderCount + 1);
              const need = ordersToNextTier(b.orderCount + 1);
              const closeTime = fmtClock(state.simMins + b.secondsLeft / 60);
              return (
                <button
                  key={b.id}
                  data-wt={`batch-choice-idx-${idx}`}
                  data-batch-id={b.id}
                  onClick={() => setSelectedChoiceId(b.id)}
                  className="card-flat"
                  style={{
                    padding: 13,
                    textAlign: 'left',
                    borderColor: on ? 'var(--brand)' : 'var(--line)',
                    background: on ? 'var(--brand-tint)' : '#fff',
                  }}
                >
                  <div className="row-b">
                    <div className="row gap2">
                      <span className="t-h3">Batch {b.id}</span>
                      <span className="pill" style={{ fontSize: 10 }}>
                        <IcUsers size={10} /> {b.orderCount} orders
                      </span>
                    </div>
                    <div className="row gap2">
                      <span className="t-h3 c-green">₹{nextFee} fee</span>
                      {on && (
                        <span className="center" style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--brand)' }}>
                          <IcCheck size={11} stroke="#fff" sw={3} />
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ margin: '8px 0' }}>
                    <Bar pct={((b.value + total) / b.cap) * 100} tone="brand" lockAt={87.5} />
                  </div>
                  <div className="row-b">
                    <span className="t-caps c5">Closes at {closeTime} ({Math.ceil(b.secondsLeft / 60)} min)</span>
                    {need > 0 ? (
                      <span className="t-caps c-green" style={{ fontWeight: 700 }}>
                        {need} more for ₹{nextTierFee(b.orderCount + 1)}
                      </span>
                    ) : (
                      <span className="t-caps c-green" style={{ fontWeight: 700 }}>Lowest fee</span>
                    )}
                  </div>
                </button>
              );
            })}

            {/* Option to start a fresh Batch */}
            <button
              onClick={() => setSelectedChoiceId('new')}
              className="card-flat row-b"
              style={{
                padding: 12,
                textAlign: 'left',
                borderColor: selectedChoiceId === 'new' ? 'var(--brand)' : 'var(--line)',
                background: selectedChoiceId === 'new' ? 'var(--brand-tint)' : '#fff',
              }}
            >
              <div>
                <div className="t-h3">Start a new Batch</div>
                <div className="t-caps c5">Timer set to {Math.max(15, matchView.waitMins)} minutes</div>
              </div>
              <span className="t-caps c5">₹55 max</span>
            </button>
          </div>
        )}
      </Sheet>

      {/* Coupon picker */}
      <Sheet
        open={couponSheet}
        onClose={() => setCouponSheet(false)}
        title="Apply Coupon"
        sub={`Cart total ${inr(total)}`}
      >
        <div className="col gap2">
          {COUPONS.map((c) => {
            const ok = total >= c.min;
            const save = ok ? c.calc(total) : 0;
            return (
              <div key={c.code} className="card-flat row-b" style={{ padding: 13, opacity: ok ? 1 : 0.55 }}>
                <div>
                  <div className="row gap2">
                    <span className="pill brand" style={{ fontWeight: 800 }}>{c.code}</span>
                    {ok && <span className="t-cap c-green">Save {inr(save)}</span>}
                  </div>
                  <div className="t-caps c5" style={{ marginTop: 4 }}>
                    {c.label}, min order {inr(c.min)}
                  </div>
                </div>
                <button
                  className="btn sm"
                  disabled={!ok}
                  onClick={() => {
                    dispatch({ type: 'APPLY_COUPON', coupon: c });
                    setCouponSheet(false);
                  }}
                >
                  Apply
                </button>
              </div>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}
