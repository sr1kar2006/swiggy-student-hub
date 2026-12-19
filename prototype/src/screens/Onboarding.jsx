import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { SwiggyMark } from '../components/Icons.jsx';

/* App opens directly with Swiggy splash and goes straight to Home.
   Location permission is requested when opening Student Hub. */
export function Splash() {
  const { dispatch } = useStore();
  useEffect(() => {
    const t = setTimeout(() => dispatch({ type: 'RESET_TO', screen: 'food' }), 1400);
    return () => clearTimeout(t);
  }, [dispatch]);

  return (
    <div className="center col brand-gradient" style={{ position: 'absolute', inset: 0, gap: 14 }}>
      <motion.div
        initial={{ scale: 0.72, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 240, damping: 16 }}
        className="center"
        style={{ width: 82, height: 82, borderRadius: 24, background: '#fff', boxShadow: '0 14px 36px rgba(0,0,0,0.18)' }}
      >
        <SwiggyMark size={48} color="#fc8019" />
      </motion.div>
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        style={{ textAlign: 'center' }}
      >
        <div style={{ font: '800 34px/1 var(--font)', color: '#fff', letterSpacing: '-.03em' }}>Swiggy</div>
        <div style={{ font: '700 11px/1 var(--font)', color: 'rgba(255,255,255,.9)', marginTop: 9, letterSpacing: '.14em' }}>
          FOOD, INSTAMART, DINEOUT
        </div>
      </motion.div>
    </div>
  );
}

export function Permission() {
  const { dispatch } = useStore();
  useEffect(() => {
    dispatch({ type: 'RESET_TO', screen: 'food' });
  }, [dispatch]);
  return null;
}
