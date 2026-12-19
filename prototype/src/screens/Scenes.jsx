import React from 'react';
import { useStore } from '../store/store.jsx';
import TopVerticalHeader from '../shell/TopVerticalHeader.jsx';
import FoodTile from '../components/FoodTile.jsx';
import { IcSearch } from '../components/Icons.jsx';

const EVENTS = [
  {
    id: 'sc-1',
    title: 'Year End Scenes',
    sub: 'APOGEE Campus Night · Main Audi',
    badge: 'FLAT ₹750 OFF',
    date: '26 DEC',
    price: 'Starts at ₹499',
    hue: 310,
    seed: 'v-cafedelta',
  },
  {
    id: 'sc-2',
    title: 'Live Acoustic & Coffee',
    sub: 'Café Delta · NH-709 Strip',
    badge: 'STUDENT PASS',
    date: '24 DEC',
    price: 'Free entry',
    hue: 28,
    seed: 'v-brewbench',
  },
  {
    id: 'sc-3',
    title: 'Midnight Comedy Club',
    sub: 'Courtyard Kitchen · Open Air',
    badge: '2 FOR 1',
    date: '28 DEC',
    price: 'Starts at ₹299',
    hue: 260,
    seed: 'v-courtyard',
  },
];

const MOODS = [
  { id: 'm1', label: 'Campus Fests', bg: 'linear-gradient(155deg,#0f4d36,#072318)', emoji: '🎄' },
  { id: 'm2', label: 'NYE Plans', bg: 'linear-gradient(155deg,#4d2b16,#1b0f08)', emoji: '✨' },
  { id: 'm3', label: 'Live Music', bg: 'linear-gradient(155deg,#1d2e6b,#0a1026)', emoji: '💿' },
];

export default function Scenes() {
  const { dispatch } = useStore();

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#0b0d10', color: '#fff' }}>
      <div className="body has-nav">
        <TopVerticalHeader theme="dark" active="scenes">
          <div style={{ padding: '12px 14px 10px' }}>
            <button
              onClick={() => dispatch({ type: 'NAV', screen: 'search' })}
              style={{
                width: '100%',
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
                Search gigs, campus fests &amp; comedy
              </span>
            </button>
          </div>
        </TopVerticalHeader>

        {/* Featured Posters matching frame_052 */}
        <div className="hscroll px" style={{ paddingTop: 6, paddingBottom: 14 }}>
          {EVENTS.map((ev) => (
            <button
              key={ev.id}
              onClick={() => dispatch({ type: 'NAV', screen: 'dineout' })}
              style={{
                width: 246,
                height: 300,
                borderRadius: 20,
                overflow: 'hidden',
                position: 'relative',
                textAlign: 'left',
                background: `linear-gradient(160deg, hsl(${ev.hue} 68% 36%), #110b1c)`,
                border: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              <FoodTile
                seed={ev.seed}
                size={246}
                radius={20}
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.42 }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  padding: 18,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(10,8,16,0.92) 78%)',
                }}
              >
                <span
                  className="pill"
                  style={{
                    alignSelf: 'flex-start',
                    background: 'rgba(255,255,255,0.92)',
                    color: '#1c1c1c',
                    fontWeight: 800,
                    fontSize: 10,
                  }}
                >
                  {ev.badge}
                </span>
                <div>
                  <div style={{ font: '800 22px/1.15 var(--font)', color: '#fff' }}>{ev.title}</div>
                  <div style={{ font: '600 12px/1.4 var(--font)', color: 'rgba(255,255,255,0.78)', marginTop: 6 }}>
                    {ev.sub}
                  </div>
                  <div className="row gap2" style={{ marginTop: 10 }}>
                    <span className="pill" style={{ background: '#e84393', color: '#fff', fontSize: 10, fontWeight: 800 }}>
                      {ev.price}
                    </span>
                    <span style={{ font: '700 11px/1 var(--font)', color: 'rgba(255,255,255,0.7)' }}>
                      {ev.date}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Category cards */}
        <div className="hscroll px" style={{ paddingBottom: 18 }}>
          {MOODS.map((m) => (
            <div
              key={m.id}
              style={{
                width: 112,
                height: 120,
                borderRadius: 16,
                background: m.bg,
                border: '1px solid rgba(255,255,255,0.12)',
                padding: 12,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ font: '700 13px/1.2 var(--font)', color: '#fff' }}>{m.label}</div>
              <div style={{ fontSize: 34, alignSelf: 'flex-end' }}>{m.emoji}</div>
            </div>
          ))}
        </div>

        {/* Top Venues */}
        <div style={{ padding: '4px 16px 24px' }}>
          <div style={{ font: '800 12px/1 var(--font)', letterSpacing: '.14em', color: 'rgba(255,255,255,0.58)', marginBottom: 12 }}>
            TOP VENUES
          </div>
          <div className="row gap3">
            {['Café Delta', 'Brew Bench', 'Courtyard'].map((name, idx) => (
              <button
                key={name}
                onClick={() => dispatch({ type: 'TAB', tab: 'dineout' })}
                className="col center gap2"
                style={{ flex: 1 }}
              >
                <div
                  className="center"
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: '50%',
                    background: idx === 0 ? '#fff' : idx === 1 ? '#1e1b2e' : '#17261f',
                    color: idx === 0 ? '#111' : '#fff',
                    border: '2px solid rgba(255,255,255,0.16)',
                    font: '800 11px/1.1 var(--font)',
                    textAlign: 'center',
                    padding: 6,
                  }}
                >
                  {name}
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
