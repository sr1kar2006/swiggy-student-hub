import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore, myBatch } from '../store/store.jsx';
import { MCP_CONFIG } from '../data/mcp/client.js';
import { IcClose } from '../components/Icons.jsx';
import { fmtClock } from '../lib/time.js';

/**
 * Director mode — hidden behind a long-press on the status bar.
 * Everything needed to record the walkthrough in one take.
 */
export default function DemoPanel() {
  const { state, dispatch } = useStore();
  const b = myBatch(state);

  const go = (screen, params) => dispatch({ type: 'NAV', screen, params });

  return (
    <AnimatePresence>
      {state.demoOpen && (
        <motion.div
          className="demo"
          initial={{ x: 220, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 220, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 36 }}
        >
          <div className="row-b" style={{ marginBottom: 6 }}>
            <div style={{ font: '800 11px/1 var(--font)', letterSpacing: '.1em', color: '#fff' }}>DIRECTOR</div>
            <button onClick={() => dispatch({ type: 'DEMO_OPEN', open: false })} style={{ color: '#6b7384' }}>
              <IcClose size={15} />
            </button>
          </div>

          <div style={{ font: '600 10px/1.4 var(--font)', color: '#6b7384', marginBottom: 8 }}>
            {fmtClock(state.simMins)} · {state.verified ? 'verified' : 'not verified'} ·{' '}
            {state.insideCampus ? 'on campus' : 'off campus'}
          </div>

          <h4>Clock</h4>
          <div className="segd" style={{ marginBottom: 6 }}>
            {[1, 10, 120].map((s) => (
              <button key={s} className={state.speed === s ? 'on' : ''} onClick={() => dispatch({ type: 'SPEED', speed: s })}>
                {s}×
              </button>
            ))}
          </div>
          <button className="d" onClick={() => dispatch({ type: 'RUNNING', running: !state.running })}>
            {state.running ? '⏸  Pause clock' : '▶  Resume clock'}
          </button>
          <div className="segd" style={{ marginTop: 6 }}>
            {[['1:15 PM', 13 * 60 + 10], ['8:30 PM', 20 * 60 + 25], ['9:30 PM', 21 * 60 + 30], ['10:45 PM', 22 * 60 + 40]].map(
              ([label, mins]) => (
                <button key={label} onClick={() => dispatch({ type: 'SET_CLOCK', mins })}>
                  {label}
                </button>
              ),
            )}
          </div>

          <h4>Batch</h4>
          <button className="d" onClick={() => dispatch({ type: 'DEMO_FILL', count: 3 })} disabled={!b}>
            + 3 students join {b ? `(${b.orderCount})` : ''}
          </button>
          <button className="d" onClick={() => dispatch({ type: 'DEMO_FILL', count: 1 })} disabled={!b}>
            + 1 student joins
          </button>
          <button className="d" onClick={() => dispatch({ type: 'DEMO_FORCE_LOCK' })} disabled={!b}>
            Force lock → checkout
          </button>

          <h4>Delivery</h4>
          <button className="d" onClick={() => dispatch({ type: 'DEMO_RIDER_ARRIVE' })} disabled={!state.activeOrderId}>
            Rider arrives at the gate
          </button>

          <h4>Identity</h4>
          <button className="d" onClick={() => dispatch({ type: 'SET_INSIDE', inside: !state.insideCampus })}>
            {state.insideCampus ? 'Step outside geofence' : 'Step inside geofence'}
          </button>
          <button
            className="d"
            onClick={() => {
              if (state.verified) { dispatch({ type: 'RESET' }); return; }
              // Grant location, drop us inside the fence and verify in one go,
              // then land on the Food home the way the real flow would.
              dispatch({ type: 'GRANT_LOCATION' });
              dispatch({ type: 'SET_INSIDE', inside: true });
              dispatch({ type: 'VERIFY', email: 'f20240412@pilani.bits-pilani.ac.in' });
              dispatch({ type: 'TAB', tab: 'food' });
            }}
          >
            {state.verified ? 'Reset whole demo' : 'Skip → verify student'}
          </button>

          <h4>Jump to</h4>
          {[
            ['hub', 'Student Hub'],
            ['batchHub', 'Batch'],
            ['ahead', 'Ahead planner'],
            ['surplus', 'Below-retail'],
            ['spaces', 'Spaces'],
            ['economics', 'Unit economics'],
            ['partnerView', 'Partner + rider view'],
          ].map(([s, label]) => (
            <button key={s} className="d" onClick={() => go(s)}>
              {label}
            </button>
          ))}

          <h4>MCP</h4>
          <button className="d" onClick={() => dispatch({ type: 'MCP_OPEN', open: true })}>
            Open MCP console
          </button>
          <div style={{ font: '600 9.5px/1.5 var(--font)', color: '#5a6271', marginTop: 4 }}>
            Mode: {MCP_CONFIG.mode.toUpperCase()}. Write tools are guarded, so no
            real order can be placed from this build.
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
