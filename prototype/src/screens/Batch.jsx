import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { dropPointById } from '../data/campus.js';
import { inr, feeForCount, ordersToNextTier, nextTierFee, FEE_TIERS } from '../lib/pricing.js';
import { LOCK_CAP_RATIO } from '../lib/batchEngine.js';
import { fmtClock, fmtCountdown } from '../lib/time.js';
import { AppBar, Callout, Bar, FeeLadder, SecTitle, Sheet } from '../components/UI.jsx';
import { IcClock, IcLock, IcShield, IcCheck } from '../components/Icons.jsx';

/* ===================== Batch Explainer (No fake marketplace list) ===================== */
export function BatchHub() {
  const { state, dispatch } = useStore();

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
      <div className="body pad-status" style={{ paddingBottom: 140 }}>
        <AppBar title="Batch" sub="Shared Main Gate delivery · Instamart & Food" />

        {/* Hero image card */}
        <div style={{ padding: '12px 16px 6px' }}>
          <div
            style={{
              position: 'relative',
              height: 176,
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: 'var(--e2)',
            }}
          >
            <img
              src={`${import.meta.env.BASE_URL}images/food8.jpg`}
              alt="Order food and groceries with Batch"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(12,15,20,0.88) 80%)',
                padding: 16,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
              }}
            >
              <div className="row gap2" style={{ marginBottom: 6 }}>
                <span className="pill" style={{ background: '#fff', color: 'var(--ink-1)', fontWeight: 800, fontSize: 10 }}>Instamart</span>
                <span className="pill brand" style={{ fontWeight: 800, fontSize: 10 }}>Food</span>
              </div>
              <div style={{ font: '800 22px/1.15 var(--font)', color: '#fff' }}>
                Order together, pay as low as ₹9
              </div>
              <div style={{ font: '500 12.5px/1.35 var(--font)', color: 'rgba(255,255,255,0.86)', marginTop: 4 }}>
                Pool Instamart groceries or same-restaurant Food right in your cart.
              </div>
            </div>
          </div>
        </div>

        {/* How it works: Batch + Tag-Along + Dual Channel */}
        <div data-wt="batch-how-card" style={{ padding: '16px 16px 6px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            <div className="card-flat" style={{ padding: 11, background: '#fff' }}>
              <div className="t-caps c-brand" style={{ fontWeight: 800 }}>BATCH</div>
              <div className="t-h3" style={{ marginTop: 3 }}>Wait 15 to 45 min</div>
              <div className="t-caps c5" style={{ marginTop: 2 }}>Fee drops ₹55 to ₹9</div>
            </div>
            <div className="card-flat" style={{ padding: 11, background: '#fff' }}>
              <div className="t-caps c-green" style={{ fontWeight: 800 }}>TAG-ALONG</div>
              <div className="t-h3" style={{ marginTop: 3 }}>Ships right now</div>
              <div className="t-caps c5" style={{ marginTop: 2 }}>₹25 flat, zero wait</div>
            </div>
          </div>

          <div className="card-flat" style={{ padding: '10px 12px', marginBottom: 16, background: 'var(--surface-2)' }}>
            <div className="row-b" style={{ padding: '3px 0' }}>
              <span className="t-cap c2">Instamart</span>
              <span className="t-caps c4">All items share 1 dark store</span>
            </div>
            <div className="divider" style={{ margin: '6px 0' }} />
            <div className="row-b" style={{ padding: '3px 0' }}>
              <span className="t-cap c2">Food Delivery</span>
              <span className="t-caps c4">Pools per restaurant</span>
            </div>
          </div>

          <SecTitle>How it works</SecTitle>
          <div className="col gap3">
            {[
              { n: '1', title: 'Add items to Cart', sub: 'Shop Instamart groceries or any Food restaurant.' },
              { n: '2', title: 'Pick wait time in Cart', sub: 'Tap Save with Batch and choose 15, 30, or 45 min.' },
              { n: '3', title: 'Join a Batch or Tag-Along', sub: 'Wait for lower tiers or piggyback a leaving rider.' },
              { n: '4', title: 'Own bill and OTP', sub: 'Pay separately and collect at Main Gate.' },
            ].map((step) => (
              <div key={step.n} className="row gap3" style={{ alignItems: 'flex-start' }}>
                <div
                  className="center"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'var(--brand-tint)',
                    color: 'var(--brand)',
                    font: '800 13px/1 var(--font)',
                    flex: 'none',
                  }}
                >
                  {step.n}
                </div>
                <div className="grow">
                  <div className="t-h3">{step.title}</div>
                  <div className="t-caps c4" style={{ marginTop: 2, fontWeight: 500, lineHeight: 1.35 }}>
                    {step.sub}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fee tiers table */}
        <div data-wt="batch-tiers-card" style={{ padding: '18px 16px 10px' }}>
          <SecTitle>Delivery fee by orders in the run</SecTitle>
          <div className="card-flat" style={{ overflow: 'hidden' }}>
            {FEE_TIERS.map((t, i) => (
              <div
                key={t.label}
                className="row-b"
                style={{
                  padding: '11px 14px',
                  borderBottom: i === FEE_TIERS.length - 1 ? 'none' : '1px solid var(--line-2)',
                  background: t.fee === 9 ? 'var(--green-tint)' : '#fff',
                }}
              >
                <span className="t-cap c2" style={{ fontWeight: 700 }}>{t.label}</span>
                <span className={`t-h3 ${t.fee === 9 ? 'c-green' : ''}`}>{inr(t.fee)}</span>
              </div>
            ))}
          </div>
          <div className="row gap2" style={{ marginTop: 10, alignItems: 'center' }}>
            <IcCheck size={14} stroke="var(--green)" sw={2.4} />
            <span className="t-caps c4" style={{ fontWeight: 500 }}>
              More students joining after you order lowers everyone's fee automatically.
            </span>
          </div>
        </div>

        {/* Batch Credits & Fee-Drop Info Center */}
        <div data-wt="batch-credits-info" style={{ padding: '12px 16px 18px' }}>
          <div className="row-b" style={{ marginBottom: 8 }}>
            <SecTitle style={{ marginBottom: 0 }}>Batch Credits</SecTitle>
            {state.batchCredits > 0 && (
              <span className="pill green" style={{ fontWeight: 800 }}>
                {inr(state.batchCredits)} available
              </span>
            )}
          </div>
          <div className="card-flat" style={{ padding: 12 }}>
            <div className="row-b" style={{ padding: '4px 0' }}>
              <span className="t-cap c2">Online payment</span>
              <span className="t-caps c-green" style={{ fontWeight: 700 }}>Fee drops refund as Batch Credits</span>
            </div>
            <div className="divider" style={{ margin: '7px 0' }} />
            <div className="row-b" style={{ padding: '4px 0' }}>
              <span className="t-cap c2">Cash on Delivery</span>
              <span className="t-caps c4">Payable updates live before pickup</span>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-bar">
        <div className="row gap2">
          <button
            className="btn lg campus"
            data-wt="batch-order-im"
            style={{ flex: 1 }}
            onClick={() => dispatch({ type: 'TAB', tab: 'instamart' })}
          >
            Order Instamart
          </button>
          <button
            className="btn lg"
            data-wt="batch-order-food"
            style={{ flex: 1 }}
            onClick={() => dispatch({ type: 'TAB', tab: 'food' })}
          >
            Order Food
          </button>
        </div>
      </div>
    </div>
  );
}

