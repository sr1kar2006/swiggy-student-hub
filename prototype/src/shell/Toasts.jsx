import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { HubMark, IcCheck, IcInfo, IcWallet, IcRider, IcBell } from '../components/Icons.jsx';

const ICONS = {
  campus: <HubMark size={15} />,
  ok: <IcCheck size={15} stroke="#fff" sw={2.4} />,
  money: <IcWallet size={15} stroke="#fff" />,
  warn: <IcBell size={15} stroke="#fff" />,
  walk: <IcRider size={15} stroke="#fff" />,
  info: <IcInfo size={15} stroke="#fff" />,
};

export default function Toasts() {
  const { state, dispatch } = useStore();
  // Keep the top bar fully unobstructed while the surprise Student tab red circle is shown
  if (state.hubSpotlight) return null;
  const visible = state.toasts.slice(-1);
  return (
    <div className="toasts">
      <AnimatePresence initial={false}>
        {visible.map((t) => (
          <motion.div
            key={t.id}
            className="toast"
            initial={{ y: -24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -18, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 460, damping: 34 }}
            onClick={() => dispatch({ type: 'DISMISS_TOAST', id: t.id })}
          >
            <div className={`ic ${t.kind || 'info'}`}>{ICONS[t.kind] || ICONS.info}</div>
            <div className="grow">
              <div className="tt">{t.title}</div>
              {t.body && <div className="tb">{t.body}</div>}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
