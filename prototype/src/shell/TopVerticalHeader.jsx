import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { CAMPUS, DROP_POINTS, dropPointById } from '../data/campus.js';
import { Sheet } from '../components/UI.jsx';
import { IcPin, IcChevronDown, IcMenu, HubMark } from '../components/Icons.jsx';

/**
 * Swiggy top header + vertical tabs:
 * Unverified: Food | Instamart | Dineout | Scenes
 * Verified:   Food | Instamart | Dineout | Scenes | Student
 */
export default function TopVerticalHeader({ theme = 'green', active = 'food', children }) {
  const { state, dispatch } = useStore();
  const [locSheet, setLocSheet] = useState(false);
  const drop = dropPointById(state.dropPointId);

  // Auto-dismiss the surprise red circle highlight after a brief reveal
  useEffect(() => {
    if (!state.hubSpotlight) return;
    const t = setTimeout(() => {
      dispatch({ type: 'CLEAR_HUB_SPOTLIGHT' });
    }, 2800);
    return () => clearTimeout(t);
  }, [state.hubSpotlight, dispatch]);

  const isDark = theme === 'green' || theme === 'dark';
  const bgStyle =
    theme === 'green'
      ? 'linear-gradient(180deg, #072919 0%, #0b3a24 100%)'
      : theme === 'dark'
        ? '#0b0d10'
        : theme === 'lavender'
          ? 'linear-gradient(180deg, #ede9fe 0%, #f7f5ff 100%)'
          : '#fff';

  const verticals = [
    { id: 'food', label: 'Food', icon: '🍔' },
    { id: 'instamart', label: 'Instamart', icon: '🛍️', tag: '11m', tagBg: '#2e6ff2' },
    { id: 'dineout', label: 'Dineout', icon: '🍽️' },
    { id: 'scenes', label: 'Scenes', icon: '🪩' },
    ...(state.verified
      ? [{ id: 'hub', label: 'Student', hub: true }]
      : []),
  ];

  const activeBg =
    theme === 'green'
      ? 'rgba(255,255,255,0.13)'
      : theme === 'dark'
        ? '#1d2229'
        : '#ffffff';

  const inactiveBg =
    theme === 'green'
      ? 'rgba(0,0,0,0.22)'
      : theme === 'dark'
        ? '#14171c'
        : 'rgba(255,255,255,0.58)';

  return (
    <>
      <div style={{ background: bgStyle, paddingTop: 'calc(var(--status-h) + 6px)' }}>
        <div className="row-b" style={{ padding: '0 16px 10px' }}>
          <button
            className="row gap1"
            style={{ textAlign: 'left', maxWidth: '80%' }}
            onClick={() => setLocSheet(true)}
          >
            <div style={{ minWidth: 0 }}>
              <div className="row gap1">
                <span style={{ font: '800 17px/1.1 var(--font)', color: isDark ? '#fff' : 'var(--ink-1)' }}>
                  {active === 'instamart' ? '11 mins' : state.insideCampus ? drop.name : 'Pilani'}
                </span>
                <IcChevronDown size={15} stroke={isDark ? '#fff' : 'var(--ink-2)'} />
              </div>
              <div
                className="ell"
                style={{
                  font: '500 11.5px/1.3 var(--font)',
                  color: isDark ? 'rgba(255,255,255,0.7)' : 'var(--ink-4)',
                  marginTop: 2,
                }}
              >
                {state.locationGranted && state.insideCampus
                  ? `${CAMPUS.name}, Main Gate delivery`
                  : CAMPUS.city}
              </div>
            </div>
          </button>

          <button
            data-wt="menu-btn"
            onClick={() => dispatch({ type: 'NAV', screen: 'account' })}
            aria-label="My Account"
            className="center"
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: isDark ? 'rgba(255,255,255,0.14)' : '#fff',
              border: isDark ? '1px solid rgba(255,255,255,0.2)' : '1px solid var(--line)',
              color: isDark ? '#fff' : 'var(--ink-1)',
            }}
          >
            <IcMenu size={18} stroke="currentColor" sw={2} />
          </button>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 4,
            padding: '0 10px',
            alignItems: 'flex-end',
          }}
        >
          {verticals.map((v) => {
            const on = active === v.id;
            return (
              <motion.button
                key={v.id}
                data-wt={`tab-${v.id}`}
                layout
                initial={v.hub && state.hubJustAdded ? { scale: 0.55, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onClick={() => dispatch({ type: 'TAB', tab: v.id })}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: on ? 62 : 56,
                  borderRadius: '14px 14px 0 0',
                  background: on ? activeBg : inactiveBg,
                  borderTop: on
                    ? isDark
                      ? '1px solid rgba(255,255,255,0.2)'
                      : '1px solid var(--line)'
                    : '1px solid transparent',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  position: 'relative',
                  padding: '4px 2px',
                }}
              >
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {v.hub ? (
                    <div
                      className="center"
                      style={{
                        width: 24,
                        height: 24,
                        borderRadius: 8,
                        background: on ? 'var(--brand)' : 'rgba(252,128,25,0.9)',
                      }}
                    >
                      <HubMark size={14} color="#fff" />
                    </div>
                  ) : (
                    <span style={{ fontSize: 18, lineHeight: 1 }}>{v.icon}</span>
                  )}
                  {v.tag && (
                    <span
                      style={{
                        position: 'absolute',
                        top: -5,
                        right: -16,
                        background: v.tagBg,
                        color: '#fff',
                        font: '800 7.5px/1 var(--font)',
                        padding: '2px 4px',
                        borderRadius: 999,
                      }}
                    >
                      {v.tag}
                    </span>
                  )}
                </div>

                <span
                  className="ell"
                  style={{
                    maxWidth: '100%',
                    font: on ? '800 10.5px/1.1 var(--font)' : '600 10.5px/1.1 var(--font)',
                    color: isDark
                      ? on
                        ? '#fff'
                        : 'rgba(255,255,255,0.72)'
                      : on
                        ? 'var(--ink-1)'
                        : 'var(--ink-4)',
                  }}
                >
                  {v.label}
                </span>

                {v.hub && !state.hubSeen && !state.hubSpotlight && (
                  <span
                    style={{
                      position: 'absolute',
                      top: 6,
                      right: 10,
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: '#fc8019',
                      border: '1.5px solid #fff',
                    }}
                  />
                )}

                {/* Surprise red circling reveal on the newly unlocked 5th tab */}
                <AnimatePresence>
                  {v.hub && state.hubSpotlight && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.86 }}
                      animate={{ opacity: 1, scale: [1, 1.07, 1] }}
                      exit={{ opacity: 0, scale: 1.08 }}
                      transition={{ duration: 0.45, scale: { repeat: 2, duration: 0.85, ease: 'easeInOut' } }}
                      style={{
                        position: 'absolute',
                        inset: -6,
                        pointerEvents: 'none',
                        zIndex: 30,
                      }}
                    >
                      <svg
                        viewBox="0 0 88 74"
                        width="100%"
                        height="100%"
                        style={{ overflow: 'visible' }}
                      >
                        <motion.ellipse
                          cx="44"
                          cy="37"
                          rx="41"
                          ry="34"
                          fill="none"
                          stroke="#ef4444"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.65, ease: 'easeOut' }}
                          style={{ filter: 'drop-shadow(0 0 6px rgba(239, 68, 68, 0.7))' }}
                        />
                        <motion.ellipse
                          cx="45"
                          cy="36"
                          rx="43"
                          ry="36"
                          fill="none"
                          stroke="rgba(239, 68, 68, 0.55)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          initial={{ pathLength: 0, opacity: 0 }}
                          animate={{ pathLength: 1, opacity: 1 }}
                          transition={{ duration: 0.75, delay: 0.18, ease: 'easeOut' }}
                        />
                      </svg>
                      <motion.span
                        initial={{ y: 4, opacity: 0, scale: 0.7 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, y: -4 }}
                        style={{
                          position: 'absolute',
                          top: -14,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          background: '#ef4444',
                          color: '#fff',
                          font: '800 8.5px/1 var(--font)',
                          letterSpacing: '0.06em',
                          padding: '3px 6px',
                          borderRadius: 999,
                          boxShadow: '0 4px 10px rgba(239, 68, 68, 0.45)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        NEW
                      </motion.span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </div>

        {children}
      </div>

      <Sheet
        open={locSheet}
        onClose={() => setLocSheet(false)}
        title="Drop point"
        sub={CAMPUS.name}
      >
        <div className="col gap2">
          {DROP_POINTS.filter((d) => d.active).map((d) => {
            const cur = d.id === state.dropPointId;
            return (
              <button
                key={d.id}
                className="card-flat row-b"
                style={{ padding: 13, borderColor: cur ? 'var(--brand)' : undefined, textAlign: 'left' }}
                onClick={() => {
                  dispatch({ type: 'SET_DROP', dropPointId: d.id });
                  setLocSheet(false);
                }}
              >
                <div className="row gap3">
                  <div
                    className="center"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: cur ? 'var(--brand-tint)' : 'var(--surface-2)',
                      color: cur ? 'var(--brand)' : 'var(--ink-4)',
                    }}
                  >
                    <IcPin size={17} />
                  </div>
                  <div>
                    <div className="t-h3">{d.name}</div>
                    <div className="t-caps c5">{d.note}</div>
                  </div>
                </div>
                <span className="pill">{d.walkMins[state.hostelId]}m</span>
              </button>
            );
          })}
        </div>
      </Sheet>
    </>
  );
}