/* ===================== Batch detail (used when tracking an active Batch) ===================== */
export function BatchDetail({ id }) {
  const { state, dispatch } = useStore();
  const b = state.batches.find((x) => x.id === id);
  const [leaveOpen, setLeaveOpen] = useState(false);
  if (!b) return null;

  const pct = (b.value / b.cap) * 100;
  const count = b.orderCount;
  const need = ordersToNextTier(count);
  const drop = dropPointById(b.dropPointId);
  const myOrder = state.orders.find((o) => o.batchId === b.id);
  const checkoutAt = state.simMins + b.secondsLeft / 60;
  const lockAt = checkoutAt - Math.min(10, (b.timerTotalS / 60) * 0.1);
  const stateLabel = { open: 'Open', locked: 'Locked', checked_out: 'Shipped' }[b.state];

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title={`Batch ${b.id}`} sub={`${b.sourceName}, Main Gate`} />

        <div className="sec">
          <div className="row-b" style={{ marginBottom: 12 }}>
            <span className={`pill ${b.state === 'open' ? 'green' : b.state === 'locked' ? 'amber' : 'blue'}`}>
              {stateLabel}
            </span>
            <div className="row gap2">
              <IcClock size={14} stroke="var(--ink-4)" />
              <span className="t-h3 tnum">
                {b.state === 'checked_out' ? 'Sent to kitchen' : fmtCountdown(b.secondsLeft)}
              </span>
            </div>
          </div>

          <Bar pct={pct} tone="campus" lockAt={LOCK_CAP_RATIO * 100} />
          <div className="row-b" style={{ marginTop: 9 }}>
            <div>
              <div className="t-h1 tnum">{inr(b.value)}</div>
              <div className="t-caps c5">of {inr(b.cap)} cap</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="t-h1 tnum">{count}</div>
              <div className="t-caps c5">orders joined</div>
            </div>
          </div>

          {b.state === 'open' && (
            <div className="t-caps c5" style={{ marginTop: 10 }}>
              Locks at {inr(b.cap * LOCK_CAP_RATIO)} or {fmtClock(lockAt)}
            </div>
          )}
          {b.state === 'locked' && (
            <div className="row gap1" style={{ marginTop: 10, color: '#a9701a' }}>
              <IcLock size={14} stroke="#a9701a" />
              <span className="t-caps" style={{ fontWeight: 700 }}>Locked. New orders still lower the fee.</span>
            </div>
          )}
        </div>

        <div className="sec">
          <SecTitle>Current fee</SecTitle>
          <FeeLadder count={count} />
          <div className="row-b" style={{ marginTop: 12 }}>
            <div>
              <div className="t-hero c-campus">₹{feeForCount(count)}</div>
              <div className="t-caps c5">per student instead of ₹55</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="t-h2 c-green">{Math.round(((55 - feeForCount(count)) / 55) * 100)}% off</div>
              <div className="t-caps c5">delivery fee</div>
            </div>
          </div>
          {need > 0 && (
            <div className="t-caps c-green" style={{ marginTop: 10, fontWeight: 700 }}>
              {need} more order{need > 1 ? 's' : ''} unlock ₹{nextTierFee(count)}{myOrder ? ' with auto refund' : ''}
            </div>
          )}
        </div>

        <div className="sec">
          <SecTitle>Members</SecTitle>
          <div className="row wrap gap2">
            {Array.from({ length: count }).map((_, i) => {
              const isYou = myOrder && i === myOrder.batchCountAtJoin - 1;
              return (
                <motion.div
                  key={i}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="center"
                  style={{
                    width: 36, height: 36, borderRadius: '50%',
                    background: isYou ? 'var(--campus)' : 'var(--surface-3)',
                    color: isYou ? '#fff' : 'var(--ink-5)',
                    font: '700 11px/1 var(--font)',
                  }}
                >
                  {isYou ? 'You' : i + 1}
                </motion.div>
              );
            })}
          </div>
          {b.aheadAnchors > 0 && (
            <div className="t-caps c-green" style={{ marginTop: 10 }}>
              {b.aheadAnchors} pre-booked through Ahead
            </div>
          )}
        </div>

        <div className="sec">
          <div className="row gap2 wrap">
            <span className="pill">Checkout {fmtClock(checkoutAt)}</span>
            <span className="pill">Packed separately</span>
            <span className="pill">Own OTP</span>
            <span className="pill">{drop?.walkMins[state.hostelId] || 6} min walk alert</span>
          </div>
        </div>
        <div className="sp8" />
      </div>

      {b.youIn && b.state === 'open' && (
        <div className="cta-bar">
          <button className="btn block ghost-dark" onClick={() => setLeaveOpen(true)}>
            Leave this Batch
          </button>
        </div>
      )}

      <Sheet
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        title="Leave this Batch?"
        sub="Allowed before it locks"
        foot={
          <>
            <button
              className="btn block lg"
              style={{ background: 'var(--red)' }}
              onClick={() => {
                dispatch({ type: 'LEAVE_BATCH', cartValue: myOrder?.bill.itemTotal || 0 });
                setLeaveOpen(false);
                dispatch({ type: 'BACK' });
              }}
            >
              Yes, leave
            </button>
            <div className="sp2" />
            <button className="t-cap c5" style={{ width: '100%', padding: 6 }} onClick={() => setLeaveOpen(false)}>
              Stay in Batch
            </button>
          </>
        }
      >
        <Callout tone="amber" icon={<IcShield size={16} stroke="#a9701a" />}>
          Your order is cancelled with a full refund.
        </Callout>
      </Sheet>
    </div>
  );
}

export function BatchBrowse() {
  return <BatchHub />;
}
