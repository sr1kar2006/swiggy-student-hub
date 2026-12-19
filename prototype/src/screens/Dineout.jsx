import React, { useEffect, useState } from 'react';
import { useStore } from '../store/store.jsx';
import { mcp } from '../data/mcp/client.js';
import { inr } from '../lib/pricing.js';
import { fmtClock } from '../lib/time.js';
import TopVerticalHeader from '../shell/TopVerticalHeader.jsx';
import FoodTile from '../components/FoodTile.jsx';
import { AppBar, Rating, SecTitle } from '../components/UI.jsx';
import {
  IcSearch, IcCoffee, IcWifi, IcPlug, IcFlame,
} from '../components/Icons.jsx';

export function DineoutHome() {
  const { state, dispatch } = useStore();
  const [data, setData] = useState(null);

  useEffect(() => {
    mcp('dineout', 'search_restaurants_dineout', { lat: 28.3639, lng: 75.5874 }).then(setData);
  }, []);

  const hour = Math.floor(state.simMins / 60);
  const offPeakNow = hour >= 15 && hour < 19;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#0b0d10', color: '#fff' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="dark" active="dineout">
          <div className="row gap2" style={{ padding: '12px 14px 12px' }}>
            <button
              onClick={() => dispatch({ type: 'NAV', screen: 'search' })}
              style={{
                flex: 1,
                height: 44,
                borderRadius: 12,
                background: '#181b21',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '0 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                textAlign: 'left',
              }}
            >
              <IcSearch size={17} stroke="rgba(255,255,255,0.6)" />
              <span style={{ font: '500 14px/1 var(--font)', color: 'rgba(255,255,255,0.6)' }}>
                Search for cafés, malls &amp; landmarks
              </span>
            </button>
            <div
              className="center col"
              style={{
                width: 46,
                height: 44,
                borderRadius: 12,
                background: '#112a1d',
                border: '1px solid #1f5c3d',
                color: '#4fd0a0',
                font: '800 10px/1 var(--font)',
              }}
            >
              <span>₹0</span>
            </div>
          </div>
        </TopVerticalHeader>

        {/* Gourmet Edit Hero Card matching frame_048 */}
        <div style={{ padding: '2px 16px 14px' }}>
          <div
            style={{
              borderRadius: 20,
              overflow: 'hidden',
              background: 'linear-gradient(160deg, #1b1713 0%, #0d0c0b 100%)',
              border: '1px solid rgba(229,181,92,0.3)',
              padding: 18,
              textAlign: 'center',
            }}
          >
            <div style={{ font: '700 10px/1 var(--font)', letterSpacing: '.16em', color: '#e5b55c' }}>
              DINEOUT CAMPUS EDIT
            </div>
            <div style={{ font: '800 22px/1.2 var(--font)', color: '#e5b55c', marginTop: 8 }}>
              Gourmet Edit 2026
            </div>
            <div style={{ font: '500 12px/1.4 var(--font)', color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
              Up to 50% OFF on dining bills &amp; cafés
            </div>
            <button
              onClick={() => dispatch({ type: 'NAV', screen: 'venue', params: { id: 'v-cafedelta' } })}
              style={{
                marginTop: 12,
                padding: '8px 18px',
                borderRadius: 999,
                border: '1px solid rgba(255,255,255,0.28)',
                color: '#fff',
                font: '700 12px/1 var(--font)',
              }}
            >
              Book Now
            </button>
          </div>
        </div>

        {/* Spaces Banner when verified */}
        {state.verified && (
          <button style={{ width: '100%', padding: '0 16px 14px', textAlign: 'left' }} onClick={() => dispatch({ type: 'NAV', screen: 'spaces' })}>
            <div style={{ borderRadius: 16, background: 'linear-gradient(135deg,#1d4ed8,#2e6ff2)', padding: '14px 16px', display: 'flex', gap: 11, alignItems: 'center' }}>
              <div className="center" style={{ width: 36, height: 36, borderRadius: 11, background: 'rgba(255,255,255,.22)', flex: 'none' }}>
                <IcCoffee size={19} stroke="#fff" />
              </div>
              <div className="grow">
                <div style={{ font: '800 14px/1.2 var(--font)', color: '#fff' }}>Swiggy Spaces · 3 PM to 7 PM</div>
                <div style={{ font: '600 11px/1.3 var(--font)', color: 'rgba(255,255,255,.88)', marginTop: 2 }}>
                  {offPeakNow ? 'Open now · ₹0 net table' : '₹69 to ₹129 · 100% food credit'}
                </div>
              </div>
              <span className="pill" style={{ background: 'rgba(255,255,255,.22)', color: '#fff' }}>Book</span>
            </div>
          </button>
        )}

        {/* Restaurants near you matching frame_050 */}
        <div style={{ padding: '4px 16px 24px' }}>
          <div style={{ font: '800 16px/1.2 var(--font)', color: '#fff', marginBottom: 12 }}>
            Restaurants near you
          </div>
          <div className="col gap3">
            {(data?.results || []).map((v) => (
              <div
                key={v.id}
                style={{
                  borderRadius: 16,
                  background: '#14171d',
                  border: '1px solid rgba(255,255,255,0.08)',
                  padding: 12,
                  display: 'flex',
                  gap: 12,
                  alignItems: 'center',
                }}
              >
                <FoodTile seed={v.id} hue={v.hue} size={86} radius={12} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row-b">
                    <div style={{ font: '800 15px/1.2 var(--font)', color: '#fff' }} className="ell">{v.name}</div>
                    <span className="pill green" style={{ fontSize: 10 }}>★ {v.rating}</span>
                  </div>
                  <div style={{ font: '500 11.5px/1.3 var(--font)', color: 'rgba(255,255,255,0.62)', marginTop: 3 }}>
                    {v.cuisines.join(', ')} · {v.distanceKm} km
                  </div>
                  <div style={{ font: '700 11.5px/1.3 var(--font)', color: '#4fd0a0', marginTop: 4 }}>
                    {v.spaces ? `Work tables ${inr(v.spaces.perPerson)} · Flat 25% off` : 'Flat 25% off'}
                  </div>
                  <button
                    onClick={() => dispatch({ type: 'NAV', screen: 'venue', params: { id: v.id } })}
                    style={{
                      marginTop: 8,
                      width: '100%',
                      height: 32,
                      borderRadius: 9,
                      background: '#1ba672',
                      color: '#fff',
                      font: '800 12px/1 var(--font)',
                    }}
                  >
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="sp8" />
      </div>
    </div>
  );
}

export function Venue({ id }) {
  const { dispatch } = useStore();
  const [v, setV] = useState(null);

  useEffect(() => {
    mcp('dineout', 'get_restaurant_details', { venueId: id }).then((r) => setV(r.venue));
  }, [id]);

  if (!v) return <div style={{ position: 'absolute', inset: 0, background: '#fff' }}><AppBar title="Loading…" /></div>;

  return (
    <div style={{ position: 'absolute', inset: 0, background: 'var(--surface-2)' }}>
      <div className="body pad-status has-nav">
        <AppBar title={v.name} sub={`${v.cuisines.join(', ')} · ${v.area}`} />
        <div style={{ background: '#fff', padding: '0 16px 16px' }}>
          <FoodTile seed={v.id} hue={v.hue} size={320} radius={14} style={{ width: '100%', height: 150 }} />
          <div className="sp3" />
          <div className="row gap3">
            <Rating value={v.rating} count={v.ratingCount} />
            <span className="dot-sep" />
            <span className="t-cap c4">{inr(v.costForTwo)} for two</span>
            <span className="dot-sep" />
            <span className="t-cap c4">{v.distanceKm} km</span>
          </div>
        </div>

        {v.spaces && (
          <div className="sec">
            <SecTitle sub="3:00 PM to 7:00 PM · 100% food credit">Swiggy Spaces</SecTitle>
            <div className="row gap2 wrap" style={{ marginBottom: 12 }}>
              <span className="pill blue"><IcWifi size={11} /> {v.spaces.wifiMbps} Mbps</span>
              <span className="pill blue"><IcPlug size={11} /> {v.spaces.sockets}</span>
              <span className="pill">{v.spaces.noise}</span>
            </div>
            <button className="btn block" style={{ background: 'var(--blue)' }} onClick={() => dispatch({ type: 'NAV', screen: 'spaceDetail', params: { id: v.id } })}>
              Book work table · {inr(v.spaces.perPerson)}/person
            </button>
          </div>
        )}

        {v.closingBag && (
          <div className="sec">
            <SecTitle sub={`Unlocks ${fmtClock(v.closingBag.from)} · ₹9 Batch delivery`}>Closing Bag</SecTitle>
            <div className="callout brand">
              <div className="ci"><IcFlame size={17} stroke="var(--brand)" /></div>
              <div className="grow">
                <div className="t-h3">
                  {inr(v.closingBag.price)} for {inr(v.closingBag.value)} value
                </div>
                <div className="t-caps c4" style={{ marginTop: 2 }}>
                  {v.closingBag.left} bags left · 10:45 PM drop
                </div>
              </div>
            </div>
            <div className="sp3" />
            <button className="btn block soft" onClick={() => dispatch({ type: 'NAV', screen: 'surplus', params: { tab: 'bags' } })}>
              View Closing Bags
            </button>
          </div>
        )}
        <div className="sp8" />
      </div>
    </div>
  );
}
