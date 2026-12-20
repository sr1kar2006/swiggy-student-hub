import React from 'react';
import { useStore } from '../store/store.jsx';
import { CAMPUS, HOSTELS, DROP_POINTS } from '../data/campus.js';
import { inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import FoodTile from '../components/FoodTile.jsx';
import { Sheet } from '../components/UI.jsx';
import {
  IcBack, IcDotsVert, IcPin, IcWallet, IcRefresh, IcCard, IcTicket,
  IcCrown, IcReceipt, IcTrain, IcBriefcase, HubMark, IcBookmark,
  IcHeart, IcGift, IcInfo, IcChevron, IcUsers, IcShield,
} from '../components/Icons.jsx';

/**
 * My Account — modeled directly on IMG_4563.PNG, IMG_4564.PNG, IMG_4565.PNG.
 * Tapping "Student Rewards" launches college verification and unlocks the
 * 5th top vertical tab ("Student Hub") back on the main Swiggy screen.
 */
export default function Account() {
  const { state, dispatch } = useStore();
  const [sheet, setSheet] = React.useState(null);
  const hostel = HOSTELS.find((h) => h.id === state.hostelId);
  const drop = DROP_POINTS.find((d) => d.id === state.dropPointId);

  const go = (screen, params) => dispatch({ type: 'NAV', screen, params });

  const samplePastOrders = state.orders.length
    ? state.orders
    : [
        {
          id: 'PAST-1',
          sourceId: 'r-burgerbay',
          title: 'Burger Bay',
          area: 'Pilani Bazaar',
          items: [
            { id: 'd-bb1', name: 'Classic Veg Burger', qty: 1, price: 99 },
            { id: 'd-bb3', name: 'Peri Fries', qty: 1, price: 89 },
          ],
          bill: { payable: 218 },
          placedAt: 16 * 60 + 2,
        },
      ];

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#f5f6f8' }}>
      <div className="body" style={{ paddingBottom: 40 }}>
        {/* Peach-tinted Profile Header matching IMG_4564 */}
        <div
          style={{
            background: 'linear-gradient(180deg, #fae8df 0%, #fdf2ec 100%)',
            padding: 'calc(var(--status-h) + 6px) 16px 20px',
          }}
        >
          <div className="row-b" style={{ marginBottom: 14 }}>
            <button className="iconbtn" onClick={() => dispatch({ type: 'BACK' })} aria-label="Back">
              <IcBack size={21} stroke="var(--ink-1)" />
            </button>
            <div className="row gap2">
              <button
                style={{
                  padding: '6px 14px',
                  borderRadius: 999,
                  background: '#fff',
                  border: '1px solid #f0dfd5',
                  font: '700 12px/1 var(--font)',
                  color: 'var(--brand-dark)',
                }}
              >
                Help
              </button>
              <button className="iconbtn" aria-label="More">
                <IcDotsVert size={19} stroke="var(--ink-2)" />
              </button>
            </div>
          </div>

          <div className="row-b">
            <div style={{ minWidth: 0 }}>
              <div style={{ font: '800 22px/1.15 var(--font)', color: 'var(--ink-1)' }}>
                {state.name} Sharma
              </div>
              <div className="t-bodys c3" style={{ marginTop: 4 }}>+91 - 9876543210</div>
              <div className="t-bodys c3" style={{ marginTop: 1 }}>
                {state.verified ? state.email : 'aarav.sharma07@gmail.com'}
              </div>
            </div>
            <div
              className="center col"
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: '#f7dfd3',
                border: '1.5px dashed #e2a78e',
                color: 'var(--ink-2)',
                font: '800 9px/1.2 var(--font)',
                textAlign: 'center',
                flex: 'none',
              }}
            >
              <span>ADD</span>
              <span>PHOTO</span>
            </div>
          </div>
        </div>

        <div style={{ padding: '12px 14px 0' }}>
          {/* Swiggy One Card matching IMG_4563 */}
          <div
            className="card"
            style={{
              padding: '14px 16px',
              background: '#fff',
              border: '1px solid #eceef2',
              boxShadow: 'none',
              borderRadius: 16,
            }}
          >
            <div className="row-b">
              <div>
                <div className="row gap2">
                  <span style={{ font: '900 21px/1 var(--font)', color: '#fc674d', letterSpacing: '-.04em' }}>
                    one
                  </span>
                  <span
                    style={{
                      background: '#c48a10',
                      color: '#fff',
                      font: '800 9.5px/1 var(--font)',
                      padding: '4px 8px',
                      borderRadius: 999,
                      letterSpacing: '.04em',
                    }}
                  >
                    {state.verified ? 'STUDENT FREE' : 'EXPIRED'}
                  </span>
                </div>
                <div className="t-h3" style={{ marginTop: 8 }}>
                  {state.verified ? `${CAMPUS.shortName} unlocked` : '₹47 saved with previous plan'}
                </div>
                <div className="t-caps c5" style={{ marginTop: 2 }}>
                  {state.verified
                    ? 'Student Hub active on your top bar'
                    : 'Renew now to unlock exclusive benefits'}
                </div>
              </div>
              <IcChevron size={18} stroke="var(--ink-4)" />
            </div>
          </div>

          {/* 4 Quick Square Tiles matching IMG_4563 */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginTop: 12 }}>
            <QuickBox
              icon={<IcPin size={19} stroke="var(--ink-2)" />}
              label="Saved Address"
              onClick={() => setSheet('drop')}
            />
            <QuickBox
              icon={<IcCard size={19} stroke="var(--ink-2)" />}
              label="Payment Modes"
            />
            <QuickBox
              icon={<IcRefresh size={19} stroke="var(--ink-2)" />}
              label="My Refunds"
            />
            <QuickBox
              icon={<IcWallet size={19} stroke="var(--ink-2)" />}
              label="Swiggy Money"
              sub={inr(state.swiggyMoney)}
            />
          </div>

          {/* Verified Campus Settings (only once unlocked) */}
          {state.verified && (
            <div className="set-group" style={{ margin: '12px 0 0', borderRadius: 16 }}>
              <button className="set-row" onClick={() => setSheet('hostel')}>
                <div className="ic"><IcUsers size={18} /></div>
                <div className="tx"><b>Hostel</b><i>{hostel?.name} · {CAMPUS.shortName}</i></div>
                <IcChevron size={17} stroke="var(--ink-6)" />
              </button>
              <button className="set-row" onClick={() => setSheet('drop')}>
                <div className="ic"><IcPin size={18} /></div>
                <div className="tx"><b>Default Batch Point</b><i>{drop?.name} · {drop?.walkMins[state.hostelId]} min walk</i></div>
                <IcChevron size={17} stroke="var(--ink-6)" />
              </button>
              <button className="set-row">
                <div className="ic"><IcShield size={18} /></div>
                <div className="tx"><b>Batch COD eligibility</b><i>{state.noShows}/2 no-shows · COD active</i></div>
                <IcChevron size={17} stroke="var(--ink-6)" />
              </button>
            </div>
          )}

          {/* Account Menu List matching IMG_4563 */}
          <div className="set-group" style={{ margin: '12px 0 0', borderRadius: 16 }}>
            <Row icon={<IcCard size={19} />} title="Swiggy HDFC Bank Credit Card" />
            <Row icon={<IcTicket size={19} />} title="My Vouchers" />
            <Row icon={<IcCrown size={19} />} title="Partner Rewards" badge="NEW" />
            <Row icon={<IcReceipt size={19} />} title="Account Statement" />
            <Row icon={<IcTrain size={19} />} title="Order Food on Train" />
            <Row icon={<IcBriefcase size={19} />} title="Corporate Rewards" />

            {/* THE DISCOVERY POINT: Student Rewards */}
            <button
              className="set-row"
              data-wt="student-rewards-row"
              onClick={() => go(state.verified ? 'hub' : 'hubIntro')}
              style={{ padding: '15px 16px' }}
            >
              <div className="ic" style={{ color: state.verified ? 'var(--brand)' : 'var(--ink-2)' }}>
                <HubMark size={20} color="currentColor" />
              </div>
              <div className="tx">
                <b style={{ fontSize: 15 }}>Student Rewards</b>
              </div>
              {state.verified ? (
                <span className="pill green" style={{ fontSize: 10, fontWeight: 800 }}>ACTIVE</span>
              ) : (
                <span className="tag-new">FREE</span>
              )}
              <IcChevron size={17} stroke="var(--ink-5)" />
            </button>

            <Row icon={<IcBookmark size={19} />} title="Saved by Me" />
            <Row icon={<IcHeart size={19} filled={false} stroke="var(--ink-3)" />} title="Favourites" />
            <Row icon={<IcGift size={19} />} title="E-Gift Cards" />
            <Row icon={<IcInfo size={19} />} title="Allow restaurants to contact you" last />
          </div>

          {/* PAST ORDERS section matching IMG_4565 */}
          <div
            style={{
              font: '800 12px/1 var(--font)',
              letterSpacing: '.1em',
              color: 'var(--ink-3)',
              margin: '20px 2px 10px',
            }}
          >
            PAST ORDERS
          </div>

          <div className="col gap3">
            {samplePastOrders.map((o) => (
              <div
                key={o.id}
                className="card"
                style={{ padding: 14, background: '#fff', borderRadius: 16, border: '1px solid #eceef2', boxShadow: 'none' }}
              >
                <div className="row-b">
                  <div className="row gap3">
                    <FoodTile seed={o.sourceId || 'r-burgerbay'} size={44} radius={10} />
                    <div>
                      <div className="t-h3">{o.title}</div>
                      <div className="t-caps c5">{o.area || drop?.short || 'Pilani'}</div>
                    </div>
                  </div>
                  <span className="t-cap c-green" style={{ fontWeight: 700 }}>
                    {o.status === 'placed' ? 'In Batch' : 'Delivered ✓'}
                  </span>
                </div>

                <div className="divider" style={{ margin: '11px 0' }} />

                <div className="col gap1">
                  {o.items.map((it) => (
                    <div key={it.id} className="row gap2">
                      <span
                        style={{
                          font: '700 10px/1 var(--font)',
                          padding: '3px 5px',
                          borderRadius: 4,
                          background: '#f2f3f7',
                          color: 'var(--ink-3)',
                        }}
                      >
                        {it.qty || 1}X
                      </span>
                      <span className="t-bodys c2">{it.name}</span>
                    </div>
                  ))}
                </div>

                <button
                  className="btn block"
                  style={{
                    marginTop: 14,
                    height: 42,
                    borderRadius: 10,
                    background: '#fdeee7',
                    color: 'var(--brand-dark)',
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                  onClick={() => dispatch({ type: 'TAB', tab: 'food' })}
                >
                  Reorder
                </button>

                <div className="t-caps c5" style={{ marginTop: 10 }}>
                  Ordered: {fmtClock(o.placedAt)} · Bill Total: {inr(o.bill?.payable || 218)}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sp8" />
      </div>

      <Sheet open={sheet === 'hostel'} onClose={() => setSheet(null)} title="Your hostel" sub={`${HOSTELS.length} hostels`}>
        <div className="col gap2">
          {HOSTELS.map((h) => (
            <button
              key={h.id}
              className="card-flat row-b"
              style={{ padding: 13, borderColor: h.id === state.hostelId ? 'var(--brand)' : undefined }}
              onClick={() => { dispatch({ type: 'SET_HOSTEL', hostelId: h.id }); setSheet(null); }}
            >
              <span className="t-h3">{h.name}</span>
              <span className="pill">{h.rooms} rooms</span>
            </button>
          ))}
        </div>
      </Sheet>

      <Sheet open={sheet === 'drop'} onClose={() => setSheet(null)} title="Saved Addresses & Batch Points" sub="Campus pickup gates">
        <div className="col gap2">
          {DROP_POINTS.filter((d) => d.active).map((d) => (
            <button
              key={d.id}
              className="card-flat row-b"
              style={{ padding: 13, borderColor: d.id === state.dropPointId ? 'var(--brand)' : undefined }}
              onClick={() => { dispatch({ type: 'SET_DROP', dropPointId: d.id }); setSheet(null); }}
            >
              <div style={{ textAlign: 'left' }}>
                <div className="t-h3">{d.name}</div>
                <div className="metric"><span>{d.note}</span></div>
              </div>
              <span className="pill">{d.walkMins[state.hostelId]} min</span>
            </button>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

function QuickBox({ icon, label, sub, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: '#fff',
        border: '1px solid #e9ecf1',
        borderRadius: 14,
        padding: '12px 8px 10px',
        textAlign: 'left',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 78,
      }}
    >
      <div>{icon}</div>
      <div style={{ marginTop: 8 }}>
        <div style={{ font: '700 11.5px/1.2 var(--font)', color: 'var(--ink-2)' }}>{label}</div>
        {sub && <div style={{ font: '700 10px/1.2 var(--font)', color: 'var(--green-dark)', marginTop: 2 }}>{sub}</div>}
      </div>
    </button>
  );
}

function Row({ icon, title, badge, last, onClick }) {
  return (
    <button
      className="set-row"
      onClick={onClick}
      style={{
        padding: '15px 16px',
        borderBottom: last ? 'none' : '1px solid var(--line-2)',
      }}
    >
      <div className="ic" style={{ color: 'var(--ink-2)' }}>{icon}</div>
      <div className="tx" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <b style={{ fontWeight: 500, fontSize: 14.5 }}>{title}</b>
        {badge && <span className="tag-new">{badge}</span>}
      </div>
      <IcChevron size={17} stroke="var(--ink-5)" />
    </button>
  );
}
