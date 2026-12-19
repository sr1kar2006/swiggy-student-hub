import React, { useState } from 'react';
import { useStore, myBatch } from '../store/store.jsx';
import { inr, feeForCount, riderCostForRun, RIDER } from '../lib/pricing.js';
import { fmtClock, fmtCountdown } from '../lib/time.js';
import { dropPointById } from '../data/campus.js';
import { MEMBER_HINTS, SAMPLE_CARTS } from '../data/batches.js';
import { AppBar, SecTitle, Callout, Bar, CheckItem } from '../components/UI.jsx';
import { IcStore, IcRider, IcClock, IcCheck, IcPin, BatchMark, IcBag } from '../components/Icons.jsx';

/**
 * The same Batch seen from the other two sides of the marketplace.
 * Cheap to build, and it answers the "is this operationally real?" question.
 */
export default function PartnerView() {
  const { state } = useStore();
  const [tab, setTab] = useState('kitchen');
  const b = myBatch(state) || state.batches.find((x) => x.state !== 'checked_out') || state.batches[0];

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title="The other two screens" sub="Same Batch, partner and rider side" />

        <div style={{ background: '#fff', padding: '0 16px 14px' }}>
          <div className="seg">
            <button className={tab === 'kitchen' ? 'on' : ''} onClick={() => setTab('kitchen')}>Restaurant</button>
            <button className={tab === 'rider' ? 'on' : ''} onClick={() => setTab('rider')}>Rider</button>
          </div>
        </div>

        {tab === 'kitchen' ? <KitchenView b={b} /> : <RiderView b={b} />}
        <div className="sp8" />
      </div>
    </div>
  );
}

function KitchenView({ b }) {
  const { state } = useStore();
  if (!b) return null;
  const pct = (b.value / b.cap) * 100;
  const checkoutAt = state.simMins + b.secondsLeft / 60;

  return (
    <>
      <div className="sec" style={{ background: '#13161c' }}>
        <div className="row-b">
          <div className="row gap2">
            <IcStore size={17} stroke="#fff" />
            <span style={{ font: '800 14px/1 var(--font)', color: '#fff' }}>{b.sourceName}</span>
          </div>
          <span className="pill" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>Partner app</span>
        </div>
        <div className="sp4" />
        <div style={{ font: '800 19px/1.2 var(--font)', color: '#fff' }}>
          Batch forming at {b.dropPointName}
        </div>
        <div style={{ font: '600 12px/1.4 var(--font)', color: 'rgba(255,255,255,.6)', marginTop: 4 }}>
          {inr(b.value)} so far · closes {fmtClock(checkoutAt)} · {b.id}
        </div>
        <div className="sp3" />
        <div className="bar" style={{ background: 'rgba(255,255,255,.12)' }}>
          <i style={{ width: `${pct}%`, background: 'linear-gradient(90deg,#fc8019,#ffb061)' }} />
        </div>
        <div className="row-b" style={{ marginTop: 7 }}>
          <span style={{ font: '600 11px/1 var(--font)', color: 'rgba(255,255,255,.6)' }}>
            {b.orderCount} orders queued
          </span>
          <span style={{ font: '700 11px/1 var(--font)', color: '#ffb061' }}>
            fires in {fmtCountdown(b.secondsLeft)}
          </span>
        </div>
      </div>

      <div className="sec">
        <SecTitle sub="Visible before the order lands, so prep can start early">Incoming prep list</SecTitle>
        <div className="col gap2">
          {Array.from({ length: Math.min(6, b.orderCount) }).map((_, i) => {
            const c = SAMPLE_CARTS[i % SAMPLE_CARTS.length];
            return (
              <div key={i} className="card-flat row-b" style={{ padding: 11 }}>
                <div className="row gap3">
                  <div className="center" style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--surface-2)', font: '700 12px/1 var(--font)', color: 'var(--ink-4)' }}>
                    {i + 1}
                  </div>
                  <div>
                    <div className="t-h3">{c.label}</div>
                    <div className="t-caps c5">Order {b.id}-{String(i + 1).padStart(2, '0')} · packed separately</div>
                  </div>
                </div>
                <span className="t-cap tnum">{inr(c.value)}</span>
              </div>
            );
          })}
          {b.orderCount > 6 && (
            <div className="t-caps c5 ta-c">+ {b.orderCount - 6} more orders in this Batch</div>
          )}
        </div>
      </div>

      <div className="sec">
        <SecTitle>Why a kitchen wants this</SecTitle>
        <div className="col gap1">
          <CheckItem>A large order you can see coming, with time to start prep before it lands</CheckItem>
          <CheckItem>One rider handover instead of {b.orderCount} separate pickups</CheckItem>
          <CheckItem>Each order still packed, labelled and billed on its own — no shared cart to reconcile</CheckItem>
          <CheckItem>For Ahead, a week of booked demand you can staff and buy ingredients against</CheckItem>
        </div>
      </div>
    </>
  );
}

