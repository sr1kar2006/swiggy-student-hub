import React, { useEffect, useState } from 'react';
import { useStore, cartCount } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { IM_CATEGORIES, IM_STORE } from '../data/mcp/seed/instamart.js';
import { capForCart } from '../lib/batchEngine.js';
import { inr, feeForCount } from '../lib/pricing.js';
import { dropPointById } from '../data/campus.js';
import TopVerticalHeader from '../shell/TopVerticalHeader.jsx';
import { PackTile } from '../components/FoodTile.jsx';
import { CartBar } from './Food.jsx';
import { AppBar, AddControl, SecTitle, Bar } from '../components/UI.jsx';
import {
  IcSearch, BatchMark, IcFlame,
} from '../components/Icons.jsx';

export function ImHome() {
  const { state, dispatch } = useStore();
  const [data, setData] = useState(null);
  const [goTo, setGoTo] = useState(null);

  useEffect(() => {
    mcp('im', 'search_products', { storeId: IM_STORE.id }).then(setData);
    mcp('im', 'your_go_to_items', {}).then(setGoTo);
  }, []);

  const imBatch = state.batches.find(
    (b) => b.vertical === 'instamart' && b.state === 'open' && b.dropPointId === state.dropPointId,
  );

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="lavender" active="instamart">
          <div style={{ padding: '10px 14px 12px' }}>
            <button
              className="searchbar"
              style={{ width: '100%', height: 42, borderRadius: 12, textAlign: 'left' }}
              onClick={() => dispatch({ type: 'NAV', screen: 'search' })}
            >
              <IcSearch size={17} stroke="var(--ink-4)" />
              <span className="grow t-bodys c5">Search for ‘Milk’, ‘Maggi’, ‘Detergent’…</span>
            </button>
          </div>
        </TopVerticalHeader>

        {/* instamart batch strip */}
        {state.verified && state.insideCampus && imBatch && (
          <button data-wt="im-batch-banner" style={{ width: '100%' }} onClick={() => dispatch({ type: 'NAV', screen: 'batchDetail', params: { id: imBatch.id } })}>
            <div style={{ background: '#fff', padding: '13px 16px', textAlign: 'left' }}>
              <div className="row-b">
                <div className="row gap2">
                  <BatchMark size={16} color="var(--campus)" />
                  <span className="t-h3">Instamart Batch to {imBatch.dropPointName}</span>
                </div>
                <span className="pill campus tnum">{Math.ceil(imBatch.secondsLeft / 60)} min</span>
              </div>
              <div className="sp2" />
              <Bar pct={(imBatch.value / imBatch.cap) * 100} tone="campus" lockAt={87.5} />
              <div className="row-b" style={{ marginTop: 6 }}>
                <span className="t-caps c5">{imBatch.orderCount} orders · {inr(imBatch.value)} of {inr(imBatch.cap)}</span>
                <span className="t-caps c-campus"><b>₹{feeForCount(imBatch.orderCount + 1)}</b> fee if you join</span>
              </div>
            </div>
          </button>
        )}

        {/* surplus teaser */}
        {state.verified && (
          <button style={{ width: '100%', marginTop: 8 }} onClick={() => dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'flash' } })}>
            <div style={{ background: '#fff', padding: '13px 16px', display: 'flex', gap: 11, alignItems: 'center', textAlign: 'left' }}>
              <div className="center" style={{ width: 36, height: 36, borderRadius: 11, background: 'var(--brand-tint)', color: 'var(--brand)', flex: 'none' }}>
                <IcFlame size={18} />
              </div>
              <div className="grow">
                <div className="t-h3">Flash Surplus · UPTO 50% OFF</div>
                <div className="t-caps c5">
                  {state.flash.reduce((a, f) => a + f.left, 0)} sealed items · 36 to 48h shelf life
                </div>
              </div>
              <span className="pill brand">Tonight</span>
            </div>
          </button>
        )}

        {/* categories */}
        <div style={{ background: '#fff', marginTop: 8, padding: '16px' }}>
          <SecTitle>Shop by category</SecTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
            {IM_CATEGORIES.map((c) => (
              <button
                key={c.id}
                className="col center gap1"
                onClick={() => dispatch({ type: 'NAV', screen: 'imCategory', params: { id: c.id } })}
              >
                <div style={{ background: `hsl(${c.hue} 58% 95%)`, borderRadius: 12, padding: 7, width: '100%' }}>
                  <PackTile seed={c.id} hue={c.hue} size={48} style={{ margin: '0 auto', background: 'transparent' }} />
                </div>
                <span className="t-caps c3 ta-c" style={{ lineHeight: 1.25 }}>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* go-to items */}
        {goTo && (
          <div style={{ background: '#fff', marginTop: 8, padding: '16px 0 16px' }}>
            <div className="px"><SecTitle sub="From your past orders">Your go-to items</SecTitle></div>
            <div className="hscroll px">
              {goTo.results.map((p) => (
                <ProductCard key={p.id} p={p} dataWt={`im-goto-${p.id}`} />
              ))}
            </div>
          </div>
        )}

        {/* all */}
        <div style={{ background: '#fff', marginTop: 8, padding: 16 }}>
          <SecTitle sub={`${data?.count ?? 0} items · ${IM_STORE.name}`}>Everything else</SecTitle>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {(data?.results || []).slice(0, 18).map((p) => (
              <ProductCard key={p.id} p={p} grid dataWt={`im-grid-${p.id}`} />
            ))}
          </div>
        </div>
        <div className="sp8" />
      </div>

      {cartCount(state.cart) > 0 && <CartBar />}
    </div>
  );
}

