import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore, cartTotal, cartCount } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { FOOD_CATEGORIES, RESTAURANTS, MENUS } from '../data/mcp/seed/food.js';
import { CAMPUS, dropPointById } from '../data/campus.js';
import TopVerticalHeader from '../shell/TopVerticalHeader.jsx';
import FoodTile from '../components/FoodTile.jsx';
import { AppBar, Rating, Veg, AddControl, SecTitle, Sheet } from '../components/UI.jsx';
import { inr, feeForCount } from '../lib/pricing.js';
import {
  IcSearch, IcCart, IcLeaf, BatchMark, IcHeart, IcBolt,
} from '../components/Icons.jsx';

const CATEGORY_FILTER_MAP = {
  c1: ['biryani', 'mughlai', 'north indian'],
  c2: ['south indian', 'tiffin', 'dosa'],
  c3: ['pizza', 'italian'],
  c4: ['roll', 'kebab'],
  c5: ['beverages', 'coffee', 'chai'],
  c6: ['burger', 'fries'],
  c7: ['thali', 'north indian'],
  c8: ['chinese', 'noodles', 'pan-asian'],
  c9: ['bakery', 'dessert', 'patisserie'],
  c10: ['maggi', 'pasta', 'café'],
};

const SUB_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'gourmet', label: 'Gourmet' },
  { id: 'offers', label: 'Offers' },
  { id: 'party', label: 'Party' },
  { id: 'bolt', label: 'Bolt' },
  { id: '99', label: '99 Store' },
];

