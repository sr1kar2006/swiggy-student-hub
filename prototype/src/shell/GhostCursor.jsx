import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';

/**
 * Clean, distraction-free human-like pointer rendered inside .screen-root
 * strictly while the automated tour is active.
 */
export default function GhostCursor() {
  const { state } = useStore();
  const g = state.ghost;
  const visible = Boolean(g && g.visible);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 98,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            key="ghost-pointer"
            initial={{ opacity: 0, x: g.x, y: g.y }}
            animate={{ opacity: 1, x: g.x, y: g.y }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.2 },
              x: g.moveMs === 0 ? { duration: 0 } : { duration: (g.moveMs ?? 520) / 1000, ease: [0.22, 1, 0.36, 1] },
              y: g.moveMs === 0 ? { duration: 0 } : { duration: (g.moveMs ?? 520) / 1000, ease: [0.22, 1, 0.36, 1] },
            }}
            style={{ position: 'absolute', left: 0, top: 0 }}
          >
            {/* Tap ripple ring */}
            <AnimatePresence>
              {g.clicking && (
                <motion.span
                  key={`rip-${g.clickSeq || 0}`}
                  initial={{ scale: 0.35, opacity: 0.85 }}
                  animate={{ scale: 2.25, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.48, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    left: -17,
                    top: -17,
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    border: '2.5px solid #3b82f6',
                    background: 'rgba(59, 130, 246, 0.2)',
                  }}
                />
              )}
            </AnimatePresence>

            {/* Pointer shape */}
            <motion.div
              animate={{ scale: g.clicking ? 0.84 : 1 }}
              transition={{ duration: 0.14 }}
              style={{
                transformOrigin: '4px 4px',
                filter: 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.45))',
              }}
            >
              <svg width="26" height="30" viewBox="0 0 26 30" fill="none">
                <path
                  d="M3.5 2.5L22.5 13.8L13.5 15.6L9.8 25.5L3.5 2.5Z"
                  fill="#ffffff"
                  stroke="#0f172a"
                  strokeWidth="2.1"
                  strokeLinejoin="round"
                />
                <circle
                  cx="4.5"
                  cy="3.5"
                  r="2.2"
                  fill={g.clicking ? '#3b82f6' : '#fc8019'}
                />
              </svg>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
