import React, { useEffect, useState } from 'react';
import { useStore, cartCount } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { CLOSING_RESTAURANTS, SURPLUS_GUARDRAILS } from '../data/surplus.js';
import { inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import FoodTile, { PackTile } from '../components/FoodTile.jsx';
import { CartBar } from './Food.jsx';
import { AppBar, SecTitle, Bar, Sheet, Rating, Veg, AddControl } from '../components/UI.jsx';
import { IcUsers, IcShare, IcShield, IcChevron, IcClock } from '../components/Icons.jsx';

function fmtClosingTimer(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function Surplus({ tab: initialTab = 'unlocks' }) {
  const { state } = useStore();
  const [tab, setTab] = useState(initialTab);
  const [guardOpen, setGuardOpen] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    mcp('im', 'surplus.list_bulk_unlocks', { hostelId: state.hostelId });
    mcp('im', 'surplus.list_flash', { storeId: 'ds-pilani-1' });
    mcp('food', 'surplus.list_closing_bags', { lat: 28.3639, lng: 75.5874 });
    // eslint-disable-next-line
  }, []);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title="Below Retail" sub="Instamart pools and closing menus" />

        <div style={{ background: '#fff', padding: '12px 16px' }}>
          <div className="seg">
            <button className={tab === 'unlocks' ? 'on' : ''} onClick={() => setTab('unlocks')}>Bulk Unlocks</button>
            <button className={tab === 'flash' ? 'on' : ''} onClick={() => setTab('flash')}>Flash Surplus</button>
            <button className={tab === 'bags' ? 'on' : ''} onClick={() => setTab('bags')}>Closing Bags</button>
          </div>
        </div>

        {tab === 'unlocks' && <BulkUnlocks />}
        {tab === 'flash' && <FlashSurplus />}
        {tab === 'bags' && <ClosingBags onGuardrails={() => setGuardOpen(true)} />}

        <div className="sp8" />
      </div>

      {cartCount(state.cart) > 0 && <CartBar />}

      <Sheet
        open={guardOpen}
        onClose={() => setGuardOpen(false)}
        title="Quality Rules"
      >
        <div className="col gap2">
          {SURPLUS_GUARDRAILS.map((g, i) => (
            <div key={i} className="callout" style={{ alignItems: 'center', padding: 11 }}>
              <div className="ci"><IcShield size={15} stroke="var(--ink-4)" /></div>
              <div className="t-bodys c2 grow">{g}</div>
            </div>
          ))}
        </div>
      </Sheet>
    </div>
  );
}