function RiderView({ b }) {
  const { state } = useStore();
  if (!b) return null;
  const drop = dropPointById(b.dropPointId);
  const earn = riderCostForRun(b.orderCount, b.pickupClusters);

  return (
    <>
      <div className="sec" style={{ background: '#13161c' }}>
        <div className="row-b">
          <div className="row gap2">
            <IcRider size={17} stroke="#fff" />
            <span style={{ font: '800 14px/1 var(--font)', color: '#fff' }}>Delivery partner app</span>
          </div>
          <span className="pill" style={{ background: 'rgba(255,255,255,.14)', color: '#fff' }}>{b.id}</span>
        </div>
        <div className="sp4" />
        <div style={{ font: '800 19px/1.2 var(--font)', color: '#fff' }}>
          {b.orderCount} orders · 1 pickup · 1 drop point
        </div>
        <div style={{ font: '600 12px/1.4 var(--font)', color: 'rgba(255,255,255,.6)', marginTop: 4 }}>
          {b.sourceName} → {drop.name}
        </div>
        <div className="sp4" />
        <div className="row gap3">
          <div style={{ flex: 1, background: 'rgba(255,255,255,.08)', borderRadius: 11, padding: 10 }}>
            <div style={{ font: '800 17px/1 var(--font)', color: '#4ade80' }}>{inr(earn)}</div>
            <div style={{ font: '600 9.5px/1.2 var(--font)', color: 'rgba(255,255,255,.55)', marginTop: 4 }}>
              TRIP EARNING
            </div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.08)', borderRadius: 11, padding: 10 }}>
            <div style={{ font: '800 17px/1 var(--font)', color: '#fff' }}>+{inr(RIDER.extraDropBonus)}</div>
            <div style={{ font: '600 9.5px/1.2 var(--font)', color: 'rgba(255,255,255,.55)', marginTop: 4 }}>
              PER EXTRA ORDER
            </div>
          </div>
          <div style={{ flex: 1, background: 'rgba(255,255,255,.08)', borderRadius: 11, padding: 10 }}>
            <div style={{ font: '800 17px/1 var(--font)', color: '#ffb061' }}>8:00</div>
            <div style={{ font: '600 9.5px/1.2 var(--font)', color: 'rgba(255,255,255,.55)', marginTop: 4 }}>
              WAIT CAP
            </div>
          </div>
        </div>
      </div>

      <div className="sec">
        <SecTitle sub="Each with its own OTP. The rider never handles a shared bill.">
          Handover list
        </SecTitle>
        <div className="col gap2">
          {Array.from({ length: Math.min(7, b.orderCount) }).map((_, i) => {
            const c = SAMPLE_CARTS[i % SAMPLE_CARTS.length];
            const you = state.orders.some((o) => o.batchId === b.id) && i === 0;
            return (
              <div key={i} className="card-flat row-b" style={{ padding: 11, borderColor: you ? 'var(--campus)' : undefined }}>
                <div className="row gap3">
                  <div className="center" style={{ width: 30, height: 30, borderRadius: 9, background: you ? 'var(--campus-tint)' : 'var(--surface-2)', color: you ? 'var(--campus)' : 'var(--ink-4)', font: '700 11px/1 var(--font)' }}>
                    {you ? 'You' : i + 1}
                  </div>
                  <div>
                    <div className="t-h3">Student {i + 1} · {c.label}</div>
                    <div className="t-caps c5">{MEMBER_HINTS[i % MEMBER_HINTS.length]}</div>
                  </div>
                </div>
                <span className="pill outline">OTP ••••</span>
              </div>
            );
          })}
          {b.orderCount > 7 && (
            <div className="t-caps c5 ta-c">+ {b.orderCount - 7} more, each with its own OTP</div>
          )}
        </div>
      </div>

      <div className="sec">
        <SecTitle>Why a rider accepts a campus run</SecTitle>
        <div className="col gap1">
          <CheckItem>One pickup, many drops in one place — {inr(earn / b.orderCount)} per order instead of a {inr(RIDER.soloTrip)} solo trip</CheckItem>
          <CheckItem>A bonus of {inr(RIDER.extraDropBonus)} for every extra order carried</CheckItem>
          <CheckItem>Every student is alerted at walk time + 2 minutes, so the gate wait stays short</CheckItem>
          <CheckItem>Hard 8-minute wait cap: prepaid orders are left with photo proof, COD is returned</CheckItem>
        </div>
      </div>

      <div className="sec">
        <Callout tone="amber" icon={<IcBag size={16} stroke="#a9701a" />} title="Bag volume, not just cart value">
          A Batch too large for one rider bag is split: a second rider takes the
          rest, same Batch and same drop point. Cap logic checks volume as well as
          value before it lets a Batch keep growing.
        </Callout>
      </div>
    </>
  );
}