export function FoodHome({ initialSub = null }) {
  const { state, dispatch } = useStore();
  const [data, setData] = useState(null);
  const [veg, setVeg] = useState(false);
  const [sort, setSort] = useState(null);
  const [catId, setCatId] = useState(null);
  const [subTab, setSubTab] = useState(initialSub || 'all');
  const [dealTab, setDealTab] = useState('min100');
  const [gourmetTab, setGourmetTab] = useState('rated');
  const [partyTab, setPartyTab] = useState('min1000');
  const [storeFilter, setStoreFilter] = useState('all');

  useEffect(() => {
    if (initialSub) setSubTab(initialSub);
  }, [initialSub]);

  // Sync bottom nav shortcuts (Bolt / Gourmet / EatRight) into subTab
  useEffect(() => {
    if (state.foodNav === 'bolt') setSubTab('bolt');
    else if (state.foodNav === 'gourmet') setSubTab('gourmet');
    else if (state.foodNav === 'eatright') {
      setSubTab('all');
      setVeg(true);
    } else if (state.foodNav === 'food') setSubTab('all');
  }, [state.foodNav]);

  useEffect(() => {
    let live = true;
    mcp('food', 'search_restaurants', {
      lat: 28.3639, lng: 75.5874, campus: CAMPUS.id, vegOnly: veg, sort: sort || undefined,
    }).then((r) => live && setData(r));
    return () => { live = false; };
  }, [veg, sort]);

  const allDishes = useMemo(() => {
    const out = [];
    RESTAURANTS.forEach((r) => {
      (MENUS[r.id] || []).forEach((s) => {
        s.items.forEach((i) => out.push({ ...i, restaurant: r }));
      });
    });
    return out;
  }, []);

  const restaurants = data?.results || RESTAURANTS;
  const n = cartCount(state.cart);
  const drop = dropPointById(state.dropPointId);

  const openBatchIds = new Set(
    state.batches.filter((b) => b.state === 'open' && b.vertical === 'food').map((b) => b.sourceId),
  );

  const switchSub = (id) => {
    setSubTab(id);
    if (id === 'bolt') dispatch({ type: 'FOOD_SUB', sub: 'bolt' });
    else if (id === 'gourmet') dispatch({ type: 'FOOD_SUB', sub: 'gourmet' });
    else dispatch({ type: 'FOOD_SUB', sub: 'food' });
  };

  const isDarkSub = subTab === 'gourmet' || subTab === 'bolt';
  const headerTheme = subTab === 'gourmet' ? 'dark' : subTab === 'bolt' ? 'dark' : subTab === 'all' ? 'green' : 'white';

  const baseFiltered = restaurants.filter((r) => {
    if (veg && !r.veg) return false;
    if (catId) {
      const kws = CATEGORY_FILTER_MAP[catId] || [];
      const hay = `${r.name} ${r.cuisines.join(' ')}`.toLowerCase();
      return kws.some((k) => hay.includes(k));
    }
    return true;
  });

  const allFiltered = baseFiltered.filter((r) => (dealTab === 'fast' ? r.etaMins <= 26 : true));

  const subStripColor = subTab === 'all' || isDarkSub ? '#fff' : 'var(--ink-1)';
  const subStripMuted = subTab === 'all' || isDarkSub ? 'rgba(255,255,255,0.68)' : 'var(--ink-4)';
  const subStripBar = subTab === 'all' || isDarkSub ? '#fff' : 'var(--brand)';

  return (
    <div style={{ position: 'absolute', inset: 0, background: subTab === 'gourmet' ? '#0b100e' : 'var(--surface-2)' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme={headerTheme} active="food">
          {/* Search + VEG Toggle */}
          <div className="row gap2" style={{ padding: '10px 14px 8px' }}>
            <button
              className="searchbar grow"
              style={{
                height: 42,
                borderRadius: 12,
                border: subTab === 'all' || isDarkSub ? 0 : '1px solid var(--line)',
                background: isDarkSub ? '#1c2126' : '#fff',
              }}
              onClick={() => dispatch({ type: 'NAV', screen: 'search' })}
            >
              <IcSearch size={17} stroke={isDarkSub ? 'rgba(255,255,255,0.6)' : 'var(--ink-4)'} />
              <span
                className="grow t-bodys ell"
                style={{ textAlign: 'left', color: isDarkSub ? 'rgba(255,255,255,0.65)' : 'var(--ink-5)' }}
              >
                {subTab === 'party' ? "Search 'Pizza' or 'Biryani'" : subTab === '99' ? "Search meals under ₹99" : "Search 'Biryani', 'Burger'"}
              </span>
            </button>
            <button
              onClick={() => setVeg(!veg)}
              style={{
                height: 42,
                padding: '0 10px',
                borderRadius: 12,
                background: veg ? '#1ba672' : isDarkSub ? '#1c2126' : '#fff',
                border: subTab === 'all' || isDarkSub ? '1px solid rgba(255,255,255,0.14)' : '1px solid var(--line)',
                color: veg ? '#fff' : isDarkSub ? '#4fd0a0' : 'var(--green-dark)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                flex: 'none',
              }}
            >
              <span style={{ font: '900 9px/1 var(--font)', letterSpacing: '.04em' }}>VEG</span>
              <span
                style={{
                  width: 24,
                  height: 11,
                  borderRadius: 99,
                  background: veg ? '#fff' : '#d6ebe1',
                  position: 'relative',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 1.5,
                    left: veg ? 14 : 2,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    background: '#1ba672',
                    transition: 'left 0.15s',
                  }}
                />
              </span>
            </button>
          </div>

          {/* 6 Sub-tabs: All | Gourmet | Offers | Party | Bolt | 99 Store */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '2px 10px 0',
              borderBottom: subTab === 'all' || isDarkSub ? 'none' : '1px solid var(--line)',
            }}
          >
            {SUB_FILTERS.map((f) => {
              const on = subTab === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => switchSub(f.id)}
                  style={{
                    flex: 1,
                    padding: '6px 2px 9px',
                    borderBottom: on ? `2.5px solid ${subStripBar}` : '2.5px solid transparent',
                    color: on ? subStripColor : subStripMuted,
                    font: on ? '800 11.5px/1 var(--font)' : '600 11.5px/1 var(--font)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Hero Strip inside Header for All */}
          {subTab === 'all' && (
            <div style={{ padding: '12px 14px 16px' }}>
              <div className="hscroll" style={{ gap: 8 }}>
                <DealTile title="Campus Deals" big="60% OFF" sub="STUDENT" onClick={() => switchSub('offers')} />
                <DealTile title="Bolt 15 Min" big="FAST" sub="HOT FOOD" onClick={() => switchSub('bolt')} />
                <DealTile title="99 Store" big="₹99" sub="MEALS" onClick={() => switchSub('99')} />
              </div>
            </div>
          )}

          {/* Hero Strip for Gourmet matching frame_021 */}
          {subTab === 'gourmet' && (
            <div style={{ padding: '14px 16px 18px', background: 'linear-gradient(160deg, #0b100e 0%, #102a1f 100%)' }}>
              <div style={{ font: '800 32px/1 var(--font)', color: '#d7b46a', letterSpacing: '-.02em' }}>
                gourmet
              </div>
              <div style={{ font: '500 11.5px/1.4 var(--font)', color: 'rgba(255,255,255,0.72)', marginTop: 6 }}>
                Exceptional taste, premium ingredients, great packaging
              </div>
            </div>
          )}

          {/* Hero Strip for Bolt matching frame_026 */}
          {subTab === 'bolt' && (
            <div style={{ padding: '14px 16px 18px', background: 'linear-gradient(135deg, #2d0b1e 0%, #6a1335 100%)' }}>
              <div className="row-b">
                <div>
                  <div className="row gap1">
                    <span style={{ font: '900 30px/1 var(--font)', color: '#fff', letterSpacing: '-.03em' }}>Bolt</span>
                    <IcBolt size={24} stroke="#ff6b35" sw={2.6} />
                  </div>
                  <div style={{ font: '700 14px/1.3 var(--font)', color: '#fff', marginTop: 4 }}>
                    Food in 15 mins
                  </div>
                  <div style={{ font: '500 11px/1.3 var(--font)', color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
                    Fresh, hot and crisp
                  </div>
                </div>
                <FoodTile seed="r-tandoor" size={86} radius={43} />
              </div>
            </div>
          )}
        </TopVerticalHeader>

        {/* ================= VIEW 1: ALL ================= */}
        {subTab === 'all' && (
          <>
            <div style={{ background: '#fff', padding: '14px 16px 10px' }}>
              <button
                onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: 'r-burgerbay' } })}
                style={{
                  width: '100%',
                  borderRadius: 16,
                  padding: '14px 16px',
                  background: 'linear-gradient(120deg, #faf7f0 0%, #f5efe2 100%)',
                  border: '1px solid #ebe3d0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                }}
              >
                <div>
                  <div className="t-caps c4">Burger Bay</div>
                  <div style={{ font: '800 18px/1.15 var(--font)', color: '#5c4212', marginTop: 3 }}>
                    Flat ₹125 Combo
                  </div>
                  <span className="pill" style={{ marginTop: 8, background: '#6c5218', color: '#fff', fontSize: 10, fontWeight: 800 }}>
                    ORDER NOW
                  </span>
                </div>
                <img src={`${import.meta.env.BASE_URL}images/burger.png`} alt="" style={{ width: 76, height: 76, objectFit: 'contain' }} />
              </button>

              <div className="seg" style={{ marginTop: 14, borderRadius: 999, padding: 4 }}>
                <button
                  className={dealTab === 'min100' ? 'on' : ''}
                  style={{ borderRadius: 999, fontWeight: 800, fontSize: 11.5, color: dealTab === 'min100' ? '#1ba672' : undefined }}
                  onClick={() => setDealTab('min100')}
                >
                  MIN Rs. 100 OFF
                </button>
                <button
                  className={dealTab === 'fast' ? 'on' : ''}
                  style={{ borderRadius: 999, fontWeight: 800, fontSize: 11.5, color: dealTab === 'fast' ? '#1ba672' : undefined }}
                  onClick={() => setDealTab('fast')}
                >
                  FAST DELIVERY
                </button>
              </div>
            </div>

            <div style={{ background: '#fff', padding: '6px 0 16px' }}>
              <div className="hscroll px" style={{ gap: 11 }}>
                {allFiltered.slice(0, 6).map((r) => (
                  <SpotlightCard key={r.id} r={r} onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })} />
                ))}
              </div>
            </div>

            <button
              onClick={() => dispatch({ type: 'NAV', screen: state.verified ? 'hub' : 'account' })}
              style={{
                width: '100%',
                background: 'linear-gradient(90deg, #132248 0%, #1d356b 100%)',
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                textAlign: 'left',
              }}
            >
              <div>
                <div style={{ font: '800 14px/1.2 var(--font)', color: '#fff' }}>
                  Use your Swiggy Money: {inr(state.swiggyMoney)}
                </div>
                <div style={{ font: '600 11px/1.3 var(--font)', color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>
                  Min order ₹99
                </div>
              </div>
              <div
                className="center"
                style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #ffd15c, #d99b18)', color: '#5a3c00', font: '900 16px/1 var(--font)' }}
              >
                ₹
              </div>
            </button>

            <div style={{ background: '#fff', padding: '16px 0 12px' }}>
              <div className="px row-b">
                <SecTitle>What is on your mind?</SecTitle>
                {catId && (
                  <button className="t-caps c-brand" style={{ marginBottom: 12 }} onClick={() => setCatId(null)}>Clear</button>
                )}
              </div>
              <div className="hscroll px">
                {FOOD_CATEGORIES.map((c) => {
                  const active = catId === c.id;
                  return (
                    <button key={c.id} className="col center gap1" style={{ width: 72 }} onClick={() => setCatId(active ? null : c.id)}>
                      <div style={{ padding: 2, borderRadius: '50%', border: active ? '2px solid var(--brand)' : '2px solid transparent' }}>
                        <FoodTile seed={c.id} hue={c.hue} size={64} round />
                      </div>
                      <span className="t-caps" style={{ color: active ? 'var(--brand-dark)' : 'var(--ink-3)', fontWeight: active ? 800 : 600 }}>
                        {c.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ background: '#fff', marginTop: 8, padding: '14px 16px 0' }}>
              <SecTitle sub={`${allFiltered.length} restaurants, ${drop?.short || 'Main Gate'}`}>
                Restaurants to explore
              </SecTitle>
              <div className="hscroll" style={{ paddingBottom: 10 }}>
                <button className={`chip${veg ? ' on' : ''}`} onClick={() => setVeg(!veg)}>
                  <IcLeaf size={14} /> Pure veg
                </button>
                {[['rating', 'Rating 4.0+'], ['eta', 'Fastest'], ['cost', 'Low to high']].map(([k, label]) => (
                  <button key={k} className={`chip${sort === k ? ' on' : ''}`} onClick={() => setSort(sort === k ? null : k)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: '#fff', padding: '0 16px 24px' }}>
              {allFiltered.map((r) => (
                <RestaurantCard
                  key={r.id}
                  r={r}
                  hasBatch={state.verified && openBatchIds.has(r.id)}
                  onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
                />
              ))}
            </div>
          </>
        )}

        {/* ================= VIEW 2: GOURMET (frame_021) ================= */}
        {subTab === 'gourmet' && (
          <div style={{ background: '#0b100e', minHeight: '100%', padding: '12px 16px 32px', color: '#fff' }}>
            <div style={{ display: 'flex', background: '#1b2220', borderRadius: 999, padding: 4, marginBottom: 14 }}>
              <button
                onClick={() => setGourmetTab('rated')}
                style={{
                  flex: 1, height: 34, borderRadius: 999, font: '800 12px/1 var(--font)',
                  background: gourmetTab === 'rated' ? '#27312e' : 'transparent',
                  color: gourmetTab === 'rated' ? '#4fd0a0' : 'rgba(255,255,255,0.65)',
                }}
              >
                Top Rated
              </button>
              <button
                onClick={() => setGourmetTab('fast')}
                style={{
                  flex: 1, height: 34, borderRadius: 999, font: '800 12px/1 var(--font)',
                  background: gourmetTab === 'fast' ? '#27312e' : 'transparent',
                  color: gourmetTab === 'fast' ? '#4fd0a0' : 'rgba(255,255,255,0.65)',
                }}
              >
                Food in 15 mins
              </button>
            </div>

            <div className="hscroll" style={{ gap: 11, marginBottom: 16 }}>
              {restaurants
                .filter((r) => (gourmetTab === 'fast' ? r.etaMins <= 26 : r.rating >= 4.2))
                .map((r) => (
                  <SpotlightCard key={r.id} r={r} dark onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })} />
                ))}
            </div>

            <div
              style={{
                borderRadius: 16,
                padding: '14px 16px',
                background: 'linear-gradient(90deg, #0d2e22 0%, #154d38 100%)',
                border: '1px solid rgba(215,180,106,0.35)',
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ font: '700 11px/1 var(--font)', color: '#d7b46a' }}>gourmet triple treat</div>
                <div style={{ font: '800 16px/1.2 var(--font)', color: '#fff', marginTop: 4 }}>Get up to ₹225 cashback</div>
              </div>
              <span className="pill" style={{ background: '#e5b55c', color: '#1b1405', fontWeight: 800 }}>Claim</span>
            </div>

            <div style={{ font: '800 17px/1.2 var(--font)', color: '#fff', marginBottom: 12 }}>
              Chef Picks
            </div>
            <div className="col gap3">
              {restaurants.filter((r) => r.rating >= 4.2).map((r) => (
                <button
                  key={r.id}
                  onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
                  style={{
                    borderRadius: 16, overflow: 'hidden', background: '#141a18',
                    border: '1px solid rgba(255,255,255,0.08)', textAlign: 'left',
                  }}
                >
                  <div style={{ position: 'relative', height: 146 }}>
                    <FoodTile seed={r.id} size={358} radius={0} style={{ width: '100%', height: 146 }} />
                    {r.offer && (
                      <div className="img-offer"><div className="o1">{r.offer.text}</div></div>
                    )}
                  </div>
                  <div style={{ padding: 12 }}>
                    <div className="row-b">
                      <div style={{ font: '800 16px/1.2 var(--font)', color: '#fff' }}>{r.name}</div>
                      <span className="pill green" style={{ fontSize: 10 }}>★ {r.rating}</span>
                    </div>
                    <div style={{ font: '500 12px/1.3 var(--font)', color: 'rgba(255,255,255,0.6)', marginTop: 3 }}>
                      {r.cuisines.join(', ')}, {r.etaMins} mins
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ================= VIEW 3: OFFERS (frame_022) ================= */}
        {subTab === 'offers' && (
          <div style={{ background: '#fff', padding: '16px 16px 32px' }}>
            <div className="row-b" style={{ marginBottom: 10 }}>
              <div className="t-h2">Top offers for you</div>
              <button className="t-cap c-brand" style={{ fontWeight: 800 }} onClick={() => dispatch({ type: 'NAV', screen: 'search' })}>
                See all
              </button>
            </div>
            <div className="hscroll" style={{ gap: 11, marginBottom: 18 }}>
              {restaurants.slice(0, 5).map((r) => (
                <SpotlightCard key={r.id} r={r} onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })} />
              ))}
            </div>

            <button
              onClick={() => switchSub('gourmet')}
              style={{
                width: '100%',
                borderRadius: 16,
                padding: '14px 16px',
                background: 'linear-gradient(90deg, #0d2e22 0%, #164431 100%)',
                textAlign: 'left',
                marginBottom: 18,
              }}
            >
              <div style={{ font: '700 11px/1 var(--font)', color: '#d7b46a' }}>gourmet</div>
              <div style={{ font: '800 16px/1.2 var(--font)', color: '#fff', marginTop: 3 }}>Finest meals under ₹499</div>
            </button>

            <div className="t-h2" style={{ marginBottom: 10 }}>Offers you cannot miss</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, marginBottom: 20 }}>
              {[
                { top: 'Get', big: '₹1000 OFF', bg: '#fff3c4', color: '#4a3200', go: () => switchSub('party') },
                { top: 'Get', big: '70% OFF', bg: '#e8e0ff', color: '#2b1b6b', go: () => switchSub('all') },
                { top: 'Enjoy', big: 'Buy 1 Get 1', bg: '#d7f0ff', color: '#0c3b5e', go: () => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: 'r-pizzaloft' } }) },
                { top: 'Dishes', big: 'From ₹49', bg: '#f4dcf8', color: '#4c1659', go: () => switchSub('99') },
              ].map((tile) => (
                <button
                  key={tile.big}
                  onClick={tile.go}
                  style={{
                    background: tile.bg,
                    borderRadius: 12,
                    padding: '12px 6px',
                    textAlign: 'center',
                    minHeight: 84,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: 4,
                  }}
                >
                  <span style={{ font: '600 10px/1 var(--font)', color: tile.color }}>{tile.top}</span>
                  <span style={{ font: '900 13px/1.1 var(--font)', color: tile.color }}>{tile.big}</span>
                </button>
              ))}
            </div>

            <SecTitle>Biggest discounts nearby</SecTitle>
            {baseFiltered.map((r) => (
              <RestaurantCard
                key={r.id}
                r={r}
                onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
              />
            ))}
          </div>
        )}

        {/* ================= VIEW 4: PARTY (frame_023) ================= */}
        {subTab === 'party' && (
          <div style={{ background: '#fff', padding: '16px 16px 32px' }}>
            <div className="t-h2 ta-c" style={{ marginBottom: 14 }}>Party Hard With Delicious Delights</div>
            <div className="hscroll" style={{ gap: 14, marginBottom: 20 }}>
              {[
                { label: 'Starters & Platters', seed: 'r-tandoor' },
                { label: 'Biryani Buckets', seed: 'd-t4' },
                { label: 'Pizza Party', seed: 'r-pizzaloft' },
                { label: 'Burger Boxes', seed: 'r-burgerbay' },
              ].map((item) => (
                <button
                  key={item.label}
                  className="col center gap2"
                  style={{ width: 82 }}
                  onClick={() => dispatch({ type: 'NAV', screen: 'search', params: { initialQuery: item.label.split(' ')[0] } })}
                >
                  <FoodTile seed={item.seed} size={72} round />
                  <span className="t-caps c2 ta-c" style={{ fontWeight: 700 }}>{item.label}</span>
                </button>
              ))}
            </div>

            <div className="t-h2 ta-c" style={{ marginBottom: 12 }}>Hottest Party Deals</div>
            <div className="seg" style={{ borderRadius: 999, padding: 4, marginBottom: 14 }}>
              {[
                ['min1000', 'MIN ₹1000 OFF'],
                ['upto500', 'UPTO ₹500 OFF'],
                ['unlimited', 'COMBOS'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={partyTab === id ? 'on' : ''}
                  style={{ borderRadius: 999, fontSize: 10, fontWeight: 800 }}
                  onClick={() => setPartyTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="hscroll" style={{ gap: 11, marginBottom: 18 }}>
              {restaurants.map((r, i) => (
                <div key={r.id} style={{ width: 148, flex: 'none' }}>
                  <button
                    onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
                    style={{ width: 148, height: 140, borderRadius: 14, overflow: 'hidden', position: 'relative', display: 'block' }}
                  >
                    <FoodTile seed={r.id} size={148} radius={14} style={{ width: 148, height: 140 }} />
                    <div className="img-offer">
                      <div className="o1">
                        {partyTab === 'min1000' ? '₹1000 OFF' : partyTab === 'upto500' ? '₹500 OFF' : 'BUY 1 GET 1'}
                      </div>
                      <div className="o2">{i % 2 === 0 ? 'Group order deal' : 'Party platter'}</div>
                    </div>
                  </button>
                  <div className="t-h3 ell" style={{ marginTop: 6 }}>{r.name}</div>
                  <div className="t-caps c5">{r.rating} ★, {r.etaMins} mins</div>
                </div>
              ))}
            </div>

            <SecTitle>Best for hostel groups</SecTitle>
            {restaurants.map((r) => (
              <RestaurantCard
                key={r.id}
                r={r}
                onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
              />
            ))}
          </div>
        )}

        {/* ================= VIEW 5: BOLT (frame_026) ================= */}
        {subTab === 'bolt' && (
          <div style={{ background: '#fff', padding: '16px 16px 32px' }}>
            <div className="t-h2" style={{ marginBottom: 12 }}>Popular Brands</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
              {restaurants.slice(0, 8).map((r) => (
                <button
                  key={r.id}
                  className="col center gap1"
                  onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
                >
                  <FoodTile seed={r.id} size={58} round />
                  <span className="t-caps c2 ell" style={{ maxWidth: '100%', fontWeight: 700 }}>{r.name.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            <div
              style={{
                borderRadius: 16,
                padding: 14,
                background: 'linear-gradient(135deg, #f5e6ff 0%, #fff0f6 100%)',
                marginBottom: 18,
              }}
            >
              <div className="row-b" style={{ marginBottom: 10 }}>
                <div style={{ font: '900 18px/1 var(--font)', color: '#1c1c1c' }}>Meals under ₹299</div>
                <button className="t-cap c-brand" style={{ fontWeight: 800 }} onClick={() => switchSub('99')}>See all</button>
              </div>
              <div className="hscroll" style={{ gap: 10 }}>
                {allDishes.filter((d) => d.price <= 220).slice(0, 6).map((d) => {
                  const qty = state.cart?.items.find((i) => i.id === d.id)?.qty || 0;
                  return (
                    <div key={d.id} className="card" style={{ width: 140, padding: 8, background: '#fff' }}>
                      <FoodTile seed={d.id} size={124} radius={10} style={{ width: '100%', height: 76 }} />
                      <div className="t-caps c2 ell" style={{ marginTop: 6, fontWeight: 800 }}>{d.name}</div>
                      <div className="t-caps c5 ell">{d.restaurant.name}</div>
                      <div className="row-b" style={{ marginTop: 6 }}>
                        <span className="t-h3">{inr(d.price)}</span>
                        <AddControl
                          small
                          qty={qty}
                          onAdd={() =>
                            dispatch({
                              type: 'ADD_ITEM',
                              vertical: 'food',
                              sourceId: d.restaurant.id,
                              sourceName: d.restaurant.name,
                              item: { id: d.id, name: d.name, price: d.price, veg: d.veg, hue: d.hue },
                            })
                          }
                          onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: d.id })}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <SecTitle sub="Delivered hot in 15 to 25 mins">Fast delivery near you</SecTitle>
            {restaurants.filter((r) => r.etaMins <= 28).map((r) => (
              <RestaurantCard
                key={r.id}
                r={r}
                onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
              />
            ))}
          </div>
        )}

        {/* ================= VIEW 6: 99 STORE ================= */}
        {subTab === '99' && (
          <div style={{ background: '#fff', padding: '16px 16px 32px' }}>
            <div
              style={{
                borderRadius: 16,
                padding: '14px 16px',
                background: 'linear-gradient(135deg, #ff7a00 0%, #ffab40 100%)',
                color: '#fff',
                marginBottom: 14,
              }}
            >
              <div style={{ font: '900 22px/1.1 var(--font)' }}>99 Store</div>
              <div style={{ font: '600 12px/1.3 var(--font)', opacity: 0.92, marginTop: 4 }}>
                Every dish priced at ₹99 or less
              </div>
            </div>

            <div className="hscroll" style={{ marginBottom: 14 }}>
              {[
                ['all', 'All items'],
                ['veg', 'Pure veg'],
                ['under70', 'Under ₹70'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={`chip${storeFilter === id ? ' on' : ''}`}
                  onClick={() => setStoreFilter(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="col gap3">
              {allDishes
                .filter((d) => d.price <= 99)
                .filter((d) => (veg || storeFilter === 'veg' ? d.veg : true))
                .filter((d) => (storeFilter === 'under70' ? d.price <= 70 : true))
                .map((d) => {
                  const qty = state.cart?.items.find((i) => i.id === d.id)?.qty || 0;
                  return (
                    <div key={d.id} className="card-flat row gap3" style={{ padding: 11, alignItems: 'center' }}>
                      <FoodTile seed={d.id} size={68} radius={12} />
                      <div className="grow" style={{ minWidth: 0 }}>
                        <Veg veg={d.veg} size={12} />
                        <div className="t-h3 ell" style={{ marginTop: 3 }}>{d.name}</div>
                        <div className="t-caps c5 ell">{d.restaurant.name}</div>
                        <div className="t-h2 c-brand" style={{ marginTop: 3 }}>{inr(d.price)}</div>
                      </div>
                      <AddControl
                        small
                        qty={qty}
                        onAdd={() =>
                          dispatch({
                            type: 'ADD_ITEM',
                            vertical: 'food',
                            sourceId: d.restaurant.id,
                            sourceName: d.restaurant.name,
                            item: { id: d.id, name: d.name, price: d.price, veg: d.veg, hue: d.hue },
                          })
                        }
                        onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: d.id })}
                      />
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        <div className="sp8" />
      </div>

      {n > 0 && <CartBar />}
    </div>
  );
}

function DealTile({ title, big, sub, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        width: 112,
        borderRadius: 12,
        padding: '9px 10px',
        background: 'rgba(255,255,255,0.1)',
        border: '1px solid rgba(255,255,255,0.14)',
        textAlign: 'left',
        color: '#fff',
      }}
    >
      <div style={{ font: '700 10px/1.2 var(--font)', color: 'rgba(255,255,255,0.78)' }}>{title}</div>
      <div style={{ font: '900 17px/1.15 var(--font)', color: '#ffe169', marginTop: 4 }}>{big}</div>
      <div style={{ font: '800 9px/1 var(--font)', color: '#fff', marginTop: 3 }}>{sub}</div>
    </button>
  );
}

function SpotlightCard({ r, onClick, dark = false }) {
  const { state, dispatch } = useStore();
  const fav = state.favorites.includes(r.id);
  return (
    <div style={{ width: 122, flex: 'none' }}>
      <button
        onClick={onClick}
        style={{ width: 122, height: 130, borderRadius: 14, overflow: 'hidden', position: 'relative', display: 'block' }}
      >
        <FoodTile seed={r.id} hue={r.hue} size={122} radius={14} style={{ width: 122, height: 130 }} />
        <span
          role="button"
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: 'TOGGLE_FAV', id: r.id });
          }}
          style={{ position: 'absolute', top: 7, right: 7 }}
        >
          <IcHeart size={18} filled={fav} stroke="#fff" />
        </span>
        {r.offer && (
          <div className="img-offer">
            <div className="o1">{r.offer.text}</div>
          </div>
        )}
      </button>
      <button onClick={onClick} style={{ textAlign: 'left', width: '100%', marginTop: 6 }}>
        <div className="t-h3 ell" style={dark ? { color: '#fff' } : undefined}>{r.name}</div>
        <div className="row gap1" style={{ marginTop: 2 }}>
          <Rating value={r.rating} size="s" />
          <span className="t-caps" style={{ color: dark ? 'rgba(255,255,255,0.62)' : 'var(--ink-5)' }}>
            {r.etaMins} mins
          </span>
        </div>
        <div className="t-caps ell" style={{ color: dark ? 'rgba(255,255,255,0.52)' : 'var(--ink-5)' }}>
          {r.cuisines[0]}
        </div>
      </button>
    </div>
  );
}

export function RestaurantCard({ r, onClick, hasBatch }) {
  const { state, dispatch } = useStore();
  const fav = state.favorites.includes(r.id);

  return (
    <div className="rcard" style={{ alignItems: 'center' }}>
      <button
        onClick={onClick}
        style={{ position: 'relative', flex: 'none', width: 112, height: 124, borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--e1)' }}
      >
        <FoodTile seed={r.id} hue={r.hue} size={112} radius={14} style={{ width: 112, height: 124 }} />
        <span
          role="button"
          aria-label="Favourite"
          onClick={(e) => {
            e.stopPropagation();
            dispatch({ type: 'TOGGLE_FAV', id: r.id });
          }}
          style={{ position: 'absolute', top: 7, right: 7, zIndex: 2 }}
        >
          <IcHeart size={19} filled={fav} stroke="#fff" />
        </span>
        {r.offer && (
          <div className="img-offer">
            <div className="o1">{r.offer.text}</div>
            {r.offer.sub && <div className="o2">{r.offer.sub}</div>}
          </div>
        )}
      </button>

      <button className="grow" data-wt={`rest-${r.id}`} style={{ minWidth: 0, textAlign: 'left' }} onClick={onClick}>
        <div className="t-h2 ell">{r.name}</div>
        <div className="row gap2 meta" style={{ marginTop: 4 }}>
          <Rating value={r.rating} count={r.ratingCount} />
          <span className="dot-sep" />
          <span className="t-cap c3">{r.etaMins} mins</span>
        </div>
        <div className="t-caps c5 ell" style={{ marginTop: 4 }}>{r.cuisines.join(', ')}</div>
        <div className="t-caps c5" style={{ marginTop: 2 }}>
          {inr(r.costForTwo)} for two, {r.distanceKm} km
        </div>
        <div className="row gap2" style={{ marginTop: 7 }}>
          {hasBatch && (
            <span className="pill brand" style={{ fontSize: 10, fontWeight: 700 }}>
              <BatchMark size={10} /> Batch available
            </span>
          )}
          {r.closingBags && (
            <span className="pill dark" style={{ fontSize: 10 }}>Closing Bags 9:30 PM</span>
          )}
        </div>
      </button>
    </div>
  );
}

/* ========================= Restaurant ========================= */
export function Restaurant({ id }) {
  const { state, dispatch } = useStore();
  const [data, setData] = useState(null);
  const [veg, setVeg] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [customItem, setCustomItem] = useState(null);
  const [addon, setAddon] = useState('regular');

  useEffect(() => {
    let live = true;
    mcp('food', 'get_restaurant_menu', { restaurantId: id }).then((r) => live && setData(r));
    return () => { live = false; };
  }, [id]);

  const r = data?.restaurant;
  const qtyOf = (itemId) => state.cart?.items.find((i) => i.id === itemId)?.qty || 0;

  const add = (item, extraPrice = 0, labelSuffix = '') =>
    dispatch({
      type: 'ADD_ITEM',
      vertical: 'food',
      sourceId: id,
      sourceName: r?.name,
      item: {
        id: item.id,
        name: labelSuffix ? `${item.name} (${labelSuffix})` : item.name,
        price: item.price + extraPrice,
        veg: item.veg,
        hue: item.hue,
      },
    });

  const q = menuSearch.trim().toLowerCase();
  const sections = (data?.sections || [])
    .map((s) => ({
      ...s,
      items: s.items.filter((i) => (!veg || i.veg) && (!q || i.name.toLowerCase().includes(q))),
    }))
    .filter((s) => s.items.length);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title={r?.name || 'Loading...'} sub={r ? r.cuisines.join(', ') : ''} />

        {r && (
          <>
            <div style={{ background: '#fff', padding: '0 16px 16px' }}>
              <div className="card-flat" style={{ padding: 14, borderRadius: 16 }}>
                <div className="row gap4">
                  <div className="col center" style={{ flex: 1 }}>
                    <Rating value={r.rating} />
                    <div className="t-caps c5" style={{ marginTop: 2 }}>{r.ratingCount} ratings</div>
                  </div>
                  <div style={{ width: 1, background: 'var(--line)', alignSelf: 'stretch' }} />
                  <div className="col center" style={{ flex: 1 }}>
                    <div className="t-h3">{r.etaMins} mins</div>
                    <div className="t-caps c5" style={{ marginTop: 2 }}>Delivery</div>
                  </div>
                  <div style={{ width: 1, background: 'var(--line)', alignSelf: 'stretch' }} />
                  <div className="col center" style={{ flex: 1 }}>
                    <div className="t-h3">{inr(r.costForTwo)}</div>
                    <div className="t-caps c5" style={{ marginTop: 2 }}>For two</div>
                  </div>
                </div>
              </div>

              {state.verified && state.insideCampus && (
                <div className="callout campus" style={{ marginTop: 12, padding: 11 }}>
                  <div className="ci"><BatchMark size={16} color="var(--campus)" /></div>
                  <div className="t-caps c3 grow">
                    Add items and pick a Batch in your cart to pay as low as ₹9 delivery.
                  </div>
                </div>
              )}
            </div>

            <div style={{ background: '#fff', marginTop: 8, padding: '12px 16px' }}>
              <div className="searchbar" style={{ height: 40, borderRadius: 10 }}>
                <IcSearch size={16} stroke="var(--ink-4)" />
                <input
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Search for dishes"
                />
              </div>
              <div className="row-b" style={{ marginTop: 12 }}>
                <div className="t-h2">Menu</div>
                <button className="row gap2" onClick={() => setVeg(!veg)}>
                  <span className="t-cap c3">Veg only</span>
                  <span className={`toggle${veg ? ' on' : ''}`} />
                </button>
              </div>
            </div>

            {sections.map((s) => (
              <div key={s.section} style={{ background: '#fff', marginTop: 8, padding: '16px 16px 6px' }}>
                <div className="t-h2" style={{ marginBottom: 4 }}>
                  {s.section} <span className="c5" style={{ fontWeight: 600 }}>({s.items.length})</span>
                </div>
                {s.items.map((i) => (
                  <div key={i.id} style={{ display: 'flex', gap: 14, padding: '16px 0', borderTop: '1px solid var(--line-2)' }}>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <Veg veg={i.veg} />
                      {i.bestseller && (
                        <div className="t-micro" style={{ color: '#e67e22', marginTop: 5 }}>★ Bestseller</div>
                      )}
                      <div className="t-h3" style={{ marginTop: 4 }}>{i.name}</div>
                      <div className="t-h3" style={{ marginTop: 3 }}>{inr(i.price)}</div>
                      {i.rating && (
                        <div style={{ marginTop: 4 }}><Rating value={i.rating} count={i.ratingCount} size="s" /></div>
                      )}
                      {i.desc && <div className="t-caps c5 clamp2" style={{ marginTop: 5 }}>{i.desc}</div>}
                    </div>
                    <div style={{ width: 112, flex: 'none', position: 'relative' }}>
                      <FoodTile seed={i.id} hue={i.hue} size={112} radius={14} style={{ height: 100 }} />
                      <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)' }}>
                        <AddControl
                          dataWt={`menu-add-${i.id}`}
                          qty={qtyOf(i.id)}
                          onAdd={() => {
                            if (i.customisable && qtyOf(i.id) === 0) {
                              setAddon('regular');
                              setCustomItem(i);
                            } else {
                              add(i);
                            }
                          }}
                          onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: i.id })}
                          customisable={i.customisable}
                        />
                      </div>
                    </div>
                  </div>
                ))}
                <div className="sp4" />
              </div>
            ))}
            <div className="sp8" />
          </>
        )}
      </div>

      {cartCount(state.cart) > 0 && <CartBar />}

      <Sheet
        open={!!customItem}
        onClose={() => setCustomItem(null)}
        title={customItem?.name || ''}
        sub="Customise your item"
      >
        {customItem && (
          <div className="col gap3">
            {[
              { id: 'regular', label: 'Regular Portion', extra: 0 },
              { id: 'cheese', label: 'Extra Cheese or Butter', extra: 35 },
              { id: 'combo', label: 'Make it a Meal (+ Drink)', extra: 59 },
            ].map((opt) => (
              <button
                key={opt.id}
                className="card-flat row-b"
                style={{ padding: 13, borderColor: addon === opt.id ? 'var(--brand)' : undefined }}
                onClick={() => setAddon(opt.id)}
              >
                <span className="t-h3">{opt.label}</span>
                <span className="t-cap c3">{opt.extra ? `+ ${inr(opt.extra)}` : 'Included'}</span>
              </button>
            ))}
            <button
              className="btn block lg"
              data-wt="cust-add-btn"
              onClick={() => {
                const extra = addon === 'cheese' ? 35 : addon === 'combo' ? 59 : 0;
                const suffix = addon === 'cheese' ? 'Extra Butter' : addon === 'combo' ? 'Meal' : '';
                add(customItem, extra, suffix);
                setCustomItem(null);
              }}
            >
              Add item for {inr(customItem.price + (addon === 'cheese' ? 35 : addon === 'combo' ? 59 : 0))}
            </button>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/* ========================= Cart bar ========================= */
export function CartBar() {
  const { state, dispatch } = useStore();
  const total = cartTotal(state.cart);
  const n = cartCount(state.cart);
  return (
    <motion.button
      data-wt="cart-bar"
      initial={{ y: 70 }}
      animate={{ y: 0 }}
      onClick={() => dispatch({ type: 'NAV', screen: 'cart' })}
      style={{
        position: 'absolute', left: 10, right: 10, bottom: 'calc(var(--nav-h) + 8px)',
        background: 'var(--green)', borderRadius: 14, padding: '11px 14px',
        display: 'flex', alignItems: 'center', gap: 10, zIndex: 45,
        boxShadow: '0 8px 22px rgba(27,166,114,.32)',
      }}
    >
      <IcCart size={19} stroke="#fff" />
      <div className="grow" style={{ textAlign: 'left' }}>
        <div style={{ font: '800 13px/1.2 var(--font)', color: '#fff' }}>
          {n} item{n > 1 ? 's' : ''} | {inr(total)}
        </div>
        <div style={{ font: '600 10.5px/1.2 var(--font)', color: 'rgba(255,255,255,.85)', marginTop: 2 }}>
          {state.cart?.sourceName}
        </div>
      </div>
      <span style={{ font: '800 13px/1 var(--font)', color: '#fff' }}>View Cart</span>
    </motion.button>
  );
}