export function ImCategory({ id }) {
  const { state, dispatch } = useStore();
  const [data, setData] = useState(null);
  const cat = IM_CATEGORIES.find((c) => c.id === id);

  useEffect(() => {
    mcp('im', 'search_products', { category: id, storeId: IM_STORE.id }).then(setData);
  }, [id]);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title={cat?.name} sub={`${IM_STORE.name} · ${IM_STORE.etaMins} min`} right={<McpChip tools={['search_products']} />} />
        <div style={{ background: '#fff', padding: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
            {(data?.results || []).map((p) => (
              <ProductCard key={p.id} p={p} grid />
            ))}
          </div>
        </div>
        <div className="sp8" />
      </div>
      {cartCount(state.cart) > 0 && <CartBar />}
    </div>
  );
}

export function ProductCard({ p, grid, dataWt }) {
  const { state, dispatch } = useStore();
  const qty = state.cart?.items.find((i) => i.id === p.id)?.qty || 0;
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

  return (
    <div style={{ width: grid ? 'auto' : 112 }}>
      <div style={{ position: 'relative', background: '#fff', border: '1px solid var(--line-2)', borderRadius: 12, padding: 6 }}>
        <PackTile seed={p.id} hue={p.hue} size={grid ? 86 : 96} contain style={{ width: '100%', background: '#fff' }} />
        {off > 0 && (
          <span className="pill" style={{ position: 'absolute', top: 4, left: 4, background: 'var(--blue)', color: '#fff', fontSize: 9 }}>
            {off}% OFF
          </span>
        )}
        <div style={{ position: 'absolute', bottom: -6, right: 2 }}>
          <AddControl
            small
            dataWt={dataWt}
            qty={qty}
            onAdd={() =>
              dispatch({
                type: 'ADD_ITEM', vertical: 'instamart', sourceId: IM_STORE.id, sourceName: IM_STORE.name,
                item: { id: p.id, name: p.name, price: p.price, veg: p.veg, hue: p.hue },
              })
            }
            onRemove={() => dispatch({ type: 'REMOVE_ITEM', itemId: p.id })}
          />
        </div>
      </div>
      <div style={{ marginTop: 10 }}>
        <div className="t-caps c5">{p.eta} MINS</div>
        <div className="t-cap c2 clamp2" style={{ marginTop: 2, minHeight: 30 }}>{p.name}</div>
        <div className="t-caps c5" style={{ marginTop: 1 }}>{p.pack}</div>
        <div className="row gap1" style={{ marginTop: 3 }}>
          <span className="t-h3">{inr(p.price)}</span>
          {off > 0 && <span className="t-caps c5 strike">{inr(p.mrp)}</span>}
        </div>
      </div>
    </div>
  );
}
