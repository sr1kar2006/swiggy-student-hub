import React from 'react';
import { useStore } from '../store/store.jsx';
import { inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import FoodTile from '../components/FoodTile.jsx';
import McpChip from '../components/McpChip.jsx';
import { AppBar, Empty, BillRow, SecTitle, Callout, CheckItem } from '../components/UI.jsx';
import { IcReceipt, IcChevron, BatchMark, IcWallet, IcBolt } from '../components/Icons.jsx';

const LABEL = {
  placed: 'Waiting for the Batch',
  preparing: 'Preparing',
  picked_up: 'On the way',
  at_gate: 'At the Batch Point',
  delivered: 'Delivered',
  left_at_gate: 'Left at the gate',
  returned: 'Returned',
};

export function Orders() {
  const { state, dispatch } = useStore();

  if (!state.orders.length) {
    return (
      <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
        <div className="body pad-status has-nav">
          <AppBar title="Reorder" flat />
          <Empty
            icon={<IcReceipt size={28} />}
            title="No orders yet"
            body="Explore nearby restaurants, Instamart & campus drops."
            cta={<button className="btn" onClick={() => dispatch({ type: 'TAB', tab: 'food' })}>Browse restaurants</button>}
          />
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title="Reorder" flat />

        {state.spaceBooking && (
          <div className="sec">
            <SecTitle>Table booking</SecTitle>
            <div className="card-flat row-b" style={{ padding: 13 }}>
              <div>
                <div className="t-h3">{state.spaceBooking.venueName}</div>
                <div className="t-caps c5">{state.spaceBooking.slotLabel} · {state.spaceBooking.people} people</div>
              </div>
              <span className="pill blue">{state.spaceBooking.id}</span>
            </div>
          </div>
        )}

        <div className="sec">
          <SecTitle sub={`${state.orders.length} order${state.orders.length > 1 ? 's' : ''}`}>Recent</SecTitle>
          <div className="col gap3">
            {state.orders.map((o) => (
              <button
                key={o.id}
                className="card-flat"
                style={{ width: '100%', textAlign: 'left', padding: 13 }}
                onClick={() => dispatch({ type: 'NAV', screen: 'orderDetail', params: { id: o.id } })}
              >
                <div className="row gap3">
                  <FoodTile seed={o.sourceId || o.id} hue={28} size={52} radius={11} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row-b">
                      <span className="t-h3 ell">{o.title}</span>
                      <IcChevron size={15} stroke="var(--ink-6)" />
                    </div>
                    <div className="t-caps c5 ell" style={{ marginTop: 2 }}>
                      {o.id} · {fmtClock(o.placedAt)} · {inr(o.bill.payable)}
                    </div>
                    <div className="row gap2" style={{ marginTop: 6 }}>
                      <span className={`pill ${o.status === 'delivered' ? 'green' : o.status === 'returned' ? 'red' : 'amber'}`}>
                        {LABEL[o.status] || o.status}
                      </span>
                      {o.mode === 'batch' && <span className="pill campus">Batch</span>}
                      {o.mode === 'tag_along' && <span className="pill campus">Tag-Along</span>}
                    </div>
                  </div>
                </div>
                {o.creditedBack > 0 && (
                  <div className="row gap2" style={{ marginTop: 10, paddingTop: 9, borderTop: '1px solid var(--line-2)' }}>
                    <IcWallet size={13} stroke="var(--green)" />
                    <span className="t-caps c-green">{inr(o.creditedBack)} {o.cod ? 'saved on Cash on Delivery' : 'added to Batch Credits'}</span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
        <div className="sp8" />
      </div>
    </div>
  );
}

export function OrderDetail({ id }) {
  const { state, dispatch } = useStore();
  const o = state.orders.find((x) => x.id === id);
  if (!o) return null;
  const batch = state.batches.find((b) => b.id === o.batchId);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title={o.title} sub={`${o.id} · ${fmtClock(o.placedAt)}`} right={<McpChip tools={['get_food_order_details']} />} />

        <div className="sec">
          <div className="row-b">
            <span className={`pill ${o.status === 'delivered' ? 'green' : 'amber'}`}>{LABEL[o.status]}</span>
            {o.status !== 'delivered' && (
              <button className="t-cap c-brand" onClick={() => dispatch({ type: 'NAV', screen: 'tracking', params: { orderId: o.id } })}>
                Track live
              </button>
            )}
          </div>
          <div className="sp3" />
          <div className="row gap2">
            {o.otp.split('').map((d, i) => (
              <span key={i} className="otpbox" style={{ width: 32, height: 40, fontSize: 17 }}>{d}</span>
            ))}
            <span className="t-caps c5" style={{ alignSelf: 'center', marginLeft: 6 }}>your OTP</span>
          </div>
        </div>

        <div className="sec">
          <SecTitle>Items</SecTitle>
          {o.items.map((i) => (
            <div key={i.id} className="row-b" style={{ padding: '7px 0' }}>
              <span className="t-bodys c3">{i.qty ? `${i.qty} × ` : ''}{i.name}</span>
              <span className="t-bodys tnum">{inr(i.price * (i.qty || 1))}</span>
            </div>
          ))}
        </div>

        <div className="sec">
          <SecTitle>Bill</SecTitle>
          <BillRow label="Item total" value={o.bill.itemTotal} />
          {o.bill.surplusSaving > 0 && <BillRow label="Below-retail saving" value={`− ${inr(o.bill.surplusSaving)}`} tone="green" />}
          <BillRow label="GST and charges" value={o.bill.gst + o.bill.platformFee} />
          <BillRow
            label="Delivery fee"
            value={o.bill.fee}
            strike={o.mode !== 'solo' ? o.bill.soloFee : null}
            tone={o.mode !== 'solo' ? 'green' : undefined}
          />
          {o.bill.tip > 0 && <BillRow label="Rider tip" value={o.bill.tip} />}
          {o.bill.batchCreditsApplied > 0 && <BillRow label="Batch Credits" value={`− ${inr(o.bill.batchCreditsApplied)}`} tone="green" />}
          {o.bill.swiggyMoneyApplied > 0 && <BillRow label="Swiggy Money" value={`− ${inr(o.bill.swiggyMoneyApplied)}`} tone="green" />}
          <div className="dashed" style={{ margin: '8px 0' }} />
          <BillRow label="Paid" value={o.bill.payable} bold sub={o.paymentLabel} />
          {o.creditedBack > 0 && (
            <>
              <div className="sp2" />
              <div className="callout green">
                <div className="ci"><IcWallet size={15} stroke="var(--green)" /></div>
                <div className="t-cap c-green grow">
                  <b>{inr(o.creditedBack)} {o.cod ? 'saved on Cash on Delivery.' : 'added to Batch Credits.'}</b> You joined at{' '}
                  {o.batchCountAtJoin} order{o.batchCountAtJoin > 1 ? 's' : ''} and the Batch reached{' '}
                  {batch?.orderCount ?? o.batchCountAtJoin}, so your fee fell from ₹{o.bill.fee} to ₹{o.feeNow}.
                </div>
              </div>
            </>
          )}
        </div>

        {batch && (
          <div className="sec">
            <SecTitle>Batch {batch.id}</SecTitle>
            <div className="col gap1">
              <CheckItem>{batch.orderCount} separate orders, one rider trip to {o.dropPointName}</CheckItem>
              <CheckItem>Your own order ID, bill, payment and OTP throughout</CheckItem>
              <CheckItem>Nobody collected money from anybody</CheckItem>
            </div>
            <div className="sp3" />
            <button className="btn block soft-campus" style={{ height: 42 }} onClick={() => dispatch({ type: 'NAV', screen: 'batchDetail', params: { id: batch.id } })}>
              Open the Batch
            </button>
          </div>
        )}
        <div className="sp8" />
      </div>
    </div>
  );
}
