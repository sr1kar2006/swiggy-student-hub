import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import FoodTile from '../components/FoodTile.jsx';
import McpChip from '../components/McpChip.jsx';
import { AppBar, Rating, Callout, SecTitle, CheckItem, BillRow, Sheet } from '../components/UI.jsx';
import {
  IcCoffee, IcWifi, IcPlug, IcUsers, IcClock, IcCheck, IcQr, IcChevron, IcFlame,
} from '../components/Icons.jsx';

/* ===================== Spaces list ===================== */
export function SpacesList() {
  const { state, dispatch } = useStore();
  const [data, setData] = useState(null);

  useEffect(() => {
    mcp('dineout', 'spaces.search', { offPeak: true, lat: 28.3639, lng: 75.5874 }).then(setData);
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title="Swiggy Spaces" sub="3 PM to 7 PM · 100% bill credit via Swiggy" />

        <div style={{ background: '#fff', padding: 16 }}>
          <SecTitle>
            {data?.results.length ?? 0} cafés near campus
          </SecTitle>
          <div className="col gap3">
            {(data?.results || []).map((v) => (
              <button
                key={v.id}
                data-wt={`space-${v.id}`}
                className="card-flat"
                style={{ width: '100%', textAlign: 'left', padding: 12 }}
                onClick={() => dispatch({ type: 'NAV', screen: 'spaceDetail', params: { id: v.id } })}
              >
                <div className="row gap3">
                  <FoodTile seed={v.id} hue={v.hue} size={76} radius={11} />
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row-b">
                      <span className="t-h3 ell">{v.name}</span>
                      <IcChevron size={15} stroke="var(--ink-6)" />
                    </div>
                    <div className="row gap2" style={{ marginTop: 3 }}>
                      <Rating value={v.rating} size="s" />
                      <span className="dot-sep" />
                      <span className="t-caps c5">{v.distanceKm} km</span>
                    </div>
                    <div className="row gap1 wrap" style={{ marginTop: 6 }}>
                      <span className="pill brand"><IcWifi size={10} /> {v.spaces.wifiMbps} Mbps</span>
                      <span className="pill"><IcPlug size={10} /> {v.spaces.sockets}</span>
                    </div>
                  </div>
                </div>
                <div className="row-b" style={{ marginTop: 10, paddingTop: 9, borderTop: '1px solid var(--line-2)' }}>
                  <span className="t-caps c5">
                    {fmtClock(v.spaces.offPeak[0])} to {fmtClock(v.spaces.offPeak[1])} · {v.spaces.noise.toLowerCase()}
                  </span>
                  <span className="t-h3 c-brand">{inr(v.spaces.perPerson)}/person</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="sp8" />
      </div>
    </div>
  );
}

/* ===================== Space detail / booking ===================== */
export function SpaceDetail({ id }) {
  const { state, dispatch } = useStore();
  const [v, setV] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState(null);
  const [people, setPeople] = useState(3);
  const [hours, setHours] = useState(2);

  useEffect(() => {
    mcp('dineout', 'get_restaurant_details', { venueId: id }).then((r) => setV(r.venue));
    mcp('dineout', 'get_available_slots', { venueId: id }).then((r) => {
      setSlots(r.results);
      setSlot(r.results[1] || r.results[0]);
    });
  }, [id]);

  if (!v) return <div style={{ position: 'absolute', inset: 0, background: '#fff' }}><AppBar title="Loading…" /></div>;

  const perPerson = v.spaces.perPerson;
  const total = perPerson * people * (hours > 1 ? 1 + (hours - 1) * 0.5 : 1);
  const table = v.spaces.tables.find((t) => t.size >= people && t.free) || v.spaces.tables[0];

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: 150 }}>
        <AppBar title={v.name} sub="Book a work table" right={<McpChip tools={['get_available_slots', 'spaces.hold_table']} />} />

        <div style={{ background: '#fff', padding: '0 16px 16px' }}>
          <FoodTile seed={v.id} hue={v.hue} size={320} radius={14} style={{ width: '100%', height: 128 }} />
          <div className="sp3" />
          <div className="row gap2 wrap">
            <span className="pill brand"><IcWifi size={11} /> {v.spaces.wifiMbps} Mbps verified</span>
            <span className="pill"><IcPlug size={11} /> {v.spaces.sockets}</span>
            <span className="pill">{v.spaces.noise}</span>
            <span className="pill">{v.spaces.seats} seats</span>
          </div>
        </div>

        <div className="sec">
          <SecTitle>Pick a slot</SecTitle>
          <div className="hscroll">
            {slots.map((s) => (
              <button
                key={s.start}
                className={`chip${slot?.start === s.start ? ' on' : ''}`}
                style={{ height: 40 }}
                onClick={() => setSlot(s)}
              >
                <div style={{ textAlign: 'center' }}>
                  <div className="t-cap">{fmtClock(s.start)}</div>
                  <div className="t-caps" style={{ opacity: 0.7 }}>{s.available} free</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="sec">
          <SecTitle>How many of you?</SecTitle>
          <div className="row gap2">
            {[2, 3, 4, 6].map((n) => (
              <button
                key={n}
                data-wt={`space-people-${n}`}
                className={`chip${people === n ? ' on' : ''}`}
                style={{ flex: 1, justifyContent: 'center', height: 40 }}
                onClick={() => setPeople(n)}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="sp3" />
          <SecTitle>For how long?</SecTitle>
          <div className="row gap2">
            {[1, 2, 3].map((h) => (
              <button key={h} className={`chip${hours === h ? ' on' : ''}`} style={{ flex: 1, justifyContent: 'center', height: 40 }} onClick={() => setHours(h)}>
                {h} hr{h > 1 ? 's' : ''}
              </button>
            ))}
          </div>
          <div className="sp3" />
          <div className="t-caps c4" style={{ marginTop: 10 }}>
            Reserved desk: <b>{table.label}</b> ({table.size} seats),{' '}
            {slot ? fmtClock(slot.start) : '...'} to {slot ? fmtClock(slot.start + hours * 60) : '...'}
          </div>
        </div>

        <div className="sec" data-wt="space-detail-price">
          <SecTitle>What you pay</SecTitle>
          <BillRow label={`${inr(perPerson)} × ${people} people`} value={perPerson * people} />
          {hours > 1 && <BillRow label={`Extra ${hours - 1} hr${hours > 2 ? 's' : ''} (50% each)`} value={total - perPerson * people} />}
          <div className="dashed" style={{ margin: '8px 0' }} />
          <BillRow label="Table charge" value={total} bold />
          <div className="t-caps c-green" style={{ marginTop: 10, fontWeight: 700 }}>
            100% ({inr(total)}) adjusts off your café bill via Swiggy
          </div>
        </div>
        <div className="sp8" />
      </div>

      <div className="cta-bar">
        <button
          className="btn block lg"
          data-wt="space-hold-btn"
          onClick={() =>
            dispatch({
              type: 'NAV', screen: 'spaceCheckout',
              params: { venueId: v.id, people, hours, start: slot?.start, total, tableLabel: table.label },
            })
          }
        >
          Hold this table · {inr(total)}
        </button>
      </div>
    </div>
  );
}

/* ===================== Space checkout + pass ===================== */
export function SpaceCheckout({ venueId, people, hours, start, total, tableLabel }) {
  const { state, dispatch } = useStore();
  const [stage, setStage] = useState('pay');
  const [booking, setBooking] = useState(null);
  const v = state.spaceBooking?.venue;

  const cafeName =
    ['Café Delta', 'Pilani Bake House', 'The Brew Bench', 'Courtyard Kitchen'][
      ['v-cafedelta', 'v-bakehouse', 'v-brewbench', 'v-courtyard'].indexOf(venueId)
    ] || v?.name || 'Café';

  const pay = async () => {
    setStage('processing');
    await mcp('dineout', 'create_cart', { venueId, amount: total, isFree: false });
    await mcp('dineout', 'get_payment_options', { amount: total });
    const res = await mcp('dineout', 'book_table', { venueId, people, start, hours });
    const bk = {
      id: res.bookingId,
      venueId,
      venueName: ['Café Delta', 'Pilani Bake House', 'The Brew Bench', 'Courtyard Kitchen'][
        ['v-cafedelta', 'v-bakehouse', 'v-brewbench', 'v-courtyard'].indexOf(venueId)
      ] || 'Café',
      people, hours, start, total, tableLabel,
      slotLabel: `${fmtClock(start)} to ${fmtClock(start + hours * 60)}`,
    };
    setBooking(bk);
    dispatch({ type: 'BOOK_SPACE', booking: bk });
    setTimeout(() => setStage('done'), 700);
  };

  if (stage === 'processing') {
    return (
      <div className="center col dark-gradient" style={{ position: 'absolute', inset: 0, gap: 18 }}>
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          style={{ width: 46, height: 46, borderRadius: '50%', border: '3px solid rgba(255,255,255,.14)', borderTopColor: 'var(--blue)' }}
        />
        <div style={{ font: '700 15px/1.3 var(--font)', color: '#fff' }}>Confirming table…</div>
      </div>
    );
  }

  if (stage === 'done' && booking) {
    return (
      <div style={{ position: 'absolute', inset: 0, background: 'var(--ink-2)' }}>
        <div className="body pad-status">
          <div className="center col" style={{ padding: '32px 24px 20px', textAlign: 'center' }}>
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 240, damping: 14 }}
              className="center"
              style={{ width: 66, height: 66, borderRadius: '50%', background: 'var(--green)' }}
            >
              <IcCheck size={34} stroke="#fff" sw={2.8} />
            </motion.div>
            <div className="sp3" />
            <div style={{ font: '800 24px/1.2 var(--font)', color: '#fff' }}>Table booked</div>
            <div style={{ font: '600 13px/1.4 var(--font)', color: 'rgba(255,255,255,.78)', marginTop: 5 }}>
              {booking.venueName} · {booking.slotLabel}
            </div>
          </div>

          <div style={{ background: 'var(--surface-2)', borderRadius: '22px 22px 0 0', minHeight: 420, padding: 16 }}>
            <div className="card" data-wt="space-qr-card" style={{ padding: 18, background: '#fff', textAlign: 'center', boxShadow: 'none', border: '1px solid var(--line)' }}>
              <div className="t-caps c5">SCAN AT CAFÉ TABLE</div>
              <div className="sp3" />
              <div className="center" style={{ width: 116, height: 116, margin: '0 auto', borderRadius: 14, background: 'var(--surface-2)' }}>
                <IcQr size={80} stroke="var(--ink-2)" />
              </div>
              <div className="sp3" />
              <div className="t-h2">{booking.id}</div>
              <div className="t-caps c5" style={{ marginTop: 3 }}>
                {booking.tableLabel} · {booking.people} people · {booking.hours} hr
              </div>
            </div>

            <div className="sp3" />
            <div className="card" data-wt="space-redeem-card" style={{ padding: 15, background: '#fff', boxShadow: 'none', border: '1px solid var(--line)' }}>
              <div className="row-b">
                <div>
                  <div className="t-h3">Redeem {inr(booking.total)} credit</div>
                  <div className="t-caps c5" style={{ marginTop: 2 }}>
                    Pay café bill via Swiggy to adjust in bill
                  </div>
                </div>
                <span className="pill green" style={{ fontWeight: 800 }}>{inr(booking.total)}</span>
              </div>
              <div className="divider" style={{ margin: '10px 0' }} />
              <div className="row-b">
                <span className="t-caps c4">Sample {inr(booking.total + 150)} café bill via Swiggy</span>
                <span className="t-cap c-green" style={{ fontWeight: 800 }}>
                  ₹150 net paid
                </span>
              </div>
            </div>

            <div className="sp3" />
            <div className="card" style={{ padding: 14, background: '#fff', boxShadow: 'none', border: '1px solid var(--line)' }}>
              <div className="row gap2 wrap">
                <span className="pill">Free cancel 1h prior</span>
                <span className="pill">3 PM to 7 PM slot</span>
              </div>
            </div>

            <div className="sp4" />
            <button className="btn block lg" data-wt="space-back-hub" onClick={() => dispatch({ type: 'TAB', tab: 'hub' })}>
              Back to Student Hub
            </button>
            <div className="sp8" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: 150 }}>
        <AppBar title="Confirm booking" sub={`${fmtClock(start)} · ${people} people`} />
        <div className="sec" data-wt="space-bill-summary">
          <SecTitle>Booking summary</SecTitle>
          <BillRow label={`${cafeName} (${people} people, ${hours} hr${hours > 1 ? 's' : ''})`} value={total} bold />
          <BillRow label="Swiggy café credit" value={`${inr(total)} credit`} tone="green" note="Pay bill via Swiggy at table to deduct automatically" />
        </div>
        <div className="sec">
          <SecTitle>Pay with</SecTitle>
          <div className="row-b" style={{ padding: '10px 0' }}>
            <div className="row gap3">
              <div className="center" style={{ width: 34, height: 34, borderRadius: 10, background: 'hsl(140 60% 94%)', color: 'hsl(140 55% 32%)', font: '800 14px/1 var(--font)' }}>G</div>
              <div style={{ textAlign: 'left' }}>
                <div className="t-h3">Google Pay</div>
                <div className="t-caps c5">UPI · linked to your bank</div>
              </div>
            </div>
            <span className="pill green">Selected</span>
          </div>
        </div>
        <div className="sp8" />
      </div>
      <div className="cta-bar">
        <button className="btn block lg" data-wt="space-pay-btn" onClick={pay}>
          Pay {inr(total)} and book
        </button>
      </div>
    </div>
  );
}
