import React, { useMemo, useState } from 'react';
import { useStore, cartCount, cartTotal } from '../store/store.jsx';
import { RESTAURANTS, MENUS } from '../data/mcp/seed/food.js';
import { PRODUCTS, IM_STORE } from '../data/mcp/seed/instamart.js';
import { inr } from '../lib/pricing.js';
import FoodTile from '../components/FoodTile.jsx';
import { RestaurantCard } from './Food.jsx';
import { Veg, AddControl, Rating } from '../components/UI.jsx';
import { IcBack, IcClose, IcSearch, IcCart } from '../components/Icons.jsx';

export default function Search({ initialQuery = '' }) {
  const { state, dispatch } = useStore();
  const [query, setQuery] = useState(initialQuery);
  const [tab, setTab] = useState('restaurants'); // restaurants | dishes
  const [fast, setFast] = useState(false);
  const [veg, setVeg] = useState(false);
  const [rated4, setRated4] = useState(false);

  const q = query.trim().toLowerCase();

  const allDishes = useMemo(() => {
    const out = [];
    RESTAURANTS.forEach((r) => {
      (MENUS[r.id] || []).forEach((sec) => {
        sec.items.forEach((item) => {
          out.push({ ...item, restaurant: r });
        });
      });
    });
    return out;
  }, []);

  const filteredRestaurants = useMemo(() => {
    return RESTAURANTS.filter((r) => {
      if (veg && !r.veg) return false;
      if (fast && r.etaMins > 26) return false;
      if (rated4 && r.rating < 4.2) return false;
      if (!q) return true;
      const inName = r.name.toLowerCase().includes(q);
      const inCuisine = r.cuisines.some((c) => c.toLowerCase().includes(q));
      const inMenu = (MENUS[r.id] || []).some((s) =>
        s.items.some((i) => i.name.toLowerCase().includes(q)),
      );
      return inName || inCuisine || inMenu;
    });
  }, [q, veg, fast, rated4]);

  const filteredDishes = useMemo(() => {
    return allDishes.filter((d) => {
      if (veg && !d.veg) return false;
      if (fast && d.restaurant.etaMins > 26) return false;
      if (rated4 && (d.rating || d.restaurant.rating) < 4.2) return false;
      if (!q) return d.bestseller;
      return (
        d.name.toLowerCase().includes(q) ||
        d.restaurant.name.toLowerCase().includes(q) ||
        d.restaurant.cuisines.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [allDishes, q, veg, fast, rated4]);

  const filteredGroceries = useMemo(() => {
    if (!q) return [];
    return PRODUCTS.filter(
      (p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q),
    ).slice(0, 6);
  }, [q]);

  const n = cartCount(state.cart);
  const total = cartTotal(state.cart);

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
      <div className="body pad-status" style={{ paddingBottom: n > 0 ? 110 : 40 }}>
        {/* Search Input Header matching Swiggy 01-07 */}
        <div style={{ padding: '8px 16px 12px', background: '#fff', position: 'sticky', top: 0, zIndex: 20 }}>
          <div className="searchbar" style={{ height: 46, borderRadius: 12 }}>
            <button onClick={() => dispatch({ type: 'BACK' })} aria-label="Back">
              <IcBack size={20} stroke="var(--ink-2)" />
            </button>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for restaurants, dishes or groceries"
            />
            {query ? (
              <button onClick={() => setQuery('')} aria-label="Clear">
                <IcClose size={18} stroke="var(--ink-4)" />
              </button>
            ) : (
              <IcSearch size={18} stroke="var(--ink-4)" />
            )}
          </div>

          {/* Restaurants | Dishes toggle pills */}
          <div className="row gap2" style={{ marginTop: 12 }}>
            <button
              className="pill"
              onClick={() => setTab('restaurants')}
              style={{
                padding: '7px 15px',
                fontSize: 13,
                fontWeight: 700,
                background: tab === 'restaurants' ? '#3d4152' : '#fff',
                color: tab === 'restaurants' ? '#fff' : 'var(--ink-2)',
                border: '1px solid var(--line)',
              }}
            >
              Restaurants
            </button>
            <button
              className="pill"
              onClick={() => setTab('dishes')}
              style={{
                padding: '7px 15px',
                fontSize: 13,
                fontWeight: 700,
                background: tab === 'dishes' ? '#3d4152' : '#fff',
                color: tab === 'dishes' ? '#fff' : 'var(--ink-2)',
                border: '1px solid var(--line)',
              }}
            >
              Dishes
            </button>
          </div>

          {/* Filter row */}
          <div className="hscroll" style={{ paddingTop: 10 }}>
            <button className={`chip${fast ? ' on' : ''}`} onClick={() => setFast(!fast)}>Fast Delivery</button>
            <button className={`chip${veg ? ' on' : ''}`} onClick={() => setVeg(!veg)}>Pure Veg</button>
            <button className={`chip${rated4 ? ' on' : ''}`} onClick={() => setRated4(!rated4)}>Rated 4.2+</button>
          </div>
        </div>

        {/* Popular searches quick chips when empty */}
        {!q && (
          <div style={{ padding: '4px 16px 12px' }}>
            <div className="t-cap c4" style={{ marginBottom: 8 }}>Popular on campus</div>
            <div className="row gap2 wrap">
              {['Biryani', 'Paneer', 'Dosa', 'Maggi', 'Chai', 'Pizza', 'Rolls', 'Milk'].map((term) => (
                <button
                  key={term}
                  className="chip"
                  style={{ borderRadius: 999 }}
                  onClick={() => setQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="divider" />

        {/* Results */}
        <div style={{ padding: '4px 16px 24px' }}>
          {tab === 'restaurants' ? (
            filteredRestaurants.length ? (
              filteredRestaurants.map((r) => (
                <RestaurantCard
                  key={r.id}
                  r={r}
                  onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
                />
              ))
            ) : (
              <div className="ta-c c5 t-bodys" style={{ padding: '40px 20px' }}>
                No restaurants matching “{query}”
              </div>
            )
          ) : filteredDishes.length ? (
            filteredDishes.map((d) => {
              const qty = state.cart?.items.find((i) => i.id === d.id)?.qty || 0;
              return (
                <div key={d.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--line-2)' }}>
                  <button
                    className="row-b"
                    style={{ width: '100%', marginBottom: 8, textAlign: 'left' }}
                    onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: d.restaurant.id } })}
                  >
                    <div>
                      <div className="t-cap c4">By {d.restaurant.name}</div>
                      <div className="t-caps c5">{d.restaurant.rating} ★ · {d.restaurant.etaMins} mins</div>
                    </div>
                    <span className="t-caps c-brand">View menu</span>
                  </button>
                  <div className="row gap3" style={{ alignItems: 'flex-start' }}>
                    <div className="grow" style={{ minWidth: 0 }}>
                      <Veg veg={d.veg} />
                      <div className="t-h3" style={{ marginTop: 4 }}>{d.name}</div>
                      <div className="t-h3" style={{ marginTop: 2 }}>{inr(d.price)}</div>
                      {d.rating && <div style={{ marginTop: 4 }}><Rating value={d.rating} count={d.ratingCount} size="s" /></div>}
                    </div>
                    <div style={{ width: 92, position: 'relative', flex: 'none' }}>
                      <FoodTile seed={d.id} hue={d.hue} size={92} radius={12} style={{ height: 82 }} />
                      <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)' }}>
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
                  </div>
                </div>
              );
            })
          ) : (
            <div className="ta-c c5 t-bodys" style={{ padding: '40px 20px' }}>
              No dishes matching “{query}”
            </div>
          )}

          {filteredGroceries.length > 0 && (
            <div style={{ marginTop: 18 }}>
              <div className="t-h3" style={{ marginBottom: 10 }}>In Instamart ({IM_STORE.etaMins} mins)</div>
              {filteredGroceries.map((p) => {
                const qty = state.cart?.items.find((i) => i.id === p.id)?.qty || 0;
                return (
                  <div key={p.id} className="row-b" style={{ padding: '10px 0', borderBottom: '1px solid var(--line-2)' }}>
                    <div className="row gap3">
                      <FoodTile seed={p.category} hue={p.hue} size={46} radius={10} />
                      <div>
                        <div className="t-h3">{p.name}</div>
                        <div className="t-caps c5">{p.pack} · {inr(p.price)}</div>
                      </div>
                    </div>
                    <AddControl
                      small
                      qty={qty}
                      onAdd={() =>
                        dispatch({
                          type: 'ADD_ITEM',
                          vertical: 'instamart',
                          sourceId: IM_STORE.id,
                          sourceName: IM_STORE.name,
                          item: { id: p.id, name: p.name, price: p.price, veg: p.veg, hue: p.hue },
                        })
                      }
                      onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: p.id })}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Green Checkout Bar matching Swiggy 01-07.png */}
      {n > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: 18,
            background: '#fff',
            borderRadius: 14,
            padding: '10px 12px',
            boxShadow: 'var(--e3)',
            border: '1px solid var(--line)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            zIndex: 45,
          }}
        >
          <FoodTile seed={state.cart.sourceId} size={42} radius={10} />
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="t-h3 ell">{state.cart.sourceName}</div>
            <button
              className="t-caps c-blue"
              style={{ fontWeight: 700 }}
              onClick={() =>
                state.cart.vertical === 'food'
                  ? dispatch({ type: 'NAV', screen: 'restaurant', params: { id: state.cart.sourceId } })
                  : dispatch({ type: 'TAB', tab: 'instamart' })
              }
            >
              View Full Menu
            </button>
          </div>
          <button
            className="btn green"
            style={{ height: 44, borderRadius: 12, padding: '0 14px', flexDirection: 'column', gap: 1, alignItems: 'flex-start' }}
            onClick={() => dispatch({ type: 'NAV', screen: 'cart' })}
          >
            <span style={{ fontSize: 10, fontWeight: 600, opacity: 0.9 }}>
              {n} Item{n > 1 ? 's' : ''} | {inr(total)}
            </span>
            <span style={{ fontSize: 14, fontWeight: 800 }}>Checkout</span>
          </button>
        </div>
      )}
    </div>
  );
}
