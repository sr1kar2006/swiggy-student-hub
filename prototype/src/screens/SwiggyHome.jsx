import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useStore, cartCount } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { CAMPUS, DROP_POINTS, SCHEDULED_DROPS, dropPointById } from '../data/campus.js';
import { RESTAURANTS } from '../data/mcp/seed/food.js';
import FoodTile from '../components/FoodTile.jsx';
import { CartBar, RestaurantCard } from './Food.jsx';
import { Sheet, SecTitle } from '../components/UI.jsx';
import {
  IcPin, IcChevronDown, IcSearch, IcUser, IcReceipt, IcSpark, HubMark,
} from '../components/Icons.jsx';

export default function SwiggyHome() {
  const { state, dispatch } = useStore();
  const [restaurants, setRestaurants] = useState(RESTAURANTS);
  const [locSheet, setLocSheet] = useState(false);

  useEffect(() => {
    mcp('food', 'search_restaurants', { lat: 28.3639, lng: 75.5874, campus: CAMPUS.id }).then((r) => {
      if (r?.results) setRestaurants(r.results);
    });
  }, []);

  const drop = dropPointById(state.dropPointId);
  const nextDrop = SCHEDULED_DROPS.filter((d) => d.vertical === 'food').find((d) => d.time > state.simMins)
    || SCHEDULED_DROPS[0];
  const n = cartCount(state.cart);

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        {/* Top Swiggy Location & Profile Header */}
        <div style={{ background: '#fff', padding: '10px 16px 14px' }}>
          <div className="row-b">
            <button className="row gap1" style={{ textAlign: 'left', maxWidth: '72%' }} onClick={() => setLocSheet(true)}>
              <IcPin size={19} stroke="var(--brand)" />
              <div style={{ minWidth: 0 }}>
                <div className="row gap1">
                  <span className="t-h2">{state.insideCampus ? drop.name : 'Pilani'}</span>
                  <IcChevronDown size={15} stroke="var(--ink-3)" />
                </div>
                <div className="t-caps c5 ell">
                  {state.insideCampus ? `${CAMPUS.name} · ${drop.walkMins[state.hostelId]} min walk` : CAMPUS.city}
                </div>
              </div>
            </button>
            <div className="row gap2">
              <button
                className="pill"
                style={{ background: 'var(--ink-1)', color: '#fff', padding: '5px 10px', fontSize: 10.5, fontWeight: 800, letterSpacing: '.04em' }}
                onClick={() => dispatch({ type: 'NAV', screen: 'orders' })}
              >
                <IcReceipt size={12} stroke="#fff" /> Orders{state.orders.length ? ` (${state.orders.length})` : ''}
              </button>
              <button
                className="center"
                style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--ink-2)', color: '#fff', font: '800 13px/1 var(--font)' }}
                onClick={() => dispatch({ type: 'TAB', tab: 'account' })}
              >
                {state.name[0]}
              </button>
            </div>
          </div>

          <div className="sp3" />
          <button
            className="searchbar"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => dispatch({ type: 'NAV', screen: 'search' })}
          >
            <IcSearch size={18} stroke="var(--ink-4)" />
            <span className="grow t-body c5">Search for ‘Biryani’, ‘Dosa’, ‘Milk’…</span>
            <IcSpark size={17} stroke="var(--brand)" />
          </button>
        </div>

        {/* Service Bento Grid — Authentic Swiggy Super-App */}
        <div style={{ padding: '12px 16px 4px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <button className="bento-card" onClick={() => dispatch({ type: 'TAB', tab: 'food' })}>
            <div style={{ font: '800 15px/1.15 var(--font)', color: 'var(--ink-1)' }}>FOOD DELIVERY</div>
            <div style={{ font: '600 11px/1.3 var(--font)', color: 'var(--ink-4)', marginTop: 3 }}>FROM RESTAURANTS</div>
            <span className="pill brand" style={{ marginTop: 8, fontSize: 9.5, fontWeight: 800 }}>UP TO 60% OFF</span>
            <img
              src="/images/burger.png"
              alt=""
              style={{ position: 'absolute', right: -6, bottom: -6, width: 66, height: 66, objectFit: 'contain' }}
            />
          </button>

          <button className="bento-card" onClick={() => dispatch({ type: 'TAB', tab: 'instamart' })}>
            <div style={{ font: '800 15px/1.15 var(--font)', color: 'var(--ink-1)' }}>INSTAMART</div>
            <div style={{ font: '600 11px/1.3 var(--font)', color: 'var(--ink-4)', marginTop: 3 }}>INSTANT GROCERY</div>
            <span className="pill" style={{ marginTop: 8, background: 'var(--instamart-tint)', color: 'var(--instamart)', fontSize: 9.5, fontWeight: 800 }}>
              11 MINS
            </span>
            <img
              src="/images/grocery.png"
              alt=""
              style={{ position: 'absolute', right: -4, bottom: -6, width: 64, height: 64, objectFit: 'contain' }}
            />
          </button>

          <button className="bento-card" onClick={() => dispatch({ type: 'TAB', tab: 'dineout' })}>
            <div style={{ font: '800 15px/1.15 var(--font)', color: 'var(--ink-1)' }}>DINEOUT</div>
            <div style={{ font: '600 11px/1.3 var(--font)', color: 'var(--ink-4)', marginTop: 3 }}>EAT OUT &amp; SAVE MORE</div>
            <span className="pill green" style={{ marginTop: 8, fontSize: 9.5, fontWeight: 800 }}>FLAT 50% OFF</span>
            <img
              src="/images/plate-food1.jpg"
              alt=""
              style={{ position: 'absolute', right: -10, bottom: -10, width: 58, height: 58, objectFit: 'cover', borderRadius: '50%' }}
            />
          </button>

          {state.verified ? (
            <button
              className="bento-card"
              style={{ background: 'linear-gradient(145deg,#1c1c1c,#2d221c)', borderColor: 'transparent' }}
              onClick={() => dispatch({ type: 'TAB', tab: 'hub' })}
            >
              <div style={{ font: '800 15px/1.15 var(--font)', color: '#fff' }}>STUDENT HUB</div>
              <div style={{ font: '600 11px/1.3 var(--font)', color: 'rgba(255,255,255,.72)', marginTop: 3 }}>
                NEXT DROP {nextDrop.timeLabel}
              </div>
              <span className="pill" style={{ marginTop: 8, background: 'var(--brand)', color: '#fff', fontSize: 9.5, fontWeight: 800 }}>
                ₹9 DELIVERY
              </span>
              <div style={{ position: 'absolute', right: 10, bottom: 10, opacity: 0.9 }}>
                <HubMark size={28} color="#fc8019" />
              </div>
            </button>
          ) : (
            <button className="bento-card" onClick={() => dispatch({ type: 'NAV', screen: 'search' })}>
              <div style={{ font: '800 15px/1.15 var(--font)', color: 'var(--ink-1)' }}>ITEMS AT ₹99</div>
              <div style={{ font: '600 11px/1.3 var(--font)', color: 'var(--ink-4)', marginTop: 3 }}>POCKET HEROES</div>
              <span className="pill amber" style={{ marginTop: 8, fontSize: 9.5, fontWeight: 800 }}>FREE DELIVERY</span>
              <img
                src="/images/food8.jpg"
                alt=""
                style={{ position: 'absolute', right: -10, bottom: -10, width: 58, height: 58, objectFit: 'cover', borderRadius: '50%' }}
              />
            </button>
          )}
        </div>

        {/* Promo Banner Carousel */}
        <div className="hscroll px" style={{ paddingTop: 10, paddingBottom: 10 }}>
          <button
            onClick={() => dispatch({ type: 'TAB', tab: 'food' })}
            style={{ width: 292, height: 128, borderRadius: 16, overflow: 'hidden', position: 'relative', boxShadow: 'var(--e2)' }}
          >
            <img src="/images/banner2.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </button>
          <button
            onClick={() => dispatch({ type: 'TAB', tab: 'dineout' })}
            style={{ width: 292, height: 128, borderRadius: 16, overflow: 'hidden', position: 'relative', boxShadow: 'var(--e2)' }}
          >
            <img src="/images/banner1.jpg" alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </button>
        </div>

        {/* Verified Campus Banner */}
        {state.verified && state.insideCampus && (
          <motion.button
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => dispatch({ type: 'TAB', tab: 'hub' })}
            style={{ width: '100%', padding: '0 16px 10px', textAlign: 'left' }}
          >
            <div className="hub-gradient" style={{ borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 11 }}>
              <div className="center" style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--brand)', flex: 'none' }}>
                <HubMark size={18} color="#fff" />
              </div>
              <div className="grow">
                <div style={{ font: '800 13px/1.2 var(--font)', color: '#fff' }}>
                  Student Hub · {nextDrop.timeLabel} Batch
                </div>
                <div style={{ font: '600 11px/1.3 var(--font)', color: 'rgba(255,255,255,.78)', marginTop: 2 }}>
                  ₹9–₹19 delivery · Up to 60% off campus drops
                </div>
              </div>
              <span className="pill" style={{ background: 'rgba(255,255,255,.2)', color: '#fff' }}>Open</span>
            </div>
          </motion.button>
        )}

        {/* Top Picks For You */}
        <div style={{ background: '#fff', padding: '16px 0 14px', marginTop: 4 }}>
          <div className="px"><SecTitle>Top picks for you</SecTitle></div>
          <div className="hscroll px">
            {restaurants.slice(0, 6).map((r) => (
              <button
                key={r.id}
                onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
                style={{ width: 116, textAlign: 'left' }}
              >
                <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden' }}>
                  <FoodTile seed={r.id} hue={r.hue} size={116} radius={14} />
                  {r.offer && (
                    <div className="img-offer">
                      <div className="o1">{r.offer.text}</div>
                    </div>
                  )}
                </div>
                <div className="t-h3 ell" style={{ marginTop: 6 }}>{r.name}</div>
                <div className="t-caps c5">{r.etaMins} mins</div>
              </button>
            ))}
          </div>
        </div>

        {/* Popular Restaurants Nearby */}
        <div style={{ background: '#fff', marginTop: 8, padding: '16px 16px 24px' }}>
          <SecTitle sub={`${restaurants.length} restaurants nearby`}>Restaurants to explore</SecTitle>
          {restaurants.slice(0, 6).map((r) => (
            <RestaurantCard
              key={r.id}
              r={r}
              onClick={() => dispatch({ type: 'NAV', screen: 'restaurant', params: { id: r.id } })}
            />
          ))}
        </div>
        <div className="sp8" />
      </div>

      {n > 0 && <CartBar />}

      <Sheet
        open={locSheet}
        onClose={() => setLocSheet(false)}
        title="Select delivery location"
        sub={state.insideCampus ? `${CAMPUS.name} · Batch Points` : CAMPUS.city}
      >
        <div className="col gap2">
          {DROP_POINTS.filter((d) => d.active).map((d) => {
            const active = d.id === state.dropPointId;
            return (
              <button
                key={d.id}
                className="card-flat row-b"
                style={{ padding: 13, borderColor: active ? 'var(--brand)' : undefined, textAlign: 'left' }}
                onClick={() => {
                  dispatch({ type: 'SET_DROP', dropPointId: d.id });
                  setLocSheet(false);
                }}
              >
                <div className="row gap3">
                  <div className="center" style={{ width: 32, height: 32, borderRadius: 10, background: active ? 'var(--brand-tint)' : 'var(--surface-2)', color: active ? 'var(--brand)' : 'var(--ink-4)' }}>
                    <IcPin size={17} />
                  </div>
                  <div>
                    <div className="t-h3">{d.name}</div>
                    <div className="t-caps c5">{d.note}</div>
                  </div>
                </div>
                <span className="pill">{d.walkMins[state.hostelId]} min</span>
              </button>
            );
          })}
        </div>
      </Sheet>
    </div>
  );
}
