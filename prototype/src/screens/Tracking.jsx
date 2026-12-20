import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { dropPointById } from '../data/campus.js';
import { inr, feeForCount } from '../lib/pricing.js';
import { fmtClock, fmtCountdown } from '../lib/time.js';
import { walkMins } from '../lib/geofence.js';
import MapCanvas from '../components/MapCanvas.jsx';
import McpChip from '../components/McpChip.jsx';
import { AppBar, Callout, Bar, SecTitle, CheckItem, Sheet, BillRow } from '../components/UI.jsx';
import {
  IcRider, IcPin, IcClock, IcShare, IcUsers, IcCheck, IcShield, IcChevron,
  BatchMark, IcWallet, IcBell,
} from '../components/Icons.jsx';

const STEPS = [
  { id: 'placed', label: 'Order placed', sub: 'Waiting for the Batch to check out' },
  { id: 'preparing', label: 'Kitchen is preparing', sub: 'Every order in the Batch together' },
  { id: 'picked_up', label: 'Rider on the way', sub: 'One pickup, many drops' },
  { id: 'at_gate', label: 'At the Batch Point', sub: 'Show your own OTP' },
  { id: 'delivered', label: 'Collected', sub: '' },
];

export default function Tracking({ orderId }) {
  const { state, dispatch } = useStore();
  const order = state.orders.find((o) => o.id === orderId) || state.orders[0];
  const [otpOpen, setOtpOpen] = useState(false);
  const [forwardOpen, setForwardOpen] = useState(false);

  if (!order) {
    return (
      <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
        <AppBar title="Tracking" />
        <div className="center" style={{ padding: 60 }}><span className="t-body c4">No active order.</span></div>
      </div>
    );
  }

  const batch = state.batches.find((b) => b.id === order.batchId);
  const drop = dropPointById(order.dropPointId);
  const idx = STEPS.findIndex((s) => s.id === order.status);
  const stepIdx = idx < 0 ? (order.status === 'left_at_gate' || order.status === 'returned' ? 3 : 0) : idx;
  const walk = walkMins(drop, state.hostelId);

  const headline = {
    placed: batch ? `Batch closes in ${fmtCountdown(batch.secondsLeft)}` : 'Order placed',
    preparing: 'Your food is being prepared',
    picked_up: `Arriving in about ${Math.ceil(((1 - (order.riderProgress || 0)) * (order.travelS || 420)) / 60)} min`,
    at_gate: `Rider is waiting · ${fmtCountdown(order.gateSecondsLeft ?? 480)}`,
    delivered: 'Collected. Enjoy.',
    left_at_gate: 'Left at the Batch Point',
    returned: 'Order returned',
  }[order.status] || 'On the way';

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: order.status === 'at_gate' ? 160 : 100 }}>
        <AppBar
          title={headline}
          sub={`${order.id} · ${drop.name}`}
          onBack={() => dispatch({ type: 'TAB', tab: 'orders' })}
          right={<McpChip tools={['track_food_order']} />}
        />

        {/* map */}
        <div style={{ background: '#fff', padding: '0 16px 16px' }}>
          <MapCanvas
            height={210}
            you={[30, 30]}
            activeDropId={order.dropPointId}
            riderProgress={['picked_up', 'at_gate', 'delivered', 'left_at_gate', 'returned'].includes(order.status) ? (order.status === 'picked_up' ? order.riderProgress || 0 : 1) : null}
            showClusters
            dim
          />
          <div className="sp3" />
          <div className="row-b">
            <div className="row gap3">
              <div className="center" style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--brand-tint)', color: 'var(--brand)', flex: 'none' }}>
                <IcRider size={20} />
              </div>
              <div>
                <div className="t-h3">{order.riderName}</div>
                <div className="t-caps c5">
                  {batch ? `Carrying ${batch.orderCount} orders on this run` : 'Your delivery partner'}
                </div>
              </div>
            </div>
            <button className="btn sm ghost-dark">Call</button>
          </div>
        </div>

        {/* at-gate urgency */}
        {order.status === 'at_gate' && (
          <motion.div initial={{ scale: 0.97 }} animate={{ scale: 1 }} className="sec" style={{ background: 'var(--amber-tint)' }}>
            <div className="row-b">
              <div>
                <div className="t-h2 c-amber">Rider is at {drop.name}</div>
                <div className="t-caps c3" style={{ marginTop: 3 }}>
                  8m wait cap · {order.payment === 'cod' ? 'COD' : 'Prepaid'}
                </div>
              </div>
              <div className="t-hero tnum c-amber">{fmtCountdown(order.gateSecondsLeft ?? 480)}</div>
            </div>
          </motion.div>
        )}

        {/* walk nudge */}
        {order.status === 'picked_up' && (
          <div className="sec">
            <Callout tone="blue" icon={<IcPin size={16} stroke="var(--blue)" />} title={`${walk} min walk · alert at walk + 2 min`}>
              Head to {drop.name} · 8-minute gate wait cap
            </Callout>
          </div>
        )}

        {/* timeline */}
        <div className="sec">
          <SecTitle>Progress</SecTitle>
          <div className="timeline">
            {STEPS.map((s, i) => {
              const done = i < stepIdx;
              const now = i === stepIdx;
              return (
                <div key={s.id} className="tl-row">
                  <div className="tl-rail">
                    <span className={`tl-dot${done ? ' done' : now ? ' now' : ''}`} />
                    {i < STEPS.length - 1 && <span className={`tl-line${done ? ' done' : ''}`} />}
                  </div>
                  <div className="tl-body">
                    <div className={`t-h3 ${done || now ? '' : 'c5'}`}>{s.label}</div>
                    {(done || now) && s.sub && <div className="t-caps c5" style={{ marginTop: 2 }}>{s.sub}</div>}
                    {now && s.id === 'placed' && batch && (
                      <div style={{ marginTop: 8 }}>
                        <Bar pct={(batch.value / batch.cap) * 100} tone="campus" lockAt={87.5} />
                        <div className="t-caps c4" style={{ marginTop: 6 }}>
                          {batch.orderCount} orders · {inr(batch.value)} of {inr(batch.cap)}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* OTP */}
        <div className="sec" data-wt="tracking-otp-card">
          <div className="row-b">
            <div>
              <div className="t-h2">Your OTP</div>
              <div className="t-caps c5" style={{ marginTop: 2 }}>
                Private · 1-time code
              </div>
            </div>
            <div className="row gap2">
              {order.otp.split('').map((d, i) => (
                <span key={i} className="otpbox lit" style={{ width: 34, height: 42, fontSize: 18 }}>{d}</span>
              ))}
            </div>
          </div>
          {!['delivered', 'left_at_gate', 'returned'].includes(order.status) && (
            <>
              <div className="sp3" />
              <button className="btn block ghost-dark" data-wt="tracking-share-otp" style={{ height: 42 }} onClick={() => setForwardOpen(true)}>
                <IcShare size={15} /> Share OTP for pickup
              </button>
            </>
          )}
        </div>

        {/* batch economics live */}
        {batch && (
          <div className="sec" data-wt="tracking-batch-card">
            <SecTitle sub={`${batch.orderCount} orders · ₹${feeForCount(batch.orderCount)} fee`}>Batch {batch.id}</SecTitle>
            <div className="row-b">
              <div>
                <div className="t-h1 c-campus">₹{order.feeNow ?? order.bill.fee}</div>
                <div className="t-caps c5">fee you are paying now</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="t-h3 tnum">{batch.orderCount} orders</div>
                <div className="t-caps c5">at join: {order.batchCountAtJoin}</div>
              </div>
            </div>
            {order.creditedBack > 0 && (
              <div className="callout green" style={{ marginTop: 11 }}>
                <div className="ci"><IcWallet size={15} stroke="var(--green)" /></div>
                <div className="t-cap c-green grow">
                  {order.cod ? (
                    <><b>{inr(order.creditedBack)} saved</b> on Cash on Delivery ({order.batchCountAtJoin} to {batch.orderCount} orders)</>
                  ) : (
                    <><b>{inr(order.creditedBack)} in Batch Credits</b> ({order.batchCountAtJoin} to {batch.orderCount} orders)</>
                  )}
                </div>
              </div>
            )}
            <div className="sp3" />
            <button className="btn block soft-campus" style={{ height: 42 }} onClick={() => dispatch({ type: 'NAV', screen: 'batchDetail', params: { id: batch.id } })}>
              Open the Batch
            </button>
          </div>
        )}

        {/* no-show */}
        {(order.status === 'left_at_gate' || order.status === 'returned') && (
          <div className="sec">
            <Callout tone="red" icon="⚑" title={order.status === 'returned' ? 'No-show strike' : 'Left at gate'}>
              {order.status === 'returned'
                ? `Strike ${state.noShows + 1}/2 · 2 strikes disables COD`
                : 'Collect from security desk'}
            </Callout>
          </div>
        )}

        <div className="sp8" />
      </div>

      {order.status === 'at_gate' && (
        <div className="cta-bar">
          <button
            className="btn block lg green"
            onClick={async () => {
              await mcp('food', 'get_food_delivery_status', { orderId: order.id, status: 'DELIVERED' });
              dispatch({ type: 'UPDATE_ORDER', id: order.id, patch: { status: 'delivered' } });
              dispatch({ type: 'TOAST', toast: { kind: 'ok', title: 'Collected', body: 'OTP verified. Enjoy your food.' } });
              setOtpOpen(false);
            }}
          >
            <IcCheck size={18} stroke="#fff" sw={2.4} /> Show OTP {order.otp} and collect
          </button>
        </div>
      )}

      {/* forward OTP */}
      <Sheet
        open={forwardOpen}
        onClose={() => setForwardOpen(false)}
        title="Collect for me"
        sub="Single-use pickup code"
        foot={
          <button
            className="btn block lg"
            onClick={() => {
              setForwardOpen(false);
              dispatch({ type: 'TOAST', toast: { kind: 'ok', title: 'OTP forwarded', body: 'Rohit can collect your order at the Batch Point.' } });
            }}
          >
            Forward to Rohit (Bhavan A, 214)
          </button>
        }
      >
        <div className="col gap2">
          {['Rohit · Bhavan A, 214', 'Ishaan · Bhavan A, 109', 'Neel · Bhavan B, 302'].map((p, i) => (
            <div key={p} className="card-flat row-b" style={{ padding: 13 }}>
              <div className="row gap3">
                <div className="center" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--surface-3)', color: 'var(--ink-4)', font: '700 13px/1 var(--font)' }}>
                  {p[0]}
                </div>
                <div className="t-h3">{p}</div>
              </div>
              {i === 0 && <span className="pill green">Nearest</span>}
            </div>
          ))}
        </div>
        <div className="sp3" />
        <Callout tone="" icon={<IcShield size={16} stroke="var(--ink-4)" />}>
          Bill &amp; items stay hidden.
        </Callout>
      </Sheet>
    </div>
  );
}
