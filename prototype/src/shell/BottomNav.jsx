import React from 'react';
import { useStore, cartCount } from '../store/store.jsx';
import {
  IcFork, IcBolt, IcChef, IcHeart, IcRefresh, IcGrid, IcFlame,
  IcTable, IcCoffee, IcTicket, IcClock, HubMark, BatchMark, IcReceipt,
} from '../components/Icons.jsx';

/**
 * Per-vertical bottom bar matching the real 2026 Swiggy app:
 * - Food: Food · Bolt · Gourmet · EatRight · Reorder
 * - Instamart: Instamart · Categories · Reorder · Flash Surplus
 * - Dineout: Dineout · Cafés · Spaces · Bookings
 * - Scenes: Scenes · Events · Venues · Passes
 * - Student Hub: Hub · Batch · Ahead · Surplus · Spaces
 */
export default function BottomNav() {
  const { state, dispatch } = useStore();
  const top = state.stack[state.stack.length - 1]?.screen;
  const n = cartCount(state.cart);

  if (state.tab === 'instamart') {
    const items = [
      { id: 'im-home', label: 'Instamart', Icon: IcBolt, on: top === 'instamart', action: () => dispatch({ type: 'TAB', tab: 'instamart' }) },
      { id: 'im-cat', label: 'Categories', Icon: IcGrid, on: top === 'imCategory', action: () => dispatch({ type: 'NAV', screen: 'imCategory', params: { id: 'ic-daily' } }) },
      { id: 'im-re', label: 'Reorder', Icon: IcRefresh, on: top === 'orders', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
      ...(state.verified
        ? [{ id: 'im-flash', label: 'Surplus', Icon: IcFlame, on: top === 'surplus', action: () => dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'flash' } }) }]
        : [{ id: 'im-cart', label: 'Cart', Icon: IcReceipt, on: top === 'cart', action: () => dispatch({ type: 'NAV', screen: 'cart' }) }]),
    ];
    return <BarRow items={items} cartBadge={n} />;
  }

  if (state.tab === 'dineout') {
    const isDark = true;
    const items = [
      { id: 'do-home', label: 'Dineout', Icon: IcTable, on: top === 'dineout', action: () => dispatch({ type: 'TAB', tab: 'dineout' }) },
      { id: 'do-cafes', label: 'Cafés', Icon: IcCoffee, on: top === 'venue', action: () => dispatch({ type: 'NAV', screen: 'venue', params: { id: 'v-cafedelta' } }) },
      ...(state.verified
        ? [{ id: 'do-spaces', label: 'Spaces', Icon: IcClock, on: top === 'spaces' || top === 'spaceDetail', action: () => dispatch({ type: 'NAV', screen: 'spaces' }) }]
        : []),
      { id: 'do-bk', label: 'My Corner', Icon: IcHeart, on: top === 'orders', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
    ];
    return <BarRow items={items} dark={isDark} />;
  }

  if (state.tab === 'scenes') {
    const items = [
      { id: 'sc-home', label: 'Scenes', Icon: IcTicket, on: top === 'scenes', action: () => dispatch({ type: 'TAB', tab: 'scenes' }) },
      { id: 'sc-book', label: 'My Passes', Icon: IcReceipt, on: top === 'orders', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
    ];
    return <BarRow items={items} dark />;
  }

  if (state.tab === 'hub') {
    const items = [
      { id: 'h-home', label: 'Hub', Icon: HubMark, mark: true, on: top === 'hub', action: () => dispatch({ type: 'TAB', tab: 'hub' }) },
      { id: 'h-batch', label: 'Batch', Icon: BatchMark, mark: true, on: top === 'batchHub' || top === 'batchDetail', action: () => dispatch({ type: 'NAV', screen: 'batchHub' }) },
      { id: 'h-ahead', label: 'Ahead', Icon: IcClock, on: top === 'ahead', action: () => dispatch({ type: 'NAV', screen: 'ahead' }) },
      { id: 'h-surplus', label: 'Surplus', Icon: IcFlame, on: top === 'surplus', action: () => dispatch({ type: 'NAV', screen: 'surplus' }) },
      { id: 'h-spaces', label: 'Spaces', Icon: IcCoffee, on: top === 'spaces' || top === 'spaceDetail', action: () => dispatch({ type: 'NAV', screen: 'spaces' }) },
    ];
    return <BarRow items={items} />;
  }

  // Default: Food bottom bar (matches frame_001: Food · Bolt · Gourmet · EatRight · Reorder)
  const sub = top === 'orders' ? 'reorder' : state.foodNav || 'food';
  const foodItems = [
    { id: 'food', label: 'Food', Icon: IcFork, on: top === 'food' && sub === 'food', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'food' }) },
    { id: 'bolt', label: 'Bolt', Icon: IcBolt, on: top === 'food' && sub === 'bolt', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'bolt' }) },
    { id: 'gourmet', label: 'Gourmet', Icon: IcChef, on: top === 'food' && sub === 'gourmet', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'gourmet' }) },
    { id: 'eatright', label: 'EatRight', Icon: IcHeart, on: top === 'food' && sub === 'eatright', action: () => dispatch({ type: 'TAB', tab: 'food', sub: 'eatright' }) },
    { id: 'reorder', label: 'Reorder', Icon: IcRefresh, on: top === 'orders' || sub === 'reorder', action: () => dispatch({ type: 'NAV', screen: 'orders' }) },
  ];
  return <BarRow items={foodItems} cartBadge={n} />;
}

function BarRow({ items, dark = false, cartBadge = 0 }) {
  return (
    <div
      className="bottomnav"
      style={
        dark
          ? {
              background: 'rgba(13, 16, 22, 0.96)',
              borderTopColor: 'rgba(255,255,255,0.1)',
            }
          : undefined
      }
    >
      {items.map((t) => {
        const { Icon, on } = t;
        const color = on
          ? 'var(--brand)'
          : dark
            ? 'rgba(255,255,255,0.62)'
            : 'var(--ink-4)';
        return (
          <button
            key={t.id}
            data-wt={`bnav-${t.id}`}
            className={on ? 'on' : ''}
            onClick={t.action}
            style={{ color }}
          >
            {t.mark ? (
              <Icon size={19} color={color} />
            ) : (
              <Icon size={19} sw={on ? 2.1 : 1.7} stroke={color} />
            )}
            <span style={{ fontWeight: on ? 700 : 600 }}>{t.label}</span>
            {t.id === 'food' && cartBadge > 0 && <span className="nav-dot" />}
          </button>
        );
      })}
    </div>
  );
}