/* ================= 1. Hostel Bulk Unlocks (Instamart) ================= */
function BulkUnlocks() {
  const { state, dispatch } = useStore();
  return (
    <div style={{ background: '#fff', padding: '14px 16px 18px' }}>
      <SecTitle sub="Order together on Instamart, lower price">Hostel bulk pools</SecTitle>

      <div className="col gap3">
        {state.unlocks.map((u) => {
          const hit = u.joined >= u.needed;
          const pct = Math.min(100, (u.joined / u.needed) * 100);
          const left = Math.max(0, u.needed - u.joined);
          return (
            <div key={u.id} className="card-flat" style={{ padding: 14, borderColor: hit ? 'var(--green)' : undefined }}>
              <div className="row gap3" style={{ alignItems: 'center' }}>
                <PackTile
                  seed={u.productId}
                  src={u.image}
                  hue={u.hue}
                  size={68}
                  contain
                  style={{ border: '1px solid var(--line-2)', background: '#f8f9fb', padding: 4 }}
                />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row gap2" style={{ marginBottom: 3 }}>
                    <span
                      style={{
                        font: '800 9px/1 var(--font)',
                        padding: '2.5px 6px',
                        borderRadius: 5,
                        background: '#ede9fe',
                        color: '#5b21b6',
                      }}
                    >
                      Instamart
                    </span>
                    <span className="t-caps c5">{u.hostelName}</span>
                  </div>
                  <div className="t-h3 ell">{u.title}</div>
                  <div className="t-caps c5" style={{ marginTop: 2 }}>{u.pack}</div>
                  <div className="t-h3 c2" style={{ marginTop: 5 }}>{inr(u.unlockPrice)}</div>
                </div>
              </div>

              <div className="sp3" />
              <Bar pct={pct} tone={hit ? 'green' : ''} />
              <div className="row-b" style={{ marginTop: 7 }}>
                <span className="t-caps c3" style={{ fontWeight: 600 }}>
                  <IcUsers size={10} style={{ display: 'inline', marginRight: 3 }} />
                  {u.joined} of {u.needed} joined
                </span>
                <span className="t-caps c5">Ends {fmtClock(u.endsAt)}</span>
              </div>

              <div className="t-caps" style={{ marginTop: 6, fontWeight: 600, color: hit ? 'var(--green)' : 'var(--brand-dark)' }}>
                {hit
                  ? 'Pool unlocked for everyone'
                  : `${left} more student${left > 1 ? 's unlock' : ' unlocks'} this price`}
              </div>

              <div className="row gap2" style={{ marginTop: 11 }}>
                <button
                  className={`btn sm ${u.youIn ? 'ghost-dark' : ''}`}
                  style={{ flex: 1 }}
                  disabled={u.youIn}
                  onClick={async () => {
                    await mcp('im', 'surplus.join_unlock', { unlockId: u.id });
                    dispatch({ type: 'JOIN_UNLOCK', unlockId: u.id });
                  }}
                >
                  {u.youIn ? 'Joined' : 'Chip in'}
                </button>
                <button className="btn sm ghost-dark" style={{ width: 44 }} title="Share with your wing">
                  <IcShare size={15} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= 2. Dark-store Flash Surplus ================= */
function FlashSurplus() {
  const { state, dispatch } = useStore();
  const total = state.flash.reduce((a, f) => a + f.left, 0);

  return (
    <div style={{ background: '#fff', padding: '14px 16px 18px' }}>
      <SecTitle sub={`${total} sealed items, near best-before`}>Instamart flash sale</SecTitle>

      <div className="col gap2">
        {state.flash.map((f) => {
          const bestBefore = state.simMins + f.bestBeforeHrs * 60;
          const qty = state.cart?.items.find((i) => i.id === f.productId)?.qty || 0;
          return (
            <div key={f.id} className="card-flat row gap3" style={{ padding: 12, alignItems: 'center' }}>
              <PackTile
                seed={f.productId}
                src={f.image}
                hue={f.hue}
                size={64}
                style={{ border: '1px solid var(--line-2)', background: '#f8f9fb' }}
              />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="t-h3 ell">{f.title}</div>
                <div className="t-caps c5">{f.pack}</div>
                <div className="row gap2" style={{ marginTop: 4 }}>
                  <span className="t-h3 c2">{inr(f.price)}</span>
                  <span className="t-caps c5 strike">{inr(f.mrp)}</span>
                </div>
                <div className="t-caps c-amber" style={{ marginTop: 3 }}>
                  Best before {fmtClock(bestBefore)} · {f.left} left
                </div>
              </div>
              <AddControl
                small
                qty={qty}
                onAdd={() =>
                  dispatch({
                    type: 'ADD_ITEM', vertical: 'instamart', sourceId: 'ds-pilani-1', sourceName: 'Instamart · Pilani 1',
                    item: { id: f.productId, name: f.title, price: f.price, veg: true, hue: f.hue },
                  })
                }
                onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: f.productId })}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ================= 3. Closing Bags (Restaurant List with Live Timers) ================= */
function ClosingBags({ onGuardrails }) {
  const { dispatch } = useStore();
  const [elapsedS, setElapsedS] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsedS((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div style={{ background: '#fff', padding: '14px 16px 18px' }}>
      <SecTitle
        sub="Flat 50% off remaining menu"
        right={<button className="t-cap c-brand" onClick={onGuardrails}>Rules</button>}
      >
        Closing soon
      </SecTitle>

      <div className="col gap3">
        {CLOSING_RESTAURANTS.map((r) => {
          const secsLeft = Math.max(0, r.closesInMins * 60 - elapsedS);
          const urgent = secsLeft <= 30 * 60;
          const totalItems = r.items.reduce((a, it) => a + it.left, 0);
          return (
            <button
              key={r.id}
              className="card-flat"
              style={{ width: '100%', textAlign: 'left', padding: 13 }}
              onClick={() => dispatch({ type: 'NAV', screen: 'closingMenu', params: { id: r.id } })}
            >
              <div className="row gap3" style={{ alignItems: 'center' }}>
                <FoodTile seed={r.id} hue={r.hue} size={74} radius={12} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row-b">
                    <span className="t-h3 ell">{r.name}</span>
                    <IcChevron size={15} stroke="var(--ink-5)" />
                  </div>
                  <div className="t-caps c5 ell" style={{ marginTop: 2 }}>{r.cuisines}</div>
                  <div className="row gap2" style={{ marginTop: 5 }}>
                    <Rating value={r.rating} size="s" />
                    <span className="pill green" style={{ fontSize: 9.5 }}>Flat 50% off</span>
                  </div>
                  <div className="row gap2" style={{ marginTop: 7, alignItems: 'center' }}>
                    <span
                      className="pill tnum"
                      style={{
                        background: urgent ? '#fef2f2' : '#fff7ed',
                        color: urgent ? '#b91c1c' : '#c2410c',
                        fontWeight: 800,
                        fontSize: 10.5,
                        padding: '3px 8px',
                      }}
                    >
                      <IcClock size={11} stroke="currentColor" /> Closing in {fmtClosingTimer(secsLeft)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="row-b" style={{ marginTop: 10, paddingTop: 9, borderTop: '1px solid var(--line-2)' }}>
                <span className="t-caps c4">{totalItems} portions left</span>
                <span className="t-caps c-brand" style={{ fontWeight: 700 }}>View menu</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ================= 4. Closing Restaurant Menu (Flat 50% Off) ================= */
export function ClosingMenu({ id }) {
  const { state, dispatch } = useStore();
  const r = CLOSING_RESTAURANTS.find((x) => x.id === id) || CLOSING_RESTAURANTS[0];
  const [elapsedS, setElapsedS] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsedS((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const secsLeft = Math.max(0, r.closesInMins * 60 - elapsedS);
  const n = cartCount(state.cart);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status" style={{ paddingBottom: n > 0 ? 110 : 40 }}>
        <AppBar title={r.name} sub={r.cuisines} />

        {/* Closing banner */}
        <div style={{ background: '#fff', padding: '0 16px 14px' }}>
          <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', height: 140 }}>
            <FoodTile seed={r.id} hue={r.hue} size={360} radius={0} style={{ width: '100%', height: '100%' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,0.12) 0%, rgba(12,15,20,0.88) 95%)',
                padding: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
              }}
            >
              <div className="row gap2" style={{ marginBottom: 4 }}>
                <span
                  className="pill tnum"
                  style={{ background: '#dc2626', color: '#fff', fontWeight: 800, fontSize: 10.5 }}
                >
                  <IcClock size={11} stroke="#fff" /> Closing in {fmtClosingTimer(secsLeft)}
                </span>
                <span className="pill green" style={{ fontWeight: 800, fontSize: 10.5 }}>
                  Flat 50% off
                </span>
              </div>
              <div style={{ font: '700 13px/1.3 var(--font)', color: 'rgba(255,255,255,0.92)' }}>
                Available menu items at half price until close
              </div>
            </div>
          </div>

          <div className="row gap2" style={{ marginTop: 10 }}>
            <Rating value={r.rating} size="s" />
            <span className="dot-sep" />
            <span className="t-caps c5">FSSAI {r.fssai}</span>
            <span className="dot-sep" />
            <span className="t-caps c5">Main Gate drop</span>
          </div>
        </div>

        {/* Available items list */}
        <div style={{ background: '#fff', marginTop: 8, padding: '14px 16px 20px' }}>
          <SecTitle sub="Half price applied automatically">Available items ({r.items.length})</SecTitle>
          <div className="col">
            {r.items.map((it, idx) => {
              const halfPrice = Math.round(it.price * 0.5);
              const qty = state.cart?.items.find((x) => x.id === it.id)?.qty || 0;
              return (
                <div
                  key={it.id}
                  className="row gap3"
                  style={{
                    padding: '14px 0',
                    borderBottom: idx === r.items.length - 1 ? 'none' : '1px solid var(--line-2)',
                    alignItems: 'center',
                  }}
                >
                  <div className="grow" style={{ minWidth: 0 }}>
                    <Veg veg={it.veg} size={13} />
                    <div className="t-h3" style={{ marginTop: 5 }}>{it.name}</div>
                    <div className="row gap2" style={{ marginTop: 4, alignItems: 'baseline' }}>
                      <span className="t-h2 c-green">{inr(halfPrice)}</span>
                      <span className="t-caps c5 strike">{inr(it.price)}</span>
                      <span className="pill green" style={{ fontSize: 9 }}>50% off</span>
                    </div>
                    <div className="t-caps c-amber" style={{ marginTop: 4, fontWeight: 600 }}>
                      {it.left} left before close
                    </div>
                  </div>
                  <div style={{ width: 92, position: 'relative', flex: 'none' }}>
                    <FoodTile seed={it.id} hue={it.hue} size={92} radius={12} style={{ height: 82 }} />
                    <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)' }}>
                      <AddControl
                        small
                        qty={qty}
                        onAdd={() =>
                          dispatch({
                            type: 'ADD_ITEM',
                            vertical: 'food',
                            sourceId: r.id,
                            sourceName: r.name,
                            item: { id: it.id, name: it.name, price: halfPrice, veg: it.veg, hue: it.hue },
                          })
                        }
                        onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: it.id })}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {n > 0 && <CartBar />}
    </div>
  );
}
